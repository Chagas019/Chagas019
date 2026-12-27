import cv2,numpy as np
c=cv2.imread('caspi.png',-1) if not __import__('os').path.exists('caspi_v1.png') else cv2.imread('caspi_v1.png',-1)
cv2.imwrite('caspi_v1.png',c)
f=c[...,:3];A=c[...,3].astype(np.float32)/255;H,W=A.shape;K=8;ox,oy=380,595
hv=cv2.cvtColor(cv2.GaussianBlur(f,(0,0),2),cv2.COLOR_BGR2HSV).astype(int);h,s,v=hv[...,0],hv[...,1],hv[...,2]
yy,xx=np.mgrid[:H,:W]
cab=np.zeros((H,W),np.uint8);cv2.fillPoly(cab,[np.array([(80,60),(950,60),(1010,430),(1000,500),(880,500),(850,560),(500,700),(520,930),(440,900),(330,860),(200,760),(60,500)],np.int32)],1)
per=(yy>1500)&(yy<2290)
tan=((v>62)&(h<32)&(s>28)&(s<150)&(cab>0)&~((xx>860)&(yy>430)))|(per&(v>95)&(s<125))
# so o que encosta no lado de fora
fora=A<.3;faixa=cv2.dilate(fora.astype(np.uint8),np.ones((95,95)))>0
m=((tan&faixa)|fora).astype(np.uint8);n,l=cv2.connectedComponents(m);ids=np.unique(l[fora]);tira=np.isin(l,ids[ids>0])&~fora
tira=cv2.dilate(tira.astype(np.uint8),np.ones((5,5)))>0
M=(A>.5)&~tira;M=cv2.morphologyEx(M.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(2,(9,9)))
n,l,st,_=cv2.connectedComponentsWithStats(M);M=(l==1+st[1:,4].argmax()).astype(np.float32)
liso=np.clip((cv2.GaussianBlur(M,(0,0),7)-.5)/.16+.5,0,1);fino=np.clip((cv2.GaussianBlur(M,(0,0),2.6)-.5)/.3+.5,0,1)
w=cv2.GaussianBlur(cab.astype(np.float32),(0,0),12);w=np.maximum(w,cv2.GaussianBlur((yy>2060).astype(np.float32),(0,0),12));A=fino*w+liso*(1-w)
f=f.copy()  # tinta escura na borda do cabelo
b=cv2.GaussianBlur((A>.5).astype(np.float32),(0,0),7);e=np.clip((.93-b)/.35,0,1)*(cab>0)*(v<130);f=(f*(1-.75*e[...,None])+np.array((22,18,24))*.75*e[...,None]).astype(np.uint8)
cv2.imwrite('caspi.png',np.dstack([f,(A*255).astype(np.uint8)]))
# carro + Carlo, 6x, origem (195,600)
S=6;X0,Y0,X1,Y1=195,600,820,1100;B=cv2.imread('cachuva2.jpg')[Y0*4:Y1*4,X0*4:X1*4];w_,h_=(X1-X0)*S,(Y1-Y0)*S
B=cv2.resize(B,(w_,h_),interpolation=cv2.INTER_CUBIC).astype(np.float32)
P=[(212,1018),(225,1003),(240,985),(260,960),(280,938),(297,920),(312,906.5),(330,896.5),(350,890),(380,885.5),(420,882.5),(455,881),(520,881.5),(560,882),(600,883.5),(640,886.5),(670,891.5),(692,900),(712,915),(730,935),(745,955),(757,977),(768,990),(783,1000),(795,1020),(803,1045),(808,1070),(810,1100),(196,1100),(202,1050)]
m=np.zeros((h_,w_),np.uint8);cv2.fillPoly(m,[np.array([((x-X0)*S*8,(y-Y0)*S*8) for x,y in P],np.int32)],1,cv2.LINE_AA,3)
m=np.clip((cv2.GaussianBlur(m.astype(np.float32),(0,0),12)-.5)/.12+.5,0,1)
# canto coberto pelo vulto: repete o capo ao lado
for y in range(int((1013-Y0)*S),h_):
    iy=y/S+Y0;lim=int(((215+(iy-1005)*1.75)+38-X0)*S);lim=min(lim,w_//2)
    src_=B[y,lim:2*lim][::-1].copy();q=np.clip((lim-np.arange(lim))/70.,0,1)[:,None];B[y,:lim]=B[y,:lim]*(1-q)+src_*q if len(src_)==lim else B[y,:lim]
B=255*(B/255)**.74
g=cv2.warpAffine(np.dstack([f.astype(np.float32),A*255]),np.float32([[S/K,0,(ox-X0)*S],[0,S/K,(oy-Y0)*S]]),(w_,h_),flags=cv2.INTER_AREA)
a=g[...,3:]/255;o=B*(1-a)+g[...,:3]*a;U=np.maximum(m,a[...,0])
cv2.imwrite('cacarro.png',np.dstack([o,U*255]).clip(0,255).astype(np.uint8))
v=lambda im,k:cv2.resize((im[...,:3]*(im[...,3:]/255.)+np.array((40,30,190))*(1-im[...,3:]/255.)).astype(np.uint8),None,fx=k,fy=k,interpolation=3)
r=cv2.imread('cacarro.png',-1);d=cv2.imread('caspi.png',-1);p1=v(r,.4);p2=v(d[60:1000,80:1080],p1.shape[0]/940);cv2.imwrite('z.png',np.hstack([p1,p2]))
