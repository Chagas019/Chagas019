# passa o Carlo no carro para traco de quadrinho: cor chapada, sombra preta, contorno grosso
import cv2,numpy as np
r=cv2.imread('cacarro.png',-1);H,W=r.shape[:2]
A=r[...,3].astype(np.float32)/255;f=r[...,:3]
S=.5;q=cv2.resize(f,None,fx=S,fy=S,interpolation=3);a=cv2.resize(A,None,fx=S,fy=S,interpolation=3)
c=cv2.imread('caspi.png',-1);K=8;ox,oy=380,595;s6=6*S
M=np.float32([[s6/K,0,(ox-195)*s6],[0,s6/K,(oy-600)*s6]]);h,w=q.shape[:2]
P=cv2.warpAffine(c[...,3],M,(w,h),flags=cv2.INTER_AREA).astype(np.float32)/255
g=q.copy()
for _ in range(4):g=cv2.bilateralFilter(g,9,26,7)
hsv=cv2.cvtColor(g,cv2.COLOR_BGR2HSV).astype(np.float32);hh,ss,vv=hsv[...,0],hsv[...,1],hsv[...,2]
lab=cv2.cvtColor(g,cv2.COLOR_BGR2LAB).astype(np.float32)
def niveis(v,cortes,cores):
    o=np.zeros((h,w,3),np.float32)+np.array(cores[0],np.float32)
    v=cv2.GaussianBlur(v,(0,0),1.6)
    for t,cc in zip(cortes,cores[1:]):
        k=np.clip((v-t)/3+.5,0,1)[...,None];o=o*(1-k)+np.array(cc,np.float32)*k
    return o
rgb=lambda x:tuple(int(x[i:i+2],16) for i in(4,2,0))
INK=rgb('0b0a0c')
verm=niveis(vv,(33,84,176),[INK,rgb('821522'),rgb('b3202d'),rgb('d2414a')])
azul=niveis(vv,(21,52,100),[INK,rgb('15345c'),rgb('24568a'),rgb('3f7cb4')])
pele=niveis(vv,(50,112,150),[INK,rgb('a9663c'),rgb('d79a68'),rgb('e8b283')])
cab=niveis(vv,(37,58,92),[INK,rgb('3d2417'),rgb('6b4028'),rgb('8a5836')])
carro=niveis(lab[...,0]*1.0,(58,100,146,196),[INK,rgb('25303c'),rgb('4d5d6c'),rgb('9aa6ab'),rgb('efeadb')])
vidro=niveis(cv2.medianBlur(cv2.GaussianBlur(vv,(0,0),2.4).astype(np.uint8),9).astype(np.float32),(62,112,150),[INK,rgb('1d4a55'),rgb('4b8d95'),rgb('d3e8e0')])
B=lambda m,k=1.5:np.clip((cv2.GaussianBlur(m.astype(np.float32),(0,0),k)-.5)*2+.5,0,1)[...,None]
o=carro.copy();vm=B(cv2.morphologyEx(((hh>78)&(hh<104)&(ss>45)).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9)))) ;o=o*(1-vm)+vidro*vm
yy,xx=np.mgrid[:h,:w];X=xx/s6+195;Y=yy/s6+600
red=((hh>160)|(hh<8))&(ss>80)&~((X<512)&(Y<722)&(ss<150)&(hh<22));blu=(hh>90)&(hh<130)&(ss>70)&~((X<512)&(Y<722))
cabe=(Y<722)&(X<512)
pel=(hh<22)&(ss>40)&(ss<175)&(vv>62)&cabe&~red
fig=cab*1.0
for m,cc in((red,verm),(blu,azul),(pel,pele)):
    mm=B(cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5))));fig=fig*(1-mm)+cc*mm
dark=(~red&~blu&~pel&~cabe);mm=B(dark);fig=fig*(1-mm)+np.array(INK,np.float32)*mm
INKF=np.array(INK,np.float32)
L=cv2.GaussianBlur(cv2.cvtColor(q,cv2.COLOR_BGR2GRAY).astype(np.float32),(0,0),1);L=255*(L/255)**.55
d=cv2.GaussianBlur(L,(0,0),2.2)-.98*cv2.GaussianBlur(L,(0,0),3.52);ln=np.clip(1+np.tanh((d+1.2)*.55),0,1)[...,None]
o=fig*ln+INKF*(1-ln)
m=(P>.5).astype(np.uint8);k=cv2.getStructuringElement(2,(9,9))
b=cv2.GaussianBlur((cv2.dilate(m,k)-cv2.erode(m,k)).astype(np.float32),(0,0),1.2)[...,None];o=o*(1-b)+INKF*b
al=cv2.GaussianBlur(cv2.dilate(m,cv2.getStructuringElement(2,(7,7))).astype(np.float32),(0,0),1.1)
out=np.dstack([o,al*255]).clip(0,255)
x0,y0=int((380-195)*s6),int(max(0,(595-600)*s6));x1,y1=int((380+242+6-195)*s6),int((595+335+4-600)*s6)
u=cv2.resize(out[y0:y1,x0-9:x1].astype(np.float32),None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC);u=np.clip(u+1.2*(u-cv2.GaussianBlur(u,(0,0),3)),0,255)
u=np.vstack([np.zeros((12,u.shape[1],4),np.float32),u]);cv2.imwrite('aranha_t.png',u.astype(np.uint8));print(u.shape)
# retrato em duas cores do Carlo do notebook
c=cv2.imread('calu.png',-1);g=c[0:2150,385:1485].astype(np.float32);a=g[...,3:]/255;b_,gg,rr=g[...,0],g[...,1],g[...,2]
l=cv2.GaussianBlur(cv2.cvtColor(g[...,:3].astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32),(0,0),3)
loc=cv2.GaussianBlur(l,(0,0),26);esc=np.maximum(np.clip((92-l)/8+.5,0,1),np.clip((loc-l-24)/8+.5,0,1))
esc=np.clip((cv2.GaussianBlur(esc,(0,0),2.2)-.5)*4+.5,0,1)*a[...,0]
cv2.imwrite('retrato.png',np.dstack([np.full_like(l,18),np.full_like(l,14),np.full_like(l,46),esc*255]).astype(np.uint8))
