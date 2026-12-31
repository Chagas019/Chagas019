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
CENA=sv(janela(540,212,430,610)+som(540,1196,270)+N('SÃO CARLO',540,158,54,'middle',1.3,ls=14)+N('ACU',296,800,128,'end',1.6,ls=0)+N('TIS',794,800,128,sy=1.6,ls=24))+fig(552,268,945)
busto=lambda dx:sv(f'<g transform="translate({-dx} 0)">'+janela(540,70,940,1700,2)+'</g>')
P={1:CENA+LG,2:busto(0)+fig(556,170,3150,False)+'<span style="left:424px;top:1204px;font:37px CG;color:#f6e9dc;transform:rotate(-3deg)">chagas_criativo</span>',
3:busto(860)+fig(-304,170,3150,False)+sv(N('A EUCARISTIA É A MINHA',690,340,38,'middle',1.15,'GN',0,1.5)+N('AUTOESTRADA PARA O',690,396,38,'middle',1.15,'GN',0,1.5)+N('CÉU',690,578,150,'middle',1.25,ls=4,c=R)+N('SÃO CARLO ACUTIS',690,646,30,'middle',1.1,'GN',0,2.5)+f'<path d="M580 696H800" stroke="{R}" stroke-width="3"/>'+N('Mochila nas costas,',690,766,43,'middle',1.05,'GN',0,0)+N('terço na mão:',690,822,43,'middle',1.05,'GN',0,0)+N('ser santo é para hoje.',690,878,43,'middle',1.05,'GN',0,0,R))+LG,
4:sv(N('GOSTOU DA ARTE?',540,196,94,'middle',1.3))+p(0,234,45,59,'Adquira <b>mais de 50 wallpapers</b><br>católicos para iPhone, celular,<br>tablet e computador.',cen)+f'<img src="devcal.png" style="left:30px;top:490px;width:1020px;filter:drop-shadow(0 18px 18px #3a2a2055)"><div style="left:270px;top:1124px;width:540px;height:84px;border-radius:42px;background:{I};text-align:center;font:41px/80px GN;color:#f6efe0">Link nos destaques</div>'+LG,
5:p(0,92,48,60,'Para <b>mais artes</b> como essa, siga',cen)+sv(N('CHAGAS CRIATIVO',540,286,100,'middle',1.3))+'<img src="instahd.png" style="left:115px;top:396px;width:850px;filter:drop-shadow(0 22px 22px #3a2a2055)"><div style="left:0;top:1120px;width:1080px;height:230px;background:linear-gradient(#ddd6c900,#ddd6c9 62%,#d9d1c4)"></div>'+LG}
def wl(n,W,H,e,x,y):open(n+'.html','w').write(CS+f'<div class="p" style="width:{W}px;height:{H}px"><div style="left:{x}px;top:{y}px;width:1080px;height:1350px;transform-origin:0 0;transform:scale({e})">{CENA}</div></div>')
if 'dev' in sys.argv:
    wl('w_p',1080,2340,1,0,620);wl('w_t',1080,1538,1,0,120);wl('w_l',1920,1200,.9,474,-30);wl('cel_arco',1080,2340,1,0,640)
    subprocess.run('cp dev.png dev_ant.png; node rs.js w_p,1080,2340,1 w_t,1080,1538,1 w_l,1920,1200,1 && python3 md.py >/dev/null && cp dev.png devcal.png; cp dev_ant.png dev.png',shell=True,check=True)
for i in P:open(f'cq{i}.html','w').write(CS+f'<div class="p">{P[i]}</div>')
for q in[subprocess.Popen(['node','g4k.js',f'cq{i}',f'cq{i}.png']) for i in P]:assert q.wait()==0
def f(i):
    a=cv2.imread(f'cq{i}.png')[...,:3].astype(np.float32);g=cv2.GaussianBlur(np.random.default_rng(i).normal(0,1,a.shape[:2]).astype(np.float32),(0,0),1.3)
    o=np.clip(a+(g/g.std()*2.2)[...,None],0,255).astype(np.uint8);cv2.imwrite(f'../carlo-arco-4k-{i}.jpg',o,[1,95]);return o.shape,cv2.resize(o,(800,1000),interpolation=3)
with ThreadPoolExecutor(3) as e:Q=list(e.map(f,range(1,6)))
print([r[0] for r in Q]);cv2.imwrite('z.png',np.hstack([r[1] for r in Q[:3]]));cv2.imwrite('z2.png',np.hstack([r[1] for r in Q[3:]]))

subprocess.run(['node','rs.js','cel_arco,1080,2340,2'],check=True);c=cv2.imread('cel_arco.png')[...,:3].astype(np.float32);g=cv2.GaussianBlur(np.random.default_rng(9).normal(0,1,c.shape[:2]).astype(np.float32),(0,0),1.3)
c=np.clip(c+(g/g.std()*2.2)[...,None],0,255).astype(np.uint8);cv2.imwrite('../carlo-arco-celular.jpg',c,[1,95]);print(c.shape);cv2.imwrite('z2.png',np.hstack([cv2.imread('z2.png'),cv2.resize(c,(462,1000),interpolation=3)]))
