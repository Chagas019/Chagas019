import re,subprocess
s=open('sn.py').read();exec(s[:s.index('for n,c in P.items')])
def wl(n,W,H,k,top,cx,e):
    st=f'width:{W}px;height:{H}px'
    ti=nome(cx,top,e,76).replace('width="1080" height="1350"',f'width="{W}" height="{H}"')
    open(n+'.html','w').write(CS+f'<div class="p" style="{st}">{ti}{J(k,cx-500*k,top-70*e-8*k)}</div>')
wl('w_p',1080,2340,.86,830,540,1);wl('w_t',1080,1538,.7,370,550,1);wl('w_l',1920,1200,.58,250,960,.8)
ps=[subprocess.Popen(['node','gotx.js',n]) for n in('w_p','w_t','w_l')];[p.wait() for p in ps]
subprocess.run(['python3','md.py'],check=True,capture_output=True);subprocess.run(['cp','dev.png','devs.png'])
tit=lambda t,y,fs:f'<svg style="left:0;top:0" width="1080" height="1350"><defs><linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b07a2c"/><stop offset="1" stop-color="#7a4a14"/></linearGradient></defs><text x="540" y="{y}" font-size="{fs}" text-anchor="middle" fill="url(#h)" font-family="CD" font-weight="700">{t}</text></svg>'
tx=lambda y,t,fs=54,lh=66:f'<div style="left:0;top:{y}px;width:1080px;text-align:center;font:{fs}px/{lh}px IS;letter-spacing:.6px;color:#3d2c14">{t}</div>'
b=lambda t:f'<span style="color:#96590f">{t}</span>'
P={3:raio(540,-60,300,900,.22,72)+tit('Gostou da arte?',212,91)+tx(262,'Adquira '+b('mais de 50 wallpapers')+'<br>católicos para iPhone, celular,<br>tablet e computador.')+'<div style="left:30px;top:1010px;width:1020px;height:70px;background:radial-gradient(closest-side,#5a430077,#0000)"></div><img src="devs.png" style="left:30px;top:520px;width:1020px">'+'<div style="left:270px;top:1130px;width:540px;height:84px;border-radius:42px;background:#7a4a14;text-align:center;font:50px/82px IS;letter-spacing:1px;color:#fbf4e4">LINK NOS DESTAQUES</div>'+LG,
4:raio(540,-60,300,900,.22,72)+tx(92,'Para '+b('mais artes')+' como essa, siga',58)+tit('Chagas Criativo',270,92)+'<img src="instahd.png" style="left:150px;top:350px;width:780px;filter:drop-shadow(0 22px 24px #3a2a0066)"><div style="left:0;top:1130px;width:1080px;height:220px;background:linear-gradient(#cdb99200,#c9b48c 62%,#c6b087)"></div>'+LG}
for n,c in P.items():open(f'n{n}.html','w').write(CS+f'<div class="p">{c}</div>')
ps=[subprocess.Popen(['node','g4k.js',f'n{n}',f'n{n}.png']) for n in P];[p.wait() for p in ps]
import cv2,numpy as np
cv2.imwrite('z.png',np.hstack([cv2.resize(cv2.imread(f'n{i}.png'),(960,1200),interpolation=3) for i in P]))
