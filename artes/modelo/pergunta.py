# "Qual santo voces querem ver amanha?" no traco oficial: post 4:5 e Stories (com espaco para a caixinha)
import subprocess,cv2,numpy as np
from giro import grao
BG='#f3eedb';E='#2b1512';V='#a5282d'
a=cv2.imread('misterio.png');d=np.abs(a.astype(int)-np.array([207,234,245])).max(2)
n,l,s,_=cv2.connectedComponentsWithStats((d<11).astype(np.uint8),connectivity=4)
m=np.isin(l,[i for i in range(1,n) if s[i,4]>50000]).astype(np.uint8)
print([tuple(s[i]) for i in range(1,n) if s[i,4]>50000])
m=cv2.dilate(m,np.ones((11,11),np.uint8));al=255-cv2.GaussianBlur(m*255,(0,0),1.3)
al[m==0]=np.maximum(al[m==0],0);cv2.imwrite('misterio_f.png',np.dstack([a,al]))
h=open('os4.html').read();sv=h[h.index('<rect width'):h.index('<path id="p"')].replace('#aa3336',BG).replace('#f3a9a4','#c9a86a')
wp=open('ostwp.py').read();ns={};exec(wp[:wp.index("os.makedirs")].replace('#f3a9a4','#c9a86a'),ns);R=ns['R']
ris=sv[sv.index('/>')+2:]
FF=lambda f,p:f'@font-face{{font-family:{f};src:url({p})}}'
CS='<!DOCTYPE html><meta charset="utf-8"><style>'+FF('CG','cg.ttf')+FF('CZ','ft4/cinzel/package/files/cinzel-latin-500-normal.woff2')+FF('CB','ft4/cinzel/package/files/cinzel-latin-700-normal.woff2')+'*{margin:0}svg{display:block}</style>'
T=lambda t,y,f,c=E,ls=2,ff='CZ':f'<text x="540" y="{y}" text-anchor="middle" font-family="{ff}" font-size="{f}" letter-spacing="{ls}" fill="{c}">{t}</text>'
def fig(x,y,w):
    k=w/1080;return f'<g transform="translate({x} {y}) scale({k})"><image href="misterio_f.png" width="1080" height="1350"/><text x="540" y="268" text-anchor="middle" font-family="CB" font-size="112" fill="#f0b243" stroke="#050507" stroke-width="7" paint-order="stroke">?</text></g>'
def alt(y,H):return f'<path d="M-5 {y}L1085 {y-150}V{H+10}H-5Z" fill="#122646"/><path d="M-5 {y}L1085 {y-150}V{y-118}L-5 {y+46}Z" fill="#1c447d"/><path d="M-5 {y}L1085 {y-150}" stroke="#050507" stroke-width="5"/>'
def tela(W,H,cy,fd,corpo):
    return CS+f'<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg"><rect width="{W}" height="{H}" fill="{BG}"/><g transform="translate(0 {cy-520})">{R}{ris}</g><defs><radialGradient id="f"><stop offset=".72" stop-color="{BG}"/><stop offset="1" stop-color="{BG}" stop-opacity="0"/></radialGradient></defs><ellipse cx="540" cy="{fd}" rx="640" ry="230" fill="url(#f)"/>'+corpo+'</svg>'
pil=lambda y,t:f'<rect x="215" y="{y}" width="650" height="88" rx="44" fill="#b3363a" stroke="#050507" stroke-width="5"/>'+T(t,y+58,37,'#fff6ec',1)
lg=lambda y,w:f'<image href="lgw.svg" x="{540-w/2}" y="{y}" width="{w}" height="{w*.6}"/>'
sg=lambda x,y,f:f'<text x="{x}" y="{y}" font-family="CG" font-size="{f}" fill="#fff6ec" transform="rotate(-8 {x} {y})">chagas_criativo</text>'
post=tela(1080,1350,700,190,T('QUAL SANTO',148,104,E,3)+T('VOCÊS QUEREM VER',222,50,V,4)+T('AMANHÃ?',318,92,E,4)+alt(1190,1350)+fig(170,322,740)+sg(812,1118,26)+pil(1166,'ESCREVA NOS COMENTÁRIOS')+lg(1272,92))
st=tela(1080,1920,830,330,T('QUAL SANTO',302,112,E,3)+T('VOCÊS QUEREM VER',384,54,V,4)+T('AMANHÃ?',488,100,E,4)+alt(1345,1920)+fig(140,495,800)+sg(842,1266,28)+lg(1735,120))
open('pg_p.html','w').write(post);open('pg_s.html','w').write(st)
subprocess.run(['node','rs.js','pg_p,1080,1350,2.8444445','pg_s,1080,1920,2.6666667'],check=True)
v=[]
for k,(w,hh),o in(('pg_p',(3072,3840),'qual-santo-amanha-post-4k'),('pg_s',(2880,5120),'qual-santo-amanha-stories')):
    z=cv2.imread(k+'.png');z=cv2.resize(z,(w,hh),interpolation=3) if z.shape[:2]!=(hh,w) else z
    z=grao(z);cv2.imwrite(f'../{o}.jpg',z,[1,95]);print(z.shape);v.append(cv2.resize(z,(int(1500*w/hh),1500),interpolation=3))
cv2.imwrite('z.png',np.hstack(v))

p=cv2.imread('../qual-santo-amanha-stories.jpg');q=cv2.imread('../qual-santo-amanha-post-4k.jpg');cv2.imwrite('z2.png',np.hstack([cv2.resize(p[2900:4000,800:2100],(1300,1100)),cv2.resize(q[2500:3400,900:2150],(1300,936))[:936] if 0 else cv2.copyMakeBorder(cv2.resize(q[2500:3400,900:2150],(1300,936)),0,164,0,0,0)]))
