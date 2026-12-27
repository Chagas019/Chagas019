import numpy as np,cv2,math
from PIL import Image,ImageDraw,ImageFont
from fontTools.ttLib import TTFont
f=TTFont('ft/cg/package/files/covered-by-your-grace-latin-400-normal.woff2');print('_' in map(chr,f.getBestCmap()));f.flavor=None;f.save('cg.ttf')
def bordar(src,out,P,size,col=(243,217,150)):
    im=Image.open(src).convert('RGBA');Z=4;F=ImageFont.truetype('cg.ttf',size*Z);t='chagas_criativo'
    u=np.linspace(0,1,400);p=[(1-u)**2*P[0][i]+2*u*(1-u)*P[1][i]+u*u*P[2][i] for i in(0,1)]
    s=np.r_[0,np.cumsum(np.hypot(np.diff(p[0]),np.diff(p[1])))];sp=size*.05
    w=[F.getlength(c)/Z+sp for c in t];tot=sum(w);print(round(tot),round(s[-1]));q=(s[-1]-tot)/2
    if tot>s[-1]*1.0:return bordar(src,out,P,int(size*s[-1]/tot),col)
    M=np.zeros((im.height,im.width),np.float32)
    for c,k in zip(t,w):
        m=q+k/2;x=np.interp(m,s,p[0]);y=np.interp(m,s,p[1]);x2=np.interp(m+3,s,p[0])-np.interp(m-3,s,p[0]);y2=np.interp(m+3,s,p[1])-np.interp(m-3,s,p[1])
        g=Image.new('L',(size*3*Z,)*2);ImageDraw.Draw(g).text((size*1.5*Z,size*1.5*Z),c,font=F,fill=255,anchor='ms',stroke_width=int(size*.026*Z),stroke_fill=255)
        a=math.atan2(y2,x2);A=np.float32([[math.cos(a)/Z,-math.sin(a)/Z,0],[math.sin(a)/Z,math.cos(a)/Z,0]]);h=size*1.5*Z;A[0,2]=x-(A[0,0]*h+A[0,1]*h);A[1,2]=y-(A[1,0]*h+A[1,1]*h)
        M=np.maximum(M,cv2.warpAffine(cv2.GaussianBlur(np.array(g,np.float32),(0,0),1.4),A,(im.width,im.height),flags=cv2.INTER_LINEAR));q+=k
    M/=255;a=np.array(im).astype(np.float32);d=cv2.GaussianBlur(cv2.warpAffine(M,np.float32([[1,0,2],[0,1,4]]),(im.width,im.height)),(0,0),2)
    a[...,:3]*=1-.6*d[...,None]
    L=a[...,:3].mean(2);sh=np.clip(cv2.GaussianBlur(L,(0,0),5)/70,.86,1.03)[...,None]
    a[...,:3]=a[...,:3]*(1-M[...,None])+np.array(col)*sh*M[...,None]
    Image.fromarray(a.clip(0,255).astype(np.uint8)).save(out)
