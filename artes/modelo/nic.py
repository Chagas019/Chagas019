import subprocess,sys,random,math
s=open('sj.py').read();s=s[:s.index("sol=''")].replace("raio=lambda *a:''\n",'')
exec(s)
CS=CS.replace('radial-gradient(ellipse 90% 70% at 50% 34%,#fbf4e4,#fbf4e400),linear-gradient(#efe4cd,#dccaa8 60%,#c6b087)','radial-gradient(ellipse 80% 55% at 50% 38%,#b4605a88,#b4605a00),linear-gradient(#a95c59,#96443f 48%,#742c2b)')
G=lambda h:h.replace('#b07a2c','#f6e4bb').replace('#7a4a14','#cfa765')
R=lambda *a:raio(*a).replace('#b08d54','#e8b9a4')
LG=LG.replace('brightness(0);opacity:.75','brightness(0) sepia(1) invert(.82) saturate(1.6);opacity:.9')
def disco(cx,cy,r):
    rd=random.Random(5);o=f'<svg style="left:0;top:0" width="1080" height="1350"><defs><filter id="d" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".006 .012" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="16"/></filter></defs><g filter="url(#d)" fill="none"><circle cx="{cx}" cy="{cy}" r="{r}" fill="#cdb176"/>'
    for i in range(46):
        q=r*(.45+.54*rd.random());a=rd.random()*360;L=2*math.pi*q;f=.12+.3*rd.random()
        o+=f'<circle cx="{cx}" cy="{cy}" r="{q:.0f}" stroke="{rd.choice(["#e6cf98","#dcc188","#bd9e60","#efdcab"])}" stroke-width="{6+22*rd.random():.0f}" stroke-linecap="round" opacity="{.35+.4*rd.random():.2f}" stroke-dasharray="{L*f:.0f} {L:.0f}" transform="rotate({a:.0f} {cx} {cy})"/>'
    return o+f'<circle cx="{cx}" cy="{cy}" r="{r*.6:.0f}" fill="#d6bb80" opacity=".55"/></g></svg>'
exec(open('nicpos.py').read())
st=lambda x,y,s:f'<svg style="left:{x-s}px;top:{y-s}px" width="{2*s}" height="{2*s}" viewBox="-10 -10 20 20"><path d="M0 -10Q0 0 10 0Q0 0 0 10Q0 0 -10 0Q0 0 0 -10Z" fill="#f3dfb2"/></svg>'
img=lambda f,u,x,y:f'<img src="{f}" style="left:{x:.1f}px;top:{y:.1f}px;width:{480*u:.1f}px;filter:drop-shadow(0 0 1.5px #f0cdb8) drop-shadow(0 0 1px #f0cdb8)">'
P={1:R(540,CY,170,430,.42,72)+G(T('Ele está',TX,140,430,92)+T('Inclinado',540,266,780,150,'middle'))+f'<svg style="left:0;top:0" width="1080" height="1350"><path d="M250 {FY}L540 {FY-14}L850 {FY}L600 {FY+16}Z" fill="#4a1616" opacity=".55"/></svg>'+img('jf.png',U1,540-FX*U1,FY-FB*U1)+LG,
2:R(540,545,412,466,.6,72)+disco(552,555,392)+img('jp.png',2.5,540-222*2.5,1352-600*2.5+190),
3:G(T('Ele está',240,470,360,70)+T('Inclinado',540,574,600,118,'middle'))+G(f'<p class="t" style="left:0;top:612px;{cen};font-size:52px;line-height:64px;color:#f0dcae">olhando para nós,<br>procurando alguém<br>em espírito, em verdade</p>')+st(540,850,16)+f'<p class="t" style="left:0;top:1130px;{cen};font-size:30px;line-height:38px;letter-spacing:2px;color:#ecd6a6">SIGA CHAGAS CATÓLICO E CHAGAS CRIATIVO</p><svg style="left:512px;top:1186px" width="56" height="56"><circle cx="28" cy="28" r="28" fill="#e6cd98"/><g fill="none" stroke="#7a302e" stroke-width="3"><rect x="15" y="15" width="26" height="26" rx="8"/><circle cx="28" cy="28" r="6.5"/></g><circle cx="35.5" cy="20.5" r="1.9" fill="#7a302e"/></svg>'}
for n,c in P.items():open(f'c{n}.html','w').write(CS+f'<div class="p">{c}</div>')
q=[subprocess.Popen(['node','g4k.js',f'c{n}',f'c{n}.png']) for n in P]
for x in q:assert x.wait()==0
import cv2,numpy as np
cv2.imwrite('z.png',np.hstack([cv2.resize(cv2.imread(f'c{i}.png'),(800,1000),interpolation=3) for i in P]))
