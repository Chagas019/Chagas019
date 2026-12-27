import re,cv2,numpy as np
s=open('nicho.py').read();exec(s[:s.index('# 1 capa')].replace("mosaico('mo","0 and mosaico('mo"))
# ---- figura: sem aureola, base dourada
a=cv2.imread('nb.png',-1);H,W=a.shape[:2];q=H/1300
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);yy/=q;xx/=q
d=np.hypot(xx-520,yy-265);B,G_,R=[a[...,i].astype(np.float32) for i in range(3)]
yel=((R>200)&(G_>140)&(B<110)).astype(np.uint8)
n,lab=cv2.connectedComponents(yel);rm=np.zeros((H,W),bool)
for x,y in((375,250),(665,250),(400,180),(640,180)):
    l=lab[int(y*q),int(x*q)]
    if l:rm|=lab==l
edge=np.interp(yy,[0,245,400,1300],[60,60,120,400])
ring=(d>160)&(d<195)&~((yy<135)&(abs(xx-520)<103))&(abs(xx-520)>edge+2)&(yy<410)
m=cv2.dilate((rm|ring).astype(np.uint8),np.ones((9,9)))*(((abs(xx-520)>edge+2)|(yy<240))&(yy<410))
m=(m.astype(bool)&(rm|ring|((R+G_)>150)))|ring
a[...,3]=np.where(m,0,a[...,3])
lum=(.3*R+.59*G_+.11*B);br=(yy>1140)&(R>B+18)&(R<190)&(G_<130)
t=np.clip((lum-20)/80,0,1)[...,None];gold=np.array([20,95,150])*(1-t)+np.array([70,200,248])*t
a[...,:3]=np.where(br[...,None],gold,a[...,:3]).astype(np.uint8);
for x0,x1 in((294,433),(607,742)):
    Y0,Y1,X0,X1=int(700*q),int(950*q),int((x0-20)*q),int((x1+20)*q);c=a[Y0:Y1,X0:X1,:3].copy()
    M=((c[...,2].astype(int)>c[...,0].astype(int)-2)&(c.max(2)>28)).astype(np.uint8)
    ly,lx=np.mgrid[Y0:Y1,X0:X1]/q;M[(lx<x0)|(lx>x1)|(ly<727)|(ly>927)]=0;M=cv2.dilate(M,np.ones((15,15)))
    sm=cv2.resize(c,None,fx=.3,fy=.3,interpolation=3);sM=cv2.resize(M,(sm.shape[1],sm.shape[0]),interpolation=0)
    f=cv2.resize(cv2.inpaint(sm,sM,5,cv2.INPAINT_TELEA),(c.shape[1],c.shape[0]),interpolation=2)
    w_=cv2.GaussianBlur(M.astype(np.float32),(0,0),3)[...,None];a[Y0:Y1,X0:X1,:3]=(c*(1-w_)+f*w_).astype(np.uint8)
assert cv2.imwrite('nf.png',a)
# ---- bandeiras, franja e base
def br_(x,y,r,k=1):
    return f'<g transform="translate({x} {y}) rotate({r}) scale({k})" stroke="{K}" stroke-linejoin="round"><rect x="-68" y="-46" width="136" height="92" fill="#1f8a43" stroke-width="5"/><path d="M-56 0L0 -36L56 0L0 36Z" fill="#fbd12e" stroke-width="2.5"/><circle r="21" fill="#1d3a86" stroke-width="2"/><path d="M-20 -3Q2 -10 20 7" fill="none" stroke="#fff" stroke-width="5"/></g>'
def vt(x,y,r,k=1):
    return f'<g transform="translate({x} {y}) rotate({r}) scale({k})" stroke="{K}" stroke-linejoin="round"><rect x="-54" y="-40" width="108" height="80" fill="#fff6e0" stroke-width="5"/><path d="M-54 -40H0V40H-54Z" fill="#f7c02c" stroke-width="2.5"/><g fill="none" stroke="#a8741a" stroke-width="5" stroke-linecap="round"><path d="M15 24L37 -4M39 24L17 -4" stroke-width="4"/><circle cx="13" cy="27" r="4" stroke-width="3"/><circle cx="41" cy="27" r="4" stroke-width="3"/><path d="M37 -4l6 4M33 1l5 4M17 -4l-6 4M21 1l-5 4" stroke-width="3"/></g><path d="M18 -12Q18 -26 27 -31Q36 -26 36 -12Z" fill="#e2a52c" stroke="#a8741a" stroke-width="2"/><path d="M18 -18H36" stroke="#a8741a" stroke-width="2"/></g>'
def franja(pts):
    o='';p=np.array(pts,float);L=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]
    for i,e in enumerate(np.arange(4,L[-1]-2,9.5)):
        x=np.interp(e,L,p[:,0]);y=np.interp(e,L,p[:,1]);h=46+(i%3)*4;c=('#f7cf58','#e2a52c','#ffe58f')[i%3]
        o+=f'<path d="M{x:.1f} {y-4:.1f}q{2 if i%2 else -2} {h/2} 0 {h}" stroke="{K}" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M{x:.1f} {y-4:.1f}q{2 if i%2 else -2} {h/2} 0 {h}" stroke="{c}" stroke-width="6.5" fill="none" stroke-linecap="round"/>'
    return o+'<path d="M'+'L'.join(f'{x} {y-4}' for x,y in pts)+f'" fill="none" stroke="{K}" stroke-width="15" stroke-linejoin="round"/><path d="M'+'L'.join(f'{x} {y-4}' for x,y in pts)+'" fill="none" stroke="#f0bd45" stroke-width="8" stroke-linejoin="round"/>'
esp=lambda x,y,r:f'<path d="M{x-r} {y}a{r} {r} 0 1 1 {r} {r}a{r*.65} {r*.65} 0 1 1 {r*.6} {-r*.6}" fill="none" stroke="#7a4a0c" stroke-width="4" stroke-linecap="round"/>'
hL=[(224,1112),(288,1136),(372,1150),(392,1158),(492,1162)];hR=[(548,1162),(650,1158),(668,1150),(752,1136),(816,1112)]
def dona(u,x,y):
    w,h=480*u,600*u
    ex='<defs><filter id="bl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter></defs>'
    ex+=vt(352,884,-14,.95)+br_(371,790,-14,.9)+vt(684,886,14,.95)+br_(666,790,14,.9)
    ex+=''.join(esp(px,py,13) for px,py in((400,1226),(438,1240),(602,1240),(640,1226)))
    ex+=franja(hL)+franja(hR)
    ex+='<text transform="translate(511 872) rotate(-90)" font-family="CG" font-size="30" letter-spacing="1.3" fill="#e8c77a" opacity=".92">@chagas_criativo</text>'
    return f'<img src="nf.png" style="left:{x:.1f}px;top:{y:.1f}px;width:{w:.1f}px;height:{h:.1f}px"><svg style="left:{x:.1f}px;top:{y:.1f}px" width="{w:.1f}" height="{h:.1f}" viewBox="0 0 1040 1300">{ex}</svg>'
# ---- parede de azulejos com peixes em relevo
def peixe(x,y,r,k):
    p='M-62 34C-44 6 -34 -34 6 -44C34 -50 58 -34 66 -8C50 -22 30 -20 18 -6C2 14 -24 34 -62 34Z'
    return f'<g transform="translate({x} {y}) rotate({r}) scale({k})"><path d="{p}" fill="#8a4f0c" transform="translate(5 8)" opacity=".6"/><path d="{p}" fill="#f0b73a" stroke="{K}" stroke-width="5" stroke-linejoin="round"/><path d="M-40 24C-22 4 -18 -24 10 -34C28 -38 42 -32 52 -22" fill="none" stroke="#fff0b0" stroke-width="7" stroke-linecap="round"/><path d="M-58 32L-88 22L-78 40L-90 58L-54 40Z" fill="#f0b73a" stroke="{K}" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="-22" r="4.5" fill="{K}"/></g>'
def parede(x0,y0,x1,y1,t,seed):
    rd=random.Random(seed);o='';j=0
    for y in range(y0,y1,t):
        for i,x in enumerate(range(x0,x1,t)):
            o+=f'<rect x="{x}" y="{y}" width="{t}" height="{t}" fill="{rd.choice(["#d0912a","#c98a24","#d99b32","#c4831f"])}" stroke="#4a2a08" stroke-width="4"/>'
            for _ in range(15):
                a_,b_=x+rd.uniform(12,t-44),y+rd.uniform(10,t-10);o+=f'<path d="M{a_:.0f} {b_:.0f}q{rd.uniform(8,16):.0f} {rd.uniform(-7,7):.0f} {rd.uniform(18,32):.0f} 0" fill="none" stroke="{rd.choice(["#f3c65c","#8f5a12","#ecb648"])}" stroke-width="3.5" stroke-linecap="round" opacity=".75"/>'
            if (i+j)%2==0:o+=peixe(x+t/2,y+t/2,rd.choice([0,85,-80,180,140,-30]),t/165)
        j+=1
    return o
def cena(cx,cy,S,seed=5):
    # quadro S x S centrado, com faixa da inscricao
    b=S*.105;x,y=cx-S/2,cy-S/2;i=S/2-b;fs=S*.055;rd=random.Random(2)
    o=parede(int(cx-1100),int(cy-1200),int(cx+1100),int(cy+1200),150,seed)
    o+=f'<rect x="{x-10}" y="{y-10}" width="{S+20}" height="{S+20}" fill="#5a3208"/><rect x="{x}" y="{y}" width="{S}" height="{S}" fill="#f3d98c" stroke="{K}" stroke-width="6"/>'
    for c in((-1,-1),(1,-1),(1,1),(-1,1)):o+=f'<path d="M{cx+c[0]*S/2} {cy+c[1]*S/2}L{cx+c[0]*i} {cy+c[1]*i}" stroke="{K}" stroke-width="4"/>'
    f=S/2-b/2;L=lambda t,X,Y,r:f'<text transform="translate({X} {Y}) rotate({r})" text-anchor="middle" dy=".35em" font-family="CD" font-weight="700" font-size="{fs}" letter-spacing="{S*.012}" fill="#1f1204">{t}</text>'
    o+=L('a Esposa',cx,cy-f,0)+L('dizem: Amém!',cx+f,cy,90)+L('Vem, Senhor Jesus!',cx,cy+f,0)+L('O Espírito e',cx-f,cy,-90)
    o+=f'<rect x="{cx-i}" y="{cy-i}" width="{2*i}" height="{2*i}" fill="#dba432" stroke="{K}" stroke-width="6"/>'
    r=S*.355;r2=S*.395
    st_=S/38;n=int(2*i/st_)
    for g in range(n):
        for h in range(n):
            px,py=cx-i+(g+.5+.5*(h%2))*st_,cy-i+(h+.5)*st_
            if px<cx+i-st_*.6:o+=f'<path d="M{px-st_*.3:.1f} {py:.1f}a{st_*.32:.1f} {st_*.3:.1f} 0 0 1 {st_*.6:.1f} 0" fill="none" stroke="#f6cd66" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>'
    o+=f'<path d="{zz(cx+6,cy+10,r,r2,36)}" fill="#6b3f0c" opacity=".55"/><path d="{zz(cx,cy,r,r2,36)}" fill="#f9d873" stroke="{K}" stroke-width="6" stroke-linejoin="round"/><circle cx="{cx}" cy="{cy}" r="{r*.965}" fill="url(#gl)" stroke="{K}" stroke-width="6"/><path d="M{cx-r*.86} {cy+r*.2}A{r*.88} {r*.88} 0 0 0 {cx-r*.1} {cy+r*.87}" fill="none" stroke="#fff3bd" stroke-width="{S*.013}" stroke-linecap="round" opacity=".9"/>'
    for ex,ey,er in((-.27,-.17,.036),(-.17,-.24,.024),(-.29,-.03,.026),(-.2,-.06,.034),(-.3,.09,.026),(-.25,.2,.034),(.26,-.16,.03),(.18,-.24,.024),(.29,.03,.032),(.27,.17,.028)):o+=est(cx+ex*S,cy+ey*S,er*S)
    return o
RD='<filter id="z"/>'
def tela(inner,rot,ox=540,oy=675):return f'<div style="left:0;top:0;width:1080px;height:1350px;transform-origin:{ox}px {oy}px;transform:rotate({rot}deg)">{inner}</div>'
sv=lambda c:svg(c).replace('style="left:0;top:0"','style="left:0;top:0;overflow:visible"',1)
def sombra(cx,cy,w):return f'<div style="left:{cx-w/2}px;top:{cy}px;width:{w}px;height:50px;border-radius:50%;background:#4a2a0888;filter:blur(14px)"></div>'
LT='<div style="left:0;top:0;width:1080px;height:420px;background:linear-gradient(#ffedb4f2 0,#ffe6a0e0 52%,#ffe6a000)"></div>'
P={}
u=1.15
P[1]=tela(sv(cena(540,850,880))+sombra(540,1168,420)+dona(u,540-240*u,1190-594*u),8,540,850)+LT+G(T('Nossa Senhora',540,122,560,60,'middle')+T('Aparecida',540,232,760,128,'middle'))+LG1.replace('top:1236px','top:1246px')
v=2.75
P[2]=tela(sv(cena(540,820,1860,9))+dona(v,540-240*v,40),8,540,675)
src=open('apm.py').read();k=src.index("3:G(T('Nossa Senhora'");a0=src.index("+G(f'<p",k)+1;b0=src.index("</svg>'}",a0)+7
P[3]=tela(sv(parede(-300,-300,1500,1700,150,3)),8)+svg(f'<rect x="100" y="120" width="880" height="1180" fill="#5a3208"/><rect x="92" y="110" width="896" height="1180" fill="#d19a3c" stroke="{K}" stroke-width="7"/><rect x="128" y="146" width="824" height="1108" fill="url(#cr)" stroke="{K}" stroke-width="6"/>'+f'<path d="{zz(540,300,74,96,24)}" fill="#f9d873" stroke="{K}" stroke-width="5" stroke-linejoin="round"/><circle cx="540" cy="300" r="66" fill="url(#gl)" stroke="{K}" stroke-width="5"/>'+est(540,300,38))+G(T('Nossa Senhora',540,520,540,70,'middle')+T('Aparecida',540,632,600,122,'middle'))+eval(src[a0:b0])
for n,c in P.items():open(f'f{n}.html','w').write('<!doctype html><meta charset="utf-8"><style>.p div,.p img,.p svg{{position:absolute}}</style>'.replace('{{','{').replace('}}','}')+CS+f'<div class="p">{c}</div>')
ps=[subprocess.Popen(['node','g4k.js',f'f{n}',f'f{n}.png']) for n in P]
for x in ps:assert x.wait()==0
x=cv2.imread('f2.png');cv2.imwrite('z2.png',cv2.resize(x[2500:3840,300:2400],None,fx=.6,fy=.6,interpolation=3));cv2.imwrite('z.png',np.hstack([cv2.resize(cv2.imread(f'f{i}.png'),(800,1000),interpolation=3) for i in (1,2)]))
