# ostensorio 2027, fundo bege, frase em TAN Pearl (exportada do Canva) letra a letra no arco
import cv2,numpy as np,subprocess,math
from giro import grao
q=3072/1080;src=255-cv2.imread('frase.png',0)
ox,oy,rx,ry,an=548,566,322,402,35;RED=np.array([0,0,165],np.float32)
N=6000;th=np.radians(np.linspace(180-an,360+an,N+1));px=ox+rx*np.cos(th);py=oy+ry*np.sin(th)
S=np.r_[0,np.cumsum(np.hypot(np.diff(px),np.diff(py)))]
gl=[];cur=0
for i in range(6):
    y0=int((8+i*215)*4);r=src[y0:y0+215*4];c=r.max(0)>60;e=np.flatnonzero(np.diff(np.r_[0,c.astype(int),0]));gs=[(a,b) for a,b in zip(e[::2],e[1::2]) if b-a>6]
    bots=[np.flatnonzero(r[:,a:b].max(1)>60).max() for a,b in gs];base=int(np.median(bots));print(i,len(gs),base)
    x0=gs[0][0];last=None
    for n,(a,b) in enumerate(gs):
        if last is not None:
            gap=a-last;cur+=250 if (i,n) in((0,3),(3,2)) else gap*(.66 if i==0 and n>3 else .95)
        gl.append((r,a,b,base,cur));cur+=b-a;last=b
    cur+=250
tot=cur-250;k=(S[-1]-4)/tot;print('letra',k*4*112,'arco',S[-1])
out=np.zeros((3840,3072),np.float32);f=k*q
for r,a,b,base,x in gl:
    g=cv2.copyMakeBorder(r[:,max(a-3,0):b+3],8,8,8,8,cv2.BORDER_CONSTANT);g=cv2.dilate(g,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(4,4)))
    g=cv2.GaussianBlur(g,(0,0),max(.35/f,.3)).astype(np.float32)
    s=2+(x+(b-a)/2)*k;X=np.interp(s,S,px);Y=np.interp(s,S,py);j=min(np.searchsorted(S,s),N-1);t=math.atan2(py[j+1]-py[j-1],px[j+1]-px[j-1])
    c,d=math.cos(t)*f,math.sin(t)*f;u,v=g.shape[1]/2,base+8
    out=np.maximum(out,cv2.warpAffine(g,np.float32([[c,-d,X*q-c*u+d*v],[d,c,Y*q-d*u-c*v]]),(3072,3840),flags=cv2.INTER_LINEAR))
A=(out/255)[...,None];z=cv2.imread('ost2_b.png').astype(np.float32);cv2.imwrite('ost3_v.png',(z*(1-A)+RED*A).clip(0,255).astype(np.uint8))
svg='''<svg width="1080" height="1350" viewBox="0 0 1080 1350" xmlns="http://www.w3.org/2000/svg"><image href="ost3_v.png" width="1080" height="1350"/>
<text transform="translate(690 1190) rotate(-9)" font-family="CG" font-size="27" fill="#aab6dc">chagas_criativo</text><image href="lgw.svg" x="485" y="1240" width="110" height="66" opacity=".95"/></svg>'''
open('os3.html','w').write('<!DOCTYPE html><meta charset="utf-8"><style>@font-face{font-family:CG;src:url(cg.ttf)}*{margin:0}svg{display:block}</style>'+svg)
subprocess.run(['node','g4k.js','os3','os3.png'],check=True);z=grao(cv2.imread('os3.png'));cv2.imwrite('../jesus-2027-ostensorio-bege-v2-4k.jpg',z,[1,95]);print(z.shape)
cv2.imwrite('z.png',cv2.resize(z,(1080,1350),interpolation=3));cv2.imwrite('z2.png',np.hstack([z[1100:2300,850:1950],z[1500:2700,250:1350]]))
