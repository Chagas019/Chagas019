# vetoriza os acolitos
import cv2,numpy as np,vtracer,re
tr=lambda i,o,**k:vtracer.convert_file(i,o,vtracer.Config(**k))
s=cv2.imread('aco_cut.png',-1);H0,W0=s.shape[:2]
b=s[...,:3].astype(np.float32);al=s[...,3];INK=np.float32([24,29,42])
fg=(al>127).astype(np.uint8);dt=cv2.distanceTransform(fg,cv2.DIST_L2,5)
rosa=(b[...,0]-b[...,1]>14)&(b[...,2]-b[...,1]>25)&(dt<13);b[rosa]=INK;b[fg==0]=INK
b=cv2.bilateralFilter(b,7,16,3);b=cv2.bilateralFilter(b,7,14,3)
# vermelho mais fechado, dourado mais ocre
L=cv2.cvtColor(b.clip(0,255)/255,cv2.COLOR_BGR2LAB);hue=np.degrees(np.arctan2(L[...,2],L[...,1]));C=np.hypot(L[...,1],L[...,2])
r=np.clip((C-24)/14,0,1)*np.clip((46-hue)/8,0,1);o=np.clip((C-28)/14,0,1)*np.clip((hue-64)/8,0,1)
yy,xx=np.mgrid[0:H0,0:W0]
rosto=(((xx-770)/150)**2+((yy-450)/190)**2<1)|(((xx-1395)/160)**2+((yy-520)/185)**2<1);r=r*(1-cv2.GaussianBlur((rosto&(yy<np.where(xx<1080,585,690))).astype(np.float32),(0,0),3))
pele=rosto|((xx>560)&(xx<900)&(yy>230)&(yy<590))|((xx>1230)&(xx<1560)&(yy>330)&(yy<690));tinta=((C<20)&(L[...,0]<34)&(r<.3))|((hue<48)&(C>4)&(L[...,0]<27)&~pele)
L[...,1]=L[...,1]*(1-r)+1.5*r;L[...,2]=L[...,2]*(1-.22*o)*(1-r)+1.0*r;L[...,0]=L[...,0]*(1-r)+r*np.where(L[...,0]>17,17+(L[...,0]-17)*.40,L[...,0])-3*o   # batina preta: carvao em dois tons
body_ink=cv2.cvtColor(np.float32([[INK/255]]),cv2.COLOR_BGR2LAB)[0,0]
W,H=3456,4320;w,h=W//2,H//2
L=cv2.resize(L,(w,h),interpolation=cv2.INTER_CUBIC);m=cv2.resize(al,(w,h),interpolation=cv2.INTER_AREA)>=128;e=w/W0
X,Y=np.mgrid[0:h,0:w][::-1]/e
box=lambda x0,y0,x1,y1:(X>x0)&(X<x1)&(Y>y0)&(Y<y1)
fino=m&(box(460,20,830,680)|box(660,270,910,620)|box(1255,360,1540,770)|box(500,790,800,1100)|box(1250,740,1530,1470)|box(1240,2500,1560,2690))
tk=(cv2.resize(tinta.astype(np.float32),(w,h),interpolation=cv2.INTER_LINEAR)>.5)&(~fino|(Y>700));L[tk]=body_ink
v=np.zeros((h,w,3),np.uint8);R=np.random.default_rng(1)
def zona(z,k,sg):
    P=L[z];P=P[R.integers(0,len(P),50000)];_,_,Q=cv2.kmeans(P,k,None,(3,50,.2),3,cv2.KMEANS_PP_CENTERS)
    l0=np.stack([((L-c)**2).sum(2) for c in Q]).argmin(0);lb=np.stack([cv2.GaussianBlur((l0==i).astype(np.float32),(0,0),sg) for i in range(k)]).argmax(0)
    cor=(cv2.cvtColor(Q[None],cv2.COLOR_LAB2BGR)[0]*255).clip(0,255)
    for i in range(k):v[z&(lb==i)]=INK if Q[i][0]<19 else cor[i]
zona(m&~fino,12,1.8);zona(fino,30,.8)
v=cv2.medianBlur(cv2.resize(v,(W,H),interpolation=0),5);A=cv2.resize(al,(W,H),interpolation=cv2.INTER_CUBIC);v[A<128]=(255,0,255);cv2.imwrite('vq.png',v)
tr('vq.png','vq.svg',hierarchical='stacked',mode='spline',filter_speckle=9,color_precision=8,layer_difference=1,corner_threshold=70,length_threshold=6,splice_threshold=50,path_precision=1)
ps=re.findall(r'<path [^>]*/>',open('vq.svg').read());keep=[p for p in ps if not re.search(r'fill="#F[EF]0[01]F[EF]"',p,re.I)]
z=(cv2.GaussianBlur(A,(0,0),3)>127).astype(np.uint8)*255;cv2.imwrite('vs.png',np.dstack([255-z]*3))
tr('vs.png','vs.svg',clustering='binary',mode='spline',filter_speckle=20,corner_threshold=70,length_threshold=6,path_precision=1)
S=re.findall(r'<path [^>]*/>',open('vs.svg').read());g=lambda ex:''.join(re.sub(r'fill="[^"]*"',ex,p) for p in S)
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="1080" height="1350"><defs><clipPath id="c">{g("clip-rule=\'evenodd\'")}</clipPath></defs>{g("fill=\'#2a1d18\' stroke=\'#2a1d18\' stroke-width=\'10\' stroke-linejoin=\'round\'")}<g clip-path="url(#c)">{"".join(keep)}</g></svg>'
open('aco_vetor.svg','w').write(svg);print(len(ps),len(S),len(svg)//1024,'KB')
