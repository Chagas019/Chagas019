# ostensorio 2027 no bege, com a frase numa faixa em volta da haste + slide da oracao
import cv2,re,math,subprocess,numpy as np
from giro import grao
a=cv2.imread('/root/.claude/uploads/280b453a-49d4-5e53-824c-14c18f8030d0/a81f444e-image.jpg');c=a[600,60];BG='#%02x%02x%02x'%tuple(int(v) for v in c[::-1]);print(BG)
h=open('os4.html').read();risc=h[h.index('fill="#aa3336"/>')+16:h.index('<path id="p"')].replace('#f3a9a4','#c9a86a').replace('#ffd9d2','#b98f45')
cont=h[h.index('<path d="M100 1233.5'):h.index('<text id="t"')];ass=h[h.index('<text transform="translate(690'):h.index('<image href="lgw.svg"')]
logo='<image href="lgw.svg" x="485" y="1240" width="110" height="66" opacity=".95"/></svg>'
CSS='<!DOCTYPE html><meta charset="utf-8"><style>@font-face{font-family:CG;src:url(cg.ttf)}@font-face{font-family:CZ;src:url(ft4/cinzel/package/files/cinzel-latin-700-normal.woff2)}@font-face{font-family:GA;src:url(ft2/eb-garamond/package/files/eb-garamond-latin-500-normal.woff2)}*{margin:0}svg{display:block}</style>'
AB=f'<svg width="1080" height="1350" viewBox="0 0 1080 1350" xmlns="http://www.w3.org/2000/svg"><rect width="1080" height="1350" fill="{BG}"/>'
# limpa restos do vermelho na borda do desenho
d=cv2.imread('ost4_f.png',-1).astype(np.float32);al=np.clip((d[...,3]/255-.16)/.8,0,1);Rr,Gg,Bb=d[...,2],d[...,1],d[...,0]
m=(Rr<190)&(Gg<Rr*.42)&(Bb<Rr*.6);m[:int(630*3072/1080),int(1000*3072/1080):]=0;m[:,int(985*3072/1080):]=0
d[m]*=np.array([.25,.25,.1,1],np.float32);d[...,3]=al*255;cv2.imwrite('ost5_f.png',d.clip(0,255).astype(np.uint8))
K='stroke="#0b0708" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"'
def banda(f,x0,x1,H,cor,sombras=(),ex=K):
    X=np.linspace(x0,x1,90);P=[(x,f(x)-H/2) for x in X]+[(x,f(x)+H/2) for x in X[::-1]]
    pt=lambda P:'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in P)+'Z';o=f'<path d="{pt(P)}" fill="{cor}"/>'
    for u,v,co,op in sombras:
        X=np.linspace(u,v,30);o+=f'<path d="{pt([(x,f(x)-H/2) for x in X]+[(max(x-9,x0),f(x)+H/2) for x in X[::-1]])}" fill="{co}" opacity="{op}"/>'
    X=np.linspace(x0,x1,60);o+=f'<path d="M'+'L'.join(f'{x:.1f} {f(x)-H/2+7:.1f}' for x in X)+'" fill="none" stroke="#e0686a" stroke-width="3.5" opacity=".9"/>'
    return o+f'<path d="{pt(P)}" fill="none" {ex}/>'
def cauda(x,y,H,d,cor='#8b2327'):   # ponta em V, atras da faixa
    e=x+d*92;return f'<path d="M{x} {y-H/2+14}Q{x+d*46} {y-H/2+4} {e} {y-H/2+26}L{e-d*30} {y+20}L{e+d*4} {y+H/2+26}Q{x+d*46} {y+H/2+8} {x} {y+H/2+16}Z" fill="{cor}" {K}/>'
def txt(i,f,x0,x1,t,fs,dy):
    X=np.linspace(x0,x1,50);return f'<path id="{i}" d="M'+'L'.join(f'{x:.1f} {f(x)+dy:.1f}' for x in X)+f'" fill="none"/><text class="aj" data-p="{i}" font-family="CZ" font-size="{fs}" fill="#fff6ec" text-anchor="middle"><textPath href="#{i}" startOffset="50%">{t}</textPath></text>'
H=82;xe,xd=196,884
f1=lambda x:921-20*math.sin(math.pi*2*(x-xe)/(xd-xe))-14*(x-540)/344
f2=lambda x:1048-18*math.sin(math.pi*2*(x-xe)/(xd-xe))-30*(x-540)/344
def fv(x):
    u=(x-xe)/(xd-xe);u=u*u*(3-2*u);return f2(xe)*(1-u)+f1(xd)*u
R,E='#b3363a','#8b2327'
tras=cauda(xe+26,f1(xe)+4,H,-1)+cauda(xd-26,f2(xd)+4,H,1)+banda(fv,xe,xd,H,E,[(xe,xe+70,'#4d0f13',.55),(xd-70,xd,'#4d0f13',.55)]).replace('#e0686a','#a83a3d')
S=[(xe,xe+26,'#6f171b',.6),(xd-26,xd,'#6f171b',.6),(xe+92,xe+118,'#d65a5c',.45),(xe+126,xe+134,'#d65a5c',.45),(xd-140,xd-116,'#d65a5c',.45)]
frente=banda(f2,xe,xd,H,R,S)+banda(f1,xe,xd,H,R,S)
frente+=txt('p1',f1,xe+34,xd-34,'2027 TOTALMENTE',56,20)+txt('p2',f2,xe+30,xd-30,'DA TUA VONTADE, JESUS',45,16)
JS="<script>document.fonts.load('700 50px CZ').then(()=>document.querySelectorAll('.aj').forEach(t=>{const L=document.getElementById(t.dataset.p).getTotalLength(),n=t.textContent.length,w=t.getComputedTextLength();t.setAttribute('letter-spacing',Math.min((L-w-8)/n,7).toFixed(2))}))</script>"
A=CSS+AB+risc+tras+'<image href="ost5_f.png" width="1080" height="1350"/>'+cont+frente+ass+logo+JS
# oracao
L=['Senhor Jesus, diante de Ti','coloco o ano que começa.',None,'Recebe os meus planos, os meus medos','e cada um dos meus dias.',None,'Que em 2027 eu não busque a minha vontade,','mas a Tua.',None,'Guarda a minha família, cura o que está ferido','e ensina-me a confiar quando eu não entender.',None,'Que cada passo me leve para mais perto de Ti.','Jesus, este ano é Teu.']
y=372;T=''
for l in L:
    if l is None:y+=26;continue
    T+=f'<text x="540" y="{y}" text-anchor="middle" font-family="GA" font-size="45" fill="#2b1512">{l}</text>';y+=57
T+=f'<text x="540" y="{y+44}" text-anchor="middle" font-family="CZ" font-size="58" letter-spacing="4" fill="#a5282d">AMÉM!</text>'
g=lambda x:196-12*math.sin(math.pi*2*(x-150)/780)
tit=cauda(176,g(150)+8,96,-1)+cauda(904,g(930)+8,96,1)+banda(g,150,930,96,R,[(150,176,'#6f171b',.6),(904,930,'#6f171b',.6)])+txt('p3',g,190,890,'ORAÇÃO PARA 2027',62,22)
alt='<svg x="0" y="0" width="1080" height="1350" viewBox="0 0 1080 1350"><path d="M-5 1254L1085 1064V1360H-5Z" fill="#122646"/><path d="M-5 1254L1085 1064V1094L-5 1300Z" fill="#1c447d"/><path d="M-5 1254L1085 1064" stroke="#0b0708" stroke-width="5"/></svg>'
B=CSS+AB+risc.replace('opacity=".62"','opacity="0"').replace('opacity="0.62"','opacity="0"')+f'<ellipse cx="540" cy="700" rx="560" ry="470" fill="{BG}" opacity=".82"/><g transform="translate(0 78)">'+alt+'</g>'+tit+T+'<image href="lgw.svg" x="485" y="1268" width="110" height="66"/></svg>'+JS
N=(('of3',A,'jesus-2027-faixa-1-ostensorio-4k'),('of4',B,'jesus-2027-faixa-2-oracao-4k'));v=[]
for n,x,_ in N:open(n+'.html','w').write(x)
for p in[subprocess.Popen(['node','g4k.js',n,n+'.png']) for n,_,_ in N]:assert p.wait()==0
for n,_,o in N:
    z=grao(cv2.imread(n+'.png'));cv2.imwrite(f'../{o}.jpg',z,[1,95]);v.append(cv2.resize(z,(1080,1350),interpolation=3))
    if n=='of3':cv2.imwrite('z2.png',np.hstack([z[700:1900,1000:2100],z[2350:3550,400:1900]]))
cv2.imwrite('z.png',np.hstack(v))
