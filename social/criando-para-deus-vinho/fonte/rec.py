import numpy as np
from PIL import Image
BEIGE=np.array([244,227,173.]); BROWN=np.array([54,36,34.]); GREEN=np.array([59,75,2.]); CREAM=np.array([239,226,174.])
WINE=np.array([112,22,28.]); BLUSH=np.array([243,213,200.])
def recolor(a, bg, fg, newbg, tol, mask=None, force=None):
    d=fg-bg; L=(d*d).sum()
    t=np.clip(((a-bg)*d).sum(-1)/L,0,1)[...,None]
    proj=bg+t*d; res=a-proj; dist=np.sqrt((res*res).sum(-1))
    w=np.clip(1-(dist-tol*0.6)/(tol*0.4),0,1)
    if mask is not None:
        w2=np.clip(1-(dist-12)/8,0,1)  # strict tolerance in protected areas
        w=w*mask+w2*(1-mask)
    if force is not None: w=np.maximum(w,force)
    # estimate local noise relative to bg: keep residual
    new=(1-t)*newbg+t*fg+res
    out=a*(1-w[...,None])+new*w[...,None]
    return out
def load(n): return np.asarray(Image.open(f'o{n}.jpg').convert('RGB')).astype(float)
def save(a,n): Image.fromarray(np.clip(a,0,255).astype('uint8')).save(f'r{n}.png')
H,W=1600,1200
yy,xx=np.mgrid[0:H,0:W]
# green slides 2,5
for n in (2,5):
    a=load(n); m=np.ones((H,W))
    if n==2: m[(yy>600)&(yy<900)&(xx>355)&(xx<845)]=0   # protect crown
    f=None
    if n==2:
        gr=((a[...,1]>a[...,0]+3)&(a[...,1]>a[...,2]+25)).astype(float)
        f=gr*(1-m)
    save(recolor(a,GREEN,CREAM,WINE,38,m,f),n)
# beige slides 3,6
for n in (3,6):
    a=load(n); m=np.ones((H,W))
    if n==3: m[(yy>585)&(yy<1060)&(xx>340)&(xx<870)]=0
    if n==6:
        for (x0,y0,x1,y1) in [(270,460,1000,1000),(220,960,390,1145),(810,730,985,915),(625,465,795,630)]: m[(yy>y0)&(yy<y1)&(xx>x0)&(xx<x1)]=0
    save(recolor(a,BEIGE,BROWN,BLUSH,38,m),n)
# slide 4 (path): beige top & tag; protect grass via greenness
a=load(4); g=a[...,1]-a[...,0]
m=np.ones((H,W)); m[(yy>1050)&(yy<1290)&(xx>430)&(xx<670)]=0
a=recolor(a,BEIGE,BROWN,BLUSH,38,m)
t=(yy>1405)&(yy<1485)&(xx>400)&(xx<800); m2=t.astype(float)
tb=a[(yy>1425)&(yy<1440)&(xx>425)&(xx<440)].mean(0); print('tag',tb)
a=recolor(a,tb,BROWN,np.array([238,208,194.]),50,None)*m2[...,None]+a*(1-m2[...,None])
save(a,4)
# slide 1 (lamb): band + cutout paper
a=load(1); m=np.ones((H,W)); m[yy>1090]=0; m[(yy>745)&(yy<1035)&(xx>335)&(xx<875)]=0
save(recolor(a,BEIGE,BROWN,BLUSH,30,m),1)
