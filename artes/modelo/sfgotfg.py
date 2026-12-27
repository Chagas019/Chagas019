import cv2,numpy as np,subprocess,math,random
F='ft2/eb-garamond/package/files/eb-garamond-latin-'
CS=f'''<!DOCTYPE html><meta charset="utf-8"><style>@font-face{{font-family:GO;src:url(ft3/unifrakturcook/package/files/unifrakturcook-latin-700-normal.woff2)}}@font-face{{font-family:GM;src:url(ft3/unifrakturmaguntia/package/files/unifrakturmaguntia-latin-400-normal.woff2)}}@font-face{{font-family:CG;src:url(cg.ttf)}}@font-face{{font-family:GI;font-style:italic;src:url({F}500-italic.woff2)}}
body{{margin:0}}.p{{position:relative;width:1080px;height:1350px;overflow:hidden;background:radial-gradient(ellipse 80% 60% at 50% 45%,#1d1917,#0f0d0c 75%)}}.p>*{{position:absolute}}svg{{position:absolute;left:0;top:0}}.t{{font-family:GI;font-style:italic;color:#d8cdbd;margin:0;white-space:nowrap}}.t b{{font-weight:500;color:#df8a78}}</style>'''
def p(x,y,fs,lh,t,ex=''):return f'<p class="t" style="left:{x}px;top:{y}px;font-size:{fs}px;line-height:{lh}px;{ex}">{t}</p>'
cen='width:1080px;text-align:center'
LG='<img src="lgw.svg" style="left:490px;top:1262px;width:100px;opacity:.75">'
DF='''<defs><linearGradient id="nm" x2="0" y2="1"><stop stop-color="#7d7065"/><stop offset="1" stop-color="#50473f"/></linearGradient>
<linearGradient id="fa" x2="0" y2="1"><stop stop-color="#d96a63"/><stop offset=".55" stop-color="#b14643"/><stop offset="1" stop-color="#5e1d1f"/></linearGradient><linearGradient id="fb" x2="0" y2="1"><stop stop-color="#f3b39c"/><stop offset=".6" stop-color="#e08b68"/><stop offset="1" stop-color="#a04a38"/></linearGradient>
<linearGradient id="mt" x2="1" y2="0"><stop stop-color="#8f887f"/><stop offset=".5" stop-color="#d9d2c6"/><stop offset=".52" stop-color="#6b655e"/><stop offset="1" stop-color="#46413c"/></linearGradient>
<linearGradient id="pn" x2="1" y2="1"><stop stop-color="#e9d9bd"/><stop offset="1" stop-color="#b39a7a"/></linearGradient><linearGradient id="rk" x2="0" y2="1"><stop stop-color="#6d6259"/><stop offset="1" stop-color="#2a2522"/></linearGradient></defs>'''
sv=lambda b,ex='':f'<svg width="1080" height="1350" viewBox="0 0 1080 1350" style="{ex}">{DF}{b}</svg>'
def T(t,y,fs,f='GO',c='url(#nm)'):return f'<text x="540" y="{y}" font-family="{f}" font-size="{fs}" text-anchor="middle" fill="{c}">{t}</text>'
# chama: contorno proprio, base arredondada
BASE='M540 1218C330 1226 172 1120 148 948C134 846 176 770 246 716C240 762 256 792 292 806C330 734 262 690 268 604C274 524 350 474 372 392C420 430 438 474 430 526C474 486 500 420 474 340C590 382 668 452 676 556C710 540 728 508 726 470C812 540 838 622 812 700C846 696 872 676 886 646C948 742 962 860 934 962C896 1112 746 1212 540 1218Z'
MEIO='M540 1196C388 1200 262 1112 240 978C228 900 268 842 330 800C326 850 344 884 384 896C424 800 366 744 398 640C450 690 472 730 466 784C520 720 540 640 516 548C614 616 652 700 640 790C684 776 704 744 706 706C786 790 850 880 838 972C822 1108 700 1190 540 1196Z'
chama=lambda a,b,o=1:f'<g opacity="{o}"><path d="{BASE}" fill="{a}"/><path d="{MEIO}" fill="{b}"/></g>'
def cruz(x,y,r,s,L):   # cruz processional com haste
    br='M-9 0L-11 -52L-25 -72L0 -98L25 -72L11 -52L9 0Z'
    c=''.join(f'<path transform="rotate({a}) scale(1 {k})" d="{br}"/>' for a,k in((0,1),(90,1),(270,1),(180,1.55)))
    return f'<g transform="translate({x} {y}) rotate({r}) scale({s})"><g fill="#b9b1a5" stroke="#0d0b0a" stroke-width="6" stroke-linejoin="round"><rect x="-8" y="130" width="16" height="{L}" fill="#7d6a58"/>{c}<circle r="19"/><path d="M-15 132H15L11 176H-11Z"/></g><g fill="#6d665e"><path d="M0 -92L22 -72L9 -52L8 0H0Z"/><path d="M0 0H9L16 118L0 146Z"/><path d="M92 0L72 22L52 9L0 8V0Z"/><path d="M-92 0L-72 22L-52 9L0 8V0Z"/><rect x="0" y="178" width="6" height="{L-52}" fill="#4c4037"/></g><circle r="9" fill="#a8302e" stroke="#0d0b0a" stroke-width="4"/></g>'
def bon(k,x,y,sy,clip='',fl='saturate(.72) brightness(.94) contrast(1.05)'):
    s=f'<text transform="translate(505 {sy}) rotate(-89)" font-family="CG" font-size="33" letter-spacing=".5" fill="#e6bd80">chagas_criativo</text>'
    return sv(f'<g style="filter:{fl}" transform="translate({x:.1f} {y:.1f}) scale({k})"><image href="fgp_cut.png" width="1080" height="1350"/>{s}</g>',clip)
def bandeira(x,y):   # tecido ao vento, preso na haste
    o='#0d0b0a'
    return f'''<g transform="translate({x} {y})" stroke="{o}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path fill="url(#pn)" d="M0 0C70 -34 128 26 206 -6C262 -28 300 6 352 -22C334 28 346 66 322 112C340 150 372 160 404 158C352 206 300 196 262 172C196 206 150 160 96 196C62 214 34 204 -14 214Z"/>
<g fill="#8e7558" stroke="none"><path d="M40 -8C84 40 70 130 30 206C70 210 84 200 98 194C120 120 116 40 84 -9Z" opacity=".75"/><path d="M206 -6C196 60 206 120 176 172C214 188 238 184 262 172C288 110 262 50 262 -14Z" opacity=".75"/><path d="M322 112C300 140 282 158 262 172C300 196 352 206 404 158C372 160 340 150 322 112Z" opacity=".55"/></g><path fill="none" stroke-width="3.5" d="M84 -9C116 40 120 120 98 194M206 -6C196 60 206 120 176 172M262 -14C262 50 288 110 262 172"/></g>'''
def cruzb(x,y):return f'<path transform="translate({x} {y})" d="M-9 -46H9V-14H36V4H9V56H-9V4H-36V-14H-9Z" fill="#97302d" opacity=".92"/>'
def pedra():
    s='stroke="#0d0b0a" stroke-width="5" stroke-linejoin="round"'
    return f'''<g {s}><path fill="url(#rk)" d="M120 1350L176 1246L258 1206L330 1150L470 1134L560 1146L700 1138L806 1170L868 1230L948 1262L990 1350Z"/><g fill="#8b7e72"><path d="M330 1150L470 1134L560 1146L520 1178L360 1186Z"/><path d="M560 1146L700 1138L806 1170L690 1190L520 1178Z" fill="#7b6f64"/><path d="M176 1246L258 1206L330 1150L360 1186L290 1240Z" fill="#574d45"/></g><g fill="#3c3530"><path d="M690 1190L806 1170L868 1230L770 1262Z"/><path d="M360 1186L520 1178L470 1270L290 1240Z" fill="#4a413a"/><path d="M520 1178L690 1190L770 1262L620 1300L470 1270Z" fill="#332d29"/></g></g>'''
som='<div style="left:0;top:1090px;width:1080px;height:260px;background:linear-gradient(#0f0d0c00,#0f0d0c 78%)"></div>'
k1=1.0;x1=540-522;y1=440
P={1:sv(T('Frei Gilson',186,168)+T('Padre Edmilson',338,150))+sv('<g transform="translate(0 85) scale(1 .93)">'+chama('url(#fa)','url(#fb)')+'</g>')+sv(cruz(652,428,13,.82,300))+f'<div style="left:0;top:0;width:1080px;height:1350px;clip-path:path(\'M0 0H1080V960H934C896 1112 746 1212 540 1218C330 1226 190 1120 148 960H0Z\')">{bon(k1,x1,y1,505)}<div style="position:absolute;left:0;top:960px;width:1080px;height:270px;background:linear-gradient(#0f0d0c00,#0f0d0cb0)"></div></div>'+LG+'<div style="left:800px;top:1268px;border:2px solid #6b6058;border-radius:22px;font:italic 25px/36px GI;letter-spacing:.5px;color:#a3978a;padding:0 18px">arraste pro lado ›</div>',
2:sv(chama('#2b2623','#3a332e'),'transform:translateY(60px) scale(1.12)')+sv(T('Dois corações,',128,88,'GM','#cfc3b2')+T('uma só missão',218,88,'GM','#cfc3b2'))+sv(cruz(562,322,5,.56,1250)+'<g transform="translate(551 408) scale(.95 .86)">'+bandeira(0,0)+cruzb(152,92)+'</g>')+sv(pedra())+bon(.54,540-520*.54,455,1105)+som+LG,
3:sv(chama('#1c1816','#231e1b'))+sv(T('Gostou do wallpaper?',190,100,'GM','#e6d8c3'))+p(0,232,46,60,'Adquira <b>mais de 50 wallpapers</b><br>católicos para iPhone, celular,<br>tablet e computador.',cen)+'<img src="devgo.png" style="left:30px;top:490px;width:1020px;filter:drop-shadow(0 18px 20px #000c)"><div style="left:270px;top:1124px;width:540px;height:84px;border-radius:42px;background:linear-gradient(#d2675f,#9c3937);text-align:center;font:italic 44px/78px GI;color:#fff3e6">Link nos destaques</div>'+LG,
4:sv(chama('#1c1816','#231e1b'))+p(0,92,50,60,'Para <b>mais artes</b> como essa, siga',cen)+sv(T('Chagas Criativo',290,136,'GM','#e6d8c3'))+'<img src="instahd.png" style="left:115px;top:396px;width:850px;filter:drop-shadow(0 22px 24px #000c)">'+som+LG}
if __name__=='__main__':
    for i in P:open(f'gg{i}.html','w').write(CS+f'<div class="p">{P[i]}</div>')
    for q in[subprocess.Popen(['node','g4k.js',f'gg{i}',f'gg{i}.png']) for i in P]:assert q.wait()==0
    I=[cv2.resize(cv2.imread(f'gg{i}.png')[...,:3],(800,1000),interpolation=3) for i in P];cv2.imwrite('z.png',np.hstack(I[:2]));cv2.imwrite('z2.png',np.hstack(I[2:]))
