import cv2,numpy as np
a=cv2.imread('fgn.png');print(a.shape);a=cv2.resize(a,None,fx=1.6,fy=1.6,interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
bg=np.median(a[:200,:400].reshape(-1,3),0);print(bg)
B,G,R=a[...,0],a[...,1],a[...,2];ex=np.minimum(R,B)-G;e0=min(bg[0],bg[2])-bg[1]
t=np.clip((ex/e0-.06)/.80,0,1);al=1-t
c=(a-bg*t[...,None])/np.maximum(al,.08)[...,None]
near=cv2.dilate((t>.02).astype(np.uint8),np.ones((9,9)))>0
sp=np.clip(np.minimum(c[...,2],c[...,0])-c[...,1],0,None)*near;c[...,2]-=sp;c[...,0]-=sp
al=np.clip((al-.25)/.65,0,1)
n,l,s,_=cv2.connectedComponentsWithStats((al>.3).astype(np.uint8));k=1+np.argmax(s[1:,4]);al*=cv2.dilate((l==k).astype(np.uint8),np.ones((5,5)))
cv2.imwrite('fgn_cut.png',np.dstack([c.clip(0,255),al*255]).astype(np.uint8));ys,xs=np.where(al>.5);print(xs.min()/3.2,xs.max()/3.2,ys.min()/3.2,ys.max()/3.2)
# nitidez do traco e limpeza do rosa
s=cv2.imread('fgn_cut.png',-1);a=s[...,3];q=s[...,:3]
q=cv2.resize(q,None,fx=1.5,fy=1.5,interpolation=cv2.INTER_CUBIC);a=cv2.resize(a,None,fx=1.5,fy=1.5,interpolation=cv2.INTER_CUBIC)
for _ in range(2):q=cv2.bilateralFilter(q,9,22,7)
f=q.astype(np.float32);f=f+1.5*(f-cv2.GaussianBlur(f,(0,0),7));f=f.clip(0,255)
m=np.clip(np.minimum(f[...,0],f[...,2])-f[...,1],0,None);f[...,0]-=m;f[...,2]-=m
al=a.astype(np.float32);al=np.clip((cv2.GaussianBlur(al,(0,0),2.2)-128)*3+128,0,255)
cv2.imwrite('fgn_cut.png',np.dstack([f,al]).clip(0,255).astype(np.uint8))
