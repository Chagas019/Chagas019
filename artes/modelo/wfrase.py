# slide de frase: fundo bege-marrom, serifada inclinada, sublinhado a mao, nome embaixo
import cv2,subprocess
from arca import CS
t=CS+'''<style>@font-face{font-family:II;src:url(ft/instrument-serif/package/files/instrument-serif-latin-400-italic.woff2)}</style><div class="p" style="background:linear-gradient(#e8dfd0,#d5c9b7 42%,#ab9987 82%,#8d7a6c)">
<svg style="position:absolute;left:0;top:0" width="1080" height="1350" font-family="II" fill="#241914"><g transform="translate(0 -190)">
<text x="130" y="560" font-size="124" letter-spacing="-2">Dai-me almas</text>
<text x="133" y="640" font-size="66">e ficai com o resto.</text>
<text x="133" y="752" font-size="66">O que me importa é uma</text>
<text id="j" x="130" y="862" font-size="124" letter-spacing="-2">juventude santa!</text>
<path d="M134 893C330 884 560 882 838 889C660 890 420 893 262 902" fill="none" stroke="#a0452f" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
<text x="133" y="985" font-size="50" fill="#3f2f27">São João Bosco</text></g></svg>
<img src="wb_m.png" style="position:absolute;left:440px;top:372px;width:820px;height:1093px;mix-blend-mode:multiply"><img src="wb_f.png" style="position:absolute;left:440px;top:372px;width:820px;height:1093px">
<p style="left:0;width:1080px;top:1276px;text-align:center;font:34px CG;color:#2c1f18">chagas_criativo</p></div>'''
open('wf.html','w').write(t);subprocess.run(['node','g4k.js','wf','wf_o.png'],check=True);z=cv2.imread('wf_o.png')[...,:3];cv2.imwrite('../wellington-frase-v3-4k.jpg',z,[1,95]);print(z.shape);cv2.imwrite('zz.png',cv2.resize(z,(1080,1350),interpolation=3))
