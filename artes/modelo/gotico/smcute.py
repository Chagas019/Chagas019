import cv2,numpy as np
a=cv2.imread('smraw.png')[...,:3].astype(np.float32);bg=np.median(a[60:360,60:500].reshape(-1,3),0);print(bg)
q=lambda x:x[...,1]-(x[...,0]+x[...,2])/2
v=np.clip(q(a)/q(bg[None])[0],0,1);al=1-v
n,l,s,_=cv2.connectedComponentsWithStats((v>.6).astype(np.uint8));keep=np.isin(l,[i for i in range(1,n) if s[i,4]>150]);z=cv2.dilate(keep.astype(np.uint8),np.ones((9,9)))>0
print([tuple(s[i]) for i in range(1,n) if s[i,4]>150][:12])
al=np.where(z,al,1);c=np.where(z[...,None],(a-bg*(1-al[...,None]))/np.maximum(al,.15)[...,None],a).clip(0,255);al=np.clip((al-.08)/.88,0,1)
c[...,1]=np.minimum(c[...,1],np.maximum(c[...,2],c[...,0])+1)
n,l,s,_=cv2.connectedComponentsWithStats((al>.4).astype(np.uint8));ok=np.isin(l,[i for i in range(1,n) if s[i,4]>3000]);al=np.where(cv2.dilate(ok.astype(np.uint8),np.ones((5,5)))>0,al,0)
B=[0,0,3072,3840]
o=np.dstack([c,al*255]).astype(np.uint8)[max(B[1],0):B[3],max(B[0],0):B[2]];cv2.imwrite('sm.png',o);print(o.shape)
A=o[...,3:]/255.;p=(o[...,:3]*A+np.array([215,226,232])*(1-A)).astype(np.uint8);k=1500/max(p.shape);cv2.imwrite('z.png',cv2.resize(p,None,fx=k,fy=k,interpolation=3))
