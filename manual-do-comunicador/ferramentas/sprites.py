# Gera sprites em pixel art (SVG) a partir de mapas ASCII e escreve o tema retrô.
import base64, urllib.parse, sys
PAL = {'k':'#0A1F44','o':'#FF6A00','y':'#FFD45A','w':'#FFFFFF','b':'#2D5BA8','l':'#9DB8F0','r':'#E5484D','g':'#C9D7F2','c':'#FFF6DC'}
def svg(rows, px=1):
    h=len(rows); w=max(len(r) for r in rows)
    rects=''.join(f'<rect x="{x}" y="{y}" width="1" height="1" fill="{PAL[ch]}"/>' for y,r in enumerate(rows) for x,ch in enumerate(r) if ch in PAL)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" shape-rendering="crispEdges">{rects}</svg>'
def uri(s): return "url(\"data:image/svg+xml;utf8,"+urllib.parse.quote(s)+"\")"
S = {}
S['camera'] = svg([
"....kkkk........",
"...kyyyyk.......",
"kkkkkkkkkkkkkkkk",
"kooooooooooookwk",
"kooookkkkkoooook",
"kooookbbbbbkoook",
"koookbllbbbbkook",
"koookbllbbbbkook",
"koookbbbbbbbkook",
"koookbbbbbbbkook",
"kooookbbbbbkoook",
"kooooookkkkooook",
"kkkkkkkkkkkkkkkk"])
S['cruz'] = svg([
"..kkk..",
"..kyk..",
"..kyk..",
"kkkykkk",
"kyyyyyk",
"kkkykkk",
"..kyk..",
"..kyk..",
"..kyk..",
"..kyk..",
"..kkk.."])
S['mic'] = svg([
"..kkkk..",
".kbbbbk.",
".kblbbk.",
".kbbbbk.",
".kblbbk.",
".kbbbbk.",
"k.kkkk.k",
"k......k",
".kk..kk.",
"...kk...",
"...kk...",
".kkkkkk."])
S['coracao'] = svg([
".rr.rr.",
"rrrrrrr",
"rrrrrrr",
".rrrrr.",
"..rrr..",
"...r..."])
S['nave'] = svg([
"......k......",
".....kyk.....",
".....kyk.....",
"....kyyyk....",
"....kybyk....",
"...kyyyyyk...",
"k..kyyyyyk..k",
"kk.kyyyyyk.kk",
"kykkyyyyykkyk",
"kyyyyyyyyyyyk",
"kkkkokkkokkkk",
"....o...o....",
"....y...y...."])
S['balao'] = svg([
".kkkkkkkk.",
"kwwwwwwwwk",
"kwkwkkwkwk",
"kwwwwwwwwk",
"kwkkwkkwwk",
"kwwwwwwwwk",
".kkkwkkkk.",
"...kwk....",
"...kk....."])
hearts = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 25 6" shape-rendering="crispEdges">' + ''.join(
  f'<g transform="translate({i*9} 0)">'+S['coracao'].split('shape-rendering="crispEdges">')[1].replace('</svg>','')+'</g>' for i in range(3)) + '</svg>'
binario = '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="44"><text x="0" y="16" font-family="monospace" font-size="15" font-weight="700" fill="#F4E6C1">0110 1001</text><text x="-36" y="38" font-family="monospace" font-size="15" font-weight="700" fill="#F4E6C1">1011 0010 1100</text></svg>'
# faixa de blocos (amarelo sobre amarelo mais escuro)
import random; random.seed(7)
cols=60; blocos=''
for x in range(cols):
    hgt = random.choice([1,1,2,2,3])
    for y in range(hgt):
        cor = '#F2B92E' if (x+y)%2 else '#FFE48A'
        blocos += f'<rect x="{x}" y="{4-y-1}" width="1" height="1" fill="{cor}"/>'
faixa = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {cols} 4" preserveAspectRatio="none" shape-rendering="crispEdges">{blocos}</svg>'
out = {k: uri(v) for k,v in S.items()}
out['vidas']=uri(hearts); out['binario']=uri(binario); out['faixa']=uri(faixa)
css = ":root{\n" + "\n".join(f"  --spr-{k}:{v};" for k,v in out.items()) + "\n}\n"
open(sys.argv[1],'w').write(css)
# também exporta SVGs inline para uso no HTML
import json; json.dump(S, open(sys.argv[2],'w'))
print('ok', len(css))
