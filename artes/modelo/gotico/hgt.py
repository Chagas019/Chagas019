src=open('hge.py').read().split("S={}\n")[0];exec(src)
CR='#f3d9c6';BG='#301a17'
Mc='ft5/manufacturing-consent/package/files/manufacturing-consent-latin-400-normal.woff2'
CS=CS.replace('</style>',F('GO',Mc)+F('BI',Bz(400,'italic'))+F('BS',Bz(600,'italic'))+'</style>')
DF='<defs><linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe9da"/><stop offset="1" stop-color="#d9a58a"/></linearGradient></defs>'
svg=lambda W,H,c:CS+f'<svg width="{W}" height="{H}" xmlns="http://www.w3.org/2000/svg"><rect width="{W}" height="{H}" fill="{BG}"/>{DF}{c}</svg>'
go=lambda t,x,y,f,a='middle':f'<text x="{x}" y="{y}" text-anchor="{a}" font-family="GO" font-size="{f}" fill="url(#tg)">{t}</text>'
AR=1625/3773
def fg(x,y,h,ass=1):
    w=h*AR;X,Y=x+w*.245,y+h*.228
    return f'<image href="figT.png" x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}"/>'+(f'<text x="{X:.1f}" y="{Y:.1f}" font-family="CG" font-size="{h*.0125:.1f}" fill="#6e5c4c" transform="rotate(-62 {X:.1f} {Y:.1f})" text-anchor="middle">chagas_criativo</text>' if ass else '')
def ital(ps,x,y,w,H,f=33):
    q=''.join(f'<p style="margin:0 0 {f*.9:.0f}px">{p}</p>' for p in ps)
    return f'<foreignObject x="{x}" y="{y}" width="{w}" height="{H}"><div xmlns="http://www.w3.org/1999/xhtml" lang="pt-BR" style="font:{f}px/1.26 BI;color:#e6bfa8">{q}</div></foreignObject>'
def emb(som=1):
    c=go('santa',520,176,112)+go('Maria',540,372,330)+go('mãe de Deus',700,470,66,'start')
    if som:c+='<ellipse cx="540" cy="1204" rx="330" ry="24" fill="#1a0c0a"/>'
    return c+fg(540-920*AR*.52,292,920)
def Em(cx,cy,k,som=1):return f'<g transform="translate({cx-540*k:.1f} {cy-655*k:.1f}) scale({k})">{emb(som)}</g>'
L=re.search(r"L=\[(.*)\]",open('mddcarro.py').read()).group(1);L=eval('['+L+']');E_=[];cur=[]
for l in L+['']:
    if l:cur.append(l)
    elif cur:E_.append('<br/>'.join(cur));cur=[]
lo=lgf(540,1254,88,.9)
S={}
S[1]=emb()+lo
S[2]=go('Mãe de Deus,',96,330,122,'start')+ital(['hoje a Igreja celebra a tua Solenidade: é a Oitava do Natal, oito dias depois do nascimento de Jesus.','Deste à luz o Filho de Deus, verdadeiro Deus e verdadeiro homem.','No teu colo colocamos o ano que começa.','No Brasil, dia 1º de janeiro é dia de preceito: dia de Santa Missa.'],100,372,640,760)+fg(840,110,2900,0)+lo
S[3]=f'<g opacity=".055">{go("M",540,1010,1250)}</g>'+fg(-240,110,2900)+lgf(975,60,92,.9)
S[4]=go('Por que',96,300,104,'start')+go('Mãe de Deus?',96,410,104,'start')+ital(['Porque o filho dela, Jesus, é verdadeiro Deus e verdadeiro homem.','No ano de 431, o Concílio de Éfeso confirmou o título <span style="color:#fbe9da">Theotokos</span>: aquela que deu à luz Deus.'],100,462,490,700)+fg(636,230,1275,0)+lgf(300,1254,88,.9)
S[5]=fg(636-1080,230,1275,0)+go('Ave Maris Stella',310,270,92,'start')+ital(E_[:4],314,320,620,860,32)+lgf(620,1254,88,.9)
S[6]=ital(E_[4:],110,380,480,700,33)+fg(560,190,1330)+lgf(290,1254,88,.9)
ct=lambda t,y,f=36:f'<text x="540" y="{y}" text-anchor="middle" font-family="BI" font-size="{f}" fill="#e6bfa8">{t}</text>'
S[7]=go('Gostou da arte?',540,220,112)+ct('Wallpapers católicos para celular,',290)+ct('tablet e computador',338)+im('devmdt.png',1000,408)+f'<rect x="290" y="1100" width="500" height="84" rx="42" fill="#f3d9c6"/><text x="540" y="1154" text-anchor="middle" font-family="BS" font-size="36" fill="{BG}">Link no destaque</text>'+lo
S[8]=ct('Para mais artes como essa, siga',130)+go('Chagas Criativo',540,232,112)+'<defs><linearGradient id="mg" x1="0" y1="960" x2="0" y2="1130" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="mk" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1350"><rect width="1080" height="1350" fill="url(#mg)"/></mask></defs><g mask="url(#mk)">'+im('instahd.png',790,300)+'</g>'+ct('@chagas_criativo',1200)+lo
W={'w_p':(1080,2340,Em(540,1210,1.02)+lgf(540,2080,104,.9)),'w_t':(1080,1538,Em(540,735,1.02)+lgf(540,1445,88,.9)),'w_l':(1920,1200,Em(960,570,.93)+lgf(1800,1100,96,.9))}
for n,v in W.items():open(n+'.html','w').write(svg(*v))
open('artmd.html','w').write(CS+f'<svg width="1080" height="1700" viewBox="0 0 1080 1700" xmlns="http://www.w3.org/2000/svg">{DF}{Em(540,850,1.2,0)}</svg>')
for i in range(1,7):open(f'ht{i}.html','w').write(svg(1080,1350,S[i]))
sz='1080,1350,2.8444445'
with P(3) as p:list(p.map(lambda a:a(),[lambda:rs([f'{n},{v[0]},{v[1]},2' for n,v in W.items()]),lambda:rs([f'ht{i},{sz}' for i in range(1,7)]),lambda:subprocess.run(['node','artmd.js'],check=True)]))
shutil.copy('dev.png','dev_ant.png');subprocess.run(['python3','md.py'],check=True,capture_output=True);shutil.copy('dev.png','devmdt.png');shutil.copy('dev_ant.png','dev.png')
for i in(7,8):open(f'ht{i}.html','w').write(svg(1080,1350,S[i]))
rs([f'ht{i},{sz}' for i in(7,8)])
O='../post-santa-maria-gotico/';os.makedirs(O,exist_ok=True)
N=['01-capa','02-mae-de-deus','03-detalhe','04-por-que','05-oracao-1','06-oracao-2','09-gostou-da-arte','10-siga']
def sv(a):i,nm=a;z=cv2.resize(cv2.imread(f'ht{i}.png'),(3072,3840),interpolation=3);cv2.imwrite(O+nm+'.jpg',grao(z),[1,95])
with P(4) as p:list(p.map(sv,enumerate(N,1)))
for a,b_ in(('w_p','celular'),('w_t','tablet'),('w_l','notebook')):cv2.imwrite(O+f'wallpaper-{b_}.jpg',cv2.imread(a+'.png'),[1,95])
v=[cv2.resize(cv2.imread(O+n+'.jpg'),(640,800),interpolation=3) for n in N];cv2.imwrite('z6t.png',np.vstack([np.hstack(v[:4]),np.hstack(v[4:])]))
