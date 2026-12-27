import cv2,numpy as np,subprocess
F='ft2/eb-garamond/package/files/eb-garamond-latin-'
CS=f'''<!DOCTYPE html><meta charset="utf-8"><style>@font-face{{font-family:FO;src:url(ft4/forum/package/files/forum-latin-400-normal.woff2)}}@font-face{{font-family:KA;src:url(ft4/kalnia/package/files/kalnia-latin-400-normal.woff2)}}@font-face{{font-family:CG;src:url(cg.ttf)}}@font-face{{font-family:GN;src:url({F}500-normal.woff2)}}
body{{margin:0}}.p{{position:relative;width:1080px;height:1350px;overflow:hidden;background:linear-gradient(#efecdf 45%,#d9d2c5)}}.p>*{{position:absolute}}svg{{position:absolute;left:0;top:0}}.t{{font-family:GN;color:#3a2a25;margin:0;white-space:nowrap}}.t b{{font-weight:500;color:#9a4a40}}</style>'''
I='#2a1d1a'
def p(x,y,fs,lh,t,ex=''):return f'<p class="t" style="left:{x}px;top:{y}px;font-size:{fs}px;line-height:{lh}px;{ex}">{t}</p>'
cen='width:1080px;text-align:center'
LG='<img src="lgw.svg" style="left:490px;top:1262px;width:100px;filter:brightness(0);opacity:.8">'
sv=lambda b:f'<svg width="1080" height="1350" viewBox="0 0 1080 1350">{b}</svg>'
def N(t,x,y,fs,an='start',sy=1.4,f='FO',sw=1.1,ls=1):return f'<text transform="translate({x} {y}) scale(1 {sy})" font-family="{f}" font-size="{fs}" letter-spacing="{ls}" text-anchor="{an}" fill="{I}" stroke="{I}" stroke-width="{sw}">{t}</text>'
def bon(k,x,y,sy):return f'<g transform="translate({x:.1f} {y:.1f}) scale({k})"><image href="fgn_cut.png" width="1080" height="1350"/><text transform="translate({508 if sy<900 else 505} {sy}) rotate(-89)" font-family="CG" font-size="33" letter-spacing=".5" fill="#edcb96">chagas_criativo</text></g>'
def janela(cx,top,w,h,s=1):   # janela de igreja em ouro chapado, contorno a nanquim
    a=w/2;b=top+h;d=lambda a,t:f'M{cx-a} {b}V{t+a*1.25}C{cx-a} {t+a*.62} {cx-a*.45} {t+a*.22} {cx} {t}C{cx+a*.45} {t+a*.22} {cx+a} {t+a*.62} {cx+a} {t+a*1.25}V{b}'
    q=a-20*s;v=''.join(f'<path d="M{cx+o} {b}V{top+n}" stroke="#a88f50" stroke-width="{3.5*s}"/>' for o,n in((-q*.34,62*s+q*.35),(q*.34,62*s+q*.35)))
    return f'<g fill="none" stroke-linecap="round"><path d="{d(a,top)}" fill="#c3aa68" stroke="{I}" stroke-width="{7*s}"/>{v}<path d="{d(q,top+27*s)}" stroke="#efe3bd" stroke-width="{4*s}"/><path d="M{cx} {top-8*s}V{top-88*s}M{cx-26*s} {top-60*s}H{cx+26*s}" stroke="{I}" stroke-width="{8*s}"/></g>'
def som(cx,y,w):return f'<path d="M{cx-w} {y+4}L{cx-w*.5} {y-58}L{cx+w*.55} {y-54}L{cx+w} {y+2}L{cx+w*.5} {y+22}L{cx-w*.35} {y+17}Z" fill="{I}"/>'
k=.68;x=540-525*k;y=246;K=2.0;X=590-525*K;Y=268
def busto(dx):return sv(f'<g transform="translate({-dx} 0)">'+janela(592,206,800,1300,2)+bon(K,X,Y,530)+'</g>')
P={1:sv(janela(540,178,356,560)+som(545,y+1300*k,300)+N('FREI',56,690,38,sy=1.2)+N('GILSON',54,778,75)+N('PADRE',1024,690,38,'end',1.2)+N('EDMILSON',1026,778,58,'end',1.81,ls=0)+bon(k,x,y,1105))+LG,
2:busto(0),
3:busto(1080)+sv(N('PELAS MÃOS DO SACERDOTE,',680,560,40,'middle',1.15,'GN',0,1.5)+N('JESUS SE FAZ',680,618,40,'middle',1.15,'GN',0,1.5)+N('EUCARISTIA',680,742,112,'middle',1.25,ls=0))+LG,
4:sv(N('GOSTOU DA ARTE?',540,196,94,'middle',1.3))+p(0,234,45,59,'Adquira <b>mais de 50 wallpapers</b><br>católicos para iPhone, celular,<br>tablet e computador.',cen)+'<img src="devsfb.png" style="left:30px;top:490px;width:1020px;filter:drop-shadow(0 18px 18px #3a2a2066)"><div style="left:270px;top:1124px;width:540px;height:84px;border-radius:42px;background:#9a4a40;text-align:center;font:41px/80px GN;color:#f6f0e2">Link nos destaques</div>'+LG,
5:p(0,92,48,60,'Para <b>mais artes</b> como essa, siga',cen)+sv(N('CHAGAS CRIATIVO',540,286,100,'middle',1.3))+'<img src="instahd.png" style="left:115px;top:396px;width:850px;filter:drop-shadow(0 22px 22px #3a2a2066)"><div style="left:0;top:1120px;width:1080px;height:230px;background:linear-gradient(#ddd7ca00,#dbd4c8 62%,#d9d2c5)"></div>'+LG}
for i in P:open(f'nc{i}.html','w').write(CS+f'<div class="p">{P[i]}</div>')
for q in[subprocess.Popen(['node','g4k.js',f'nc{i}',f'nc{i}.png']) for i in P]:assert q.wait()==0
