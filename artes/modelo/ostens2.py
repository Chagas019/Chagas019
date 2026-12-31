# ostensorio 2027: cena do Canva no angulo da foto + frase ao redor
import cv2,numpy as np,subprocess,math
from giro import grao
a=cv2.imread('ost2.png')[...,:3];H,W=a.shape[:2];q=W/1080;dy=int(98*q)
f=a.astype(np.float32);f=(f+(f-cv2.GaussianBlur(f,(0,0),3))*.7).clip(0,255).astype(np.uint8)
f=cv2.copyMakeBorder(f,dy,0,0,0,cv2.BORDER_REFLECT_101)[:H];cv2.imwrite('ost2_v.png',f)
FF=''.join(f'@font-face{{font-family:{n};src:url({u})}}' for n,u in dict(CG='cg.ttf',IS='ft2/instrument-serif/package/files/instrument-serif-latin-400-normal.woff2').items())
C,O='#fbf3e2','#ffd27a'
ox,oy,rx,ry,an=551,566,356,440,27
P=lambda g:(ox+rx*math.cos(math.radians(g)),oy+ry*math.sin(math.radians(g)))
p1,p2=P(180-an),P(an);N=2000;pt=[P(180-an+(180+2*an)*i/N) for i in range(N+1)];Ln=sum(math.dist(pt[i],pt[i+1]) for i in range(N));print('arco',Ln)
svg=f"""<svg width="1080" height="1350" viewBox="0 0 1080 1350" xmlns="http://www.w3.org/2000/svg"><defs>
<radialGradient id="g" gradientUnits="userSpaceOnUse" cx="{ox}" cy="{oy}" r="760"><stop stop-color="#ff1a2a" stop-opacity=".30"/><stop offset=".6" stop-color="#ff1a2a" stop-opacity=".12"/><stop offset="1" stop-color="#ff1a2a" stop-opacity="0"/></radialGradient>
<path id="arc" d="M{p1[0]} {p1[1]}A{rx} {ry} 0 1 1 {p2[0]} {p2[1]}"/></defs>
<image href="ost2_v.png" width="1080" height="1350"/><rect width="1080" height="1000" fill="url(#g)" style="mix-blend-mode:soft-light"/>
<text font-family="IS" font-size="80" fill="{C}"><textPath href="#arc" textLength="{Ln-6:.0f}" lengthAdjust="spacingAndGlyphs">Que <tspan fill="{O}">2027</tspan> seja inteiramente da Tua vontade, <tspan fill="{O}">Jesus</tspan></textPath></text>
<text transform="translate(690 1190) rotate(-9)" font-family="CG" font-size="27" fill="#aab6dc">chagas_criativo</text>
<image href="lgw.svg" x="485" y="1240" width="110" height="66" opacity=".92"/></svg>"""
open('os2.html','w').write(f'<!DOCTYPE html><meta charset="utf-8"><style>{FF}*{{margin:0}}svg{{display:block}}</style>'+svg)
subprocess.run(['node','g4k.js','os2','os2.png'],check=True);z=grao(cv2.imread('os2.png'));cv2.imwrite('../jesus-2027-ostensorio-canva-4k.jpg',z,[1,95]);print(z.shape)
cv2.imwrite('z.png',cv2.resize(z,(1080,1350),interpolation=3));cv2.imwrite('z2.png',z[1100:2200,1000:2300])
