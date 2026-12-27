import cv2,numpy as np,subprocess,math,random
# gravura do Canva -> tinta dourada com transparencia
a=cv2.imread('cv.png');g=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY).astype(np.float32)
g=cv2.resize(g,None,fx=1.6,fy=1.6,interpolation=cv2.INTER_LANCZOS4);g=g+.8*(g-cv2.GaussianBlur(g,(0,0),2.2))
al=np.clip((205-g)/115,0,1)
# rosto, maos e tunica: ponto de corte pela luz do lugar, para os tracos aparecerem
G_=cv2.GaussianBlur(g,(0,0),26);loc=np.clip((G_*1.12+14-g)/46,0,1);loc=np.where(g<34,np.maximum(loc,.9),loc)
W=np.zeros(g.shape,np.float32);k_=g.shape[1]/480
cv2.ellipse(W,(int(239*k_),int(158*k_)),(int(20*k_),int(31*k_)),0,0,360,1,-1);cv2.ellipse(W,(int(239*k_),int(222*k_)),(int(17*k_),int(34*k_)),0,0,360,1,-1)
cv2.fillPoly(W,[np.int32(np.array([[222,250],[256,250],[262,470],[216,470]])*k_)],.75);W=cv2.GaussianBlur(W,(0,0),2.2*k_);al=al*(1-W)+loc*W
m=al>.3;ys,xs=np.where(m);x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max();al=al[y0:y1+1,x0:x1+1];h,w=al.shape
# papel solido por baixo da figura (as linhas da moldura nao atravessam)
mk=cv2.morphologyEx((al>.25).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((41,41)));c,_=cv2.findContours(cv2.copyMakeBorder(mk,20,20,20,20,cv2.BORDER_CONSTANT),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
s=np.zeros((h+40,w+40),np.uint8);cv2.drawContours(s,c,-1,255,-1);s=cv2.dilate(s,np.ones((25,25)))
cv2.imwrite('ct_m.png',np.dstack([np.full_like(s,v) for v in(218,236,244)]+[s]))
cv2.imwrite('ct_f.png',np.dstack([np.full((h,w),v,np.float32) for v in(34,96,148)]+[al*255]).astype(np.uint8));print(w,h)
O='#946022';F='ft/im-fell-english-sc/package/files/im-fell-english-sc-latin-400-normal.woff2'
H=f'<!doctype html><meta charset="utf-8"><style>@font-face{{font-family:FE;src:url({F})}}@font-face{{font-family:CG;src:url(cg.ttf)}}*{{margin:0}}body{{width:1000px;height:1400px;background:#f4ecda;overflow:hidden}}svg,img{{position:absolute;left:0;top:0}}</style>'
def star(x,y,r,rot=-90,n=5,k=.42):return '<path d="M'+'L'.join(f'{x+(r if j%2==0 else r*k)*math.cos(math.radians(rot+j*180/n)):.1f} {y+(r if j%2==0 else r*k)*math.sin(math.radians(rot+j*180/n)):.1f}' for j in range(2*n))+f'Z" fill="{O}"/>'
def T(t,x,y,fs,f='FE',ls=1,ex=''):return f'<text x="{x}" y="{y}" text-anchor="middle" font-family="{f}" font-size="{fs}" letter-spacing="{ls}" fill="{O}" {ex}>{t}</text>'
def moldura(gaps):  # moldura dupla com cantos recortados; gaps = faixas abertas nas laterais
    o=''
    for d,sw,r in((44,9,46),(66,3,40)):
        L,Rr,Tt,B=d,1000-d,d,1400-d
        o+=f'<path d="M{L+r} {Tt}H{Rr-r}A{r} {r} 0 0 0 {Rr} {Tt+r}V{B-r}A{r} {r} 0 0 0 {Rr-r} {B}H{L+r}A{r} {r} 0 0 0 {L} {B-r}V{Tt+r}A{r} {r} 0 0 0 {L+r} {Tt}Z" fill="none" stroke="{O}" stroke-width="{sw}"/>'
    for x,y,ww,hh in gaps:o+=f'<rect x="{x}" y="{y}" width="{ww}" height="{hh}" fill="#f4ecda"/>'
    for x,y in((57,57),(943,57),(57,1343),(943,1343)):o+=star(x,y,15,-90,4,.3)
    return o
SV=lambda c:f'<svg width="1000" height="1400" viewBox="0 0 1000 1400">{c}</svg>'
fh=985;fw=fh*w/h;fx=500-fw/2;fy=84
o=moldura([(30,520,60,330)])+f'<text transform="translate(55 685) rotate(-90)" text-anchor="middle" dy=".32em" font-family="CG" font-size="38" letter-spacing="2" fill="{O}">@chagas_criativo</text>'
for j in range(6):   # doze estrelas
    t=math.radians(-62+j*25)
    for sg in(-1,1):o+=star(500+sg*330*math.cos(t),500+335*math.sin(t),19 if j%2 else 14)
rd=random.Random(12)
for _ in range(400):
    x,y=rd.uniform(105,895),rd.uniform(110,1030);dx=abs(x-500);e=math.hypot((x-500)/330,(y-500)/335)
    if dx>60+max(0,(y-150))*.3+35 and abs(e-1)>.13 and rd.random()<.34:o+=f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rd.choice((1.8,2.4,3.4)):.1f}" fill="{O}"/>'
tx=T('Ó incomparável Senhora',500,1124,41)+T('da Conceição Aparecida,',500,1170,41)+T('Mãe de Deus, Rainha dos Anjos,',500,1216,41)+T('rogai por nós. Amém.',500,1262,41)+star(500,1300,9)
ex=20/h*fh
open('ct1.html','w').write(H+SV(o+tx)+f'<img src="ct_m.png" style="left:{fx-ex}px;top:{fy-ex}px;width:{fw+2*ex}px"><img src="ct_f.png" style="left:{fx}px;top:{fy}px;width:{fw}px">')
# verso
ls=['Ó incomparável Senhora da Conceição Aparecida,','Mãe de Deus, Rainha dos Anjos,','Advogada dos pecadores, Refúgio','e Consolação dos aflitos e atribulados,','ó Virgem Santíssima, cheia de poder','e de bondade, lançai sobre nós','um olhar favorável, para que sejamos','socorridos por vós em todas','as necessidades em que nos acharmos.']
v=moldura([])+T('Nossa Senhora',500,470,64)+T('Aparecida',500,556,96)+T('Rainha e Padroeira do Brasil',500,608,36)
v+=f'<path d="M250 652H465M535 652H750" stroke="{O}" stroke-width="3"/>'+star(500,652,16)
for k,t in enumerate(ls):v+=T(t,500,722+k*50,36,ls=.5)
v+=T('Amém.',500,1184,42)+T('12 de outubro',500,1258,32)+f'<text x="500" y="1306" text-anchor="middle" font-family="CG" font-size="34" letter-spacing="1.5" fill="{O}">@chagas_criativo  ·  @chagas_catolico</text>'
# medalhao do verso: coroa e rosto da propria gravura
R=150;zf=fh*1.05;zw=zf*w/h
v+=f'<circle cx="500" cy="248" r="{R}" fill="none" stroke="{O}" stroke-width="7"/><circle cx="500" cy="248" r="{R-13}" fill="none" stroke="{O}" stroke-width="2.5"/>'
for j in range(12):v+=star(500+R*math.cos(j*math.pi/6)*1.0,248+R*math.sin(j*math.pi/6),0.1)
open('ct2.html','w').write(H+SV(v)+f'<div style="position:absolute;left:{500-R+16}px;top:{248-R+16}px;width:{2*R-32}px;height:{2*R-32}px;border-radius:50%;overflow:hidden"><img src="ct_f.png" style="left:{R-16-zw/2}px;top:24px;width:{zw}px;clip-path:inset(0 0 {100-19.6}% 0)"></div>')
subprocess.run(['node','rs.js','ct1,1000,1400,3','ct2,1000,1400,3'],check=True)
A,B=cv2.imread('ct1.png'),cv2.imread('ct2.png')
# textura de papel
for n,x in((1,A),(2,B)):
    r=np.random.default_rng(n);q=cv2.GaussianBlur(r.normal(0,1,x.shape[:2]).astype(np.float32),(0,0),1.6);q=q/q.std()*2.2
    p=cv2.resize(cv2.GaussianBlur(r.normal(0,1,(140,100)).astype(np.float32),(0,0),5),(3000,4200),interpolation=2);p=p/p.std()*1.8
    cv2.imwrite(f'ct{n}t.jpg',np.clip(x+(q+p)[...,None],0,255).astype(np.uint8),[1,95])
cv2.imwrite('z.png',np.hstack([cv2.resize(A,(800,1120),interpolation=3),A[600:1720,1000:2000],cv2.resize(B,(800,1120),interpolation=3)]))
