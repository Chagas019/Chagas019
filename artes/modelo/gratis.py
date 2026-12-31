# "50 wallpapers liberados gratis": parede com as artes do pack, post 4:5 e story 9:16
import subprocess,cv2,numpy as np,glob,os
from giro import grao
from arca import CS,TX
os.makedirs('gw',exist_ok=True)
N=dict((os.path.basename(p)[:-4],p) for p in glob.glob('../pack/c/*.jpg'))
for k,p in N.items():
    if not os.path.exists(f'gw/{k}.jpg'):cv2.imwrite(f'gw/{k}.jpg',cv2.resize(cv2.imread(p),(700,1517),interpolation=3),[1,93])
# colunas: cores alternadas, os mais conhecidos no centro
COL=[['santa-dulce-dos-pobres','santo-estevao','santa-clara-de-assis','sao-pedro'],
['sao-domingos-savio','sao-jorge','santa-catarina-de-sena','sao-bento'],
['santa-monica','santa-terezinha','sao-jose-de-anchieta','sao-paulo'],
['santo-antonio','sao-miguel-arcanjo','santa-rita-de-cassia','sao-sebastiao'],
['santa-faustina-kowalska','sao-francisco-de-assis','padre-pio','sao-tomas-de-aquino'],
['sao-luis-gonzaga','sao-joao-paulo-ii','sao-joao-bosco','sao-cristovao'],
['sao-joao-maria-vianney','sao-jose','sao-carlo-acutis','santa-joana-darc'],
['santo-agostinho','sao-filipe-neri','sao-gabriel-arcanjo','sao-lourenco']]
def parede(y,h,W,w=212):
    ch=w*2796/1290;g=14;s=''
    for i,c in enumerate(COL):
        for j,k in enumerate(c):s+=f'<img src="gw/{k}.jpg" style="left:{i*(w+g)}px;top:{j*(ch+g)-(i%2)*ch*.46}px;width:{w}px;height:{ch}px;border-radius:18px;box-shadow:0 10px 22px #00140f99">'
    tw=8*(w+g);th=4*(ch+g)
    return f'<div style="left:0;top:{y}px;width:{W}px;height:{h}px;overflow:hidden;-webkit-mask:linear-gradient(#0000,#000 13%,#000 84%,#0000)"><div style="left:{W/2-tw/2}px;top:{h/2-th/2+ch*.2}px;width:{tw}px;height:{th}px;transform:rotate(-9deg)">{s}</div></div>'
def T(s,y,f,ex=''):return f'<p class="t" style="left:0;width:1080px;text-align:center;top:{y}px;font-size:{f}px;line-height:{f*1.1}px;{ex}">{s}</p>'
def pag(H,y0,py,ph,by):
    return CS+f'<div class="p" style="height:{H}px">'+parede(py,ph,1080)+f'<div style="left:0;top:{y0}px;width:1080px;height:400px">'+TX('50 WALLPAPERS',540,150,176,900,'middle')+T('católicos para celular, tablet e computador',172,46)+'</div>'\
     +f'<div style="left:0;top:{y0+252}px;width:1080px"><div style="left:215px;top:0;width:650px;height:98px;background:#f3cf95;border-radius:14px;transform:rotate(-2deg);box-shadow:0 10px 24px #00140f88;text-align:center;font:70px/106px IS;color:#013433;letter-spacing:1px">LIBERADOS GRÁTIS</div></div>'\
     +T('<b>Me chama aqui</b> e receba o Drive',by,68)+f'<img src="lgw.svg" style="left:485px;top:{by+100}px;width:110px;opacity:.9"></div>'
open('gt_p.html','w').write(pag(1350,46,330,830,1142));open('gt_s.html','w').write(pag(1920,270,560,930,1470))
subprocess.run('node rs.js gt_p,1080,1350,2.8445 gt_s,1080,1920,2',shell=True,check=True)
R=[]
for n,o in(('gt_p','wallpapers-gratis-post-4k'),('gt_s','wallpapers-gratis-story')):
    x=grao(cv2.imread(n+'.png')[...,:3]);x=cv2.resize(x,(3072,3840),interpolation=3) if n=='gt_p' else x;cv2.imwrite(f'../{o}.jpg',x,[1,94]);print(x.shape);R.append(cv2.resize(x,(int(x.shape[1]*1400/x.shape[0]),1400),interpolation=3))
cv2.imwrite('zz.png',np.hstack(R))
