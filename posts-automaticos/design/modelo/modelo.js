// Motor do modelo de arte em camadas (Instagram 4:5, 1080 x 1350).
//
// Endereço: modelo.html?c=<conteúdo>&s=<slide, a partir de 1>&tema=<marca|escuro|claro>&etapa=<1|3|5>&so=<camada>
//   c      o arquivo em conteudos/<conteúdo>.js (ele define window.CARROSSEL)
//   tema   força um tema (sem ele, vale o tema de cada slide)
//   etapa  a regra das 5 etapas: 1 = só o mínimo bem feito (sem efeito, sem textura); 3 = com os efeitos;
//          5 (padrão) = com textura (meio-tom e grão), a peça final
//   so     desenha uma camada só, em fundo transparente: fundo, imagem, titulo, assunto, frente, acabamento
//   mapa   desenha um mapa de conferência por cima da peça: margens, construcao, profundidade, desfoque, luz
//          (quem faz é o mapas.js; o exportador salva todos com --mapas)
//
// Tipos de slide, em dois sistemas:
//   EDITORIAL (o estilo da pessoa, o padrão): capa-editorial e miolo-editorial. Sem janela, selo, cartão nem trilho.
//     A cara vem das variáveis --ed-* no começo do modelo.css (a ficha de estilo da pessoa, em estilo/visual.md).
//   CLÁSSICO (o estilo de uma agência, opcional): capa, miolo, chamada. Só quando as referências da pessoa têm algo
//     parecido. Provas do miolo clássico (uma por slide): conversa, numeros, lista, notificacoes, print.
// O que o motor faz sozinho: alinha as linhas de apoio à borda da palavra grande e põe a ponta do selo na palavra que
// importa (alinhar(), depois que as fontes carregam); desfoque progressivo sem letra dupla; esconde efeitos e textura
// nas etapas 1 e 3. Coordenadas (x, y) são do slide inteiro: 0,0 no canto de cima à esquerda, 1080 x 1350.
// O carrossel infinito (panorama e travessia no conteúdo) e os elementos de profundidade (aviso fora de foco, luzes,
// vinheta, cantos, anotações) moram em larga.js, que este motor chama depois de montar cada slide (ver o começo dele).
(function () {
  const q = new URLSearchParams(location.search);
  const nome = (q.get('c') || 'exemplo').replace(/[^a-zA-Z0-9_-]/g, '');
  const n = Math.max(1, parseInt(q.get('s') || '1', 10));
  const ETAPA = [1, 3, 5].includes(Number(q.get('etapa'))) ? Number(q.get('etapa')) : 5;
  const CAMADAS = ['fundo', 'imagem', 'titulo', 'assunto', 'frente', 'acabamento'];
  const SO = CAMADAS.includes(q.get('so')) ? q.get('so') : null;
  const TEMAS = ['marca', 'escuro', 'claro'];
  let JANELA = 40; // margem da janela (lida do CSS em desenhar())
  let MARCA = {};
  let VISUAL = {};
  let ESTILO = {}; // as variáveis --ed-* que o conteúdo muda só para ele (estilo: {...}), por cima do estilo.css

  const erro = (msg) => { document.body.innerHTML = `<p style="color:#fff;font:30px sans-serif;padding:40px;line-height:1.4">${msg}</p>`; window.PRONTO = true; };
  const s0 = document.createElement('script');
  s0.src = `conteudos/${nome}.js`;
  s0.onload = () => {
    try { desenhar(window.CARROSSEL, n, q.get('tema')); } catch (e) { erro(`Erro no conteúdo ${nome}: ${e.message}`); }
  };
  s0.onerror = () => erro(`Conteúdo "${nome}" não encontrado em conteudos/${nome}.js.`);
  document.head.appendChild(s0);

  // ---------------------------------------------------------------- peças comuns
  // Número vira px, menos nas propriedades sem unidade (line-height 0.9 não é 0.9px). Vazio é ignorado.
  const SEM_UNIDADE = new Set(['lineHeight', 'opacity', 'zIndex', 'fontWeight', 'flex']);
  const estilo = (o = {}) => Object.entries(o)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}:${typeof v === 'number' && !SEM_UNIDADE.has(k) ? `${v}px` : v}`).join(';');
  // Imagens: só o nome do arquivo procura em ../imagens/ (design/imagens/ no projeto); caminho ou link vale como está.
  const caminho = (arq) => (/^(https?:|data:|\.{1,2}\/|\/|[a-zA-Z]:)/.test(arq) || arq.includes('/') ? arq : `../imagens/${arq}`);

  // Ícones de traço (ficam brancos dentro do quadradinho colorido).
  const ICONES = {
    check: '<path d="M7 16.5l6 6L25 10"/>',
    conversa: '<path d="M7 8h18a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H15l-6 5v-5H7a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3z"/>',
    baixar: '<path d="M16 5v15m-6-6 6 6 6-6M7 25h18"/>',
    sino: '<path d="M9 21v-7a7 7 0 0 1 14 0v7l2 3H7zM13.5 27a2.5 2.5 0 0 0 5 0"/>',
    coracao: '<path d="M16 26S6 19.8 6 13a5.5 5.5 0 0 1 10-3.2A5.5 5.5 0 0 1 26 13c0 6.8-10 13-10 13z"/>',
    ia: '<path d="M15 5l2.4 7.1L24.5 14.5l-7.1 2.4L15 24l-2.4-7.1-7.1-2.4 7.1-2.4z"/><path d="M24.5 20.5l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z"/>',
    calendario: '<rect x="5" y="7" width="22" height="20" rx="3"/><path d="M5 13h22M11 4v6M21 4v6"/>',
    estrela: '<path d="M16 4.5l3.5 7.3 8 1.1-5.8 5.6 1.4 7.9L16 22.6l-7.1 3.8 1.4-7.9-5.8-5.6 8-1.1z"/>',
    link: '<path d="M13.5 18.5a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-1.5 1.5M18.5 13.5a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l1.5-1.5"/>',
  };
  const icone = (nomeI) => `<svg viewBox="0 0 32 32">${ICONES[nomeI] || ICONES.check}</svg>`;
  // O ícone do app numa notificação: 'marca' (a inicial da marca na cor da marca), um dos ICONES, ou iconeArq
  // (a imagem do ícone REAL do app citado: notificação de um app tem o ícone daquele app).
  const appIcone = (nt, classe = 'app') => {
    if (nt.iconeArq) return `<span class="${classe} imagem"><img src="${caminho(nt.iconeArq)}" alt=""></span>`;
    if (nt.icone === 'marca') return `<span class="${classe} da-marca"><span class="inicial">${MARCA.inicial || (MARCA.nome || '?').trim()[0]}</span></span>`;
    return `<span class="${classe}">${icone(nt.icone)}</span>`;
  };
  // Notificação no estilo iOS (ícone, nome do app, hora e mensagem). `classe` = 'na-pilha' quando vem empilhada.
  const notificacao = (nt, classe = '', st = '') => `<div class="notificacao ${classe}" style="${st}">
      ${appIcone(nt)}
      <div class="corpo"><div class="cabeca"><b>${nt.app}</b><time>${nt.quando || 'agora'}</time></div><p>${nt.texto}</p></div>
    </div>`;

  const controles = () => (VISUAL.controles ? '<svg class="controle menos" viewBox="0 0 32 32"><path d="M4 16h24"/></svg><svg class="controle fechar" viewBox="0 0 32 32"><path d="M7 7l18 18M25 7L7 25"/></svg>' : '');
  const topo = () => (VISUAL.topo ? `<div class="topo"><span class="fina">${MARCA.perfil}</span> | <b>${MARCA.nome}</b></div>` : '');
  const reguas = () => (VISUAL.reguas ? '<div class="regua esq"></div><div class="regua dir"></div>' : '');
  // Linha de baixo dos slides de dentro: mostra em que ponto do carrossel a pessoa está (liga um card ao outro).
  const trilho = (i, total) => (VISUAL.trilho && total > 1 ? `<div class="trilho"><i style="left:${((i - 1) / (total - 1)) * 100}%"></i></div>` : '');
  const CURSOR = '<svg viewBox="0 0 46 46"><defs><linearGradient id="gcur" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--cor-destaque-2)"/><stop offset="1" style="stop-color:var(--cor-destaque)"/></linearGradient></defs><path d="M6 4 L41 21 L25 26 L19 42 Z" fill="url(#gcur)" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>';
  // Selo da marca: o cursor de quem está editando, com um nome. `aponta` = o elemento onde a ponta do cursor encosta
  // (alinhar()); `ponto` = onde, em fração da largura e da altura dele. Nunca em cima do rosto.
  const selo = (o) => `<div class="selo" data-aponta="${o.aponta || ''}" data-ponto="${(o.ponto || [0, 1]).join(',')}" style="${o.aponta ? '' : estilo({ left: o.x, top: o.y })}">${CURSOR}<b>${o.texto || MARCA.selo || MARCA.perfil}</b></div>`;

  // ---------------------------------------------------------------- desfoque progressivo
  // O desfoque cresce aos poucos ao longo de uma direção, sem corte seco. Várias cópias com desfoques crescentes, cada
  // uma numa faixa; as vizinhas se somam (plus-lighter, num grupo isolado), então a forma nunca fica dupla nem perde
  // força na passagem. `perfil(t)` dá o desfoque em px na posição t (0 a 1 ao longo do degradê). `folga` = margem em
  // px em volta do conteúdo. Na etapa 1 não há desfoque: sai só a cópia nítida.
  const NIVEIS = [0, 1.5, 3.5, 6.5, 10.5, 16];
  function progressivo(html, perfil, { angulo = 90, folga = 0 } = {}) {
    if (ETAPA < 3) return `<div class="copia">${html}</div>`;
    const PASSOS = 40;
    const pos = (t) => (folga ? `calc(${folga}px + ${(t * 100).toFixed(2)}% - ${(t * 2 * folga).toFixed(1)}px)` : `${(t * 100).toFixed(2)}%`);
    const amostras = Array.from({ length: PASSOS + 1 }, (_, i) => i / PASSOS).map((t) => [t, Math.min(Math.max(perfil(t), 0), NIVEIS.at(-1))]);
    return NIVEIS.map((nivel, k) => {
      const ant = NIVEIS[k - 1], prox = NIVEIS[k + 1];
      const peso = (b) => (b <= nivel ? (ant === undefined ? (b === nivel ? 1 : 0) : Math.max(0, (b - ant) / (nivel - ant))) : (prox === undefined ? 1 : Math.max(0, (prox - b) / (prox - nivel))));
      const pesos = amostras.map(([t, b]) => [t, peso(b)]);
      if (pesos.every(([, p]) => p < 0.002)) return '';
      const mascara = `linear-gradient(${angulo}deg, ${pesos.map(([t, p]) => `rgba(0,0,0,${p.toFixed(3)}) ${pos(t)}`).join(', ')})`;
      return `<div class="copia" style="filter:${nivel ? `blur(${nivel}px)` : 'none'};-webkit-mask-image:${mascara};mask-image:${mascara}">${html}</div>`;
    }).join('');
  }
  // Perfil de foco do título: nítido entre `centro`, crescendo até `esq` px na ponta esquerda e `dir` px na direita.
  const perfilFoco = ({ esq = 0, dir = 14, centro = [0.3, 0.66] } = {}) => (t) => (t < centro[0] ? esq * ((centro[0] - t) / centro[0]) ** 1.4 : t > centro[1] ? dir * ((t - centro[1]) / (1 - centro[1])) ** 1.4 : 0);

  // ---------------------------------------------------------------- camadas 0 e 1
  const camada0 = (s) => `<div class="fundo" style="--luz-x:${s.luzX || '55%'};--luz-y:${s.luzY || '35%'}"></div>`;
  // Luz de fundo em modo tela, atrás do assunto: a fonte da luz de recorte (efeito, etapa 3). { x, y, r } do slide.
  const luzFundo = (l) => (l ? `<div class="luz-fundo" style="${estilo({ left: l.x - l.r / 2 - JANELA, top: l.y - l.r / 2 - JANELA, width: l.r, height: l.r })}"></div>` : '');
  // Imagem no fundo, atrás do título (camada 1): só quando conta a tese (um quadro, uma tela). { arq, x, y, w, blur, op }
  const imagemFundo = (f) => (f ? `<img class="img-fundo" src="${caminho(f.arq)}" alt="" style="${estilo({ left: f.x - JANELA, top: f.y - JANELA, width: f.w, filter: f.blur ? `blur(${f.blur}px)` : '', opacity: f.op ?? 1 })}">` : '');

  // ---------------------------------------------------------------- camada 2: o assunto
  // Foto recortada (arq: PNG sem fundo) ou objeto desenhado (forma: 'celular'). Sempre com a sombra PROJETADA atrás
  // (deslocada e desfocada, etapa 3) e, se pedir, desfoque no que está mais perto da câmera
  // (`foco`: nítido até `de`, cresce até `max` px em `ate`, na direção `angulo`).
  const SINAIS = '<svg width="74" height="20" viewBox="0 0 74 20"><rect x="0" y="12" width="5" height="8" rx="1.5" fill="#111"/><rect x="8" y="8" width="5" height="12" rx="1.5" fill="#111"/><rect x="16" y="4" width="5" height="16" rx="1.5" fill="#111"/><rect x="24" y="0" width="5" height="20" rx="1.5" fill="#111"/><rect x="40" y="3" width="30" height="15" rx="4" fill="none" stroke="#111" stroke-width="2"/><rect x="43" y="6" width="22" height="9" rx="2" fill="#111"/></svg>';
  const ACOES = '<svg class="cheio" viewBox="0 0 32 32"><path d="M16 27S5 20.5 5 13a5.8 5.8 0 0 1 11-3.4A5.8 5.8 0 0 1 27 13c0 7.5-11 14-11 14z"/></svg><svg viewBox="0 0 32 32"><path d="M27 15.5A11 11 0 1 1 22.6 6.7 11 11 0 0 1 27 15.5zM27 27l-3.2-4.3"/></svg><svg viewBox="0 0 32 32"><path d="M28 5L4 13l10 4 4 10z"/><path d="M14 17l14-12"/></svg>';
  const TELAS = {
    // Um post na tela: o perfil, a imagem com a palavra, as ações e a legenda.
    post: (t) => `<div class="barra"><span>9:41</span>${SINAIS}</div>
      <div class="cabeca-post"><i class="avatar"></i>${MARCA.perfil}</div>
      <div class="foto-post">${t.linha ? `<small>${t.linha}</small>` : ''}<b>${t.palavra || ''}</b></div>
      <div class="acoes">${ACOES}</div>
      <div class="legenda-post">${t.legenda ? `<b>${t.legenda}</b>` : ''}<i style="width:90%"></i><i style="width:62%"></i></div>`,
    // Os comentários de um post (a palavra do "Comenta PALAVRA" chegando).
    comentarios: (t) => `<div class="barra"><span>9:41</span>${SINAIS}</div>
      <div class="titulo-tela">Comentários</div>
      ${(t.itens || []).map((c) => `<div class="comentario"><i class="avatar" style="${c.cor ? `background:${c.cor}` : ''}"></i><div><b>${c.nome}</b><span>${c.texto}</span><small>${c.quando || 'agora'} · Responder</small></div></div>`).join('')}`,
    // Qualquer HTML (avançado).
    html: (t) => t.html || '',
  };
  const objetoHtml = (a) => {
    if (a.forma === 'celular') {
      const t = a.tela || {};
      return `<div class="celular" style="transform:rotate(${a.rot || 0}deg)"><div class="tela">${(TELAS[t.tipo] || TELAS.post)(t)}</div><i class="ilha"></i></div>`;
    }
    throw new Error(`forma "${a.forma}" não existe (use 'celular' ou uma foto com arq)`);
  };
  function assunto(a) {
    if (!a) return '';
    const ehFoto = !!a.arq;
    const F = ehFoto ? 0 : 110; // folga em volta do objeto: a rotação e o desfoque não são cortados
    const esc = ehFoto ? 1 : (a.w || 470) / 470;
    const interno = ehFoto
      ? `<img src="${caminho(a.arq)}" alt="" style="width:${a.w}px;display:block">`
      : `<div style="padding:${F}px">${objetoHtml(a)}</div>`;
    const pos = (dx = 0, dy = 0) => estilo({ left: a.x - JANELA - F * esc + dx, top: a.y - JANELA - F * esc + dy, transform: esc !== 1 ? `scale(${esc})` : '' });
    const f = a.foco;
    const corpo = f
      ? progressivo(interno, (x) => (x <= f.de ? 0 : f.max * Math.min(1, (x - f.de) / (f.ate - f.de)) ** 1.3), { angulo: f.angulo ?? 180 })
      : interno;
    const sombra = `<div class="sombra-projetada" style="${pos(a.sombraX ?? 30, a.sombraY ?? 24)}">${interno}</div>`;
    return `${sombra}<div class="assunto ${ehFoto ? 'foto' : 'objeto'} ${f ? 'progressivo' : ''}" style="${pos()}">${corpo}</div>`;
  }

  // ---------------------------------------------------------------- camada 3: o que passa perto da câmera
  // Um elemento voando desfocado NA FRENTE (efeito, etapa 3): dá profundidade, desde que tenha a ver com a tese.
  // { forma: 'coracao'|'estrela'|'circulo'|'balao', x, y, tam, rot, blur, cor } ou { arq, x, y, w, rot, blur, luz }.
  const FORMAS = {
    coracao: '<path d="M50 90S6 63 6 33a22 22 0 0 1 44-10 22 22 0 0 1 44 10c0 30-44 57-44 57z"/>',
    estrela: '<path d="M50 6l12.4 27.3 29.6 3.4-22 20.3 6.2 29.4L50 71.2 23.8 86.4 30 57 8 36.7l29.6-3.4z"/>',
    circulo: '<circle cx="50" cy="50" r="44"/>',
    balao: '<path d="M14 12h72a8 8 0 0 1 8 8v44a8 8 0 0 1-8 8H44L24 90V72H14a8 8 0 0 1-8-8V20a8 8 0 0 1 8-8z"/>',
  };
  const voando = (lista = []) => lista.map((f, i) => {
    if (f.arq) return `<img class="voando" src="${caminho(f.arq)}" alt="" style="${estilo({ left: f.x, top: f.y, width: f.w, transform: `rotate(${f.rot || 0}deg)`, filter: `blur(${f.blur ?? 14}px) brightness(${f.luz ?? 1})`, opacity: f.op ?? 1 })}">`;
    const cor = f.cor || 'var(--cor-destaque)';
    return `<div class="voando" style="${estilo({ left: f.x, top: f.y, width: f.tam || 220, height: f.tam || 220, transform: `rotate(${f.rot || 0}deg)`, filter: `blur(${f.blur ?? 14}px)`, opacity: f.op ?? 1 })}"><svg viewBox="0 0 100 100"><defs><linearGradient id="gv${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:color-mix(in srgb, ${cor} 55%, #fff)"/><stop offset="1" style="stop-color:${cor}"/></linearGradient></defs><g fill="url(#gv${i})">${FORMAS[f.forma] || FORMAS.circulo}</g></svg></div>`;
  }).join('');
  // Bloco sólido por cima da foto (o que a pessoa recebe, na chamada). { x, y, w, tam, html }
  const blocos = (lista = []) => lista.map((b) => `<div class="bloco" style="${estilo({ left: b.x, top: b.y, width: b.w, fontSize: b.tam || 36 })}">${b.html}</div>`).join('');

  // Monta o slide: dentro da janela (0, 1, título de trás, 2) e por cima (3, 4).
  function montar(tema, partes) {
    return `<div class="slide tema-${tema} etapa-${ETAPA}${VISUAL.janela ? '' : ' sem-janela'}${SO ? ` so so-${SO}` : ''}">
      <div class="janela">
        <div class="camada c0">${partes.c0 || ''}</div>
        <div class="camada c1">${partes.c1 || ''}</div>
        <div class="camada c-titulo">${partes.atras || ''}</div>
        <div class="camada c2">${partes.c2 || ''}</div>
      </div>
      <div class="camada c3">${partes.c3 || ''}</div>
      <div class="camada c4">${partes.c4 || ''}</div>
      <div class="meio-tom"></div><div class="grao"></div>
    </div>`;
  }

  // ---------------------------------------------------------------- provas dos slides de dentro (uma por slide)
  const PROVAS = {
    // Conversa: o pedido (bolha) e a resposta (com o ícone do app que respondeu: icone ou iconeArq).
    conversa: (p) => `<div class="cartao conversa">
        <div class="msg eu">${p.eu}</div>
        <div class="msg ia">${appIcone({ icone: p.icone || 'ia', iconeArq: p.iconeArq }, 'app-mini')}<div>${p.ia}</div></div>
      </div>`,
    // Dois números lado a lado: o que importa (na cor de destaque) e a comparação (apagada). Número só se for real.
    numeros: (p) => `<div class="numeros">${p.itens.map((it) => `<div class="num ${it.fraco ? 'fraco' : ''}"><b>${it.v}</b><span>${it.t}</span></div>`).join('<i class="versus">x</i>')}</div>${p.pe ? `<div class="pe-prova">${p.pe}</div>` : ''}`,
    // Lista curta num cartão. marcador: um número, um texto curto ou um ícone ('check', 'estrela'...).
    lista: (p) => `<div class="cartao lista">${p.itens.map((it) => {
      const m = it.marcador ?? it.calor ?? 'check';
      return `<div class="item-lista"><span class="marcador">${ICONES[m] ? icone(m) : m}</span><div><h4>${it.t}</h4>${(it.sub ?? it.fonte) ? `<p>${it.sub ?? it.fonte}</p>` : ''}</div></div>`;
    }).join('')}</div>`,
    // Notificações empilhadas com "+" entre elas (uma coisa levando à outra).
    notificacoes: (p) => `<div class="pilha-avisos">${p.itens.map((nt) => notificacao(nt, 'na-pilha')).join('<span class="mais">+</span>')}</div>`,
    // Um print de verdade (tela, resultado, antes e depois), num cartão, com a legenda de onde veio.
    print: (p) => `<div class="print"><img src="${caminho(p.arq)}" alt="">${p.legenda ? `<span>${p.legenda}</span>` : ''}</div>`,
  };

  // ---------------------------------------------------------------- tipos de slide
  const TIPOS = {
    // Capa num eixo só (o centro): linha de cima, palavra grande atrás do assunto (a letra de floreio POR CIMA da
    // condensada) e linha de baixo também atrás. As linhas de apoio se alinham à borda da palavra grande (alinhar()).
    // Na frente, a notificação (prova) e o que passa perto da câmera. O selo aponta a palavra que importa.
    capa(s, tema) {
      const t = s.titulo;
      const FOLGA = 170; // margem em volta do título: o desfoque, o brilho e o floreio não são cortados
      const enc = t.encaixe ?? -0.1;
      const floreio = t.script ? `<span class="script" style="${t.fonteScript ? `font-family:'${t.fonteScript}',cursive;` : ''}font-size:${t.scriptTam || Math.round(t.tam * 1.3)}px;margin-right:calc(${enc}em - 0.4em)">${t.script}</span>` : '';
      const linha = `<div class="linha" style="padding:${FOLGA}px">${floreio}<span class="condensada" style="font-size:${t.tam}px">${t.condensada}</span></div>`;
      const perfil = perfilFoco(t.foco);
      const maior = Math.max(t.foco?.esq ?? 0, t.foco?.dir ?? 14) || 1;
      const brilhoMascara = `linear-gradient(90deg, ${Array.from({ length: 21 }, (_, i) => i / 20).map((x) => `rgba(0,0,0,${(perfil(x) / maior).toFixed(3)}) calc(${FOLGA}px + ${x * 100}% - ${x * 2 * FOLGA}px)`).join(', ')})`;
      const titulo = `<div class="titulo-capa" style="top:${t.y - JANELA - FOLGA}px">
          ${t.foco ? `<div class="brilho-titulo" style="-webkit-mask-image:${brilhoMascara};mask-image:${brilhoMascara}">${linha}</div>` : ''}
          <div class="progressivo">${t.foco ? progressivo(linha, perfil, { folga: FOLGA }) : `<div class="copia">${linha}</div>`}</div>
        </div>`;
      const ancora = (lado, posicao, espaco) => `data-ancora=".titulo-capa .progressivo .condensada" data-lado="${lado}" data-posicao="${posicao}" data-espaco="${espaco}"`;
      const nt = s.notificacao;
      return montar(tema, {
        c0: `${camada0(s)}${luzFundo(s.luz)}`,
        c1: imagemFundo(s.imagemFundo),
        atras: `${titulo}
          ${t.pre ? `<div class="pre-titulo" style="${estilo({ fontSize: t.preTam })}" ${ancora(t.preLado || 'direita', 'acima', t.preEspaco ?? 6)}>${t.pre}</div>` : ''}
          ${t.pos ? `<div class="pos-titulo" style="font-size:${t.posTam || 48}px" ${ancora(t.posLado || 'direita', 'abaixo', t.posEspaco ?? 4)}>${t.pos}</div>` : ''}`,
        c2: assunto(s.assunto),
        c3: `${voando(s.voando)}${nt ? notificacao(nt, '', estilo({ top: nt.y, width: nt.w })) : ''}${blocos(s.blocos)}`,
        c4: `${controles()}${topo()}${reguas()}${s.selo ? selo(s.selo) : ''}`,
      });
    },

    // Miolo: o slide de dentro. Um assunto só, centralizado, com respiro: rótulo pequeno (ou o vocativo), título com
    // UMA palavra em destaque, texto curto e UMA prova. Sem efeito solto; o trilho embaixo liga um card ao outro.
    miolo(s, tema, ctx) {
      if (s.prova && !PROVAS[s.prova.tipo]) throw new Error(`prova "${s.prova.tipo}" não existe (use ${Object.keys(PROVAS).join(', ')})`);
      const p = s.prova ? PROVAS[s.prova.tipo](s.prova) : '';
      return montar(tema, {
        c0: camada0({ luzX: '50%', luzY: '0%', ...s }),
        c1: imagemFundo(s.imagemFundo),
        c3: voando(s.voando),
        c4: `${controles()}${topo()}
          <div class="miolo">
            ${s.rotulo ? `<div class="rotulo-miolo ${s.vocativo ? 'vocativo' : ''}">${s.rotulo}</div>` : ''}
            ${s.titulo ? `<h2 class="t-miolo">${s.titulo}</h2>` : ''}
            ${s.texto ? `<p class="texto-miolo">${s.texto}</p>` : ''}
            ${p ? `<div class="prova">${p}</div>` : ''}
          </div>
          ${trilho(ctx.i, ctx.total)}`,
      });
    },

    // Chamada: a linha de cima ("comenta") + a PALAVRA gigante atrás do assunto + o que a pessoa recebe num bloco sólido.
    chamada(s, tema) {
      const t = s.titulo;
      const cond = estilo({ fontSize: t.tam, left: t.x - JANELA, top: t.y - JANELA });
      return montar(tema, {
        c0: `${camada0(s)}${luzFundo(s.luz)}`,
        c1: imagemFundo(s.imagemFundo),
        atras: `<div class="condensada palavra-chamada" style="position:absolute;${cond}">${t.condensada}</div>
          ${t.pre ? `<div class="pre-chamada" data-ancora=".palavra-chamada" data-lado="esquerda" data-posicao="acima" data-espaco="${t.preEspaco ?? 2}">${t.pre}</div>` : ''}`,
        c2: assunto(s.assunto),
        c3: `${voando(s.voando)}${blocos(s.blocos)}`,
        c4: `${controles()}${topo()}${reguas()}${s.selo ? selo(s.selo) : ''}`,
      });
    },
  };

  // ================================================================ TIPOS EDITORIAIS (o estilo da pessoa)
  // Tudo aqui sai das referências da pessoa, não de uma agência: sem janela, sem selo, sem cartão, sem trilho.
  // O visual vem das variáveis --ed-* do começo do modelo.css (a ficha de estilo). Um conteúdo pode mudar essas
  // variáveis só para ele com `estilo: { '--ed-fundo': '#...' }` (no conteúdo inteiro ou num slide) e trazer as
  // próprias fontes do Google Fonts com `fontes: 'family=Nome+Da+Fonte:wght@400;700&family=...'`.
  //
  // capa-editorial: fundo (liso, degradê ou foto inteira), micro (textos pequenos de revista nos cantos), palavra
  //   (a palavra grande, uma ou mais), acima e abaixo (as frases de apoio, alinhadas à palavra), assunto (o recorte,
  //   com sombra suave), marca (o quadrado tracejado com rótulo) e elementos (o que mais as referências tiverem).
  // miolo-editorial: o slide de dentro no mesmo sistema tipográfico, sem cartão: rotulo, titulo, texto, lista,
  //   e os mesmos fundo, micro, assunto, marca e elementos.
  // Coordenadas (x, y, w, h) em px do slide inteiro (1080 x 1350).
  const sv = (k, v) => (v === undefined || v === null || v === '' ? '' : `${k}:${typeof v === 'number' && !/(peso|altura|sombra|grao|meio-tom)$/.test(k) ? `${v}px` : v};`);
  const vars = (o = {}) => Object.entries(o).map(([k, v]) => sv(k, v)).join('');
  // Fonte, peso, itálico, caixa, espaço entre letras, altura da linha, cor, ajustes (font-variation-settings), tamanho.
  const tipografia = (o = {}) => estilo({
    fontFamily: o.fonte ? `'${o.fonte}'` : undefined, fontWeight: o.peso,
    fontStyle: o.italico === undefined ? undefined : o.italico ? 'italic' : 'normal',
    textTransform: { alta: 'uppercase', baixa: 'lowercase', normal: 'none' }[o.caixa],
    letterSpacing: o.espaco, lineHeight: o.altura, color: o.cor, fontVariationSettings: o.ajustes, fontSize: o.tam,
    opacity: o.op, textAlign: { centro: 'center', esquerda: 'left', direita: 'right' }[o.alinha] || o.alinha, whiteSpace: o.quebra ? 'normal' : undefined,
  });
  const transforma = (o) => [o.rot ? `rotate(${o.rot}deg)` : '', o.espelhar ? 'scaleX(-1)' : ''].join(' ').trim() || undefined;

  // Fundo: liso ou com luz suave (as variáveis --ed-fundo-*), uma foto inteira (foto, posicao, zoom, desfoque) e um
  // véu por cima para o texto se ler (veu: { cor, forca, de: 'baixo'|'cima'|'todo' }).
  function fundoEd(f = {}) {
    const cores = vars({ '--ed-fundo-luz': f.luz ?? f.cor, '--ed-fundo': f.cor, '--ed-fundo-borda': f.borda ?? f.cor, '--ed-luz-x': f.luzX, '--ed-luz-y': f.luzY });
    let html = `<div class="ed-fundo" style="${cores}"></div>`;
    if (f.foto) {
      html += `<img class="ed-foto" src="${caminho(f.foto)}" alt="" style="${estilo({ objectPosition: f.posicao, transform: f.zoom ? `scale(${f.zoom})` : undefined, transformOrigin: f.posicao, filter: f.desfoque ? `blur(${f.desfoque}px)` : undefined })}">`;
    }
    const v = f.veu;
    if (v) {
      const cor = v.cor || '#000', forca = v.forca ?? 0.4;
      const meia = `color-mix(in srgb, ${cor} ${Math.round(forca * 100)}%, transparent)`;
      const bg = v.de === 'todo' ? meia : `linear-gradient(${v.de === 'cima' ? '0deg' : '180deg'}, transparent ${v.inicio ?? 40}%, ${meia} 100%)`;
      html += `<div class="ed-veu" style="background:${bg}"></div>`;
    }
    return html;
  }
  // Micro textos de revista: onde = topo-esq, topo-centro, topo-dir, base-esq, base-centro, base-dir (ou x, y).
  // nome: true = o nome espaçado em caixa alta (as variáveis --ed-nome-*).
  const ONDE = {
    'topo-esq': 'left:var(--ed-margem-x);top:var(--ed-margem-y);text-align:left',
    'topo-centro': 'left:0;right:0;top:var(--ed-margem-y);text-align:center',
    'topo-dir': 'right:var(--ed-margem-x);top:var(--ed-margem-y);text-align:right',
    'base-esq': 'left:var(--ed-margem-x);bottom:var(--ed-margem-y);text-align:left',
    'base-centro': 'left:0;right:0;bottom:var(--ed-margem-y);text-align:center',
    'base-dir': 'right:var(--ed-margem-x);bottom:var(--ed-margem-y);text-align:right',
  };
  const microEd = (lista = []) => lista.map((m) => {
    const lugar = m.x !== undefined || m.y !== undefined ? estilo({ left: m.x, top: m.y }) : (ONDE[m.onde] || ONDE['topo-esq']);
    return `<div class="ed-micro${m.nome ? ' ed-nome' : ''}" style="${lugar};${tipografia(m)}">${m.texto}</div>`;
  }).join('');
  // A palavra grande (uma ou várias, numa lista). texto (pode ter <br>), tam, y, alinha ('centro', 'esquerda' com x,
  // 'direita' com x = distância da borda direita), largura (encaixa a palavra nessa largura: px, ou fração do slide se
  // for até 1). Muda só nesta palavra: fonte, peso, italico, caixa ('alta'|'baixa'|'normal'), espaco, ajustes, altura,
  // cor, cor2 e degrade (onde o degradê começa, em %; degrade: false = cor lisa), angulo, contorno ('3px #fff' = só o
  // contorno), sombra ('0 10px 30px rgba(0,0,0,.3)'), op, frente (true = na frente do assunto).
  function palavraEd(p, n) {
    const al = p.alinha || 'centro';
    const lugar = estilo({ top: p.y, textAlign: { centro: 'center', esquerda: 'left', direita: 'right' }[al], paddingLeft: al === 'esquerda' ? p.x : undefined, paddingRight: al === 'direita' ? p.x : undefined });
    const v = vars({
      '--ed-fonte-palavra': p.fonte ? `'${p.fonte}'` : undefined, '--ed-palavra-peso': p.peso,
      '--ed-palavra-estilo': p.italico === undefined ? undefined : p.italico ? 'italic' : 'normal',
      '--ed-palavra-caixa': { alta: 'uppercase', baixa: 'lowercase', normal: 'none' }[p.caixa], '--ed-palavra-espaco': p.espaco,
      '--ed-palavra-ajustes': p.ajustes, '--ed-palavra-altura': p.altura, '--ed-palavra-cor': p.cor,
      '--ed-palavra-cor-2': p.degrade === false ? (p.cor || 'var(--ed-palavra-cor)') : p.cor2,
      '--ed-palavra-degrade': typeof p.degrade === 'number' ? `${p.degrade}%` : undefined, '--ed-palavra-angulo': p.angulo !== undefined ? `${p.angulo}deg` : undefined,
      '--ed-contorno': p.contorno,
    });
    const efeito = estilo({ fontSize: p.tam, opacity: p.op, filter: p.sombra ? `drop-shadow(${p.sombra})` : undefined });
    // Cada linha num span (ed-l): o alinhamento mede onde a tinta das letras está de verdade (caixaTinta()).
    const linhas = String(p.texto).split(/<br\s*\/?>/i).map((l) => `<span class="ed-l">${l}</span>`).join('<br>');
    return `<div class="ed-palavra-linha" style="${lugar}"><span class="ed-palavra${p.contorno ? ' contorno' : ''}" data-n="${n}" ${p.largura ? `data-largura="${p.largura <= 1 ? p.largura * 1080 : p.largura}"` : ''} style="${v}${efeito}"><span class="ed-medida">${linhas}</span></span></div>`;
  }
  // Frase de apoio (acima ou abaixo da palavra): texto (com <b> no negrito e <em> no destaque), alinha ('centro',
  // 'esquerda', 'direita': à borda da palavra), distancia (px entre a frase e as letras da palavra; negativo
  // encosta), recuo (px para dentro da borda), palavra (o número da palavra, se houver mais de uma), e tipografia
  // (fonte, tam, peso, espaco = espaço entre as letras...). Com x e y, fica onde você mandar, sem alinhar.
  const apoioEd = (a, posicao, total) => {
    if (!a) return '';
    const al = a.alinha || 'centro';
    const ta = { centro: 'center', esquerda: 'left', direita: 'right' }[al];
    if (a.x !== undefined && a.y !== undefined) return `<div class="ed-apoio" style="${estilo({ left: a.x, top: a.y })};text-align:${ta};${tipografia(a)}">${a.texto}</div>`;
    const n = a.palavra ?? (posicao === 'acima' ? 0 : total - 1);
    return `<div class="ed-apoio" data-ancora=".ed-palavra[data-n='${n}'] .ed-medida" data-lado="${al}" data-posicao="${posicao}" data-espaco="${a.distancia ?? 24}" data-recuo="${a.recuo ?? 0}" style="text-align:${ta};${tipografia(a)}">${a.texto}</div>`;
  };
  // O assunto recortado (PNG sem fundo): arq, x, y, w, rot, espelhar; sombra suave projetada (sombra: false tira;
  // { x, y, blur, forca } muda); limpar: true passa o filtro de recorte (fecha furinhos no cabelo).
  // cobrir: true = o recorte da MESMA foto do fundo, no mesmo lugar (a foto inteira atrás e o recorte por cima: a
  // palavra passa entre os dois).
  function assuntoEd(a, fundo = {}) {
    if (!a) return '';
    const img = (cls, st) => `<img class="${cls}" src="${caminho(a.arq)}" alt="" style="${st}">`;
    if (a.cobrir) {
      const st = `left:0;top:0;width:1080px;height:1350px;object-fit:cover;${estilo({ objectPosition: fundo.posicao, transform: fundo.zoom ? `scale(${fundo.zoom})` : undefined, transformOrigin: fundo.posicao })}`;
      return img(`ed-assunto${a.limpar ? ' limpo' : ''}`, st);
    }
    const s = a.sombra === false ? null : { x: 16, y: 22, blur: 26, ...(a.sombra || {}) };
    const lugar = (dx = 0, dy = 0) => estilo({ left: a.x + dx, top: a.y + dy, width: a.w, transform: transforma(a) });
    const sombra = s ? img('ed-sombra', `${lugar(s.x, s.y)};filter:brightness(0) blur(${s.blur}px)${s.forca !== undefined ? `;opacity:${s.forca}` : ''}`) : '';
    return sombra + img(`ed-assunto${a.limpar ? ' limpo' : ''}`, lugar());
  }
  // O quadrado (ou retângulo) que marca um detalhe: x, y, w, h, rotulo, rotuloLado ('cima-esq', 'cima-dir',
  // 'baixo-esq', 'baixo-dir'), traco ('8 6' = tracejado; 'liso'; '1 6' = pontilhado), cor, espessura, raio.
  const marcaEd = (m) => {
    if (!m) return '';
    const e = m.espessura ?? 2, tr = m.traco === 'liso' ? 'none' : (m.traco || 'var(--ed-marca-traco)');
    return `<div class="ed-marca" style="${estilo({ left: m.x, top: m.y, width: m.w, height: m.h, transform: transforma(m) })}${m.cor ? `;--ed-marca-cor:${m.cor}` : ''}">
      <svg width="${m.w}" height="${m.h}"><rect x="${e / 2}" y="${e / 2}" width="${m.w - e}" height="${m.h - e}" rx="${m.raio || 0}" stroke-width="${e}" style="stroke-dasharray:${tr}"/></svg>
      ${m.rotulo ? `<span class="ed-rotulo ${m.rotuloLado || 'cima-esq'}">${m.rotulo}</span>` : ''}</div>`;
  };
  // Elementos soltos, só se as referências tiverem algo parecido. tipo:
  //   texto     { texto, x, y, w, + tipografia }            (assinatura, script por cima, número grande, @)
  //   etiqueta  { texto, x, y, fundo, raio, respiro, borda } (selo de preço, tag, adesivo)
  //   linha     { x, y, w, espessura, cor, traco }           (fio, sublinhado reto)
  //   forma     { forma, x, y, tam, cor, contorno }          (estrela, brilho, coracao, circulo, seta, rabisco, sublinhado)
  //   imagem    { arq, x, y, w, h, raio }                    (monograma, logo, adesivo em PNG)
  //   moldura   { x, y, w, h, espessura, cor, raio }         (o fio em volta da arte)
  //   marca     (igual à marca acima)
  // Todos aceitam rot, op e camada ('frente', o padrão, ou 'atras' = atrás da palavra e do assunto).
  const FORMAS_ED = {
    estrela: '<path d="M50 6l12.4 27.3 29.6 3.4-22 20.3 6.2 29.4L50 71.2 23.8 86.4 30 57 8 36.7l29.6-3.4z"/>',
    brilho: '<path d="M50 4C53 34 66 47 96 50 66 53 53 66 50 96 47 66 34 53 4 50 34 47 47 34 50 4z"/>',
    coracao: '<path d="M50 90S6 63 6 33a22 22 0 0 1 44-10 22 22 0 0 1 44 10c0 30-44 57-44 57z"/>',
    circulo: '<circle cx="50" cy="50" r="44"/>',
    seta: '<path d="M10 50h70M60 26l24 24-24 24" fill="none" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>',
    rabisco: '<path d="M6 60c10-20 20-20 30 0s20 20 30 0 20-20 30 0" fill="none" stroke-width="7" stroke-linecap="round"/>',
    sublinhado: '<path d="M4 62c30-10 62-12 92-6" fill="none" stroke-width="7" stroke-linecap="round"/>',
  };
  function elementoEd(e) {
    const base = { left: e.x, top: e.y, width: e.w, height: e.h, transform: transforma(e), opacity: e.op };
    switch (e.tipo) {
      case 'texto': return `<div class="ed-el ed-texto-solto" style="${estilo(base)};${tipografia({ ...e, op: undefined })}">${e.texto}</div>`;
      case 'etiqueta': return `<div class="ed-el ed-etiqueta" style="${estilo({ ...base, background: e.fundo, borderRadius: e.raio, padding: e.respiro, border: e.borda })};${tipografia({ ...e, op: undefined })}">${e.texto}</div>`;
      case 'linha': return `<div class="ed-el" style="${estilo({ ...base, height: 0, borderTop: `${e.espessura || 2}px ${e.traco || 'solid'} ${e.cor || 'currentColor'}` })}"></div>`;
      case 'forma': {
        const linha = ['seta', 'rabisco', 'sublinhado'].includes(e.forma);
        const pinta = linha || e.contorno ? `fill="none" stroke="${e.cor || 'currentColor'}" stroke-width="${e.contorno || 7}"` : `fill="${e.cor || 'currentColor'}"`;
        return `<div class="ed-el ed-forma" style="${estilo({ ...base, width: e.tam || e.w || 120, height: e.tam || e.h || 120 })}"><svg viewBox="0 0 100 100" ${pinta}>${FORMAS_ED[e.forma] || FORMAS_ED.circulo}</svg></div>`;
      }
      case 'imagem': return `<img class="ed-el ed-imagem" src="${caminho(e.arq)}" alt="" style="${estilo({ ...base, borderRadius: e.raio, objectFit: e.h ? 'cover' : undefined })}">`;
      case 'moldura': return `<div class="ed-el ed-moldura" style="${estilo({ ...base, border: `${e.espessura || 2}px ${e.traco || 'solid'} ${e.cor || 'currentColor'}`, borderRadius: e.raio })}"></div>`;
      case 'marca': return marcaEd(e);
      default: throw new Error(`elemento "${e.tipo}" não existe (use texto, etiqueta, linha, forma, imagem, moldura ou marca)`);
    }
  }
  const elementosEd = (lista = [], camada = 'frente') => lista.filter((e) => (e.camada || 'frente') === camada).map(elementoEd).join('');
  const lista = (x) => (x ? (Array.isArray(x) ? x : [x]) : []);

  function montarEd(s, partes) {
    return `<div class="slide ed etapa-${ETAPA}${SO ? ` so so-${SO}` : ''}">
      <div class="camada c0">${partes.c0 || ''}</div>
      <div class="camada c1">${partes.c1 || ''}</div>
      <div class="camada c-titulo">${partes.atras || ''}</div>
      <div class="camada c2">${partes.c2 || ''}</div>
      <div class="camada c3">${partes.c3 || ''}</div>
      <div class="camada c4">${partes.c4 || ''}</div>
      <div class="ed-meio-tom"></div><div class="ed-grao"></div>
    </div>`;
  }
  const TIPOS_ED = {
    'capa-editorial'(s) {
      const pal = lista(s.palavra);
      // Cada palavra guarda o número dela na lista (data-n), para as frases de apoio se alinharem a ela.
      const atras = pal.map((p, n) => (p.frente ? '' : palavraEd(p, n))).join('');
      const frente = pal.map((p, n) => (p.frente ? palavraEd(p, n) : '')).join('');
      return montarEd(s, {
        c0: fundoEd(s.fundo),
        c1: elementosEd(s.elementos, 'atras'),
        atras,
        c2: assuntoEd(s.assunto, s.fundo),
        c3: `${frente}${lista(s.marca).map(marcaEd).join('')}${elementosEd(s.elementos)}${apoioEd(s.acima, 'acima', pal.length)}${apoioEd(s.abaixo, 'abaixo', pal.length)}`,
        c4: microEd(s.micro),
      });
    },
    'miolo-editorial'(s) {
      const al = s.alinha || 'esquerda';
      const itens = s.lista ? (s.lista.itens || s.lista) : null;
      const listaHtml = itens ? `<ol class="ed-lista${s.lista.numerada === false ? ' sem-numero' : ''}">${itens.map((it, k) => `<li><span class="ed-num">${it.marcador ?? String(k + 1).padStart(2, '0')}</span><div><b>${it.t}</b>${it.sub ? `<p>${it.sub}</p>` : ''}</div></li>`).join('')}</ol>` : '';
      const coluna = `<div class="ed-coluna ${al}" style="${estilo({ top: s.y, left: s.x, width: s.largura })}">
          ${s.rotulo ? `<div class="ed-rotulo-miolo">${s.rotulo}</div>` : ''}
          ${s.titulo ? `<h2 class="ed-titulo" style="${estilo({ fontSize: s.tituloTam })}">${s.titulo}</h2>` : ''}
          ${s.texto ? `<p class="ed-texto" style="${estilo({ fontSize: s.textoTam })}">${s.texto}</p>` : ''}
          ${listaHtml}
        </div>`;
      return montarEd(s, {
        c0: fundoEd(s.fundo),
        c1: elementosEd(s.elementos, 'atras'),
        c2: assuntoEd(s.assunto, s.fundo),
        c3: `${coluna}${lista(s.marca).map(marcaEd).join('')}${elementosEd(s.elementos)}`,
        c4: microEd(s.micro),
      });
    },
  };

  // A caixa da TINTA da palavra grande: onde as letras estão de verdade (do topo do F à base do o), não a caixa da
  // fonte, que sobra muito em cima e embaixo nas letras grandes. Mede cada linha com a mesma fonte num canvas.
  function caixaTinta(medida) {
    const cs = getComputedStyle(medida.parentElement);
    const g = document.createElement('canvas').getContext('2d');
    g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    if ('letterSpacing' in g) g.letterSpacing = cs.letterSpacing;
    const caixa = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
    medida.querySelectorAll('.ed-l').forEach((l) => {
      const r = l.getClientRects()[0];
      if (!r) return;
      let txt = l.textContent;
      if (cs.textTransform === 'uppercase') txt = txt.toUpperCase(); else if (cs.textTransform === 'lowercase') txt = txt.toLowerCase();
      const m = g.measureText(txt);
      const base = r.top + m.fontBoundingBoxAscent;
      caixa.left = Math.min(caixa.left, r.left - m.actualBoundingBoxLeft);
      caixa.right = Math.max(caixa.right, r.left + m.actualBoundingBoxRight);
      caixa.top = Math.min(caixa.top, base - m.actualBoundingBoxAscent);
      caixa.bottom = Math.max(caixa.bottom, base + m.actualBoundingBoxDescent);
    });
    if (!Number.isFinite(caixa.left)) return medida.getBoundingClientRect();
    return { ...caixa, width: caixa.right - caixa.left, height: caixa.bottom - caixa.top };
  }

  // ---------------------------------------------------------------- alinhamento depois das fontes
  // Texto de apoio nunca fica solto: alinha à borda da palavra grande (data-ancora). O selo põe a ponta do cursor no
  // elemento que aponta (data-aponta).
  function alinhar() {
    const caixa = (el) => el.getBoundingClientRect();
    // Palavra com largura pedida: o tamanho da letra se ajusta até a palavra ocupar essa largura.
    document.querySelectorAll('.ed-palavra[data-largura]').forEach((el) => {
      const medida = el.querySelector('.ed-medida'), alvo = Number(el.dataset.largura);
      const tam = parseFloat(getComputedStyle(el).fontSize);
      for (let i = 0; i < 3; i++) { const w = caixaTinta(medida).width; if (w) el.style.fontSize = `${(parseFloat(el.style.fontSize) || tam) * (alvo / w)}px`; }
    });
    document.querySelectorAll('[data-ancora]').forEach((el) => {
      const alvo = document.querySelector(el.dataset.ancora);
      if (!alvo || !el.offsetParent) return; // camada escondida (?so=): nada a alinhar
      const a = alvo.classList.contains('ed-medida') ? caixaTinta(alvo) : caixa(alvo);
      const pai = caixa(el.offsetParent), esp = Number(el.dataset.espaco || 0), rec = Number(el.dataset.recuo || 0);
      if (el.dataset.lado === 'direita') el.style.right = `${pai.right - a.right + rec}px`;
      else if (el.dataset.lado === 'centro') el.style.left = `${a.left + a.width / 2 - pai.left - caixa(el).width / 2}px`;
      else el.style.left = `${a.left - pai.left + rec}px`;
      if (el.dataset.posicao === 'acima') el.style.bottom = `${pai.bottom - a.top + esp}px`;
      else el.style.top = `${a.bottom - pai.top + esp}px`;
    });
    document.querySelectorAll('[data-aponta]:not([data-aponta=""])').forEach((el) => {
      const alvo = document.querySelector(el.dataset.aponta);
      if (!alvo || !el.offsetParent) return;
      const [fx, fy] = el.dataset.ponto.split(',').map(Number);
      const a = caixa(alvo), pai = caixa(el.offsetParent), ponta = el.querySelector('svg').getBoundingClientRect().width * (6 / 46);
      el.style.left = `${a.left + a.width * fx - pai.left - ponta}px`;
      el.style.top = `${a.top + a.height * fy - pai.top - ponta * 0.7}px`;
      // Se o nome do selo sairia da janela, o selo vira para o outro lado (o nome fica à esquerda do cursor).
      const janela = document.querySelector('.janela').getBoundingClientRect();
      if (el.getBoundingClientRect().right > janela.right - 24) {
        el.classList.add('virado');
        el.style.left = `${a.left + a.width * fx - pai.left - (el.getBoundingClientRect().width - ponta)}px`;
      }
    });
    // Os ajustes que voltaram do Editor do carrossel (blocos-editor.js; ajustes: no fim do conteúdo). Sem eles, nada muda.
    if (window.BLOCOS_EDITOR) { try { window.BLOCOS_EDITOR.aplicar(); } catch (e) { console.warn(`Os ajustes do editor não entraram: ${e.message}`); } }
    // As medidas e os mapas de conferência (mapas.js): só com &mapa= ou &medir=1 no endereço. Sem isso, nada muda.
    if (window.MAPAS && window.MAPAS.ativo) {
      Promise.resolve().then(() => window.MAPAS.depois()).catch((e) => console.warn(`Os mapas não saíram: ${e.message}`)).then(() => { window.PRONTO = true; });
      return;
    }
    window.PRONTO = true;
  }

  // ---------------------------------------------------------------- desenha
  function desenhar(C, num, temaPedido) {
    if (!C || !Array.isArray(C.slides)) throw new Error('o arquivo precisa definir window.CARROSSEL com slides: [...]');
    MARCA = { perfil: '@seuperfil', nome: 'Sua marca', ...(C.marca || {}) };
    VISUAL = { janela: true, controles: true, topo: true, reguas: false, trilho: true, ...(C.visual || {}) };
    // O estilo que o conteúdo muda só para ele (estilo: no conteúdo e no slide): vale por cima do estilo.css.
    ESTILO = { ...(C.estilo || {}) };
    JANELA = VISUAL.janela ? (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--janela-margem')) || 0) : 0;
    const s = C.slides[num - 1];
    if (!s) { erro(`O slide ${num} não existe (o conteúdo tem ${C.slides.length}).`); return; }
    const editorial = !!TIPOS_ED[s.tipo];
    if (!TIPOS[s.tipo] && !editorial) throw new Error(`slide ${num}: tipo "${s.tipo}" não existe (use capa-editorial, miolo-editorial, capa, miolo ou chamada)`);
    const tema = TEMAS.includes(temaPedido) ? temaPedido : (TEMAS.includes(s.tema) ? s.tema : 'escuro');
    Object.assign(ESTILO, s.estilo || {});
    if (Object.keys(ESTILO).length) {
      const st = document.createElement('style');
      st.textContent = `:root{${vars(ESTILO)}}`;
      document.head.appendChild(st);
    }
    const pintar = () => {
      try {
        document.getElementById('raiz').innerHTML = editorial ? TIPOS_ED[s.tipo](s) : TIPOS[s.tipo](s, tema, { i: num, total: C.slides.length });
        // A tela larga e os elementos de profundidade (larga.js): entram no slide já montado, cada um na sua camada.
        if (window.LARGA) window.LARGA.aplicar({ C, n: num, etapa: ETAPA, janela: JANELA });
      } catch (e) { erro(`Erro no conteúdo ${nome}, slide ${num}: ${e.message}`); return; }
      document.title = `${C.nome || nome} · ${num}/${C.slides.length}${editorial ? '' : ` · ${tema}`}`;
      window.SLIDES = C.slides.length;
      window.CAPAS = C.capas || [];
      if (SO) { document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent'; }
      esperarFontes().then(alinhar);
    };
    // Fontes próprias do conteúdo (fontes: 'family=...'): carrega antes de desenhar.
    if (C.fontes) {
      const l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = `https://fonts.googleapis.com/css2?${C.fontes.replace(/^\?/, '')}${/display=/.test(C.fontes) ? '' : '&display=block'}`;
      l.onload = pintar;
      l.onerror = () => { console.warn('As fontes do conteúdo (fontes:) não carregaram. Confira a internet e o texto do fontes:.'); pintar(); };
      document.head.appendChild(l);
    } else pintar();
  }

  // Espera TODAS as fontes usadas no slide carregarem (o PNG nunca sai com a fonte errada) e avisa se alguma não
  // existe (nome errado ou faltando no <link> do modelo.html ou no fontes: do conteúdo).
  async function esperarFontes() {
    void document.body.offsetHeight;
    const pedidos = new Set(), familias = new Set();
    document.querySelectorAll('#raiz *').forEach((el) => {
      if (!el.textContent.trim()) return;
      const cs = getComputedStyle(el);
      pedidos.add(`${cs.fontStyle} ${cs.fontWeight} 40px ${cs.fontFamily}`);
      const primeira = cs.fontFamily.split(',')[0].trim().replace(/^["']|["']$/g, '');
      if (primeira && !/^(serif|sans-serif|monospace|cursive|system-ui)$/.test(primeira)) familias.add(`${cs.fontStyle}|${cs.fontWeight}|${primeira}`);
    });
    await Promise.all([...pedidos].map((f) => document.fonts.load(f).catch(() => null)));
    await document.fonts.ready;
    for (const f of familias) {
      const [est, peso, fam] = f.split('|');
      const naFaixa = (w) => { const [a, b = a] = String(w).split(' ').map(Number); return Number(peso) >= a && Number(peso) <= b; };
      const daFamilia = [...document.fonts].filter((ff) => ff.family.replace(/["']/g, '') === fam && ff.status === 'loaded');
      const onde = 'Confira o nome, o peso e o itálico no @import do estilo.css (estilo da pessoa), no <link> do modelo.html (estilo clássico) ou no fontes: do conteúdo.';
      if (!daFamilia.length) console.warn(`A fonte "${fam}" não carregou: o PNG sairia com outra letra. ${onde}`);
      else if (!daFamilia.some((ff) => ff.style === est)) console.warn(`A fonte "${fam}" está sem o ${est === 'italic' ? 'itálico' : 'normal (sem itálico)'}: o navegador inventa uma versão falsa. ${onde}`);
      else if (!daFamilia.some((ff) => ff.style === est && naFaixa(ff.weight))) console.warn(`A fonte "${fam}" está sem o peso ${peso}${est === 'italic' ? ' itálico' : ''}: o navegador usa o peso mais perto. ${onde}`);
    }
  }
})();
