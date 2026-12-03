// blocos-editor.js: o que o EDITOR DO CARROSSEL pode mexer neste modelo (and what the CAROUSEL EDITOR can move).
//
// O editor é uma página em que você arrasta os textos e os elementos do carrossel, aumenta, gira, inverte, alinha e
// escreve uma nota em cada um. No fim, ele devolve os ajustes e o Claude aplica. Quem gera o editor e aplica os ajustes
// é ferramentas/editor-carrossel.mjs. Este arquivo tem duas funções, e o modelo.html carrega ele:
//   window.BLOCOS_EDITOR.listar()   os blocos do card aberto (o gerador fotografa cada um sozinho)
//   window.BLOCOS_EDITOR.aplicar()  põe no lugar os ajustes que voltaram do editor (o modelo.js chama no fim do alinhar)
//
// OS AJUSTES ficam no fim do conteúdo, num trecho que o editor-carrossel.mjs escreve e que se apaga para desfazer:
//   window.CARROSSEL.ajustes = { '<id do bloco>': { dx, dy, escala, rot, espelho, cx, cy } }
// O bloco anda dx, dy (px), gira rot graus e aumenta `escala` vezes em volta do ponto (cx, cy), e com `espelho` fica
// invertido na horizontal. cx e cy são da TELA LARGA (o card k começa em x = (k - 1) * 1080), para valer igual nos
// textos de um card e nos elementos que atravessam de um card para o outro. Vira um transform depois do layout: não
// mexe no resto do slide. Sem `ajustes`, nada muda. (No kit em inglês: `adjustments`, com `scale` e `mirror`.)
//
// Os ids: '<card>:<bloco>' nos textos e elementos de um card ('2:titulo', '1:palavra-1', '3:elemento-1', '1:acima',
// '4:micro-2', '2:anotacao-1', '1:assunto'...) e 't:<n>-<nome>' ou 'p:<n>-<nome>' nos itens da travessia e do
// panorama (n = a posição do item na lista do conteúdo, a partir de 1). Mudou a ordem da lista ou o número de blocos
// de um card depois de ajustar? O ajuste pode cair no bloco errado: gere o editor de novo e confira.
(function () {
  const CARD = 1080;
  const EN = /^en/i.test(document.documentElement.lang || '');
  const numero = () => Math.max(1, parseInt(new URLSearchParams(location.search).get('s') || '1', 10));
  const listaDe = (v) => (Array.isArray(v) ? v : v ? [v] : []);
  const base = (arq) => String(arq || '').split('/').pop().replace(/\.\w+$/, '');
  const limpo = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24);
  const ehLuz = (t) => !!t.halo || t.luz === true;
  const NOMES = EN
    ? { palavra: 'big word', acima: 'line above', abaixo: 'line below', apoio: 'support line', assunto: 'subject', marca: 'dashed mark', elemento: 'element', micro: 'micro text', rotulo: 'eyebrow', titulo: 'title', texto: 'text', lista: 'list', prova: 'proof', anotacao: 'handwritten note', imagem: 'background image', selo: 'badge', notificacao: 'notification', bloco: 'block', voando: 'flying element', pos: 'line below', pre: 'line above', card: 'Card', fundo: 'background', item: 'Element', aviso: 'out-of-focus card', forma: 'shape' }
    : { palavra: 'palavra grande', acima: 'frase de cima', abaixo: 'frase de baixo', apoio: 'frase de apoio', assunto: 'assunto', marca: 'marca tracejada', elemento: 'elemento', micro: 'micro texto', rotulo: 'rótulo', titulo: 'título', texto: 'texto', lista: 'lista', prova: 'prova', anotacao: 'anotação à mão', imagem: 'imagem de fundo', selo: 'selo', notificacao: 'notificação', bloco: 'bloco', voando: 'elemento voando', pos: 'frase de baixo', pre: 'frase de cima', card: 'Card', fundo: 'fundo', item: 'Elemento', aviso: 'aviso fora de foco', forma: 'forma' };
  const TIPO_EL = EN
    ? { 'ed-texto-solto': 'loose text', 'ed-etiqueta': 'tag', 'ed-forma': 'shape', 'ed-imagem': 'image', 'ed-moldura': 'frame' }
    : { 'ed-texto-solto': 'texto solto', 'ed-etiqueta': 'etiqueta', 'ed-forma': 'forma', 'ed-imagem': 'imagem', 'ed-moldura': 'moldura' };

  // Os textos e os elementos do card aberto, de baixo para cima (a ordem das camadas do modelo).
  function textos(n) {
    const sl = document.querySelector('#raiz .slide');
    if (!sl) return [];
    const achados = [];
    const conta = {};
    const um = (el, chave, nome, extra) => {
      if (!el || !el.getBoundingClientRect().width) return;
      achados.push({ el, chave, nome, extra });
    };
    const varios = (sel, raizSel, chave, nomeDe) => {
      const todos = [...(raizSel || sl).querySelectorAll(sel)].filter((el) => el.getBoundingClientRect().width);
      todos.forEach((el, k) => {
        conta[chave] = (conta[chave] || 0) + 1;
        um(el, `${chave}-${conta[chave]}`, nomeDe(el, k, todos.length));
      });
    };
    const comNumero = (nome) => (el, k, total) => (total > 1 ? `${nome} ${k + 1}` : nome);
    if (sl.classList.contains('ed')) {
      // O estilo da pessoa (capa-editorial e miolo-editorial).
      varios('.c1 > .ed-el, .c1 > .ed-marca', null, 'elemento', (el, k, t) => `${TIPO_EL[[...el.classList].find((c) => TIPO_EL[c])] || NOMES.elemento}${t > 1 ? ` ${k + 1}` : ''}`);
      varios('.ed-palavra', null, 'palavra', comNumero(NOMES.palavra));
      const assunto = [...sl.querySelectorAll('.c2 > .ed-assunto')].find((el) => el.style.objectFit !== 'cover'); // cobrir: true acompanha a foto do fundo, não se mexe sozinho
      if (assunto) um(assunto, 'assunto', NOMES.assunto, [...sl.querySelectorAll('.c2 > .ed-sombra')]);
      varios('.anotacao', null, 'anotacao', comNumero(NOMES.anotacao));
      sl.querySelectorAll('.ed-apoio').forEach((el, k) => {
        const p = el.dataset.posicao;
        um(el, p === 'acima' ? 'acima' : p === 'abaixo' ? 'abaixo' : `apoio-${k + 1}`, p === 'acima' ? NOMES.acima : p === 'abaixo' ? NOMES.abaixo : NOMES.apoio);
      });
      um(sl.querySelector('.ed-rotulo-miolo'), 'rotulo', NOMES.rotulo);
      um(sl.querySelector('.ed-coluna > .ed-titulo'), 'titulo', NOMES.titulo);
      um(sl.querySelector('.ed-coluna > .ed-texto'), 'texto', NOMES.texto);
      um(sl.querySelector('.ed-coluna > .ed-lista'), 'lista', NOMES.lista);
      varios('.c3 > .ed-marca', null, 'marca', comNumero(NOMES.marca));
      varios('.c3 > .ed-el', null, 'elemento', (el, k, t) => `${TIPO_EL[[...el.classList].find((c) => TIPO_EL[c])] || NOMES.elemento}${t > 1 ? ` ${k + 1}` : ''}`);
      varios('.c4 > .ed-micro', null, 'micro', comNumero(NOMES.micro));
    } else {
      // O estilo clássico (capa, miolo, chamada). A janela, o cabeçalho, as réguas e o trilho ficam no fundo.
      um(sl.querySelector('.c1 > .img-fundo'), 'imagem', NOMES.imagem);
      um(sl.querySelector('.titulo-capa') || sl.querySelector('.palavra-chamada'), 'palavra-1', NOMES.palavra);
      um(sl.querySelector('.pre-titulo') || sl.querySelector('.pre-chamada'), 'acima', NOMES.acima);
      um(sl.querySelector('.pos-titulo'), 'abaixo', NOMES.abaixo);
      const assunto = sl.querySelector('.c2 > .assunto');
      if (assunto) um(assunto, 'assunto', NOMES.assunto, [...sl.querySelectorAll('.c2 > .sombra-projetada')]);
      varios('.anotacao', null, 'anotacao', comNumero(NOMES.anotacao));
      varios('.c3 > .voando', null, 'voando', comNumero(NOMES.voando));
      varios('.c3 > .notificacao', null, 'notificacao', comNumero(NOMES.notificacao));
      varios('.c3 > .bloco', null, 'bloco', comNumero(NOMES.bloco));
      um(sl.querySelector('.miolo > .rotulo-miolo'), 'rotulo', NOMES.rotulo);
      um(sl.querySelector('.miolo > .t-miolo'), 'titulo', NOMES.titulo);
      um(sl.querySelector('.miolo > .texto-miolo'), 'texto', NOMES.texto);
      um(sl.querySelector('.miolo > .prova'), 'prova', NOMES.prova);
      um(sl.querySelector('.c4 > .selo'), 'selo', NOMES.selo);
    }
    return achados.map((a) => ({ id: `${n}:${a.chave}`, nome: `${NOMES.card} ${n} · ${a.nome}`, tipo: 'texto', grupo: null, el: a.el, extra: a.extra || [] }));
  }

  // Os itens da tela larga (panorama e travessia), ligados ao conteúdo pela ordem em que o larga.js desenha. As luzes e
  // o fundo que ocupa a tela inteira ficam de fora (eles não se arrastam: ficam no fundo do editor).
  function itens() {
    const C = window.CARROSSEL || {};
    const s = (C.slides || [])[numero() - 1] || {};
    const sl = document.querySelector('#raiz .slide');
    if (!sl) return [];
    const nomeDe = (t) => t.id || (t.vidro ? NOMES.aviso : t.svg ? NOMES.forma : base(t.arq)) || NOMES.item;
    const idDe = (pre, t, k) => `${pre}:${k + 1}-${limpo(t.id || (t.vidro ? 'aviso' : t.svg ? 'forma' : base(t.arq))) || 'item'}`;
    const saida = [];
    const total = (C.slides || []).length || 1;
    const largo = (t) => (t.w || CARD * total) >= 2 * CARD || !!t.fundo;
    if (!s.semPanorama) {
      const els = [...sl.querySelectorAll('.c0 > .panorama')];
      let e = 0;
      listaDe(C.panorama).forEach((t, k) => {
        if (ehLuz(t)) return;
        const el = els[e++];
        if (!el || largo(t)) return;
        saida.push({ id: idDe('p', t, k), nome: `${NOMES.fundo} · ${nomeDe(t)}`, tipo: 'item', grupo: 'panorama', el, item: t });
      });
    }
    if (!s.semTravessia) {
      const fora = [...sl.querySelectorAll('.c-trav:not(.acima) > *')];
      const acima = [...sl.querySelectorAll('.c-trav.acima > *')];
      let a = 0, f = 0;
      listaDe(C.travessia).forEach((t, k) => {
        if (ehLuz(t)) return;
        const el = t.acima ? acima[a++] : fora[f++];
        if (!el || largo(t)) return;
        saida.push({ id: idDe('t', t, k), nome: `${NOMES.item} · ${nomeDe(t)}`, tipo: 'item', grupo: 'travessia', el, item: t });
      });
    }
    return saida;
  }

  // A ordem das camadas do modelo (modelo.css), de baixo para cima, para o editor empilhar igual.
  const ORDEM = ['c0', 'c1', 'c-titulo', 'c2', 'anotacao', 'c3', 'c-trav', 'c4', 'acima'];
  const camadaDe = (el) => {
    if (el.classList.contains('anotacao')) return ORDEM.indexOf('anotacao');
    const c = el.closest('.camada');
    if (!c) return 99;
    if (c.classList.contains('acima')) return ORDEM.indexOf('acima');
    const k = ORDEM.findIndex((nome) => c.classList.contains(nome));
    return k < 0 ? 99 : k;
  };

  function listar() {
    const n = numero();
    return [...itens(), ...textos(n)]
      .map((b, k) => ({ b, k, c: camadaDe(b.el) }))
      .sort((x, y) => x.c - y.c || x.k - y.k)
      .map(({ b, c }) => ({ ...b, camada: c }));
  }

  // O transform que leva o elemento aonde o editor mostrou. O editor gira e aumenta em volta de um ponto P da página; o
  // elemento mede no quadro dele (o do pai, que pode estar em escala). Mede com o transform desligado, monta
  // A = T(p + u) R S T(-p) nesse quadro e põe A antes do transform que o elemento já tinha, sem mexer na origem dele.
  function aplicarUm(el, a, slide, cx, cy) {
    const cs = getComputedStyle(el);
    const E = cs.transform && cs.transform !== 'none' ? cs.transform : '';
    const [ox, oy] = cs.transformOrigin.split(' ').map(parseFloat);
    const antes = el.style.transform;
    el.style.transform = 'none';
    const b = el.getBoundingClientRect();
    const k = el.offsetWidth ? b.width / el.offsetWidth : 1;
    el.style.transform = antes;
    const sr = slide.getBoundingClientRect();
    const px = (sr.left + cx - b.left) / k, py = (sr.top + cy - b.top) / k;
    const ux = (a.dx || 0) / k, uy = (a.dy || 0) / k;
    const s = a.escala ?? a.scale ?? 1;
    const vira = !!(a.espelho ?? a.mirror ?? a.espelhar);
    el.style.transform = `translate(${-ox}px,${-oy}px) translate(${px + ux}px,${py + uy}px) rotate(${a.rot || 0}deg) scale(${vira ? -s : s},${s}) translate(${-px}px,${-py}px) translate(${ox}px,${oy}px) ${E}`.trim();
  }

  function aplicar() {
    const C = window.CARROSSEL || {};
    const aj = C.ajustes || C.adjustments;
    if (!aj) return 0;
    const slide = document.querySelector('#raiz .slide');
    if (!slide) return 0;
    const dx = (numero() - 1) * CARD;
    let feitos = 0;
    [...itens(), ...textos(numero())].forEach((b) => {
      const a = aj[b.id];
      if (!a || a.cx === undefined || a.cy === undefined) return;
      [b.el, ...(b.extra || [])].forEach((el) => {
        if (el.dataset.editorAplicado) return; // uma vez só por desenho
        el.dataset.editorAplicado = '1';
        aplicarUm(el, a, slide, a.cx - dx, a.cy);
      });
      feitos += 1;
    });
    return feitos;
  }

  window.BLOCOS_EDITOR = { listar, aplicar, versao: 1 };
})();
