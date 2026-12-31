# troca a parede vermelha da cena por bege, inclusive entre os raios
import cv2,numpy as np
a=cv2.imread('ost2_v.png').astype(np.float32);H,W=a.shape[:2];q=W/1080
BG=np.array([215,237,249],np.float32);wall=np.array([20,18,121],np.float32)
Y,X=np.mgrid[0:H,0:W].astype(np.float32)/q
R=a[...,2];g=a[...,1]/np.maximum(R,1)
t=np.clip((R/wall[2]-.14)/.6,0,1);t=t*t*(3-2*t);w=np.clip((.40-g)/.14,0,1);w=np.where((R<34)&(a[...,0]<30),1,w)
core=((t>.72)&(g<.3)&(a[...,0]<60)&(R<150)).astype(np.uint8)
n,l,s,c=cv2.connectedComponentsWithStats(core,connectivity=4)
plaque=((X-305)/200)**2+((Y-1040)/218)**2<1
big=l[int(300*q),int(300*q)];ok=np.zeros(n,bool)
for i in range(1,n):
    cx,cy=int(c[i,0]),int(c[i,1])
    if s[i,4]>60 and (not plaque[cy,cx]) and not (cx/q<470 and cy/q>840):ok[i]=True
ok[big]=True
out=ok[l].astype(np.uint8);print(n,ok.sum(),out.mean())
near=cv2.dilate(out,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(27,27)))>0
pl2=((X-305)/212)**2+((Y-1040)/230)**2<1
fl=(X>1030)&(Y>640)&(Y<729);w=np.where(fl,np.clip((.66-g)/.16,0,1),w);t=np.where(fl,1,t)
m=(near|~pl2)[...,None]*w[...,None]*(Y<1251-.158*X)[...,None]
r=a*(1-m)+m*t[...,None]*BG
cv2.imwrite('ost2_b.png',r.clip(0,255).astype(np.uint8));cv2.imwrite('z.png',cv2.resize(r,(1080,1350),interpolation=3))
