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
Q=lambda u,x,y,ex='':f'<img src="jp.png" style="left:{x:.1f}px;top:{y:.1f}px;width:{480*u:.1f}px;{ex}">'
mk=lambda g:f'-webkit-mask-image:{g}'
u=1.8;v=2.25
P={1:p(0,66,58,64,'Ele está',cen)+T('Inclinado',540,268,900,150,'middle')+p(0,296,58,64,'olhando para <b>nós</b>',cen)+Q(u,540-243*u,372-23*u)+fim+LG+'<div style="left:792px;top:1262px;border:2px solid #7a4a14;border-radius:22px;font:25px/38px IS;letter-spacing:1px;color:#7a4a14;padding:0 18px">ARRASTE PRO LADO ›</div>',
2:p(90,86,58,68,'Lá do céu, Deus se inclina<br>sobre nós <b>procurando</b>')+T('Alguém',86,372,900,160)+p(90,404,58,68,'que também o <u>procure</u>.')+p(90,482,36,44,'Salmo 14(13),2','color:#96590f')+Q(3.9,540-214*3.9,560-20*3.9)+fim+LG,
3:p(90,250,60,66,'Jesus contou esse segredo<br>à samaritana, no poço:')+T('Em espírito',86,540,900,130)+T('e em verdade',86,680,900,130)+p(90,740,60,76,'É assim que o Pai quer ser adorado.<br>E são esses <b>adoradores</b><br>que Ele está <u>procurando</u>.')+p(90,990,36,44,'João 4,23','color:#96590f')+LG,
4:Q(v,1080-268*v,0)+p(70,560,54,64,'Ele não procura<br>gente perfeita.<br>Não procura<br>aparência.<br>Procura um<br><b>coração</b>')+T('Sincero',66,1070,520,130)+LG,
5:Q(v,-268*v,0)+p(440,500,56,66,'Ele sabe o seu nome,<br>a sua história<br>e o seu cansaço.<br><b>Esse alguém é</b>')+T('Você',436,972,560,190)+p(440,1014,56,66,'Hoje, pare um pouco e<br><u>deixe-se olhar por Ele</u>.')+LG,
6:Q(2.6,300,130,'opacity:.1;filter:grayscale(1);'+mk('radial-gradient(ellipse 48% 48% at 46% 40%,#000 45%,#0000)'))+T('Oração',86,262,900,150)+p(90,372,59,72,'Senhor Jesus, tu te <b>inclinas</b> sobre mim<br>e me conheces pelo nome.<br>Não quero me esconder<br>do teu olhar.')+p(90,694,59,72,'Dá-me um coração sincero,<br>para adorar <b>em espírito e em verdade</b>.<br>Tu procuras alguém: eis-me aqui.')+T('Amém!',88,1064,420,120)+LG,
7:sol+T('Gostou da arte?',540,212,900,100,'middle')+p(0,262,54,66,'Adquira <b>mais de 50 wallpapers</b><br>católicos para iPhone, celular,<br>tablet e computador.',cen)+'<div style="left:30px;top:1010px;width:1020px;height:70px;background:radial-gradient(closest-side,#5a430077,#0000)"></div><img src="devinc.png" style="left:30px;top:520px;width:1020px"><div style="left:270px;top:1130px;width:540px;height:84px;border-radius:42px;background:#7a4a14;text-align:center;font:50px/82px IS;letter-spacing:1px;color:#fbf4e4">LINK NOS DESTAQUES</div>'+LG,
8:sol+p(0,62,54,62,'Para <b>mais artes</b> como essa, siga',cen)+T('Chagas Católico',540,212,900,86,'middle')+p(0,222,48,52,'e',cen)+T('Chagas Criativo',540,344,900,86,'middle')+p(0,372,54,62,'no <b>Instagram</b>',cen)+'<img src="instacat.png" style="left:-54px;top:488px;width:670px;filter:drop-shadow(0 22px 24px #3a2a0066)"><img src="instahd.png" style="left:455px;top:488px;width:670px;filter:drop-shadow(0 22px 24px #3a2a0066)">'+fim+LG}
def wl(n,W,H,u,top,cx,w):
    open(n+'.html','w').write(CS+f'<div class="p" style="width:{W}px;height:{H}px">'+T('Inclinado',cx,top,w,w*.2,'middle',W,H)+Q(u,cx-243*u,H-600*u+4)+'</div>')
wl('w_p',1080,2340,2.35,800,540,800);wl('w_t',1080,1538,2,290,540,800);wl('w_l',1920,1200,1.6,200,960,640)
def run(c):
    q=[subprocess.Popen(x) for x in c]
    for x in q:assert x.wait()==0
run([['node','gotx.js',n] for n in('w_p','w_t','w_l')])
subprocess.run(['python3','md.py'],check=True,capture_output=True);subprocess.run(['cp','dev.png','devinc.png'])
for n,c in P.items():open(f'i{n}.html','w').write(CS+f'<div class="p">{c}</div>')
for g in((1,2,3,4),(5,6,7,8)):run([['node','g4k.js',f'i{n}',f'i{n}.png'] for n in g])
import cv2,numpy as np
r=lambda q:np.hstack([cv2.resize(cv2.imread(f'i{i}.png'),(600,750),interpolation=3) for i in q])
cv2.imwrite('z.png',np.vstack([r((1,2,3,4)),r((5,6,7,8))]))
