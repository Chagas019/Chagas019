# recorta o Papa com o Max: fundo bege solto por fora do contorno preto
import cv2,numpy as np
a=cv2.imread('pmax.png')[...,:3];print(a.shape);H,W=a.shape[:2];f=a.astype(np.float32)
f+=(f-cv2.GaussianBlur(f,(0,0),3))*.7;f=f.clip(0,255)
bg=np.median(a[:200,:400].reshape(-1,3),0).astype(np.float32);print(bg)
d=np.abs(a.astype(np.float32)-bg).max(2);s=(d<26).astype(np.uint8)
n,l,st,_=cv2.connectedComponentsWithStats(s,connectivity=4);ext=(l==l[5,5]).astype(np.uint8)
near=cv2.dilate(ext,np.ones((17,17)))>0
lum=f.mean(2)/bg.mean();al=np.where(near,np.clip((1-lum)*1.35,0,1),1);al[ext>0]=np.clip((1-lum)*1.35,0,1)[ext>0];al[(ext>0)&(d<9)]=0
# pelo e tecido claro por dentro do traco continuam opacos
ins=cv2.erode(1-cv2.dilate(ext,np.ones((3,3))),np.ones((9,9)));al=np.maximum(al,cv2.GaussianBlur(ins.astype(np.float32),(0,0),2)*(ins>0))
c=(f-bg*(1-al[...,None]))/np.maximum(al,.1)[...,None]
k,l,st,_=cv2.connectedComponentsWithStats((al>.3).astype(np.uint8));al*=cv2.dilate((l==1+st[1:,4].argmax()).astype(np.uint8),np.ones((5,5)))
cv2.imwrite('pmax_cut.png',np.dstack([c.clip(0,255),al*255]).astype(np.uint8));ys,xs=np.where(al>.5);q=W/1080;print(xs.min()/q,xs.max()/q,ys.min()/q,ys.max()/q)
m=al[...,None];v=c.clip(0,255)*m+np.array([110,70,30])*(1-m);cv2.imwrite('z.png',cv2.resize(v,(1080,1350),interpolation=3));cv2.imwrite('z2.png',v[350:1700,1250:2300])
