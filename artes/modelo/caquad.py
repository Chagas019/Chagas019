import subprocess,cv2,numpy as np,math
FF=''.join(f'@font-face{{font-family:{n};src:url({u})}}' for n,u in dict(CG='cg.ttf',BS='ft2/besley/package/files/besley-latin-700-normal.woff2',BO='ft2/bodoni-moda/package/files/bodoni-moda-latin-400-normal.woff2').items())
DEF='''<defs><linearGradient id="bg" x2="0" y2="1"><stop stop-color="#f3efe3"/><stop offset=".55" stop-color="#efe9da"/><stop offset="1" stop-color="#e2d6c4"/></linearGradient><linearGradient id="ci" x2="0" y2="1"><stop stop-color="#2f5d80"/><stop offset="1" stop-color="#21445f"/></linearGradient><linearGradient id="cd" x2="0" y2="1"><stop stop-color="#2f6288"/><stop offset="1" stop-color="#173850"/></linearGradient><linearGradient id="pt" x2="1" y2="1"><stop stop-color="#fffaea"/><stop offset="1" stop-color="#d9d2a8"/></linearGradient><linearGradient id="sm" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".62" stop-color="#fff"/><stop offset=".8" stop-color="#000"/></linearGradient><linearGradient id="hz" x2="0" y2="1"><stop stop-color="#efe9da" stop-opacity=".55"/><stop offset="1" stop-color="#efe9da" stop-opacity="0"/></linearGradient><linearGradient id="fi" x2="0" y2="1"><stop stop-color="#e7decd" stop-opacity="0"/><stop offset=".6" stop-color="#e4d9c8"/></linearGradient><filter id="ds" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="9" stdDeviation="9" flood-color="#1c1408" flood-opacity=".38"/></filter><filter id="b1"><feGaussianBlur stdDeviation="11"/></filter><filter id="sh" x="-50%" y="-300%" width="200%" height="700%"><feGaussianBlur stdDeviation="13"/></filter></defs>'''
BG='<rect width="1080" height="1350" fill="url(#bg)"/>'
G=lambda x,y,r:f'<text transform="translate({x} {y}) rotate({r})" font-family="CG" font-size="30" fill="#ecc98c">chagas_criativo</text>'
fam=lambda k,x,y,ex='':f'<g transform="translate({x} {y}) scale({k})" {ex}><image href="sfp_cut.png" width="1080" height="1350"/>{G(702,735,-72)}{G(352,300,83)}</g>'
LET=lambda t,x,y,fs,o=.75:f'<text x="{x}" y="{y}" font-family="BO" font-size="{fs}" fill="#fff" opacity="{o}">{t}</text>'
tx=lambda t,x,y,fs,an='start',c='#f8f1de',ls=0,w='':f'<text x="{x}" y="{y}" font-family="BS" font-size="{fs}" text-anchor="{an}" fill="{c}" letter-spacing="{ls}" {w}>{t}</text>'
LG=lambda d:f'<image href="lgw.svg" x="490" y="1262" width="100" height="70" {"style=filter:brightness(0) opacity=.75" if d else ""}/>'.replace('style=filter:brightness(0)','style="filter:brightness(0)"').replace('opacity=.75','opacity=".75"')
def pet(x,y,s,r,ex=''):return f'<g transform="translate({x} {y}) rotate({r}) scale({s})" {ex}><path d="M0 0C10 -26 58 -34 92 -8C70 -6 66 14 34 16C18 17 6 10 0 0Z" fill="url(#pt)" stroke="#191208" stroke-width="{3.2/max(s,.6)**.5:.1f}" stroke-linejoin="round"/><path d="M8 -2C30 -16 56 -16 74 -10" fill="none" stroke="#a69d6d" stroke-width="2"/></g>'
def plq(x,y,w,h):
    e=h*.24;o=''
    for i,c in((0,'#14100c'),(h*.045,'#c9a36a'),(h*.105,'#14100c'),(h*.135,'#2b5a7d')):
        rh=h*.74-2*i;o+=f'<rect x="{x+e+i}" y="{y+i}" width="{w-2*e-2*i}" height="{h-2*i}" fill="{c}"/><rect x="{x+i}" y="{y+h*.13+i}" width="{w-2*i}" height="{rh}" rx="{rh/2}" fill="{c}"/>'
    i=h*.135;rh=h*.74-2*i
    return f'<g filter="url(#ds)">{o}</g><path d="M{x+e+i} {y+h/2}H{x+w-e-i}V{y+h-i}H{x+e+i}Z" fill="#183a54"/><path d="M{x+i} {y+h/2}H{x+w-i}A{rh/2} {rh/2} 0 0 1 {x+w-i-rh/2} {y+h/2+rh/2}H{x+i+rh/2}A{rh/2} {rh/2} 0 0 1 {x+i} {y+h/2}Z" fill="#183a54"/><path d="M{x+e+i+h*.05} {y+i+h*.035}H{x+w-e-i-h*.05}" stroke="#7fa9c6" stroke-width="{h*.02}" stroke-linecap="round"/>'
def crz(x,y,s):return f'<path transform="translate({x} {y}) scale({s})" d="M-3 -3L-7 -14H7L3 -3L14 -7V7L3 3L7 14H-7L-3 3L-14 7V-7Z" fill="#c9a36a"/>'
W0=lambda i:LET('NAZARÉ',78-1080*(i-1),606,700)          # letras gigantes atravessando os slides 1 a 3
cart=lambda:f'''<g filter="url(#ds)"><rect x="560" y="905" width="478" height="445" rx="6" fill="url(#cd)"/></g>'''+tx('GOSTOU DESSA',1006,985,37,'end')+tx('ARTE?',1006,1092,118,'end','#f8f1de',0,'textLength="404" lengthAdjust="spacingAndGlyphs"')+tx('+50 WALLPAPERS',1006,1148,37,'end')+tx('CATÓLICOS',1006,1192,37,'end')+'<rect x="602" y="1226" width="404" height="70" rx="35" fill="#ecc98c"/>'+tx('LINK NOS DESTAQUES',804,1271,25,'middle','#14283a')
selo='''<g filter="url(#ds)"><circle cx="572" cy="872" r="98" fill="#2f6288"/></g><path id="sc" d="M572 872m-74 0a74 74 0 1 1 148 0a74 74 0 1 1 -148 0" fill="none"/><text font-family="BS" font-size="19.5" fill="#f8f1de"><textPath href="#sc" textLength="456">CHAGAS CRIATIVO · ARTE CATÓLICA · </textPath></text><image href="lgw.svg" x="522" y="838" width="100" height="70"/>'''

sg=lambda x,y,f,r:f'<text transform="translate({x} {y}) rotate({r})" font-family="CG" font-size="{f}" fill="#f6ead0">chagas_criativo</text>'
def cc(k,x,y,ex=''):return f'<g transform="translate({x} {y}) scale({k})" {ex}><image href="cacarro_t.png" width="625" height="500"/>'+sg(211,191,7.8,5)+'</g>'
def soh(k,x,y):return cc(k,x,y)
nom=lambda y,fs,L,c='#21445f':f'<text x="540" y="{y}" font-family="BO" font-size="{fs}" text-anchor="middle" fill="{c}" stroke="{c}" stroke-width="1.6" textLength="{L}" lengthAdjust="spacingAndGlyphs">SÃO CARLO ACUTIS</text>'
Z=1.66;QX,QY=20,222
LF=lambda t,x,y,fs,L,o=.8:LET(t,x,y,fs,o).replace('<text ',f'<text textLength="{L}" lengthAdjust="spacingAndGlyphs" ')
def cena(dy=0,let=1):
    return (LF('CARLO',34,452+dy,330,1012) if let else '')+f'<circle cx="468" cy="{480+dy}" r="226" fill="url(#ci)"/><g transform="translate(0 {178+dy})"><image href="lir_f.png" width="1080" height="1350"/><rect y="415" width="1080" height="150" fill="url(#hz)"/></g>'+cc(Z,QX,QY+dy)+f'<linearGradient id="ng" x2="0" y2="1"><stop stop-color="#020a06" stop-opacity="0"/><stop offset=".9" stop-color="#010503" stop-opacity="1"/></linearGradient><mask id="cq" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="1350"><image href="cacarro_t.png" x="{QX}" y="{QY+dy}" width="{625*Z}" height="{500*Z}"/></mask><rect x="0" y="{QY+dy+640}" width="1080" height="194" fill="url(#ng)" mask="url(#cq)"/><image href="lir_p.png" y="{178+dy}" width="1080" height="1350"/>'+pet(130,300+dy,.5,-18)+pet(872,262+dy,.45,25)+pet(908,520+dy,.55,-35)+pet(120,560+dy,.38,60)
LD=LG(0).replace('x="490"','x="940"').replace('/>',' style="filter:drop-shadow(0 2px 6px #000)"/>')
S={
1:BG+cena()+nom(140,112,920)+LD,
2:BG+LF('ACUTIS',30,560,430,1020)+'<circle cx="520" cy="350" r="215" fill="url(#ci)"/>'+'<linearGradient id="mg" x2="0" y2="1"><stop offset=".76" stop-color="#fff"/><stop offset=".97" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="mc" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="0" y="0" width="1080" height="840"><rect y="112" width="1080" height="710" fill="url(#mg)"/></mask><g mask="url(#mc)">'+cc(1.42,96,112)+'</g>'+plq(170,890,740,206)+crz(230,993,1.2)+crz(850,993,1.2)+tx('SÃO CARLO ACUTIS',540,1000,48,'middle',w='textLength="520" lengthAdjust="spacingAndGlyphs"')+tx('ROGAI POR NÓS',540,1046,27,'middle','#ecc98c',4)+pet(180,250,.42,20)+pet(900,300,.42,-30)+pet(900,620,.36,40)+pet(120,560,.34,-15)+LG(1),
3:BG+'<circle cx="560" cy="430" r="390" fill="url(#ci)"/>'+cc(4.6,-560,20)+'<rect y="820" width="1080" height="530" fill="url(#fi)" opacity="0"/>'+plq(60,985,960,250)+tx('TODOS NASCEM COMO ORIGINAIS,',540,1105,42,'middle',w='textLength="740" lengthAdjust="spacingAndGlyphs"')+tx('MAS MUITOS MORREM',540,1150,30,'middle','#ecc98c',1)+tx('COMO FOTOCÓPIAS.',540,1187,30,'middle','#ecc98c',1)+LG(0).replace('/>',' style="filter:drop-shadow(0 2px 6px #000)"/>'),
4:BG+tx('GOSTOU DA ARTE?',540,190,88,'middle','#21445f',w='textLength="880" lengthAdjust="spacingAndGlyphs"')+tx('Adquira mais de 50 wallpapers',540,268,42,'middle','#4b3826')+tx('católicos para iPhone, celular,',540,326,42,'middle','#4b3826')+tx('tablet e computador.',540,384,42,'middle','#4b3826')+'<g filter="url(#ds)"><image href="devqd.png" x="30" y="470" width="1020" height="HD"/></g><rect x="270" y="1128" width="540" height="86" rx="43" fill="#21445f"/>'+tx('LINK NOS DESTAQUES',540,1184,36,'middle','#f8f1de')+LG(1),
5:BG+LET('CHAGAS',-60,1000,560,.6)+tx('PARA MAIS ARTES COMO ESSA, SIGA',540,130,34,'middle','#4b3826',1)+plq(130,164,820,186)+crz(186,257,1.2)+crz(894,257,1.2)+tx('CHAGAS CRIATIVO',540,275,53,'middle')+'<g filter="url(#ds)"><image href="instahd.png" x="115" y="408" width="850" height="HI"/></g><rect y="1120" width="1080" height="230" fill="url(#fi)"/>'+LG(1)}
def pag(n,W,H,b):open(n+'.html','w').write(f'<!DOCTYPE html><meta charset="utf-8"><style>{FF}*{{margin:0}}svg{{display:block}}</style><svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg">{DEF}{b}</svg>')
def wl(n,W,H,e,x,y,g=0):
    F_=f'<rect width="{W}" height="{H}" fill="url(#bg)"/>'
    b=f'<g transform="translate({x} {y}) scale({e})">'+cena(0,g)+nom(140,112,920 if g else 800)+'</g>'
    if g:   # tela deitada: repete o campo de lirios dos lados
        b=''.join(f'<g transform="translate({x+(3 if d<0 else 2160*e-3)} {y+178*e}) scale({-e} {e})"><image href="lir_f.png" width="1081" height="1350"/><rect y="415" width="1081" height="150" fill="url(#hz)"/><image href="lir_p.png" width="1081" height="1350"/></g>' for d in(-1,1))+b
    pag(n,W,H,F_+b+f'<image href="lgw.svg" x="{W/2-60 if g else W-190}" y="{H*g if g else H-150}" width="120" height="84" style="filter:drop-shadow(0 2px 6px #000)"/>')
wl('w_p',1080,2340,1.18,-97,740);wl('w_t',1080,1538,1.06,-32,70);wl('w_l',1920,1200,.86,496,20,.9);wl('ch1',1080,2340,1.18,-97,740);wl('ch2',1920,1080,.8,528,10,.9)
from concurrent.futures import ThreadPoolExecutor
subprocess.run('cp dev.png dev_ant.png; node rs.js w_p,1080,2340,1 w_t,1080,1538,1 w_l,1920,1200,1 ch1,1080,2340,2 ch2,1920,1080,2 && python3 md.py >/dev/null 2>&1 && cp dev.png devqd.png; cp dev_ant.png dev.png',shell=True,check=True)
h_=lambda f,w:cv2.imread(f,-1).shape[0]*w/cv2.imread(f,-1).shape[1]
S[4]=S[4].replace('HD',f"{h_('devqd.png',1020):.0f}");S[5]=S[5].replace('HI',f"{h_('instahd.png',850):.0f}")
for i in S:pag(f'qd{i}',1080,1350,S[i])
for q in[subprocess.Popen(['node','g4k.js',f'qd{i}',f'qd{i}.png']) for i in S]:assert q.wait()==0
from giro import grao
def f(a):
    o=grao(cv2.imread(a[0]));cv2.imwrite(a[1],o,[1,95]);return o.shape,cv2.resize(o,(int(o.shape[1]*900/o.shape[0]),900),interpolation=3)
with ThreadPoolExecutor(3) as e:Q=list(e.map(f,[(f'qd{i}.png',f'../carlo-quadrinho-4k-{i}.jpg') for i in S]+[('ch1.png','../carlo-quadrinho-celular.jpg'),('ch2.png','../carlo-quadrinho-computador.jpg')]))
print([x[0] for x in Q]);cv2.imwrite('z.png',np.hstack([x[1] for x in Q[:3]]));cv2.imwrite('z2.png',np.hstack([x[1] for x in Q[3:]]))
