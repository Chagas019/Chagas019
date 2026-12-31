import cv2,numpy as np,subprocess
b=cv2.imread('sa0.png')[:2160,:,:3].astype(np.float32);H,W=b.shape[:2]
g=b[...,1]-np.maximum(b[...,0],b[...,2]);bg=np.median(g[:60]);print(bg,b.shape)
al=np.clip(1-(g/bg-.12)/.7,0,1).astype(np.float32);al[1912:]=0
n,l,st,_=cv2.connectedComponentsWithStats((al>.3).astype(np.uint8));al*=np.isin(l,[i for i in range(1,n) if st[i,4]>3000])
b[...,1]=np.minimum(b[...,1],np.maximum(b[...,0],b[...,2])+3)
cv2.imwrite('sa2.png',np.dstack([b,al*255]).clip(0,255).astype(np.uint8))
subprocess.run(['python3','nit2.py','sa2.png','sa.png','1.9','0','0',str(W),str(H)],check=True)
