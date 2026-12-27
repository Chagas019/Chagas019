import cv2,numpy as np
b=cv2.imread('jc0.png')[...,:3];print(b.shape)
H,W=b.shape[:2];f=b.astype(np.float32);bg=np.median(f[700:1100,320:700].reshape(-1,3),0);print('fundo',bg)
# fora da placa
w=(f.min(2)>150).astype(np.uint8);n,l=cv2.connectedComponents(w);out=(l==l[5,5])
for p in((5,W-5),(H-5,5),(H-5,W-5)):out|=(l==l[p])
ins=cv2.distanceTransform((~out).astype(np.uint8),cv2.DIST_L2,5)
d=np.sqrt(((cv2.GaussianBlur(f,(0,0),1.5)-bg)**2).sum(2))
m=(d<9).astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(m,connectivity=4)
k=np.zeros(n,bool);k[1:]=s[1:,4]>100000;M=k[l]
print([tuple(x) for x in s[1:] if x[4]>900][:30])
bgm=cv2.dilate(M.astype(np.uint8),np.ones((5,5),np.uint8))
al=np.where((bgm>0)|(ins<13),0,255).astype(np.uint8)
n,l,s,_=cv2.connectedComponentsWithStats((al>0).astype(np.uint8));k=s[:,4]>4000;k[0]=False;al=np.where(k[l],255,0).astype(np.uint8)
al=cv2.GaussianBlur(al,(0,0),1.3)
cv2.imwrite('jc1.png',np.dstack([b,al]))
z=f*(al[...,None]/255.)+np.array([110,60,160.])*(1-al[...,None]/255.);cv2.imwrite('z.png',cv2.resize(z.astype(np.uint8),(1200,1500),interpolation=3))
