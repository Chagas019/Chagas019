import cv2,numpy as np
z=cv2.copyMakeBorder(cv2.imread('figt.png',-1),40,40,40,40,cv2.BORDER_CONSTANT,value=(0,0,0,0))
h=cv2.cvtColor(z[...,:3],cv2.COLOR_BGR2HSV).astype(np.float32);H,S=h[...,0],h[...,1]
az=np.clip(np.minimum(H-88,125-H)/6,0,1)*np.clip((S-70)/50,0,1)
ro=np.clip(np.maximum(H-170,3-H)/4,0,1)*np.clip((S-95)/30,0,1)*np.clip((h[...,2]-60)/40,0,1)
cr=np.clip(np.minimum(H-18,40-H)/4,0,1)*np.clip((90-S)/25,0,1)
h[...,0]+=5*az;h[...,1]*=(1-.30*az)*(1-.30*ro)*(1-.42*cr);h[...,2]*=(1-.20*az)*(1+.05*ro)
c=cv2.cvtColor(h.clip(0,255).astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32)
a=z[...,3:].astype(np.float32)/255;k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(35,35))
o=cv2.GaussianBlur(cv2.morphologyEx(cv2.dilate(z[...,3],k),cv2.MORPH_CLOSE,k),(0,0),1.6).astype(np.float32)[...,None]/255
ink=np.array([9,7,16],np.float32);A=np.maximum(a,o);cv2.imwrite('figT.png',np.dstack([c*a+ink*(1-a),A*255]).clip(0,255).astype(np.uint8));print(A.shape)
