# "Somos jovens salvando jovens": desenho enviado pelo Chagas, fundo bege e letra reta atras do grupo
import cv2,numpy as np,subprocess
from arca import CS
a=cv2.imread('/root/.claude/uploads/280b453a-49d4-5e53-824c-14c18f8030d0/a794e051-image.jpg').astype(np.float32);H,W=a.shape[:2]
bg=np.median(a[20:200,20:900].reshape(-1,3),0);print(a.shape,bg);df=np.abs(a-bg).max(2)
fd=(df<26).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(fd,connectivity=4);b=set(np.r_[l[0],l[:900,0],l[:900,-1]])-{0};fora=np.isin(l,list(b))
for i in range(1,n):
    if st[i,4]>250 and i not in b:
        q=l==i;md=np.median(a[q],0);dd=np.abs(md-bg).max()
        if st[i,4]>900:print(i,st[i],md,round(float(dd),1))
        if dd<7:fora|=q
# chao e banco: manchas claras de aquarela viram transparencia (multiplicadas no fundo)
cl=((df<95)&(a.min(2)>125)).astype(np.uint8);cl[:1060]=0;cl[:1345,1365:1672]=0;cl|=fora.astype(np.uint8);n2,l2,s2,_=cv2.connectedComponentsWithStats(cl,connectivity=4);b2=set(np.unique(l2[fora]))-{0};fora=np.isin(l2,list(b2))
f=(~fora).astype(np.uint8);f=cv2.morphologyEx(f,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));n,l,st,_=cv2.connectedComponentsWithStats(f);f=(l==1+st[1:,4].argmax()).astype(np.uint8)
f=cv2.erode(f,np.ones((3,3),np.uint8));al=cv2.GaussianBlur(f.astype(np.float32),(0,0),.9)
rat=(a/bg).clip(0,1);chao=np.zeros((H,W),np.float32);chao[850:]=1;chao=cv2.GaussianBlur(chao,(0,0),14)
cv2.imwrite('jb_f.png',np.dstack([a,al*255]).astype(np.uint8));mu=255*(1-chao[...,None]*(1-rat));cv2.imwrite('jb_m.png',mu.astype(np.uint8))
Y=497
def L(t,y,f,w,g='gg'):return f'<text x="540" y="{y}" font-family="AB" font-size="{f}" text-anchor="middle" fill="url(#{g})" textLength="{w}" lengthAdjust="spacingAndGlyphs">{t}</text>'
h=CS.replace('.p{','@font-face{font-family:AB;src:url(fab/package/files/archivo-black-latin-400-normal.woff2)}.p{')+f'''<div class="p" style="background:linear-gradient(#ebe2cf,#d9cbb4 45%,#bda68d 80%,#a88f77)"><svg width="1080" height="1350"><defs><linearGradient id="gg" gradientUnits="userSpaceOnUse" x1="0" y1="90" x2="0" y2="730"><stop stop-color="#8b7059"/><stop offset="1" stop-color="#3e2d23"/></linearGradient></defs>{L('NO FINAL, SOMOS',158,64,900)}{L('JOVENS',356,226,908)}{L('SALVANDO',530,186,908)}{L('JOVENS',728,226,908)}</svg>
<img src="jb_m.png" style="left:0;top:{Y}px;width:1080px;mix-blend-mode:multiply"><img src="jb_f.png" style="left:0;top:{Y}px;width:1080px"><p style="left:0;width:1080px;top:1282px;text-align:center;font:36px CG;color:#3a2a20">chagas_catolico</p></div>'''
open('jb.html','w').write(h);subprocess.run(['node','g4k.js','jb','jb_o.png'],check=True);x=cv2.imread('jb_o.png')[...,:3];cv2.imwrite('../jovens-salvando-jovens-4k.jpg',x,[1,95]);print(x.shape);cv2.imwrite('zz.png',np.hstack([cv2.resize(x,(1080,1350),interpolation=3),cv2.resize(x[2300:3750,1000:2500],(1396,1350),interpolation=3)]))
