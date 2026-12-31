CD='ft/cinzel-decorative/package/files/cinzel-decorative-latin-700-normal.woff2'
import subprocess,cv2,numpy as np
from concurrent.futures import ThreadPoolExecutor
from giro import im,sig,grao
IS='ft2/instrument-serif/package/files/instrument-serif-latin-400-normal.woff2'
BG='radial-gradient(ellipse 75% 45% at 50% 36%,#fbf4e4,#fbf4e400),linear-gradient(#f3ead6,#ece0c6 55%,#c6ad7e)'
CS=f'''<!DOCTYPE html><meta charset="utf-8"><style>@font-face{{font-family:CD;src:url({CD})}}@font-face{{font-family:IS;src:url({IS})}}@font-face{{font-family:CG;src:url(cg.ttf)}}
*{{margin:0}}.p{{position:relative;width:1080px;height:1350px;overflow:hidden;background:{BG}}}.p>*{{position:absolute}}svg{{left:0;top:0}}.t{{font-family:IS;color:#33261a;white-space:nowrap;width:1080px;text-align:center}}.t b{{font-weight:400;color:#96590f}}</style>'''
LG='<img src="lgw.svg" style="left:490px;top:1262px;width:100px;filter:brightness(0);opacity:.8">'
DF='<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b67d28"/><stop offset="1" stop-color="#74400f"/></linearGradient></defs>'
sv=lambda b:f'<svg width="1080" height="1350" viewBox="0 0 1080 1350" style="overflow:visible">{DF}{b}</svg>'
T=lambda t,x,y,f,a='middle',L=0:f'<text x="{x}" y="{y}" font-family="CD" font-weight="700" font-size="{f}" text-anchor="{a}" fill="url(#g)"'+(f' textLength="{L}" lengthAdjust="spacingAndGlyphs"' if L else '')+f'>{t}</text>'
est=lambda P:''.join(f'<path transform="translate({x} {y}) scale({s})" d="M0 -14Q2 -2 14 0Q2 2 0 14Q-2 2 -14 0Q-2 -2 0 -14Z" fill="#c2a068" opacity=".7"/>' for x,y,s in P)
E1=est([(140,150,1),(940,150,1),(270,60,.8),(810,60,.8),(70,640,1),(1012,640,1),(150,860,.9),(945,900,.9)])
som=lambda cx,y,w:f'<path d="M{cx-w} {y}L{cx} {y-13}L{cx+w} {y}L{cx} {y+16}Z" fill="#8d7449" opacity=".55"/>'
def ar(cx,y,k):x=cx-600*k;return im('caspi.png',x,y,1936*k,2680*k)+sig(x+226*k,y+1560*k,64*k,5)
def ca(cx,y,h):
    k=h/5763;x=cx-1998*k*.468;return im('calu.png',x,y,1998*k,h)+sig(x+632*k,y+2350*k,82*k,-3)
C1=sv(E1+som(560,1190,350)+T('São Carlo',500,212,82)+T('Acu',345,408,182,'end',300)+T('Tis',668,408,182,'start',310)+ar(500,258,.36))
C3=sv(E1+som(545,1204,330)+T('Um',540,196,84)+T('Herói',448,398,150,'end',400)+T('Real',622,398,150,'start',380)+ca(536,252,960))
def tx(t,y,f,l):return f'<p class="t" style="left:0;top:{y}px;font-size:{f}px;line-height:{l}px">{t}</p>'
P={1:C1+LG,2:sv(est([(60,60,1.2),(1020,60,1.2),(940,240,.9)])+im('caspi.png',-110,130,1936*.72,2680*.72)+sig(38,1262,44,5)),
3:C3+LG,4:sv(est([(60,60,1.2),(1020,60,1.2),(130,330,.9),(960,330,.9)])+im('calu.png',540-1998*.56*.468,120,1998*.56,5763*.56)+sig(410,1262,35,-3)),
5:sv(T('Gostou da arte?',540,212,103,L=900)+est([(75,745,1.1),(1008,560,1.1)]))+tx('Adquira <b>mais de 50 wallpapers</b><br>católicos para iPhone, celular,<br>tablet e computador.',258,51,64)+'<img src="devher.png" style="left:30px;top:522px;width:1020px;filter:drop-shadow(0 16px 18px #5a430066)"><div style="left:270px;top:1130px;width:540px;height:84px;border-radius:42px;background:#74400f;text-align:center;font:46px/82px IS;letter-spacing:1px;color:#fdf5e4">LINK NOS DESTAQUES</div>'+LG,
6:tx('Para <b>mais artes</b> como essa, siga',92,54,64)+sv(T('Chagas Criativo',540,270,103,L=900)+est([(75,745,1.1),(1008,745,1.1)]))+'<img src="instahd.png" style="left:145px;top:400px;width:800px;filter:drop-shadow(0 18px 22px #5a430066);-webkit-mask:linear-gradient(#000 74%,#0000 90%)">'+LG}
def wl(n,W,H,e,x,y,C):open(n+'.html','w').write(CS+f'<div class="p" style="width:{W}px;height:{H}px"><div style="left:{x}px;top:{y}px;width:1080px;height:1350px;transform-origin:0 0;transform:scale({e})">{C}</div></div>')
wl('w_p',1080,2340,1,0,640,C3);wl('w_t',1080,1538,1,0,100,C3);wl('w_l',1920,1200,.9,474,-40,C3);wl('ch1',1080,2340,1,0,640,C1);wl('ch2',1080,2340,1,0,640,C3)
subprocess.run('cp dev.png dev_ant.png; node rs.js w_p,1080,2340,1 w_t,1080,1538,1 w_l,1920,1200,1 ch1,1080,2340,2 ch2,1080,2340,2 && python3 md.py >/dev/null 2>&1 && cp dev.png devher.png; cp dev_ant.png dev.png',shell=True,check=True)
for i in P:open(f'h{i}.html','w').write(CS+f'<div class="p">{P[i]}</div>')
for z in[subprocess.Popen(['node','g4k.js',f'h{i}',f'h{i}.png']) for i in P]:assert z.wait()==0
def f(a):
    o=grao(cv2.imread(a[0]));cv2.imwrite(a[1],o,[1,95]);return o.shape,cv2.resize(o,(int(o.shape[1]*900/o.shape[0]),900),interpolation=3)
with ThreadPoolExecutor(3) as e:Q=list(e.map(f,[(f'h{i}.png',f'../carlo-heroi-4k-{i}.jpg') for i in P]+[('ch1.png','../carlo-heroi-celular-1.jpg'),('ch2.png','../carlo-heroi-celular-2.jpg')]))
print([x[0] for x in Q]);cv2.imwrite('z.png',np.hstack([x[1] for x in Q[:4]]));cv2.imwrite('z2.png',np.hstack([x[1] for x in Q[4:]]))
