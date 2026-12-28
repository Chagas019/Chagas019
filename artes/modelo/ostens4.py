# ostensorio 2027 em traco limpo, fundo vermelho com riscos a mao e frase em Cinzel no arco
import cv2,numpy as np,subprocess,math,random
from giro import grao
q=3072/1080;a=cv2.imread('ost4.png').astype(np.float32);print(a.shape)
wall=np.median(a[60:700,60:700].reshape(-1,3),0);print('parede',wall)
D=int(98*q);a=np.vstack([np.tile(wall,(D,3072,1)).astype(np.float32),a[:3840-D]])
b=cv2.GaussianBlur(a,(0,0),2.2);a=np.clip(a+(a-b)*.5,0,255)
Y,X=np.mgrid[0:3840,0:3072].astype(np.float32);X/=q;Y/=q
t=np.clip((a@wall)/(wall@wall),0,1);res=np.linalg.norm(a-t[...,None]*wall,axis=2)
near=((np.linalg.norm(a-wall,axis=2)<26)).astype(np.uint8)
n,lb,st,ce=cv2.connectedComponentsWithStats(near,connectivity=4)
pl=((X-308)/184)**2+((Y-926)/196)**2<1
keep=np.zeros(n,bool)
for i in range(1,n):
    if st[i,4]>25 and not pl[int(ce[i][1]),int(ce[i][0])]: keep[i]=1
keep[np.unique(lb[:300])]=1;keep[0]=0
m=keep[lb].astype(np.uint8);m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17))).astype(np.float32)
w=np.where(res<14,1,np.clip(1-(res-14)/40,0,1))*t*m
# desenho sem a parede, com alfa
al=1-w;fg=np.clip((a-w[...,None]*wall)/np.maximum(al,.02)[...,None],0,255)
# tira a placa com o cordeiro (fica so a vela)
base=np.interp(Y,[940,949,1000,1048,1090,1115,1125,1137,1153,1167,1172],[519,520,518,514,509,502,496,482,466,453,449])
topo=np.interp(X,[0,140,449,460],[1249,1225,1169,1167])
fora=(((X-308)/199)**2+((Y-1023)/207)**2<1)|((X<base)&(Y>1010)&(X>110))
al[fora&(X<base)&(Y<topo)]=0
cv2.imwrite('ost4_f.png',np.dstack([fg,al*255]).astype(np.uint8),[1,3])
random.seed(27);cx,cy=548,560
def risco(an,r0,r1,w,cor,op):
    # pincelada afinada nas pontas
    c,s=math.cos(an),math.sin(an);k=1.12
    P=lambda r,d:f'{cx+r*c-d*s:.1f} {cy+r*s*k+d*c:.1f}'
    m=r0+(r1-r0)*random.uniform(.4,.65);j=random.uniform(-.8,.8)
    return f'<path d="M{P(r0,0)}Q{P(m,w+j)} {P(r1,w*.35)}Q{P(r1+w,0)} {P(r1,-w*.35)}Q{P(m,-w+j)} {P(r0,0)}Z" fill="{cor}" opacity="{op}"/>'
S=''
for anel,(r0,r1,n,wd,op) in enumerate([(455,610,64,4.2,.13),(640,830,76,5,.12),(860,1060,84,5.5,.11)]):
    for i in range(n):
        an=2*math.pi*(i+(anel%2)*.5)/n+random.uniform(-.012,.012);f=random.uniform(-28,28)
        S+=risco(an,r0+f,r1+f+random.uniform(-40,25),wd*random.uniform(.8,1.25),'#f3a9a4',op)
for i in range(48):
    an=2*math.pi*i/48-math.pi/2;L=[118,52,84,40][i%4]
    S+=risco(an,392,392+L,1.25,'#ffd9d2',.62)
rx,ry,an=318,398,38;e=math.radians(an)
P=f'M{cx-rx*math.cos(e):.1f} {cy+6+ry*math.sin(e):.1f}A{rx} {ry} 0 1 1 {cx+rx*math.cos(e):.1f} {cy+6+ry*math.sin(e):.1f}'
svg=f'''<svg width="1080" height="1350" viewBox="0 0 1080 1350" xmlns="http://www.w3.org/2000/svg"><rect width="1080" height="1350" fill="#aa3336"/>{S}
<path id="p" d="{P}" fill="none"/><image href="ost4_f.png" width="1080" height="1350"/>
<path d="M100 1233.5L140 1226.500L449 1170.500" fill="none" stroke="#050507" stroke-width="4"/>
<path d="M519.500 951C519 985 517 1025 511 1078C508 1098 503 1115 496.500 1124C484 1133.500 465 1151 450.500 1170" fill="none" stroke="#050507" stroke-width="3.8" stroke-linejoin="round"/>
<text id="t" font-family="CZ" font-size="45" fill="#fff6ec" text-anchor="middle" word-spacing="2"><textPath href="#p" startOffset="50%">QUE 2027 SEJA INTEIRAMENTE DA TUA VONTADE, JESUS</textPath></text>
<text transform="translate(690 1190) rotate(-9)" font-family="CG" font-size="27" fill="#c3d0ee">chagas_criativo</text><image href="lgw.svg" x="485" y="1240" width="110" height="66" opacity=".95"/></svg>
<script>document.fonts.load('45px CZ').then(()=>{{const t=document.getElementById('t'),L=document.getElementById('p').getTotalLength();t.setAttribute('letter-spacing',0);const w=t.getComputedTextLength();t.setAttribute('letter-spacing',((L-w)/49).toFixed(2));document.title=L+' '+w}})</script>'''
open('os4.html','w').write('<!DOCTYPE html><meta charset="utf-8"><style>@font-face{font-family:CG;src:url(cg.ttf)}@font-face{font-family:CZ;src:url(ft4/cinzel/package/files/cinzel-latin-500-normal.woff2)}*{margin:0}svg{display:block}</style>'+svg)
subprocess.run(['node','g4k.js','os4','os4.png'],check=True);z=grao(cv2.imread('os4.png'));cv2.imwrite('../jesus-2027-ostensorio-vermelho-4k.jpg',z,[1,95])
cv2.imwrite('z.png',cv2.resize(z,(1080,1350),interpolation=3));cv2.imwrite('z2.png',np.hstack([z[2100:3000,1000:1700],z[2700:3600,400:1950]]))
