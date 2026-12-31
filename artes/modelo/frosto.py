# aproxima o rosto do Frei Gilson da foto: rosto mais redondo, nariz mais largo, barba rente, Tau no bone
import cv2,numpy as np
s=cv2.imread('fgn_cut.png',-1).astype(np.float32);S=s.shape[1]/2160;X0,Y0,W,H=600,20,460,520
r=[int(v*S) for v in(X0,Y0,W,H)];c=s[r[1]:r[1]+r[3],r[0]:r[0]+r[2]].copy();h,w=c.shape[:2]
yy,xx=np.mgrid[0:h,0:w].astype(np.float32);x=xx/S+X0;y=yy/S+Y0;mx=x.copy();my=y.copy()
g=lambda cx,cy,a,b:np.exp(-(((x-cx)/a)**2+((y-cy)/b)**2))
def alarga(cx,cy,a,b,kx,ky=0):   # aumenta em volta do ponto
    global mx,my;k=g(cx,cy,a,b);mx-=(x-cx)*kx*k;my-=(y-cy)*ky*k
def empurra(cx,cy,a,b,dx,dy):
    global mx,my;k=g(cx,cy,a,b);mx-=dx*k;my-=dy*k
empurra(748,408,40,46,-15,7);empurra(918,392,42,50,17,8)      # maxilar mais largo
empurra(790,440,34,26,-8,7);empurra(872,440,38,30,10,7)      # queixo redondo
alarga(850,318,30,30,.24,.10)                                   # nariz
alarga(838,366,60,22,.09,.04)                                   # sorriso
c=cv2.remap(c,(mx-X0)*S,(my-Y0)*S,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
b=c[...,:3];lum=b.mean(2);pele=np.clip((lum-105)/40,0,1)*np.clip((b[...,2]-b[...,0]-25)/25,0,1)
# barba rente: faixa em volta da boca e do maxilar, chapada
ell=lambda cx,cy,a,d:((x-cx)/a)**2+((y-cy)/d)**2
def reg(P,sg):
    z=np.zeros((h,w),np.uint8);cv2.fillPoly(z,[np.int32([[(a-X0)*S,(d-Y0)*S] for a,d in P])],255,cv2.LINE_AA);return cv2.GaussianBlur(z/255.,(0,0),sg)[...,None].astype(np.float32)
k=reg([(737,296),(752,298),(768,318),(766,350),(752,366),(739,350)],3);tom=np.float32(np.median(b[int(300*S)-int(Y0*S):int(312*S)-int(Y0*S),int(785*S)-int(X0*S):int(800*S)-int(X0*S)].reshape(-1,3),0));b[:]=b*(1-k)+tom*k   # tira o vinco da bochecha
pele=np.clip((lum-85)/35,0,1)*np.clip((b[...,2]-b[...,0]-18)/22,0,1)
barba=((ell(832,322,106,138)<1.0)&(y>376)&~(ell(838,340,92,80)<1))|((ell(845,349,50,8)<1)&(y<352))
bm=cv2.GaussianBlur(barba.astype(np.float32),(0,0),2)[...,None]*pele[...,None];b[:]=b*(1-bm)+np.minimum(b,tom*np.float32([.80,.82,.87]))*bm
# sombra da aba sobre os olhos, chapada como na foto
sb=reg([(730,180),(940,180),(940,296),(922,303),(896,298),(872,284),(857,264),(846,266),(828,284),(800,294),(772,292),(748,280),(730,262),(724,246),(724,200)],1.6)
b[:]=b*(1-sb)+np.minimum(b,tom*np.float32([.56,.61,.70]))*sb
# Tau bordado
o=np.zeros((h,w),np.uint8);cx,cy=838,98;P=lambda *q:tuple(int(round(v)) for v in((q[0]-X0)*S,(q[1]-Y0)*S));L=lambda t:max(1,int(round(t*S)))
cv2.ellipse(o,P(cx,cy),(L(25),L(24)),6,0,360,255,L(3.2),cv2.LINE_AA)
cv2.line(o,P(cx-13,cy-9),P(cx+14,cy-7),255,L(5.5),cv2.LINE_AA);cv2.line(o,P(cx+.5,cy-8),P(cx-1,cy+14),255,L(5.5),cv2.LINE_AA)
om=(o/255.)[...,None];b[:]=b*(1-om)+np.float32([70,130,205])*om
s[r[1]:r[1]+r[3],r[0]:r[0]+r[2]]=c;cv2.imwrite('fgr_cut.png',s.clip(0,255).astype(np.uint8))
f=lambda v:cv2.resize(v,(int(v.shape[1]*1000/v.shape[0]),1000),interpolation=3)
al=c[...,3:]/255.;v=b*al+np.float32([223,235,238])*(1-al)
ph=cv2.imread('/root/.claude/uploads/280b453a-49d4-5e53-824c-14c18f8030d0/64fabd95-image.jpg')[640:1000,150:500]
cv2.imwrite('z4.png',np.hstack([f(ph.astype(np.float32)),f(v)]).clip(0,255))
