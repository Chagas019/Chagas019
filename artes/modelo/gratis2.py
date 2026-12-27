# Post dos wallpapers gratis no molde "Gostou da arte?": 3 aparelhos com 3 santos do pack
import subprocess,cv2,numpy as np
from giro import grao
from arca import CS,TX
def T(s,y,f,l,ex=''):return f'<p class="t" style="left:0;width:1080px;text-align:center;top:{y}px;font-size:{f}px;line-height:{l}px;{ex}">{s}</p>'
def pg(H,y,d,dw,by,lg):
    return CS+f'<div class="p" style="height:{H}px"><div style="left:0;top:{y}px;width:1080px">'+TX('50 WALLPAPERS',540,140,166,890,'middle')+TX('LIBERADOS GRÁTIS',540,268,120,800,'middle').replace('url(#g)','#f6f1e4')+T('Santos católicos para iPhone, celular,<br>tablet e computador.',304,46,56)+f'</div><img src="devgr2.png" style="left:{540-dw/2}px;top:{d}px;width:{dw}px;filter:drop-shadow(0 14px 18px #001a1999)"><div style="left:190px;top:{by}px;width:700px;height:92px;border-radius:46px;background:#f3cf95;text-align:center;font:52px/88px IS;color:#013433;white-space:nowrap">Me chama aqui e receba o Drive</div><img src="lgw.svg" style="left:{490}px;top:{lg}px;width:100px;opacity:.88"></div>'
open('gu_p.html','w').write(pg(1350,50,492,1030,1120,1262));open('gu_s.html','w').write(pg(1920,290,800,1050,1450,1600))
subprocess.run('node rs.js gu_p,1080,1350,2.8445 gu_s,1080,1920,2',shell=True,check=True);R=[]
for n,o in(('gu_p','wallpapers-gratis-aparelhos-4k'),('gu_s','wallpapers-gratis-aparelhos-story')):
    x=grao(cv2.imread(n+'.png')[...,:3]);x=cv2.resize(x,(3072,3840),interpolation=3) if n=='gu_p' else x;cv2.imwrite(f'../{o}.jpg',x,[1,95]);print(x.shape);R.append(cv2.resize(x,(int(x.shape[1]*1400/x.shape[0]),1400),interpolation=3))
cv2.imwrite('zz.png',np.hstack(R))
