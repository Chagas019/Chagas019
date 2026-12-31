import cv2,numpy as np,math,subprocess,sys
from multiprocessing import Pool
cv2.setNumThreads(1)
W,H=1080,1350;k=W/1600;T2=2*math.pi;N=180
S8=cv2.resize(cv2.imread('/home/user/Chagas019/artes/coroa-aparecida/coroa-canva-4k-2.jpg'),(W,H),interpolation=cv2.INTER_AREA)
S=S8.astype(np.float32)/255;hs=cv2.cvtColor(S8,cv2.COLOR_BGR2HSV);h,s,v=[hs[...,i].astype(np.float32) for i in range(3)]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);X=xx/k;Y=yy/k
L=S@np.float32([.114,.587,.299]);rel=cv2.GaussianBlur(L,(0,0),2.2)
ouro=((h>8)&(h<34)&(s>70)&(v>70)).astype(np.float32);claro=((s<=70)&(v>175)).astype(np.float32)
GO=cv2.GaussianBlur(np.maximum(ouro,claro),(0,0),.9)
manto=(Y>1565+.00035*(X-795)**2).astype(np.float32);CO=GO*(1-manto);MA=GO*manto
G=[(798,1402,58,74),(396,1508,36,62),(1184,1508,36,62)]
gem=[np.clip((1-np.hypot((X-a)/c,(Y-b)/d))*9,0,1)*(h>95)*(h<135) for a,b,c,d in G];gem=[cv2.GaussianBlur(g.astype(np.float32),(0,0),1) for g in gem]
rg=np.random.default_rng(3);Lb=cv2.GaussianBlur(L,(0,0),1.5)*CO;P=[]
while len(P)<30:
    x,y=int(rg.uniform(70,W-70)),int(rg.uniform(40,1090));w=Lb[y-9:y+10,x-9:x+10];j=np.unravel_index(w.argmax(),w.shape);x+=j[1]-9;y+=j[0]-9
    if Lb[y,x]>.68 and all(math.hypot(x-a[0],y-a[1])>62 for a in P):P.append((x,y,rg.uniform(),rg.uniform(17,32)))
P+=[(819*k,488*k,.1,46),(795*k,250*k,.55,36),(800*k,1372*k,.35,34),(392*k,1482*k,.7,24),(1184*k,1482*k,.9,24)]
E_=[(757,1732,.15),(565,1625,.6),(965,1617,.85),(556,1888,.4),(1039,1844,.7),(858,1985,.95)]   # estrelas do manto
def brilhinho(m,x0,y0,R,q):
    R_=int(R*1.7);x1,y1=int(x0),int(y0);Yq,Xq=np.mgrid[-R_:R_+1,-R_:R_+1].astype(np.float32);Xq-=x0-x1;Yq-=y0-y1
    e=np.exp(-np.abs(Xq)/(R*.30)-np.abs(Yq)/1.1)+np.exp(-np.abs(Yq)/(R*.30)-np.abs(Xq)/1.1)+.6*np.exp(-(Xq**2+Yq**2)/(R*.22)**2)
    a,b=max(0,y1-R_),min(H,y1+R_+1);c,d=max(0,x1-R_),min(W,x1+R_+1);m[a:b,c:d]+=(e*q)[a-y1+R_:b-y1+R_,c-x1+R_:d-x1+R_]
def frame(i):
    t=i/N;a=T2*t;o=S.copy()
    D=(X*.80+Y*.45)/1600+.34*(rel-.5)            # o relevo quebra o reflexo
    lento=(.5+.5*np.cos(T2*(D*1.5)-a))**3
    o=o*(1+(CO*(.62*lento-.10))[...,None]*np.float32([.72,.95,1.05]))
    pos=.62+1.05*math.sin(a+.3);x=D-pos;f=np.exp(-(x/.075)**2)+.45*np.exp(-((x-.17)/.028)**2)
    o=o*(1+(f*CO*.42)[...,None]*np.float32([.55,.95,1.05]));g=(f*CO*np.clip((L-.42)*2.0,0,1)*.85)[...,None];o=1-(1-np.clip(o,0,1))*(1-np.clip(g*np.float32([.42,.80,.98]),0,1))
    for gm,(gx,gy,c,d),fa in zip(gem,G,(.0,.33,.66)):
        q=.5+.5*math.cos(a-T2*fa);sw=np.exp(-(((X-gx)/c+(Y-gy)/d*.5-1.7*math.sin(a-T2*fa))/.38)**2)
        o=o*(1+gm[...,None]*1.1*q)+(gm*(sw*.55+q*.10))[...,None]*np.float32([1,.62,.30])
    for ex,ey,fa in E_:
        q=max(0,math.cos(a*2-T2*fa))**2;o+=(MA*np.exp(-(((X-ex)**2+(Y-ey)**2)/95**2)**2)*q*.42)[...,None]*np.float32([.55,.88,1])
    m=np.zeros((H,W),np.float32)
    for x0,y0,fa,R in P:
        q=max(0,math.cos(a*2-T2*fa))**5
        if q>.03:brilhinho(m,x0,y0,R*1.45,q*1.5)
    for ex,ey,fa in E_[:5]:
        q=max(0,math.cos(a*2-T2*fa))**6
        if q>.03:brilhinho(m,ex*k,ey*k,46,q*1.2)
    o+=np.clip(m,0,1.2)[...,None]*np.float32([.80,.95,1])
    b=cv2.GaussianBlur(cv2.resize(np.clip(o-S,0,1),(W//6,H//6),interpolation=cv2.INTER_AREA),(0,0),4);o+=cv2.resize(b,(W,H))*.30
    A=cv2.getRotationMatrix2D((W*.5,H*.6),0,1.012-.012*math.cos(a))
    return (np.clip(cv2.warpAffine(o,A,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    if len(sys.argv)>1:cv2.imwrite('z.png',np.hstack([cv2.resize(frame(i),(640,800),interpolation=3) for i in(0,40,85,130)]));sys.exit()
    out='/home/user/Chagas019/artes/coroa-aparecida/coroa-brilhando.mp4'
    p=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 30 -i - -vf scale=out_color_matrix=bt709 -c:v libx264 -crf 16 -preset fast -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart {out}'.split(),stdin=subprocess.PIPE)
    with Pool() as po:fr=po.map(frame,range(N),6)
    for f in fr*2:p.stdin.write(f.tobytes())
    p.stdin.close();print(p.wait())
