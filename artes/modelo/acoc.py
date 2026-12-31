import cv2,numpy as np
a=cv2.imread('aco0.png')[...,:3].astype(np.float32);H,W=a.shape[:2];bg=np.median(a[:60].reshape(-1,3),0);print(a.shape,bg)
d=np.sqrt(((a-bg)**2).sum(2));m=(d<60).astype(np.uint8)
n,l,st,_=cv2.connectedComponentsWithStats(m,connectivity=4)
for i in range(1,n):
    if st[i,4]>150:print(st[i])
out=np.isin(l,[i for i in range(1,n) if st[i,4]>150]);fg=~out
n,l,st,_=cv2.connectedComponentsWithStats(fg.astype(np.uint8));fg=np.isin(l,[i for i in range(1,n) if st[i,4]>3000])
al=np.clip((d-45)/110,0,1);near=cv2.dilate(out.astype(np.uint8),np.ones((5,5)))>0
al=np.where(near,al,1.)*fg
# tira o rosa da borda: cor vem do interior
core=(cv2.erode(fg.astype(np.uint8),np.ones((7,7)))>0)&(al>.99)
_,lab=cv2.distanceTransformWithLabels((~core).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
ys,xs=np.where(core);lut=np.zeros((lab.max()+1,3),np.float32);lut[lab[ys,xs]]=a[ys,xs]
o=np.where(core[...,None],a,lut[lab]);
cv2.imwrite('aco_cut.png',np.dstack([o,al*255]).clip(0,255).astype(np.uint8))
A=al[...,None];z=o*A+np.array([222,235,240])*(1-A)
c=lambda y,x,s=700:cv2.resize(z[y:y+s,x:x+s],(700,700))
cv2.imwrite('z.png',np.hstack([cv2.resize(z,(1120,1400),interpolation=3),np.vstack([c(20,420),c(1950,480)]),np.vstack([c(330,1050),c(1000,1050)])]).astype(np.uint8))
