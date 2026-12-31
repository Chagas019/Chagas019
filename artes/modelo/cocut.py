import cv2,numpy as np
a=cv2.imread('co.png');m0=np.zeros(a.shape[:2],np.uint8)
for x,y,r in((208.5,495,12),(177.5,520,13),(269.5,521,15),(234.5,560,29)):cv2.circle(m0,(int(x*4.5),int(y*4.5)),int(r*4.5),255,-1)
a=cv2.inpaint(a,m0,9,cv2.INPAINT_TELEA);a=cv2.resize(a,None,fx=1.6,fy=1.6,interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
bg=np.median(a[:200,:400].reshape(-1,3),0);print(bg)
B,G,R=a[...,0],a[...,1],a[...,2];ex=np.minimum(R,B)-G;e0=min(bg[0],bg[2])-bg[1]
t=np.clip((ex/e0-.06)/.80,0,1);al=1-t
c=(a-bg*t[...,None])/np.maximum(al,.08)[...,None]
near=cv2.dilate((t>.02).astype(np.uint8),np.ones((9,9)))>0
sp=np.clip(np.minimum(c[...,2],c[...,0])-c[...,1],0,None)*near;c[...,2]-=sp;c[...,0]-=sp
al=np.clip((al-.25)/.65,0,1)
n,l,s,_=cv2.connectedComponentsWithStats((al>.3).astype(np.uint8));k=1+np.argmax(s[1:,4]);al*=cv2.dilate((l==k).astype(np.uint8),np.ones((5,5)))
cv2.imwrite('co_cut.png',np.dstack([c.clip(0,255),al*255]).astype(np.uint8));ys,xs=np.where(al>.5);print(xs.min()/3.2,xs.max()/3.2,ys.min()/3.2,ys.max()/3.2)
