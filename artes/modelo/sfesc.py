import subprocess,random,math,numpy as np,shutil,sys
s=open('fim2.py').read();exec(s[:s.index('J=lambda')])
CS=CS.replace('</style>','@font-face{font-family:CG;src:url(cg.ttf)}.e{background:radial-gradient(ellipse 75% 60% at 50% 52%,#31463d,#31463d00),linear-gradient(#17231e,#101815)}.t{font-family:IS;letter-spacing:.6px;color:#efe4cb;margin:0;white-space:nowrap}.t b{font-weight:400;color:#e2bd6e}.t u{text-decoration-thickness:3px;text-underline-offset:9px}</style>')
def p(x,y,fs,lh,t,ex=''):return f'<p class="t" style="left:{x}px;top:{y}px;font-size:{fs}px;line-height:{lh}px;{ex}">{t}</p>'
O=lambda i,y0,y1:f'<linearGradient id="{i}" gradientUnits="userSpaceOnUse" x1="0" y1="{y0}" x2="0" y2="{y1}"><stop offset="0" stop-color="#f3dca4"/><stop offset="1" stop-color="#b98b40"/></linearGradient>'
def T(t,x,y,w,fm,an='middle'):
    fs=min(fm,w/wd(t));_n[0]+=1;i=f'g{_n[0]}';print(t,round(fs))
    return f'<svg style="left:0;top:0" width="1080" height="1350"><defs>{O(i,y-fs*.75,y)}</defs><text x="{x}" y="{y}" font-size="{fs:.1f}" text-anchor="{an}" fill="url(#{i})" font-family="CD" font-weight="700">{t}</text></svg>'
def est(W,H,n,seed=4,liv=None):
    R=random.Random(seed);o=''
    for _ in range(n):
        x,y,r,a=R.random()*W,R.random()*H,R.choice([1.2,1.6,2.2,3]),.25+.5*R.random()
        if liv and any(u<x<U and v<y<V for u,v,U,V in liv):continue
        o+=f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r:.1f}" opacity="{a:.2f}"/>'
    return f'<svg style="left:0;top:0" width="{W}" height="{H}" fill="#f1e6cc">{o}</svg>'
LG='<img src="lgw.svg" style="left:490px;top:1262px;width:100px;opacity:.9">'
# faixa
P0=np.array([(118,872),(330,806),(545,862),(765,846),(972,748)],float)
def spl(P,n=60):
    Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(1,len(Q)-2):
        for t in np.linspace(0,1,n,endpoint=False):
            a,b,c,d=Q[i-1:i+3];o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o+[P[-1]])
C=spl(P0);tg=np.gradient(C,axis=0);tg/=np.linalg.norm(tg,axis=1)[:,None];nn=np.stack([-tg[:,1],tg[:,0]],1);h=33
d=lambda A:'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in A)
up,dn=C-nn*h,C+nn*h
def ponta(i,s):
    a,b=up[i],dn[i];u=tg[i]*s;v=nn[i]
    q=[a+v*20+u*-34,a+v*20+u*52,a+v*20+u*52+v*0+u*0,(a+b)/2+v*20+u*26,b+v*20+u*52,b+v*20-u*34]
    return d([q[0],q[1],q[3],q[4],q[5]])+'Z',d([b-u*34,b+v*20-u*34,b])+'Z'
f1,s1=ponta(0,-1);f2,s2=ponta(-1,1)
faixa=f'''<svg style="left:0;top:0;filter:drop-shadow(0 7px 7px #0007)" width="1080" height="1350"><defs><linearGradient id="fx" x1="0" x2="1"><stop offset="0" stop-color="#8b2f33"/><stop offset=".2" stop-color="#ab4244"/><stop offset=".42" stop-color="#8a2d31"/><stop offset=".68" stop-color="#a93f42"/><stop offset="1" stop-color="#8b2e32"/></linearGradient><path id="fc" d="{d(C+nn*14)}"/></defs>
<g stroke="#2b1012" stroke-width="3" stroke-linejoin="round"><path d="{f1}" fill="#74262a"/><path d="{f2}" fill="#74262a"/><path d="{s1}" fill="#421518"/><path d="{s2}" fill="#421518"/><path d="{d(np.vstack([up,dn[::-1]]))}Z" fill="url(#fx)"/></g>
<path d="{d(C-nn*25)}" fill="none" stroke="#e2bd6e" stroke-width="1.8" opacity=".8"/><path d="{d(C+nn*25)}" fill="none" stroke="#e2bd6e" stroke-width="1.8" opacity=".8"/>
<text font-family="IS" font-size="46" letter-spacing="4.5" fill="#fbf1da" text-anchor="middle"><textPath href="#fc" startOffset="50%">NOSSA FAMÍLIA VOSSA É</textPath></text></svg>'''
k=.83;x0,y0=93,168
sig=lambda x,y,r,c,fs:f'<svg style="left:0;top:0" width="1080" height="1350"><text transform="translate({x} {y}) rotate({r})" font-family="CG" font-size="{fs}" fill="{c}">chagas_criativo</text></svg>'
arco=f'<svg style="left:0;top:0" width="1080" height="1350"><defs>{O("ar",70,260)}<path id="ap" d="M20 262A1330 1330 0 0 1 1060 262"/></defs><text font-family="CD" font-weight="700" font-size="{{fs}}" fill="url(#ar)" text-anchor="middle"><textPath href="#ap" startOffset="50%">Sagrada Família</textPath></text></svg>'.replace('{fs}',f'{930/wd("Sagrada Família"):.1f}')
chao='<div style="left:20px;top:1085px;width:1040px;height:130px;background:radial-gradient(closest-side,#060a08e6,#060a08a0 60%,#060a0800)"></div>'
fig=f'<img src="sfc_cut.png" style="left:{x0}px;top:{y0}px;width:{1080*k:.1f}px">'
cena=arco+chao+fig+sig(133,800,-63,'#e9dcb8',25)+sig(908,560,74,'#4a2c08',25)+faixa
R='#101815'
fim=f'<div style="left:0;top:1120px;width:1080px;height:230px;background:linear-gradient(#10181500,#101815 62%)"></div>'
cen='width:1080px;text-align:center'
S={1:est(1080,1350,54,4,[(70,70,1010,260),(480,1250,600,1350)])+cena+LG,
2:est(1080,1350,90,9,[(125,60,955,1350)])+f'<img src="sfc_cut.png" style="left:-110px;top:60px;width:1300px;opacity:.10">'+T('Oração',540,250,900,140)+p(0,340,60,76,'<b>Jesus, Maria e José</b>,<br>entrai na nossa casa.<br>Ensinai-nos a amar com paciência,<br>a trabalhar com alegria<br>e a perdoar antes de dormir.',cen)+p(0,760,60,76,'Que nunca falte o pão na mesa<br>nem <b>Deus</b> no meio de nós.',cen)+T('Amém!',540,1070,420,120)+LG,
3:est(1080,1350,90,5,[(125,60,955,1350)])+T('Gostou da arte?',540,212,900,100)+p(0,262,54,66,'Adquira <b>mais de 50 wallpapers</b><br>católicos para iPhone, celular,<br>tablet e computador.',cen)+'<img src="devsf.png" style="left:30px;top:520px;width:1020px;filter:drop-shadow(0 18px 20px #0009)"><div style="left:270px;top:1130px;width:540px;height:84px;border-radius:42px;background:linear-gradient(#efd596,#c4974b);text-align:center;font:50px/82px IS;letter-spacing:1px;color:#1b1408">LINK NOS DESTAQUES</div>'+LG,
4:est(1080,1350,90,7,[(125,60,955,1350)])+p(0,88,56,64,'Para <b>mais artes</b> como essa, siga',cen)+T('Chagas Criativo',540,262,920,104)+p(0,300,56,64,'no <b>Instagram</b>',cen)+'<img src="instahd.png" style="left:115px;top:408px;width:850px;filter:drop-shadow(0 22px 24px #0009)">'+fim+LG}
def wl(n,W,H,e,x,y):open(n+'.html','w').write(CS+f'<div class="p e" style="width:{W}px;height:{H}px">'+est(W,H,int(W*H/34000))+f'<div style="left:{x}px;top:{y}px;width:1080px;height:1350px;transform-origin:0 0;transform:scale({e})">'+cena.replace('<svg style="','<svg style="position:absolute;').replace('<img src="sfc_cut.png" style="','<img src="sfc_cut.png" style="position:absolute;').replace('<div style="left:20px','<div style="position:absolute;left:20px')+'</div></div>')
wl('w_p',1080,2340,.96,22,640);wl('w_t',1080,1538,1,0,110);wl('w_l',1920,1200,.86,496,20)
if 'dev' in sys.argv:subprocess.run('node rs.js w_p,1080,2340,1 w_t,1080,1538,1 w_l,1920,1200,1 && python3 md.py && cp dev.png devsf.png',shell=True,check=True)
for i in S:open(f'sq{i}.html','w').write(CS+f'<div class="p e">{S[i]}</div>')
ps=[subprocess.Popen(['node','g4k.js',f'sq{i}',f'sq{i}.png']) for i in S]
for q in ps:assert q.wait()==0
import cv2
cv2.imwrite('z.png',cv2.resize(cv2.imread('sq1.png')[...,:3],(1080,1350),interpolation=3));cv2.imwrite('z2.png',np.hstack([cv2.resize(cv2.imread(f'sq{i}.png')[...,:3],(720,900),interpolation=3) for i in(2,3,4)]))
