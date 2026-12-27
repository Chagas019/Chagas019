# foto do Chagas na igreja, no traco dele: parede verde, frase na camisa e assinatura
import cv2,numpy as np,subprocess
from arca import CS
from giro import grao
a=cv2.imread('medo_o.png').astype(np.float32);H,W=a.shape[:2];h=cv2.cvtColor(a.astype(np.uint8),cv2.COLOR_BGR2HSV)
def pol(P):m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.int32(P)*2],1);return m
cam=pol([(340,582),(515,582),(655,665),(724,880),(690,898),(590,920),(585,1000),(625,1130),(638,1255),(560,1282),(230,1262),(222,1250),(236,1135),(270,1000),(250,914),(120,880),(196,665)])
gente=pol([(372,540),(484,540),(488,582),(690,890),(690,1030),(620,1140),(640,1350),(215,1350),(240,1130),(160,1020),(160,890),(368,582)])
L=a.max(2)
# corpo de Cristo e placa: areas claras dentro da cruz
cz=pol([(672,148),(790,190),(822,190),(936,148),(938,172),(846,216),(832,240),(833,300),(839,312),(838,366),(826,378),(818,440),(818,488),(790,488),(786,390),(766,372),(778,310),(772,238),(690,185)])|pol([(786,78),(821,78),(821,106),(786,106)])
beg=((h[...,1]<105)&(h[...,2]>45)).astype(np.uint8)
bancos=pol([(0,893),(165,893),(165,1350),(0,1350)])|pol([(640,929),(1080,929),(1080,1350),(640,1350)])
m=beg*(1-np.maximum.reduce([cam,gente,cz,bancos]))
m|=pol([(916,196),(978,196),(978,272),(916,272)])&(h[...,2]>60)
cabelo=pol([(341,352),(366,328),(400,308),(470,308),(515,350),(520,420),(500,470),(484,540),(372,540),(350,470),(335,400)])|pol([(327,446),(350,440),(350,496),(327,480)])|pol([(500,440),(525,440),(523,486),(500,496)]);m*=1-cabelo
m|=(pol([(738,192),(778,192),(776,207),(766,205)])|pol([(820,192),(872,192),(838,208),(822,204)])|pol([(700,200),(712,200),(712,210),(700,210)]))&beg
n,l,st,_=cv2.connectedComponentsWithStats(m.astype(np.uint8));m=np.isin(l,[i for i in range(1,n) if st[i,4]>60]).astype(np.uint8)
m=cv2.GaussianBlur(cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1.1)[...,None]
g=a@np.float32([.114,.587,.299]);yy=np.linspace(0,1,H)[:,None]
top,bot=np.float32([128,134,26]),np.float32([84,86,8]) # BGR
ton=(top*(1-yy[...,None])+bot*yy[...,None])*np.clip((g/200)[...,None],0,1.25)**1.25
v=a*(1-m)+ton*m
def camisa(n,im,sig):
    cv2.imwrite(n+'.png',im.clip(0,255).astype(np.uint8))
    T=lambda t,y,f,c,L:f'<text x="427" y="{y}" font-family="IS" font-size="{f}" text-anchor="middle" fill="{c}" textLength="{L}" lengthAdjust="spacingAndGlyphs">{t}</text>'
    s=f'<svg width="1080" height="1350" style="mix-blend-mode:multiply">{T("NÃO TENHAM",686,36,"#1d1a18",190)}{T("MEDO",790,130,"#b3202f",262)}{T("O MAL NÃO PREVALECERÁ",828,30,"#1d1a18",262)}<path d="M296 846H558" stroke="#b3202f" stroke-width="7" stroke-dasharray="9 9"/><path d="M305 853H558" stroke="#b3202f" stroke-width="7" stroke-dasharray="9 9"/><text x="427" y="884" font-family="CG" font-size="24" text-anchor="middle" fill="#1d1a18">chagas_criativo</text></svg>'
    open(n+'_h.html','w').write(CS+f'<div class="p"><img src="{n}.png" style="left:0;top:0;width:1080px;height:1350px">{s}<img src="lgw.svg" style="left:906px;top:1240px;width:120px;opacity:.92"></div>')
    subprocess.run(['node','g4k.js',n+'_h',n+'_o.png'],check=True);x=cv2.imread(n+'_o.png')[...,:3];cv2.imwrite(f'../{sig}.jpg',x,[1,95]);return x
from concurrent.futures import ThreadPoolExecutor as E
with E() as e:r=list(e.map(lambda q:camisa(*q),[('md_v',v,'nao-tenham-medo-verde-4k'),('md_b',a,'nao-tenham-medo-bege-4k')]))
print(r[0].shape);x=r[0];cv2.imwrite('zz.png',np.hstack([cv2.resize(x,(1080,1350),interpolation=3),cv2.resize(x[0:1700,800:2160+800],(1080,850),interpolation=3)[:1350] if 0 else cv2.resize(x[60:2085,1300:2920],(1080,1350),interpolation=3)]))
