# story "Gostou do wallpaper?": aparelhos com a arte + espaco pro adesivo de link
import cv2,subprocess
from arca import CS
D='position:absolute;margin:0;';P={'celular':'../pack/c/sao-carlo-acutis.jpg','tablet':'../pack/t/sao-miguel-arcanjo.jpg','notebook':'../pack/n/sao-francisco-de-assis.jpg'}
for t,w in(('celular',800),('tablet',1300),('notebook',2400)):
    a=cv2.imread(P[t]);cv2.imwrite(f'wl_{t}.jpg',cv2.resize(a,(w,a.shape[0]*w//a.shape[1]),interpolation=cv2.INTER_AREA),[1,95])
im=lambda t,x,y,w,h,r:f'<img src="wl_{t}.jpg" style="{D}left:{x}px;top:{y}px;width:{w}px;height:{h}px;border-radius:{r}px;object-fit:cover">'
S='box-shadow:0 0 0 3px #a9a5a2,0 24px 46px #2a060699'
dev=f'''<div style="{D}left:170px;top:0;width:740px;height:484px;border-radius:26px 26px 0 0;background:#111;box-shadow:0 20px 50px #2a060677"></div>{im('notebook',182,12,716,447,12)}<div style="{D}left:500px;top:12px;width:80px;height:13px;border-radius:0 0 8px 8px;background:#111"></div><div style="{D}left:116px;top:484px;width:848px;height:36px;border-radius:0 0 24px 24px;background:linear-gradient(#e4e4e6,#8e8e93);box-shadow:0 24px 40px #2a060688"></div><div style="{D}left:470px;top:484px;width:140px;height:11px;border-radius:0 0 10px 10px;background:#9b9b9f"></div>
<div style="{D}left:62px;top:132px;width:206px;height:436px;transform:rotate(-7deg);border-radius:40px;background:#111;{S}">{im('celular',9,9,188,418,32)}<div style="{D}left:75px;top:19px;width:56px;height:16px;border-radius:9px;background:#111"></div></div>
<div style="{D}left:722px;top:128px;width:312px;height:412px;border-radius:26px;background:#111;{S}">{im('tablet',12,12,288,388,14)}</div>'''
h=CS+f'''<style>body{{margin:0;overflow:hidden}}@font-face{{font-family:IR;src:url(ft/instrument-serif/package/files/instrument-serif-latin-400-normal.woff2)}}</style><div style="{D}left:0;top:0;width:1080px;height:1920px;overflow:hidden;background:linear-gradient(#a53b37,#96302c 55%,#7d1714)">
<svg style="{D}left:0;top:0" width="1080" height="1920" font-family="IR" text-anchor="middle" fill="#fdeee9"><text x="540" y="385" font-size="136" textLength="700" lengthAdjust="spacingAndGlyphs">GOSTOU DO</text><text x="540" y="520" font-size="150" textLength="860" lengthAdjust="spacingAndGlyphs">WALLPAPER?</text>
<g font-size="60"><text x="540" y="622">São <tspan fill="#ffb9a6">mais de 50 wallpapers</tspan> para</text><text x="540" y="690">celular, tablet e notebook.</text></g>
<text x="540" y="1440" font-size="70">Link abaixo</text><path d="M540 1462C544 1482 536 1500 540 1524M518 1503C527 1511 534 1518 540 1527C547 1517 554 1510 563 1502" fill="none" stroke="#ffb9a6" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>
<div style="{D}left:0;top:775px;width:1080px;height:600px">{dev}</div><img src="lgw.svg" style="{D}left:478px;top:1722px;width:124px"></div>'''
open('wl.html','w').write(h);subprocess.run(['node','rs.js','wl,1080,1920,2'],check=True);z=cv2.imread('wl.png')[...,:3];cv2.imwrite('../gostou-do-wallpaper-story-v3.jpg',z,[1,95]);print(z.shape);cv2.imwrite('zz.png',cv2.resize(z,(1080,1920),interpolation=3))
