import cv2,numpy as np,subprocess,shutil
A=cv2.imread('/home/user/Chagas019/artes/aparecida-carrossel/aparecida-carrossel-4k-3.jpg')
def tela(n,W,H,h,y0):
    # quadro no meio e o mesmo verde continuando em volta
    w=round(h*.8);a=cv2.resize(A,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)
    L=cv2.GaussianBlur(a[:,:24].mean(1,keepdims=True),(1,37),.1,sigmaY=6);R=cv2.GaussianBlur(a[:,-24:].mean(1,keepdims=True),(1,37),.1,sigmaY=6)
    x0=(W-w)//2;c=np.zeros((h,W,3),np.float32);c[:,:max(x0,0)]=L;c[:,max(x0,0):]=R;c[:,x0:x0+w]=a
    o=np.zeros((H,W,3),np.float32);o[:]=c[:20].mean((0,1));o[min(y0+h,H):]=c[-20:].mean((0,1));o[y0:y0+h]=c[:H-y0]
    cv2.imwrite(n+'.png',o.clip(0,255).astype(np.uint8))
tela('w_p',1080,2340,1350,560);tela('w_t',1080,1538,1350,100);tela('w_l',1920,1200,1200,0)
shutil.copy('dev.png','dev_b.png');subprocess.run(['python3','md.py'],check=True,stdout=-3);shutil.move('dev.png','devqd.png');shutil.move('dev_b.png','dev.png')
BG='<div style="left:0;top:0;width:1080px;height:1350px;background:radial-gradient(ellipse 80% 55% at 50% 38%,#17a44b66,#17a44b00),linear-gradient(#0e9946,#0c9044 25%,#06823c 50%,#02632e 75%,#00421c)"></div>'
import sys;sys.argv=['x','p'];exec(open('coroafim.py').read())
import re
for n in(4,5):
    c=P[n].replace(VD,BG).replace('devco.png','devqd.png').replace('#2c4d3500,#2b4b34 62%','#02602d00,#024f24 55%,#00421c').replace('#234331','#0b4a26').replace('<stop offset="0" stop-color="#fff6d8"/><stop offset="1" stop-color="#efc968"/>','<stop offset="0" stop-color="#fff0a8"/><stop offset="1" stop-color="#f5c21f"/>').replace('#f3d27c','#f7d14a')
    open(f'x{n+2}.html','w').write(PX+CS+f'<div class="p">{c}</div>')
ps=[subprocess.Popen(['node','g4k.js',f'x{i}',f'x{i}.png']) for i in(6,7)]
for q in ps:assert q.wait()==0
cv2.imwrite('z.png',np.hstack([cv2.resize(cv2.imread(f'x{i}.png')[...,:3],(960,1200),interpolation=3) for i in(6,7)]))
