# pregador no traco do post do Papa: contorno preto forte, sombra pintada, fundo bege
import cv2,numpy as np,subprocess
from arca import CS
a=cv2.imread('preg_o.png')[...,:3];a=cv2.resize(a,(2160,2700),interpolation=3);H,W=a.shape[:2];f=a.astype(np.float32);bg=np.median(f[50:300,50:500].reshape(-1,3),0)
df=np.abs(cv2.GaussianBlur(f,(0,0),1)-bg).max(2);fd=(df<15).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(fd,connectivity=4);b=set(np.r_[l[0],l[:,0],l[:,-1]])-{0}
for i in range(1,n):
    if st[i,4]>1500:print(i,st[i],np.abs(np.median(f[l==i],0)-bg).max())
b|={int(l[2000,1080])}
P1=[(905,2400),(985,2395),(1045,2436),(1048,2500),(1053,2525),(1050,2545),(990,2566),(982,2582),(950,2593),(890,2594),(832,2588),(823,2575),(823,2555),(832,2530),(845,2515),(872,2490),(888,2460),(892,2430)]
P2=[(1204,2460),(1290,2420),(1358,2420),(1364,2445),(1392,2492),(1442,2538),(1460,2565),(1461,2588),(1452,2602),(1400,2608),(1340,2610),(1300,2600),(1288,2588),(1200,2566),(1196,2550),(1200,2500)]
sap=np.zeros((H,W),np.uint8);[cv2.fillPoly(sap,[np.int32(p)],1) for p in(P1,P2)]
esc=(f.max(2)<135).astype(np.uint8)
m=(~np.isin(l,list(b))).astype(np.uint8);m[2380:]=esc[2380:]|sap[2380:];m[2470:]=sap[2470:];m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8));n,l,st,_=cv2.connectedComponentsWithStats(m);m=(l==1+st[1:,4].argmax()).astype(np.uint8)
m=(cv2.GaussianBlur(cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)).astype(np.float32),(0,0),4)>.56).astype(np.uint8)
s=a
for _ in range(4):s=cv2.bilateralFilter(s,9,26,7)
s=s.astype(np.float32);g=s@np.float32([.114,.587,.299]);s=g[...,None]+(s-g[...,None])*.74;s=(s-128)*1.1+130
gg=cv2.cvtColor(cv2.bilateralFilter(a,9,30,7),cv2.COLOR_BGR2GRAY).astype(np.float32)/255
def xdog(sg,t,p,ph):
    x=cv2.GaussianBlur(gg,(0,0),sg)*(1+p)-cv2.GaussianBlur(gg,(0,0),sg*1.6)*p;return np.where(x>t,1,1+np.tanh(ph*(x-t)))
ln=np.minimum(xdog(3.1,.29,15,9),1)
k=(ln<.6).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(k);pq=np.isin(l,[i for i in range(1,n) if st[i,4]<520]);pq=cv2.dilate(pq.astype(np.uint8),np.ones((9,9),np.uint8));ln=np.where(pq>0,1,ln);ln=cv2.GaussianBlur(ln.astype(np.float32),(0,0),1)
ca=((np.arange(H)[:,None]>1270)&(gg<.52)&(cv2.GaussianBlur(gg,(0,0),25)<.5)).astype(np.float32);ca=cv2.GaussianBlur(ca,(0,0),6);l2=np.minimum(xdog(3.1,.09,15,10),1);ln=ln*(1-ca)+l2*ca;s=s+ca[...,None]*np.float32([26,20,16])
face=np.zeros((H,W),np.float32);cv2.ellipse(face,(int(W*.466),int(H*.115)),(int(W*.075),int(H*.085)),0,0,360,1,-1);face=cv2.GaussianBlur(face,(0,0),20)
lf=xdog(1.5,.30,12,8);ln=ln*(1-face)+(.45+.55*lf)*face
c=cv2.morphologyEx(m,cv2.MORPH_GRADIENT,cv2.getStructuringElement(2,(9,9))).astype(np.float32);c=cv2.GaussianBlur(c,(0,0),1.5)
r=s*ln[...,None]+np.float32([20,22,26])*(1-ln[...,None]);r=r*(1-c[...,None])+np.float32([18,19,22])*c[...,None]
# vaozinhos claros (pulso e entre as pernas), marcados no zoom
z=lambda X,Y:(((900+(X-1080)/2)*1080/3072-42)*2.16,((1650+Y/2)*1080/3072-52)*2.16)
v=np.zeros((H,W),np.uint8)
for p in([(1552,300),(1600,300),(1612,350),(1608,410),(1600,485),(1578,455),(1562,400)],[(2325,1005),(2390,1005),(2385,1055),(2368,1086),(2344,1086),(2330,1055)]):cv2.fillPoly(v,[np.int32([z(*q) for q in p])],1)
v=cv2.GaussianBlur(v.astype(np.float32),(0,0),1.4)[...,None];r=r*(1-v)+np.float32([18,19,22])*v
al=cv2.GaussianBlur(cv2.dilate(m,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1.2)
cv2.imwrite('pg_f.png',np.dstack([r.clip(0,255),al*255]).astype(np.uint8))
if __name__=='__main__':
    ys,xs=np.nonzero(m);print(xs.min()/2,xs.max()/2,ys.min()/2,ys.max()/2)
    h=CS+'''<div class="p" style="background:linear-gradient(#ebe2cf,#d9cbb4 45%,#bda68d 80%,#a38a72)"><div style="left:190px;top:1222px;width:760px;height:36px;border-radius:50%;background:radial-gradient(closest-side,#3a2a20cc,#3a2a2000)"></div><img src="pg_f.png" style="left:42px;top:52px;width:1000px;height:1250px"><p style="left:0;width:1080px;top:1282px;text-align:center;font:34px CG;color:#3a2a20">chagas_criativo</p></div>'''
    open('pg.html','w').write(h);subprocess.run(['node','g4k.js','pg','pg_o.png'],check=True);x=cv2.imread('pg_o.png')[...,:3];cv2.imwrite('../pregador-4k.jpg',x,[1,95]);print(x.shape);cv2.imwrite('zz.png',np.hstack([cv2.resize(x,(1080,1350),interpolation=3),cv2.resize(x[1650:2325,900:1550],(1300,1350))]))
