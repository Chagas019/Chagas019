# Carlo no formato "titulo grande + figura + frase": capa, desenho, frase, venda e siga
import subprocess,cv2,numpy as np
from concurrent.futures import ThreadPoolExecutor
from giro import im,sig,grao
F=lambda d,w:f'ft3/{d}/package/files/{d}-latin-{w}-normal.woff2'
BG='linear-gradient(#a23c37,#963029 48%,#841f1a)'
CS=f'''<!DOCTYPE html><meta charset="utf-8"><style>@font-face{{font-family:BM;src:url({F('bodoni-moda',500)})}}@font-face{{font-family:OB;src:url({F('oranienbaum',400)})}}@font-face{{font-family:SS;src:url({F('source-serif-4',400)})}}@font-face{{font-family:CG;src:url(cg.ttf)}}
*{{margin:0}}.p{{position:relative;width:1080px;height:1350px;overflow:hidden;background:{BG}}}.p>*{{position:absolute}}svg{{left:0;top:0}}.t{{font-family:SS;color:#fbeeec;white-space:nowrap;width:1080px;left:0;text-align:center}}.t b{{font-weight:400;color:#f58e86}}</style>'''
LG='<img src="lgw.svg" style="left:492px;top:1272px;width:96px;opacity:.62">'
DF='''<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#f6dedc"/></linearGradient>
<filter id="h" x="-6%" y="-6%" width="112%" height="112%"><feMorphology in="SourceAlpha" operator="dilate" radius="1.6" result="d"/><feFlood flood-color="#ffd9d4" flood-opacity=".85"/><feComposite in2="d" operator="in" result="l"/><feMerge><feMergeNode in="l"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>'''
sv=lambda b:f'<svg width="1080" height="1350" viewBox="0 0 1080 1350" style="overflow:visible">{DF}{b}</svg>'
H='filter="url(#h)"'
def TX(t,x,y,f,L,fam='BM',a='start',fill='url(#g)',ex=''):return f'<text x="{x}" y="{y}" font-family="{fam}" font-size="{f}" text-anchor="{a}" fill="{fill}" {ex}'+(f' textLength="{L}" lengthAdjust="spacingAndGlyphs"' if L else '')+f'>{t}</text>'
aur=lambda x,y,r,w:f'<g transform="translate({x} {y}) rotate(-17)" fill="none" stroke="#fbeeec" stroke-linecap="round"><path d="M{-r} 4C{-r} {-r*.2} {-r*.45} {-r*.27} 0 {-r*.27}S{r} {-r*.18} {r} 0S{r*.5} {r*.27} 0 {r*.27}S{-r} {r*.2} {-r*.98} {-r*.03}" stroke-width="{w}"/><path d="M{-r*.9} {r*.1}C{-r*.6} {r*.31} {r*.3} {r*.34} {r*.86} {r*.12}" stroke-width="{w*.55}" opacity=".75"/></g>'
som=lambda cx,y,w:f'<path d="M{cx-w} {y-3}L{cx} {y-10}L{cx+w} {y+2}L{cx} {y+17}Z" fill="#4c0f0c" opacity=".75"/>'
def ar(cx,y,k):x=cx-600*k;return im('caspi.png',x,y,1936*k,2680*k,H)+sig(x+222*k,y+1560*k,58*k,5)
def ca(cx,y,h):
    k=h/5763;x=cx-1998*k*.468;return im('calu.png',x,y,1998*k,h,H)+sig(x+645*k,y+2350*k,76*k,-3)
nome=TX('SÃO CARLO',188,170,142,704,ex='stroke="#fbeeec" stroke-width="1.6"')+TX('ACUTIS',188,392,248,704,ex='stroke="#fbeeec" stroke-width="1.6"')
C1=sv('<g transform="translate(0 22)">'+nome+aur(533,322,92,4)+som(655,1176,400)+ar(540,298,.34)+'</g>')
C2=sv(som(540,1112,300)+ca(532,212,915))
lock='<g transform="translate(540 1312) scale(.24) translate(-540 -428)" opacity=".6">'+nome.replace('url(#g)','#fbeeec')+aur(533,352,92,6)+'</g>'
asp='<g fill="#fff" opacity=".13"><path id="a" d="M30 566H76Q90 566 93 580L105 656Q109 690 92 686Q50 668 38 622L20 582Q16 566 30 566Z"/><use href="#a" x="76"/></g>'
ig='<g transform="translate(540 1262)" fill="none" stroke="#f0b8b2" stroke-width="3"><rect x="-17" y="-17" width="34" height="34" rx="10"/><circle r="8"/><circle cx="9.5" cy="-9.5" r="1.2" fill="#f0b8b2"/></g>'
frase=asp+TX('TODOS NASCEM',540,664,86,700,'OB','middle',ex='stroke="#fff" stroke-width=".8"')+f'<text x="540" y="748" font-family="OB" font-size="86" text-anchor="middle" textLength="700" lengthAdjust="spacingAndGlyphs" fill="#fbeeec" stroke="#fbeeec" stroke-width=".8">COMO <tspan fill="#f58e86" stroke="#f58e86">ORIGINAIS,</tspan></text>'
P={1:C1+LG,2:C2+sv(lock),
3:sv(frase+ig+TX('SIGA CHAGAS CRIATIVO',540,1310,17,0,'SS','middle','#f0b8b2','letter-spacing="1.5"'))+'<p class="t" style="top:764px;font-size:40px;line-height:46px">mas muitos morrem como <b>fotocópias.</b></p><p class="t" style="top:836px;font-size:23px;opacity:.7">São Carlo Acutis</p>',
4:sv(TX('GOSTOU DA ARTE?',540,214,128,860,a='middle'))+'<p class="t" style="top:252px;font-size:45px;line-height:60px">Adquira <b>mais de 50 wallpapers</b><br>católicos para iPhone, celular,<br>tablet e computador.</p><img src="devcs.png" style="left:30px;top:512px;width:1020px;filter:drop-shadow(0 16px 18px #2a060499)"><div style="left:270px;top:1130px;width:540px;height:84px;border-radius:42px;background:#fbeeec;text-align:center;font:46px/84px OB;letter-spacing:1px;color:#841f1a">LINK NOS DESTAQUES</div>'+LG,
5:'<p class="t" style="top:92px;font-size:46px;line-height:60px">Para <b>mais artes</b> como essa, siga</p>'+sv(TX('CHAGAS CRIATIVO',540,276,128,860,a='middle'))+'<img src="instahd.png" style="left:145px;top:400px;width:800px;filter:drop-shadow(0 18px 22px #2a060499);-webkit-mask:linear-gradient(#000 74%,#0000 90%)">'+LG}
LOG=lambda y,w=110:f'<img src="lgw.svg" style="position:absolute;left:{540-w/2}px;top:{y}px;width:{w}px;opacity:.85">'
def wl(n,W,H_,e,x,y,C):open(n+'.html','w').write(CS+f'<div class="p" style="width:{W}px;height:{H_}px"><div style="left:{x}px;top:{y}px;width:1080px;height:1350px;transform-origin:0 0;transform:scale({e})">{C}</div></div>')
C3=sv('<g transform="translate(0 10)">'+nome+aur(540,298,66,4)+som(540,1204,300)+ca(533,290,930)+'</g>')
L=lambda W,y,w:f'</div><div style="left:0;top:0;width:{W}px"><img src="lgw.svg" style="position:absolute;left:{W/2-w/2}px;top:{y}px;width:{w}px;opacity:.85">'
wl('w_p',1080,2340,1.15,-161,480,C1+L(1080,1915,150));wl('w_t',1080,1538,1.04,-94,70,C1+L(1080,1385,120));wl('w_l',1920,1200,.88,423,20,C1+L(1920,1092,96));wl('ch1',1080,2340,1,0,640,C1);wl('ch2',1080,2340,1.1,-54,560,C3+LOG(1262))
subprocess.run('cp dev.png dev_ant.png; node rs.js w_p,1080,2340,1 w_t,1080,1538,1 w_l,1920,1200,1 ch1,1080,2340,2 ch2,1080,2340,2 && python3 md.py >/dev/null 2>&1 && cp dev.png devcs.png; cp dev_ant.png dev.png',shell=True,check=True)
for i in P:open(f'cs{i}.html','w').write(CS+f'<div class="p">{P[i]}</div>')
for z in[subprocess.Popen(['node','g4k.js',f'cs{i}',f'cs{i}.png']) for i in P]:assert z.wait()==0
def f(a):
    o=grao(cv2.imread(a[0]));cv2.imwrite(a[1],o,[1,95]);return o.shape,cv2.resize(o,(int(o.shape[1]*900/o.shape[0]),900),interpolation=3)
with ThreadPoolExecutor(3) as e:Q=list(e.map(f,[(f'cs{i}.png',f'../carlo-santo-4k-{i}.jpg') for i in P]+[('ch1.png','../carlo-santo-celular-1.jpg'),('ch2.png','../carlo-santo-celular-2.jpg')]))
print([x[0] for x in Q]);cv2.imwrite('z.png',np.hstack([x[1] for x in Q[:3]]));cv2.imwrite('z2.png',np.hstack([x[1] for x in Q[3:]]))
