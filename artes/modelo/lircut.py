import cv2,numpy as np
a=cv2.imread('lir.png')[...,:3].astype(np.float32);H,W=a.shape[:2]
b,g,r=[a[...,i] for i in range(3)]
mg=np.clip((np.minimum(r,b)-g-25)/90,0,1)*(np.arange(H)[:,None]<H*.36)      # magenta so existe no ceu
al=cv2.GaussianBlur(cv2.erode(1-mg,np.ones((9,3))),(0,0),.8);lim=(np.minimum(r,b)>g+6)&(np.arange(H)[:,None]<H*.36);o=a.copy();o[lim]=np.minimum(o[lim],(g[lim]+8)[:,None])
cv2.imwrite('lir_f.png',np.dstack([o,al*255]).astype(np.uint8))
cr=((g>118)|((r>140)&(b<110))).astype(np.uint8);cr[:int(H*.47)]=0
cr=cv2.morphologyEx(cr,cv2.MORPH_CLOSE,np.ones((15,15)))
c,_=cv2.findContours(cr,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);m=np.zeros((H,W),np.uint8)
for q in c:
    if cv2.contourArea(q)>9000 and cv2.boundingRect(q)[1]>H*.475:cv2.drawContours(m,[q],-1,1,-1);print([round(v/2) for v in cv2.boundingRect(q)])
gr=((g>r+22)&(g>58)).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(gr,connectivity=4)
ok=[i for i in range(1,n) if st[i,4]>500 and st[i,1]>H*.575];fo=np.isin(l,ok).astype(np.uint8)
m=np.maximum(m,cv2.morphologyEx(fo,cv2.MORPH_CLOSE,np.ones((7,7))));m[int(H*.82):]=1
m=cv2.dilate(m,cv2.getStructuringElement(2,(9,9)));m=cv2.GaussianBlur(m.astype(np.float32),(0,0),1)
f=np.dstack([a,m*255]).clip(0,255).astype(np.uint8);cv2.imwrite('lir_p.png',f)
M=m[...,None];z=a*M+np.array([90,60,200])*(1-M);A=al[...,None];z2=o*A+np.array([215,230,238])*(1-A)
cv2.imwrite('z.png',cv2.resize(np.hstack([z,z2]).astype(np.uint8),(1440,900),interpolation=3))
