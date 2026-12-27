import subprocess,sys
from fontTools.ttLib import TTFont
s=open('sn.py').read();exec(s[:s.index('def nome')]);LG='<img src="lgw.svg" style="left:490px;top:1262px;width:100px;filter:brightness(0);opacity:.75">'
F=TTFont('ft2/cinzeldeco/package/files/cinzel-decorative-latin-700-normal.woff2');cm=F.getBestCmap();hm=F['hmtx'];U=F['head'].unitsPerEm
wd=lambda t:sum(hm[cm[ord(c)]][0] for c in t)/U
raio=lambda *a:''
_n=[0]
def T(t,x,y,w,fm,an='start',W=1080,H=1350):
    fs=min(fm,w/wd(t));_n[0]+=1;i=f'g{_n[0]}';print(t,round(fs))
    return f'<svg style="left:0;top:0" width="{W}" height="{H}"><defs><linearGradient id="{i}" gradientUnits="userSpaceOnUse" x1="0" y1="{y-fs*.75:.0f}" x2="0" y2="{y}"><stop offset="0" stop-color="#b07a2c"/><stop offset="1" stop-color="#7a4a14"/></linearGradient></defs><text x="{x}" y="{y}" font-size="{fs:.1f}" text-anchor="{an}" fill="url(#{i})" font-family="CD" font-weight="700">{t}</text></svg>'
J=lambda k,x,y,ex='':f'<img src="jv.png" style="left:{x:.1f}px;top:{y:.1f}px;width:{1200*k:.1f}px;{ex}">'
CS=CS.replace('</style>','.t{font-family:IS;letter-spacing:.6px;color:#3d2c14;margin:0;white-space:nowrap}.t b{font-weight:400;color:#96590f}.t u{text-decoration-thickness:3px;text-underline-offset:9px}</style>')
def p(x,y,fs,lh,t,ex=''):return f'<p class="t" style="left:{x}px;top:{y}px;font-size:{fs}px;line-height:{lh}px;{ex}">{t}</p>'
cen='width:1080px;text-align:center'
fim='<div style="left:0;top:1130px;width:1080px;height:220px;background:linear-gradient(#cdb99200,#c9b48c 62%,#c6b087)"></div>'
sol=''
k=.62;kk=.85;sx=1080-705*kk;y0=57-39*kk;B=lambda c:raio(c,420,370,498,.8,72)
P={1:raio(540,560,190,430,.36)+T('São João',540,186,900,132,'middle')+T('Evangelista',540,330,900,132,'middle')+J(k,540-566*k,352-39*k)+LG+'<div style="left:792px;top:1262px;border:2px solid #7a4a14;border-radius:22px;font:25px/38px IS;letter-spacing:1px;color:#7a4a14;padding:0 18px">ARRASTE PRO LADO ›</div>',
2:raio(-60,-60,300,1500,.25,72)+p(90,92,60,66,'Na hora mais difícil, quase<br>todos os amigos de Jesus')+T('Fugiram',86,372,900,160)+p(90,404,60,66,'mas <b>um deles</b> <u>ficou</u>.')+J(1.12,-206,-150,'-webkit-mask-image:linear-gradient(#0000 640px,#000 730px)')+fim+LG,
3:sol+T('Aos pés da cruz',90,440,900,130)+p(90,486,62,78,'João não fez discurso nem milagre.<br>Só ficou ali, ao lado de Jesus e de Maria.<br>E foi ali que ele ouviu: <b>“Eis a tua mãe.”</b><br>Daquela hora em diante,<br>João a recebeu em sua casa.')+p(90,896,36,44,'João 19,27','color:#96590f')+LG,
4:B(sx+598*kk)+J(kk,sx,y0)+p(70,690,50,58,'Na última ceia, ele se<br>inclinou sobre o peito<br>de Jesus. No domingo,<br>correu até o túmulo<br>vazio: <b>viu e acreditou.</b><br>No Evangelho, ele é<br>o discípulo')+T('Amado',66,1206,420,130)+LG,
5:B(sx+598*kk-1080)+J(kk,sx-1080,y0)+p(440,560,55,64,'E foi João quem deixou<br>escrita a frase mais<br>bonita: <b>“Deus é</b>')+T('Amor”',436,884,520,150)+p(440,912,36,44,'1 João 4,8','color:#96590f')+p(440,980,55,64,'Hoje, pare cinco minutos<br>com Jesus. <u>Só fique</u>.')+LG,
6:sol+'<img src="agu.png" style="left:330px;top:150px;width:880px;opacity:.13;-webkit-mask-image:radial-gradient(ellipse 46% 50% at 60% 46%,#000 55%,#0000)">'+T('Oração',86,262,900,150)+p(90,372,59,72,'São João Evangelista, <b>discípulo amado</b>,<br>tu que descansaste no peito de Jesus<br>e ficaste aos pés da cruz,<br>ensina-nos a permanecer com Ele.')+p(90,694,59,72,'Dá-nos amor a Maria, nossa Mãe,<br>coragem na hora difícil<br>e fome da Palavra.')+T('Amém!',88,1064,420,120)+LG,
7:sol+T('Gostou da arte?',540,212,900,100,'middle')+p(0,262,54,66,'Adquira <b>mais de 50 wallpapers</b><br>católicos para iPhone, celular,<br>tablet e computador.',cen)+'<div style="left:30px;top:1010px;width:1020px;height:70px;background:radial-gradient(closest-side,#5a430077,#0000)"></div><img src="devsj.png" style="left:30px;top:520px;width:1020px"><div style="left:270px;top:1130px;width:540px;height:84px;border-radius:42px;background:#7a4a14;text-align:center;font:50px/82px IS;letter-spacing:1px;color:#fbf4e4">LINK NOS DESTAQUES</div>'+LG,
8:sol+p(0,62,54,62,'Para <b>mais artes</b> como essa, siga',cen)+T('Chagas Católico',540,212,900,86,'middle')+p(0,222,48,52,'e',cen)+T('Chagas Criativo',540,344,900,86,'middle')+p(0,372,54,62,'no <b>Instagram</b>',cen)+'<img src="instacat.png" style="left:-54px;top:488px;width:670px;filter:drop-shadow(0 22px 24px #3a2a0066)"><img src="instahd.png" style="left:455px;top:488px;width:670px;filter:drop-shadow(0 22px 24px #3a2a0066)">'+fim+LG}
def wl(n,W,H,k,top,cx,w):
    h=w*.155;open(n+'.html','w').write(CS+f'<div class="p" style="width:{W}px;height:{H}px">'+T('São João',cx,top,w,h,'middle',W,H)+T('Evangelista',cx,top+h*1.1,w,h,'middle',W,H)+J(k,cx-566*k,top+h*1.3-39*k)+'</div>')
wl('w_p',1080,2340,.72,800,540,800);wl('w_t',1080,1538,.66,300,540,800);wl('w_l',1920,1200,.54,190,960,640)
def run(c):
    q=[subprocess.Popen(x) for x in c]
    for x in q:assert x.wait()==0
run([['node','gotx.js',n] for n in('w_p','w_t','w_l')])
subprocess.run(['python3','md.py'],check=True,capture_output=True);subprocess.run(['cp','dev.png','devsj.png'])
for n,c in P.items():open(f'b{n}.html','w').write(CS+f'<div class="p">{c}</div>')
for g in((1,2,3,4),(5,6,7,8)):run([['node','g4k.js',f'b{n}',f'b{n}.png'] for n in g])
import cv2,numpy as np
r=lambda q:np.hstack([cv2.resize(cv2.imread(f'b{i}.png'),(600,750),interpolation=3) for i in q])
cv2.imwrite('z.png',np.vstack([r((1,2,3,4)),r((5,6,7,8))]))
