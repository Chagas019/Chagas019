import sys
F2=open('fim2.py').read();exec(F2[:F2.index('J=lambda')]);exec(F2[F2.index("CS=CS.replace("):F2.index("sol=''")])
CS=CS.replace('</style>','@font-face{font-family:CG;src:url(cg.ttf)}</style>')
G=lambda x,y,r,c,f:f'<text transform="translate({x} {y}) rotate({r})" font-family="CG" font-size="{f}" fill="{c}" stroke="#0005" stroke-width="1" paint-order="stroke">chagas_criativo</text>'
def J(k,x,y,ex=''):return f'<div style="left:{x:.1f}px;top:{y:.1f}px;width:{1080*k:.1f}px;height:{1350*k:.1f}px;{ex}"><svg width="{1080*k:.1f}" height="{1350*k:.1f}" viewBox="0 0 1080 1350"><image href="sfp_cut.png" width="1080" height="1350"/>{G(702,735,-72,"#e3b873",30)}{G(352,300,83,"#e3b873",30)}</svg></div>'
k=.68;kk=.9;sx=1080-575*kk;y0=44
sm=lambda c:f'<div style="left:{c-330}px;top:1222px;width:660px;height:40px;background:radial-gradient(closest-side,#5a430066,#0000)"></div>'
P={1:T('Sagrada',540,186,900,132,'middle')+T('Família',540,330,900,132,'middle')+sm(540)+J(k,540-508*k,350)+LG+'<div style="left:792px;top:1262px;border:2px solid #7a4a14;border-radius:22px;font:25px/38px IS;letter-spacing:1px;color:#7a4a14;padding:0 18px">ARRASTE PRO LADO ›</div>',
2:p(90,92,60,66,'No meio da noite, a família<br>mais santa do mundo teve que')+T('Fugir',86,372,900,160)+p(90,404,60,66,'mas <b>ninguém</b> foi <u>sozinho</u>.')+J(1.33,540-512*1.33,505)+fim+LG,
3:T('Em Nazaré',90,440,900,130)+p(90,486,62,78,'Sem palácio, sem luxo, sem plateia.<br>José trabalhava, Maria cuidava da casa<br>e Jesus <b>obedecia aos dois.</b><br>Foram uns trinta anos de vida simples<br>antes do primeiro milagre.')+p(90,896,36,44,'Lucas 2,51 e 3,23','color:#96590f')+LG,
4:J(kk,sx,y0)+p(70,612,50,58,'José protegia. Maria<br>guardava tudo no<br>coração. E o Menino<br>crescia <b>em sabedoria<br>e graça.</b> Deus quis<br>morar na terra<br>e escolheu um')+T('Lar',66,1170,420,160)+LG,
5:J(kk,sx-1080,y0)+p(440,500,55,64,'Nenhuma família é perfeita.<br>Mas toda família pode dizer:<br><b>“Eu e minha casa<br>serviremos ao</b>')+T('Senhor”',436,884,560,150)+p(440,912,36,44,'Josué 24,15','color:#96590f')+p(440,980,55,64,'Hoje, reze uma Ave-Maria<br>com os seus. <u>Só uma</u>.')+LG,
6:'<img src="sfp_cut.png" style="left:110px;top:120px;width:1500px;opacity:.13;-webkit-mask-image:radial-gradient(ellipse 42% 38% at 48% 32%,#000 55%,#0000)">'+T('Oração',86,262,900,150)+p(90,372,59,72,'<b>Jesus, Maria e José</b>,<br>entrai na nossa casa.<br>Ensinai-nos a amar com paciência<br>e a perdoar antes de dormir.')+p(90,694,59,72,'Que nunca falte o pão na mesa,<br>a paz entre nós<br>e Deus no meio de tudo.')+T('Amém!',88,1064,420,120)+LG,
7:T('Gostou da arte?',540,212,900,100,'middle')+p(0,262,54,66,'Adquira <b>mais de 50 wallpapers</b><br>católicos para iPhone, celular,<br>tablet e computador.',cen)+'<div style="left:30px;top:1010px;width:1020px;height:70px;background:radial-gradient(closest-side,#5a430077,#0000)"></div><img src="devsfb.png" style="left:30px;top:520px;width:1020px"><div style="left:270px;top:1130px;width:540px;height:84px;border-radius:42px;background:#7a4a14;text-align:center;font:50px/82px IS;letter-spacing:1px;color:#fbf4e4">LINK NOS DESTAQUES</div>'+LG,
8:p(0,92,56,64,'Para <b>mais artes</b> como essa, siga',cen)+T('Chagas Criativo',540,270,900,104,'middle')+'<img src="instahd.png" style="left:115px;top:408px;width:850px;filter:drop-shadow(0 22px 24px #3a2a0066)">'+fim+LG}
def wl(n,W,H,k,top,cx,w):
    h=w*.155;open(n+'.html','w').write(CS+f'<div class="p" style="width:{W}px;height:{H}px">'+T('Sagrada',cx,top,w,h,'middle',W,H)+T('Família',cx,top+h*1.1,w,h,'middle',W,H)+J(k,cx-508*k,top+h*1.3)+'</div>')
if 'dev' in sys.argv:
    wl('w_p',1080,2340,.88,720,540,900);wl('w_t',1080,1538,.78,250,540,860);wl('w_l',1920,1200,.62,180,960,660)
    subprocess.run('node rs.js w_p,1080,2340,1 w_t,1080,1538,1 w_l,1920,1200,1 && python3 md.py >/dev/null && cp dev.png devsfb.png',shell=True,check=True)
for i in P:open(f'sb{i}.html','w').write(CS+f'<div class="p">{P[i]}</div>')
for g in((1,2,3,4),(5,6,7,8)):
    for q in[subprocess.Popen(['node','g4k.js',f'sb{i}',f'sb{i}.png']) for i in g]:assert q.wait()==0
import cv2,numpy as np
I=[cv2.resize(cv2.imread(f'sb{i}.png')[...,:3],(720,900),interpolation=3) for i in P]
cv2.imwrite('z.png',np.hstack(I[:3]));cv2.imwrite('z2.png',np.hstack(I[3:6]));cv2.imwrite('z3.png',np.hstack(I[6:]))
