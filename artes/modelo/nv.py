src=open('estj.py').read().rsplit('for i,b in ps.items()',1)[0];exec(src)
def J(k,x,y,ex=''):return f'<img src="jv.png" style="left:{x:.1f}px;top:{y:.1f}px;width:{1200*k:.1f}px;filter:drop-shadow(0 0 24px #0008);{ex}">'
import re
strip=lambda b:re.sub(r'<img src="jo[^>]*>\s*<div[^>]*>VERBO</div>','@@',b)
k=.6
a=strip(ps[1]);ps[1]=a.replace('@@',J(k,540-590*k,370-38*k)).replace('<div style="left:200px;top:1186px','<div style="display:none;top:1186px')
k=1.12
ps[2]=strip(ps[2]).replace('@@',f'<div style="left:0;top:0;width:1080px;height:1350px;-webkit-mask-image:linear-gradient(#0000 500px,#000 640px)">'+J(k,540-665*k,606-655*k,'position:absolute')+'</div>')
k=.85;sm=705;cx=1080-(sm-598)*k;B=lambda c:raios(c,-420,.09,60)+burst(c,420,345,535)
for n,off in((4,0),(5,1080)):
    t=strip(ps[n]);ps[n]=B(cx-off)+J(k,1080-sm*k-off,56-38*k)+t.split('@@')[1]
N=[1,2,4,5]
if __name__=='__main__':
    for i in N:open(f'v{i}.html','w').write(CSS+f'<div class="p">{ps[i]}</div>')
