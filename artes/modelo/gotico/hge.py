src=open('mddcarro.py').read().split("NM='SANTA")[0];exec(src)
import cv2,numpy as np
Bz=lambda w,s='normal':f'ft4/besley/package/files/besley-latin-{w}-{s}.woff2';Cp=lambda w,s='normal':f'ft5/crimson-pro/package/files/crimson-pro-latin-{w}-{s}.woff2'
CS=CS.replace('</style>',F('B7',Bz(700))+F('CP',Cp(400))+F('CB',Cp(600))+F('CI',Cp(400,'italic'))+'</style>');CR='#f1e4d3';BG='#0b0909';PR='#070505'
svg=lambda W,H,c:CS+f'<svg width="{W}" height="{H}" xmlns="http://www.w3.org/2000/svg"><rect width="{W}" height="{H}" fill="{BG}"/>{c}</svg>'
def est5(x,y,r,rot=0,cor=('#f1e4d3','#b9a48e')):
    p=[(R_*math.sin(math.radians(36*i)),-R_*math.cos(math.radians(36*i))) for i in range(10) for R_ in((r if i%2==0 else r*.42),)]
    q=''.join(f'<path d="M0 0L{p[i][0]:.1f} {p[i][1]:.1f}L{p[(i+1)%10][0]:.1f} {p[(i+1)%10][1]:.1f}Z" fill="{cor[i%2]}" stroke="{cor[i%2]}" stroke-width=".6"/>' for i in range(10))
    return f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot})">{q}</g>'
def faixa():
    # faixa propria: arco em sorriso, pontas em rabo de andorinha
    X0,X1=78,1002;top=lambda t:1262+(1-(2*t-1)**2)*62;H=136
    pt=lambda t,d:(X0+(X1-X0)*t,top(t)+d);ln=lambda d,a=0,b=1,n=40:[pt(a+(b-a)*i/n,d) for i in range(n+1)]
    P=lambda L:'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in L)
    st=f'stroke="{PR}" stroke-width="9" stroke-linejoin="round"';q=''
    for s in(1,-1):
        m='' if s==1 else 'transform="matrix(-1 0 0 1 1080 0)"'
        q+=f'<g {m}><path d="M176 1322C120 1310 50 1300 -34 1306L14 1372L-28 1444C54 1440 124 1450 176 1468Z" fill="#7d2630" {st}/><path d="M176 1440C120 1424 60 1420 6 1423L-28 1444C54 1440 124 1450 176 1468Z" fill="#4f141c"/><path d="M78 1398L176 1418V1470C150 1448 112 1424 78 1398Z" fill="#33090f" {st}/></g>'
    q+=f'<path d="{P(ln(0)+ln(H)[::-1])}Z" fill="#a23340" {st}/>'
    q+=f'<path d="{P(ln(H-26,.004,.996)+ln(H-5,.004,.996)[::-1])}Z" fill="#7d2630"/><path d="{P(ln(9,.03,.62)+[pt(.62-.59*i/40,9+7*math.sin(math.pi*i/40)) for i in range(41)])}Z" fill="#c4525c"/>'
    for t,l in((.022,62),(.036,38),(.978,62),(.964,38)):
        x,y=pt(t,H-6);q+=f'<path d="M{x-3:.1f} {y:.1f}Q{x:.1f} {y-l*.5:.1f} {x+(4 if t<.5 else -4):.1f} {y-l:.1f}Q{x+4:.1f} {y-l*.4:.1f} {x+4:.1f} {y:.1f}Z" fill="{PR}"/>'
    arc=lambda d,i,a=.0,b=1:f'<path id="{i}" fill="none" d="{P(ln(d,a,b))}"/>'
    tx=lambda i,t,f,ls,c=CR:f'<text font-family="B7" font-size="{f}" letter-spacing="{ls}" fill="{c}" text-anchor="middle"><textPath href="#{i}" startOffset="50%">{t}</textPath></text>'
    return f'<defs>{arc(97,"fx1")}{arc(H+76,"fx2")}</defs>'+q+tx('fx1','SANTA MARIA',86,3)+tx('fx2','MÃE DE DEUS',54,7)
def figura(ass=1):
    x,y=895,600
    a=f'<text x="{x}" y="{y}" font-family="CG" font-size="24" fill="#e9e2d2" transform="rotate(62 {x} {y})">chagas_criativo</text>' if ass else ''
    return f'<image href="fige.png" width="1080" height="1350"/>'+a
def estrelas(cx=628,cy=330,r=432,n=12,a0=186,a1=354):
    return ''.join(est5(cx+r*math.cos(math.radians(a)),cy+r*math.sin(math.radians(a)),29,0) for a in(a0+(a1-a0)*i/(n-1) for i in range(n)))
EM=estrelas()+figura()+faixa()          # caixa: x -34..1114, y -131..1552
def E(cx,cy,k):return f'<g transform="translate({cx-540*k:.1f} {cy-710*k:.1f}) scale({k})">{EM}</g>'
lgf=lambda x,y,w,o=.5:f'<g opacity="{o}">{lg(x,y,w)}</g>'
pe=f'<g opacity=".45">{est5(540,112,24)}</g>'+lgf(540,1222,92)
b=lambda t:f'<b>{t}</b>';i_=lambda t:f'<i>{t}</i>'
def tex(ps,al='justify',w=726,f=37,lh=1.24,H=1350,gap=.75):
    q=''.join(f'<p style="margin:0 0 {f*gap if n<len(ps)-1 else 0:.0f}px">{p}</p>' for n,p in enumerate(ps))
    return f'<foreignObject x="0" y="0" width="1080" height="{H}"><div xmlns="http://www.w3.org/1999/xhtml" lang="pt-BR" style="height:{H}px;display:flex;align-items:center;justify-content:center"><div style="width:{w if al=="justify" else "auto"}{"px" if al=="justify" else ""};text-align:{al};font:{f}px/{lh} CP;color:{CR}">{q}</div></div></foreignObject>'
CS=CS.replace('</style>','b{font-family:CB;font-weight:400}i{font-family:CI;font-style:normal}</style>')
S={}
S[1]=E(540,650,.665)+lgf(540,1238,92)
S[2]=pe+tex(['No dia 1º de janeiro, a Igreja celebra a Solenidade de '+b('Santa Maria, Mãe de Deus')+'. É a '+i_('Oitava do Natal')+': oito dias depois do nascimento de Jesus, olhamos para a Mãe.','No Brasil, é '+b('dia de preceito')+': todo católico é chamado a participar da Santa Missa.'])
S[3]=pe+tex([b('Por que Mãe de Deus?')+' Porque o filho dela, Jesus, é verdadeiro Deus e verdadeiro homem.','No ano de 431, o Concílio de Éfeso confirmou o título '+i_('Theotokos')+': aquela que deu à luz Deus.'])
L=re.search(r"L=\[(.*)\]",open('mddcarro.py').read()).group(1);L=eval('['+L+']');est_=[];cur=[]
for l in L+['']:
    if l:cur.append(l)
    else:est_.append(cur);cur=[]
J=lambda es:['<br/>'.join(e) for e in es]
S[4]=pe+tex([b('O que rezar?')+' '+i_('Ave Maris Stella')]+J(est_[:4]),'left')
S[5]=pe+tex(J(est_[4:]),'left')
S[6]=f'<g transform="translate(-520 -330) scale(1.78)">{figura(0)}</g>'.replace('scale(1.78)','scale(1.78)')+lgf(118,60,104,.9)
bt=f'<rect x="290" y="1100" width="500" height="84" rx="42" fill="{CR}"/><text x="540" y="1154" text-anchor="middle" font-family="CB" font-size="38" fill="{BG}">Link no destaque</text>'
ct=lambda t,y,f,ff='CP':f'<text x="540" y="{y}" text-anchor="middle" font-family="{ff}" font-size="{f}" fill="{CR}">{t}</text>'
S[7]='<defs><radialGradient id="gl"><stop offset="0" stop-color="#5a5050" stop-opacity=".75"/><stop offset=".6" stop-color="#3a3333" stop-opacity=".4"/><stop offset="1" stop-color="#0b0909" stop-opacity="0"/></radialGradient></defs><ellipse cx="540" cy="690" rx="640" ry="430" fill="url(#gl)"/>'+ct('Gostou da arte?',214,64,'CB')+ct('Wallpapers católicos para celular,',280,37)+ct('tablet e computador',326,37)+im('devmde.png',1000,408)+bt+lgf(540,1238,92)
fd=f'<defs><linearGradient id="fd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{BG}" stop-opacity="0"/><stop offset=".55" stop-color="{BG}"/></linearGradient></defs><rect y="930" width="1080" height="420" fill="url(#fd)"/>'
S[8]='<defs><radialGradient id="gl"><stop offset="0" stop-color="#5a5050" stop-opacity=".75"/><stop offset=".6" stop-color="#3a3333" stop-opacity=".4"/><stop offset="1" stop-color="#0b0909" stop-opacity="0"/></radialGradient></defs><ellipse cx="540" cy="800" rx="520" ry="560" fill="url(#gl)"/>'+ct('Para mais artes como essa, siga',150,37)+ct('Chagas Criativo',224,64,'CB')+im('instahd.png',790,300)+fd+ct('@chagas_criativo',1196,38,'CB')+lgf(540,1238,92)
W={'w_p':(1080,2340,E(540,1290,.86)+lgf(540,2130,100)),'w_t':(1080,1538,E(540,745,.76)+lgf(540,1425,92)),'w_l':(1920,1200,E(960,585,.6)+lgf(1790,1090,96))}
for n,v in W.items():open(n+'.html','w').write(svg(*v))
open('artmd.html','w').write(CS+f'<svg width="1080" height="1700" viewBox="0 0 1080 1700" xmlns="http://www.w3.org/2000/svg">{E(540,840,.93)}</svg>')
for i in range(1,7):open(f'he{i}.html','w').write(svg(1080,1350,S[i]))
sz='1080,1350,2.8444445'
with P(3) as p:list(p.map(lambda a:a(),[lambda:rs([f'{n},{v[0]},{v[1]},2' for n,v in W.items()]),lambda:rs([f'he{i},{sz}' for i in range(1,7)]),lambda:subprocess.run(['node','artmd.js'],check=True)]))
shutil.copy('dev.png','dev_ant.png');subprocess.run(['python3','md.py'],check=True,capture_output=True);shutil.copy('dev.png','devmde.png');shutil.copy('dev_ant.png','dev.png')
for i in(7,8):open(f'he{i}.html','w').write(svg(1080,1350,S[i]))
rs([f'he{i},{sz}' for i in(7,8)])
O='../post-santa-maria-emblema/';os.makedirs(O,exist_ok=True)
N=['01-capa','02-1-de-janeiro','03-por-que','04-oracao-1','05-oracao-2','06-detalhe','09-gostou-da-arte','10-siga']
def sv(a):i,nm=a;z=cv2.resize(cv2.imread(f'he{i}.png'),(3072,3840),interpolation=3);cv2.imwrite(O+nm+'.jpg',grao(z),[1,95])
with P(4) as p:list(p.map(sv,enumerate(N,1)))
for a,b_ in(('w_p','celular'),('w_t','tablet'),('w_l','notebook')):cv2.imwrite(O+f'wallpaper-{b_}.jpg',cv2.imread(a+'.png'),[1,95])
v=[cv2.resize(cv2.imread(O+n+'.jpg'),(640,800),interpolation=3) for n in N];cv2.imwrite('z6e.png',np.vstack([np.hstack(v[:4]),np.hstack(v[4:])]))
