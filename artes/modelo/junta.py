import cv2,numpy as np,subprocess,math
LOSTXT=open('losango.py').read()
pass
exec(LOSTXT[:LOSTXT.index("LB='<img")])
# --- moldura quadrada (de frente), depois entra em perspectiva
def q(f):return [(cx-f,cy-f),(cx+f,cy-f),(cx+f,cy+f),(cx-f,cy+f)]
src=LOSTXT[LOSTXT.index('def quadro'):LOSTXT.index('def est(x,y,r)')]
a=src.index("    o+=L('O ESP");b_=src.index('\n',a)
src=src[:a]+"    m=hS-b/2;o+=L('A ESPOSA',cx,cy-m,0,60)+L('DIZEM: AMÉM',cx+m,cy,90,53)+L('VEM, SENHOR JESUS',cx,cy+m,0,47)+L('O ESPÍRITO E',cx-m,cy,-90,56)"+src[b_:]
x0=src.index("    o+=f'<path d=\"{pth([(x+6");x1=src.index('\n',x0);src=src[:x0]+src[x1+1:]
src=src.replace('abs(a_)+abs(c_)<.94','max(abs(a_),abs(c_))<.95').replace('*i*D','*i')
exec(src)
M=1.56
def page(n,c):open(n+'.html','w').write(PX+CS+f'<div class="p">{c}</div>')
page('ld_f',f'<div style="left:0;top:0;width:1080px;height:1350px;transform-origin:540px 668px;transform:translateY(7px) scale({M})">{svg(quadro())}</div>')
page('ld_b','<div style="left:0;top:0;width:1080px;height:1350px;background:radial-gradient(ellipse 80% 55% at 50% 38%,#17a44b66,#17a44b00),linear-gradient(#0e9946,#0c9044 25%,#06823c 50%,#02632e 75%,#00421c)"></div>');LB='<img src="lgw.svg" style="left:485px;top:1226px;width:110px;opacity:.92">'
subprocess.run(['node','g4k.js','ld_f','ld_f.png'],check=True)
F=cv2.imread('ld_f.png').astype(np.float32);k=F.shape[1]/1080;h=S/2*M;src4=np.float32([[540-h,675-h],[540+h,675-h],[540+h,675+h],[540-h,675+h]])*k
Q=np.float32([[168,262],[905,410],[948,1096],[188,1012]])        # cantos como na foto
EX=np.float32([-30,30])                                           # espessura da moldura
W,H=3072,3840;kk=W/1080
def compor(z,tx,ty,out):
    t=lambda p:np.float32((np.float32(p)*z+[tx,ty])*kk)
    bg=cv2.resize(cv2.imread('ld_b.png'),(W,H)).astype(np.float32)
    sh=np.zeros((H,W),np.uint8);cv2.fillPoly(sh,[np.int32(t(Q+EX+[-6,34]))],255);sh=cv2.GaussianBlur(sh,(0,0),20*z*kk/1.4)[...,None]/255.*.5
    bg=bg*(1-sh)+np.array([14,26,10])*sh
    B=Q+EX
    for idx,c in(((0,3),(40,84,134)),((3,2),(26,58,98))):       # lado esquerdo e lado de baixo
        p=np.int32(t([Q[idx[0]],Q[idx[1]],B[idx[1]],B[idx[0]]])*16);cv2.fillPoly(bg,[p],c,cv2.LINE_AA,4);cv2.polylines(bg,[p],True,(6,22,42),int(4.5*z*kk),cv2.LINE_AA,4)
    H_=cv2.getPerspectiveTransform(src4,t(Q));w=cv2.warpPerspective(F,H_,(W,H),flags=cv2.INTER_CUBIC)
    m=np.zeros(F.shape[:2],np.float32);cv2.fillPoly(m,[np.int32(src4)],1);m=cv2.warpPerspective(m,H_,(W,H))[...,None]
    bg=bg*(1-m)+w*m;cv2.polylines(bg,[np.int32(t(Q)*16)],True,(6,22,42),int(4.5*z*kk),cv2.LINE_AA,4)
    # figura
    f=.41;ang=5.0;a=cv2.imread('cl_cut.png',-1).astype(np.float32);ks=a.shape[1]/1080
    c=np.array([567,947.]);r=math.radians(-ang);s_=f/ks;R=np.array([[math.cos(r),-math.sin(r)],[math.sin(r),math.cos(r)]])*s_
    o=c-R@(np.array([505,1325.])*ks);A=np.hstack([R*z*kk,((o*z+[tx,ty])*kk)[:,None]])
    a[...,:3]*=a[...,3:]/255
    g=cv2.warpAffine(a,A,(W,H),flags=cv2.INTER_AREA if z<1.5 else cv2.INTER_CUBIC)
    al=np.clip(g[...,3:]/255,0,1)
    d=cv2.GaussianBlur(np.roll(al[...,0],(int(12*z*kk),int(20*z*kk)),(0,1)),(0,0),8*z*kk)[...,None]*.42*m
    bg=bg*(1-d)+np.array([8,18,34])*d
    bg=bg*(1-al)+np.clip(g[...,:3],0,255)
    cv2.imwrite(out,bg.clip(0,255).astype(np.uint8))
    return A
subprocess.run(['node','g4k.js','ld_b','ld_b.png'],check=True)
Z=2.1;T2=(540-548*Z,60-372*Z)
def ass(z,tx,ty):
    f=.41;px,py=590-505,1000-1325;r=math.radians(-5);x=567+f*(px*math.cos(r)-py*math.sin(r));y=947+f*(px*math.sin(r)+py*math.cos(r))
    return f'<svg style="left:0;top:0" width="1080" height="1350"><text transform="translate({x*z+tx:.1f} {y*z+ty:.1f}) rotate(-93)" font-family="CG" font-size="{32*f*z:.1f}" letter-spacing="{1.4*f*z:.2f}" fill="#f0d596" opacity=".95">@chagas_criativo</text></svg>'
ps=[]
for n,(z,tx,ty) in enumerate(((1,0,0),(Z,*T2)),1):
    compor(z,tx,ty,f'ld_c{n}.png');page(f'j{n}',f'<img src="ld_c{n}.png" style="left:0;top:0;width:1080px;height:1350px">'+ass(z,tx,ty)+(LB if n==1 else ''));ps.append(subprocess.Popen(['node','g4k.js',f'j{n}',f'j{n}.png']))
for x in ps:assert x.wait()==0
cv2.imwrite('z.png',np.hstack([cv2.resize(cv2.imread(f'j{j}.png'),(960,1200),interpolation=3) for j in(1,2)]))
