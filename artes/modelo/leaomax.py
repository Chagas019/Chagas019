# Papa Leao XIV e o Max, no traco da Sagrada Familia
import subprocess,cv2,numpy as np
from giro import grao
FF=''.join(f'@font-face{{font-family:{n};src:url({u})}}' for n,u in dict(CG='cg.ttf',IS='ft2/instrument-serif/package/files/instrument-serif-latin-400-normal.woff2',BO='ft2/bodoni-moda/package/files/bodoni-moda-latin-400-normal.woff2').items())
DEF='''<defs><radialGradient id="bg" cx=".5" cy=".36" r=".85"><stop stop-color="#3a7098"/><stop offset=".5" stop-color="#28567a"/><stop offset="1" stop-color="#112c43"/></radialGradient><linearGradient id="fi" x2="0" y2="1"><stop stop-color="#0e2538" stop-opacity="0"/><stop offset=".55" stop-color="#0e2538" stop-opacity=".94"/><stop offset="1" stop-color="#0b1f30"/></linearGradient><filter id="ds" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#06141f" flood-opacity=".55"/></filter><linearGradient id="f2" x2="0" y2="1"><stop stop-color="#0b1f30" stop-opacity="0"/><stop offset="1" stop-color="#0b1f30"/></linearGradient></defs>'''
BG='<rect width="1080" height="1350" fill="url(#bg)"/>'
C,O='#f6f1e4','#f3cf95'
t=lambda s,x,y,f,c=C,a='middle',fam='IS',ex='':f'<text x="{x}" y="{y}" font-family="{fam}" font-size="{f}" text-anchor="{a}" fill="{c}" {ex}>{s}</text>'
ass=lambda x,y,r,f=23:f'<text transform="translate({x} {y}) rotate({r})" font-family="CG" font-size="{f}" fill="#7a5a2c">chagas_criativo</text>'
fig=lambda k,x,y:f'<g transform="translate({x} {y}) scale({k})" filter="url(#ds)"><image href="pmax_cut.png" width="1080" height="1350"/>{ass(452,482,7,18)}</g>'
LG=lambda x=490,y=1262:f'<image href="lgw.svg" x="{x}" y="{y}" width="100" height="60" opacity=".9"/>'
M=lambda y,f,o:t('MAX',540,y,f,C,fam='BO',ex=f'opacity="{o}" textLength="1010" lengthAdjust="spacingAndGlyphs"')
S={1:BG+M(424,500,.95)+fig(1.3,540-548*1.3,262)+'<rect y="880" width="1080" height="470" fill="url(#fi)"/>'+t('O novo amigo do',540,1108,70)+t('Papa Leão XIV',540,1216,126,O)+LG(),
2:BG+'<clipPath id="c"><rect width="1080" height="640"/></clipPath><g clip-path="url(#c)">'+fig(1.72,540-585*1.72,-8)+'</g><rect y="490" width="1080" height="152" fill="url(#f2)"/><rect y="640" width="1080" height="710" fill="#0b1f30"/>'
 +t('Quem é o Max?',540,738,104,O)+''.join(t(s,540,y,46) for s,y in(('É um filhote de chow-chow branco, presente',822),('de fiéis do Peru ao Papa Leão XIV.',876),('Ele já vive no Palácio Apostólico, onde as irmãs',956),('do apartamento papal cuidam dele, e também',1010),('pode correr pelos jardins de Castel Gandolfo.',1064)))+t('Notícia do telejornal italiano TG5, 27/12/2026.',540,1156,32,C,ex='opacity=".72"')+t('O Vaticano ainda não confirmou oficialmente.',540,1196,32,C,ex='opacity=".72"')+LG(),
3:BG+t(f'Para <tspan fill="{O}">mais artes</tspan> como essa, siga',540,560,68)+t('Chagas Criativo',540,730,158,O)+t(f'no <tspan fill="{O}">Instagram</tspan>',540,836,68)+LG()}
for i in S:open(f'lm{i}.html','w').write(f'<!DOCTYPE html><meta charset="utf-8"><style>{FF}*{{margin:0}}svg{{display:block}}</style><svg width="1080" height="1350" viewBox="0 0 1080 1350" xmlns="http://www.w3.org/2000/svg">{DEF}{S[i]}</svg>')
for p in[subprocess.Popen(['node','g4k.js',f'lm{i}',f'lm{i}.png']) for i in S]:assert p.wait()==0
q=[]
for i in S:
    o=grao(cv2.imread(f'lm{i}.png'));cv2.imwrite(f'../papa-leao-max-4k-{i}.jpg',o,[1,95]);print(o.shape);q.append(cv2.resize(o,(800,1000),interpolation=3))
cv2.imwrite('z.png',np.hstack(q))
