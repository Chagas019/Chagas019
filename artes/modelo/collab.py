import cv2,numpy as np,subprocess,base64
from arca import CS,dupla
s=cv2.imread('/root/.claude/uploads/280b453a-49d4-5e53-824c-14c18f8030d0/e3bbd708-image.jpg');H,W=s.shape[:2];g=s.mean(2);print(s.shape)
c=np.nonzero(g[H//2-200:H//2+200].mean(0)<200)[0];r=np.nonzero(g[:,W//2-200:W//2+200].mean(1)<200)[0];x0,x1,y0,y1=c[0]+2,c[-1]-1,r[0]+2,r[-1]-1;print(x0,x1,y0,y1,(x1-x0)/(y1-y0))
a=s[y0:y1,x0:x1];h,w=a.shape[:2];W2=int(round(h*.8))
if w>W2:a=a[:,(w-W2)//2:(w-W2)//2+W2]
else:q=int(round(w/.8));a=a[(h-q)//2:(h-q)//2+q]
a=cv2.fastNlMeansDenoisingColored(a,None,2,2,5,15);b=cv2.resize(a,(3072,3840),interpolation=cv2.INTER_LANCZOS4).astype(np.float32);b=(b+.8*(b-cv2.GaussianBlur(b,(0,0),2.6))).clip(0,255)
cv2.imwrite('co.png',b.astype(np.uint8))
open('co.html','w').write(CS+f'<div class="p" style="background:none"><img src="co.png" style="left:0;top:0;width:1080px;height:1350px">{dupla(540,1246,96)}</div>')
subprocess.run(['node','g4k.js','co','co_o.png'],check=True);x=cv2.imread('co_o.png')[...,:3];cv2.imwrite('../confie-collab-4k.jpg',x,[1,96]);print(x.shape)
cv2.imwrite('zz.png',np.hstack([cv2.resize(x,(1120,1400),interpolation=3),cv2.resize(x[3300:3840,900:2200],(1400,582),interpolation=3)[:582] if 0 else cv2.resize(x[2000:3400,900:2300],(1400,1400),interpolation=3)]))
