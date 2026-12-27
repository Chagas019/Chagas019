# vetoriza o desenho: cores chapadas -> curvas (SVG)
import cv2,numpy as np,vtracer,re,sys
KB,KF=int(sys.argv[1]),int(sys.argv[2])
tr=lambda i,o,**k:vtracer.convert_file(i,o,vtracer.Config(**k))
s=cv2.imread('fgp_cut.png',-1);T=cv2.imread('fgp_tr.png',-1);al=T[...,3];H,W=al.shape;m=al>=128
b=s[...,:3].copy();b[s[...,3]<128]=(14,16,18)
h,w=H//2,W//2;q=cv2.resize(b,(w,h),interpolation=cv2.INTER_AREA)
for _ in range(3):q=cv2.bilateralFilter(q,9,24,5)
f=q.astype(np.float32)                                  # reforca linhas: escuro fica mais escuro
fb=f+.8*(f-cv2.GaussianBlur(f,(0,0),5))+.2*(f-cv2.GaussianBlur(f,(0,0),14))
f0=cv2.resize(b,(w,h),interpolation=cv2.INTER_AREA);f0=cv2.bilateralFilter(f0,7,14,3).astype(np.float32);ff=f0+.55*(f0-cv2.GaussianBlur(f0,(0,0),2.5))
mm=cv2.resize(al,(w,h),interpolation=cv2.INTER_AREA)>=128;R=np.random.default_rng(1)
yy,xx=np.mgrid[0:h,0:w];X=xx/1.6;Y=yy/1.6
rosto=((((X-421)/100)**2+((Y-150)/125)**2<1)|(((X-658)/104)**2+((Y-195)/125)**2<1))&mm
def poly(P):
    z=np.zeros((h,w),np.uint8);cv2.fillPoly(z,[np.int32(np.float32(P)*1.6)],1);return z>0
rosto|=mm&(poly([(306,384),(372,378),(414,388),(414,420),(380,450),(312,478),(300,440)])|poly([(742,278),(842,300),(838,344),(742,300)])|poly([(664,560),(700,508),(830,480),(900,500),(900,560),(830,600),(740,616),(670,606)])|poly([(225,1235),(320,1235),(320,1300),(225,1300)])|poly([(425,1210),(515,1210),(515,1260),(425,1260)]))
f=np.where(rosto[...,None],ff,fb).clip(0,255)/255;L=cv2.cvtColor(f,cv2.COLOR_BGR2LAB)
Tm=cv2.resize(cv2.medianBlur(T[...,:3],7),(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)
v=np.zeros((h,w,3),np.uint8)
def zona(z,k,sg,lw):
    P=L[z];P=P[R.integers(0,len(P),50000)]*np.float32([lw,1,1]);_,_,C=cv2.kmeans(P,k,None,(3,60,.2),4,cv2.KMEANS_PP_CENTERS)
    d=np.stack([((L*np.float32([lw,1,1])-c)**2).sum(2) for c in C]);l0=d.argmin(0);g=np.stack([cv2.GaussianBlur((l0==i).astype(np.float32),(0,0),sg) for i in range(k)]);lb=g.argmax(0)
    cor=[np.median(Tm[z&(lb==i)],0) if (z&(lb==i)).sum()>50 else np.zeros(3) for i in range(k)]
    for i in range(k):
        if C[i][0]/lw<11:cor[i]=np.float32([13,15,17])
        v[z&(lb==i)]=cor[i]
zona(mm&~rosto,KB,1.7,1.0);zona(rosto,KF,.9,1.0)
col=poly([(628,292),(680,292),(684,336),(628,340)])&mm&(v.min(2)>120);v[col]=(222,234,240)
print([tuple(int(c) for c in u[::-1]) for u in np.unique(v[mm&~rosto],axis=0)])
vv=v.astype(np.float32);dd=np.abs(vv-np.float32([42,73,120])).max(2);man=mm&~rosto&(dd<16);v[man]=(76,118,168)     # manga mais clara que o fundo
v=cv2.resize(v,(W,H),interpolation=0);v=cv2.medianBlur(v,5);v[~m]=(255,0,255);cv2.imwrite('vq.png',v)
tr('vq.png','vq.svg',hierarchical='stacked',mode='spline',filter_speckle=7,color_precision=8,layer_difference=1,corner_threshold=70,length_threshold=6,splice_threshold=50,path_precision=1)
t=open('vq.svg').read();ps=re.findall(r'<path [^>]*/>',t)
keep=[p for p in ps if not re.search(r'fill="#F[EF]0[01]F[EF]"',p,re.I)]
# contorno externo: silhueta vetorial usada como recorte e linha escura
z=(cv2.GaussianBlur(al,(0,0),3)>127).astype(np.uint8)*255;cv2.imwrite('vs.png',np.dstack([255-z]*3))
tr('vs.png','vs.svg',clustering='binary',mode='spline',filter_speckle=20,corner_threshold=70,length_threshold=6,path_precision=1)
sil=[(d,"") for d in re.findall(r"<path d=\"([^\"]+)\"",open("vs.svg").read())]
print(len(ps),len(keep),len(sil))
cp=''.join(f'<path d="{d}" transform="{tr}" {{}}/>' for d,tr in sil)
svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="1080" height="1350"><defs><clipPath id="c">{cp.format(*["clip-rule=\'evenodd\'"]*len(sil))}</clipPath></defs>{cp.format(*["fill=\'#14100e\' stroke=\'#14100e\' stroke-width=\'9\' stroke-linejoin=\'round\'"]*len(sil))}<g clip-path="url(#c)">{"".join(keep)}</g></svg>'
open('fgp_vetor.svg','w').write(svg);print(len(svg)//1024,'KB')

open('vt.html','w').write('<body style="margin:0;background:#7a5238">'+svg.replace('width="1080" height="1350"','width="2160" height="2700"'))
