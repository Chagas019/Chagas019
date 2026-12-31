# pregador, versao 2: linha fina, roupa em branco e cinza, sombra lisa, figura menor, letra reta grande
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

hsv=cv2.cvtColor(cv2.GaussianBlur(a,(0,0),3),cv2.COLOR_BGR2HSV)
Y,X=np.mgrid[:H,:W]
sm=cv2.pyrMeanShiftFiltering(a,14,30)
for _ in range(5):sm=cv2.bilateralFilter(sm,11,30,9)
s=sm.astype(np.float32);g=s@np.float32([.114,.587,.299])
gs=cv2.GaussianBlur(g,(0,0),7);gs=cv2.addWeighted(gs,.65,g,.35,0)
# regioes por cor
az=((hsv[...,0]>85)&(hsv[...,0]<130)&(hsv[...,1]>28)).astype(np.float32)
az=cv2.morphologyEx(az,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8))
pele=((hsv[...,0]<22)&(hsv[...,1]>62)&(hsv[...,2]>95)).astype(np.float32)
pele=cv2.morphologyEx(pele,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
ini=np.where(X<1042,1384,np.where(X<1245,1306,1332));calca=((Y>ini)&(g<175)&(Y<2470)&(m>0)&(pele<.5)).astype(np.float32);calca=cv2.morphologyEx(calca,cv2.MORPH_CLOSE,np.ones((21,21),np.uint8))*(Y>ini)
b=lambda q,k=2.5:cv2.GaussianBlur(q,(0,0),k)[...,None]
cin=lambda v:np.dstack([v*.965,v*.985,v])
base=s*.25+cin(g)*.75
# jaqueta: branco-cinza com sombra suave
gj=cv2.GaussianBlur(cv2.bilateralFilter(g,25,45,12),(0,0),5)
esc2=cv2.dilate((cv2.GaussianBlur(g,(0,0),2)<62).astype(np.uint8),np.ones((7,7),np.uint8))
esc2=cv2.morphologyEx(esc2,cv2.MORPH_OPEN,np.ones((31,31),np.uint8))
az=((m>0)&((Y>445)|((Y>385)&(hsv[...,0]>80)&(hsv[...,0]<135)&(hsv[...,1]>12)&((X<930)|(X>1118))))&(Y<1400)&(pele<.5)&(calca<.5)&(esc2<1)&~((hsv[...,0]<20)&(hsv[...,1]>90))).astype(np.float32)
j=np.interp(gj,[60,110,150,190,225],[92,158,204,232,248]).astype(np.float32);base=base*(1-b(az))+cin(j)*b(az)
c0=np.interp(gs,[20,50,85,130],[40,62,86,112]).astype(np.float32);base=base*(1-b(calca))+cin(c0)*b(calca)
fs=a.copy()
for _ in range(6):fs=cv2.bilateralFilter(fs,13,24,9)
fs=fs.astype(np.float32);fg=fs@np.float32([.114,.587,.299]);pl=fs*.6+cin(fg)*.4
cab=((Y<540)&(m>0)&(cv2.dilate(az,np.ones((9,9),np.uint8))<.5)).astype(np.float32);cab=cv2.GaussianBlur(cab,(0,0),2.5)[...,None];base=base*(1-cab)+(fs*.6+cin(fg)*.4)*cab
pl=(pl-128)*1.12+138;base=base*(1-b(pele))+pl*b(pele)
# sapato escuro
z=cv2.GaussianBlur(sap.astype(np.float32),(0,0),1.5)[...,None]*(1-b(calca));sp=np.interp(g,[120,190,235],[24,44,78]).astype(np.float32);base=base*(1-z)+cin(sp)*z
# linhas finas
gg=cv2.cvtColor(cv2.bilateralFilter(a,9,34,7),cv2.COLOR_BGR2GRAY).astype(np.float32)/255
def fd(sg,p,t,ph):
    x=cv2.GaussianBlur(gg,(0,0),sg)-cv2.GaussianBlur(gg,(0,0),sg*1.8);return np.clip((-x-t)*ph,0,1)
ln=fd(1.6,0,.018,34);k=(ln>.35).astype(np.uint8);n,l,st,_=cv2.connectedComponentsWithStats(k)
bom=np.r_[False,(np.maximum(st[1:,2],st[1:,3])>42)];rosto=((Y<480)&(X>840)&(X<1190));keep=bom[l]|(rosto&(k>0));ln=ln*cv2.dilate(keep.astype(np.uint8),np.ones((3,3),np.uint8))
ln[(calca>0)]*=.75
c=cv2.morphologyEx(m,cv2.MORPH_GRADIENT,cv2.getStructuringElement(2,(5,5))).astype(np.float32);c=cv2.GaussianBlur(c,(0,0),1.1)
cl=((np.abs(cv2.GaussianBlur(f,(0,0),1)-bg).max(2)<20)&(Y<330)&(X>1080)&(m>0)).astype(np.uint8);cl=cv2.GaussianBlur(cv2.dilate(cl,np.ones((5,5),np.uint8)).astype(np.float32),(0,0),1)
T=np.maximum(np.maximum(ln,c),cl)[...,None];r=base*(1-T)+np.float32([24,26,30])*T
al=cv2.GaussianBlur(cv2.dilate(m,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1.1)
cv2.imwrite('pg_f.png',np.dstack([r.clip(0,255),al*255]).astype(np.uint8))
def L(t,y,f,w):return f'<text x="540" y="{y}" text-anchor="middle" font-size="{f}" textLength="{w}" lengthAdjust="spacingAndGlyphs">{t}</text>'
h=CS+'<style>@font-face{font-family:AB;src:url(fab/package/files/archivo-black-latin-400-normal.woff2)}</style><div class="p" style="background:linear-gradient(#e6ddcf,#d3c7b6 45%,#a8968a 82%,#8f7d72)"><svg style="position:absolute;left:0;top:0" width="1080" height="1350" font-family="AB"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="60" x2="0" y2="430"><stop stop-color="#8b7667"/><stop offset="1" stop-color="#43332b"/></linearGradient></defs><g fill="url(#g)">'+L('ANUNCIAR',208,190,950)+L('É MISSÃO',408,190,950)+'</g></svg><div style="left:290px;top:1158px;width:500px;height:26px;border-radius:50%;background:radial-gradient(closest-side,#2e211bdd,#2e211b00)"></div><img src="pg_f.png" style="left:172px;top:292px;width:734px;height:918px"><p style="left:0;width:1080px;top:1270px;text-align:center;font:34px CG;color:#33251d">chagas_criativo</p></div>'
open('pg.html','w').write(h);subprocess.run(['node','g4k.js','pg','pg_o.png'],check=True);x=cv2.imread('pg_o.png')[...,:3];cv2.imwrite('../pregador-v2-4k.jpg',x,[1,95]);print(x.shape);cv2.imwrite('zz.png',np.hstack([cv2.resize(x,(1080,1350),interpolation=3),cv2.resize(x[850:1650,1200:1911],(1200,1350))]))
