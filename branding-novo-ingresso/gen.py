# -*- coding: utf-8 -*-
import json, os
import os.path; ROOT = os.path.dirname(os.path.abspath(__file__))
os.makedirs(ROOT + '/project/slides', exist_ok=True)

# ---------- palette ----------
NOITE, AZUL, LAR, OFF, GRAF = '#0E2238', '#15375B', '#F18A42', '#F5F1E9', '#263442'
LART, AREIA, SALVIA, CEU, PAPEL = '#A34A12', '#E7DCC8', '#8FA89A', '#9CC3E6', '#FFFDF8'
OF1, OF2 = '#092D89', '#007FC6'

def lum(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    c = [x/12.92 if x <= .03928 else ((x+.055)/1.055)**2.4 for x in c]
    return .2126*c[0]+.7152*c[1]+.0722*c[2]
def cr(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True); return (la+.05)/(lb+.05)

HEX = ("M265.97,68.71L153.98,3.77c-8.66-5.02-19.33-5.02-28,0L14,68.71c-8.66,5.02-14,14.31-14,24.35v129.88c0,10.05,5.34,19.33,14,24.35"
       "l111.99,64.94c8.66,5.02,19.33,5.02,28,0l111.99-64.94c8.66-5.02,14-14.31,14-24.35V93.06c0-10.05-5.34-19.33-14-24.35Z"
       "M236.22,211.79c0,8.12-8.75,13.19-15.75,9.13l-64.74-37.54v79.13c0,8.12-8.75,13.19-15.75,9.13l-85.74-49.72c-6.5-3.77-10.5-10.73-10.5-18.26"
       "v-99.45c0-8.12,8.75-13.19,15.75-9.13l64.74,37.54V53.49c0-8.12,8.75-13.19,15.75-9.13l85.74,49.72c6.5,3.77,10.5,10.73,10.5,18.26v99.45Z")
GID = [0]
def grad():
    GID[0] += 1; g = 'g%d' % GID[0]
    return g, ('<linearGradient id="%s" x1="3.6" y1="236.74" x2="276.37" y2="79.26" gradientUnits="userSpaceOnUse">'
               '<stop offset="0" stop-color="%s"/><stop offset="1" stop-color="%s"/></linearGradient>' % (g, OF1, OF2))

def symg(fill=None, tf=''):
    """official symbol as <g>; fill None = official gradient"""
    defs = ''
    if fill is None:
        g, d = grad(); defs = '<defs>%s</defs>' % d; fill = 'url(#%s)' % g
    return defs + '<g transform="%s"><path fill="%s" fill-rule="evenodd" d="%s"/></g>' % (tf, fill, HEX)

def sym(w, fill=None, label='Símbolo oficial Novo Ingresso', style=''):
    h = round(w*316/280)
    return '<svg aria-label="%s" viewBox="0 0 280 316" width="%d" height="%d" style="%s">%s</svg>' % (label, w, h, style, symg(fill))

CAMPHEX = "M140,10 L266,83 L266,233 L140,306 L14,233 L14,83 Z"
def campg(stroke, dot, tf='', sw=26):
    return ('<g transform="%s"><path d="%s" fill="none" stroke="%s" stroke-width="%d" stroke-linejoin="round"/>'
            '<path d="M62,236 L140,98 L218,236" fill="none" stroke="%s" stroke-width="%d" stroke-linecap="round" stroke-linejoin="round"/>'
            '<circle cx="140" cy="214" r="22" fill="%s"/></g>') % (tf, CAMPHEX, stroke, sw, stroke, sw, dot)
def camp(w, stroke=AZUL, dot=LAR):
    h = round(w*316/280)
    return '<svg aria-label="Proposta: selo Acampamentos" viewBox="0 0 280 316" width="%d" height="%d">%s</svg>' % (w, h, campg(stroke, dot))

def lockup_h(w, text=GRAF, fill=None, sub=None, subc=LART, label='Assinatura horizontal Novo Ingresso'):
    vbh = 200 if not sub else 250
    h = round(w*vbh/700)
    s = symg(fill, 'translate(0,10) scale(0.5696)')
    t = ('<text x="196" y="86" font-family="Manrope, Arial" font-weight="500" font-size="80" fill="%s" letter-spacing="-2">novo</text>'
         '<text x="192" y="178" font-family="Manrope, Arial" font-weight="800" font-size="100" fill="%s" letter-spacing="-3">ingresso</text>') % (text, text)
    if sub:
        t += '<text x="198" y="236" font-family="Manrope, Arial" font-weight="700" font-size="34" letter-spacing="8" fill="%s">%s</text>' % (subc, sub)
    return '<svg aria-label="%s" viewBox="0 0 700 %d" width="%d" height="%d">%s%s</svg>' % (label, vbh, w, h, s, t)

def lockup_v(w, text=GRAF, fill=None, label='Assinatura vertical Novo Ingresso'):
    h = round(w*420/420)
    s = symg(fill, 'translate(130,0) scale(0.5714)')
    t = ('<text x="210" y="290" text-anchor="middle" font-family="Manrope, Arial" font-weight="500" font-size="70" fill="%s" letter-spacing="-2">novo</text>'
         '<text x="210" y="380" text-anchor="middle" font-family="Manrope, Arial" font-weight="800" font-size="90" fill="%s" letter-spacing="-3">ingresso</text>') % (text, text)
    return '<svg aria-label="%s" viewBox="0 0 420 420" width="%d" height="%d">%s%s</svg>' % (label, w, h, s, t)

def trilhas(w, h, line='#2B5888', dot=LAR, op=1, label='Grafismo Trilhas', seed=0):
    """isometric line pattern (30deg / 90deg) with a few people-dots"""
    import math
    step = 80; dx = step*math.cos(math.radians(30))
    out = []
    x = -h
    while x < w + h:
        out.append('M%.0f,0 L%.0f,%.0f' % (x, x + h*math.tan(math.radians(60)), h))
        out.append('M%.0f,0 L%.0f,%.0f' % (x, x - h*math.tan(math.radians(60)), h))
        x += step*2
    p = '<path d="%s" stroke="%s" stroke-width="2" fill="none" opacity="%s"/>' % (' '.join(out), line, op)
    dots = ''
    pts = [(0.18, 0.3), (0.42, 0.62), (0.66, 0.25), (0.82, 0.7), (0.3, 0.85), (0.55, 0.42)]
    pts = pts[seed % 3:] + pts[:seed % 3]
    for i, (a, b) in enumerate(pts):
        c = dot if i < 2 else line
        r = 10 if i < 2 else 6
        dots += '<circle cx="%.0f" cy="%.0f" r="%d" fill="%s"/>' % (a*w, b*h, r, c)
    return '<svg aria-label="%s" viewBox="0 0 %d %d" width="%d" height="%d">%s%s</svg>' % (label, w, h, w, h, p, dots)

def foot(n, label):
    return '<div class="foot"><span>Novo Ingresso — Projeto de branding</span><span>%s · %02d</span></div>' % (label, n)

SLIDES = []
def S(sid, cls, body, label, notes='', trans='fade'):
    n = len(SLIDES) + 1
    aside = '<aside>%s</aside>' % notes if notes else ''
    html = '<section id="%s" class="%s" data-transition="%s">\n%s\n%s\n%s</section>\n' % (sid, cls, trans, body, foot(n, label), aside)
    SLIDES.append((sid, html))

def tag(kind):
    return {'of': '<span class="tag of">Oficial</span>', 'pr': '<span class="tag pr">Proposta</span>',
            'eb': '<span class="tag eb">Em breve no site</span>', 'ok': '<span class="tag ok">Disponível hoje</span>'}[kind]

def photo(w, h, n, cap, extra=''):
    return ('<div class="photo" style="width:%dpx;height:%dpx;%s"><p class="ph-n">%s</p><p class="ph-c">%s</p></div>' % (w, h, extra, n, cap))

# ============ 01 COVER ============
S('cover', 'dark cover', f'''
<div style="position:absolute;left:1060px;top:-120px;width:1000px;height:1130px;opacity:0.9">{sym(1000, '#13304F', 'Símbolo oficial em marca d’água')}</div>
<div style="position:absolute;left:1180px;top:640px;width:620px;height:360px">{trilhas(620, 360, '#24466B', LAR, 1, 'Grafismo Trilhas')}</div>
<div style="position:absolute;left:128px;top:120px;width:640px">{lockup_h(400, OFF, '#F5F1E9', 'ACAMPAMENTOS', LAR)}</div>
<div style="position:absolute;left:128px;top:400px;width:1200px">
<p class="eyebrow">Projeto de branding · Plataforma para acampamentos</p>
<h1 style="font-size:152px">Cada detalhe.<br><span class="acc">Cada pessoa.</span></h1>
<p class="lead" style="margin-top:40px;color:#C5D0DC;width:900px">Estratégia, identidade visual, identidade verbal, campanha de lançamento e aplicações.</p>
</div>''', 'Abertura',
  'Capa. A assinatura usa o símbolo oficial (hexágono + N) em versão negativa, com o descritor ACAMPAMENTOS proposto neste projeto. O grafismo Trilhas no canto antecipa o sistema visual.')

# ============ 02 INTRO ============
S('intro', 'light', f'''
<p class="eyebrow">01 · Introdução</p>
<div class="row" style="gap:120px;align-items:flex-start">
<h2 style="width:860px">Uma marca para quem cuida dos bastidores dos grandes encontros.</h2>
<div class="col" style="width:684px;gap:36px">
<p class="lead">Este documento organiza a plataforma de marca do Novo Ingresso para acampamentos — da estratégia às aplicações — como base para validação e produção.</p>
<div class="legend"><div>{tag('of')}</div><p class="sm">Elementos que já existem na marca: nome, símbolo, assinatura e o slogan publicado no site.</p></div>
<div class="legend"><div>{tag('pr')}</div><p class="sm">Propostas conceituais deste projeto, para aprovação do cliente.</p></div>
<div class="legend"><div>{tag('eb')}</div><p class="sm">Recursos anunciados como futuros. Nunca são comunicados como disponíveis.</p></div>
</div></div>''', 'Introdução',
  'Regra de leitura do documento: separar com clareza o que é oficial, o que é proposta e o que ainda está em desenvolvimento.')

# ============ 03 CONTEXTO ============
S('contexto', 'navy', f'''
<p class="eyebrow">02 · Contexto da marca</p>
<h2 style="width:1500px">Uma plataforma de gestão com história — e um novo capítulo dedicado aos acampamentos.</h2>
<div class="row" style="margin-top:72px;gap:40px">
<div class="card" style="flex:1"><p class="eyebrow" style="margin-bottom:16px">Institucional</p><p>Gestão para eventos e instituições: inscrições, pagamentos, doações e repasses em um único lugar. Sem mensalidade.</p></div>
<div class="card" style="flex:1"><p class="eyebrow" style="margin-bottom:16px">Para acampamentos</p><p>“Já ajudamos acampamentos a acontecer. Agora, essa experiência ganha uma solução exclusiva.”</p></div>
</div>
<div class="row stats" style="margin-top:56px">
<div><p class="big">2015</p><p class="sm">no mercado desde</p></div>
<div><p class="big">+30.500</p><p class="sm">eventos realizados</p></div>
<div><p class="big">+650 mil</p><p class="sm">participantes</p></div>
<div><p class="big">Grupo SG</p><p class="sm">empresa do grupo</p></div>
</div>
<p class="sm" style="margin-top:28px;color:#A9B8C8">Números declarados pelo próprio site institucional (novoingresso.com.br). Não foram auditados neste projeto.</p>''', 'Contexto',
  'Fonte: site institucional e página /paraacampamentos, consultados em dezembro de 2026.')

# ============ 04 DIAGNOSTICO ============
S('diagnostico', 'light', f'''
<p class="eyebrow">03 · Diagnóstico</p>
<h2>O que existe hoje.</h2>
<div class="row" style="margin-top:56px;gap:32px;align-items:stretch">
<div class="card col" style="flex:1;gap:20px">{sym(84)}<h3>Marca</h3>
<p class="sm">Símbolo hexagonal com “N” em degradê azul <b>#092D89 → #007FC6</b>. Assinatura em caixa baixa. Tipografia Inter e Outfit. Amarelo de destaque no institucional.</p></div>
<div class="card col" style="flex:1;gap:16px"><h3>Produto</h3>
<p class="sm"><b>Disponível hoje:</b> pré-inscrição, pagamentos e formulários.</p>
<p class="sm"><b>Em breve:</b> ambiente exclusivo com tribos, etiquetas, fichas, equipes, camisetas, check-in e exportação.</p>
<p class="sm"><b>Planejado:</b> busca de acampamentos, formações, avaliações e histórico de serviço.</p></div>
<div class="card col" style="flex:1;gap:16px"><h3>Leitura</h3>
<p class="sm"><b>Forças:</b> símbolo geométrico memorável; slogan “Cada detalhe. Cada pessoa.” já publicado; tom acolhedor na página de acampamentos.</p>
<p class="sm"><b>Atenção:</b> duas linguagens convivendo — comercial no institucional e acolhedora em acampamentos. Falta uma regra que una as duas.</p></div>
</div>''', 'Diagnóstico',
  'Diagnóstico feito a partir do site renderizado: logo oficial (PNG e SVG), variáveis de cor do CSS, fontes carregadas e textos das duas páginas. A página de acampamentos marca explicitamente o que é Em breve e Planejado; este projeto respeita essa divisão.')

# ============ 05 PROBLEMAS ============
S('problemas', 'dark', f'''
<p class="eyebrow">04 · Problemas do público</p>
<h2 style="width:1500px;font-size:88px">O desafio não é fazer o acampamento acontecer. É organizar tudo o que vem antes dele.</h2>
<div class="pains">
<div class="pain"><p class="pn">01</p><p>Fichas em papel e planilhas que não conversam</p></div>
<div class="pain"><p class="pn">02</p><p>PIX solto e conferência manual de pagamentos</p></div>
<div class="pain"><p class="pn">03</p><p>Mais interessados do que vagas, sem critério visível</p></div>
<div class="pain"><p class="pn">04</p><p>Alergias e cuidados espalhados em mensagens</p></div>
<div class="pain"><p class="pn">05</p><p>Retrabalho a cada nova edição</p></div>
</div>''', 'Problemas',
  'Dores extraídas do próprio discurso do site (ficha manual, planilha e PIX solto; mais inscritos do que vagas; prestação de contas confusa) e da página de acampamentos (alergias, restrições, cuidados). Nenhum dado estatístico foi criado.')

# ============ 06 OPORTUNIDADE ============
S('oportunidade', 'light', f'''
<p class="eyebrow">05 · Oportunidade de mercado</p>
<h2 style="width:1400px">Acampamento não é evento de bilheteria. É seleção, cuidado, tribos e serviço.</h2>
<div class="row" style="margin-top:72px;gap:0;align-items:stretch">
<div class="opp" style="background:#EDE6D8"><p class="eyebrow accd" style="margin-bottom:16px">Ferramentas soltas</p><p>Formulários genéricos, planilhas e grupos de mensagem. Gratuitos, mas desconectados.</p></div>
<div class="opp" style="background:{AZUL};color:#F5F1E9;flex:1.3"><p class="eyebrow" style="color:{LAR};margin-bottom:16px">O espaço do Novo Ingresso</p><h3 style="color:#F5F1E9">Gestão desenhada a partir da rotina real de acampamentos católicos.</h3></div>
<div class="opp" style="background:#EDE6D8"><p class="eyebrow accd" style="margin-bottom:16px">Sistemas de eventos</p><p>Pensados para vender ingresso. Não falam de tribos, servos, fichas e edições.</p></div>
</div>
<p style="margin-top:48px;width:1400px">A marca ocupa o meio: a confiança de quem já opera pagamentos e inscrições, com a linguagem de quem vive o acampamento.</p>''', 'Oportunidade')

# ============ 07 POSICIONAMENTO ============
S('posicionamento', 'navy', f'''
<p class="eyebrow">06 · Posicionamento</p>
<h2 style="width:1560px;font-size:76px;line-height:1.12">O Novo Ingresso é a plataforma que simplifica a gestão de acampamentos, conectando <span class="acc">tecnologia, organização e pessoas</span> em uma única experiência.</h2>
<div class="row" style="margin-top:80px;gap:40px">
<div class="col" style="flex:1;gap:12px"><p class="eyebrow" style="margin:0">Promessa</p><h3>Mais organização nos bastidores. Mais atenção ao que realmente importa.</h3></div>
<div class="col" style="flex:1;gap:12px"><p class="eyebrow" style="margin:0">Proposta de valor</p><p>Pré-inscrição, pagamentos e formulários em um só lugar, com quem já ajuda acampamentos a acontecer — sem mensalidade.</p></div>
<div class="col" style="flex:1;gap:12px"><p class="eyebrow" style="margin:0">Diferenciais</p><p>Experiência no segmento · linguagem da comunidade · sem mensalidade · usuários ilimitados · LGPD.</p></div>
</div>''', 'Posicionamento',
  'Diferenciais retirados do site institucional (sem mensalidade, usuários ilimitados, LGPD e segurança, onboarding e suporte). A proposta de valor cita apenas o que está disponível hoje.')

# ============ 08 PROPOSITO ============
S('proposito', 'light', f'''
<p class="eyebrow">07 · Propósito</p>
<div class="row" style="gap:96px;align-items:flex-start">
<div style="width:760px"><h2 style="font-size:88px">Liberar quem organiza para cuidar de quem participa.</h2></div>
<div class="col" style="flex:1;gap:36px">
<div><p class="eyebrow accd" style="margin-bottom:10px">Missão</p><p>Simplificar a gestão de acampamentos com tecnologia acessível, segura e construída a partir da rotina de quem serve.</p></div>
<div><p class="eyebrow accd" style="margin-bottom:10px">Visão</p><p>Ser a referência em organização de acampamentos e encontros católicos no Brasil.</p></div>
<div><p class="eyebrow accd" style="margin-bottom:14px">Valores</p>
<div class="chips"><span>Cuidado</span><span>Clareza</span><span>Comunhão</span><span>Serviço</span><span>Confiança</span><span>Simplicidade</span></div></div>
</div></div>''', 'Propósito')

# ============ 09 PERSONALIDADE ============
def slider(l, r, pos):
    return ('<div class="sl"><p class="sm">%s</p><div class="track"><div class="knob" style="left:%d%%"></div></div><p class="sm" style="text-align:right">%s</p></div>' % (l, pos, r))
S('personalidade', 'dark', f'''
<p class="eyebrow">08 · Personalidade</p>
<div class="row" style="gap:96px;align-items:flex-start">
<div class="col" style="width:760px;gap:32px">
<h2>Cuidador, com a firmeza de quem organiza.</h2>
<div class="card"><p class="eyebrow" style="margin-bottom:8px">Arquétipo principal · Cuidador</p><p class="sm">Servir, proteger e acolher. Conversa com a essência do acampamento: gente que se doa para que outros vivam um encontro.</p></div>
<div class="card"><p class="eyebrow" style="margin-bottom:8px">Arquétipo de apoio · Governante</p><p class="sm">Ordem, estrutura e confiança. Dá credibilidade a quem cuida de pagamentos e dados de centenas de pessoas.</p></div>
</div>
<div class="col" style="flex:1;gap:28px;padding-top:8px">
{slider('Acolhedora', 'Formal', 28)}
{slider('Serena', 'Eufórica', 22)}
{slider('Simples', 'Técnica', 30)}
{slider('Próxima', 'Distante', 18)}
{slider('Contemporânea', 'Tradicional', 30)}
<p class="sm" style="margin-top:16px"><b style="color:#F5F1E9">É:</b> próxima, clara, organizada, serena, confiável.<br><b style="color:#F5F1E9">Não é:</b> fria, burocrática, piegas, eufórica, genérica.</p>
</div></div>''', 'Personalidade',
  'Por que Cuidador + Governante: o Cuidador sozinho seria afetivo demais para uma plataforma que lida com dinheiro e dados; o Governante sozinho soaria como sistema administrativo. A combinação traduz o conceito: organizar para cuidar.')

# ============ 10 PUBLICO ============
def persona(n, title, who, dor, quer):
    return f'''<div class="card col" style="flex:1;gap:14px"><p class="eyebrow accd" style="margin:0">Persona {n}</p><h3>{title}</h3><p class="sm" style="color:#5D6876">{who}</p><p class="sm"><b>Dor:</b> {dor}</p><p class="sm"><b>Quer:</b> {quer}</p></div>'''
S('publico', 'light', f'''
<p class="eyebrow">09 · Público-alvo e personas</p>
<h2>Quem decide, quem opera, quem participa.</h2>
<div class="row" style="margin-top:48px;gap:28px;align-items:stretch">
{persona('01', 'O pastor', 'Padre ou assessor espiritual do acampamento.', 'teme que a organização tire o foco da missão.', 'segurança, transparência e uma equipe tranquila.')}
{persona('02', 'A coordenação', 'Coordena a edição e responde por tudo.', 'conferir pagamentos e fichas de madrugada.', 'visão clara de vagas, inscrições e pendências.')}
{persona('03', 'A secretaria', 'Servos que cuidam de fichas e finanças.', 'planilhas paralelas e informações perdidas.', 'um lugar só, simples de aprender.')}
{persona('04', 'O campista', 'Jovem ou adulto que vai participar.', 'inscrição confusa e falta de retorno.', 'inscrever-se fácil e saber que foi recebido.')}
</div>
<p class="sm" style="margin-top:24px;color:#5D6876">Personas arquetípicas, construídas para orientar a comunicação. Não representam pessoas reais.</p>''', 'Público')

# ============ 11 JORNADA ============
steps = [('Dor', 'A última edição deu trabalho demais.', 'Conversas de equipe'),
         ('Descoberta', 'Ouve falar por outra comunidade ou vê um conteúdo.', 'Indicação · Instagram'),
         ('Consideração', 'Conhece a página para acampamentos.', 'Site · WhatsApp'),
         ('Decisão', 'Coordenação e padre aprovam juntos.', 'Conversa com o time'),
         ('Implantação', 'Pré-inscrição no ar para a próxima edição.', 'Onboarding'),
         ('Indicação', 'Recomenda para outras comunidades.', 'Boca a boca')]
st = ''.join(f'<div class="step"><p class="pn">{i+1:02d}</p><h3>{a}</h3><p class="sm">{b}</p><p class="sm tp">{c}</p></div>' for i, (a, b, c) in enumerate(steps))
S('jornada', 'navy', f'''
<p class="eyebrow">10 · Jornada de contratação</p>
<h2>A decisão nasce de uma conversa, não de um anúncio.</h2>
<div class="journey">{st}</div>
<p style="margin-top:44px;width:1400px">Implicação: a comunicação precisa servir duas pessoas ao mesmo tempo — quem opera (praticidade) e quem aprova (confiança e propósito).</p>''', 'Jornada')

# ============ 12 CONCEITO ============
S('conceito', 'orange', f'''
<p class="eyebrow">11 · Conceito criativo</p>
<h1 style="font-size:176px;line-height:0.95;color:#0E2238">Cada detalhe.<br>Cada pessoa.</h1>
<div class="row" style="margin-top:72px;gap:64px;align-items:flex-start">
<p class="lead" style="width:820px">Por trás de cada grande encontro existem dezenas de processos que precisam funcionar. O Novo Ingresso organiza esses bastidores para que as equipes tenham mais tempo para cuidar das pessoas.</p>
<div class="col" style="flex:1;gap:20px">
<div class="dim"><p class="eyebrow" style="margin:0 0 6px">Dimensão funcional</p><p class="sm">Organização · inscrições · pagamentos · informações · gestão</p></div>
<div class="dim"><p class="eyebrow" style="margin:0 0 6px">Dimensão emocional</p><p class="sm">Acolhimento · comunhão · serviço · fé · encontro</p></div>
</div></div>''', 'Conceito',
  'O slogan já é usado pelo cliente na página de acampamentos (título da página). O conceito o transforma em sistema: “detalhe” é a dimensão funcional; “pessoa” é a dimensão emocional. Território de comunicação: os bastidores que tornam o encontro possível.')

# ============ 13 MANIFESTO ============
S('manifesto', 'dark', f'''
<div style="position:absolute;left:1440px;top:160px;width:360px;height:406px;opacity:0.5">{sym(360, '#15304D', 'Símbolo em marca d’água')}</div>
<p class="eyebrow">12 · Manifesto</p>
<div class="manifesto" style="width:1180px">
<p>Todo acampamento começa muito antes da chegada.</p>
<p>Começa numa lista de nomes, numa ficha preenchida, num pagamento confirmado, numa alergia anotada a tempo. Começa em quem serve sem aparecer.</p>
<p>Acreditamos que organizar também é uma forma de cuidar. Que cada detalhe resolvido é tempo devolvido a quem importa.</p>
<p>Por isso cuidamos dos bastidores — para que a sua equipe esteja inteira onde a vida acontece: <span class="acc">no encontro.</span></p>
</div>
<p class="sign">Novo Ingresso. Cada detalhe. Cada pessoa.</p>''', 'Manifesto')

# ============ 14 MOODBOARD ============
tiles = [('Luz de fim de tarde', 'Calor natural, contraluz, poeira dourada', 'background:linear-gradient(160deg,#F4B27A,#C9673A 55%,#5B2E1E)', '#0E2238', 'span 2', 'span 2'),
         ('Mãos que servem', 'Detalhe documental', 'background:#8FA89A', '#0E2238', 'span 1', 'span 1'),
         ('Interface limpa', 'SaaS, cards, respiro', 'background:#FFFDF8;border:2px solid #E4DCCD', '#15375B', 'span 1', 'span 1'),
         ('Geometria isométrica', 'Ângulos de 30° do hexágono', 'background:#15375B', '#F5F1E9', 'span 1', 'span 2'),
         ('Fogueira', 'Laranja como ponto de calor', 'background:#F18A42', '#0E2238', 'span 1', 'span 2'),
         ('Editorial', 'Tipografia grande, muito espaço', 'background:#E7DCC8', '#15375B', 'span 1', 'span 1'),
         ('Noite no acampamento', 'Azul profundo, silêncio, oração', 'background:linear-gradient(180deg,#0E2238,#1C4470)', '#F5F1E9', 'span 1', 'span 1')]
tl = ''.join(f'<div class="mt" style="{bg};grid-column:{c};grid-row:{r};color:{fg}"><h3 style="color:{fg};font-size:32px">{t}</h3><p class="sm">{d}</p></div>' for t, d, bg, fg, c, r in tiles)
S('moodboard', 'light', f'''
<div class="row" style="gap:64px;align-items:flex-start">
<div class="col" style="width:420px;gap:24px"><p class="eyebrow" style="margin:0">13 · Moodboard</p><h2 style="font-size:64px">Tecnologia que aquece.</h2>
<p class="sm">Referências descritas como direção. O banco de imagens próprio será produzido em acampamentos reais.</p>{tag('pr')}</div>
<div class="mood">{tl}</div></div>''', 'Moodboard',
  'Referências estéticas: branding de SaaS minimalista, editorial contemporâneo, fotografia documental e composições geométricas. Não usamos fotos de banco de imagens: os blocos indicam atmosfera, cor e textura.')

# ============ 15 DIRECAO DE ARTE ============
pr = [('Pessoas no centro', 'Rostos e gestos são protagonistas. A interface aparece ao lado, nunca no lugar.'),
      ('Respiro editorial', 'No mínimo 40% de espaço livre por peça. Um título forte, uma ideia.'),
      ('Geometria com função', 'Ângulos de 30° e 90° vindos do símbolo organizam grids, trilhas e recortes.'),
      ('Laranja = cuidado', 'O laranja marca o detalhe que importa: a pessoa, a etiqueta, a chamada.')]
pc = ''.join(f'<div class="card col" style="gap:12px"><p class="pn" style="color:{LAR}">{i+1:02d}</p><h3>{a}</h3><p class="sm">{b}</p></div>' for i, (a, b) in enumerate(pr))
S('direcao', 'dark', f'''
<p class="eyebrow">14 · Direção de arte</p>
<h2>Quatro princípios. Nenhum enfeite sem função.</h2>
<div class="grid4" style="margin-top:56px">{pc}</div>
<p style="margin-top:44px"><b style="color:#F5F1E9">Evitamos:</b> aparência infantil · excesso de degradês · ícones genéricos · poluição visual · estética religiosa ultrapassada · templates prontos de redes sociais.</p>''', 'Direção de arte')

# ============ 16 PALETA ============
def sw(name, hx, role, fg, w, h=300, extra=''):
    return f'<div class="sw" style="background:{hx};color:{fg};width:{w}px;height:{h}px;{extra}"><p class="sm" style="font-weight:700">{name}</p><p class="sm">{hx}<br>{role}</p></div>'
S('paleta', 'light', f'''
<div class="row" style="justify-content:space-between;align-items:flex-end"><div><p class="eyebrow">15 · Paleta cromática</p><h2>Azul que organiza. Laranja que acolhe.</h2></div><div>{tag('pr')}</div></div>
<div class="row" style="margin-top:48px;gap:16px">
{sw('Azul Profundo', AZUL, 'Base · confiança', OFF, 400)}
{sw('Noite', NOITE, 'Fundos escuros', OFF, 300)}
{sw('Laranja Fogueira', LAR, 'Destaque · cuidado', NOITE, 300)}
{sw('Off-white', OFF, 'Fundos claros', AZUL, 300, extra='border:2px solid #E4DCCD')}
{sw('Grafite', GRAF, 'Texto', OFF, 300)}
</div>
<div class="row" style="margin-top:16px;gap:16px">
<div class="sw" style="background:linear-gradient(120deg,{OF1},{OF2});color:{OFF};width:716px;height:180px"><p class="sm" style="font-weight:700">Degradê oficial do símbolo · {OF1} → {OF2}</p><p class="sm">Mantido só no símbolo: elo com a marca-mãe</p></div>
{sw('Areia', AREIA, 'Apoio · papel', AZUL, 300, 180)}
{sw('Sálvia', SALVIA, 'Apoio · natureza', NOITE, 300, 180)}
{sw('Laranja Texto', LART, 'Texto em laranja', OFF, 300, 180)}
</div>''', 'Paleta',
  'Decisão: a paleta sugerida (Azul Profundo, Laranja, Off-white e Grafite) foi mantida porque dialoga com o azul oficial sem competir com ele. O degradê do símbolo continua oficial e restrito ao símbolo. O Laranja Texto (#A34A12) foi criado para textos em laranja sobre fundo claro: o laranja original não tem contraste suficiente para letras pequenas. Psicologia: azul = confiança e ordem; laranja = calor, fogueira, acolhimento; off-white = papel, humanidade; sálvia = natureza do acampamento.')

# ============ 17 PALETA USO ============
combos = [(OFF, AZUL, 'Título sobre off-white'), (OFF, GRAF, 'Texto sobre off-white'), (OFF, LART, 'Laranja Texto sobre off-white'),
          (NOITE, OFF, 'Off-white sobre Noite'), (NOITE, LAR, 'Laranja sobre Noite'), (LAR, NOITE, 'Noite sobre Laranja'),
          (AZUL, OFF, 'Off-white sobre Azul'), (AZUL, LAR, 'Laranja sobre Azul (títulos)')]
cb = ''.join(f'<div class="combo" style="background:{b};{"border:2px solid #E4DCCD;" if b==OFF else ""}"><p style="color:{f};font-family:Manrope;font-weight:800;font-size:44px">Aa</p><p class="sm" style="color:{f}">{t}<br>{cr(b,f):.1f}:1</p></div>' for b, f, t in combos)
S('paleta-uso', 'navy', f'''
<p class="eyebrow">16 · Combinações e contraste</p>
<div class="row" style="gap:80px;align-items:flex-start">
<div class="col" style="width:520px;gap:28px"><h2 style="font-size:64px">Combinações aprovadas.</h2>
<p class="sm">Proporção recomendada por peça:</p>
<div class="ratio"><div style="flex:60;background:{OFF}"></div><div style="flex:25;background:{NOITE}"></div><div style="flex:10;background:{LAR}"></div><div style="flex:5;background:{SALVIA}"></div></div>
<p class="sm">60% neutro · 25% azul · 10% laranja · 5% apoio</p>
<p class="sm">Laranja Fogueira nunca em texto pequeno sobre fundo claro.</p></div>
<div class="combos">{cb}</div></div>''', 'Paleta',
  'Razões de contraste calculadas pela fórmula WCAG 2.1. Textos de corpo exigem 4,5:1; títulos grandes, 3:1.')

# ============ 18 TIPOGRAFIA ============
S('tipografia', 'light', f'''
<p class="eyebrow">17 · Tipografia</p>
<div class="row" style="gap:80px;align-items:flex-start">
<div class="col" style="width:560px;gap:28px">
<div><p style="font-family:Manrope;font-weight:800;font-size:200px;line-height:1;color:{AZUL}">Aa</p><h3>Manrope</h3><p class="sm">Títulos e chamadas. Geométrica, humana, contemporânea — conversa com a assinatura em caixa baixa.</p></div>
<div><p style="font-family:Inter;font-weight:600;font-size:96px;line-height:1;color:{GRAF}">Aa</p><h3>Inter</h3><p class="sm">Textos, interface e dados. Já é a fonte do produto.</p></div>
</div>
<div class="col typo" style="flex:1">
<div><p class="tl">Display · Manrope 800 · 144</p><p style="font-family:Manrope;font-weight:800;font-size:96px;line-height:1;color:{AZUL};letter-spacing:-0.03em">Cada pessoa.</p></div>
<div><p class="tl">Título · Manrope 800 · 72</p><p style="font-family:Manrope;font-weight:800;font-size:56px;color:{AZUL};letter-spacing:-0.02em">Grandes encontros.</p></div>
<div><p class="tl">Subtítulo · Manrope 700 · 36</p><p style="font-family:Manrope;font-weight:700;font-size:36px;color:{AZUL}">Começam nos detalhes.</p></div>
<div><p class="tl">Corpo · Inter 400 · 28</p><p>Receba as pré-inscrições e reúna as informações de quem deseja participar.</p></div>
<div><p class="tl">Chamada · Manrope 700 · caixa alta</p><p class="eyebrow accd" style="margin:0">Organizar meu acampamento</p></div>
</div></div>''', 'Tipografia',
  'A assinatura oficial tem desenho próprio e não deve ser redigitada em Manrope: os lockups deste documento são ilustrativos. Usar sempre o arquivo oficial. Escala: 144 / 72 / 36 / 28 / 24 px em apresentações; em redes sociais, escala proporcional.')

# ============ 19 LOGO CONCEITO ============
S('logo', 'dark', f'''
<p class="eyebrow">18 · Conceito do logotipo</p>
<div class="row" style="gap:96px;align-items:center">
<div class="col" style="width:640px;gap:28px">
<h2>Evoluir, não substituir.</h2>
<p>O símbolo oficial já carrega o conceito: um <b style="color:#F5F1E9">hexágono</b> — estrutura, organização, comunidade em colmeia — e um <b style="color:#F5F1E9">N</b> feito de duas peças que se encaixam: caminhos que se cruzam, pessoas que se encontram.</p>
<p>A proposta mantém o símbolo e cria um <span class="acc"><b>selo para acampamentos</b></span>: o mesmo hexágono, agora com uma trilha que sobe até um ponto de encontro e um ponto laranja — a pessoa, a fogueira.</p>
</div>
<div class="row" style="flex:1;gap:56px;justify-content:center;align-items:flex-end">
<div class="col" style="align-items:center;gap:20px">{sym(300)}{tag('of')}<p class="sm">Símbolo institucional</p></div>
<div class="col" style="align-items:center;gap:20px">{camp(300, OFF, LAR)}{tag('pr')}<p class="sm">Selo Acampamentos</p></div>
</div></div>''', 'Logotipo',
  'Justificativa: o nome e o símbolo já têm reconhecimento entre organizadores (9 anos de mercado, segundo o site). Trocar o símbolo dividiria a marca. O selo é um sub-símbolo opcional para o produto de acampamentos, usado em app, camisetas e materiais de edição — nunca no lugar da assinatura principal. Geometria: mesmo hexágono de 30°, traço com espessura de 26/280 do lado, ponto com raio 22.')

# ============ 20 LOGO VERSOES ============
def lt(inner, bg, cap, t=''):
    return f'<div class="lt" style="background:{bg};{"border:2px solid #E4DCCD;" if bg in (OFF, PAPEL) else ""}"><div class="lti">{inner}</div><p class="sm" style="color:{OFF if bg in (AZUL, NOITE, OF1) else GRAF}">{cap} {t}</p></div>'
S('logo-versoes', 'light', f'''
<p class="eyebrow">19 · Versões da assinatura</p>
<div class="lgrid">
{lt(lockup_h(480), PAPEL, 'Horizontal · principal', tag('of'))}
{lt(lockup_v(230), PAPEL, 'Vertical', tag('of'))}
{lt(sym(150), PAPEL, 'Símbolo isolado', tag('of'))}
{lt(lockup_h(480, NOITE, NOITE), '#E7DCC8', 'Monocromática', tag('pr'))}
{lt(lockup_h(480, OFF, OFF), NOITE, 'Negativa', tag('pr'))}
{lt(lockup_h(480, OFF, OFF, 'ACAMPAMENTOS', LAR), AZUL, 'Com descritor', tag('pr'))}
</div>''', 'Logotipo',
  'Monocromática e negativa: regra proposta para usos de um só tom (carimbo, bordado, gravação, fundos escuros). O descritor ACAMPAMENTOS é proposto para separar o produto vertical da marca institucional sem criar um nome novo.')

# ============ 21 LOGO REGRAS ============
bad = ['Distorcer as proporções', 'Trocar as cores do símbolo', 'Aplicar sombras ou efeitos', 'Rotacionar a assinatura', 'Aplicar sobre foto sem contraste', 'Redigitar o lettering']
bads = []
tfs = ['scale(1.5,0.7)', '', '', 'rotate(-14 350 100)', '', '']
for i, b in enumerate(bad):
    if i == 1:
        art = '<svg aria-label="Exemplo incorreto" viewBox="0 0 700 200" width="300" height="86"><g transform="translate(0,10) scale(0.5696)"><path fill="#C2185B" fill-rule="evenodd" d="%s"/></g><text x="196" y="86" font-family="Manrope" font-weight="500" font-size="80" fill="#2E7D32">novo</text><text x="192" y="178" font-family="Manrope" font-weight="800" font-size="100" fill="#2E7D32">ingresso</text></svg>' % HEX
    elif i == 2:
        art = '<svg aria-label="Exemplo incorreto" viewBox="0 0 700 200" width="300" height="86"><g transform="translate(14,22) scale(0.5696)"><path fill="#9AA5B1" fill-rule="evenodd" d="%s"/></g>%s</svg>' % (HEX, lockup_h(700)[lockup_h(700).index('<defs>'):lockup_h(700).rindex('</svg>')])
    elif i == 4:
        art = '<div style="width:300px;height:110px;border-radius:12px;background:linear-gradient(90deg,#3B6E9C,#C9673A,#2B5888);display:flex;align-items:center;justify-content:center">%s</div>' % lockup_h(240, '#4E79A6', None)
    elif i == 5:
        art = '<div style="display:flex;align-items:center;gap:14px">%s<p style="font-family:Georgia,serif;font-size:40px;font-style:italic;color:#263442;line-height:1">Novo<br>Ingresso</p></div>' % sym(70)
    else:
        art = '<svg aria-label="Exemplo incorreto" viewBox="0 0 700 200" width="300" height="86" preserveAspectRatio="none"><g transform="%s">%s</g></svg>' % (tfs[i], lockup_h(700)[lockup_h(700).index('<defs>'):lockup_h(700).rindex('</svg>')])
    bads.append(f'<div class="bad"><div class="bada">{art}</div><p class="sm"><b>Não:</b> {b}</p></div>')
S('logo-regras', 'light', f'''
<p class="eyebrow">20 · Regras de uso</p>
<div class="row" style="gap:64px;align-items:flex-start">
<div class="col" style="width:600px;gap:28px">
<div class="clear"><div class="cz">{lockup_h(380)}</div><p class="xl" style="left:8px;top:8px">x</p><p class="xl" style="right:8px;bottom:8px">x</p></div>
<p class="sm"><b>Área de proteção:</b> x = metade da largura do símbolo, livre em todos os lados.</p>
<div class="row" style="gap:32px;align-items:flex-end">{sym(24)}<div style="width:120px">{lockup_h(120)}</div></div>
<p class="sm"><b>Redução mínima:</b> símbolo 24 px · 8 mm. Assinatura horizontal 120 px · 30 mm.</p>
</div>
<div class="bgrid" style="flex:1">{''.join(bads)}</div>
</div>''', 'Logotipo')

# ============ 22 SISTEMA VISUAL ============
S('sistema', 'navy', f'''
<p class="eyebrow">21 · Sistema visual</p>
<h2>Trilhas, etiquetas e cards: a linguagem dos bastidores.</h2>
<div class="row" style="margin-top:48px;gap:32px;align-items:stretch">
<div class="card col" style="flex:1.2;gap:16px"><div style="border-radius:16px;overflow:hidden;background:{NOITE};height:300px">{trilhas(640, 300, '#2B5888', LAR, 1, 'Grafismo Trilhas')}</div><h3>Trilhas</h3><p class="sm">Linhas a 30° e 90° derivadas do hexágono. Os pontos laranja são pessoas.</p></div>
<div class="card col" style="flex:1;gap:16px"><div class="col" style="gap:14px;height:300px;justify-content:center">
<span class="lbl" style="background:#FCE3D0;color:{LART}">● Alergia a amendoim</span>
<span class="lbl" style="background:#DDE8D8;color:#3C5A44">● Restrição alimentar</span>
<span class="lbl" style="background:#DCE7F3;color:{AZUL}">● Atenção da equipe</span></div><h3>Etiquetas</h3><p class="sm">O cuidado com cada pessoa vira cor — já presente na prévia do produto.</p></div>
<div class="card col" style="flex:1;gap:16px"><div class="col" style="gap:14px;height:300px;justify-content:center">
<div class="mini"><p class="sm" style="color:{GRAF}"><b>Mariana Costa</b><br>Campista · Tribo Esperança</p></div>
<div class="mini"><p class="sm" style="color:{GRAF}"><b>Pagamento</b> confirmado</p></div></div><h3>Cards</h3><p class="sm">Cantos de 24 px, sombra mínima, muito respiro. Ícones lineares de 2 px.</p></div>
</div>''', 'Sistema visual',
  'Os exemplos de etiqueta reproduzem a lógica da prévia publicada no site (dados fictícios). Etiquetas e tribos aparecem na comunicação apenas como Em breve.')

# ============ 23 FOTOGRAFIA ============
S('fotografia', 'dark', f'''
<div class="row" style="gap:56px;align-items:flex-start">
<div class="col" style="width:520px;gap:24px">
<p class="eyebrow" style="margin:0">22 · Direção fotográfica</p>
<h2 style="font-size:64px">Documental, natural, de verdade.</h2>
<p class="sm">Luz natural, lente 35–50 mm, câmera na altura dos olhos, sem pose. Foco no gesto: quem serve, quem chega, quem reza.</p>
<p class="sm"><b style="color:#F5F1E9">Tratamento:</b> tons quentes nas altas luzes, sombras levemente azuladas.</p>
<p class="sm"><b style="color:#F5F1E9">Produção:</b> ensaio próprio em acampamentos parceiros, com autorização de uso de imagem.</p>
</div>
<div class="pgrid">
{photo(520, 340, 'Cena 01 · Acolhida', 'Servo entrega o crachá a um jovem que chega com a mochila. Plano médio, contraluz.', 'grid-column:span 2')}
{photo(250, 340, 'Cena 02 · Oração', 'Mãos dadas em roda. Plano fechado.')}
{photo(250, 340, 'Cena 03 · Serviço', 'Equipe da cozinha no fim da tarde.')}
{photo(250, 340, 'Cena 04 · Bastidor', 'Secretaria com notebook e lista.')}
{photo(250, 340, 'Cena 05 · Natureza', 'Barracas e trilha ao amanhecer.')}
{photo(520, 340, 'Cena 06 · Comunhão', 'Grupo em volta da fogueira, à noite. Plano aberto, cinematográfico.', 'grid-column:span 2')}
</div></div>''', 'Fotografia',
  'Os quadros são uma shot list para o ensaio, não fotos. Evitar: banco de imagens, sorrisos posados, pessoas olhando para a câmera, filtros artificiais, imagens religiosas de catálogo.')

# ============ 24 VERBAL ============
S('verbal', 'light', f'''
<p class="eyebrow">23 · Identidade verbal</p>
<div class="row" style="gap:72px;align-items:flex-start">
<div class="col" style="width:760px;gap:32px">
<h2 style="font-size:64px">Humana, direta, profissional e acolhedora.</h2>
<div><p class="eyebrow accd" style="margin-bottom:10px">Frase institucional</p><p class="lead">Organizamos os bastidores para que você viva o encontro.</p></div>
<div><p class="eyebrow accd" style="margin-bottom:10px">Apresentação curta</p><p>O Novo Ingresso é a plataforma que ajuda acampamentos a organizar pré-inscrições, pagamentos e formulários em um só lugar — para que a equipe tenha mais tempo para cuidar das pessoas.</p></div>
</div>
<div class="col" style="flex:1;gap:24px">
<table class="voc"><tr><th>Dizemos</th><th>Evitamos</th></tr>
<tr><td>campista, servo, equipe</td><td>cliente, usuário final</td></tr>
<tr><td>edição, encontro</td><td>evento genérico, “show”</td></tr>
<tr><td>cuidar, organizar, acompanhar</td><td>controlar, monitorar</td></tr>
<tr><td>com você, juntos</td><td>revolucionário, disruptivo</td></tr>
<tr><td>em breve, estamos construindo</td><td>já disponível (quando não está)</td></tr>
</table>
<p class="sm"><b>Tom:</b> falamos como um coordenador experiente que já viveu o caos e encontrou a calma. Frases curtas. Zero jargão.</p>
</div></div>''', 'Identidade verbal')

# ============ 25 VERBAL 2 ============
S('verbal-2', 'navy', f'''
<p class="eyebrow">24 · Mensagens-chave</p>
<div class="grid3">
<div class="card col" style="gap:14px"><p class="eyebrow" style="margin:0">Frases de campanha</p>
<p>Grandes encontros começam nos detalhes.</p><p>Organizar também é cuidar.</p><p>Menos planilha. Mais presença.</p><p>Seu acampamento começa muito antes da chegada.</p></div>
<div class="card col" style="gap:14px"><p class="eyebrow" style="margin:0">Chamadas para ação</p>
<p>Organizar meu acampamento</p><p>Falar sobre meu acampamento</p><p>Conhecer o próximo capítulo</p><p>Abrir a pré-inscrição</p></div>
<div class="card col" style="gap:14px"><p class="eyebrow" style="margin:0">Bio do Instagram</p>
<p>Gestão para acampamentos e encontros.<br>Pré-inscrição, pagamentos e formulários em um só lugar.<br>Cada detalhe. Cada pessoa.<br>↓ Organize sua próxima edição</p></div>
</div>
<div class="card" style="margin-top:32px"><p class="eyebrow" style="margin-bottom:12px">Para padres e coordenadores</p>
<p>“Sabemos quanto custa organizar um acampamento — em horas, em noites, em cuidado. Queremos caminhar com a sua equipe para que o tempo de vocês volte para as pessoas e para a missão.”</p></div>''', 'Identidade verbal',
  'Apresentação comercial (versão falada, 30 s): “O Novo Ingresso já ajuda acampamentos a acontecer. Hoje você organiza pré-inscrições, recebe pagamentos e coleta as fichas em um só lugar, sem mensalidade. E estamos construindo, junto com quem vive o acampamento, um ambiente exclusivo para tribos, equipes e cuidados. Vamos conversar sobre a sua próxima edição?”')

# ============ 26 ESTRATEGIA ============
S('estrategia', 'light', f'''
<p class="eyebrow">25 · Estratégia de lançamento</p>
<h2>Três fases, uma conversa contínua.</h2>
<div class="phases">
<div class="phase"><p class="pn accd">Fase 1 · Semanas 1–3</p><h3>Pré-lançamento</h3><p class="sm">Gerar curiosidade pelos bastidores. Conteúdos sobre o caos da organização manual. Teaser “Por trás de cada grande encontro…”.</p><p class="sm tp">Meta: identificação e seguidores qualificados.</p></div>
<div class="phase" style="background:{AZUL};color:#D3DCE6"><p class="pn" style="color:{LAR}">Fase 2 · Semanas 4–5</p><h3 style="color:#F5F1E9">Lançamento</h3><p class="sm">Apresentação da marca, do manifesto e da plataforma. Arte principal, carrossel, vídeo 03 e página para acampamentos.</p><p class="sm tp" style="color:#A9B8C8">Meta: conversas iniciadas no WhatsApp.</p></div>
<div class="phase"><p class="pn accd">Fase 3 · Semanas 6–12</p><h3>Pós-lançamento</h3><p class="sm">Demonstrações do que está disponível, conteúdo educativo e bastidores do desenvolvimento do que vem em breve.</p><p class="sm tp">Meta: confiança e primeiras edições organizadas.</p></div>
</div>''', 'Comunicação',
  'Sem promessas de datas para recursos Em breve: o site declara “sem datas de lançamento anunciadas”. Prova social só com depoimentos reais autorizados pelas comunidades.')

# ============ 27 PILARES ============
pil = [('Identificação', 'O caos da organização manual.', 'Quem nunca conferiu PIX à meia-noite?', '25%'),
       ('Solução', 'Recursos disponíveis hoje.', 'Pré-inscrição em 3 passos.', '25%'),
       ('Propósito', 'Organizar para servir melhor.', 'O servo que ninguém vê.', '20%'),
       ('Prova social', 'Experiências reais, quando autorizadas.', 'Bastidores de uma edição parceira.', '15%'),
       ('Conversão', 'Convite para conhecer.', 'Vamos preparar sua próxima edição?', '15%')]
pl = ''.join(f'<div class="pil"><p class="big" style="color:{LAR}">{d}</p><h3>{a}</h3><p class="sm">{b}</p><p class="sm tp">Ex.: “{c}”</p></div>' for a, b, c, d in pil)
S('pilares', 'dark', f'''
<p class="eyebrow">26 · Pilares de conteúdo</p>
<h2>Cinco pilares, um calendário equilibrado.</h2>
<div class="pils">{pl}</div>
<p class="sm" style="margin-top:36px">Percentuais = proporção sugerida de publicações por mês. Prova social só entra com depoimentos reais e autorizados.</p>''', 'Pilares')

# ============ 28 CAMPANHA ARTE PRINCIPAL ============
KV = f'''<svg aria-label="Arte principal da campanha" viewBox="0 0 1080 1350" width="560" height="700">
<rect width="1080" height="1350" fill="{NOITE}"/>
<g opacity="0.9">{trilhas(1080, 700, '#1F3F63', LAR, 1, 'x', 1)[trilhas(1080, 700, '#1F3F63', LAR, 1, 'x', 1).index('<path'):-6]}</g>
<rect x="0" y="700" width="1080" height="650" fill="{AZUL}"/>
<circle cx="760" cy="330" r="16" fill="{LAR}"/>
<text x="90" y="830" font-family="Manrope" font-weight="800" font-size="84" fill="{OFF}" letter-spacing="-2">Por trás de cada</text>
<text x="90" y="925" font-family="Manrope" font-weight="800" font-size="84" fill="{OFF}" letter-spacing="-2">grande encontro,</text>
<text x="90" y="1020" font-family="Manrope" font-weight="800" font-size="84" fill="{LAR}" letter-spacing="-2">existe uma grande</text>
<text x="90" y="1115" font-family="Manrope" font-weight="800" font-size="84" fill="{LAR}" letter-spacing="-2">organização.</text>
<g transform="translate(90,1190) scale(0.33)">{symg(OFF)}</g>
<text x="200" y="1238" font-family="Manrope" font-weight="700" font-size="34" fill="{OFF}">novo ingresso</text>
<text x="200" y="1282" font-family="Inter" font-size="28" fill="#A9B8C8">Cada detalhe. Cada pessoa.</text>
<text x="90" y="120" font-family="Manrope" font-weight="700" font-size="30" letter-spacing="6" fill="{LAR}">ÁREA PARA FOTO · CENA 06</text>
</svg>'''
S('campanha', 'light', f'''
<div class="row" style="gap:96px;align-items:center">
<div style="width:560px;height:700px;border-radius:24px;overflow:hidden;box-shadow:0 30px 60px -20px rgba(14,34,56,.35)">{KV}</div>
<div class="col" style="flex:1;gap:28px">
<p class="eyebrow" style="margin:0">27 · Campanha principal</p>
<h2 style="font-size:72px">Por trás de cada grande encontro, existe uma grande organização.</h2>
<p><b>Direção visual:</b> metade superior com foto documental (fogueira, comunhão); metade inferior em Azul Profundo com o título. O ponto laranja marca a pessoa na foto.</p>
<p><b>Hierarquia:</b> título → assinatura → slogan. Sem CTA na arte principal: ela abre a conversa.</p>
<p><b>Formatos:</b> feed 4:5 · stories 9:16 · banner 16:9 · cartaz A3.</p>
{tag('pr')}
</div></div>''', 'Campanha')

# ============ 29 CARROSSEL ============
def post(w, bg, fg, top, title, sub='', acc=LAR, badge='', label='Post'):
    h = w
    b = ''
    if badge:
        b = f'<rect x="60" y="60" width="300" height="56" rx="28" fill="none" stroke="{acc}" stroke-width="3"/><text x="210" y="98" text-anchor="middle" font-family="Manrope" font-weight="700" font-size="26" letter-spacing="3" fill="{acc}">{badge}</text>'
    lines = title.split('|')
    ts = ''.join(f'<text x="60" y="{430 + i*86}" font-family="Manrope" font-weight="800" font-size="76" fill="{fg}" letter-spacing="-2">{l}</text>' for i, l in enumerate(lines))
    s = f'<text x="60" y="{450 + len(lines)*86}" font-family="Inter" font-size="34" fill="{acc}">{sub}</text>' if sub else ''
    tp = f'<text x="60" y="{"200" if badge else "110"}" font-family="Manrope" font-weight="700" font-size="28" letter-spacing="5" fill="{acc}">{top}</text>'
    lg = f'<g transform="translate(60,950) scale(0.2)">{symg(fg)}</g><text x="134" y="1002" font-family="Manrope" font-weight="700" font-size="30" fill="{fg}">novo ingresso</text>'
    return f'<svg aria-label="{label}" viewBox="0 0 1080 1080" width="{w}" height="{h}"><rect width="1080" height="1080" fill="{bg}"/>{b}{tp}{ts}{s}{lg}</svg>'
car = [post(300, NOITE, OFF, '1/5', 'Por trás de|cada grande|encontro…', 'arraste →', LAR, '', 'Carrossel 1'),
       post(300, OFF, AZUL, '2/5', 'Há fichas,|listas, PIX|e mensagens.', '', LART, '', 'Carrossel 2'),
       post(300, AZUL, OFF, '3/5', 'E há quem|organiza tudo|sem aparecer.', '', LAR, '', 'Carrossel 3'),
       post(300, OFF, AZUL, '4/5', 'Pré-inscrição,|pagamentos e|formulários.', 'em um só lugar', LART, '', 'Carrossel 4'),
       post(300, LAR, NOITE, '5/5', 'Cada detalhe.|Cada pessoa.', 'Organize sua edição', NOITE, '', 'Carrossel 5')]
S('carrossel', 'dark', f'''
<p class="eyebrow">28 · Carrossel de apresentação</p>
<h2>Cinco telas, do bastidor ao convite.</h2>
<div class="row" style="margin-top:64px;gap:24px">{''.join(f'<div class="pst">{c}</div>' for c in car)}</div>
<div class="row" style="margin-top:40px;gap:48px">
<p class="sm" style="flex:1"><b style="color:#F5F1E9">Texto de apoio:</b> Todo acampamento tem um lado que quase ninguém vê. É dele que a gente cuida.</p>
<p class="sm" style="flex:1"><b style="color:#F5F1E9">CTA:</b> Organizar meu acampamento · link na bio.</p>
<p class="sm" style="flex:1"><b style="color:#F5F1E9">Composição:</b> alternância claro/escuro, título à esquerda, assinatura fixa no rodapé.</p>
</div>''', 'Campanha')

# ============ 30-31 POSTS ============
def pcard(svg, t, apoio, cta, vis):
    return f'<div class="pc col">{svg}<p class="sm"><b>{t}</b></p><p class="sm">{apoio}</p><p class="sm accd"><b>CTA:</b> {cta}</p><p class="sm tp">{vis}</p></div>'
posts1 = [
    pcard(post(330, AZUL, OFF, 'INSTITUCIONAL', 'Organizar|também é|cuidar.', '', LAR, '', 'Post institucional'), 'Institucional', 'Cuidamos dos bastidores para que sua equipe viva o encontro.', 'Conheça o Novo Ingresso', 'Azul, título central, trilhas.'),
    pcard(post(330, OFF, AZUL, 'PLANILHAS', 'Aba 1, aba 2,|versão final,|final_v3…', '', LART, '', 'Post planilhas'), 'Dificuldades das planilhas', 'Quando a informação mora em dez arquivos, ninguém sabe qual é a certa.', 'Troque a planilha', 'Off-white, humor leve.'),
    pcard(post(330, NOITE, OFF, 'INSCRIÇÕES', 'O primeiro|passo,|organizado.', 'pré-inscrição', LAR, '', 'Post inscrições'), 'Inscrições', 'Receba as pré-inscrições e reúna quem deseja participar.', 'Abrir a pré-inscrição', 'Noite, mock do formulário.'),
    pcard(post(330, OFF, AZUL, 'PAGAMENTOS', 'Da inscrição|à confirmação.', 'sem conferir PIX solto', LART, '', 'Post pagamentos'), 'Pagamentos', 'Reúna os pagamentos das inscrições na plataforma.', 'Fale com o time', 'Off-white, card “confirmado”.'),
]
posts2 = [
    pcard(post(330, LAR, NOITE, 'FORMULÁRIOS', 'Informação|que acolhe.', '', NOITE, '', 'Post ficha digital'), 'Ficha digital', 'Colete o que a equipe precisa saber para cuidar bem.', 'Montar minha ficha', 'Laranja, etiquetas de cuidado.'),
    pcard(post(330, AZUL, OFF, 'CHECK-IN', 'Da inscrição|à chegada.', '', LAR, 'EM BREVE', 'Post check-in'), 'Check-in · em breve', 'Estamos construindo a chegada organizada.', 'Acompanhe as novidades', 'Selo “em breve” obrigatório.'),
    pcard(post(330, NOITE, OFF, 'GESTÃO', 'Pessoas.|Tribos.|Equipes.', '', LAR, 'EM BREVE', 'Post gestão'), 'Gestão · em breve', 'O ambiente exclusivo para acampamentos.', 'Conhecer o próximo capítulo', 'Prévia com dados fictícios.'),
    pcard(post(330, OFF, AZUL, 'PARA COORDENADORES', 'Vamos|preparar sua|próxima edição?', '', LART, '', 'Post comercial'), 'Apresentação comercial', 'Sem mensalidade. Com quem já vive o acampamento.', 'Falar sobre meu acampamento', 'Off-white, assinatura grande.'),
]
S('posts-1', 'light', f'''
<p class="eyebrow">29 · Peças da campanha · 1/2</p>
<div class="row" style="gap:32px;align-items:flex-start">{''.join(posts1)}</div>''', 'Campanha')
S('posts-2', 'light', f'''
<p class="eyebrow">30 · Peças da campanha · 2/2</p>
<div class="row" style="gap:32px;align-items:flex-start">{''.join(posts2)}</div>''', 'Campanha',
  'Check-in e Gestão (tribos, equipes) aparecem na página como Em breve. As peças carregam o selo e evitam verbos no presente.')

# ============ 32 PAPELARIA ============
CARD_F = f'''<svg aria-label="Cartão de visita, frente" viewBox="0 0 900 520" width="540" height="312"><rect width="900" height="520" rx="18" fill="{AZUL}"/>{trilhas(900, 520, '#1F4A75', LAR, 1, 'x', 2)[trilhas(900, 520, '#1F4A75', LAR, 1, 'x', 2).index('<path'):-6]}<g transform="translate(330,120) scale(0.85)">{lockup_h(280, OFF, OFF)[lockup_h(280, OFF, OFF).index('<g'):-6]}</g></svg>'''
CARD_B = f'''<svg aria-label="Cartão de visita, verso" viewBox="0 0 900 520" width="540" height="312"><rect width="900" height="520" rx="18" fill="{PAPEL}"/><rect x="0" y="0" width="14" height="520" fill="{LAR}"/>
<text x="70" y="130" font-family="Manrope" font-weight="800" font-size="46" fill="{AZUL}">[Nome Sobrenome]</text>
<text x="70" y="180" font-family="Inter" font-size="28" fill="{LART}">[Cargo] · Acampamentos</text>
<text x="70" y="330" font-family="Inter" font-size="26" fill="{GRAF}">[telefone / WhatsApp]</text>
<text x="70" y="372" font-family="Inter" font-size="26" fill="{GRAF}">[e-mail]</text>
<text x="70" y="414" font-family="Inter" font-size="26" fill="{GRAF}">novoingresso.com.br</text>
<g transform="translate(730,360) scale(0.36)">{symg()}</g></svg>'''
LETTER = f'''<svg aria-label="Papel timbrado" viewBox="0 0 595 842" width="420" height="594"><rect width="595" height="842" fill="{PAPEL}"/>
<g transform="translate(48,48) scale(0.24)">{lockup_h(700)[lockup_h(700).index('<defs>'):-6]}</g>
<rect x="48" y="150" width="300" height="8" rx="4" fill="#E4DCCD"/>{''.join(f'<rect x="48" y="{200+i*28}" width="{499 if i%4 else 420}" height="8" rx="4" fill="#EDE6D8"/>' for i in range(14))}
<rect x="0" y="790" width="595" height="52" fill="{AZUL}"/><circle cx="560" cy="816" r="8" fill="{LAR}"/>
<text x="48" y="822" font-family="Inter" font-size="16" fill="{OFF}">Cada detalhe. Cada pessoa. · novoingresso.com.br</text></svg>'''
S('papelaria', 'light', f'''
<p class="eyebrow">31 · Aplicações · Papelaria</p>
<div class="row" style="gap:72px;align-items:flex-start">
<div class="col" style="gap:32px">
<div class="mock">{CARD_F}</div>
<div class="mock">{CARD_B}</div>
<p class="sm">Cartão de visita 90 × 50 mm · frente Azul Profundo com trilhas, verso off-white.</p>
</div>
<div class="col" style="gap:24px"><div class="mock" style="transform:rotate(2deg)">{LETTER}</div><p class="sm">Papel timbrado A4</p></div>
<div class="col" style="flex:1;gap:24px;padding-top:8px"><h3>Consistência</h3><p class="sm">A mesma regra em todas as peças: assinatura no topo ou no centro, laranja só no detalhe, muito respiro.</p>{tag('pr')}<p class="sm" style="color:#5D6876">Dados entre colchetes são campos a preencher.</p></div>
</div>''', 'Aplicações')

# ============ 33 EVENTO ============
TSHIRT = f'''<svg aria-label="Camiseta de servos" viewBox="0 0 500 520" width="420" height="437">
<path d="M170,20 Q250,70 330,20 L470,80 L430,200 L380,180 L380,500 L120,500 L120,180 L70,200 L30,80 Z" fill="{AZUL}"/>
<path d="M170,20 Q250,70 330,20" fill="none" stroke="#0E2238" stroke-width="10"/>
<g transform="translate(215,120) scale(0.25)">{campg(OFF, LAR)}</g>
<text x="250" y="270" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="30" fill="{OFF}">EQUIPE DE SERVIÇO</text>
<text x="250" y="306" text-anchor="middle" font-family="Inter" font-size="20" fill="#A9B8C8">[Nome do acampamento] · [edição]</text></svg>'''
BADGE = f'''<svg aria-label="Crachá com cordão" viewBox="0 0 360 600" width="300" height="500">
<path d="M120,0 L160,150 M240,0 L200,150" stroke="{LAR}" stroke-width="22"/>

<rect x="150" y="140" width="60" height="30" rx="6" fill="#9AA5B1"/>
<rect x="40" y="170" width="280" height="400" rx="22" fill="{PAPEL}" stroke="#E4DCCD" stroke-width="3"/>
<rect x="40" y="170" width="280" height="110" rx="22" fill="{AZUL}"/><rect x="40" y="250" width="280" height="30" fill="{AZUL}"/>
<g transform="translate(70,190) scale(0.24)">{symg(OFF)}</g><text x="150" y="238" font-family="Manrope" font-weight="700" font-size="26" fill="{OFF}">acampamentos</text>
<text x="180" y="370" text-anchor="middle" font-family="Manrope" font-weight="800" font-size="40" fill="{AZUL}">[Nome]</text>
<text x="180" y="410" text-anchor="middle" font-family="Inter" font-size="22" fill="{GRAF}">Campista · Tribo [ ]</text>
<rect x="80" y="450" width="200" height="44" rx="22" fill="#FCE3D0"/><text x="180" y="480" text-anchor="middle" font-family="Inter" font-weight="600" font-size="20" fill="{LART}">● Atenção da equipe</text>
<text x="180" y="540" text-anchor="middle" font-family="Inter" font-size="18" fill="#5D6876">Cada detalhe. Cada pessoa.</text></svg>'''
BANNER = f'''<svg aria-label="Banner roll-up" viewBox="0 0 400 1000" width="230" height="575">
<rect x="20" y="0" width="360" height="960" fill="{AZUL}"/><svg x="20" y="0" width="360" height="420" viewBox="0 0 360 420">{trilhas(360, 420, '#2B5888', LAR, 1, 'x', 1)[trilhas(360, 420, '#2B5888', LAR, 1, 'x', 1).index('<path'):-6]}</svg>
<text x="50" y="520" font-family="Manrope" font-weight="800" font-size="46" fill="{OFF}">Grandes</text><text x="50" y="572" font-family="Manrope" font-weight="800" font-size="46" fill="{OFF}">encontros</text><text x="50" y="624" font-family="Manrope" font-weight="800" font-size="46" fill="{LAR}">começam nos</text><text x="50" y="676" font-family="Manrope" font-weight="800" font-size="46" fill="{LAR}">detalhes.</text>
<g transform="translate(50,820) scale(0.42)">{lockup_h(700, OFF, OFF)[lockup_h(700, OFF, OFF).index('<g'):-6]}</g>
<rect x="0" y="960" width="400" height="40" rx="8" fill="#5D6876"/></svg>'''
S('evento', 'dark', f'''
<p class="eyebrow">32 · Aplicações · No acampamento</p>
<div class="row" style="gap:64px;align-items:flex-end;justify-content:space-between">
<div class="col" style="gap:20px;align-items:center"><div class="stage">{TSHIRT}</div><p class="sm">Camiseta da equipe com o selo Acampamentos</p></div>
<div class="col" style="gap:20px;align-items:center"><div class="stage">{BADGE}</div><p class="sm">Crachá e cordão laranja</p></div>
<div class="col" style="gap:20px;align-items:center"><div class="stage">{BANNER}</div><p class="sm">Banner roll-up</p></div>
</div>''', 'Aplicações',
  'Camisetas e crachás são peças de cada acampamento: a marca Novo Ingresso aparece como selo discreto, sem competir com a identidade da comunidade. A etiqueta no crachá reproduz a lógica de cuidados (recurso Em breve na plataforma).')

# ============ 34 DIGITAL ============
grid = [(AZUL, OFF), (OFF, AZUL), (LAR, NOITE), (OFF, AZUL), (NOITE, OFF), (OFF, AZUL), (NOITE, OFF), (LAR, NOITE), (AZUL, OFF)]
words = ['Cada|detalhe.', 'Organizar|é cuidar.', 'Cada|pessoa.', 'Pré-|inscrição', 'Por trás|de tudo…', 'Formulários', 'Bastidores', 'Em breve:|tribos', 'Sua próxima|edição']
gi = ''.join(post(176, b, f, '', w, '', LAR if b != LAR else NOITE, '', 'Post da grade') for (b, f), w in zip(grid, words))
def story(bg, fg, t1, t2, acc):
    return f'''<svg aria-label="Story" viewBox="0 0 1080 1920" width="200" height="356"><rect x="4" y="4" width="1072" height="1912" rx="40" fill="{bg}" stroke="#D9D0BF" stroke-width="8"/>
<rect x="60" y="60" width="960" height="8" rx="4" fill="{fg}" opacity="0.35"/><rect x="60" y="60" width="420" height="8" rx="4" fill="{fg}"/>
<text x="90" y="900" font-family="Manrope" font-weight="800" font-size="120" fill="{fg}">{t1}</text><text x="90" y="1040" font-family="Manrope" font-weight="800" font-size="120" fill="{acc}">{t2}</text>
<rect x="90" y="1600" width="900" height="130" rx="65" fill="{acc}"/><text x="540" y="1683" text-anchor="middle" font-family="Manrope" font-weight="700" font-size="48" fill="{bg}">Organizar meu acampamento</text></svg>'''
def hl(lbl, icon):
    return f'<div class="col" style="align-items:center;gap:10px"><svg aria-label="Capa de destaque {lbl}" viewBox="0 0 120 120" width="104" height="104"><circle cx="60" cy="60" r="58" fill="{AZUL}"/>{icon}</svg><p class="sm">{lbl}</p></div>'
ic = {'Sobre': f'<g transform="translate(36,32) scale(0.17)">{symg(OFF)}</g>',
      'Inscrição': f'<rect x="38" y="32" width="44" height="56" rx="6" fill="none" stroke="{OFF}" stroke-width="5"/><path d="M48,50 H72 M48,62 H72 M48,74 H62" stroke="{LAR}" stroke-width="5" stroke-linecap="round"/>',
      'Pagamento': f'<rect x="30" y="40" width="60" height="40" rx="8" fill="none" stroke="{OFF}" stroke-width="5"/><circle cx="60" cy="60" r="8" fill="{LAR}"/>',
      'Em breve': f'<circle cx="60" cy="60" r="26" fill="none" stroke="{OFF}" stroke-width="5"/><path d="M60,46 V60 L70,68" stroke="{LAR}" stroke-width="5" stroke-linecap="round" fill="none"/>',
      'Contato': f'<path d="M34,42 h52 v34 h-30 l-14,12 v-12 h-8 z" fill="none" stroke="{OFF}" stroke-width="5" stroke-linejoin="round"/><circle cx="60" cy="59" r="5" fill="{LAR}"/>'}
S('digital', 'light', f'''
<p class="eyebrow">33 · Aplicações · Instagram</p>
<div class="row" style="gap:72px;align-items:flex-start">
<div class="col" style="gap:20px"><div class="ig">{gi}</div><p class="sm">Grade do feed: alternância claro/escuro em diagonal</p></div>
<div class="col" style="gap:20px"><div class="row" style="gap:20px">{story(NOITE, OFF, 'Menos', 'planilha.', LAR)}{story(OFF, AZUL, 'Mais', 'presença.', LART)}</div><p class="sm">Stories com CTA fixo</p></div>
<div class="col" style="flex:1;gap:28px"><h3>Capas de destaques</h3><div class="row" style="gap:16px;flex-wrap:wrap">{''.join(hl(k, v) for k, v in ic.items())}</div>
<p class="sm">Ícones lineares de traço único, com o ponto laranja como detalhe.</p></div>
</div>''', 'Aplicações')

# ============ 35 PRODUTO ============
LAPTOP = f'''<svg aria-label="Simulação: plataforma no notebook" viewBox="0 0 1000 640" width="980" height="627">
<rect x="90" y="0" width="820" height="540" rx="22" fill="#0B1A2B"/><rect x="110" y="20" width="780" height="490" rx="6" fill="#F7F5F0"/>
<rect x="110" y="20" width="170" height="490" fill="{AZUL}"/><g transform="translate(130,40) scale(0.11)">{symg(OFF)}</g><text x="170" y="68" font-family="Manrope" font-weight="700" font-size="16" fill="{OFF}">acampamentos</text>
{''.join(f'<rect x="130" y="{110+i*40}" width="{120 if i else 130}" height="26" rx="6" fill="{"#2B5888" if i==0 else "#1F4A75"}"/><text x="142" y="{128+i*40}" font-family="Inter" font-size="13" fill="{OFF}">{t}</text>' for i, t in enumerate(['Pré-inscrições', 'Pagamentos', 'Formulários', 'Tribos · em breve']))}
<text x="310" y="66" font-family="Manrope" font-weight="800" font-size="26" fill="{AZUL}">[Acampamento] · Edição [ ]</text>
{''.join(f'<rect x="{310+i*190}" y="90" width="172" height="86" rx="12" fill="#FFFFFF" stroke="#E4DCCD"/><text x="{326+i*190}" y="120" font-family="Inter" font-size="13" fill="#5D6876">{a}</text><text x="{326+i*190}" y="158" font-family="Manrope" font-weight="800" font-size="28" fill="{AZUL}">[ ]</text>' for i, a in enumerate(['Pré-inscrições', 'Aprovados', 'Pagamentos ok']))}
<rect x="310" y="196" width="550" height="290" rx="12" fill="#FFFFFF" stroke="#E4DCCD"/>
{''.join(f'<circle cx="340" cy="{236+i*48}" r="14" fill="#DCE7F3"/><rect x="366" y="{228+i*48}" width="{180-i*12}" height="14" rx="7" fill="#D9D3C7"/><rect x="700" y="{224+i*48}" width="130" height="24" rx="12" fill="{["#DDE8D8","#FCE3D0","#DDE8D8","#DCE7F3","#DDE8D8"][i]}"/>' for i in range(5))}
<path d="M0,560 H1000 L960,600 Q950,610 930,610 H70 Q50,610 40,600 Z" fill="#C9CED6"/><rect x="430" y="560" width="140" height="10" rx="5" fill="#9AA5B1"/></svg>'''
PHONE = f'''<svg aria-label="Simulação: pré-inscrição no celular" viewBox="0 0 300 610" width="280" height="569">
<rect width="300" height="610" rx="44" fill="#0B1A2B"/><rect x="12" y="12" width="276" height="586" rx="34" fill="{OFF}"/>
<rect x="110" y="24" width="80" height="22" rx="11" fill="#0B1A2B"/>
<rect x="12" y="12" width="276" height="210" rx="34" fill="{NOITE}"/><rect x="12" y="180" width="276" height="42" fill="{NOITE}"/>
<text x="36" y="110" font-family="Manrope" font-weight="700" font-size="13" letter-spacing="2" fill="{LAR}">PRÉ-INSCRIÇÃO</text>
<text x="36" y="146" font-family="Manrope" font-weight="800" font-size="24" fill="{OFF}">O primeiro passo</text><text x="36" y="176" font-family="Manrope" font-weight="800" font-size="24" fill="{OFF}">de uma nova história.</text>
{''.join(f'<text x="36" y="{262+i*76}" font-family="Inter" font-size="13" fill="#5D6876">{t}</text><rect x="36" y="{272+i*76}" width="228" height="40" rx="10" fill="#FFFFFF" stroke="#E4DCCD"/>' for i, t in enumerate(['Nome completo', 'E-mail', 'Telefone']))}
<rect x="36" y="510" width="228" height="48" rx="24" fill="{LAR}"/><text x="150" y="540" text-anchor="middle" font-family="Manrope" font-weight="700" font-size="16" fill="{NOITE}">Quero participar</text></svg>'''
S('produto', 'navy', f'''
<p class="eyebrow">34 · Aplicações · Plataforma</p>
<div style="position:absolute;left:128px;top:220px;width:980px;height:627px">{LAPTOP}</div>
<div style="position:absolute;left:1000px;top:300px;width:280px;height:569px">{PHONE}</div>
<div style="position:absolute;left:1360px;top:240px;width:432px" class="col">
<h3 style="margin-bottom:20px">Interface de apresentação</h3>
<p class="sm">A identidade aplicada à plataforma: barra lateral em Azul Profundo, cards claros, laranja apenas na ação principal.</p>
<p class="sm" style="margin-top:20px">Itens “em breve” aparecem sinalizados também no produto.</p>
<p class="sm" style="margin-top:20px;color:#A9B8C8">Simulação para apresentação. Substituir por capturas reais da interface antes da publicação.</p>
<div style="margin-top:24px">{tag('pr')}</div></div>''', 'Aplicações')

# ============ 36-38 ROTEIROS ============
def video(sid, n, title, msg, rows, extra):
    tr = ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td></tr>' for a, b, c, d in rows)
    S(sid, 'dark', f'''
<div class="row" style="gap:64px;align-items:flex-start">
<div class="col" style="width:480px;gap:24px"><p class="eyebrow" style="margin:0">{n} · Reels · 30 s</p><h2 style="font-size:64px">{title}</h2>
<p class="sm" style="color:#F5F1E9">“{msg}”</p><p class="sm">{extra}</p></div>
<table class="vt" style="flex:1"><tr><th>Cena</th><th>Imagem e câmera</th><th>Texto na tela</th><th>Narração</th></tr>{tr}</table>
</div>''', 'Roteiros')
video('video-1', '35', 'Vídeo 01 — O problema',
      'Organizar um acampamento já exige dedicação. Mas será que sua equipe precisa perder tanto tempo com processos manuais?',
      [('0–5 s', 'Close em planilha no notebook, madrugada. Câmera na mão, lenta.', '23h47', '“Organizar um acampamento…”'),
       ('5–12 s', 'Celular vibrando com mensagens; fichas em papel na mesa. Cortes secos.', 'final_v3.xlsx', '“…já exige dedicação.”'),
       ('12–20 s', 'Coordenadora esfrega os olhos. Plano médio, luz de abajur.', 'Quem já pagou?', '“Mas será que sua equipe precisa…”'),
       ('20–30 s', 'Tela escurece. Assinatura sobre Noite.', 'Existe outro jeito.', '“…perder tanto tempo com processos manuais?”')],
      '<b style="color:#F5F1E9">Trilha:</b> piano esparso, tique de relógio ao fundo.')
video('video-2', '36', 'Vídeo 02 — A solução',
      'Imagine acompanhar inscrições, pagamentos e informações dos campistas em um único lugar.',
      [('0–6 s', 'Mesma mesa, agora organizada, de dia. Travelling lateral suave.', 'Imagine…', '“Imagine…”'),
       ('6–14 s', 'Captura real: pré-inscrição no celular. Zoom digital lento.', 'Pré-inscrição', '“…acompanhar inscrições…”'),
       ('14–22 s', 'Captura real: pagamentos e formulários no notebook.', 'Pagamentos · Formulários', '“…pagamentos e informações dos campistas…”'),
       ('22–30 s', 'Equipe sorrindo, saindo para o campo. Assinatura.', 'Em um só lugar.', '“…em um único lugar.”')],
      '<b style="color:#F5F1E9">Trilha:</b> violão leve, ritmo crescente. Só usar capturas reais; nada de interface inventada.')
video('video-3', '37', 'Vídeo 03 — O propósito',
      'Por trás de cada encontro existem pessoas que se dedicam, equipes que servem e detalhes que precisam funcionar.',
      [('0–8 s', 'Amanhecer no acampamento, drone baixo sobre as barracas.', '—', '“Por trás de cada encontro…”'),
       ('8–16 s', 'Equipe de serviço montando a cozinha. Planos fechados de mãos.', 'Quem serve', '“…existem pessoas que se dedicam, equipes que servem…”'),
       ('16–24 s', 'Roda de oração à noite, fogueira. Câmera parada, plano aberto.', 'Quem vive o encontro', '“…e detalhes que precisam funcionar.”'),
       ('24–30 s', 'Corte para Noite. Assinatura com o ponto laranja.', 'Cada detalhe. Cada pessoa.', '“Novo Ingresso. Cada detalhe. Cada pessoa.”')],
      '<b style="color:#F5F1E9">Trilha:</b> coral suave ou piano com cordas, crescendo até a assinatura. Captação real com autorização de imagem.')

# ============ 39 CRONOGRAMA ============
tasks = [('Validação da estratégia e do conceito', 1, 2, AZUL), ('Ajustes de identidade e arquivos finais', 2, 4, AZUL),
         ('Ensaio fotográfico em acampamento parceiro', 3, 5, LAR), ('Produção dos vídeos 01–03', 4, 6, LAR),
         ('Pré-lançamento (Fase 1)', 5, 7, SALVIA), ('Lançamento (Fase 2)', 8, 9, SALVIA),
         ('Pós-lançamento (Fase 3)', 10, 12, SALVIA)]
gh = '<div class="gh"></div>' + ''.join(f'<div class="gh">S{i}</div>' for i in range(1, 13))
gr = ''.join(f'<div class="gt">{t}</div><div class="gb" style="grid-column:{a+1} / {b+2};background:{c}"></div>' for t, a, b, c in tasks)
S('cronograma', 'light', f'''
<p class="eyebrow">38 · Cronograma de execução</p>
<h2>Doze semanas, da aprovação ao pós-lançamento.</h2>
<div class="gantt">{gh}{gr}</div>
<div class="row" style="margin-top:28px;gap:40px"><p class="sm"><span style="color:{AZUL}">■</span> Identidade</p><p class="sm"><span style="color:{LART}">■</span> Produção de conteúdo</p><p class="sm"><span style="color:#5E7A68">■</span> Comunicação</p><p class="sm" style="color:#5D6876">Prazos estimados; dependem das aprovações e da agenda dos acampamentos.</p></div>''', 'Cronograma')

# ============ 40 FINAL ============
S('final', 'dark', f'''
<div style="position:absolute;left:1180px;top:140px;width:600px;height:678px">{camp(600, '#24466B', LAR)}</div>
<p class="eyebrow">39 · Considerações finais</p>
<h2 style="width:1000px;font-size:88px">Uma marca que organiza para que as pessoas possam se encontrar.</h2>
<div class="col" style="margin-top:56px;width:960px;gap:16px">
<p><b style="color:#F5F1E9">Próximos passos:</b></p>
<p class="sm">1. Aprovar posicionamento, conceito e paleta.<br>2. Validar o selo Acampamentos e o descritor.<br>3. Agendar o ensaio fotográfico com uma comunidade parceira.<br>4. Reunir capturas reais da interface e depoimentos autorizados.</p>
</div>
<p class="sign" style="margin-top:64px">Novo Ingresso. <span class="acc">Cada detalhe. Cada pessoa.</span></p>''', 'Encerramento')

# ---------- write ----------
for sid, html in SLIDES:
    open(f'{ROOT}/project/slides/{sid}.html', 'w').write(html)
order = [s for s, _ in SLIDES]
secs = {'s1': ('Abertura e contexto da marca.', 'cover'), 's2': ('Diagnóstico, problemas e oportunidade.', 'diagnostico'),
        's3': ('Estratégia: posicionamento, propósito, personalidade e público.', 'posicionamento'),
        's4': ('Conceito criativo e manifesto.', 'conceito'), 's5': ('Identidade visual: moodboard, cor, tipo, logotipo e sistema.', 'moodboard'),
        's6': ('Identidade verbal.', 'verbal'), 's7': ('Comunicação, pilares e campanha de lançamento.', 'estrategia'),
        's8': ('Aplicações da marca.', 'papelaria'), 's9': ('Roteiros, cronograma e próximos passos.', 'video-1')}
deck = {"v": 5, "createdOnFiles": {"v": 1, "at": "2026-12-16T00:29:57Z"}, "lists": "css", "format": {"v": 1, "shared": ["project/deck.css"]},
        "title": "Novo Ingresso — Projeto de Branding", "order": order, "cover": "cover",
        "sections": {k: {"description": d, "start": s} for k, (d, s) in secs.items()},
        "faces": {"manrope": {"family": "Manrope", "href": "https://fonts.googleapis.com/css2?family=Manrope:wght@400..800&display=swap"},
                  "inter": {"family": "Inter", "href": "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"}},
        "designSystems": []}
json.dump(deck, open(f'{ROOT}/project/deck.json', 'w'), ensure_ascii=False, indent=1)
print(len(order), order)
for sid, html in SLIDES:
    print(sid, len(html))
print('contrast', {f'{b}/{f}': round(cr(b, f), 2) for b, f, _ in combos})
