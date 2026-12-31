import subprocess,sys,cv2,numpy as np
from concurrent.futures import ThreadPoolExecutor
F='ft2/eb-garamond/package/files/eb-garamond-latin-';I='#2a1d1a';R='#8a6722'
BG='linear-gradient(#efebdf,#ebe5d8 55%,#d9d1c4)'
CS=f'''<!DOCTYPE html><meta charset="utf-8"><style>@font-face{{font-family:FO;src:url(ft4/forum/package/files/forum-latin-400-normal.woff2)}}@font-face{{font-family:CG;src:url(cg.ttf)}}@font-face{{font-family:GN;src:url({F}500-normal.woff2)}}
body{{margin:0}}.p{{position:relative;width:1080px;height:1350px;overflow:hidden;background:{BG}}}.p>*,.p img,.p span{{position:absolute}}svg{{position:absolute;left:0;top:0}}.t{{font-family:GN;color:{I};margin:0;white-space:nowrap}}.t b{{font-weight:500;color:{R}}}</style>'''
p=lambda x,y,fs,lh,t,ex='':f'<p class="t" style="left:{x}px;top:{y}px;font-size:{fs}px;line-height:{lh}px;{ex}">{t}</p>'
cen='width:1080px;text-align:center'
LG='<img src="lgw.svg" style="left:490px;top:1262px;width:100px;filter:brightness(0);opacity:.78">'
sv=lambda b:f'<svg width="1080" height="1350" viewBox="0 0 1080 1350">{b}</svg>'
def N(t,x,y,fs,an='start',sy=1.4,f='FO',sw=1.1,ls=1,c=I):return f'<text transform="translate({x} {y}) scale(1 {sy})" font-family="{f}" font-size="{fs}" letter-spacing="{ls}" text-anchor="{an}" fill="{c}" stroke="{c}" stroke-width="{sw}">{t}</text>'
AR=5763/1998
def fig(cx,y,h,ass=True):  # cabeca centrada em cx
    w=h/AR;x=cx-w*.468;o=f'<img src="calu.png" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px">'
    if ass:o+=f'<span style="left:{x+w*.265}px;top:{y+h*.655}px;font:{h*.021}px CG;color:#f6f0e4;transform:rotate(80deg);transform-origin:0 50%;white-space:nowrap">chagas_criativo</span>'
    return o
def janela(cx,top,w,h,s=1):
    a=w/2;b=top+h;d=lambda a,t:f'M{cx-a} {b}V{t+a*1.25}C{cx-a} {t+a*.62} {cx-a*.45} {t+a*.22} {cx} {t}C{cx+a*.45} {t+a*.22} {cx+a} {t+a*.62} {cx+a} {t+a*1.25}V{b}'
    q=a-20*s;return f'<g fill="none" stroke-linecap="round"><path d="{d(a,top)}" fill="#c3aa68" stroke="{I}" stroke-width="{7*s}"/><path d="{d(q,top+27*s)}" stroke="#efe3bd" stroke-width="{4*s}"/></g>'
som=lambda cx,y,w:f'<path d="M{cx-w} {y+4}L{cx-w*.5} {y-58}L{cx+w*.55} {y-54}L{cx+w} {y+2}L{cx+w*.5} {y+22}L{cx-w*.35} {y+17}Z" fill="#a89c88"/>'
def cenario(i,cx,top,w,h,sc,x,y,s=1):  # cena dentro do arco
    a=w/2;b=top+h;D=lambda a,t,b:f'M{cx-a} {b}V{t+a*1.25}C{cx-a} {t+a*.62} {cx-a*.45} {t+a*.22} {cx} {t}C{cx+a*.45} {t+a*.22} {cx+a} {t+a*.62} {cx+a} {t+a*1.25}V{b}Z'
    q=a-17*s;return f'<clipPath id="{i}"><path d="{D(a,top,b)}"/></clipPath><g clip-path="url(#{i})"><rect x="{cx-a}" y="{top}" width="{w}" height="{h}" fill="#100d0d"/><image href="cachuva2.jpg" x="{x}" y="{y}" width="{1001*sc}" height="{1572*sc}"/></g><g fill="none" stroke-linejoin="round"><path d="{D(a,top,b)}" stroke="{I}" stroke-width="{8*s}"/><path d="{D(q,top+23*s,b-17*s)}" stroke="#d9bd77" stroke-width="{3.5*s}"/></g>'
ass=lambda x,y,f,a='middle':f'<text x="{x}" y="{y}" font-family="CG" font-size="{f}" fill="#f1ebe0" opacity=".88" text-anchor="{a}">chagas_criativo</text>'
CENA=sv(cenario('a',540,212,500,930,1.02,540-507*1.02,1142-1052*1.02)+ass(395,655,25)+N('SÃO CARLO',540,158,54,'middle',1.3,ls=14)+N('ACU',264,800,112,'end',1.75,ls=0)+N('TIS',818,800,112,sy=1.75,ls=16))
busto=lambda dx:sv(f'<g transform="translate({-dx} 0)">'+cenario('b',540,70,960,1230,2.3,540-507*2.3,-1090,2)+(f'<g transform="translate(304 574) rotate(7)">{ass(0,0,25)}</g>' if not dx else '')+'</g>')
P={1:CENA+LG,2:busto(0),
3:busto(770)+sv(N('TODOS NASCEM COMO',690,372,42,'middle',1.15,'GN',0,1.5)+N('ORIGINAIS',690,520,124,'middle',1.35,ls=1,c=R)+N('mas muitos morrem',690,602,46,'middle',1.05,'GN',0,0)+N('como fotocópias.',690,662,46,'middle',1.05,'GN',0,0)+f'<path d="M580 714H800" stroke="{R}" stroke-width="3"/>'+N('SÃO CARLO ACUTIS',690,776,30,'middle',1.1,'GN',0,2.5))+LG,
4:sv(N('GOSTOU DA ARTE?',540,196,94,'middle',1.3))+p(0,234,45,59,'Adquira <b>mais de 50 wallpapers</b><br>católicos para iPhone, celular,<br>tablet e computador.',cen)+f'<img src="devcar.png" style="left:30px;top:490px;width:1020px;filter:drop-shadow(0 18px 18px #3a2a2055)"><div style="left:270px;top:1124px;width:540px;height:84px;border-radius:42px;background:{I};text-align:center;font:41px/80px GN;color:#f6efe0">Link nos destaques</div>'+LG,
5:p(0,92,48,60,'Para <b>mais artes</b> como essa, siga',cen)+sv(N('CHAGAS CRIATIVO',540,286,100,'middle',1.3))+'<img src="instahd.png" style="left:115px;top:396px;width:850px;filter:drop-shadow(0 22px 22px #3a2a2055)"><div style="left:0;top:1120px;width:1080px;height:230px;background:linear-gradient(#ddd6c900,#ddd6c9 62%,#d9d1c4)"></div>'+LG}
def wl(n,W,H,e,x,y):open(n+'.html','w').write(CS+f'<div class="p" style="width:{W}px;height:{H}px"><div style="left:{x}px;top:{y}px;width:1080px;height:1350px;transform-origin:0 0;transform:scale({e})">{CENA}</div></div>')
if 'dev' in sys.argv:
    wl('w_p',1080,2340,1,0,620);wl('w_t',1080,1538,1,0,120);wl('w_l',1920,1200,.9,474,-30);wl('cel_carro',1080,2340,1,0,640)
    subprocess.run('cp dev.png dev_ant.png; node rs.js w_p,1080,2340,1 w_t,1080,1538,1 w_l,1920,1200,1 && python3 md.py >/dev/null && cp dev.png devcar.png; cp dev_ant.png dev.png',shell=True,check=True)
for i in P:open(f'cr{i}.html','w').write(CS+f'<div class="p">{P[i]}</div>')
for q in[subprocess.Popen(['node','g4k.js',f'cr{i}',f'cr{i}.png']) for i in P]:assert q.wait()==0
def f(i):
    a=cv2.imread(f'cr{i}.png')[...,:3].astype(np.float32);g=cv2.GaussianBlur(np.random.default_rng(i).normal(0,1,a.shape[:2]).astype(np.float32),(0,0),1.3)
    o=np.clip(a+(g/g.std()*2.2)[...,None],0,255).astype(np.uint8);cv2.imwrite(f'../carlo-carro-arco-4k-{i}.jpg',o,[1,95]);return o.shape,cv2.resize(o,(800,1000),interpolation=3)
with ThreadPoolExecutor(3) as e:Q=list(e.map(f,range(1,6)))
print([r[0] for r in Q]);cv2.imwrite('z.png',np.hstack([r[1] for r in Q[:3]]));cv2.imwrite('z2.png',np.hstack([r[1] for r in Q[3:]]))

subprocess.run(['node','rs.js','cel_carro,1080,2340,2'],check=True);c=cv2.imread('cel_carro.png')[...,:3].astype(np.float32);g=cv2.GaussianBlur(np.random.default_rng(9).normal(0,1,c.shape[:2]).astype(np.float32),(0,0),1.3)
c=np.clip(c+(g/g.std()*2.2)[...,None],0,255).astype(np.uint8);cv2.imwrite('../carlo-carro-arco-celular.jpg',c,[1,95]);print(c.shape);cv2.imwrite('z2.png',np.hstack([cv2.imread('z2.png'),cv2.resize(c,(462,1000),interpolation=3)]))
