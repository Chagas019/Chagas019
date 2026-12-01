import numpy as np, cv2, subprocess, math, sys, os
D=os.path.dirname(os.path.abspath(__file__))+'/src/'
FPS=30; DUR=6.0
def load(p,a=False):
    im=cv2.imread(D+p,cv2.IMREAD_UNCHANGED); return im
def inpaint(img,boxes,pad=6):
    m=np.zeros(img.shape[:2],np.uint8)
    for x0,y0,x1,y1 in boxes: m[max(0,y0-pad):y1+pad,max(0,x0-pad):x1+pad]=255
    sm=cv2.resize(img,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA); mm=cv2.resize(m,None,fx=.5,fy=.5,interpolation=cv2.INTER_NEAREST)
    r=cv2.inpaint(sm,mm,9,cv2.INPAINT_TELEA); r=cv2.GaussianBlur(r,(0,0),3)
    r=cv2.resize(r,(img.shape[1],img.shape[0]),interpolation=cv2.INTER_CUBIC)
    mf=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),4)[...,None]
    return (img*(1-mf)+r*mf).astype(np.uint8)
def rect_alpha(w,h,f):
    a=np.ones((h,w),np.float32)
    if f>0:
        ys=np.minimum(np.arange(h),np.arange(h)[::-1])/f; xs=np.minimum(np.arange(w),np.arange(w)[::-1])/f
        a=np.clip(np.minimum(ys[:,None],xs[None,:]),0,1)
    return a
def diff_alpha(img,bg,box,t0=25,t1=70):
    x0,y0,x1,y1=box; d=np.abs(img[y0:y1,x0:x1].astype(np.float32)-bg[y0:y1,x0:x1].astype(np.float32)).sum(2)
    return np.clip((d-t0)/(t1-t0),0,1)
class Sprite:
    def __init__(s,img,box,alpha): x0,y0,x1,y1=box; s.rgb=img[y0:y1,x0:x1].astype(np.float32); s.a=alpha.astype(np.float32); s.box=box
def draw(frame,sp,dx=0,dy=0,sx=1,sy=1,rot=0,pivot=None,alpha=1,clip=None,warp=None):
    x0,y0,x1,y1=sp.box; w,h=x1-x0,y1-y0
    rgba=np.dstack([sp.rgb,sp.a*255*alpha])
    if warp is not None: rgba=warp(rgba)
    px,py=pivot if pivot else (w/2,h/2)
    M=cv2.getRotationMatrix2D((px,py),rot,1.0); M[0,:2]*=[sx,sx];M[1,:2]*=[sy,sy]
    M=cv2.getRotationMatrix2D((px,py),rot,1.0)
    S=np.array([[sx,0,px*(1-sx)],[0,sy,py*(1-sy)],[0,0,1]]); R=np.vstack([M,[0,0,1]]); A=(R@S)[:2]
    A[0,2]+=x0+dx; A[1,2]+=y0+dy
    out=cv2.warpAffine(rgba,A,(frame.shape[1],frame.shape[0]),flags=cv2.INTER_LINEAR,borderValue=(0,0,0,0))
    a=out[...,3:4]/255
    if clip is not None: a=a*clip
    frame[:]=frame*(1-a)+out[...,:3]*a
def ease(x): x=min(max(x,0),1); return 1-(1-x)**3
def bump(t,period,dur):
    p=(t%period)/dur; return math.sin(math.pi*p) if p<1 else 0

S=int(sys.argv[1])
img=load(f'c{S}.png'); ov=load(f'ov{S}.png'); ova=ov[...,3:4].astype(np.float32)/255; ovr=ov[...,:3].astype(np.float32)
coin=None
if S in (1,6):
    B={'coin':(700,985,840,1188),'feather':(150,500,220,648),'cloud':(838,350,1012,498)}
    base=inpaint(img,B.values(),10)
    sp={k:Sprite(img,b,diff_alpha(img,base,b,18,55)) for k,b in B.items()}
    def anim(f,t):
        c=math.cos(2*math.pi*t/1.5); draw(f,sp['coin'],sx=max(abs(c),0.08),dy=-6*abs(math.sin(2*math.pi*t/1.5)))
        draw(f,sp['feather'],dy=14*math.sin(2*math.pi*t/2),dx=6*math.sin(2*math.pi*t/4),rot=8*math.sin(2*math.pi*t/2))
        draw(f,sp['cloud'],dy=8*math.sin(2*math.pi*t/3))
elif S==2:
    head=(413,100,1080,1350); hand=(355,1045,560,1350)
    base=img.copy(); base[:,413:]=inpaint(img,[(413,160,1000,1350)],20)[:,413:]
    # build cleaner bg: stretch rightmost clean column region
    col=img[:,1050:1075].astype(np.float32).mean(1,keepdims=True); bgfill=np.repeat(col,1080,1).astype(np.uint8)
    base[:,413:]=bgfill[:,413:]
    d=np.abs(img.astype(np.float32)-bgfill.astype(np.float32)).sum(2)[head[1]:head[3],head[0]:head[2]]
    m=(d>30).astype(np.uint8)*255
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((41,41),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(m); big=1+np.argmax(st[1:,4]); m=(lab==big).astype(np.uint8)*255
    cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); m=np.zeros_like(m); cv2.drawContours(m,cs,-1,255,-1)
    m=cv2.dilate(m,np.ones((5,5),np.uint8)); ha_=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),2.5)
    spH=Sprite(img,head,ha_)
    hs=cv2.cvtColor(img[hand[1]:hand[3],hand[0]:hand[2]],cv2.COLOR_BGR2HSV).astype(np.float32)
    ha=np.clip((0.32-hs[...,1]/255)/0.1,0,1)*np.clip((hs[...,2]/255-0.35)/0.1,0,1); ha=cv2.GaussianBlur(ha,(0,0),1.2)
    spHand=Sprite(img,hand,ha)
    clip=np.zeros((1350,1080,1),np.float32); clip[:,413:]=1
    def anim(f,t):
        p=t%DUR
        if p<1.0: dx=-110*(1-ease(p/1.0))
        elif p<3.2: dx=0
        elif p<3.7: dx=-55*ease((p-3.2)/0.5)
        elif p<4.3: dx=-55
        elif p<5.0: dx=-55*(1-ease((p-4.3)/0.7))
        else: dx=0
        rot=-dx*0.03+1.2*math.sin(2*math.pi*t/2.4)*(dx==0)
        draw(f,spH,dx=dx,rot=rot,pivot=(0,1000),clip=clip)
        draw(f,spHand)
elif S==3:
    mario=(120,20,1000,1090)
    base=inpaint(img,[mario,(410,1245,670,1350)],30)
    spM=Sprite(img,mario,rect_alpha(mario[2]-mario[0],mario[3]-mario[1],45))
    def anim(f,t):
        p=(t%1.5)/0.75; dy=-30*math.sin(math.pi*p) if p<1 else 0
        sq=1+0.03*(math.sin(math.pi*p) if p<1 else 0)
        draw(f,spM,dy=dy,sy=sq,sx=2-sq,pivot=((mario[2]-mario[0])/2,mario[3]-mario[1]))
elif S==4:
    blk=(405,780,556,918); clouds=[(80,170,385,325),(700,70,1045,310),(398,372,548,488)]
    base=inpaint(img,[blk]+clouds,8)
    spB=Sprite(img,blk,rect_alpha(blk[2]-blk[0],blk[3]-blk[1],2))
    spC=[Sprite(img,b,diff_alpha(img,base,b,20,60)) for b in clouds]
    coinsvg=np.zeros((60,48,4),np.float32)
    g=[(4,0,8,2,(59,34,0)),(2,2,12,2,(59,34,0)),(0,4,16,12,(59,34,0)),(2,16,12,2,(59,34,0)),(4,18,8,2,(59,34,0)),(4,2,8,2,(255,212,59)),(2,4,12,12,(255,179,0)),(4,16,8,2,(224,138,0)),(2,4,4,10,(255,227,110)),(7,5,2,10,(138,82,0))]
    k=3
    for x,y,w,h,c in g: coinsvg[y*k:(y+h)*k,x*k:(x+w)*k]=[c[2],c[1],c[0],255]
    spCoin=Sprite(coinsvg[...,:3],(0,0,48,60),coinsvg[...,3]/255)
    def anim(f,t):
        for i,s in enumerate(spC): draw(f,s,dx=18*math.sin(2*math.pi*(t/6+i*0.3)),dy=3*math.sin(2*math.pi*t/3+i))
        p=(t%2.0); 
        if p<0.9:
            q=p/0.9; c=math.cos(2*math.pi*q*2)
            draw(f,spCoin,dx=(blk[0]+blk[2])/2-24,dy=blk[1]-60-150*math.sin(math.pi/2*min(q*1.6,1))+ (q>0.6)*(q-0.6)*120,sx=max(abs(c),.1),alpha=1 if q<0.75 else (1-q)/0.25)
        draw(f,spB,dy=-22*bump(t,2.0,0.3))
elif S==5:
    smoke=(620,590,990,1100); mario=(255,515,790,1350)
    base=inpaint(img,[smoke],15)
    spS=Sprite(img,smoke,diff_alpha(img,base,smoke,8,45)*rect_alpha(smoke[2]-smoke[0],smoke[3]-smoke[1],30))
    spM=Sprite(img,mario,rect_alpha(mario[2]-mario[0],mario[3]-mario[1],25)*np.r_[np.ones(800),np.ones(35)][:,None][: mario[3]-mario[1]])
    a=np.ones((mario[3]-mario[1],mario[2]-mario[0]),np.float32); a=rect_alpha(a.shape[1],a.shape[0],25); a[-40:,25:-25]=1; spM.a=a
    def anim(f,t):
        h,w=spS.a.shape
        def wv(rgba):
            yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
            mx=xx+10*np.sin(yy/38-t*3.2)*(1-yy/h+0.2)
            my=yy+((t*25)%1)*0+6*np.sin(xx/50+t*2)
            return cv2.remap(rgba,mx,my,cv2.INTER_LINEAR,borderValue=(0,0,0,0))
        draw(f,spS,dy=-8*math.sin(2*math.pi*t/3),alpha=0.8+0.2*math.sin(2*math.pi*t/1.5),warp=wv)
        br=1+0.012*math.sin(2*math.pi*t/2)
        draw(f,spM,sy=br,pivot=((mario[2]-mario[0])/2,mario[3]-mario[1]))
N=int(FPS*DUR)
ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1350','-r',str(FPS),'-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','17','-preset','medium','-movflags','+faststart',D+f'../slide{S}.mp4'],stdin=subprocess.PIPE)
basef=base.astype(np.float32)
for i in range(N):
    t=i/FPS; f=basef.copy(); anim(f,t); f=f*(1-ova)+ovr*ova
    out=np.clip(f,0,255).astype(np.uint8); ff.stdin.write(out.tobytes())
    if i==0: cv2.imwrite(D+f'../slide{S}.png',out)
    if i in (15,45): cv2.imwrite(f'/tmp/claude-0/fr{S}_{i}.png',out)
ff.stdin.close(); ff.wait(); print('ok',S)
