import cv2,numpy as np
a=cv2.imread('sfc.png');a=cv2.resize(a,None,fx=1.6,fy=1.6,interpolation=cv2.INTER_LANCZOS4).astype(np.float32);H,W=a.shape[:2]
bl=cv2.GaussianBlur(a,(0,0),2)
bg=np.array([72,25,152],np.float32)
d=np.linalg.norm(bl-bg,axis=2);st=(d<15).astype(np.uint8)
n,l,s,_=cv2.connectedComponentsWithStats(st);keep=np.zeros(n,bool);keep[1:]=s[1:,4]>260
sure=keep[l].astype(np.uint8)
print('fundo',sorted([(int(x[4]),int(x[0]/3.2),int(x[1]/3.2)) for x in s[1:] if x[4]>260],reverse=True)[:45])
near=cv2.dilate(sure,np.ones((15,15)))>0
dd=np.linalg.norm(a-bg,axis=2)
al=np.where(near,np.clip((dd-22)/62,0,1),1);al[sure>0]=0
c=(a-bg*(1-al[...,None]))/np.maximum(al,.12)[...,None]
# tira o vermelho do fundo na borda
nb=cv2.dilate(sure,np.ones((9,9)))>0;sp=np.clip(np.minimum(c[...,2],c[...,0]*1.6)-c[...,1]*1.25,0,None)*nb;c[...,2]-=sp*.8;c[...,0]-=sp*.5
al=np.clip((al-.2)/.7,0,1)
# restos do magenta fora do vestido
B_,G_,R_=a[...,0],a[...,1],a[...,2];t=np.clip((np.minimum(R_,2*B_)-1.6*G_-14)/62,0,1)
ves=np.zeros((H,W),np.uint8);cv2.fillPoly(ves,[(np.float32([[225,395],[352,340],[352,560],[445,640],[450,1000],[462,1030],[440,1040],[150,1050],[150,900],[185,600]])*3.2).astype(np.int32)],1)
t=np.where((ves>0)&~nb,0,t);c=np.where((t>.02)[...,None],(a-bg*t[...,None])/np.maximum(1-t,.15)[...,None],c);al=np.minimum(al,np.clip((1-t-.2)/.7,0,1))
# contorno do manto onde a imagem cortou reto
y=np.arange(H)/3.2
def curva(P):P=np.array(P,float);return cv2.GaussianBlur(np.interp(y,P[:,0],P[:,1]).reshape(-1,1).astype(np.float32),(1,271),45).ravel()
L=curva([(700,-6),(742,2),(790,13),(850,9),(910,15),(960,6),(1000,0),(1010,-6)])
R=curva([(395,1086),(412,1073),(470,1067),(560,1057),(660,1062),(760,1050),(860,1058),(960,1053),(1050,1063),(1092,1068),(1110,1086)])
X=np.arange(W)[None]/3.2;e=np.minimum(X-L[:,None],R[:,None]-X)
c*=np.clip((e-3.2)/1.2+.12,.12,1)[...,None]*np.where(e<12,.82+.18*np.clip((e-3)/9,0,1),1)[...,None]
al*=np.clip(e*1.6+.5,0,1)
o=np.dstack([c.clip(0,255),al*255]).astype(np.uint8);cv2.imwrite('sfc_cut.png',o)
ys,xs=np.where(al>.5);print(xs.min()/3.2,xs.max()/3.2,ys.min()/3.2,ys.max()/3.2)
m=al[...,None];v=c.clip(0,255)*m+np.array([40,46,34])*(1-m);cv2.imwrite('z.png',cv2.resize(v,(1080,1350),interpolation=3))
cv2.imwrite('z2.png',np.vstack([np.hstack([v[1000:1900,1250:2150],v[2650:3550,650:1550]]),np.hstack([v[3400:4300,1900:2800],v[1900:2800,2556:3456]])]))
