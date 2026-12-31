import cv2,numpy as np,subprocess
from bord import bordar
a=cv2.imread('jc1.png',-1);f=a[...,:3].astype(np.float32)/255
f=np.clip(f**.84*1.05,0,1);l=f.max(2,keepdims=True);f=f*(1-.0)
a[...,:3]=(f*255).astype(np.uint8);cv2.imwrite('jc2.png',a)
S=1.8;subprocess.run(['python3','nit2.py','jc2.png','jc3.png',str(S),'0','0','2160','2700'],check=True)
u=1.8*S;bordar('jc3.png','jc4.png',[(x*u,y*u) for x,y in[(648,1000),(742,958),(842,948)]],int(41*u))
b=cv2.imread('jc3.png',-1);a=cv2.imread('jc4.png',-1);p=a[...,:3].astype(np.float32)
d=np.clip((np.abs(p-b[...,:3]).sum(2)-20)/50,0,1)[...,None];l=p.max(2,keepdims=True)/255
a[...,:3]=(p*(1-d)+l*np.array([140,190,232.])*d).clip(0,255);cv2.imwrite('jn.png',a);print(a.shape)
