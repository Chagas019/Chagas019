import subprocess,sys,random,math
s=open('sj.py').read();s=s[:s.index("sol=''")].replace("raio=lambda *a:''\n",'')
exec(s)
CS=CS.replace('radial-gradient(ellipse 90% 70% at 50% 34%,#fbf4e4,#fbf4e400),linear-gradient(#efe4cd,#dccaa8 60%,#c6b087)','radial-gradient(ellipse 80% 55% at 50% 38%,#b4605a88,#b4605a00),linear-gradient(#a95c59,#96443f 48%,#742c2b)')
G=lambda h:h.replace('#b07a2c','#1d3f86').replace('#7a4a14','#0b1c4a')
R=lambda *a:''
LG=LG.replace('brightness(0);opacity:.75','brightness(0) sepia(1) invert(.82) saturate(1.6);opacity:.9')
def disco(cx,cy,r):
    rd=random.Random(5);o=f'<svg style="left:0;top:0" width="1080" height="1350"><defs><filter id="d" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".006 .012" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="16"/></filter></defs><g filter="url(#d)" fill="none"><circle cx="{cx}" cy="{cy}" r="{r}" fill="#cdb176"/>'
    for i in range(46):
        q=r*(.45+.54*rd.random());a=rd.random()*360;L=2*math.pi*q;f=.12+.3*rd.random()
        o+=f'<circle cx="{cx}" cy="{cy}" r="{q:.0f}" stroke="{rd.choice(["#e6cf98","#dcc188","#bd9e60","#efdcab"])}" stroke-width="{6+22*rd.random():.0f}" stroke-linecap="round" opacity="{.35+.4*rd.random():.2f}" stroke-dasharray="{L*f:.0f} {L:.0f}" transform="rotate({a:.0f} {cx} {cy})"/>'
    return o+f'<circle cx="{cx}" cy="{cy}" r="{r*.6:.0f}" fill="#d6bb80" opacity=".55"/></g></svg>'
exec(open('nicpos.py').read())
st=lambda x,y,s:f'<svg style="left:{x-s}px;top:{y-s}px" width="{2*s}" height="{2*s}" viewBox="-10 -10 20 20"><path d="M0 -10Q0 0 10 0Q0 0 0 10Q0 0 -10 0Q0 0 0 -10Z" fill="#f3dfb2"/></svg>'
img=lambda f,u,x,y:f'<img src="{f}" style="left:{x:.1f}px;top:{y:.1f}px;width:{480*u:.1f}px;filter:drop-shadow(0 0 1.5px #f3dfb2) drop-shadow(0 0 1px #f3dfb2)">'
CS=CS.replace('#b4605a88,#b4605a00','#f7d98499,#f7d98400').replace('#a95c59,#96443f 48%,#742c2b','#e3b04a,#cf9430 50%,#9a6212').replace('</style>','@font-face{font-family:CG;src:url(cg.ttf)}</style>')

LG=LG.replace('sepia(1) invert(.82) saturate(1.6)','')
st=lambda x,y,s:f'<svg style="left:{x-s}px;top:{y-s}px" width="{2*s}" height="{2*s}" viewBox="-10 -10 20 20"><path d="M0 -10Q0 0 10 0Q0 0 0 10Q0 0 -10 0Q0 0 0 -10Z" fill="#12296a"/></svg>'
def azul(cx,cy,q):
    h=disco(cx,cy,q)
    for a,b in (('#cdb176','#12296a'),('#e6cf98','#28509f'),('#dcc188','#1b3c88'),('#bd9e60','#0b1c50'),('#efdcab','#3561b3'),('#d6bb80','#16337a')):h=h.replace(a,b)
    return h
BR='<g transform="translate({x} {y}) rotate({a}) scale(.74)" stroke="#120d05" stroke-linejoin="round"><rect x="-26" y="-18" width="52" height="36" fill="#12803c" stroke="#e9a51d" stroke-width="3.4"/><rect x="-28" y="-20" width="56" height="40" fill="none" stroke-width="1.2"/><path d="M-21 0L0 -14L21 0L0 14Z" fill="#ffcf1a" stroke-width=".9"/><circle r="7.6" fill="#17388f" stroke-width=".9"/><path d="M-7.2 -2Q1 -4 7 2.6" fill="none" stroke="#fff" stroke-width="1.7"/></g>'
VA='<g transform="translate({x} {y}) rotate({a}) scale(.74)" stroke="#120d05" stroke-linejoin="round"><rect x="-22" y="-22" width="22" height="44" fill="#ffcf1a" stroke="none"/><rect x="0" y="-22" width="22" height="44" fill="#fff" stroke="none"/><rect x="-22" y="-22" width="44" height="44" fill="none" stroke="#e9a51d" stroke-width="3.4"/><rect x="-24" y="-24" width="48" height="48" fill="none" stroke-width="1.2"/><g fill="none" stroke="#c98a12" stroke-width="2"><path d="M5 9L16 -5M17 9L6 -5"/></g><path d="M8 -7Q11 -17 14 -7Z" fill="#e9a51d" stroke-width=".9"/></g>'
def franja():
    rd=random.Random(3);o='<path d="M93 574H387V584H93Z" fill="#c98312" stroke="#120d05" stroke-width="2"/>';x=95
    while x<384:
        L=27+3*rd.random();dx=(x-240)*.035+rd.uniform(-.8,.8);o+=f'<path d="M{x:.1f} 582q{dx*.2:.1f} {L*.5:.1f} {dx:.1f} {L:.1f}" stroke="#120d05" stroke-width="7.4" stroke-linecap="round" fill="none"/><path d="M{x:.1f} 582q{dx*.2:.1f} {L*.5:.1f} {dx:.1f} {L:.1f}" stroke="{rd.choice(["#f2b32a","#e59f1c","#ffc849"])}" stroke-width="4.8" stroke-linecap="round" fill="none"/>';x+=5.55
    return o+'<path d="M94 578H386" stroke="#ffd566" stroke-width="3"/>'
def base():
    rd=random.Random(8);o=''
    for x0,x1,y0,y1,c in((140,340,596,618,"#d9951b"),(122,358,618,632,"#ffcf55"),(132,348,632,664,"#e2a021"),(108,372,664,680,"#f7c545")):o+=f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" rx="3" fill="{c}" stroke="#120d05" stroke-width="3.6"/>'
    for q in range(139,330,16):o+=f'<path d="M{q} 650q6 -12 13 -4q3 9 -5 10q-6 0 -4 -6" fill="none" stroke="#8a5207" stroke-width="2.2" stroke-linecap="round"/>'
    return o+'<path d="M126 621.500H354M112 667.500H368" stroke="#fff0b0" stroke-width="2"/>'
FL=lambda x,y:f'<rect x="{x-20}" y="{y-27}" width="40" height="54" rx="9" fill="#072561"/>'
def santa(u,x,y):
    f=lambda c:f'<svg style="left:{x:.1f}px;top:{y:.1f}px" width="{480*u:.0f}" height="{700*u:.0f}" viewBox="0 0 480 700">{c}</svg>'
    return f(base())+img('na.png',u,x,y)+f(franja()+FL(179,371)+FL(300,371)+FL(160,520)+FL(319,520)+BR.format(x=181,y=371,a=-8)+BR.format(x=299,y=371,a=8)+VA.format(x=160,y=520,a=-6)+VA.format(x=319,y=520,a=6))
u=1.36;v=3.1
P={1:G(T('Nossa Senhora',540,130,640,66,'middle')+T('Aparecida',540,250,800,136,'middle'))+santa(u,540-240*u,278)+'<div style="left:800px;top:1130px;font:38px CG;letter-spacing:1px;color:#0f2456;transform:rotate(-3deg)">chagas_criativo</div>'+LG,
2:azul(540,560,455)+santa(v,540-240*v,90),
3:G(T('Nossa Senhora',540,520,560,70,'middle')+T('Aparecida',540,636,660,122,'middle'))+G(f'<p class="t" style="left:0;top:676px;{cen};font-size:52px;line-height:64px;color:#0f2456">Rainha e Padroeira do Brasil,<br>rogai por nós!</p>')+st(540,850,16)+f'<p class="t" style="left:0;top:1130px;{cen};font-size:30px;line-height:38px;letter-spacing:2px;color:#0f2456">SIGA CHAGAS CATÓLICO E CHAGAS CRIATIVO</p><svg style="left:512px;top:1186px" width="56" height="56"><circle cx="28" cy="28" r="28" fill="#12296a"/><g fill="none" stroke="#f0c765" stroke-width="3"><rect x="15" y="15" width="26" height="26" rx="8"/><circle cx="28" cy="28" r="6.5"/></g><circle cx="35.5" cy="20.5" r="1.9" fill="#f0c765"/></svg>'}
for n,c in P.items():open(f'n{n}.html','w').write(CS+f'<div class="p">{c}</div>')
q=[subprocess.Popen(['node','g4k.js',f'n{n}',f'n{n}.png']) for n in P]
for x in q:assert x.wait()==0
import cv2,numpy as np
cv2.imwrite('z.png',np.hstack([cv2.resize(cv2.imread(f'n{i}.png'),(800,1000),interpolation=3) for i in P]))
