# telas finais do ostensorio no bege: aparelhos com a arte da faixa + siga Chagas Criativo
import re,subprocess,cv2,numpy as np,shutil
from giro import grao
h=open('of3.html').read();BG='#f3eedb'
# 1) telas dos aparelhos com a arte bege
wp=open('ostwp.py').read();ns={};exec(wp[:wp.index("os.makedirs")].replace('#f3a9a4','#c9a86a'),ns)
T=dict(w_p=(1080,2340,0,-610,1080,540,1455,150),w_t=(1080,1538,-60,-150,1140,520,1262,122),w_l=(1920,1200,-690,-45,2210,440,1243,108))
for k,(W,H,x0,y0,vw,lx,ly,lw) in T.items():
    t=h.replace('<svg width="1080" height="1350" viewBox="0 0 1080 1350"',f'<svg width="{W}" height="{H}" viewBox="{x0} {y0} {vw} {vw*H/W:.1f}"',1)
    t=t.replace(f'<rect width="1080" height="1350" fill="{BG}"/>',f'<rect x="-3000" y="-3000" width="6000" height="7000" fill="{BG}"/>'+ns['R'],1)
    t=t.replace('<image href="ost5_f.png"',ns['ALT']+'<image href="ost5_f.png"').replace('<image href="lgw.svg" x="485" y="1240" width="110" height="66"',f'<image href="lgw.svg" x="{lx-lw/2}" y="{ly}" width="{lw}" height="{lw*.6}"')
    open(k+'.html','w').write(t)
shutil.copy('dev.png','dev_ant.png')
subprocess.run(['node','rs.js']+[f'{k},{v[0]},{v[1]},1' for k,v in T.items()],check=True)
subprocess.run(['python3','md.py'],check=True,capture_output=True);shutil.copy('dev.png','devostb.png');shutil.copy('dev_ant.png','dev.png')
# 2) as duas telas
def cor(s):return s.replace('#aa3336',BG).replace('#f3a9a4','#c9a86a').replace('#ffd9d2','#b98f45').replace('#3a0709','#4a3418').replace('flood-opacity=".5"','flood-opacity=".38"')
E='#2b1512';V='#a5282d'
f=open('ostfim.py').read().replace("C='#fff6ec';O='#ffd27a'",f"C='{E}';O='{V}'").replace('devost.png','devostb.png')
f=f.replace('fill="{C}" stroke="#050507"','fill="#b3363a" stroke="#050507"').replace("1194,38,'#96272a'","1194,38,'#fff6ec'").replace("1240,40,C,1","1240,40,'#fff6ec',1")
f=f.replace("write(x)","write(cor(x))").replace('of1','og1').replace('of2','og2').replace('jesus-2027-final-1','jesus-2027-faixa-3').replace('jesus-2027-final-2','jesus-2027-faixa-4')
f=f.replace("cv2.imwrite('z.png'","cv2.imwrite('z.png'");exec(f)
