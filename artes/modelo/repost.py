import cv2,numpy as np,subprocess
from capost_base import *
R=cv2.imread('rd0.png');H,W=R.shape[:2]
def crop(x,y,w,h,ow,oh,o):cv2.imwrite(o,cv2.resize(R[y:y+h,x:x+w],(ow,oh),interpolation=cv2.INTER_LANCZOS4),[1,95])
crop(0,1130,2250,2812,1620,2025,'rp1.jpg')
crop(160,0,1846,4000,1080,2340,'rp_p.jpg');crop(0,740,2250,3204,1080,1538,'rp_t.jpg')
w=1100;im=cv2.resize(R[1180:1180+int(W*1200/w)],(w,1200),interpolation=3).astype(np.float32);bg=np.full((1200,1920,3),(18,13,11),np.float32);a=np.clip(np.minimum(np.arange(w),np.arange(w)[::-1])/170,0,1)[None,:,None];bg[:,410:410+w]=bg[:,410:410+w]*(1-a)+im*a;cv2.imwrite('rp_l.jpg',bg)
for n,w,h in(('p',1080,2340),('t',1080,1538),('l',1920,1200)):open(f'w_{n}.html','w').write(f'<!DOCTYPE html><meta charset="utf-8"><body style="margin:0"><img src="rp_{n}.jpg" style="display:block;width:{w}px;height:{h}px">')
subprocess.run('cp dev.png dev_ant.png; node rs.js w_p,1080,2340,1 w_t,1080,1538,1 w_l,1920,1200,1 && python3 md.py >/dev/null && cp dev.png devcar.png; cp dev_ant.png dev.png',shell=True,check=True)
P[1]='<img src="rp1.jpg" style="width:1080px;height:1350px">'
finaliza(P,'sao-carlo-redesenho',None)
cv2.imwrite('../sao-carlo-redesenho-wallpaper.jpg',cv2.resize(R,(2160,3840),interpolation=cv2.INTER_AREA),[1,95])
