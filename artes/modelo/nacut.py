import cv2,numpy as np,subprocess
b=cv2.imread('na0.png')[...,:3].astype(np.float32);H,W=b.shape[:2];print(b.shape)
g=np.minimum(b[...,0],b[...,2])-b[...,1];bg=np.median(g[:60]);print(bg)
al=np.clip(1-(g/bg-.12)/.7,0,1).astype(np.float32)
n,l,st,_=cv2.connectedComponentsWithStats((al>.3).astype(np.uint8));al*=np.isin(l,[i for i in range(1,n) if st[i,4]>3000])
# tirar magenta da borda
k=np.maximum(np.minimum(b[...,0],b[...,2])-b[...,1]-3,0)*(al<.98);b[...,0]-=k;b[...,2]-=k
# manto azul-noite, como na foto
h=cv2.cvtColor(b.clip(0,255).astype(np.uint8),cv2.COLOR_BGR2HSV).astype(np.float32)
bl=((h[...,0]>95)&(h[...,0]<130)&(h[...,1]>110)).astype(np.float32);bl=cv2.GaussianBlur(bl,(0,0),1.2)
h[...,2]*=1-.38*bl;b=cv2.cvtColor(h.clip(0,255).astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32)
cv2.imwrite('na2.png',np.dstack([b,al*255]).clip(0,255).astype(np.uint8))
subprocess.run(['python3','nit2.py','na2.png','na.png','1.6','0','0',str(W),str(H)],check=True)
