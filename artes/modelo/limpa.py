# redesenha tela e moldura dos aparelhos com curva lisa por cima do dev.png do md.py (usa w_p, w_t e w_l)
import cv2,numpy as np
OX,OY,S=80,800,4
def rr(w,h,m,r):   # retangulo arredondado: m = quanto cresce para fora
    P=int(m)+20;k=np.zeros((h+2*P,w+2*P),np.uint8);x0,y0,x1,y1=P-m,P-m,P+w+m,P+h+m;x0,y0,x1,y1=map(int,(x0,y0,x1,y1));r=int(r)
    cv2.rectangle(k,(x0+r,y0),(x1-r,y1),255,-1);cv2.rectangle(k,(x0,y0+r),(x1,y1-r),255,-1)
    for a in((x0+r,y0+r),(x1-r,y0+r),(x0+r,y1-r),(x1-r,y1-r)):cv2.circle(k,a,r,255,-1,cv2.LINE_AA)
    return k,P
def limpa(src,out):
    D=cv2.imread(src,-1).astype(np.float32);H,W=D.shape[:2];C,A=D[...,:3],D[...,3:]/255
    def poe(n,Q,bz,r,R,ilha=None,lim=None):
        nonlocal C,A
        a=cv2.imread(n+'.png');h,w=a.shape[:2];Q=(np.float32(Q)+.5)*S-np.float32([OX,OY]);M=cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),Q)
        e=w/np.linalg.norm(Q[1]-Q[0]);k=e*S
        def wm(q):
            m,P=q;m=cv2.GaussianBlur(m,(0,0),max(.6,.55*e));return cv2.warpPerspective(m,M@np.float64([[1,0,-P],[0,1,-P],[0,0,1]]),(W,H),flags=cv2.INTER_AREA if e>1 else cv2.INTER_LINEAR).astype(np.float32)[...,None]/255
        fora=wm(rr(w,h,bz*k,R*k));tela=wm(rr(w,h,0,r*k))
        im=cv2.warpPerspective(cv2.GaussianBlur(a,(0,0),max(.3,.4*e)),M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
        if ilha:
            i=np.zeros((h+40,w+40),np.uint8);iw,ih,iy,ir=[v*k for v in ilha];x0=w/2-iw/2
            t,_=rr(int(iw),int(ih),0,ir);t=t[20:-20,20:-20][:h];yy,xx=int(iy)+20,int(x0)+20;ys=max(0,-yy);i[max(yy,0):max(yy,0)+t.shape[0]-ys,xx:xx+t.shape[1]]=t[ys:];tela*=1-wm((i,20))
        if lim:
            g=np.ones((H,W,1),np.float32);g[int(lim*S-OY):]=0;antes=A.copy();C=C*(1-g)+g*(C*(1-fora)*0+np.float32([9,8,8]));A=A*(1-g)+g*fora
            C=C*(1-g*tela)+im*g*tela
        else:
            C=C*(1-fora)+np.float32([9,8,8])*fora;C=C*(1-tela)+im*tela;A=np.maximum(A,fora)
    poe('w_l',[[161,223.6],[644,223.6],[644,525.6],[161,525.6]],7,5,11,(56,13,-4,3.5),254)
    poe('w_t',[[536,286],[752.6,286],[752.6,594],[536,594]],6.2,8,13)
    poe('w_p',[[111.0,301.1],[218.98,329.73],[135.57,597.28],[27.66,568.65]],1.9,16,17.5,(31,9.5,6.5,4.7))
    cv2.imwrite(out,np.dstack([C.clip(0,255),A*255]).clip(0,255).astype(np.uint8))
if __name__=='__main__':
    import sys;limpa(*sys.argv[1:3]);D=cv2.imread(sys.argv[2],-1);a=D[...,3:]/255.;z=(D[...,:3]*a+np.array([90,97,11.])*(1-a)).astype(np.uint8)
    cv2.imwrite('zz.png',np.vstack([cv2.resize(z,(1800,995),interpolation=3),np.hstack([z[380:980,0:900],z[0:600,2000:2900]])]))
