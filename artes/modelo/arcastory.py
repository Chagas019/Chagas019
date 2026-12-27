import subprocess,cv2
from giro import grao
from arca import CS,capa,frase,dupla
open('as.html','w').write(CS+f'<div class="p" style="height:1920px"><div style="left:0;top:270px;width:1080px;height:1350px">{capa}{frase}</div>{dupla(540,1540,108)}</div>')
subprocess.run('node rs.js as,1080,1920,2',shell=True,check=True);x=grao(cv2.imread('as.png')[...,:3]);cv2.imwrite('../arca-de-noe-story.jpg',x,[1,95]);print(x.shape);cv2.imwrite('zz.png',cv2.resize(x,(720,1280),interpolation=3))
