import cv2,numpy as np,subprocess
from bord import bordar
b=cv2.imread('mp0.png')[...,:3].astype(np.float32);H,W=b.shape[:2]
g=b[...,1]-np.maximum(b[...,0],b[...,2]);bg=np.median(g[:60]);print('verde',bg,b[5,5])
al=np.ascontiguousarray(np.clip(1-(g/bg-.12)/.7,0,1)).astype(np.float32)
s=(al>.5).astype(np.uint8);o=cv2.morphologyEx(s,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(17,17)));o=cv2.dilate(o,np.ones((9,9),np.uint8))

al=al.astype(np.float32)
n,l,st,_=cv2.connectedComponentsWithStats((al>.3).astype(np.uint8));al*=np.isin(l,[i for i in range(1,n) if st[i,4]>3000])
b[...,1]=np.minimum(b[...,1],np.maximum(b[...,0],b[...,2])+3)
hsv=cv2.cvtColor(b/255,cv2.COLOR_BGR2HSV);hsv[...,1]=np.clip(hsv[...,1]*1.1,0,1);hsv[...,2]=np.clip(hsv[...,2]*1.08,0,1);b=cv2.cvtColor(hsv,cv2.COLOR_HSV2BGR)*255
cv2.imwrite('mp2.png',np.dstack([b,al*255]).clip(0,255).astype(np.uint8))
S=1.8;subprocess.run(['python3','nit2.py','mp2.png','mp3.png',str(S),'0','0',str(W),str(H)],check=True)
u=1.8*S;bordar('mp3.png','mp.png',[(x*u,y*u) for x,y in[(672,925),(664,785),(646,645)]],int(43*u),col=(150,100,30))
a=cv2.imread('mp.png',-1).astype(np.float32);q=a[...,3:]/255;cv2.imwrite('mz.png',cv2.resize((a[...,:3]*q+np.array([90,95,10.])*(1-q)).astype(np.uint8),(1200,1500),interpolation=3))
