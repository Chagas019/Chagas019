# recorte + vetor do Carlo desenhado
import cv2,numpy as np,vtracer
U='/root/.claude/uploads/280b453a-49d4-5e53-824c-14c18f8030d0/'
a=cv2.imread(U+'1be4c1a7-image.jpg');H,W=a.shape[:2];k=W/1598;yy,xx=np.mgrid[:H,:W]/k
hsv=cv2.cvtColor(a,cv2.COLOR_BGR2HSV);mn=a.min(2)
bg=(mn>222)|((yy>1715)&(hsv[...,1]<48)&(hsv[...,2]>135))
n,lb=cv2.connectedComponents(bg.astype(np.uint8),connectivity=4);bor=np.unique(np.r_[lb[0],lb[-1],lb[:,0],lb[:,-1]]);out=np.isin(lb,bor[bor>0])
laco=(xx>572)&(xx<620)&(yy>1120)&(yy<1320)&(mn>205);out|=laco|((mn>205)&(yy<470)&((yy<292)|(xx<712)|(xx>874)))
fg=(~out).astype(np.uint8);fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((2,2)))
n,lb,st,_=cv2.connectedComponentsWithStats(fg);fg=np.isin(lb,[i for i in range(1,n) if st[i,4]>18 and st[i,0]/k>480 and (st[i,0]+st[i,2])/k<1125 and st[i,1]/k>150]).astype(np.uint8)
# sobras do risco da sombra fora do tenis
sh=(yy>1735)&(cv2.morphologyEx(fg,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(17,17)))==0);fg[sh]=0
al=cv2.GaussianBlur(cv2.erode(fg,np.ones((3,3))).astype(np.float32),(0,0),.9)
# apaga a marca do notebook
m=np.zeros((H,W),np.uint8);cv2.ellipse(m,(int(942*k),int(998*k)),(int(26*k),int(32*k)),0,0,360,255,-1)
m[(xx>957-(yy-960)*.12)&(yy<1040)&(hsv[...,1]>55)]=0
m[xx>952]=0;sx=int(56*k);des=np.roll(a,sx,1).astype(np.float32);mm=cv2.GaussianBlur((m>0).astype(np.float32),(0,0),3)[...,None];mm[xx>954]=0;b=(a*(1-mm)+des*mm).astype(np.uint8)
# estende a cor do traco para a borda (sem franja branca)
inn=cv2.erode(fg,np.ones((5,5)));fr=(inn==0)&(cv2.dilate(fg,np.ones((7,7)))>0)
b2=b.copy();d=cv2.erode(b,np.ones((5,5)));b2[fr]=d[fr]
x0,x1,y0,y1=[int(v*k) for v in(520,1115,165,1880)];S=3
c=cv2.resize(b2[y0:y1,x0:x1],None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC);A=cv2.resize(al[y0:y1,x0:x1],(c.shape[1],c.shape[0]),interpolation=cv2.INTER_CUBIC)
c=cv2.bilateralFilter(c,9,22,5);g=cv2.GaussianBlur(c,(0,0),3);c=cv2.addWeighted(c,1.7,g,-.7,0)
A=np.clip((A-.5)*4+.5,0,1);cv2.imwrite('calu.png',np.dstack([c,(A*255).astype(np.uint8)]));print(c.shape)
ink=np.clip((95-cv2.cvtColor(c,cv2.COLOR_BGR2GRAY).astype(np.float32))/50,0,1)*A;cv2.imwrite('calu_ink.png',cv2.resize(np.dstack([np.full(c.shape,(178,205,226),np.uint8),(ink*255).astype(np.uint8)]),None,fx=.6,fy=.6,interpolation=3))
w=np.full(c.shape,(24,18,22),np.float32);w=(w*(1-A[...,None])+c*A[...,None]).astype(np.uint8)
z=cv2.resize(w,(int(w.shape[1]*1500/w.shape[0]),1500),interpolation=3);f=w[:1900,200:1600];q=w[-1000:]
r=lambda i:cv2.resize(i,(int(i.shape[1]*1500/i.shape[0]),1500),interpolation=3);cv2.imwrite('z.png',np.hstack([z,r(f)]));cv2.imwrite('z2.png',np.hstack([cv2.resize(q,(1000,500)),cv2.resize(w[2500:3700,:1000],(417,500))]))
s=cv2.imread(U+'0756c8e2-image.png');print('foto',s.shape)
