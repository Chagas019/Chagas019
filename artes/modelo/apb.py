import subprocess,sys,random,math
s=open('sj.py').read();s=s[:s.index("sol=''")].replace("raio=lambda *a:''\n",'')
exec(s)
CS=CS.replace('radial-gradient(ellipse 90% 70% at 50% 34%,#fbf4e4,#fbf4e400),linear-gradient(#efe4cd,#dccaa8 60%,#c6b087)','radial-gradient(ellipse 80% 55% at 50% 38%,#b4605a88,#b4605a00),linear-gradient(#a95c59,#96443f 48%,#742c2b)')
G=lambda h:h.replace('#b07a2c','#ffec6e').replace('#7a4a14','#f7b500')
R=lambda *a:''
LG=LG.replace('brightness(0);opacity:.75','brightness(0) sepia(1) invert(.82) saturate(1.6);opacity:.9')
def disco(cx,cy,r):
    rd=random.Random(5);o=f'<svg style="left:0;top:0" width="1080" height="1350"><defs><filter id="d" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".006 .012" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="16"/></filter></defs><g filter="url(#d)" fill="none"><circle cx="{cx}" cy="{cy}" r="{r}" fill="#cdb176"/>'
    for i in range(46):
        q=r*(.45+.54*rd.random());a=rd.random()*360;L=2*math.pi*q;f=.12+.3*rd.random()
        o+=f'<circle cx="{cx}" cy="{cy}" r="{q:.0f}" stroke="{rd.choice(["#e6cf98","#dcc188","#bd9e60","#efdcab"])}" stroke-width="{6+22*rd.random():.0f}" stroke-linecap="round" opacity="{.35+.4*rd.random():.2f}" stroke-dasharray="{L*f:.0f} {L:.0f}" transform="rotate({a:.0f} {cx} {cy})"/>'
    return o+f'<circle cx="{cx}" cy="{cy}" r="{r*.6:.0f}" fill="#d6bb80" opacity=".55"/></g></svg>'
exec(open('nicpos.py').read())
st=lambda x,y,s:f'<svg style="left:{x-s}px;top:{y-s}px" width="{2*s}" height="{2*s}" viewBox="-10 -10 20 20"><path d="M0 -10Q0 0 10 0Q0 0 0 10Q0 0 -10 0Q0 0 0 -10Z" fill="#ffd21f"/></svg>'
img=lambda f,u,x,y:f'<img src="{f}" style="left:{x:.1f}px;top:{y:.1f}px;width:{480*u:.1f}px;filter:drop-shadow(0 0 1.5px #f3dfb2) drop-shadow(0 0 1px #f3dfb2)">'
CS=CS.replace('#b4605a88,#b4605a00','#1fae5a88,#1fae5a00').replace('#a95c59,#96443f 48%,#742c2b','#0f9a48,#007a37 48%,#00451f').replace('</style>','@font-face{font-family:CG;src:url(cg.ttf)}</style>')
v=4.06
def azul(cx,cy,q):
    h=disco(cx,cy,q)
    for a,b in(('#cdb176','#12327f'),('#e6cf98','#2a56b0'),('#dcc188','#1d439a'),('#bd9e60','#0b2466'),('#efdcab','#3a68c4'),('#d6bb80','#17398c'),('id="d"','id="e"'),('url(#d)','url(#e)')):h=h.replace(a,b)
    return h
def losango():
    rd=random.Random(9);cx,cy=540,560;o=f'<svg style="left:0;top:0" width="1080" height="1350"><defs><filter id="f" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".006 .012" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="16"/></filter></defs><g filter="url(#f)">'
    d=lambda k:f'M{cx-500*k:.0f} {cy}L{cx} {cy-520*k:.0f}L{cx+500*k:.0f} {cy}L{cx} {cy+520*k:.0f}Z'
    o+=f'<path d="{d(1)}" fill="#ffcf1a" stroke="#ffcf1a" stroke-width="14" stroke-linejoin="round"/>'
    for i in range(26):
        L=2900;o+=f'<path d="{d(.72+.27*rd.random())}" fill="none" stroke="{rd.choice(["#ffe05a","#f7b500","#ffd83a","#ffea8c"])}" stroke-width="{5+14*rd.random():.0f}" stroke-linecap="round" stroke-linejoin="round" opacity="{.3+.4*rd.random():.2f}" stroke-dasharray="{200+500*rd.random():.0f} {L}" stroke-dashoffset="-{rd.random()*2000:.0f}"/>'
    return o+'</g></svg>'
P={1:G(T('Santuário de Nossa Senhora',540,150,760,62,'middle').replace('<text','<text word-spacing="14"')+T('Aparecida',540,282,860,150,'middle'))+img('sa.png',2.1,540-240*2.1,1160-424*2.1)+'<div style="left:760px;top:1168px;font:38px CG;letter-spacing:1px;color:#ffe27a;transform:rotate(-3deg)">chagas_criativo</div>'+LG,
2:losango()+azul(556,520,372)+img('sa.png',v,540-222*v,130-110*v),
3:G(T('Nossa Senhora',540,520,560,70,'middle')+T('Aparecida',540,636,660,122,'middle'))+G(f'<p class="t" style="left:0;top:676px;{cen};font-size:52px;line-height:64px;color:#ffffff">Rainha e Padroeira do Brasil,<br>rogai por nós!</p>')+st(540,850,16)+f'<p class="t" style="left:0;top:1130px;{cen};font-size:30px;line-height:38px;letter-spacing:2px;color:#ffe27a">SIGA CHAGAS CATÓLICO E CHAGAS CRIATIVO</p><svg style="left:512px;top:1186px" width="56" height="56"><circle cx="28" cy="28" r="28" fill="#ffd21f"/><g fill="none" stroke="#00602b" stroke-width="3"><rect x="15" y="15" width="26" height="26" rx="8"/><circle cx="28" cy="28" r="6.5"/></g><circle cx="35.5" cy="20.5" r="1.9" fill="#00602b"/></svg>'}
for n,c in P.items():open(f'r{n}.html','w').write(CS+f'<div class="p">{c}</div>')
q=[subprocess.Popen(['node','g4k.js',f'r{n}',f'r{n}.png']) for n in P]
for x in q:assert x.wait()==0
import cv2,numpy as np
cv2.imwrite('z.png',np.hstack([cv2.resize(cv2.imread(f'r{i}.png'),(800,1000),interpolation=3) for i in P]))
