# nome reto grande em cima + desenho recortado sobre o fundo bege-marrom
import cv2,numpy as np,subprocess,sys
from arca import CS
U='/root/.claude/uploads/280b453a-49d4-5e53-824c-14c18f8030d0/'
def corta(src,out,bolas,seeds,lim,pe=0):
    a=cv2.imread(U+src)[...,:3];h0,w0=a.shape[:2];k=2250/w0;a=cv2.resize(a,None,fx=k,fy=k,interpolation=cv2.INTER_LANCZOS4);H,W=a.shape[:2];print(src,w0,h0)
    f=a.astype(np.float32);u=W/1500
    ps=cv2.GaussianBlur(f,(0,0),1).min(2)>lim
    n,l=cv2.connectedComponents(ps.astype(np.uint8),connectivity=4);b=set(np.r_[l[0],l[:,0],l[:,-1],l[-1]])|{l[int(y*u),int(x*u)] for x,y in seeds};b.discard(0)
    m=(~np.isin(l,list(b))).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(13,13)))
    n,l,st,_=cv2.connectedComponentsWithStats(m);ks={l[int(y*u),int(x*u)] for x,y in bolas}-{0};m=np.isin(l,list(ks)).astype(np.float32)
    if pe:Y,X=np.mgrid[:H,:W]/u;m[(Y>1500)&((X<474)|(X>607))]=0;m[Y>1680]=0
    if not pe:
        Y=np.mgrid[:H,:W][0]/u;esc=cv2.morphologyEx((f.max(2)<125).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((25,25),np.uint8));m=np.where((Y>1537)&(esc<1),0,m).astype(np.float32);m=cv2.erode(m,cv2.getStructuringElement(2,(7,7)))
    al=cv2.GaussianBlur(m,(0,0),1.3)
    cv2.imwrite(out+'_f.png',np.dstack([a,al*255]).astype(np.uint8))
    # resto (rastro, poeira, sombra) em multiplicar, com o papel virando branco
    # tira a vinheta do papel: superficie suave ajustada so nos pontos de papel
    p=cv2.resize(f,(300,400),interpolation=cv2.INTER_AREA);yy,xx=np.mgrid[:400,:300];x_=xx/150-1;y_=yy/200-1
    B=np.stack([x_**i*y_**j for i in range(0,7) for j in range(0,7-i)],-1).reshape(-1,28);bg=np.zeros_like(p);bd=np.minimum.reduce([xx,299-xx,yy,399-yy])<14
    for c in range(3):
        v=p[...,c].ravel();ok=(p.min(2).ravel()>195)|bd.ravel()
        for _ in range(6):
            co=np.linalg.lstsq(B[ok],v[ok],rcond=None)[0];e=v-B@co;ok=(np.abs(e)<6)|(bd.ravel()&(np.abs(e)<25))
        bg[...,c]=(B@co).reshape(400,300)
    q=np.minimum(f/cv2.resize(bg,(W,H),interpolation=cv2.INTER_CUBIC),1)
    q=np.clip((q-.0)/.965,0,1);yy,xx=np.mgrid[:H,:W]/u
    e=np.clip((xx-62)/20,0,1)*np.clip((1450-xx)/20,0,1)*np.clip((yy-440)/60,0,1)*np.clip((1800-yy)/50,0,1);q=255*(1-(1-q)*e[...,None])
    cv2.imwrite(out+'_m.png',q.astype(np.uint8));return m
def monta(o,x,y,w,saida,crop):
    h=w*4/3
    s=f'position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px'
    t=CS+f'''<style>@font-face{{font-family:AB;src:url(fab/package/files/archivo-black-latin-400-normal.woff2)}}</style><div class="p" style="background:linear-gradient(#e8dfd0,#d5c9b7 42%,#ab9987 82%,#8d7a6c)"><svg style="position:absolute;left:0;top:0" width="1080" height="1350"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8f7a6a"/><stop offset="1" stop-color="#3f2f27"/></linearGradient></defs><text transform="translate(540 262) scale(1 1.45)" text-anchor="middle" font-family="AB" font-size="150" textLength="960" lengthAdjust="spacingAndGlyphs" fill="url(#g)">WELLINGTON</text></svg><img src="{o}_m.png" style="{s};mix-blend-mode:multiply"><img src="{o}_f.png" style="{s}"><p style="left:0;width:1080px;top:1276px;text-align:center;font:34px CG;color:#2c1f18">chagas_criativo</p></div>'''
    open(o+'.html','w').write(t);subprocess.run(['node','g4k.js',o,o+'_o.png'],check=True);z=cv2.imread(o+'_o.png')[...,:3];cv2.imwrite('../'+saida,z,[1,95]);print(z.shape);cv2.imwrite('zz_'+o+'.png',np.hstack([cv2.resize(z,(1080,1350),interpolation=3),cv2.resize(z[crop[1]:crop[1]+1688,crop[0]:crop[0]+1350],(1080,1350))]))
if sys.argv[1]=='1':
    corta('d4ef8a3e-image.jpg','wa',[(700,1050),(650,840),(1310,1080),(540,1600),(300,990),(1120,1390)],[(200,800),(400,1050),(300,650),(640,1200),(900,1330),(420,600)],150,1);monta('wa',0,-40,1080,'wellington-chute-4k.jpg',(700,700))
else:
    corta('24061bc7-image.jpg','wb',[(780,1000),(700,1300),(840,1300),(640,1560),(810,1580)],[(750,1400),(640,850)],212);monta('wb',-88,-245,1310,'wellington-pregando-4k.jpg',(900,2200))
