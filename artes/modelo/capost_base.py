import subprocess,cv2,numpy as np
from concurrent.futures import ThreadPoolExecutor
from cacena import *
F='ft2/eb-garamond/package/files/eb-garamond-latin-'
C2=CS.replace('</style>',f'@font-face{{font-family:GN;src:url({F}500-normal.woff2)}}.p{{position:relative;width:1080px;height:1350px;overflow:hidden;background:#15161b}}.p>*{{position:absolute;left:0;top:0}}.t{{font-family:GN;color:#f3ede0;margin:0;width:1080px;text-align:center;white-space:nowrap}}.t b{{font-weight:500;color:#e5b964}}</style>')
LG='<img src="lgw.svg" style="left:490px;top:1262px;width:100px;opacity:.92">'
sv=lambda b:f'<svg width="1080" height="1350" viewBox="0 0 1080 1350"><defs><filter id="gl" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="13"/></filter></defs>{b}</svg>'
def T(t,y,fs,w,c='#f3ede0'):return f'<text x="540" y="{y}" font-family="AB" font-size="{fs}" text-anchor="middle" fill="{c}" textLength="{w}" lengthAdjust="spacingAndGlyphs">{t}</text>'
def par(y):   # parede da fachada com a luz de neon
    return f'<rect width="1080" height="1350" fill="#1b1d23"/><g transform="rotate(-7 540 {y})"><rect x="-200" y="{y-1500}" width="1500" height="1500" fill="#23252c"/><path d="M60 {y-1500}V{y}M1000 {y-1500}V{y}" stroke="#15161b" stroke-width="13"/><rect x="-200" y="{y-12}" width="1500" height="54" fill="#0b0c0f"/><rect x="-200" y="{y}" width="1500" height="23" fill="#fff6e2" filter="url(#gl)" opacity=".5"/><rect x="-200" y="{y}" width="1500" height="23" fill="#fffaf0"/></g>'
bok=''.join(f'<circle cx="{x}" cy="{y}" r="{r*1.9}" fill="#f3cf95" opacity=".16"/><circle cx="{x}" cy="{y}" r="{r}" fill="#ffe9c0"/>' for x,y,r in((110,1130,14),(230,1010,9),(960,1090,20),(860,1190,11),(985,960,9)))
p=lambda y,fs,lh,t:f'<p class="t" style="top:{y}px;font-size:{fs}px;line-height:{lh}px">{t}</p>'
P={1:cena(1080,1350,.86,300,.78,80),
2:sv(par(930)+bok+T('A EUCARISTIA',330,104,860)+T('É A MINHA',452,104,640)+T('AUTOESTRADA',574,104,860,'#e5b964')+T('PARA O CÉU.',696,104,760))+p(748,40,52,'São Carlo Acutis')+LG,
3:sv(par(850)+T('GOSTOU DA ARTE?',176,88,840))+p(216,45,59,'Adquira <b>mais de 50 wallpapers</b><br>católicos para iPhone, celular,<br>tablet e computador.')+'<img src="devcar.png" style="left:30px;top:470px;width:1020px;filter:drop-shadow(0 14px 22px #000a)"><div style="left:270px;top:1090px;width:540px;height:84px;border-radius:42px;background:#e5b964;text-align:center;font:41px/80px GN;color:#1c150c">Link nos destaques</div>'+LG,
4:sv(par(330))+p(66,46,58,'Para <b>mais artes</b> como essa, siga')+sv(T('CHAGAS CRIATIVO',212,80,860))+'<img src="instahd.png" style="left:115px;top:396px;width:850px;filter:drop-shadow(0 0 26px #fff3)"><div style="top:1110px;width:1080px;height:240px;background:linear-gradient(#1b1d2300,#1b1d23 62%)"></div>'+LG}
def finaliza(P,nome,_):
    for i in P:open(f'cq{i}.html','w').write(C2+f'<div class="p">{P[i]}</div>')
    J=[subprocess.Popen(['node','g4k.js',f'cq{i}',f'cq{i}.png']) for i in P]
    for q in J:assert q.wait()==0
    def f(i):
        x=cv2.imread(f'cq{i}.png')[...,:3].astype(np.float32);g=cv2.GaussianBlur(np.random.default_rng(i).normal(0,1,x.shape[:2]).astype(np.float32),(0,0),1.3)
        x=np.clip(x+(g/g.std()*2.2)[...,None],0,255).astype(np.uint8);cv2.imwrite(f'../{nome}-4k-{i}.jpg',x,[1,95]);print(i,x.shape);return cv2.resize(x,(800,1000),interpolation=3)
    with ThreadPoolExecutor(3) as e:R=list(e.map(f,P))
    cv2.imwrite('z.png',np.hstack([R[0],R[2]]))
