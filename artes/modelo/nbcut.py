import cv2,numpy as np,subprocess
b=cv2.imread('nb0.png')[...,:3].astype(np.float32);H,W=b.shape[:2];print(b.shape)
g=np.minimum(b[...,0],b[...,2])-b[...,1];bg=np.median(g[:60]);print(bg)
al=np.clip(1-(g/bg-.12)/.7,0,1).astype(np.float32)
n,l,st,_=cv2.connectedComponentsWithStats((al>.3).astype(np.uint8));al*=np.isin(l,[i for i in range(1,n) if st[i,4]>3000])
# tirar magenta da borda
k=np.maximum(np.minimum(b[...,0],b[...,2])-b[...,1]-3,0)*(al<.98);b[...,0]-=k;b[...,2]-=k
cv2.imwrite('nb2.png',np.dstack([b,al*255]).clip(0,255).astype(np.uint8))
subprocess.run(['python3','nit2.py','nb2.png','nb.png','1.6','0','0',str(W),str(H)],check=True)
