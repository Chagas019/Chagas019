# silhueta de Sao Francisco como santo misterioso, fundo em degrade: post 4:5 e Stories
import subprocess,cv2,numpy as np
from giro import grao
a=cv2.imread('frn.png',-1);print(a.shape);al=a[...,3]
g=cv2.GaussianBlur(cv2.cvtColor(a[...,:3],6),(0,0),1.2).astype(np.float32)/255
s=np.zeros_like(a);b=np.array([20,22,30],np.float32);t=np.array([58,72,92],np.float32)
s[...,:3]=np.clip(b+(t-b)*(g[...,None]*.06),0,255);s[...,3]=al;cv2.imwrite('sil_f.png',s)
ys,xs=np.where(al>128);H0,W0=al.shape;x0,x1,y0,y1=xs.min()/W0,xs.max()/W0,ys.min()/H0,ys.max()/H0;r=H0/W0;print(x0,x1,y0,y1)
E='#2b1512';V='#a5282d'
FF=lambda f,p:f'@font-face{{font-family:{f};src:url({p})}}'
CS='<!DOCTYPE html><meta charset="utf-8"><style>'+FF('CG','cg.ttf')+FF('CZ','ft4/cinzel/package/files/cinzel-latin-500-normal.woff2')+FF('CB','ft4/cinzel/package/files/cinzel-latin-700-normal.woff2')+'*{margin:0}svg{display:block}</style>'
T=lambda t,y,f,c=E,ls=2,ff='CZ':f'<text x="540" y="{y}" text-anchor="middle" font-family="{ff}" font-size="{f}" letter-spacing="{ls}" fill="{c}">{t}</text>'
def fig(top,h):
    w=h/((y1-y0)*r);x=540-w*(x0+x1)/2;y=top-w*r*y0;b=top+h
    q=x+w*.425
    return f'<ellipse cx="555" cy="{b-10}" rx="{w*.42}" ry="17" fill="#2a1c12" opacity=".5" filter="url(#b)"/><image href="sil_f.png" x="{x}" y="{y}" width="{w}" height="{w*r}"/><text x="{q}" y="{top+h*.45}" text-anchor="middle" font-family="CB" font-size="{h*.21}" fill="#f0b243">?</text>'
def tela(H,c):
    return CS+f'<svg width="1080" height="{H}" viewBox="0 0 1080 {H}" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3eedb"/><stop offset=".5" stop-color="#d9ccb5"/><stop offset="1" stop-color="#867360"/></linearGradient><radialGradient id="l" cx=".5" cy=".46" r=".5"><stop offset="0" stop-color="#fbf6e6" stop-opacity=".75"/><stop offset="1" stop-color="#fbf6e6" stop-opacity="0"/></radialGradient><filter id="b" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="9"/></filter></defs><rect width="1080" height="{H}" fill="url(#g)"/><rect width="1080" height="{H}" fill="url(#l)"/>'+c+'</svg>'
pil=lambda y,t:f'<rect x="215" y="{y}" width="650" height="84" rx="42" fill="#b3363a" stroke="#1c100d" stroke-width="5"/>'+T(t,y+55,37,'#fff6ec',1)
lg=lambda y,w:f'<image href="lgw.svg" x="{540-w/2}" y="{y}" width="{w}" height="{w*.6}"/>'
sg=lambda x,y,f:f'<text x="{x}" y="{y}" font-family="CG" font-size="{f}" fill="#fff6ec">chagas_criativo</text>'
post=tela(1350,T('QUAL SANTO',142,104,E,3)+T('VOCÊS QUEREM VER',214,50,V,4)+T('AMANHÃ?',308,92,E,4)+fig(345,775)+sg(800,1108,27)+pil(1150,'ESCREVA NOS COMENTÁRIOS')+lg(1258,96))
st=tela(1920,T('QUAL SANTO',302,112,E,3)+T('VOCÊS QUEREM VER',384,54,V,4)+T('AMANHÃ?',488,100,E,4)+fig(540,880)+sg(810,1406,29)+lg(1745,120))
open('si_p.html','w').write(post);open('si_s.html','w').write(st)
subprocess.run(['node','rs.js','si_p,1080,1350,2.8444445','si_s,1080,1920,2.6666667'],check=True)
v=[]
for k,w,hh,o in(('si_p',3072,3840,'santo-misterioso-francisco-post-4k'),('si_s',2880,5120,'santo-misterioso-francisco-stories')):
    z=cv2.imread(k+'.png');z=cv2.resize(z,(w,hh),interpolation=3) if z.shape[:2]!=(hh,w) else z
    z=grao(z);cv2.imwrite(f'../{o}.jpg',z,[1,95]);v.append(cv2.resize(z,(int(1500*w/hh),1500),interpolation=3))
cv2.imwrite('z.png',np.hstack(v))
