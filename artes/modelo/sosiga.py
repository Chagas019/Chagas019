import subprocess,cv2,numpy as np
D={'y5':('#2c4d3500,#2b4b34 62%','#f3d27c'),'x7':('#02602d00,#024f24 55%,#00421c','#f7d14a')}
for n,(g,o) in D.items():
    s=open(n+'.html').read()
    i=s.index('<p style="left:0;top:62px');fundo=s[:i]
    # titulo do Criativo: o mesmo degrade, maior e centralizado
    j=s.index('Chagas Criativo');a=s.rfind('<svg',0,j);b=s.index('</svg>',j)+6;t=s[a:b]
    P=lambda y,x:f'<p style="left:0;top:{y}px;width:1080px;margin:0;text-align:center;font:56px/64px IS;letter-spacing:.6px;color:#f7eccb">{x}</p>'
    c=lambda x:f'<span style="color:{o}">{x}</span>'
    t=f'<div style="left:0;top:0;width:1080px;height:1350px;transform-origin:540px 344px;transform:translateY(-88px) scale(1.12)">{t}</div>'
    open(n+'s.html','w').write(fundo+P(88,f'Para {c("mais artes")} como essa, siga')+t+P(300,f'no {c("Instagram")}')+f'<img src="instahd.png" style="left:115px;top:408px;width:850px;filter:drop-shadow(0 22px 24px #0007)"><div style="left:0;top:1120px;width:1080px;height:230px;background:linear-gradient({g})"></div><img src="lgw.svg" style="left:490px;top:1258px;width:100px;opacity:.95"></div>')
ps=[subprocess.Popen(['node','g4k.js',n+'s',n+'.png']) for n in D]
for p in ps:assert p.wait()==0
cv2.imwrite('z.png',np.hstack([cv2.resize(cv2.imread(n+'.png')[...,:3],(960,1200),interpolation=3) for n in('x7','y5')]))
