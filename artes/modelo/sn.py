import math,random,subprocess
CS='''<style>@font-face{font-family:CD;font-weight:700;src:url(ft2/cinzeldeco/package/files/cinzel-decorative-latin-700-normal.woff2)}@font-face{font-family:IS;src:url(ft2/instrument-serif/package/files/instrument-serif-latin-400-normal.woff2)}
body{margin:0}.p{position:relative;width:1080px;height:1350px;overflow:hidden;background:radial-gradient(ellipse 90% 70% at 50% 34%,#fbf4e4,#fbf4e400),linear-gradient(#efe4cd,#dccaa8 60%,#c6b087)}.p>*{position:absolute}</style>'''
def raio(cx,cy,r0,r1,op=1,n=64,seed=3):
    R=random.Random(seed);o=f'<svg style="left:0;top:0" width="1080" height="1350" stroke="#b08d54" fill="#b08d54" stroke-width="3" stroke-linecap="round" opacity="{op}">'
    for i in range(n):
        a=2*math.pi*i/n;b=r1*(1 if i%4==0 else .78+.14*R.random());p=lambda r:f'{cx+r*math.cos(a):.0f} {cy+r*math.sin(a):.0f}'
        o+=f'<path d="M{p(r0)}L{p(b)}"/>'
        if i%4==0:
            x,y=cx+(r1+34)*math.cos(a),cy+(r1+34)*math.sin(a);s=17
            o+=f'<path stroke="none" d="M{x:.0f} {y-s:.0f}Q{x:.0f} {y:.0f} {x+s:.0f} {y:.0f}Q{x:.0f} {y:.0f} {x:.0f} {y+s:.0f}Q{x:.0f} {y:.0f} {x-s:.0f} {y:.0f}Q{x:.0f} {y:.0f} {x:.0f} {y-s:.0f}Z"/>'
    return o+'</svg>'
def nome(x,y,e,gap):
    f=lambda t,X,Y,s,an:f'<text x="{X}" y="{Y}" font-size="{s}" text-anchor="{an}">{t}</text>'
    st='<path d="M0 -15Q0 0 15 0Q0 0 0 15Q0 0 -15 0Q0 0 0 -15Z" transform="translate(%d %d)"/>'
    return f'<svg style="left:0;top:0" width="1080" height="1350"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="-190" x2="0" y2="0"><stop offset="0" stop-color="#b07a2c"/><stop offset="1" stop-color="#7a4a14"/></linearGradient></defs><g transform="translate({x} {y}) scale({e})" fill="url(#g)" font-family="CD" font-weight="700">'+f('Papa',-gap,-158,84,'end')+f('Leão',-gap,0,158,'end')+f('XIV',gap,0,158,'start')+'</g></svg>'
J=lambda k,x,y,ex='':f'<img src="mp.png" style="left:{x:.1f}px;top:{y:.1f}px;width:{1200*k:.1f}px;{ex}">'
LG='<img src="lgw.svg" style="left:490px;top:1262px;width:100px;filter:brightness(0);opacity:.75">'
k=.64;mx=572
P={1:raio(mx,430,170,400,.36)+nome(mx,330,1,76)+f'<svg style="left:0;top:0" width="1080" height="1350"><path d="M230 1208L560 1196L900 1208L640 1222Z" fill="#6b4f22" opacity=".35"/></svg>'+J(k,mx-500*k,262-8*k)+LG,
2:raio(540,470,455,640,.6,72)+'<svg style="left:0;top:0" width="1080" height="1350"><g fill="none" stroke-linecap="round"><circle cx="540" cy="470" r="395" fill="#fffaf0" opacity=".8"/>'+''.join(f'<ellipse cx="{540+dx}" cy="{470+dy}" rx="{r}" ry="{r+q}" stroke="{c}" stroke-width="{w}" opacity=".5" stroke-dasharray="{d}" transform="rotate({a} 540 470)"/>' for dx,dy,r,q,c,w,d,a in[(4,-3,398,5,'#fffaf0',9,'900 90',20),(-5,4,408,-4,'#fff6e0',5,'620 160',140)])+'</g></svg>'+J(1.28,540-548*1.28,112-8*1.28),
3:nome(556,700,.86,22)+'<div style="left:0;top:1130px;width:1080px;text-align:center;font:34px/44px IS;letter-spacing:2px;color:#6d4414">SIGA CHAGAS CRIATIVO</div><svg style="left:398px;top:1190px" width="284" height="50"><g fill="none" stroke="#6d4414" stroke-width="3.4"><rect x="4" y="6" width="34" height="34" rx="10"/><circle cx="21" cy="23" r="8"/></g><circle cx="31" cy="13" r="2.4" fill="#6d4414"/><text x="52" y="33" font-family="IS" font-size="34" letter-spacing=".6" fill="#6d4414">@chagas_criativo</text></svg>'}
for n,c in P.items():open(f'n{n}.html','w').write(CS+f'<div class="p">{c}</div>')
ps=[subprocess.Popen(['node','g4k.js',f'n{n}',f'n{n}.png']) for n in P];[p.wait() for p in ps]
import cv2,numpy as np
cv2.imwrite('z.png',np.hstack([cv2.resize(cv2.imread(f'n{i}.png'),(800,1000),interpolation=3) for i in P]))
