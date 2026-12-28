# wallpapers do ostensorio 2027 (nº 1 da nova colecao): amplia a cena do os4.html nos 3 formatos
import cv2,re,math,random,subprocess,os
from giro import grao
h=open('os4.html').read();random.seed(9);cx,cy=548,560;R=''
for a,(r0,r1,n) in enumerate([(1090,1290,92),(1320,1540,104),(1570,1800,120),(1830,2080,136)]):
    for i in range(n):
        an=2*math.pi*(i+(a%2)*.5)/n+random.uniform(-.01,.01);f=random.uniform(-30,30);c,s=math.cos(an),math.sin(an);w=random.uniform(5,7.5);m=(r0+r1)/2
        P=lambda r,d:f'{cx+r*c-d*s:.1f} {cy+r*s*1.12+d*c:.1f}'
        R+=f'<path d="M{P(r0+f,0)}Q{P(m,w)} {P(r1+f,w*.35)}L{P(r1+f,-w*.35)}Q{P(m,-w)} {P(r0+f,0)}Z" fill="#f3a9a4" opacity=".11"/>'
E=2400
M0,B0,SL,SB=1252.70,1297.03,0.1936,0.2410
ALT=f'''<path d="M1.5 {M0}L-{E} {M0+SL*E}V4000H1080V1346H1.5Z" fill="#122646"/><path d="M1.5 {M0}L-{E} {M0+SL*E}V{B0+SB*E}L1.5 {B0}Z" fill="#1c447d"/>
<path d="M149 1348L-311 1751H12L221 1348Z" fill="#061429"/><path d="M1027.500 1348H1058L976 1562Z" fill="#1d447e"/><path d="M2 {M0}L-{E} {M0+SL*E}" stroke="#050507" stroke-width="4.4"/>'''
os.makedirs('../nova2',exist_ok=True)
#        W,H,escala, x0,y0,largura, logo(x centro,y,larg)
T=dict(celular=(645,1398,3,0,-610,1080,540,1455,150),tablet=(834,1112,3,-60,-140,1140,520,1262,122),notebook=(1280,800,3,-1130,-45,2210,440,1243,108))
for k,(W,H,s,x0,y0,vw,lx,ly,lw) in T.items():
    t=re.sub(r'<svg width="1080" height="1350" viewBox="0 0 1080 1350"',f'<svg width="{W}" height="{H}" viewBox="{x0} {y0} {vw} {vw*H/W:.1f}"',h)
    t=t.replace('<rect width="1080" height="1350" fill="#aa3336"/>',f'<rect x="-3000" y="-3000" width="6000" height="7000" fill="#aa3336"/>{R}')
    t=t.replace('<image href="ost4_f.png"',ALT+'<image href="ost4_f.png"').replace('<image href="lgw.svg" x="485" y="1240" width="110" height="66"',f'<image href="lgw.svg" x="{lx-lw/2}" y="{ly}" width="{lw}" height="{lw*.6}"')
    open(f'ow_{k}.html','w').write(t)
subprocess.run(['node','rs.js']+[f'ow_{k},{v[0]},{v[1]},{v[2]}' for k,v in T.items()],check=True)
for k in T:
    z=grao(cv2.imread(f'ow_{k}.png'));cv2.imwrite(f'../nova2/jesus-2027-ostensorio-{k}.jpg',z,[1,93]);print(k,z.shape)
