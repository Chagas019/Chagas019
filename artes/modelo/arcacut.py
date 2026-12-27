import cv2,numpy as np
a=cv2.imread('arca0.png')[...,:3];print(a.shape);f=a.astype(np.float32);bg=np.median(f[:60].reshape(-1,3),0);d=np.abs(f-bg).max(2)
n,l,s,_=cv2.connectedComponentsWithStats((d<26).astype(np.uint8),connectivity=4);out=l==l[5,5]
k=cv2.connectedComponentsWithStats((~out).astype(np.uint8));m=np.where(k[2][:,4]>60,1,0);m[0]=0;fg=m[k[1]].astype(np.uint8)
near=cv2.dilate(out.astype(np.uint8),np.ones((7,7),np.uint8))>0      # borda: preto sobre creme -> alfa pela luz
lum=f.mean(2)/bg.mean();al=np.where(near&(fg>0),np.clip((1-lum)/.8,0,1),fg.astype(np.float32));al[out]=0
c=np.where((near)[...,None],f*0+np.array([12,10,8]),f)
ys,xs=np.nonzero(al>.3);y0,y1,x0,x1=ys.min()-4,ys.max()+5,xs.min()-4,xs.max()+5;print(x0,x1,y0,y1)
A=al[y0:y1,x0:x1,None];u=cv2.resize(np.dstack([c[y0:y1,x0:x1]*A,A*255]),None,fx=1.6,fy=1.6,interpolation=cv2.INTER_LANCZOS4)
u=(u+.7*(u-cv2.GaussianBlur(u,(0,0),2))).clip(0,255);A=u[...,3:]/255
o=np.dstack([(u[...,:3]/np.maximum(A,.03)).clip(0,255),u[...,3]]).astype(np.uint8);q=(o[...,3]<250);q=cv2.dilate(q.astype(np.uint8),np.ones((3,3),np.uint8))>0;o[q,:3]=(12,10,8);o=np.ascontiguousarray(o);cv2.imwrite('arca.png',o);print(o.shape)
A=o[...,3:]/255.;cv2.imwrite('zz.png',cv2.resize(o[...,:3]*A+np.array([90,97,11])*(1-A),None,fx=.4,fy=.4,interpolation=3))
