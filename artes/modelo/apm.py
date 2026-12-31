import re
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
    return img('nb.png',u,x,y)+f'<svg style="left:{x:.1f}px;top:{y:.1f}px" width="{480*u:.0f}" height="{600*u:.0f}" viewBox="0 0 480 600"><text transform="translate(235 409) rotate(-90)" font-family="CG" font-size="14" letter-spacing=".6" fill="#e8c77a" opacity=".9">@chagas_criativo</text></svg>'
SB=lambda cy,w:f'<div style="left:{540-w/2}px;top:{cy-22}px;width:{w}px;height:44px;border-radius:50%;background:#3a1f0466;filter:blur(16px)"></div>'
u=1.53;v=3.05
P={1:G(T('Nossa Senhora',540,124,640,66,'middle')+T('Aparecida',540,244,800,136,'middle'))+SB(1166,560)+santa(u,540-240*u,258)+LG,
2:azul(540,520,470)+santa(v,540-240*v,70),
3:G(T('Nossa Senhora',540,520,560,70,'middle')+T('Aparecida',540,636,660,122,'middle'))+G(f'<p class="t" style="left:0;top:676px;{cen};font-size:52px;line-height:64px;color:#0f2456">Rainha e Padroeira do Brasil,<br>rogai por nós!</p>')+st(540,850,16)+f'<p class="t" style="left:0;top:1130px;{cen};font-size:30px;line-height:38px;letter-spacing:2px;color:#0f2456">SIGA CHAGAS CATÓLICO E CHAGAS CRIATIVO</p><svg style="left:512px;top:1186px" width="56" height="56"><circle cx="28" cy="28" r="28" fill="#12296a"/><g fill="none" stroke="#f0c765" stroke-width="3"><rect x="15" y="15" width="26" height="26" rx="8"/><circle cx="28" cy="28" r="6.5"/></g><circle cx="35.5" cy="20.5" r="1.9" fill="#f0c765"/></svg>'}

FB="ft/fontsource-libre-bodoni-6.0.0/package/files/libre-bodoni-latin-400-normal.woff2"
W=CS.replace('</style>','@font-face{font-family:LB;src:url('+FB+')}</style>')
L='position:absolute;'
wl=lambda t,y,fs,ls,c:f'<div style="position:absolute;left:0;top:{y}px;width:1290px;text-align:center;font:{fs}px/1 LB;letter-spacing:{ls}px;color:{c};white-space:nowrap">{t}</div>'
uw=2.55;fx=645-240*uw;fy=1010
logo=re.search(r'src="([^"]+)"',LG).group(1)
w=W+'<div style="position:absolute;left:0;top:0;width:1290px;height:2796px;overflow:hidden;background:linear-gradient(#4f7a5f,#3c6149 45%,#294735)">'+wl('NOSSA SENHORA',742,66,9,'#e9d9ae')+wl('APARECIDA',846,184,2,'#fbeecb')+'<div style="position:absolute;left:215px;top:2478px;width:860px;height:62px;border-radius:50%;background:#0c1f1488;filter:blur(24px)"></div>'
w+=santa(uw,fx,fy).replace('style="','style="position:absolute;')+f'<img src="{logo}" style="position:absolute;left:560px;top:2590px;width:170px;filter:brightness(0) invert(1);opacity:.92"></div>'
open('mw.html','w').write(w)
for n,c in P.items():open(f'm{n}.html','w').write(CS+f'<div class="p">{c}</div>')
open('gw.js','w').write(open('g4k.js').read().replace('width:1080,height:1350','width:1290,height:2796').replace('3840/1350','1'))
q=[subprocess.Popen(['node','g4k.js',f'm{n}',f'm{n}.png']) for n in P]+[subprocess.Popen(['node','gw.js','mw','mw.png'])]
for x in q:assert x.wait()==0
import cv2,numpy as np
cv2.imwrite('z.png',np.hstack([cv2.resize(cv2.imread(f'm{i}.png'),(720,900),interpolation=3) for i in P]+[cv2.resize(cv2.imread('mw.png'),(415,900),interpolation=3)]))
