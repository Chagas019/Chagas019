import cv2,numpy as np
a=cv2.imread('jn.png',-1);h=cv2.cvtColor(a[...,:3].astype(np.float32)/255,cv2.COLOR_BGR2HSV)
H,S,V=h[...,0],h[...,1],h[...,2];red=((H<16)|(H>345))&(S>.38)
r=cv2.GaussianBlur(red.astype(np.float32),(0,0),3)
h[...,1]=np.clip(S*(1.18+.22*r),0,.86);h[...,2]=np.clip(V**(1-.0)*(1.12+.42*r),0,1)
a[...,:3]=(cv2.cvtColor(h,cv2.COLOR_HSV2BGR)*255).clip(0,255);cv2.imwrite('jv.png',a)
