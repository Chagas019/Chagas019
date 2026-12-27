import subprocess,sys,cv2,numpy as np
s=open('fim2.py').read();exec(s[:s.index('J=lambda')])
CS=CS.replace('</style>','''@font-face{font-family:CG;src:url(cg.ttf)}@font-face{font-family:GO;src:url(ft3/unifrakturmaguntia/package/files/unifrakturmaguntia-latin-400-normal.woff2)}@font-face{font-family:BI;font-style:italic;src:url(ft2/besley/package/files/besley-latin-400-italic.woff2)}
.e{background:radial-gradient(ellipse 80% 62% at 50% 45%,#443630,#44363000),linear-gradient(#2f2521,#241b18)}.t{font-family:BI;font-style:italic;color:#eadfcd;margin:0;white-space:nowrap}.t b{font-weight:400;color:#ecd08a}</style>''')
def p(x,y,fs,lh,t,ex=''):return f'<p class="t" style="left:{x}px;top:{y}px;font-size:{fs}px;line-height:{lh}px;{ex}">{t}</p>'
_k=[0]
def T(t,x,y,fs,an='start',sw=1.6,W=1080,H=1350):
    _k[0]+=1;i=f'q{_k[0]}'
    return f'<svg style="left:0;top:0;position:absolute" width="{W}" height="{H}"><defs><linearGradient id="{i}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="{y-fs*.8:.0f}" y2="{y}"><stop offset="0" stop-color="#f6e6ad"/><stop offset="1" stop-color="#d9b765"/></linearGradient></defs><text x="{x}" y="{y}" font-family="GO" font-size="{fs}" text-anchor="{an}" fill="url(#{i})" stroke="url(#{i})" stroke-width="{sw}" stroke-linejoin="round">{t}</text></svg>'
LG='<img src="lgw.svg" style="left:490px;top:1262px;width:100px;opacity:.85">'
S=lambda x,y,r,c:f'<text transform="translate({x} {y}) rotate({r})" font-family="CG" font-size="27" fill="{c}">chagas_criativo</text>'
def fam(k,x,y,img='sng_fam',ex=''):return f'<div style="position:absolute;left:{x:.1f}px;top:{y:.1f}px;width:{1080*k:.1f}px;height:{1350*k:.1f}px;{ex}"><svg width="{1080*k:.1f}" height="{1350*k:.1f}" viewBox="0 0 1080 1350"><image href="{img}.png" width="1080" height="1350"/>'+(S(415,800,-84,'#e2bd7a')+S(698,455,-76,'#f0e2c0') if img=='sng_fam' else '')+'</svg></div>'
nuv=lambda x,y,w,r=0,fx=1,o=.75,b=.62:f'<img src="sng_cl.png" style="position:absolute;left:{x}px;top:{y}px;width:{w}px;transform:rotate({r}deg) scale({fx},-1);opacity:{o};filter:brightness({b})">'
def cena():
    k=.78;x=540-540*k
    som='<div style="position:absolute;left:190px;top:1170px;width:700px;height:86px;background:radial-gradient(closest-side,#0c0807e6,#0c080799 60%,#0c080700)"></div>'
    return nuv(-150,330,820,-30,-1,.5,.5)+nuv(410,330,820,30,1,.5,.5)+nuv(-190,40,860,-20,-1,.65,.55)+nuv(410,40,860,20,1,.65,.55)+nuv(20,-120,1040,0,1,.75,.6)+T('Sagrada Família de',540,100,72,'middle',.8)+T('Nazaré',540,374,322,'middle',4)+som+fam(k,x,259,'sng_obj')+fam(k,x,259)
fim='<div style="left:0;top:1120px;width:1080px;height:230px;background:linear-gradient(#261d1a00,#261d1a 62%)"></div>'
cen='width:1080px;text-align:center'
fx=lambda y:f'<div style="left:0;top:{y}px;width:1080px;height:0"></div>'
K=1.18;cx=540;X=1080-cx*K;Y=46
P={1:cena()+LG,
2:nuv(-330,560,1200,0,1,.16,.8)+fam(K,X,Y)+T('A Sagrada',70,520,118)+T('Família',70,640,118)+p(72,690,40,58,'fugiu de noite,<br>viveu do trabalho<br>e morou numa<br>casa <b>simples</b>.')+LG,
3:nuv(200,560,1200,0,-1,.16,.8)+fam(K,X-1080,Y)+T('Em Nazaré',500,470,112)+p(502,520,38,56,'José ensinou o ofício.<br>Maria guardou tudo<br>no coração. E o Menino<br>crescia em <b>sabedoria</b><br>e <b>graça</b>.')+p(502,822,27,36,'Lucas 2,51-52','color:#cfae68')+LG,
4:nuv(-60,640,1200,0,1,.14,.8)+T('Jesus, Maria e José,',120,250,98)+p(122,296,40,60,'entrai na nossa casa<br>e ficai conosco.<br><br>Ensinai-nos a amar com paciência,<br>a trabalhar com alegria<br>e a perdoar antes de dormir.<br><br>Que nunca falte o pão na mesa,<br>a paz entre nós<br>e <b>Deus</b> no meio de tudo.')+T('Amém!',120,1060,120)+LG,
5:T('Gostou da arte?',540,205,128,'middle')+p(0,250,40,60,'Adquira <b>mais de 50 wallpapers</b><br>católicos para iPhone, celular,<br>tablet e computador.',cen)+'<img src="devgo.png" style="left:30px;top:510px;width:1020px;filter:drop-shadow(0 18px 20px #0009)"><div style="left:270px;top:1130px;width:540px;height:84px;border-radius:42px;background:linear-gradient(#f3dfa0,#d2ae5e);text-align:center;font:italic 38px/82px BI;color:#241a12">Link nos destaques</div>'+LG,
6:p(0,96,42,60,'Para <b>mais artes</b> como essa, siga',cen)+T('Chagas Criativo',540,290,138,'middle')+'<img src="instahd.png" style="left:115px;top:408px;width:850px;filter:drop-shadow(0 22px 24px #0009)">'+fim+LG}
def wl(n,W,H,e,x,y):open(n+'.html','w').write(CS+f'<div class="p e" style="width:{W}px;height:{H}px"><div style="position:absolute;left:{x}px;top:{y}px;width:1080px;height:1350px;transform-origin:0 0;transform:scale({e})">{cena()}</div></div>')
if 'dev' in sys.argv:
    wl('w_p',1080,2340,.98,11,640);wl('w_t',1080,1538,1,0,110);wl('w_l',1920,1200,.86,496,20)
    subprocess.run('node rs.js w_p,1080,2340,1 w_t,1080,1538,1 w_l,1920,1200,1 && python3 md.py >/dev/null && cp dev.png devgo.png',shell=True,check=True)
for i in P:open(f'sg{i}.html','w').write(CS+f'<div class="p e">{P[i]}</div>')
for g in((1,2,3),(4,5,6)):
    for q in[subprocess.Popen(['node','g4k.js',f'sg{i}',f'sg{i}.png']) for i in g]:assert q.wait()==0
r=lambda i,w,h:cv2.resize(cv2.imread(f'sg{i}.png')[...,:3],(w,h),interpolation=3)
cv2.imwrite('z.png',r(1,1080,1350));cv2.imwrite('z2.png',np.vstack([np.hstack([r(i,720,900) for i in(2,3,4)]),np.hstack([r(5,720,900),r(6,720,900),np.zeros((900,720,3),np.uint8)])]))
