import cv2,numpy as np,sys
cv2.setNumThreads(3)
def coer(img,sg,st,n,bl=.6):
    for _ in range(n):
        g=cv2.cvtColor(img,cv2.COLOR_BGR2GRAY);h,w=g.shape
        ev=cv2.cornerEigenValsAndVecs(g,int(st)|1,3);x,y=ev[...,2],ev[...,3]
        q=cv2.GaussianBlur(g.astype(np.float32),(0,0),sg)
        xx=cv2.Sobel(q,cv2.CV_32F,2,0,ksize=5);xy=cv2.Sobel(q,cv2.CV_32F,1,1,ksize=5);yy=cv2.Sobel(q,cv2.CV_32F,0,2,ksize=5)
        v=x*x*xx+2*x*y*xy+y*y*yy;del ev,xx,xy,yy
        t=np.clip(np.abs(v)/14,0,1)[...,None];er=cv2.erode(img,None).astype(np.float32);di=cv2.dilate(img,None).astype(np.float32)
        r=np.where(v[...,None]<0,di,er);f=img.astype(np.float32);img=(f+(r-f)*t*bl).clip(0,255).astype(np.uint8)
    return img
def along(img,st,L):   # alisa ao longo do traco
    g=cv2.GaussianBlur(cv2.cvtColor(img,cv2.COLOR_BGR2GRAY),(0,0),1.5);ev=cv2.cornerEigenValsAndVecs(g,int(st)|1,3);l1,l2=np.maximum(ev[...,0],ev[...,1]),np.minimum(ev[...,0],ev[...,1]);x=np.where(ev[...,0]>=ev[...,1],ev[...,2],ev[...,4]);y=np.where(ev[...,0]>=ev[...,1],ev[...,3],ev[...,5])
    c=np.clip((l1-l2)/(l1+l2+1e-7),0,1)**2;c*=np.clip(l1/2e-4,0,1);tx,ty=(-y*c).astype(np.float32),(x*c).astype(np.float32);h,w=g.shape;X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32));o=img.astype(np.float32);W=1
    for d in range(1,L+1):
        k=np.exp(-(d/L)**2*1.5)
        for s in(1,-1):o+=k*cv2.remap(img,X+tx*d*s,Y+ty*d*s,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);W+=k
    return (o/W).clip(0,255).astype(np.uint8)
def go(src,out,S,x0,y0,x1,y1):
    a=cv2.imread(src,-1);H,W=a.shape[:2];r=a[y0:y1,x0:x1];A=r[...,3];m=(A>200).astype(np.uint8);e=r[...,:3]*m[...,None];k=np.ones((5,5),np.uint8)
    for _ in range(6):n=cv2.dilate(m,k);d=cv2.dilate(e,k);e=np.where(m[...,None]>0,e,d);m=n
    h,w=A.shape;z=cv2.bilateralFilter(e,7,16,3);z=along(z,13,5);z=coer(z,1.8,11,2,.5)
    U=cv2.resize(z,(int(w*S),int(h*S)),interpolation=cv2.INTER_CUBIC);U0=U;U=along(U,17,6);U=coer(U,2.2,13,2,.55);U=along(U,9,3);U=cv2.addWeighted(U,.82,along(U0,17,4),.18,0)
    f=U.astype(np.float32);f+= (f-cv2.GaussianBlur(f,(0,0),1.6))*.5
    al=cv2.GaussianBlur(cv2.resize(A,(U.shape[1],U.shape[0]),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255,(0,0),S*1.6);al=np.clip((al-.5)*S*1.8+.5,0,1)
    O=np.zeros((int(H*S),int(W*S),4),np.uint8);O[int(y0*S):int(y0*S)+f.shape[0],int(x0*S):int(x0*S)+f.shape[1]]=np.dstack([f,al*255]).clip(0,255);cv2.imwrite(out,O,[cv2.IMWRITE_PNG_COMPRESSION,1])
if __name__=='__main__':go(sys.argv[1],sys.argv[2],float(sys.argv[3]),*map(int,sys.argv[4:]))
