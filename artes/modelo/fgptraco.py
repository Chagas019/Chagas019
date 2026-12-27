import cv2,numpy as np
# redesenha o recorte com cores chapadas, sombra dura, tinta e fio de luz
s=cv2.imread('fgp_cut.png',-1);H,W=s.shape[:2];al=s[...,3]/255.
b=s[...,:3].copy();b[al<.05]=(20,24,30)
h,w=H//2,W//2;q=cv2.resize(b,(w,h),interpolation=3);qa=cv2.resize(al,(w,h),interpolation=3)
for _ in range(4):q=cv2.bilateralFilter(q,9,22,7)
def lab(x):return cv2.cvtColor(x.astype(np.float32)/255,cv2.COLOR_BGR2LAB)
U=3.2/2
def flat(img,m,K,sg,seed=1):   # areas chapadas com borda lisa
    L=lab(img);X=L[m].copy();X[:,0]*=1.25
    cv2.setRNGSeed(seed);r=np.random.default_rng(1);t=X[r.choice(len(X),min(60000,len(X)),False)]
    _,_,C=cv2.kmeans(t.astype(np.float32),K,None,(3,40,.3),3,cv2.KMEANS_PP_CENTERS)
    Y=L.copy();Y[...,0]*=1.25;best=np.full(img.shape[:2],1e9,np.float32);ix=np.zeros(img.shape[:2],np.int32)
    for i,c in enumerate(C):
        d=((Y-c)**2).sum(-1);best2=d<best;ix[best2]=i;best=np.minimum(best,d)
    return ix,C/np.float32([1.25,1,1])
def suave(ix,C,sg,k=2):
    hh,ww=ix.shape;acc=np.full((hh*k,ww*k),-1,np.float32);o=np.zeros((hh*k,ww*k),np.int32)
    for i in range(len(C)):
        g=cv2.GaussianBlur(cv2.resize((ix==i).astype(np.float32),(ww*k,hh*k),interpolation=cv2.INTER_LINEAR),(0,0),sg);m=g>acc;o[m]=i;acc[m]=g[m]
    return o
m=qa>.5
ix,C=flat(q,m,15,0);Lb=C[suave(ix,C,3.2)]
# rostos e maos com mais tons, para manter a semelhanca
fz=np.zeros((h,w),np.float32)
for x,y,a,c in((421,130,82,112),(658,190,92,118)):cv2.ellipse(fz,(int(x*U),int(y*U)),(int(a*U),int(c*U)),0,0,360,1,-1)
y1=int(300*U);x0,x1=int(320*U),int(770*U);sub=q[:y1,x0:x1];sm=(m&(fz>0))[:y1,x0:x1]
i2,C2=flat(sub,sm,15,0,2);F=C2[suave(i2,C2,2.6)]
FZ=cv2.GaussianBlur(cv2.resize(fz,(W,H)),(0,0),2)[...,None];Lf=Lb.copy();Lf[:y1*2,x0*2:x1*2]=F;Lb=Lb*(1-FZ)+Lf*FZ
L,A,B=Lb[...,0].copy(),Lb[...,1].copy(),Lb[...,2].copy()
# tinta original
L0=cv2.GaussianBlur(lab(cv2.resize(q,(W,H),interpolation=cv2.INTER_CUBIC))[...,0],(0,0),1.6)
ink=np.clip((9.5-L0)/4,0,1)
# preto das roupas: abre os tons para as dobras aparecerem
gray=(np.hypot(A,B)<13)&(L<40);L=np.where(gray&(FZ[...,0]<.5),np.interp(L,[0,8,13,18,24,32,40],[4,8,18,27,35,45,54]),L)
# paleta apagada
A*=.70;B*=.66;L=L*.93+2
# luz da direita, sombra dura a esquerda de cada figura
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);X=xx/3.2;Y=yy/3.2
def poly(P):
    z=np.zeros((H,W),np.uint8);cv2.fillPoly(z,[np.int32(np.float32(P)*3.2)],255,cv2.LINE_AA);return z/255.
sh=np.maximum(poly([(140,460),(200,300),(262,268),(246,420),(292,520),(262,640),(300,860),(262,1240),(170,1240)]),poly([(512,400),(548,345),(552,460),(590,600),(566,720),(604,960),(580,1250),(520,1270)]))
sh*=(1-FZ[...,0]);L=L*(1-.30*sh);B-=3*sh
# fio de luz ao lado da tinta
I=(ink>.5).astype(np.float32)
def fio(dx,dy,t):
    M=np.float32([[1,0,dx],[0,1,dy]]);a=cv2.warpAffine(I,M,(W,H));c=cv2.warpAffine(I,np.float32([[1,0,dx+t[0]],[0,1,dy+t[1]]]),(W,H));return np.clip(a-I,0,1)*np.clip(1-c*0,0,1)
near=cv2.GaussianBlur(I,(0,0),7)
lz=np.clip(cv2.warpAffine(I,np.float32([[1,0,-9],[0,1,7]]),(W,H))-cv2.warpAffine(I,np.float32([[1,0,-4.5],[0,1,3.5]]),(W,H)),0,1)*(1-I)
n,l,st,_=cv2.connectedComponentsWithStats((lz>.5).astype(np.uint8));ok=np.zeros(n,np.float32);ok[1:]=(st[1:,4]>420);lz=cv2.GaussianBlur(ok[l],(0,0),1.5)
r=np.random.default_rng(4);ns=cv2.resize(cv2.GaussianBlur(r.normal(0,1,(68,54)).astype(np.float32),(0,0),2),(W,H),interpolation=2);ns=np.clip(ns/ns.std()+.55,0,1)
lz*=ns*(1-FZ[...,0])*(1-sh*.8);L+=lz*24;L=L*(1-ink)+4*ink;A*=1-ink;B*=1-ink
o=(cv2.cvtColor(np.dstack([L.clip(0,100),A,B]).astype(np.float32),cv2.COLOR_LAB2BGR)*255).clip(0,255)
cv2.imwrite('fgp_tr.png',np.dstack([o,al*255]).astype(np.uint8))
bg=np.float32([22,24,27]);v=o*al[...,None]+bg*(1-al[...,None])
cv2.imwrite('z.png',np.hstack([cv2.resize(v,(960,1200),interpolation=3),cv2.resize(v[:1500,900:2650],(1400,1200),interpolation=3)]))
