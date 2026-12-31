import cv2,numpy as np,subprocess,sys
from bord import bordar
b=cv2.imread('jp0.png')[...,:3].astype(np.float32);H,W=b.shape[:2]
g=b[...,1]-np.maximum(b[...,0],b[...,2]);bg=np.median(g[:60]);print('verde',bg,b.shape)
al=np.clip(1-(g/bg-.12)/.7,0,1).astype(np.float32)
n,l,st,_=cv2.connectedComponentsWithStats((al>.3).astype(np.uint8));al*=np.isin(l,[i for i in range(1,n) if st[i,4]>3000])
b[...,1]=np.minimum(b[...,1],np.maximum(b[...,0],b[...,2])+3)
cv2.imwrite('jp2.png',np.dstack([b,al*255]).clip(0,255).astype(np.uint8))
S=1.6;subprocess.run(['python3','nit2.py','jp2.png','jp3.png',str(S),'0','0',str(W),str(H)],check=True)
u=4.5*S;bordar('jp3.png','jp.png',[(x*u,y*u) for x,y in[(314,224),(346,204),(386,199)]],int(15*u),col=(243,207,149))
a=cv2.imread('jp.png',-1);print(a.shape,np.where(a[...,3]>99)[0].min(),[f(np.where(a[...,3]>99)[1]) for f in(np.min,np.max)])
a=a.astype(np.float32);q=a[...,3:]/255;cv2.imwrite('z.png',cv2.resize((a[...,:3]*q+np.array([200,225,240.])*(1-q)).astype(np.uint8),(1200,1500),interpolation=3))
