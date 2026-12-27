# redesenho: imagem -> cores chapadas + traco de nanquim (trabalha em 2250x4000)
import cv2,numpy as np
a=cv2.resize(cv2.imread('ref_carlo.jpg'),(2250,4000),interpolation=cv2.INTER_LANCZOS4);H,W=a.shape[:2];k=2
from PIL import Image,ImageDraw,ImageFont
O=np.array([240,2600])
def poly(p):m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.int32(np.array(p)+O)],255);return m
def texto(t,cor,quad,fonte):  # escreve em perspectiva no papel
    global r
    f=ImageFont.truetype(fonte,200);x0,y0,x1,y1=f.getbbox(t);im=Image.new('L',(x1-x0,y1-y0));ImageDraw.Draw(im).text((-x0,-y0),t,255,f);im=np.array(im)
    M=cv2.getPerspectiveTransform(np.float32([[0,0],[im.shape[1],0],[im.shape[1],im.shape[0]],[0,im.shape[0]]]),np.float32(quad)+np.float32(O))
    m=cv2.warpPerspective(im,M,(W,H),flags=cv2.INTER_AREA)[...,None]/255.;r=r*(1-m)+np.array(cor)*m
FJ='ft/anton.ttf'
LN=[(112,164),(200,177),(285,196),(370,216),(450,241),(540,276),(620,312),(700,354),(780,382),(860,377),(940,352),(1000,331),(1110,305),(1220,284),(1412,270)]
lim=poly([(x,y-34) for x,y in LN]+[(x,y+9) for x,y in LN[::-1]])|poly([(590,974),(854,1044),(856,1100),(700,1062),(590,1012)])|poly([(864,1000),(1096,962),(1096,995),(864,1032)])|poly([(105,132),(292,172),(292,198),(105,162)])|poly([(616,284),(700,322),(790,344),(908,334),(908,360),(850,376),(760,378),(690,364),(616,316)])|poly([(1222,246),(1416,240),(1416,265),(1222,274)])|poly([(995,1196),(1128,1165),(1130,1200),(1000,1236)])|poly([(890,838),(1392,738),(1392,800),(893,898)])
a=cv2.inpaint(a,cv2.dilate(lim,np.ones((5,5))),7,cv2.INPAINT_TELEA)
fx=poly([(490,1117),(560,1130),(640,1176),(700,1234),(765,1262),(860,1248),(984,1212),(984,1244),(860,1284),(765,1300),(690,1272),(620,1212),(550,1166),(490,1150)]);a[fx>0]=(30,26,26)
yy,xx=np.mgrid[:H,:W].astype(np.float32)
el=lambda x,y,rx,ry:((xx/k-x)/rx)**2+((yy/k-y)/ry)**2<1
sf0=lambda m,s:cv2.GaussianBlur(m.astype(np.float32),(0,0),s)
def smooth(im,n,sc,ms):
    s=cv2.fastNlMeansDenoisingColored(im,None,4,6,5,13)
    for _ in range(n):s=cv2.bilateralFilter(s,11,sc,7)
    return cv2.pyrMeanShiftFiltering(s,7,ms) if ms else s
def tone(im,g):  # abre as sombras
    l=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32);v=l[...,0]/255;w=255*v**g
    r=np.clip((w+8)/(l[...,0]+8),1,1.9)[...,None];l[...,1:]=128+(l[...,1:]-128)*np.clip(r,1,1.45);l[...,0]=w
    return cv2.cvtColor(np.clip(l,0,255).astype(np.uint8),cv2.COLOR_LAB2BGR)
lum=cv2.GaussianBlur(cv2.cvtColor(a,cv2.COLOR_BGR2GRAY),(0,0),2)
ycc=cv2.cvtColor(cv2.GaussianBlur(a,(0,0),4),cv2.COLOR_BGR2LAB).astype(int)
face=el(615,1005,150,245)&(yy/k>830)
det=el(550,972,62,30)|el(683,975,62,30)|el(608,1108,68,28)
hair=el(625,845,225,190)&~(face&(lum>62))&(yy/k<1010)&(cv2.absdiff(a,cv2.GaussianBlur(a,(0,0),30)).max(2)>=0)
neon=(lum>150)&(yy/k<800)
bg=np.zeros((H,W),bool);bgl=(yy/k<1040)&~el(620,960,245,300)
soft=smooth(a,4,26,13);fine=smooth(a,2,14,0);hr=smooth(tone(a,.62),2,20,8);cl=tone(soft,.74)
def km(im,m,n):
    lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB).astype(np.float32);d=lab[m]
    r=d[np.random.default_rng(1).choice(len(d),min(70000,len(d)),False)]
    _,_,c=cv2.kmeans(r,n,None,(3,30,.5),2,cv2.KMEANS_PP_CENTERS)
    o=np.empty(len(d),int)
    for i in range(0,len(d),300000):o[i:i+300000]=((d[i:i+300000,None]-c[None])**2).sum(2).argmin(1)
    return cv2.cvtColor(np.clip(c,0,255).astype(np.uint8)[None],cv2.COLOR_LAB2BGR)[0][o]
q=np.zeros_like(a);done=np.zeros((H,W),bool)
fb=tone(cv2.GaussianBlur(soft,(0,0),5),.86);fd=tone(fine,.86)
for im,m,n in((fd,det,14),(fb,face&~hair,7),(cl,np.ones((H,W),bool),30)):
    m=m&~done;q[m]=km(im,m,n);done|=m
q=cv2.medianBlur(q,7);d2=cv2.erode(det.astype(np.uint8),np.ones((9,9)))>0
h=cv2.cvtColor(q,cv2.COLOR_BGR2HSV).astype(np.float32);h[...,1]*=1.12
hc=el(625,845,215,185)&(yy/k<985)&~el(615,1005,150,215)  # cabelo castanho
hl=cv2.cvtColor(tone(fine,.6),cv2.COLOR_BGR2GRAY);hl=cv2.GaussianBlur(hl,(0,0),2.2)
rg=((xx/k-625)/1)**2;st=cv2.cvtColor(a,cv2.COLOR_BGR2HSV);top=(el(625,865,196,186)&hc)|(el(622,880,232,222)&(yy/k<905)&(yy/k>672)&(hl>30)&~face)
lv=np.digitize(hl,[34,58,84,112]);pal=np.array([(16,14,20),(22,28,46),(30,42,72),(44,62,102),(66,92,142)],np.uint8)
hb=pal[lv];w=sf0(top,5)[...,None]
q=cv2.cvtColor(np.clip(h,0,[179,255,255]).astype(np.uint8),cv2.COLOR_HSV2BGR)
q=(q*(1-w)+hb*w).astype(np.uint8)
tz=el(608,1106,58,22);th=cv2.cvtColor(q,cv2.COLOR_BGR2GRAY);w2=(sf0(tz&(th>118)&(q[...,2].astype(int)-q[...,1]<75),2)*.6)[...,None];q=(q*(1-w2)+np.array([222,232,240])*w2).astype(np.uint8)
gr=lambda im:cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)/255
def lin(im,sg,t,w):
    g=gr(im);D=cv2.GaussianBlur(g,(0,0),sg)-cv2.GaussianBlur(g,(0,0),sg*1.65);return np.clip((-D-t)/w,0,1)
L=lin(cl,3.6,.013,.012);Lf=lin(tone(fine,.86),2.6,.011,.012)
sf=lambda m,s=10:cv2.GaussianBlur(m.astype(np.float32),(0,0),s)
L=L*(1-sf(face))+Lf*sf(face);L*=1-.9*sf(bgl,14)*(1-sf(lum>90,12))
b=(L>.35).astype(np.uint8);n,lb,st,_=cv2.connectedComponentsWithStats(b);kp=st[:,4]>260;kp[0]=False
L*=cv2.dilate(kp[lb].astype(np.uint8),np.ones((7,7)))
r=q*(1-L[...,None])+np.array([20,14,16],np.float32)*L[...,None]
r=cv2.GaussianBlur(r,(0,0),1.1)
texto('SÃO CARLO ACUTIS',(26,20,22),[(902,833),(1386,750),(1386,801),(902,888)],FJ)
texto('EDIÇÃO ESPECIAL',(215,220,222),[(800,1262),(974,1217),(974,1238),(800,1286)],FJ)
texto('PADROEIRO DOS INTERNAUTAS',(40,34,36),[(597,981),(850,1047),(850,1071),(597,1004)],FJ)
texto('HERÓI DA JUVENTUDE',(40,34,36),[(868,1003),(1090,966),(1090,990),(868,1029)],FJ)
m=np.zeros((H,W),np.uint8);cv2.polylines(m,[np.int32(np.array(LN)+O)],False,255,4,cv2.LINE_AA);m=m[...,None]/255.;r=r*(1-m)+np.array([26,20,22])*m
fs=ImageFont.truetype('cg.ttf',64);im=Image.new('L',(620,110));ImageDraw.Draw(im).text((10,10),'chagas_criativo',255,fs);x0,y0,x1,y1=im.getbbox();im=im.crop((x0,y0,x1,y1)).rotate(-79,expand=True,resample=3)
m=np.zeros((H,W),np.float32);im=np.array(im);cx,cy=1828,2900;m[cy-im.shape[0]//2:cy-im.shape[0]//2+im.shape[0],cx-im.shape[1]//2:cx-im.shape[1]//2+im.shape[1]]=im/255.
r=r*(1-m[...,None])+np.array([235,240,244])*m[...,None];cv2.imwrite('rd0.png',np.clip(r,0,255).astype(np.uint8))
R=r.astype(np.uint8);z=cv2.resize(R,(900,1600),interpolation=3);f=R[1300:2560,740:1760];p=R[2600:3960,240:1760]
rs=lambda i:cv2.resize(i,(int(i.shape[1]*1600/i.shape[0]),1600),interpolation=3)
cv2.imwrite('z.png',np.hstack([z,rs(f)]));cv2.imwrite('z2.png',R[2300:3960,240:2250])
