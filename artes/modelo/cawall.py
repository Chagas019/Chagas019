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
def wall(x,y,w,h,W,H,o,sx,sy,fs,topo=0):
    c=cv2.resize(B[int(y*4):int((y+h)*4),int(x*4):int((x+w)*4)],(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)
    if topo:c*=(1-topo*np.clip(1-np.arange(H)/(H*.34),0,1)**1.2)[:,None,None]
    im=Image.new('L',(W,H));ImageDraw.Draw(im).text((sx*W,sy*H),'chagas_criativo',190,ImageFont.truetype('cg.ttf',fs),anchor='mm');m=np.array(im)[...,None]/255.
    c=c*(1-m)+np.array([224,235,241])*m
    g=cv2.GaussianBlur(np.random.default_rng(1).normal(0,1,(H,W)).astype(np.float32),(0,0),1.2);c=np.clip(c+(g/g.std()*1.8)[...,None],0,255).astype(np.uint8)
    cv2.imwrite(f'../carlo-carro-{o}.jpg',c,[1,95]);print(o,c.shape);return cv2.resize(c,(int(W*1000/H),1000),interpolation=3)
R=[wall(150,0,725.5,1572,2160,4680,'celular',.5,.875,84,.45),wall(0,0,1001,1334.6,2304,3072,'tablet',.5,.93,72),wall(0,545,1001,563,3840,2160,'computador',.9,.93,66)]
cv2.imwrite('z.png',np.hstack(R))
