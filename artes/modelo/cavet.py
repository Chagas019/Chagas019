# Carlo do wallpaper: tira a aureola e o ostensorio, vetoriza (coordenadas da fonte)
import cv2,numpy as np,vtracer,re
s=cv2.imread('carlo.png',-1);X0,Y0,X1,Y1=600,40,1520,1460
c=s[Y0:Y1,X0:X1];b=c[...,:3].copy();al=c[...,3].copy();h,w=al.shape;yy,xx=np.mgrid[Y0:Y1,X0:X1]
B,G,R=[b[...,i].astype(int) for i in range(3)]
# aureola: amarelo claro ligado ao fundo, na altura da cabeca
am=((G-B>38)&(G>125)&(R-G<75)|(al<128))&(yy<545)
pr=np.zeros((h,w),np.uint8);cv2.fillPoly(pr,[np.int32([(968,250),(1000,215),(1070,195),(1140,200),(1166,250),(1186,330),(1180,385),(1152,425),(1146,480),(1165,560),(960,560),(985,480),(984,440),(955,385),(950,330)])-[X0,Y0]],1)
am=am&(pr==0)|(al<128)
n,l,st,_=cv2.connectedComponentsWithStats(am.astype(np.uint8),connectivity=4)
big=np.isin(l,[i for i in range(1,n) if st[i,4]>250])
keep=(~big)&(al>127);keep=cv2.morphologyEx(keep.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
n,l,st,_=cv2.connectedComponentsWithStats(keep,connectivity=4);keep=(l==1+st[1:,4].argmax());keep&=~((yy>425)&(yy<515)&((xx<936)|(xx>1192)|((yy<482)&((xx<953)|(xx>1178)))))
print('fig',keep.sum())
# camisa limpa no lugar do ostensorio
q=(xx>905)&(xx<1215)&(yy>636)&(yy<1140);cm=np.median(b[(yy>608)&(yy<634)&(xx>1110)&(xx<1180)],0);print(cm);b[q]=cm
S=3;b[~keep]=(20,16,14)
b=cv2.resize(b,None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC);b=cv2.bilateralFilter(b,9,30,5);b=cv2.bilateralFilter(b,9,24,5)
m=cv2.GaussianBlur(cv2.resize(keep.astype(np.float32),None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC),(0,0),2.4)>.5
f=b.astype(np.float32);f=(f+.5*(f-cv2.GaussianBlur(f,(0,0),5))).clip(0,255)
L=cv2.cvtColor(f/255,cv2.COLOR_BGR2LAB);P=L[m];P=P[np.random.default_rng(1).integers(0,len(P),50000)]
_,_,C=cv2.kmeans(P,26,None,(3,50,.2),3,cv2.KMEANS_PP_CENTERS)
l0=np.stack([((L-k)**2).sum(2) for k in C]).argmin(0);lb=np.stack([cv2.GaussianBlur((l0==i).astype(np.float32),(0,0),2) for i in range(26)]).argmax(0)
cor=(cv2.cvtColor(C[None],cv2.COLOR_LAB2BGR)[0]*255).clip(0,255);cor[C[:,0]<16]=(20,16,18)
v=cor[lb].astype(np.uint8);v[~m]=(255,0,255);cv2.imwrite('vq.png',v)
vtracer.convert_file('vq.png','vq.svg',vtracer.Config(hierarchical='stacked',mode='spline',filter_speckle=8,color_precision=8,layer_difference=1,corner_threshold=70,length_threshold=6,splice_threshold=50,path_precision=1))
ps=[p for p in re.findall(r'<path [^>]*/>',open('vq.svg').read()) if not re.search(r'fill="#F[EF]0[01]F[EF]"',p,re.I)]
cv2.imwrite('vs.png',np.dstack([np.where(m,0,255).astype(np.uint8)]*3))
vtracer.convert_file('vs.png','vs.svg',vtracer.Config(clustering='binary',mode='spline',filter_speckle=20,corner_threshold=70,length_threshold=6,path_precision=1))
Z=re.findall(r'<path [^>]*/>',open('vs.svg').read());g=lambda e:''.join(re.sub(r'fill="[^"]*"',e,p) for p in Z)
H,W=v.shape[:2]
open('ca_vetor.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><defs><clipPath id="c">{g("")}</clipPath></defs>{g("fill=\'#120f10\' stroke=\'#120f10\' stroke-width=\'9\' stroke-linejoin=\'round\'")}<g clip-path="url(#c)">{"".join(ps)}</g></svg>')
print(len(ps),W,H)
