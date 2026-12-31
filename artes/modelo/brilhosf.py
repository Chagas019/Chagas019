import cv2,numpy as np,math,subprocess,sys
from multiprocessing import Pool
cv2.setNumThreads(1)
S=cv2.imread('../carta-sagrada-familia-na-mao-4k.jpg');W,H=1080,1350;k=W/1600
S=cv2.resize(S,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
Q=(np.float32([[355.5,284],[864,275.5],[898,999],[365.5,1016]])-[120,0]).astype(np.float32)*1.125
CW,CH=600,838
M=cv2.getPerspectiveTransform(Q,np.float32([[0,0],[CW,0],[CW,CH],[0,CH]]))
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);d=M[2,0]*xx+M[2,1]*yy+M[2,2]
U=(M[0,0]*xx+M[0,1]*yy+M[0,2])/d;V=(M[1,0]*xx+M[1,1]*yy+M[1,2])/d
U=U.astype(np.float32);V=V.astype(np.float32);r=24;qx=np.abs(U-CW/2)-CW/2+r;qy=np.abs(V-CH/2)-CH/2+r
sd=np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-r
MK=np.clip(-(sd+2.0)/1.6+.5,0,1)
L=S@np.float32([.114,.587,.299]);sat=S.max(2)-S.min(2)
arte=1/(1+np.exp((V-505)/14))                       # area da ilustracao; embaixo ficam os textos
cab=((V<78)&(U>120)).astype(np.float32);cab=cv2.GaussianBlur(cab,(0,0),4)
FO=(.30+.70*arte)*(1-.55*cab)*np.clip(.25+1.0*np.sqrt(L),0,1)*MK
rg=np.random.default_rng(5)
# textura da folha: riscos e graos, presos na carta
n=cv2.GaussianBlur(rg.random((CH,CW)).astype(np.float32),(0,0),1.1);n=(n-n.mean())/n.std()
g=np.clip(cv2.remap(n,U,V,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT),-2.5,2.5)
n2=cv2.GaussianBlur(rg.random((CH,CW)).astype(np.float32),(0,0),60);n2=(n2-n2.mean())/n2.std();ond=cv2.remap(n2,U,V,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
glit=(cv2.remap(rg.random((CH,CW)).astype(np.float32),U,V,cv2.INTER_NEAREST)>.988).astype(np.float32);gf=cv2.remap(rg.random((CH,CW)).astype(np.float32),U,V,cv2.INTER_NEAREST)
# estrelinhas nos pontos claros da arte
inv=np.linalg.inv(M);P=[]
Lc=cv2.GaussianBlur(cv2.warpPerspective(L,M,(CW,CH)),(0,0),2)
while len(P)<26:
    u,v=rg.uniform(25,575),rg.uniform(85,500)
    if .12<Lc[int(v),int(u)]<.6 and all(math.hypot(u-a[0],v-a[1])>55 for a in P):
        q=inv@[u,v,1];P.append((u,v,q[0]/q[2],q[1]/q[2],rg.uniform(0,1),rg.uniform(10,25)))
P=[p for p in P if not(262<p[0]<400 and 85<p[1]<305)]      # rostos sempre limpos
face=1-.8*np.clip(sum(np.exp(-(((U-a)/c)**2+((V-b)/d)**2)**2) for a,b,c,d in((316,132,42,50),(346,215,42,48),(336,267,36,34))),0,1)
PC=np.float32([[95,175,250],[150,215,255],[250,215,150],[235,165,85],[250,225,185],[150,150,245],[130,185,255],[95,175,250]])/255   # dourado, azul e rosado (BGR)
XS=np.linspace(0,1,8)
N=180;T2=2*math.pi
def frame(i):
    t=i/N;til=math.sin(T2*t);til2=math.cos(T2*t)
    D=(U*.82+V*.57)/CW
    ph=D*1.55+.16*ond+til*.95+.22*til2*(V/CH)
    h=(ph*1.15)%1;rb=np.stack([np.interp(h,XS,PC[:,c]) for c in range(3)],-1).astype(np.float32)
    band=(.5+.5*np.cos(T2*(D*1.1-til*.8+.10*ond)))**2
    o=S.copy();a=(FO*face*(.20+.72*band)*(1+.16*g))[...,None]
    cl=np.clip(L*1.25-.25,0,1)[...,None]*MK[...,None]*face[...,None]*(.45+.55*arte[...,None]);o=o*(1-.10*cl)*(1-np.clip(a*1.5,0,1)*cl*.75*(1-rb));o=1-(1-o)*(1-np.clip(rb*a*.45*(1-.7*cl),0,1))
    # clarao que atravessa a carta (vai e volta)
    pos=.62+1.25*math.sin(T2*t+.4);x=D-pos;gl=np.exp(-(x/.075)**2)+.35*np.exp(-((x-.2)/.03)**2)
    ga=(gl*MK*face*(.38+.26*arte)*(1+.08*g))[...,None];o=1-(1-o)*(1-np.clip(ga*np.float32([.93,.98,1]),0,1))
    # purpurina
    tw=np.clip(np.cos(T2*(gf+2*t))*1.0-.25,0,1)*glit*arte*MK*face;o+=cv2.GaussianBlur(tw,(0,0),.7)[...,None]*1.25*(.35+rb*.65)
    # estrelas
    s=np.zeros((H,W),np.float32)
    for u,v,x0,y0,f,R in P:
        q=max(0,math.cos(T2*(f+2*t)))**3
        if q<.03:continue
        R_=int(R*1.6);x1,y1=int(x0),int(y0);Y,X=np.mgrid[-R_:R_+1,-R_:R_+1].astype(np.float32);X-=x0-x1;Y-=y0-y1
        e=np.exp(-np.abs(X)/(R*.32)-np.abs(Y)/1.0)+np.exp(-np.abs(Y)/(R*.32)-np.abs(X)/1.0)+.55*np.exp(-(X*X+Y*Y)/(R*.24)**2)
        s[y1-R_:y1+R_+1,x1-R_:x1+R_+1]+=e*q*1.25
    o+=np.clip(s*MK,0,1.2)[...,None]*np.float32([.80,.95,1])
    # luz que escapa e movimento leve da mao
    b=cv2.GaussianBlur(cv2.resize(np.clip(o-S,0,1)*MK[...,None],(W//6,H//6),interpolation=cv2.INTER_AREA),(0,0),7);o+=cv2.resize(b,(W,H))*.35
    A=cv2.getRotationMatrix2D((W*.53,H*.55),.55*til,1.032+.006*til2);A[0,2]+=5*til;A[1,2]+=4*til2
    return (np.clip(cv2.warpAffine(o,A,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    if len(sys.argv)>1:
        cv2.imwrite('z.png',np.hstack([cv2.resize(frame(i),(640,800),interpolation=3) for i in(0,40,75,120)]));sys.exit()
    p=subprocess.Popen(f'ffmpeg -y -loglevel error -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 30 -i - -vf scale=out_color_matrix=bt709 -c:v libx264 -crf 15 -preset medium -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart ../carta-sagrada-familia-brilhando.mp4'.split(),stdin=subprocess.PIPE)
    with Pool() as po:
        F=b''
        fr=list(po.imap(frame,range(N),4))
    for _ in range(2):
        for f in fr:p.stdin.write(f.tobytes())
    p.stdin.close();print(p.wait())
