CD='ft/cinzel-decorative/package/files/cinzel-decorative-latin-700-normal.woff2'
import subprocess,cv2,numpy as np
from concurrent.futures import ThreadPoolExecutor
from giro import im,sig,grao
IS='ft2/instrument-serif/package/files/instrument-serif-latin-400-normal.woff2'
import sys
V=sys.argv[1]
BG=dict(V='radial-gradient(ellipse 80% 48% at 50% 44%,#d8303a,#d8303a00),linear-gradient(#a3141f,#b81a25 50%,#5f0a12)',M='radial-gradient(ellipse 80% 45% at 50% 34%,#2c62a8,#2c62a800),linear-gradient(#123a72,#17457f 42%,#8f1621 82%,#6d0d16)')[V]
CS=f'''<!DOCTYPE html><meta charset="utf-8"><style>@font-face{{font-family:CD;src:url({CD})}}@font-face{{font-family:IS;src:url({IS})}}@font-face{{font-family:CG;src:url(cg.ttf)}}
*{{margin:0}}.p{{position:relative;width:1080px;height:1350px;overflow:hidden;background:{BG}}}.p>*{{position:absolute}}svg{{left:0;top:0}}.t{{font-family:IS;color:#fdf3e2;white-space:nowrap;width:1080px;text-align:center}}.t b{{font-weight:400;color:#ffd27a}}</style>'''
LG='<img src="lgw.svg" style="left:490px;top:1262px;width:100px;opacity:.92">'
DF='<defs><filter id="h" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="4"/><feGaussianBlur stdDeviation=".8"/><feComponentTransfer><feFuncA type="linear" slope="3"/></feComponentTransfer><feComposite in2="SourceAlpha" operator="over" result="o"/><feFlood flood-color="#fbf1de"/><feComposite in2="o" operator="in"/><feComposite in="SourceGraphic" operator="over"/></filter><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9b0"/><stop offset="1" stop-color="#e0a544"/></linearGradient></defs>'
sv=lambda b:f'<svg width="1080" height="1350" viewBox="0 0 1080 1350" style="overflow:visible">{DF}{b}</svg>'
T=lambda t,x,y,f,a='middle',L=0:f'<text x="{x}" y="{y}" font-family="CD" font-weight="700" font-size="{f}" text-anchor="{a}" fill="url(#g)"'+(f' textLength="{L}" lengthAdjust="spacingAndGlyphs"' if L else '')+f'>{t}</text>'
est=lambda P:''.join(f'<path transform="translate({x} {y}) scale({s})" d="M0 -14Q2 -2 14 0Q2 2 0 14Q-2 2 -14 0Q-2 -2 0 -14Z" fill="#ffdf9a" opacity=".75"/>' for x,y,s in P)
E1=est([(140,150,1),(940,150,1),(270,60,.8),(810,60,.8),(70,640,1),(1012,640,1),(150,860,.9),(1010,860,.0)])
som=lambda cx,y,w:f'<path d="M{cx-w} {y}L{cx} {y-13}L{cx+w} {y}L{cx} {y+16}Z" fill="#1a0406" opacity=".5"/>'
def ar(cx,y,k):x=cx-600*k;return im('caspi.png',x,y,1936*k,2680*k,'filter="url(#h)"')+sig(x+226*k,y+1560*k,64*k,5)
def ca(cx,y,h):
    k=h/5763;x=cx-1998*k*.468;return im('calu.png',x,y,1998*k,h,'filter="url(#h)"')+sig(x+632*k,y+2350*k,82*k,-3)
Z=1.85;CX,CY=-24,1350-500*Z
C1=sv(E1+T('São Carlo',500,300,96)+T('Acu',362,500,176,'end',325)+T('Tis',590,500,176,'start',345)+im('cacarro.png',CX,CY,625*Z,500*Z,'filter="url(#h)"')+sig(CX+(406-195)*Z,CY+191*Z,14.5,5)+'<defs><linearGradient id="e" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a060b" stop-opacity="0"/><stop offset="1" stop-color="#2a0408" stop-opacity=".96"/></linearGradient></defs><rect x="-10" y="1150" width="1110" height="202" fill="url(#e)"/>')
C3=sv(E1+som(545,1204,330)+T('Um',540,196,84)+T('Herói',448,398,150,'end',400)+T('Real',622,398,150,'start',380)+ca(536,252,960))
def tx(t,y,f,l):return f'<p class="t" style="left:0;top:{y}px;font-size:{f}px;line-height:{l}px">{t}</p>'
P={1:C1+LG,2:sv(est([(60,60,1.2),(1020,60,1.2),(940,240,.9)])+im('caspi.png',-110,130,1936*.72,2680*.72,'filter="url(#h)"')+sig(38,1262,44,5)),
3:C3+LG,4:sv(est([(60,60,1.2),(1020,60,1.2),(130,330,.9),(960,330,.9)])+im('calu.png',540-1998*.56*.468,120,1998*.56,5763*.56,'filter="url(#h)"')+sig(410,1262,35,-3)),
5:sv(T('Gostou da arte?',540,212,103,L=900)+est([(75,745,1.1),(1008,560,1.1)]))+tx('Adquira <b>mais de 50 wallpapers</b><br>católicos para iPhone, celular,<br>tablet e computador.',258,51,64)+'<img src="devher.png" style="left:30px;top:522px;width:1020px;filter:drop-shadow(0 16px 18px #1a040699)"><div style="left:270px;top:1130px;width:540px;height:84px;border-radius:42px;background:#f6e3b8;text-align:center;font:46px/82px IS;letter-spacing:1px;color:#6d0d16">LINK NOS DESTAQUES</div>'+LG,
6:tx('Para <b>mais artes</b> como essa, siga',92,54,64)+sv(T('Chagas Criativo',540,270,103,L=900)+est([(75,745,1.1),(1008,745,1.1)]))+'<img src="instahd.png" style="left:145px;top:400px;width:800px;filter:drop-shadow(0 18px 22px #1a040699);-webkit-mask:linear-gradient(#000 74%,#0000 90%)">'+LG}
def wl(n,W,H,e,x,y,C):open(n+'.html','w').write(CS+f'<div class="p" style="width:{W}px;height:{H}px"><div style="left:{x}px;top:{y}px;width:1080px;height:1350px;transform-origin:0 0;transform:scale({e})">{C}</div></div>')
wl('w_p',1080,2340,1,0,640,C3);wl('w_t',1080,1538,1,0,100,C3);wl('w_l',1920,1200,.9,474,-40,C3);wl('ch1',1080,2340,1,0,990,C1);wl('ch2',1080,2340,1,0,640,C3)
subprocess.run('cp dev.png dev_ant.png; node rs.js w_p,1080,2340,1 w_t,1080,1538,1 w_l,1920,1200,1 ch1,1080,2340,2 ch2,1080,2340,2 && python3 md.py >/dev/null 2>&1 && cp dev.png devher.png; cp dev_ant.png dev.png',shell=True,check=True)
if len(sys.argv)>2:P={k:P[k] for k in(1,3)}
for i in P:open(f'v{V}{i}.html','w').write(CS+f'<div class="p">{P[i]}</div>')
for z in[subprocess.Popen(['node','g4k.js',f'v{V}{i}',f'v{V}{i}.png']) for i in P]:assert z.wait()==0
def f(a):
    o=grao(cv2.imread(a[0]));cv2.imwrite(a[1],o,[1,95]);return o.shape,cv2.resize(o,(int(o.shape[1]*900/o.shape[0]),900),interpolation=3)
with ThreadPoolExecutor(3) as e:Q=list(e.map(f,[(f'v{V}{i}.png',f'../carlo-vermelho-4k-{i}.jpg') for i in P]+[('ch1.png','../carlo-vermelho-celular-1.jpg'),('ch2.png','../carlo-vermelho-celular-2.jpg')]))
print([x[0] for x in Q]);cv2.imwrite(f'z{V}1.png',np.hstack([x[1] for x in Q[:4]]));cv2.imwrite(f'z{V}2.png',np.hstack([x[1] for x in Q[4:]]))
