# ostensorio no angulo da foto: gira o desenho frontal, com espessura, luz da direita, altar, cordeiro e vela
import cv2,numpy as np,subprocess
from giro import grao
a=cv2.imread('ost.png')[...,:3];H,W=a.shape[:2];q=W/1080
f=a.astype(np.float32);f=(f+(f-cv2.GaussianBlur(f,(0,0),3))*.7).clip(0,255)
bg=np.median(a[:200,:400].reshape(-1,3),0).astype(np.float32);d=np.abs(a.astype(np.float32)-bg).max(2)
n,l,s,_=cv2.connectedComponentsWithStats((d<26).astype(np.uint8),connectivity=4);cen=l[int(446*q),int(540*q)]
ext=np.zeros((H,W),np.uint8)
for i in range(1,n):
    if s[i,4]<900 or i==cen:continue
    k=l==i;yy,xx=np.where(k);r=np.hypot(xx/q-540,yy/q-446)
    if s[i,4]>200000 or (np.median(d[k])<7 and d[k].mean()<8 and r.min()>112 and yy.max()/q<800):ext[k]=1
ext=cv2.morphologyEx(ext,cv2.MORPH_OPEN,np.ones((7,7),np.uint8))
near=cv2.dilate(ext,np.ones((13,13)))>0;t=np.clip((1-f.mean(2)/bg.mean())*2.2,0,1);al=np.where(near,t,1);al[(ext>0)&(d<9)]=0
c=(f-bg*(1-al[...,None]))/np.maximum(al,.1)[...,None];c=np.where((near&(al<.97))[...,None],c*(al[...,None]**2)*.5,c);im=np.dstack([c.clip(0,255)*al[...,None],al*255]).astype(np.float32)
# giro: destino -> origem
CX,CY=540,446;K=1.05;ox,oy=548,612
Y,X=np.mgrid[0:H,0:W].astype(np.float32)/q
def vira(dx=0,dy=0):
    x=(X-ox-dx)/K;y=(Y-oy-dy)/K;m=np.clip((y-262)/90,0,1);m=m*m*(3-2*m)
    sx=.70*(1-m)+.93*m;xo=x/sx;xo=xo*(1+.00045*xo*(1-m));yy=(y+.13*x*(1-m))/(1+.00042*xo*(1-m))
    return cv2.remap(im,((xo+CX)*q),((yy+CY)*q),cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=0).clip(0,255)
o=np.zeros((H,W,4),np.float32)
lim=1-((np.abs(X-ox)<72)&(Y>oy+232)|(Y>oy+345)).astype(np.float32)          # a espessura so vale para o disco
for i in range(11,0,-1):
    v=vira(-i*1.25,i*.35);A=(v[...,3:]/255)*lim[...,None];co=np.array([22,58,112] if i<11 else [8,8,10],np.float32)
    o[...,:3]=o[...,:3]*(1-A)+co*A;o[...,3:]=np.maximum(o[...,3:],A*255)
v=vira();A=v[...,3:]/255;o[...,:3]=o[...,:3]*(1-A)+v[...,:3];o[...,3:]=np.maximum(o[...,3:],v[...,3:])
u=np.clip((X-ox)/250*.5+.5,0,1);ho=((X-ox)/68)**2+((Y-oy)/90)**2<1.0
g=np.where(ho,1,.80+.55*u)[...,None];tint=np.array([.72,.72,.98],np.float32)*(1-u[...,None])+np.array([1,1.02,1.03],np.float32)*u[...,None];tint=np.where(ho[...,None],1,tint)
rgb=(o[...,:3]/np.maximum(o[...,3:]/255,.02))*g*tint
cv2.imwrite('ost_v.png',np.dstack([rgb.clip(0,255),o[...,3]]).astype(np.uint8))
# cordeiro tracado da foto
ph=cv2.imread('/root/.claude/uploads/280b453a-49d4-5e53-824c-14c18f8030d0/efc3e13c-image.jpg');e=ph.shape[1]/719;print(ph.shape)
r=ph[int(760*e):int(935*e),int(145*e):int(290*e)];r=cv2.resize(r,(1160,1400),interpolation=cv2.INTER_CUBIC);y=cv2.GaussianBlur(r[...,1],(0,0),9);_,m=cv2.threshold(y,0,255,cv2.THRESH_OTSU);m[:,:5]=0;M=cv2.GaussianBlur(m,(0,0),2);cv2.imwrite('lamb.png',np.dstack([np.full_like(m,205),np.full_like(m,226),np.full_like(m,240),M]))

FF=''.join(f'@font-face{{font-family:{n};src:url({u})}}' for n,u in dict(CG='cg.ttf',IS='ft2/instrument-serif/package/files/instrument-serif-latin-400-normal.woff2').items())
C,O='#fbf3e2','#ffd27a'
import math
rx,ry,an=368,462,34;P=lambda g,rx=rx,ry=ry:(ox+rx*math.cos(math.radians(g)),oy+ry*math.sin(math.radians(g)))
p1,p2=P(180-an),P(an)
ed=lambda x:1206-.118*x
svg=f"""<svg width="1080" height="1350" viewBox="0 0 1080 1350" xmlns="http://www.w3.org/2000/svg"><defs>
<radialGradient id="bg" gradientUnits="userSpaceOnUse" cx="690" cy="660" r="860"><stop stop-color="#d4121f"/><stop offset=".45" stop-color="#ab0d20"/><stop offset="1" stop-color="#560a20"/></radialGradient>
<linearGradient id="al" x2="0" y2="1"><stop stop-color="#1b2647"/><stop offset="1" stop-color="#0b1127"/></linearGradient>
<radialGradient id="gl"><stop stop-color="#ffdf9a" stop-opacity=".75"/><stop offset="1" stop-color="#ffb25a" stop-opacity="0"/></radialGradient>
<clipPath id="pc"><ellipse cx="205" cy="1072" rx="150" ry="158"/></clipPath>
<path id="arc" d="M{p1[0]} {p1[1]}A{rx} {ry} 0 1 1 {p2[0]} {p2[1]}"/></defs>
<rect width="1080" height="1350" fill="url(#bg)"/>
<g stroke="#0c0508" stroke-linejoin="round"><ellipse cx="193" cy="1077" rx="154" ry="162" fill="#0c0508"/><ellipse cx="205" cy="1072" rx="150" ry="158" fill="#4a0d1c" stroke-width="6"/>
<g clip-path="url(#pc)"><path d="M205 925L330 1072L205 1225L80 1072Z" fill="#7a1226" stroke-width="5"/><path d="M205 925L80 1072L205 1225L165 1072Z" fill="#0c0508" opacity=".45" stroke="none"/></g></g>
<g transform="translate(118 987) scale(.158)" ><image href="lamb.png" width="1160" height="1400" style="filter:drop-shadow(0 0 9px #0c0508) drop-shadow(0 0 7px #0c0508) drop-shadow(0 0 3px #0c0508)"/></g><path transform="translate(0 19)" d="M222 1069c-6-9-19-4-17 7 2 9 12 13 17 19 5-6 15-10 17-19 2-11-11-16-17-7Z" fill="#d4121f" stroke="#0c0508" stroke-width="4"/>
<image href="ost_v.png" width="1080" height="1350"/>
<circle cx="1022" cy="838" r="150" fill="url(#gl)"/>
<g stroke="#0c0508" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M982 905Q1022 890 1062 905V1040H982Z" fill="#f3e3c3"/><path d="M982 905Q1022 890 1062 905Q1050 922 1040 916V948Q1030 960 1024 944V920Q1000 924 982 905Z" fill="#fffaf0"/><path d="M982 912V1040H1002V930Z" fill="#0c0508" stroke="none"/><path d="M1022 902V880" fill="none"/><path d="M1022 886C1000 872 1008 846 1024 820C1038 846 1046 870 1022 886Z" fill="#ffb52e"/><path d="M1022 880C1013 872 1016 858 1024 846C1031 860 1034 872 1022 880Z" fill="#fff3c4" stroke="none"/>
<path d="M974 1026H1072V1062H974Z" fill="#8a5a1c"/><path d="M974 1026H1000V1062H974Z" fill="#0c0508"/><ellipse cx="1023" cy="1066" rx="76" ry="13" fill="#b57a27"/><path d="M1000 1078H1046L1052 1110H994Z" fill="#8a5a1c"/></g>
<path d="M-10 {ed(-10)}L1090 {ed(1090)}V1360H-10Z" fill="url(#al)"/><path d="M-10 {ed(-10)}L1090 {ed(1090)}" stroke="#0c0508" stroke-width="9"/><path d="M-10 {ed(-10)+13}L1090 {ed(1090)+13}" stroke="#46588f" stroke-width="5"/>
<text font-family="IS" font-size="84" fill="{C}"><textPath href="#arc" textLength="@L@" lengthAdjust="spacingAndGlyphs">Que <tspan fill="{O}">2027</tspan> seja inteiramente da Tua vontade, <tspan fill="{O}">Jesus</tspan></textPath></text>
<text transform="translate(70 {ed(70)+62}) rotate(-6.7)" font-family="CG" font-size="27" fill="#aab6dc">chagas_criativo</text>
<image href="lgw.svg" x="485" y="1240" width="110" height="66" opacity=".92"/></svg>"""
N=2000;pt=[P(180-an+(180+2*an)*i/N) for i in range(N+1)];Ln=sum(math.dist(pt[i],pt[i+1]) for i in range(N));print('arco',Ln)
open('os1.html','w').write(f'<!DOCTYPE html><meta charset="utf-8"><style>{FF}*{{margin:0}}svg{{display:block}}</style>'+svg.replace('@L@',f'{Ln-6:.0f}'))
subprocess.run(['node','g4k.js','os1','os1.png'],check=True);z=grao(cv2.imread('os1.png'));cv2.imwrite('../jesus-2027-ostensorio-4k.jpg',z,[1,95]);print(z.shape);cv2.imwrite('z.png',cv2.resize(z,(1080,1350),interpolation=3))
