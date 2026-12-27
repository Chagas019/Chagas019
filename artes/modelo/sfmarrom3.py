import cv2,numpy as np,subprocess
F='ft2/eb-garamond/package/files/eb-garamond-latin-'
CS=f'''<!DOCTYPE html><meta charset="utf-8"><style>@font-face{{font-family:FO;src:url(ft4/forum/package/files/forum-latin-400-normal.woff2)}}@font-face{{font-family:KA;src:url(ft4/kalnia/package/files/kalnia-latin-400-normal.woff2)}}@font-face{{font-family:CG;src:url(cg.ttf)}}@font-face{{font-family:GN;src:url({F}500-normal.woff2)}}
body{{margin:0}}.p{{position:relative;width:1080px;height:1350px;overflow:hidden;background:radial-gradient(ellipse 80% 70% at 50% 42%,#80573a,#6b4630 60%,#573826)}}.p>*{{position:absolute}}svg{{position:absolute;left:0;top:0}}.t{{font-family:GN;color:#f3e8d0;margin:0;white-space:nowrap}}.t b{{font-weight:500;color:#e5b964}}</style>'''
I='#2a1d1a'
def p(x,y,fs,lh,t,ex=''):return f'<p class="t" style="left:{x}px;top:{y}px;font-size:{fs}px;line-height:{lh}px;{ex}">{t}</p>'
cen='width:1080px;text-align:center'
LG='<img src="lgw.svg" style="left:490px;top:1262px;width:100px;opacity:.92">'
sv=lambda b:f'<svg width="1080" height="1350" viewBox="0 0 1080 1350">{b}</svg>'
def N(t,x,y,fs,an='start',sy=1.4,f='FO',sw=1.1,ls=1):return f'<text transform="translate({x} {y}) scale(1 {sy})" font-family="{f}" font-size="{fs}" letter-spacing="{ls}" text-anchor="{an}" fill="#f3e8d0" stroke="#f3e8d0" stroke-width="{sw}">{t}</text>'
def bon(k,x,y,sy):return f'<g transform="translate({x:.1f} {y:.1f}) scale({k})"><image href="fgp_vetor.svg" width="1080" height="1350"/><text transform="translate({508 if sy<900 else 505} {sy}) rotate(-89)" font-family="CG" font-size="33" letter-spacing=".5" fill="#edcb96">chagas_criativo</text></g>'
def janela(cx,top,w,h,s=1):   # janela de igreja em ouro chapado, contorno a nanquim
    a=w/2;b=top+h;d=lambda a,t:f'M{cx-a} {b}V{t+a*1.25}C{cx-a} {t+a*.62} {cx-a*.45} {t+a*.22} {cx} {t}C{cx+a*.45} {t+a*.22} {cx+a} {t+a*.62} {cx+a} {t+a*1.25}V{b}'
    q=a-20*s;v=''.join(f'<path d="M{cx+o} {b}V{top+n}" stroke="#a88f50" stroke-width="{3.5*s}"/>' for o,n in((-q*.34,62*s+q*.35),(q*.34,62*s+q*.35)))
    return f'<g fill="none" stroke-linecap="round"><path d="{d(a,top)}" fill="#c3aa68" stroke="{I}" stroke-width="{7*s}"/>{v}<path d="{d(q,top+27*s)}" stroke="#efe3bd" stroke-width="{4*s}"/><path d="M{cx} {top-8*s}V{top-88*s}M{cx-26*s} {top-60*s}H{cx+26*s}" stroke="#f3e8d0" stroke-width="{8*s}"/></g>'
def som(cx,y,w):return f'<path d="M{cx-w} {y+4}L{cx-w*.5} {y-58}L{cx+w*.55} {y-54}L{cx+w} {y+2}L{cx+w*.5} {y+22}L{cx-w*.35} {y+17}Z" fill="{I}"/>'
k=.68;x=540-525*k;y=246;K=2.0;X=590-525*K;Y=268
def busto(dx):return sv(f'<g transform="translate({-dx} 0)">'+janela(592,206,800,1300,2)+bon(K,X,Y,530)+'</g>')
P={1:sv(janela(540,178,356,560)+som(545,y+1300*k,300)+N('FREI',56,690,38,sy=1.2)+N('GILSON',54,778,75)+N('PADRE',1024,690,38,'end',1.2)+N('EDMILSON',1026,778,58,'end',1.81,ls=0)+bon(k,x,y,1105))+LG,
2:busto(0),
3:busto(1080)+sv(N('A ALEGRIA É REDE DE',670,318,40,'middle',1.15,'GN',0,1.5)+N('AMOR',670,452,128,'middle',1.25,ls=2)+N('PARA PESCAR ALMAS.',670,524,40,'middle',1.15,'GN',0,1.5)+'<path d="M560 578H780" stroke="#e5b964" stroke-width="3"/>'+N('Um coração alegre é o resultado',670,644,43,'middle',1.05,'GN',0,0)+N('normal de um coração',670,700,43,'middle',1.05,'GN',0,0)+N('que arde de amor.',670,756,43,'middle',1.05,'GN',0,0).replace('#f3e8d0','#e5b964')+N('SANTA TERESA DE CALCUTÁ',670,836,30,'middle',1.1,'GN',0,2.5))+LG,
4:sv(N('GOSTOU DA ARTE?',540,196,94,'middle',1.3))+p(0,234,45,59,'Adquira <b>mais de 50 wallpapers</b><br>católicos para iPhone, celular,<br>tablet e computador.',cen)+'<img src="devfg.png" style="left:30px;top:490px;width:1020px;filter:drop-shadow(0 18px 18px #3a2a2066)"><div style="left:270px;top:1124px;width:540px;height:84px;border-radius:42px;background:#e5b964;text-align:center;font:41px/80px GN;color:#3a2418">Link nos destaques</div>'+LG,
5:p(0,92,48,60,'Para <b>mais artes</b> como essa, siga',cen)+sv(N('CHAGAS CRIATIVO',540,286,100,'middle',1.3))+'<img src="instahd.png" style="left:115px;top:396px;width:850px;filter:drop-shadow(0 22px 22px #3a2a2066)"><div style="left:0;top:1120px;width:1080px;height:230px;background:linear-gradient(#5d3c2900,#5b3b28 62%,#573826)"></div>'+LG}

import sys
CENA=P[1].replace(LG,'')
def wl(n,W,H,e,x,y):open(n+'.html','w').write(CS+f'<div class="p" style="width:{W}px;height:{H}px;background:radial-gradient(ellipse 80% 70% at 50% 45%,#946a48,#7a5238 60%,#5f3f2a)"><div style="left:{x}px;top:{y}px;width:1080px;height:1350px;transform-origin:0 0;transform:scale({e})">{CENA}</div></div>')
if 'dev' in sys.argv:
    wl('w_p',1080,2340,1,0,620);wl('w_t',1080,1538,1.0,0,120);wl('w_l',1920,1200,.88,485,0)
    subprocess.run('node rs.js w_p,1080,2340,1 w_t,1080,1538,1 w_l,1920,1200,1 && python3 md.py >/dev/null && cp dev.png devfg.png',shell=True,check=True)

for i in P:open(f'np{i}.html','w').write(CS+f'<div class="p">{P[i]}</div>')
for q in[subprocess.Popen(['node','g4k.js',f'np{i}',f'np{i}.png']) for i in P]:assert q.wait()==0
