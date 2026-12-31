import cv2,numpy as np,subprocess,math,random
a=cv2.imread('cl_cut.png',-1);ys,xs=np.where(a[...,3]>40);x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max();cv2.imwrite('cj_f.png',a[y0:y1+1,x0:x1+1]);FW,FH=x1-x0+1,y1-y0+1
a=cv2.imread('sa.png',-1);ys,xs=np.where(a[...,3]>40);cv2.imwrite('cj_s.png',a[ys.min():ys.max()-26,xs.min():xs.max()+1]);SW,SH=xs.max()-xs.min()+1,ys.max()-26-ys.min();print(FW,FH,SW,SH)
f=lambda n,p,w:f'@font-face{{font-family:{n};font-weight:{w};src:url({p})}}'
H='<!doctype html><meta charset="utf-8"><style>'+f('CC','ft/cabin-condensed/package/files/cabin-condensed-latin-400-normal.woff2',400)+f('CC','ft/cabin-condensed/package/files/cabin-condensed-latin-600-normal.woff2',600)+f('CC','ft/cabin-condensed/package/files/cabin-condensed-latin-700-normal.woff2',700)+f('CD','ft/cinzel-decorative/package/files/cinzel-decorative-latin-700-normal.woff2',700)+f('CG','cg.ttf',400)+'''
*{margin:0;box-sizing:border-box}body{width:1000px;height:1397px;overflow:hidden;font-family:CC;color:#1a1c3a}div,img,svg{position:absolute}
.b{inset:0;background:linear-gradient(135deg,#f9e07c,#d99a22 22%,#ffe998 40%,#cf8d1a 60%,#fbe48c 78%,#c98418)}
.h{inset:0;mix-blend-mode:soft-light;background:repeating-linear-gradient(115deg,#ff6ad5 0,#ffe66a 90px,#6affb0 180px,#6ac8ff 270px,#c08bff 360px,#ff6ad5 450px);opacity:.55}
.m{left:42px;top:42px;width:916px;height:1313px;border-radius:26px;background:radial-gradient(ellipse 90% 60% at 50% 30%,#e3f0ff,#9cc3f2 60%,#5f8fd8);box-shadow:inset 0 0 0 4px #7a4c08,0 0 0 3px #fff3b8}
</style>'''
def star(x,y,r,c,n=5,k=.42,rot=-90,ex=''):return '<path d="M'+'L'.join(f'{x+(r if j%2==0 else r*k)*math.cos(math.radians(rot+j*180/n)):.1f} {y+(r if j%2==0 else r*k)*math.sin(math.radians(rot+j*180/n)):.1f}' for j in range(2*n))+f'Z" fill="{c}" {ex}/>'
def orb(x,y,r,t):  # simbolos proprios: cruz, onda, coracao
    c={'cruz':('#ffe58a','#d08a12'),'agua':('#8fd6ff','#1c5fc4'),'manto':('#6f86ee','#1d2a86')}[t];s=r/24
    g=f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c[1]}" stroke="#fff" stroke-width="{3*s:.1f}"/><circle cx="{x-3*s}" cy="{y-4*s}" r="{r*.74:.1f}" fill="{c[0]}" opacity=".55"/>'
    if t=='cruz':g+=f'<path d="M{x-4*s} {y-15*s}h{8*s}v{9*s}h{9*s}v{8*s}h{-9*s}v{15*s}h{-8*s}v{-15*s}h{-9*s}v{-8*s}h{9*s}z" fill="#4a2a02"/>'
    if t=='agua':g+=''.join(f'<path d="M{x-14*s} {y+d*s}q{7*s} {-8*s} {14*s} 0t{14*s} 0" fill="none" stroke="#fff" stroke-width="{4*s}" stroke-linecap="round"/>' for d in(-6,3,12))
    if t=='manto':g+=f'<path d="M{x} {y-15*s}L{x+13*s} {y+13*s}Q{x} {y+18*s} {x-13*s} {y+13*s}Z" fill="#ffe07a"/>'+star(x,y+5*s,5*s,'#1d2a86')
    return g
AX,AY,AW,AH=84,150,832,612
rd=random.Random(5)
art=f'<svg width="{AW}" height="{AH}"><defs><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#132a7c"/><stop offset=".42" stop-color="#3f6fd0"/><stop offset=".7" stop-color="#ffc977"/><stop offset="1" stop-color="#ffe9b0"/></linearGradient><linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fc0f0"/><stop offset="1" stop-color="#154a9c"/></linearGradient></defs><rect width="{AW}" height="{AH}" fill="url(#c)"/>'
for _ in range(46):
    x,y=rd.uniform(10,AW-10),rd.uniform(8,250);art+=star(x,y,rd.choice((3,4,6,9)),'#fff4c4',4,.28)
for x,y,s in((60,300,1),(640,120,.8),(420,90,.6)):art+=f'<path transform="translate({x} {y}) scale({s})" d="M0 40q-6-28 24-28q12-30 46-16q30-20 48 10q34-4 30 34z" fill="#fff" opacity=".8"/>'
art+=f'<path d="M0 455Q130 385 300 430T600 405T{AW} 430V{AH}H0Z" fill="#2f8f4e"/><path d="M0 485Q200 440 430 470T{AW} 465V{AH}H0Z" fill="#1d6e3a"/></svg>'
sw=500;sh=sw*SH/SW
art+=f'<img src="cj_s.png" style="left:{AW-sw+6}px;top:{488-sh:.0f}px;width:{sw}px">'
art+=f'<svg width="{AW}" height="{AH}"><path d="M0 505Q210 478 430 494T{AW} 484V{AH}H0Z" fill="url(#r)" stroke="#0f3a78" stroke-width="4"/>'
for _ in range(34):
    x,y=rd.uniform(0,AW-60),rd.uniform(512,AH-8);w=rd.uniform(26,64);art+=f'<path d="M{x:.0f} {y:.0f}q{w/4:.0f} -7 {w/2:.0f} 0t{w/2:.0f} 0" fill="none" stroke="#d9f3ff" stroke-width="3" stroke-linecap="round" opacity=".75"/>'
art+='</svg>'
fh=590;fw=fh*FW/FH;fx=AX+232-fw/2;fy=AY+AH-fh-6
line=lambda y:f'<div style="left:84px;top:{y}px;width:832px;height:3px;background:#1a1c3a55"></div>'
def poder(y,orbs,nome,val,txt):
    s=f'<svg style="left:84px;top:{y-6}px" width="180" height="60">'+''.join(orb(28+k*56,30,24,t) for k,t in enumerate(orbs))+'</svg>'
    return s+f'<div style="left:{84+len(orbs)*56+14}px;top:{y-3}px;font:700 45px CC">{nome}</div><div style="right:88px;top:{y-6}px;font:700 50px CC">{val}</div><div style="left:88px;top:{y+54}px;width:824px;font:400 31px/36px CC">{txt}</div>'
c='<div class="b"></div><div class="h"></div><div class="m"></div>'
c+='<div style="left:88px;top:54px;font:700 25px/30px CC;letter-spacing:1px;color:#fff;background:#1d2a86;border-radius:20px;padding:2px 18px 3px">NOSSA SENHORA</div>'
c+='<div style="left:86px;top:94px;font:700 54px/54px CD;letter-spacing:-1px;white-space:nowrap">Aparecida</div>'
c+='<div style="right:150px;top:82px;font:700 27px/26px CC;color:#b01f24;text-align:right">FESTA<br>OUT</div><div style="right:0;top:0"></div>'
c=c.replace('<div style="right:150px;top:82px;font:700 27px/26px CC;color:#b01f24;text-align:right">FESTA<br>OUT</div><div style="right:0;top:0"></div>','<div style="right:148px;top:78px;font:700 62px/62px CC;color:#b01f24"><span style="font-size:26px;margin-right:7px">FESTA</span>12/10</div><svg style="left:858px;top:78px" width="64" height="64">'+orb(32,32,28,'cruz')+'</svg>')
c+=f'<div style="left:{AX-12}px;top:{AY-0}px;width:{AW+24}px;height:{AH+12}px;background:linear-gradient(135deg,#fff2b0,#c98a1c 30%,#ffeaa0 55%,#b87812);box-shadow:0 5px 12px #0007"></div><div style="left:{AX}px;top:{AY+6}px;width:{AW}px;height:{AH}px;overflow:hidden">{art}<div style="inset:0;mix-blend-mode:overlay;opacity:.33;background:linear-gradient(115deg,#0000 18%,#ff8be0 30%,#fff39a 38%,#8dffd0 46%,#8dc8ff 54%,#0000 68%)"></div></div>'
c+=f'<img src="cj_f.png" style="left:{fx:.0f}px;top:{fy+6:.0f}px;width:{fw:.0f}px;filter:drop-shadow(0 0 5px #fff3b8) drop-shadow(0 0 2px #fff3b8) drop-shadow(0 8px 8px #0006)">'
c+=f'<div style="left:{fx+fw*.585:.0f}px;top:{fy+6+fh*.775:.0f}px;font:{fh*.034:.0f}px CG;letter-spacing:.6px;color:#f0d596;transform-origin:0 0;transform:rotate(-92deg);white-space:nowrap">@chagas_criativo</div>'
c+='<div style="left:120px;top:784px;width:760px;height:38px;text-align:center;font:600 26px/37px CC;background:linear-gradient(90deg,#d99a22,#ffeb9e 50%,#d99a22);border:2px solid #7a4c08;transform:skewX(-14deg)"><span style="display:inline-block;transform:skewX(14deg)">Imagem de terracota  ·  36 cm  ·  Rio Paraíba do Sul, 1717</span></div>'
c+=poder(846,['agua','agua'],'Pesca Milagrosa','1717','Três pescadores lançaram as redes e encontraram a imagem no rio. Depois, as redes se encheram de peixes.')
c+=line(982)+poder(1000,['manto','cruz'],'Manto de Mãe','<span style="font:700 74px/50px DejaVu Sans">∞</span>','Acolhe debaixo do seu manto todos os filhos que pedem a sua intercessão junto de Jesus.')
c+=line(1136)
for x,w,t,v in((84,270,'oração','Ave-Maria'),(364,270,'santuário','Aparecida, SP'),(644,270,'padroeira desde','1930')):c+=f'<div style="left:{x}px;top:1146px;width:{w}px;text-align:center;font:400 24px/26px CC">{t}<br><b style="font-size:33px;line-height:36px">{v}</b></div>'
c+='<div style="left:84px;top:1222px;width:832px;height:62px;border:2px solid #7a4c08;background:#fff8dccc;border-radius:8px;text-align:center;font:600 29px/57px CC">“Fazei tudo o que Ele vos disser.”  <span style="font-weight:400">(Jo 2,5)</span></div>'
c+='<div style="left:88px;top:1297px;font:33px CG;letter-spacing:1px">@chagas_criativo</div><div style="right:128px;top:1299px;font:700 27px CC">Coleção Santos  ·  Nº 001</div><svg style="left:880px;top:1294px" width="40" height="40">'+star(20,21,17,'#1a1c3a')+'</svg>'
open('cj1.html','w').write(H+c)
# verso proprio
v='<div class="b"></div><div class="h"></div><div style="inset:42px;border-radius:26px;background:radial-gradient(circle at 50% 50%,#2f8f55,#17603a 55%,#0a3520);box-shadow:inset 0 0 0 4px #7a4c08,0 0 0 3px #fff3b8;overflow:hidden"></div><svg width="1000" height="1397">'
for k,r in enumerate((400,372)):v+=f'<circle cx="500" cy="698" r="{r}" fill="none" stroke="#f0c65a" stroke-width="{8 if k==0 else 3}"/>'
for j in range(12):v+=star(500+330*math.sin(j*math.pi/6),698-330*math.cos(j*math.pi/6),22,'#ffe07a')
v+='<circle cx="500" cy="698" r="272" fill="#1d2f8c" stroke="#f0c65a" stroke-width="10"/><circle cx="500" cy="698" r="250" fill="none" stroke="#f0c65a" stroke-width="3" opacity=".7"/>'
for x,y in((108,108),(892,108),(108,1289),(892,1289)):v+=star(x,y,34,'#f0c65a',4,.3)
v+='<defs><linearGradient id="o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset="1" stop-color="#e0a02a"/></linearGradient></defs>'
tt=lambda t,y,s:f'<text x="500" y="{y}" text-anchor="middle" font-family="CD" font-weight="700" font-size="{s}" fill="url(#o)">{t}</text>'
v+=tt('Coleção',176,58)+tt('Santos',262,100)+'<text x="500" y="1212" text-anchor="middle" font-family="CG" font-size="44" letter-spacing="2" fill="#ffe9a6">@chagas_criativo</text><text x="500" y="1268" text-anchor="middle" font-family="CG" font-size="44" letter-spacing="2" fill="#ffe9a6">@chagas_catolico</text></svg><img src="lgw.svg" style="left:330px;top:590px;width:340px">'
open('cj2.html','w').write(H+v)
subprocess.run(['node','rs.js','cj1,1000,1397,3','cj2,1000,1397,3'],check=True)
cv2.imwrite('z.png',np.hstack([cv2.resize(cv2.imread(f'cj{n}.png'),(900,1257),interpolation=3) for n in(1,2)]))

C=lambda n,l,t,w,r:f'<img src="cj{n}.png" style="left:{l}px;top:{t}px;width:{w}px;transform:rotate({r}deg);border-radius:{w*.045:.0f}px;box-shadow:0 2px 4px #0006,0 26px 50px #000a">'
open('cjp.html','w').write('<!doctype html><meta charset="utf-8"><style>*{margin:0}body{width:1080px;height:1350px;background:radial-gradient(ellipse 85% 65% at 50% 40%,#3d6f4c,#2b5439 60%,#1c3b28);overflow:hidden}img{position:absolute}</style>'+C(2,400,140,600,10)+C(1,105,150,710,-5)+'<img src="lgw.svg" style="left:485px;top:1236px;width:110px;opacity:.92">')
subprocess.run(['node','rs.js','cjp,1080,1350,2.8444444'],check=True)
D='/home/user/Chagas019/artes/carta-aparecida/'
a=cv2.resize(cv2.imread('cjp.png'),(3072,3840),interpolation=2);cv2.imwrite(D+'carta-jogo-aparecida-post-4k.jpg',a,[1,95])
A,B=cv2.imread('cj1.png'),cv2.imread('cj2.png');cv2.imwrite(D+'carta-jogo-aparecida-frente.jpg',A,[1,95]);cv2.imwrite(D+'carta-jogo-aparecida-verso.jpg',B,[1,95]);print(a.shape,A.shape,B.shape)
cv2.imwrite('z.png',np.hstack([cv2.resize(a,(960,1200),interpolation=3),cv2.resize(A[100:2500,100:1900],(900,1200),interpolation=3)]))
