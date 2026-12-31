import cv2,numpy as np
# traco nanquim marrom, dois tons chapados por cor
s=cv2.imread('fgp_cut.png',-1);H,W=s.shape[:2];al=s[...,3]/255.;b=s[...,:3].copy();b[al<.05]=(20,24,30)
h,w=H//2,W//2;q=cv2.resize(b,(w,h),interpolation=3);qa=cv2.resize(al,(w,h),interpolation=3)
for _ in range(6):q=cv2.bilateralFilter(q,9,26,8)
hx=lambda c:np.float32([int(c[i:i+2],16) for i in(5,3,1)])
L=cv2.cvtColor(q.astype(np.float32)/255,cv2.COLOR_BGR2LAB);l,A,B=cv2.split(L);U=1.6;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);X=xx/U;Y=yy/U
ch=np.hypot(A,B)
def ell(x,y,a,c):return ((X-x)/a)**2+((Y-y)/c)**2<1
def poly(P):
    z=np.zeros((h,w),np.uint8);cv2.fillPoly(z,[np.int32(np.float32(P)*U)],1);return z>0
face1=poly([(340,85),(488,85),(490,190),(456,226),(450,262),(420,276),(362,232),(340,180)]);face2=ell(660,190,92,112)&(Y<292)
hand=poly([(306,384),(372,378),(414,388),(414,420),(380,450),(312,478),(300,440)])|poly([(742,278),(842,300),(838,344),(742,300)])|poly([(664,560),(700,508),(830,480),(900,500),(900,560),(830,600),(740,616),(670,606)])|poly([(225,1235),(320,1235),(320,1300),(225,1300)])|poly([(425,1210),(515,1210),(515,1260),(425,1260)])
skin=(face1|face2|hand)&(ch>17)&(l>26)
lab=np.zeros((h,w),np.int32);PAL=[hx('#2a1d1a')]
def area(m,cor,som,lim,luz=None,ll=0):
    i=len(PAL);PAL.extend([hx(cor),hx(som)]);lab[m]=np.where(l[m]>lim,i,i+1)
    if luz:PAL.append(hx(luz));lab[m&(l>ll)]=i+2
m=qa>.4;dk=l<8.5
esc=poly([(262,268),(312,196),(470,196),(560,250),(528,360),(530,1160),(318,1165),(318,620),(330,470),(300,300)])
marrom=m&(ch>9)&~skin
area(marrom,'#b98a5c','#8c6240',36)                              # habito
area(marrom&(l<27.5),'#6a4334','#4c2e25',17.5)                    # escapulario
pt=m&(ch<=9)&~skin
area(pt,'#4a4141','#332b2b',14.5)                               # batina
area(pt&(l>34),'#cfc8b8','#8d867a',58)                         # metal, colarinho
liv=m&poly([(655,560),(700,435),(725,440),(690,555)])&(l>45);area(liv,'#eee3cb','#cdbf9f',70)
area(skin&m,'#dfb193','#b98268',50)
area(skin&(l<40),'#8f5c48','#6e4234',33)
dente=(face1|face2)&(l>74)&(ch<26)&poly([(395,170),(465,170),(465,205),(395,205),(395,170)])|((l>66)&(ch<30)&poly([(612,228),(676,228),(676,250),(612,250)]));area(dente,'#f6f0e2','#f6f0e2',0)
fz=face1|face2
bone=m&(l>40)&poly([(574,146),(596,110),(618,88),(662,72),(714,96),(742,140),(738,188),(724,172),(712,155),(690,149),(660,127),(632,114),(602,121)]);area(bone,'#eee3cb','#bfae8c',66)
cab=m&(l>12)&(ch<30)&poly([(702,152),(722,166),(737,192),(712,210),(700,175)]);area(cab,'#8f867c','#6b625a',38)
col=m&(l>40)&poly([(630,294),(677,294),(682,332),(630,336)]);area(col,'#f3eee0','#f3eee0',0)
cal=pt&(Y>622);area(cal,'#3d3434','#2f2626',11.8);area(cal&(Y>1190)&(l>34),'#8d867a','#8d867a',0)
lab[m&dk]=0;lab[m&fz&(l<17)]=0
def suave(sg,ids):
    acc=np.full((H,W),-1,np.float32);o=np.zeros((H,W),np.int32)
    for i in ids:
        z=(lab==i).astype(np.float32)
        if z.max()==0:continue
        g=cv2.GaussianBlur(cv2.resize(z,(W,H),interpolation=cv2.INTER_LINEAR),(0,0),sg)*(1.12 if i==0 else 1);k=g>acc;o[k]=i;acc[k]=g[k]
    return o
o1=suave(6.5,range(len(PAL)));o2=suave(2.9,range(len(PAL)))
fm=cv2.resize((fz|hand).astype(np.uint8),(W,H),interpolation=0)>0;o=np.where(fm,o2,o1)
# tira pontinhos soltos
for i in range(1,len(PAL)):
    n,lb,st,_=cv2.connectedComponentsWithStats((o==i).astype(np.uint8));lim=260 if False else 500
    ruim=np.isin(lb,[j for j in range(1,n) if st[j,4]<lim]);o[ruim&~fm]=0
im=np.array(PAL,np.float32)[o]
# contorno de fora grosso, com espessura variando
r=np.random.default_rng(6);ns=cv2.resize(cv2.GaussianBlur(r.normal(0,1,(54,44)).astype(np.float32),(0,0),1.6),(W,H),interpolation=2);ns/=ns.std()
am=(al>.5).astype(np.uint8);P=60;am=cv2.copyMakeBorder(am,P,P,P,P,cv2.BORDER_CONSTANT);do=cv2.distanceTransform(1-am,cv2.DIST_L2,5)[P:-P,P:-P];di=cv2.distanceTransform(am,cv2.DIST_L2,5)[P:-P,P:-P]
wd=9+2.6*ns;aa=np.clip(wd-do+.5,0,1);e=np.clip(5-di+.5,0,1)[...,None];im=im*(1-e)+PAL[0]*e;im=np.where((al>.5)[...,None],im,PAL[0])
im=cv2.GaussianBlur(im,(0,0),1.1);cv2.imwrite('fgp_nq.png',np.dstack([im,aa*255]).clip(0,255).astype(np.uint8))
v=im*aa[...,None]+hx('#eeebdf')*(1-aa[...,None])
cv2.imwrite('z.png',np.hstack([cv2.resize(v,(960,1200),interpolation=3),cv2.resize(v[:1500,900:2650],(1400,1200),interpolation=3)]).astype(np.uint8))
