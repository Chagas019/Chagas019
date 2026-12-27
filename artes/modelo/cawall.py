import cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
a=cv2.imread('up/in.png');B=cv2.resize(a,None,fx=4,fy=4,interpolation=cv2.INTER_LANCZOS4)
def cola(n,w,h,x,y):
    f=np.vstack([np.fromfile(f'up/{n}_{i}.raw',np.uint8).reshape(h,w,3) for i in range(4)])[...,::-1].astype(np.float32);H=f.shape[0]
    m=np.zeros((H,w),np.float32);m[0 if y==0 else 60:-60,60:-60]=1;m=cv2.GaussianBlur(m,(0,0),20)
    if y==0:m[:60]=m[60]
    m=m[...,None];r=B[y:y+H,x:x+w];r[:]=(r*(1-m)+f*m).astype(np.uint8)
cola('g',3136,600,448,0);cola('f',2240,680,880,2240)
B=cv2.addWeighted(B,1.45,cv2.GaussianBlur(B,(0,0),4),-.45,0)
def nome(W,H,cx,y,L):  # titulo com largura L, letras espacadas
    m=Image.new('L',(W,H));d=ImageDraw.Draw(m)
    def lin(t,yb,larg,esp,op):
        f=100;ft=ImageFont.truetype('ft/gn.ttf',f);w=sum(ft.getlength(c) for c in t)+esp*f*(len(t)-1);f=int(f*larg/w);ft=ImageFont.truetype('ft/gn.ttf',f);x=cx-larg/2
        for c in t:d.text((x,yb),c,op,ft,anchor='ls');x+=ft.getlength(c)+esp*f
    lin('SÃO CARLO',y,L*.54,.5,225);lin('ACUTIS',y+L*.245,L,.08,255);return np.array(m)[...,None]/255.
def wall(x,y,w,h,W,H,o,sx,sy,fs,topo=0,nm=None):
    c=cv2.resize(B[int(y*4):int((y+h)*4),int(x*4):int((x+w)*4)],(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)
    if topo:c*=(1-topo*np.clip(1-np.arange(H)/(H*.34),0,1)**1.2)[:,None,None]
    cx,ny,L=nm;yy,xx=np.mgrid[:H,:W].astype(np.float32)
    s_=np.exp(-((xx-cx*W)/(L*W*.75))**2-((yy-(ny*H+L*W*.1))/(L*W*.34))**2)[...,None];c*=1-.72*s_
    t=nome(W,H,cx*W,ny*H,L*W);c=c*(1-t)+np.array([191,207,220])*t
    im=Image.new('L',(W,H));ImageDraw.Draw(im).text((sx*W,sy*H),'chagas_criativo',190,ImageFont.truetype('cg.ttf',fs),anchor='mm');m=np.array(im)[...,None]/255.
    c=c*(1-m)+np.array([224,235,241])*m
    g=cv2.GaussianBlur(np.random.default_rng(1).normal(0,1,(H,W)).astype(np.float32),(0,0),1.2);c=np.clip(c+(g/g.std()*1.8)[...,None],0,255).astype(np.uint8)
    cv2.imwrite(f'../carlo-carro-{o}.jpg',c,[1,95]);print(o,c.shape);return cv2.resize(c,(int(W*1000/H),1000),interpolation=3)
R=[wall(150,0,725.5,1572,2160,4680,'celular',.5,.915,78,.45,(.5,.775,.74)),wall(0,0,1001,1334.6,2304,3072,'tablet',.5,.968,62,0,(.5,.835,.52)),wall(0,545,1001,563,3840,2160,'computador',.17,.64,60,0,(.17,.44,.26))]
cv2.imwrite('z.png',np.hstack(R))
