F="../node_modules/@fontsource"
css=f"""
@font-face{{font-family:IT;font-weight:500;src:url({F}/inter-tight/files/inter-tight-latin-500-normal.woff2)}}
@font-face{{font-family:IT;font-weight:600;src:url({F}/inter-tight/files/inter-tight-latin-600-normal.woff2)}}
@font-face{{font-family:IT;font-weight:800;src:url({F}/inter-tight/files/inter-tight-latin-800-normal.woff2)}}
@font-face{{font-family:BM;font-weight:500;src:url({F}/bodoni-moda/files/bodoni-moda-latin-500-normal.woff2)}}
*{{margin:0;padding:0;box-sizing:border-box}}
.sl{{position:relative;width:1200px;height:1600px;overflow:hidden;background-size:cover;font-family:IT}}
.b{{position:absolute;display:flex;flex-direction:column;overflow:hidden}}
.r{{filter:url(#rough)}}
.h{{font-weight:800;letter-spacing:-.065em;line-height:.93}}
.u{{text-decoration:underline;text-decoration-thickness:.075em;text-underline-offset:.08em;text-decoration-skip-ink:none}}
.s{{font-weight:500;letter-spacing:-.035em;line-height:1.28}}
.s p+p{{margin-top:.55em}}
.su{{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}}
.sig{{position:absolute;left:0;width:100%;text-align:center;font-weight:500;font-size:19px;letter-spacing:-.03em}}
"""
B="#36241F"; C="#EFE2AE"
def P(txt): return "".join(f"<p>{t}</p>" for t in txt)
def box(x,y,w,h,inner,style="",cls="",fit=None,just="flex-start"):
    f=f' data-fit="{fit}"' if fit else ''
    return f'<div class="b {cls}"{f} style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;justify-content:{just};{style}">{inner}</div>'
def label(t,y,col,align="center",x=0,w=1200):
    return f'<div class="b r s su" style="left:{x}px;top:{y}px;width:{w}px;text-align:{align};font-size:21px;color:{col}">{t}</div>'
def refl(q,x,y,w,h,col,align="center"):
    return box(x,y,w,h,f'<div class="s" style="font-weight:800;letter-spacing:-.02em;font-size:15px;margin-bottom:6px">PARA REFLETIR:</div><div class="s su">{q}</div>',f"text-align:{align};color:{col};font-size:24px;align-items:{'center' if align=='center' else 'stretch'}","r",fit=24,just="flex-start")
def sig(y,col): return f'<div class="sig r su" style="top:{y}px;color:{col}">Chagas Católico</div>'

S=[]
# ---- 01 A ORIGEM (ref3)
S.append(f'''<div class="sl" id="s1" style="background-image:url(c1.png);color:{B}">
{label("01 — A origem",115,B,"left",125,600)}
{box(125,160,900,440,'<div class="h u">ANTES DE CRIAR ALGO PARA DEUS, PERMITA QUE DEUS TRANSFORME AQUILO QUE EXISTE DENTRO DE VOCÊ.</div>',"font-size:66px","r",fit=66,just="flex-end")}
{box(170,1062,915,380,'<div class="h" style="font-size:1.75em;margin-bottom:.45em">A criatividade não começa nas mãos, começa no interior.</div><div class="s">'+P(["Antes de existir uma fotografia, existe um olhar. Antes de existir uma arte, existe uma intenção. Antes de existir uma ideia, existe algo que nos inquieta por dentro.","Criar para Deus exige mais do que dominar ferramentas, conhecer técnicas ou acompanhar tendências. Exige compreender o que nos move.","Podemos produzir coisas extraordinárias e, ainda assim, esquecer o verdadeiro sentido daquilo que estamos fazendo.","A pergunta não é apenas o que estamos criando, mas o que existe dentro de nós enquanto criamos."])+'</div>',"text-align:right;font-size:22px","r",fit=22)}
{refl("Minha criatividade nasce do desejo de servir ou da necessidade de ser reconhecido?",200,1458,800,80,B)}
{sig(1550,B)}</div>''')
# ---- 02 A INTENÇÃO (ref5)
st=[("NEM TUDO",60),("AQUILO QUE",170),("É BONITO",0),("CARREGA",120),('<span class="u">PROPÓSITO.</span>',260)]
hl="".join(f'<div style="margin-left:{m}px">{t}</div>' for t,m in st)
S.append(f'''<div class="sl" id="s2" style="background-image:url(c2.png);color:{C}">
{label("02 — A intenção",150,C)}
{box(250,215,760,470,f'<div class="h">{hl}</div>',"font-size:92px","r",fit=92)}
{box(215,720,770,600,'<div class="s">'+P(["Vivemos em uma geração que aprendeu a valorizar aquilo que aparece. Imagens bonitas, vídeos bem produzidos, números, alcance e reconhecimento.","Mas existe uma diferença enorme entre produzir algo para impressionar e criar algo que realmente tenha significado.","Uma produção pode ser tecnicamente perfeita e completamente vazia de intenção.","O perigo começa quando ficamos tão preocupados em construir algo admirável aos olhos das pessoas que esquecemos o motivo pelo qual começamos.","A criatividade, quando perde seu propósito, corre o risco de se transformar apenas em uma busca por aprovação.","Criar para Deus é aceitar que nem sempre o trabalho mais importante será aquele que receberá mais aplausos."])+'</div>',"text-align:center;font-size:25px","r",fit=25)}
{refl("Se ninguém curtisse, compartilhasse ou reconhecesse aquilo que estou criando, eu ainda continuaria fazendo?",215,1360,770,110,C)}
{sig(1545,C)}</div>''')
# ---- 03 A ENTREGA (ref2)
S.append(f'''<div class="sl" id="s3" style="background-image:url(c3.png);color:{C}">
{label("03 — A entrega",150,C)}
{box(300,200,600,412,'<div class="h">DEUS NÃO PRECISA DO NOSSO TALENTO.</div>',"font-size:96px;text-align:center","r",fit=96,just="flex-end")}
{box(250,892,700,185,'<div class="h">MAS NÓS PODEMOS OFERECER A ELE O QUE TEMOS DE <span class="u">MELHOR.</span></div>',"font-size:60px;text-align:center","r",fit=60)}
{box(170,1095,860,362,'<div class="s">'+P(["Existe algo muito profundo em compreender que nossos talentos não precisam ser utilizados apenas para construir nossa própria história.","Podemos transformar habilidades em serviço, conhecimento em partilha e criatividade em entrega.","Talvez ninguém perceba quantas horas você dedicou a uma edição. Talvez ninguém saiba o quanto você estudou para desenvolver determinada habilidade. Talvez seu trabalho aconteça nos bastidores, longe dos olhares.","Mas a grandeza de uma entrega não está necessariamente na quantidade de pessoas que a reconhecem.","Está na verdade com que ela é realizada.","Não se trata de fazer pouco ou de abandonar a excelência. Trata-se de fazer o melhor sem transformar o próprio talento em um altar para o ego."])+'</div>',"text-align:center;font-size:21px","r",fit=21)}
{refl("Estou disposto a oferecer meu melhor mesmo quando ninguém está olhando?",200,1468,800,70,C)}
{sig(1553,C)}</div>''')
# ---- 04 O DESAPEGO (ref6)
S.append(f'''<div class="sl" id="s4" style="background-image:url(c4.png);color:{B}">
{label("04 — O desapego",115,B)}
{box(110,165,980,290,'<div class="h" style="text-align:justify;word-spacing:.12em">TALVEZ O MAIOR DESAFIO DA CRIATIVIDADE SEJA DESAPARECER PARA QUE A MISSÃO APAREÇA.</div>',"font-size:72px","r",fit=72,just="center")}
{box(420,1035,680,135,'<div class="s">'+P(["Existe uma luta silenciosa dentro de quem cria: o desejo de fazer algo extraordinário e a necessidade de não transformar isso em uma busca por reconhecimento pessoal."])+'</div>',"font-size:22px","r",fit=22,just="center")}
{box(110,1180,980,265,'<div class="s">'+P(["Queremos que nosso trabalho seja visto, que nossas ideias sejam valorizadas e que nossa dedicação seja reconhecida. Isso faz parte da experiência humana.","Mas precisamos aprender que nem toda missão precisa carregar nossa assinatura em evidência.","Há uma beleza imensa em trabalhar nos bastidores, em construir algo que dará frutos mesmo quando ninguém souber quem começou.","A maturidade de quem cria para Deus também aparece na capacidade de dividir o espaço, reconhecer outros talentos e compreender que não somos donos da missão."])+'</div>',"font-size:21px","r",fit=21)}
{refl("Se o resultado do meu trabalho for maravilhoso, mas ninguém souber que fui eu quem fez, ainda haverá alegria em meu coração?",170,1455,860,85,B)}
{sig(1553,B)}</div>''')
# ---- 05 O SENTIDO (ref4)
S.append(f'''<div class="sl" id="s5" style="background-image:url(c5.png);color:{B}">
{label("05 — O sentido",120,B,"left",118,600)}
{box(118,165,980,150,'<div class="h">NO FINAL, O QUE <span style="display:inline-block;transform:scaleY(1.45);transform-origin:bottom;letter-spacing:-.08em">PERMANECERÁ</span> DAQUILO QUE CRIAMOS?</div>',"font-size:62px","r",fit=62,just="flex-end")}
{box(118,330,960,345,'<div class="s">'+P(["Um dia, nossas produções serão substituídas por outras. As tendências mudarão, as tecnologias evoluirão, os equipamentos ficarão ultrapassados e muitas das coisas que hoje parecem extraordinárias deixarão de chamar atenção.","Mas existe algo que pode permanecer: aquilo que ajudamos a despertar no coração de alguém.","Talvez uma imagem tenha feito alguém se sentir acolhido. Talvez um vídeo tenha despertado uma lembrança. Talvez uma criação tenha aproximado alguém de uma comunidade. Talvez um trabalho silencioso tenha ajudado uma pessoa a reencontrar o sentido da própria fé.","É nesse momento que compreendemos que criar para Deus nunca foi somente sobre aquilo que produzimos."])+'</div>',"font-size:21px","r",fit=21)}
{box(118,688,966,170,'<div class="h u" style="text-align:justify;letter-spacing:-.045em;line-height:1.02">Sempre foi sobre aquilo que permitimos que nossa criatividade se tornasse na vida das pessoas.</div>',"font-size:40px","r",fit=40)}
<div class="r" style="position:absolute;left:300px;top:1330px;width:600px;text-align:center;color:{C};font-weight:800;letter-spacing:-.03em;font-size:23px;line-height:1.25;text-shadow:0 1px 8px rgba(0,0,0,.55)"><div style="font-size:14px">PARA REFLETIR:</div>Quando minhas criações deixarem de existir, que marcas de amor, serviço e missão terão permanecido?</div>
<div class="r" style="position:absolute;left:412px;top:1416px;width:376px;height:58px;background:#EEDDA8;transform:rotate(-1.2deg);display:flex;align-items:center;justify-content:center;font-weight:500;font-size:24px;letter-spacing:-.04em;color:{B};box-shadow:0 2px 3px rgba(0,0,0,.25)">Chagas Católico</div></div>''')
# ---- FINAL (ref1)
lines=["NÃO QUERO QUE","MINHA CRIATIVIDADE","SEJA MAIOR QUE","MINHA MISSÃO."]
band="".join(f'<div style="height:122px;line-height:122px"><span class="ln" style="display:inline-block;white-space:nowrap;font-family:BM;font-weight:500;font-size:64px;transform-origin:left center">{l}</span></div>' for l in lines)
S.append(f'''<div class="sl" id="s6" style="background-image:url(c6.png);color:{C}">
<div class="b r" style="left:0;top:38px;width:1200px;height:500px;overflow:visible;color:#36211C">{band}</div>
{box(180,1095,840,345,'<div class="h" style="font-size:1em;letter-spacing:-.05em;line-height:1.02;margin-bottom:.55em">Quero que minhas ideias tenham propósito, que minhas mãos saibam servir e que aquilo que eu construir nunca me faça esquecer Aquele para quem comecei a criar.</div><div class="h u" style="font-size:1em;letter-spacing:-.05em;line-height:1.05">QUE A MINHA CRIATIVIDADE NUNCA SEJA UM LUGAR ONDE EU QUEIRA SER ADORADO, MAS UM LUGAR ONDE EU APRENDA A ADORAR.</div>',"font-size:40px","r",fit=40)}
{sig(1470,C)}</div>''')

js="""<script>
document.fonts.ready.then(()=>{
 document.querySelectorAll('[data-fit]').forEach(b=>{const jc=b.style.justifyContent;b.style.justifyContent='flex-start';let f=+b.dataset.fit;while((b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1)&&f>10){f-=0.5;b.style.fontSize=f+'px'}b.style.justifyContent=jc});
 document.querySelectorAll('.ln').forEach(l=>{const w=l.scrollWidth;const fs=64*1216/(w*0.72);l.style.fontSize=fs+'px';l.style.transform=`translateX(-8px) scale(.72,${84/(0.66*fs)})`;});
 document.body.dataset.ready=1;});
</script>"""
svg='<svg width="0" height="0" style="position:absolute"><filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="2.6" xChannelSelector="R" yChannelSelector="G"/></filter></svg>'
open("index.html","w").write(f"<!doctype html><meta charset=utf-8><style>{css}</style><body>{svg}{''.join(S)}{js}")
