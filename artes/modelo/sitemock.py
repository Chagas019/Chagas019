# recorta as telas do mockup real -> moldura.webp com telas transparentes + medidas das telas
import cv2,numpy as np,json
from PIL import Image
I=Image.open('servos_base.webp').convert('RGBA');a=np.array(I);R,G,B,A=[a[...,i].astype(int) for i in range(4)]
T=((G>R+14)&(G>38)&(A>200)).astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(T,connectivity=4)
big=sorted(range(1,n),key=lambda i:-s[i,4])[:3];cut=np.zeros(T.shape,np.uint8);geo={}
for i in big:
    m=(l==i).astype(np.uint8);c=max(cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=len)
    f=np.zeros_like(m);cv2.drawContours(f,[c],-1,1,-1);f=cv2.morphologyEx(f,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
    x,y,w,h=cv2.boundingRect(c);print(s[i],(x,y,w,h))
    if x<200:
        d=((a[...,:3].max(2)<22)&(f>0)).astype(np.uint8);k,L,S,_=cv2.connectedComponentsWithStats(d)
        j=[q for q in range(1,k) if S[q,1]<330 and S[q,4]>800];print('ilha',[S[q] for q in j]);
        for q in j:f[cv2.dilate((L==q).astype(np.uint8),np.ones((3,3)))>0]=0
        P=c[:,0,:].astype(np.float32)
        def lin(p0,p1):   # ajusta a reta aos pontos do contorno perto do lado
            p0,p1=np.float32(p0),np.float32(p1);u=(p1-p0)/np.linalg.norm(p1-p0);v=P-p0;t=v@u;dist=np.abs(v@np.float32([-u[1],u[0]]))
            q=P[(t>0)&(t<np.linalg.norm(p1-p0))&(dist<9)];vx,vy,x0,y0=cv2.fitLine(q,cv2.DIST_HUBER,0,.01,.01).ravel();return np.cross([x0,y0,1],[x0+vx,y0+vy,1])
        z=lambda x,y:(x/2,220+y/2)
        Lf,Rt,Tp,Bt=lin(z(370,260),z(90,1130)),lin(z(925,280),z(620,1270)),lin(z(540,72),z(840,128)),lin(z(160,1340),z(440,1412))
        X=lambda p,q:(lambda r:(r[:2]/r[2]).tolist())(np.cross(p,q));geo['cel']=[X(Lf,Tp),X(Rt,Tp),X(Rt,Bt),X(Lf,Bt)]
    else:geo['note' if w>700 else 'tab']=[x,y,w,h]
    cut|=f
soft=cv2.GaussianBlur(cv2.dilate(cut,np.ones((2,2),np.uint8)).astype(np.float32),(0,0),.7)
a[...,3]=(a[...,3]*(1-np.clip(soft,0,1))).astype(np.uint8);a[...,:3][cut>0]=12
Image.fromarray(a).save('moldura.webp',quality=88);print(json.dumps(geo))
