# wallpapers da arte oficial (ostensorio no bege com a faixa), nº 1 da nova colecao
import subprocess,cv2,os
from giro import grao
h=open('of3.html').read();BG='#f3eedb';wp=open('ostwp.py').read();ns={};exec(wp[:wp.index("os.makedirs")].replace('#f3a9a4','#c9a86a'),ns)
T=dict(celular=(645,1398,3,0,-610,1080,540,1455,150),tablet=(834,1112,3,-60,-140,1140,520,1262,122),notebook=(1280,800,3,-1130,-45,2210,440,1243,108))
for k,(W,H,s,x0,y0,vw,lx,ly,lw) in T.items():
    t=h.replace('<svg width="1080" height="1350" viewBox="0 0 1080 1350"',f'<svg width="{W}" height="{H}" viewBox="{x0} {y0} {vw} {vw*H/W:.1f}"',1)
    t=t.replace(f'<rect width="1080" height="1350" fill="{BG}"/>',f'<rect x="-3000" y="-3000" width="6000" height="7000" fill="{BG}"/>'+ns['R'],1)
    t=t.replace('<image href="ost5_f.png"',ns['ALT']+'<image href="ost5_f.png"').replace('<image href="lgw.svg" x="485" y="1240" width="110" height="66"',f'<image href="lgw.svg" x="{lx-lw/2}" y="{ly}" width="{lw}" height="{lw*.6}"')
    open(f'ob_{k}.html','w').write(t)
subprocess.run(['node','rs.js']+[f'ob_{k},{v[0]},{v[1]},{v[2]}' for k,v in T.items()],check=True)
os.makedirs('../nova3',exist_ok=True)
for k,p in(('celular','1 - Celular'),('tablet','2 - Tablet'),('notebook','3 - Notebook')):
    d=f'../nova3/Nova Colecao - Chagas Criativo/{p}';os.makedirs(d,exist_ok=True);z=grao(cv2.imread(f'ob_{k}.png'));cv2.imwrite(d+'/01-ostensorio-2027.jpg',z,[1,93]);cv2.imwrite(f'../nova3/ostensorio-2027-{k}.jpg',z,[1,93]);print(k,z.shape)
