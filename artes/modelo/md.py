import cv2,numpy as np
s=cv2.imread('/root/.claude/uploads/280b453a-49d4-5e53-824c-14c18f8030d0/7c337745-image.jpg');S=4;H,W=s.shape[:2]
b,g,r=[s[...,i].astype(int) for i in range(3)]
bl=((b>95)&(b-r>55)).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(bl)
def fill(m):
    c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);o=np.zeros_like(m);cv2.drawContours(o,c,-1,1,-1);return o
def scr(x,y):return fill((l==l[y,x]).astype(np.uint8))
L,T,Pn=scr(300,300),scr(560,480),scr(110,480)
# corpo dos aparelhos
d=np.abs(cv2.bilateralFilter(s,5,14,3).astype(int)-243).max(-1);body=fill((d>17).astype(np.uint8));body=cv2.morphologyEx(body,cv2.MORPH_OPEN,np.ones((3,3)))
n2,l2,st2,_=cv2.connectedComponentsWithStats(body);body=(l2==1+st2[1:,4].argmax()).astype(np.uint8);ys,xs=np.where(body);print('body',xs.min(),xs.max(),ys.min(),ys.max())
body[602:]=0;body[597:,170:526]=0
up=lambda m,sg=3.2:np.clip((cv2.GaussianBlur(cv2.resize(m.astype(np.float32),(W*S,H*S),interpolation=cv2.INTER_CUBIC),(0,0),sg)-.5)*2.2+.5,0,1)
# base sem franja azul
B=s.astype(np.float32);q=(b-r>8);B[q]=B[q].min(-1,keepdims=True)*1.0
B=cv2.resize(B,(W*S,H*S),interpolation=cv2.INTER_LANCZOS4).clip(0,255);B=B+.5*(B-cv2.GaussianBlur(B,(0,0),4));B=B.clip(0,255)
def quad(m):
    c=max(cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=len)[:,0].astype(np.float32)
    R=cv2.boxPoints(cv2.minAreaRect(c));R=R[np.argsort(R[:,1])];tl,tr=sorted(R[:2],key=lambda p:p[0]);bl_,br=sorted(R[2:],key=lambda p:p[0]);Q=[tl,tr,br,bl_];ls=[]
    for i in range(4):
        a,e=Q[i],Q[(i+1)%4];u=(e-a)/np.linalg.norm(e-a);t=(c-a)@u/np.linalg.norm(e-a);dd=np.abs((c-a)@np.array([-u[1],u[0]]));k=c[(t>.22)&(t<.78)&(dd<9)];v=cv2.fitLine(k,cv2.DIST_HUBER,0,.01,.01).ravel();ls.append((v[2:],v[:2]))
    o=[]
    for i in range(4):
        (p,u),(p2,v)=ls[i-1],ls[i];t=np.linalg.solve(np.stack([u,-v],1),p2-p);o.append(p+u*t[0])
    return np.array(o,np.float32)
Qs={'w_l':(np.float32([[161,223.6],[644,223.6],[644,525.6],[161,525.6]]),L),'w_t':(np.float32([[536,286],[752.6,286],[752.6,594],[536,594]]),T),'w_p':(quad(Pn),Pn)};print(Qs['w_p'][0])
isl=np.zeros((H,W),np.uint8);cv2.fillPoly(isl,[np.array([(143,320),(150,318),(178,322),(181,330),(177,339),(150,335),(144,330)])],1);isl=isl&(b<75)
o=B.copy()
for n_,(Q,m) in Qs.items():
    a=cv2.imread(n_+'.png');h,w=a.shape[:2];M=cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),(Q+.5)*S)
    k=max(1,w/(np.linalg.norm(Q[1]-Q[0])*S));aa=cv2.GaussianBlur(a,(0,0),.35*k) if k>1.05 else a
    p=cv2.warpPerspective(aa,M,(W*S,H*S),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    mk=up(cv2.dilate(m,np.ones((2,2),np.uint8)),3)[...,None]
    if n_=='w_p':mk=mk*(1-up(isl,2.4)[...,None])
    if n_=='w_l':   # sombra dos aparelhos da frente
        sh=cv2.GaussianBlur(cv2.dilate(1-m,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),6);x=np.zeros((H,W),np.float32);x[290:,:230]=1;x[270:,500:]=1;x=cv2.GaussianBlur(x,(0,0),8);p*=1-.55*cv2.resize(np.clip(sh*x,0,1),(W*S,H*S))[...,None]
    o=o*(1-mk)+p*mk
A=up(cv2.erode(body,np.ones((2,2),np.uint8)),3.4)
edge=np.clip(1-up(cv2.erode(body,np.ones((4,4),np.uint8)),4),0,1)[...,None];o=o*(1-.45*edge)
cv2.imwrite('dev.png',np.dstack([o.clip(0,255),A*255]).astype(np.uint8)[800:2480,80:3120])
D=cv2.imread('dev.png',-1);a=D[...,3:]/255.;cv2.imwrite('z.png',cv2.resize(D[...,:3]*a+np.array([46,52,8.])*(1-a),None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA))
