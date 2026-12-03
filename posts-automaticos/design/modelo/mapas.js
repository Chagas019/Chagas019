// mapas.js: as MEDIDAS e os MAPAS do modelo. É o "olho" que mede a peça: onde está cada texto e cada elemento, a que
// distância da borda, em que plano, com quanto desfoque. Vale para qualquer estilo: as regras são de técnica, e a
// margem que elas cobram é a do estilo da pessoa (as variáveis --ed-margem-x e --ed-margem-y do estilo.css).
//
// Só trabalha quando o endereço pede. Sem &mapa= e sem &medir=1, este arquivo não mede, não desenha e não muda nada.
//   modelo.html?c=<conteudo>&s=<slide>&mapa=<nome>     desenha um mapa por cima da peça
//   modelo.html?c=<conteudo>&s=<slide>&medir=1         só mede (window.MEDIDAS), sem desenhar: é o que a conferência usa
//
// OS MAPAS (o exportador salva todos com: node ferramentas/exportar.mjs <conteudo> --mapas)
//   margens        a margem do estilo (a linha tracejada azul), a tinta de cada texto e a distância até a borda, com os
//                  números: verde está dentro da margem, vermelho está fora ou colado
//   construcao     o esqueleto: a caixa de cada texto e de cada elemento na cor do plano dele, na ordem em que são
//                  pintados, os terços, o centro, as bordas alinhadas e o que atravessa cada divisa
//   profundidade   cada elemento num cinza pela distância (z): mais claro é mais perto da lente; com o número
//   desfoque       cada elemento num cinza pelo desfoque: branco é nítido, escuro é muito desfocado
//   luz            as bolas e os pontos de luz, a vinheta, para onde cai cada sombra e o que tem luz de contorno
//   texto          só os textos, em fundo transparente       (os dois últimos são as máscaras que a conferência cruza
//   elementos      só os elementos, em fundo transparente     com a peça pronta)
//
// AS MEDIDAS (window.MEDIDAS, ou window.MEDIR() no console do navegador)
//   quadro     onde a arte mora: o slide inteiro ou, no estilo clássico, a janela
//   margem     a margem cobrada: { x, y, origem } (origem: 'estilo', 'conferencia' ou 'padrao')
//   textos     cada texto: papel (palavra, titulo, apoio, texto, legenda, rotulo, anotacao), tamanho da letra, a caixa
//              da TINTA (onde a letra pinta de verdade), as linhas, as margens até o quadro e quem é pintado por cima
//   titulo     as linhas do título (a palavra grande ou o título do slide de dentro), o bloco e o espaço entre elas
//   elementos  cada imagem ou forma: camada, z, desfoque, sombra, tamanho na tela, tamanho do arquivo, se atravessa a
//              divisa, se é da mesma espécie de outro
//   luzes, vinheta, cantos
//   regras     o que as medidas já acusam sem olhar pixel (margem, bloco do título, letra pequena, foco, tamanho)
// A tinta das letras grandes é conferida na imagem pelo exportador e pela conferência (window.MAPAS.ajustar): ver
// "a medida conferida na imagem", mais abaixo.
//
// O QUE O CONTEÚDO PODE DIZER (opcional, ao lado de slides: [...] ou dentro de um slide):
//   conferencia: {
//     margemMin: 80,            a margem cobrada, em px (ou { x, y }). Sem isto, vem do estilo.css.
//     palavraSangra: true,      a palavra grande pode sair pela borda (estilo de palavra cortada)
//     tituloEmBloco: true,      as linhas do título têm de ter a mesma largura (só quando o estilo pede bloco)
//     textoMin: 26,             a menor letra de um texto para ler, em px
//     elementosMax: 3,          quantos elementos nítidos cabem num card antes do aviso
//     fatiaMin: 0.06,           a menor parte de um elemento que pode aparecer num card (6%)
//     cobreTitulo: [0.3, 0.5],  quanto da palavra grande um elemento pode cobrir: [aviso, erro]
//     cobreTexto: [0.05, 0.15], quanto de um texto um elemento pode cobrir: [aviso, erro]
//     emenda: false,            não confere a emenda (cards com fundos diferentes de propósito)
//     ignorar: ['id-da-regra'], regras que este post não cobra (escreva o motivo num comentário)
//   }
// O estilo inteiro pode dizer o mesmo no estilo.css: --conf-margem-min, --conf-texto-min, --conf-titulo-bloco (1) e
// --conf-elementos-max.
(function () {
  const q = new URLSearchParams(location.search);
  const NOMES = ['margens', 'construcao', 'profundidade', 'desfoque', 'luz', 'texto', 'elementos'];
  const MAPA = NOMES.includes(q.get('mapa')) ? q.get('mapa') : null;
  const ATIVO = !!MAPA || q.get('medir') === '1';
  const W = 1080, H = 1350, NS = 'http://www.w3.org/2000/svg';
  const PADRAO = {
    margemMin: null, colado: 0.5, palavraSangra: false, tituloEmBloco: false, blocoTolerancia: 0.025, textoMin: 26,
    cobreTitulo: [0.3, 0.5], cobreTexto: [0.05, 0.15], elementosMax: 3, fatiaMin: 0.06, ampliada: [1.15, 1.5],
    mesmoPlano: 1.6, emenda: true, ignorar: [],
  };

  const r1 = (v) => Math.round(v * 10) / 10;
  const deRect = (r) => ({ x: r.left, y: r.top, x2: r.right, y2: r.bottom, w: r.width, h: r.height });
  const caixa = (el) => deRect(el.getBoundingClientRect());
  const uniao = (cs) => {
    const v = cs.filter(Boolean);
    if (!v.length) return null;
    const x = Math.min(...v.map((c) => c.x)), y = Math.min(...v.map((c) => c.y)), x2 = Math.max(...v.map((c) => c.x2)), y2 = Math.max(...v.map((c) => c.y2));
    return { x, y, x2, y2, w: x2 - x, h: y2 - y };
  };
  const arred = (c) => (c ? { x: r1(c.x), y: r1(c.y), x2: r1(c.x2), y2: r1(c.y2), w: r1(c.w), h: r1(c.h) } : null);
  const noSlide = (c) => c.x2 > 2 && c.x < W - 2 && c.y2 > 2 && c.y < H - 2;
  const cruza = (a, b) => a.x < b.x2 && a.x2 > b.x && a.y < b.y2 && a.y2 > b.y;
  const oSlide = () => document.querySelector('#raiz .slide');

  // O que o elemento acumula dele e de quem está em volta, até o slide: opacidade, desfoque, giro e escala.
  function acumulado(el, slide) {
    let op = 1, blur = 0, ang = 0, esc = 1;
    for (let x = el; x; x = x.parentElement) {
      const cs = getComputedStyle(x);
      op *= parseFloat(cs.opacity);
      const b = /blur\(([\d.]+)px\)/.exec(cs.filter || '');
      if (b) blur = Math.hypot(blur, parseFloat(b[1]));
      if (cs.transform && cs.transform !== 'none') { const m = new DOMMatrixReadOnly(cs.transform); ang += (Math.atan2(m.b, m.a) * 180) / Math.PI; esc *= Math.hypot(m.a, m.b); }
      if (x === slide) break;
    }
    return { op, blur, ang, esc };
  }

  // ------------------------------------------------------------------ a ordem em que as coisas são pintadas
  // Quem é pintado depois fica por cima. No modelo, quem manda é a camada (cada uma tem o seu número) e, dentro da
  // mesma camada, a ordem no documento.
  function chave(el, slide) {
    const cadeia = [];
    for (let x = el; x && x !== slide; x = x.parentElement) cadeia.unshift(x);
    const zi = (x) => { if (!x) return 0; const cs = getComputedStyle(x), z = parseInt(cs.zIndex, 10); return cs.position !== 'static' && Number.isFinite(z) ? z : 0; };
    return { topo: cadeia[0], z0: zi(cadeia[0]), z1: zi(cadeia[1]) };
  }
  function pintaDepois(a, b, slide) {
    const ka = chave(a, slide), kb = chave(b, slide);
    if (ka.z0 !== kb.z0) return ka.z0 > kb.z0;
    if (ka.topo === kb.topo && ka.z1 !== kb.z1) return ka.z1 > kb.z1;
    return !!(b.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING);
  }

  // ------------------------------------------------------------------ os textos
  // Texto é tudo o que tem letra no slide, menos o que está dentro de um objeto (a tela do celular desenhado, o aviso
  // fora de foco) e as cópias que o desfoque progressivo faz do título.
  const IGNORA = '.mapa-camada, .celular, .placa-fora-de-foco, .brilho-titulo, .sombra-projetada, svg, .marcador, .app, .app-mini, .mais, .avatar';
  const PAPEL = [
    ['palavra', '.ed-palavra, .titulo-capa .condensada, .titulo-capa .script, .palavra-chamada'],
    ['titulo', '.ed-titulo, .t-miolo'],
    ['apoio', '.ed-apoio, .pre-titulo, .pos-titulo, .pre-chamada'],
    ['anotacao', '.anotacao'],
    ['rotulo', '.ed-micro, .ed-rotulo, .ed-rotulo-miolo, .rotulo-miolo:not(.vocativo), .pe-prova, time, .topo, .selo, .print span, .ed-num, .versus'],
    ['legenda', '.ed-lista p, .item-lista p, small'],
  ];
  const papelDe = (el) => (PAPEL.find(([, sel]) => el.matches(sel) || el.closest(sel)) || ['texto'])[0];
  const blocoDe = (el, slide) => { let b = el; while (b !== slide && /^(inline|contents)$/.test(getComputedStyle(b).display)) b = b.parentElement; return b; };
  const copiaRepetida = (el) => { const c = el.closest('.progressivo > .copia'); return !!(c && c.previousElementSibling); };

  // A TINTA de um texto: onde a letra pinta de verdade, linha por linha (a caixa da linha sobra em cima e embaixo, e
  // é pela tinta que se mede margem). Cada trecho é medido com a fonte dele num canvas e posto na linha de base.
  let G = null;
  function trechosDe(bloco, slide) {
    const trechos = [], faixa = document.createRange();
    const tw = document.createTreeWalker(bloco, NodeFilter.SHOW_TEXT);
    for (let no = tw.nextNode(); no; no = tw.nextNode()) {
      const pai = no.parentElement;
      if (!no.nodeValue.trim() || !pai || pai.closest(IGNORA) || copiaRepetida(pai) || blocoDe(pai, slide) !== bloco) continue;
      const cs = getComputedStyle(pai), txt = no.nodeValue;
      let cur = null;
      for (let i = 0; i < txt.length; i++) {
        faixa.setStart(no, i); faixa.setEnd(no, i + 1);
        const rc = faixa.getClientRects()[0];
        if (!rc || rc.width < 0.01) continue; // espaço que o navegador engoliu
        const branco = /\s/.test(txt[i]);
        if (cur && Math.abs(rc.top - cur.top) < 2 && rc.left >= cur.fim - 2) {
          cur.txt += txt[i]; cur.fim = rc.right;
          if (!branco) { cur.right = rc.right; cur.ult = cur.txt.length; }
        } else if (!branco) {
          cur = { cs, top: rc.top, bottom: rc.bottom, left: rc.left, right: rc.right, fim: rc.right, txt: txt[i], ult: 1 };
          trechos.push(cur);
        } else cur = null;
      }
    }
    return trechos;
  }
  function tintaDoTrecho(u) {
    G = G || document.createElement('canvas').getContext('2d');
    const cs = u.cs;
    let t = u.txt.slice(0, u.ult);
    if (cs.textTransform === 'uppercase') t = t.toUpperCase(); else if (cs.textTransform === 'lowercase') t = t.toLowerCase();
    G.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    try { G.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing; } catch { /* navegador antigo */ }
    const m = G.measureText(t), base = u.top + m.fontBoundingBoxAscent;
    const c = { x: u.left - m.actualBoundingBoxLeft, x2: u.right - (m.width - m.actualBoundingBoxRight), y: base - m.actualBoundingBoxAscent, y2: base + m.actualBoundingBoxDescent };
    if (!(c.x2 > c.x) || !(c.y2 > c.y)) return { x: u.left, x2: u.right, y: u.top, y2: u.bottom, w: u.right - u.left, h: u.bottom - u.top, texto: t };
    return { ...c, w: c.x2 - c.x, h: c.y2 - c.y, texto: t };
  }
  // Junta os trechos em linhas (o mesmo chão: o meio de um cai dentro da altura do outro).
  function emLinhas(trechos) {
    const linhas = [];
    for (const u of [...trechos].sort((a, b) => a.tinta.y - b.tinta.y || a.tinta.x - b.tinta.x)) {
      const meio = (u.top + u.bottom) / 2;
      const l = linhas.find((x) => (meio > x.top && meio < x.bottom) || ((x.top + x.bottom) / 2 > u.top && (x.top + x.bottom) / 2 < u.bottom));
      if (l) { l.trechos.push(u); l.top = Math.min(l.top, u.top); l.bottom = Math.max(l.bottom, u.bottom); } else linhas.push({ top: u.top, bottom: u.bottom, trechos: [u] });
    }
    return linhas.map((l) => {
      const ts = l.trechos.sort((a, b) => a.left - b.left), maior = ts.reduce((a, b) => (b.txt.length > a.txt.length ? b : a));
      return { texto: ts.map((u) => u.tinta.texto).join(' ').replace(/\s+/g, ' ').trim(), tam: r1(parseFloat(maior.cs.fontSize)), fonte: maior.cs.fontFamily.split(',')[0].replace(/['"]/g, '').trim(), caixa: uniao(ts.map((u) => u.tinta)) };
    });
  }

  function acharTextos(slide, Q) {
    const blocos = [];
    const tw = document.createTreeWalker(slide, NodeFilter.SHOW_TEXT);
    for (let no = tw.nextNode(); no; no = tw.nextNode()) {
      const pai = no.parentElement;
      if (!no.nodeValue.trim() || !pai || pai.closest(IGNORA) || copiaRepetida(pai)) continue;
      const b = blocoDe(pai, slide);
      if (b !== slide && !blocos.includes(b)) blocos.push(b);
    }
    const textos = [];
    blocos.forEach((el) => {
      const ac = acumulado(el, slide);
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || ac.op < 0.02) return;
      const trechos = trechosDe(el, slide);
      if (!trechos.length) return;
      const girado = Math.abs(((ac.ang % 180) + 180) % 180) > 0.5 && Math.abs((((ac.ang % 180) + 180) % 180) - 180) > 0.5;
      let linhas, tinta;
      if (girado) {
        // Texto girado (a anotação à mão): vale a caixa em volta dele.
        const faixa = document.createRange(); faixa.selectNodeContents(el);
        tinta = uniao([...faixa.getClientRects()].filter((r) => r.width > 1).map(deRect)) || caixa(el);
        linhas = [{ texto: el.textContent.replace(/\s+/g, ' ').trim(), tam: r1(parseFloat(cs.fontSize)), fonte: cs.fontFamily.split(',')[0].replace(/['"]/g, '').trim(), caixa: tinta }];
      } else {
        trechos.forEach((u) => { u.tinta = tintaDoTrecho(u); });
        linhas = emLinhas(trechos);
        tinta = uniao(linhas.map((l) => l.caixa));
      }
      const maior = trechos.reduce((a, b) => (b.txt.length > a.txt.length ? b : a));
      const papel = papelDe(el);
      const id = `t${textos.length + 1}`;
      el.setAttribute('data-mapa-tx', id);
      const caixaDe = el.closest('.notificacao, .bloco, .ed-etiqueta, .cartao, .msg.eu');
      textos.push({
        id, papel, classe: (el.className && String(el.className).split(' ')[0]) || el.tagName.toLowerCase(),
        texto: linhas.map((l) => l.texto).join(' / ').slice(0, 90), tam: r1(parseFloat(maior.cs.fontSize)),
        fonte: maior.cs.fontFamily.split(',')[0].replace(/['"]/g, '').trim(), opacidade: r1(ac.op), desfoque: r1(ac.blur), girado,
        decorativo: papel === 'anotacao' || ac.op <= 0.5 || ac.blur >= 2,
        naCaixa: caixaDe ? String(caixaDe.className).split(' ')[0] : null,
        caixa: arred(tinta), linhas: linhas.map((l) => ({ ...l, caixa: arred(l.caixa) })),
        margens: { esquerda: r1(tinta.x - Q.x), direita: r1(Q.x2 - tinta.x2), cima: r1(tinta.y - Q.y), baixo: r1(Q.y2 - tinta.y2) },
        visivel: noSlide(tinta), el,
      });
    });
    return textos;
  }

  // ------------------------------------------------------------------ os elementos
  const hash = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  // A distância que um desfoque sugere, pela mesma conta que o larga.js usa para ir do z ao desfoque.
  const zDoDesfoque = (b) => (b > 0 ? r1((-6 + Math.sqrt(36 + 120 * b)) / 60) : 0);
  function acharElementos(slide, n, total) {
    const lista = [];
    const add = (sel, camada, extra = {}) => [...slide.querySelectorAll(sel)].forEach((el, k) => lista.push({ el, camada, k, ...extra }));
    add('.ed-foto, .img-fundo', 'fundo', { fundo: true });
    add('.c0 .panorama', 'panorama', { larga: true });
    add('.c1 .ed-imagem, .c1 .ed-forma', 'atras');
    add('.c2 .assunto, .c2 .ed-assunto', 'assunto');
    add('.c3 .ed-imagem, .c3 .ed-forma', 'frente');
    add('.c3 .voando', 'voando');
    add('.c-trav:not(.acima) .travessa', 'travessia', { larga: true });
    add('.c-trav.acima .travessa', 'acima', { larga: true });
    add('.print img', 'print', { soEscala: true });
    // As caixas com texto dentro (aviso, etiqueta, cartão): contam para saber se cobrem um texto que não é delas.
    add('.notificacao, .bloco, .ed-etiqueta, .cartao', 'caixa', { caixaDeTexto: true });
    return lista.map(({ el, camada, k, ...extra }) => {
      const d = el.dataset, im = el.tagName === 'IMG' ? el : el.querySelector('img');
      const ac = acumulado(el, slide), acIm = im ? acumulado(im, slide) : el.querySelector('.celular') ? acumulado(el.querySelector('.celular'), slide) : ac;
      const src = im ? (im.getAttribute('src') || '') : '';
      const vetor = /^data:image\/svg/.test(src) || /\.svg(\?|$)/i.test(src);
      const vidro = el.classList.contains('placa-fora-de-foco');
      const arq = extra.caixaDeTexto ? String(el.className).split(' ')[0].replace(/^ed-/, '') : d.arq || (im ? (src.startsWith('data:') ? 'forma' : src.split('/').pop().replace(/\.\w+$/, '')) : el.querySelector('.celular') ? 'celular' : el.querySelector('svg') ? 'forma' : camada);
      const objeto = !im && el.querySelector('.celular');
      const c = caixa(objeto || el);
      const blur = d.blur !== undefined ? Number(d.blur) : r1(ac.blur);
      const larg = im ? im.offsetWidth : (objeto || el).offsetWidth, alt = im ? im.offsetHeight : (objeto || el).offsetHeight;
      let escala = null;
      if (im && im.naturalWidth && !vetor) {
        // O tamanho de verdade da imagem (offsetWidth não muda com o giro; a caixa na tela de um elemento girado é
        // maior que ele). Foto que preenche o quadro (cover) cresce pelo lado que falta.
        const ex = larg / im.naturalWidth, ey = alt / im.naturalHeight;
        escala = r1((getComputedStyle(im).objectFit === 'contain' ? Math.min(ex, ey) : Math.max(ex, ey)) * acIm.esc * 100) / 100;
      }
      // A sombra: a do larga.js vem escrita no elemento; a do assunto é a cópia escura que vem logo antes dele.
      let sombra = null;
      if (d.sombra) { const [x, y, b, o] = d.sombra.split(',').map(Number); sombra = { x, y, blur: b, op: o }; }
      const irma = el.previousElementSibling;
      if (!sombra && irma && irma.matches('.ed-sombra, .sombra-projetada') && getComputedStyle(irma).display !== 'none') {
        const bs = /blur\(([\d.]+)px\)/.exec(getComputedStyle(irma).filter || '');
        sombra = { x: r1((parseFloat(irma.style.left) - parseFloat(el.style.left)) * ac.esc || 0), y: r1((parseFloat(irma.style.top) - parseFloat(el.style.top)) * ac.esc || 0), blur: bs ? parseFloat(bs[1]) : 0, op: r1(parseFloat(getComputedStyle(irma).opacity)) };
      }
      const z = d.z !== undefined && d.z !== '' ? Number(d.z) : null;
      const mistura = d.mistura || (getComputedStyle(el).mixBlendMode !== 'normal' ? getComputedStyle(el).mixBlendMode : null);
      const id = `${camada}-${k + 1}`;
      el.setAttribute('data-mapa-id', id);
      const naJanela = !!el.closest('.janela');
      const atravessa = extra.larga && !d.fundo && !(camada === 'panorama' && naJanela);
      return {
        id, arq, camada, z, zMapa: z !== null ? z : camada === 'assunto' || camada === 'atras' || camada === 'frente' ? 0 : camada === 'panorama' ? -Math.min(1, r1(blur / 10)) : zDoDesfoque(blur), blur, op: r1(ac.op),
        sat: d.sat === undefined ? null : Number(d.sat), luz: d.luz === undefined ? null : Number(d.luz),
        sombra, rastro: d.rastro ? { px: Number(d.rastro.split(',')[0]), angulo: Number(d.rastro.split(',')[1]) } : null,
        fundo: !!extra.fundo || !!d.fundo, suave: !!d.suave || blur >= 16 || !!mistura, vidro, contorno: !!d.contorno, escurece: !!d.escurece, mistura,
        caixaDeTexto: !!extra.caixaDeTexto, soEscala: !!extra.soEscala, naJanela,
        caixa: arred(c), largura: r1(larg * acIm.esc), altura: r1(alt * acIm.esc), angulo: r1(acIm.ang), natural: im && im.naturalWidth && !vetor ? im.naturalWidth : null, vetor, escala,
        especie: vetor || src.startsWith('data:') ? `forma-${hash(src)}` : arq.split(/[-_ .\d]/)[0].toLowerCase() || arq,
        visivel: noSlide(c) && ac.op > 0.02,
        atravessa: atravessa && noSlide(c) ? { esquerda: c.x < -1 && n > 1, direita: c.x2 > W + 1 && n < total } : null,
        el,
      };
    });
  }

  // ------------------------------------------------------------------ medir
  // O título: a palavra grande (ou as palavras) da capa; no slide de dentro, o título dele.
  function tituloDe(textos, Q) {
    const doTitulo = textos.filter((t) => t.papel === 'palavra' && t.visivel && !t.decorativo);
    const blocosT = doTitulo.length ? doTitulo : textos.filter((t) => t.papel === 'titulo' && t.visivel);
    if (!blocosT.length) return null;
    // As linhas: o que está na mesma altura é a mesma linha (a letra de floreio e a palavra, lado a lado).
    const linhas = [];
    blocosT.flatMap((t) => t.linhas).sort((a, b) => a.caixa.y - b.caixa.y).forEach((l) => {
      const meio = (l.caixa.y + l.caixa.y2) / 2, v = linhas.find((x) => meio > x.caixa.y && meio < x.caixa.y2);
      if (v) { v.caixa = arred(uniao([v.caixa, l.caixa])); v.texto = `${v.texto} ${l.texto}`; v.tam = Math.max(v.tam, l.tam); } else linhas.push({ ...l });
    });
    const bloco = uniao(linhas.map((l) => l.caixa));
    return {
      ids: blocosT.map((t) => t.id), linhas, bloco: arred(bloco), larguras: linhas.map((l) => l.caixa.w),
      vaos: linhas.slice(1).map((l, i) => r1(l.caixa.y - linhas[i].caixa.y2)),
      margens: { esquerda: r1(bloco.x - Q.x), direita: r1(Q.x2 - bloco.x2), cima: r1(bloco.y - Q.y), baixo: r1(Q.y2 - bloco.y2) },
    };
  }
  function configurar(C, s, slide) {
    const cs = getComputedStyle(slide), v = (k) => cs.getPropertyValue(k).trim();
    const doEstilo = {};
    if (v('--conf-margem-min')) doEstilo.margemMin = parseFloat(v('--conf-margem-min'));
    if (v('--conf-texto-min')) doEstilo.textoMin = parseFloat(v('--conf-texto-min'));
    if (v('--conf-titulo-bloco')) doEstilo.tituloEmBloco = v('--conf-titulo-bloco') === '1';
    if (v('--conf-elementos-max')) doEstilo.elementosMax = parseFloat(v('--conf-elementos-max'));
    const conf = { ...PADRAO, ...doEstilo, ...(C.conferencia || {}), ...(s.conferencia || {}) };
    conf.ignorar = [...(C.conferencia?.ignorar || []), ...(s.conferencia?.ignorar || [])];
    return conf;
  }
  function medir() {
    const slide = oSlide();
    if (!slide) return null;
    const C = window.CARROSSEL || {};
    const n = Math.max(1, parseInt(q.get('s') || '1', 10)), total = (C.slides || []).length || 1;
    const s = (C.slides || [])[n - 1] || {};
    const editorial = slide.classList.contains('ed');
    const jan = slide.querySelector('.janela');
    const Q = editorial || !jan ? { x: 0, y: 0, x2: W, y2: H, w: W, h: H } : caixa(jan);
    const conf = configurar(C, s, slide);
    // A margem cobrada: a do conteúdo (conferencia.margemMin), a do estilo (--ed-margem-x e --ed-margem-y) ou, no
    // estilo clássico, que não tem essa medida, 3% da largura da janela (só para o texto não encostar nela).
    const cs = getComputedStyle(slide), px = (k) => { const v = parseFloat(cs.getPropertyValue(k)); return Number.isFinite(v) ? v : null; };
    let margem;
    if (conf.margemMin !== null && conf.margemMin !== undefined) margem = typeof conf.margemMin === 'object' ? { x: Number(conf.margemMin.x), y: Number(conf.margemMin.y ?? conf.margemMin.x), origem: 'conferencia' } : { x: Number(conf.margemMin), y: Number(conf.margemMin), origem: 'conferencia' };
    else if (editorial && px('--ed-margem-x') !== null) margem = { x: px('--ed-margem-x'), y: px('--ed-margem-y') ?? px('--ed-margem-x'), origem: 'estilo' };
    else margem = { x: Math.round(Q.w * 0.03), y: Math.round(Q.w * 0.03), origem: 'padrao' };

    const textos = acharTextos(slide, Q);
    const elementos = acharElementos(slide, n, total);
    // Quem é pintado por cima de cada texto (e pode cobrir): os elementos e as caixas que vêm depois dele.
    textos.forEach((t) => {
      t.sobre = elementos.filter((e) => e.visivel && !e.fundo && !e.soEscala && !e.el.contains(t.el) && cruza(e.caixa, t.caixa) && pintaDepois(e.el, t.el, slide)).map((e) => e.id);
    });
    const titulo = tituloDe(textos, Q);
    const luzes = [
      ...[...slide.querySelectorAll('.halo-luz')].map((e) => ({ tipo: 'bola', modo: e.dataset.modo || 'screen', op: Number(e.dataset.op), caixa: arred(caixa(e)) })),
      ...[...slide.querySelectorAll('.ponto-luz')].map((e) => ({ tipo: 'ponto', modo: getComputedStyle(e.closest('.c-luz') || e).mixBlendMode, op: Number(e.dataset.op), r: Number(e.dataset.r), caixa: arred(caixa(e)) })),
      ...[...slide.querySelectorAll('.luz-fundo')].filter((e) => getComputedStyle(e).display !== 'none').map((e) => ({ tipo: 'fundo', modo: getComputedStyle(e).mixBlendMode, op: 1, caixa: arred(caixa(e)) })),
    ].filter((l) => noSlide(l.caixa));
    const m = {
      slide: n, total, tipo: s.tipo || '', editorial, tema: [...slide.classList].find((c) => c.startsWith('tema-'))?.slice(5) || '',
      infinito: !!(window.LARGA && window.LARGA.tem(C)), quadro: arred(Q), margem, conf,
      textos, titulo, elementos, luzes,
      vinheta: s.vinheta && slide.querySelector('.vinheta') ? { forca: s.vinheta.forca ?? 0.7, de: s.vinheta.de ?? 0.4, centro: s.vinheta.centro || '50% 50%' } : null,
      cantos: s.cantos && slide.querySelector('.cantos') ? { blur: s.cantos.blur ?? 7, de: s.cantos.de ?? 0.58 } : null,
      semPanorama: !!s.semPanorama, semTravessia: !!s.semTravessia,
      vizinhos: (C.slides || []).map((x) => ({ semPanorama: !!x.semPanorama, semTravessia: !!x.semTravessia })),
    };
    return m;
  }
  // Para fora da página só vai dado (sem os nós do documento).
  const limpo = (m) => ({ ...m, textos: m.textos.map(({ el, ...t }) => t), elementos: m.elementos.map(({ el, ...e }) => e) });

  // ------------------------------------------------------------------ a medida conferida na imagem
  // A tinta medida pela fonte erra nas fontes que mudam de desenho com o tamanho (o "tamanho óptico", opsz: Bodoni
  // Moda, Fraunces, Playfair...): o navegador mede o desenho do tamanho pequeno e pinta o do grande, que começa e
  // acaba em outro lugar (uns 16 px num M de 240 px). Por isso o exportador e a conferência fotografam só os textos
  // (so('texto')) e mandam a foto para cá: nas letras grandes (40 px ou mais), o começo e o fim de cada linha passam
  // a ser os da imagem. Aberto direto no navegador (&mapa=), o mapa mostra a medida da fonte.
  let ATUAL = null; // as últimas medidas deste slide (com os nós do documento)
  async function lerPng(b64) {
    const bin = atob(b64), bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const bmp = await createImageBitmap(new Blob([bytes], { type: 'image/png' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const g = new OffscreenCanvas(W, H).getContext('2d', { willReadFrequently: true });
    g.drawImage(bmp, 0, 0);
    return g.getImageData(0, 0, W, H).data;
  }
  async function ajustar(b64) {
    if (!ATUAL) return 0;
    const d = await lerPng(b64), Q = ATUAL.quadro;
    let mudados = 0;
    for (const t of ATUAL.textos) {
      if (!t.visivel || t.girado || t.tam < 40) continue;
      let maior = 0;
      t.linhas.forEach((l) => {
        const c = l.caixa, folga = Math.max(10, l.tam * 0.12);
        const y0 = Math.max(0, Math.round(c.y)), y1 = Math.min(H, Math.round(c.y2)), x0 = Math.max(0, Math.floor(c.x - folga)), x1 = Math.min(W, Math.ceil(c.x2 + folga));
        // Com outro texto dentro da faixa olhada, não dá para saber de quem é a tinta: fica a medida da fonte.
        if (ATUAL.textos.some((o) => o !== t && o.visivel && cruza(o.caixa, { x: x0, y: y0, x2: x1, y2: y1 }))) return;
        let amax = 0;
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const a = d[(y * W + x) * 4 + 3]; if (a > amax) amax = a; }
        if (amax < 16) return;
        const lim = Math.max(6, amax * 0.08);
        let a = W, b = -1;
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (d[(y * W + x) * 4 + 3] > lim) { if (x < a) a = x; if (x > b) b = x; }
        if (b < 0) return;
        // Tinta encostada no fim da faixa olhada: ela continua para fora, e ali vale a medida da fonte.
        const nx = a <= x0 ? (x0 > 0 ? c.x : Math.min(c.x, 0)) : a, nx2 = b >= x1 - 1 ? (x1 < W ? c.x2 : Math.max(c.x2, W)) : b + 1;
        if (Math.abs(nx - c.x) < 1.5 && Math.abs(nx2 - c.x2) < 1.5) return;
        maior = Math.max(maior, Math.abs(nx - c.x), Math.abs(nx2 - c.x2));
        l.ajuste = { esquerda: r1(nx - c.x), direita: r1(nx2 - c.x2) };
        l.caixa = arred({ x: nx, y: c.y, x2: nx2, y2: c.y2, w: nx2 - nx, h: c.h });
      });
      if (!maior) continue;
      const tinta = uniao(t.linhas.map((l) => l.caixa));
      t.ajuste = { esquerda: r1(tinta.x - t.caixa.x), direita: r1(tinta.x2 - t.caixa.x2) };
      t.caixa = arred(tinta);
      t.margens = { esquerda: r1(tinta.x - Q.x), direita: r1(Q.x2 - tinta.x2), cima: r1(tinta.y - Q.y), baixo: r1(Q.y2 - tinta.y2) };
      mudados += 1;
    }
    ATUAL.titulo = tituloDe(ATUAL.textos, Q);
    ATUAL.regras = regras(ATUAL);
    window.MEDIDAS = limpo(ATUAL);
    return mudados;
  }

  // ------------------------------------------------------------------ as regras que não precisam de pixel
  // Cada achado: { id, nivel: 'erro' | 'aviso', texto, alvo (o id do texto ou do elemento) }. As que cruzam imagens
  // (texto coberto, contraste, fatia na divisa, emenda) são da conferência: ferramentas/conferir.mjs.
  function regras(m) {
    const r = [], c = m.conf, onde = m.editorial ? 'da borda' : 'da janela';
    const diz = (id, nivel, texto, alvo) => { if (!c.ignorar.includes(id)) r.push({ id, nivel, texto, alvo }); };
    const nome = (t) => `"${t.texto.slice(0, 38)}${t.texto.length > 38 ? '…' : ''}"`;
    const LADO = { esquerda: 'esquerda', direita: 'direita', cima: 'de cima', baixo: 'de baixo' };
    // 1. Margem: nenhum texto mais perto da borda do que a margem do estilo; colado é erro.
    for (const t of m.textos.filter((x) => x.visivel)) {
      if (t.papel === 'palavra' && c.palavraSangra) continue;
      let pior = null;
      for (const lado of ['esquerda', 'direita', 'cima', 'baixo']) {
        const alvo = lado === 'cima' || lado === 'baixo' ? m.margem.y : m.margem.x, d = t.margens[lado];
        const falta = d < alvo * c.colado ? 2 : d < alvo - Math.max(4, alvo * 0.06) ? 1 : 0;
        if (falta && (!pior || falta > pior.falta || (falta === pior.falta && d / alvo < pior.d / pior.alvo))) pior = { lado, d, alvo, falta };
      }
      if (!pior) continue;
      const d = Math.round(pior.d);
      if (pior.falta === 2) diz('texto-colado-na-borda', 'erro', d < 0 ? `${nome(t)} sai ${-d} px para fora ${onde} ${LADO[pior.lado]} (a margem do estilo é ${Math.round(pior.alvo)} px)` : `${nome(t)} está colado ${onde.replace('da ', 'na ')} ${LADO[pior.lado]}: a ${d} px dela, menos da metade da margem do estilo (${Math.round(pior.alvo)} px)`, t.id);
      else diz('texto-fora-da-margem', 'aviso', `${nome(t)} está a ${d} px ${onde} ${LADO[pior.lado]}, para fora da margem do estilo (${Math.round(pior.alvo)} px)`, t.id);
    }
    // 2. Título em bloco: só quando o estilo pede (tituloEmBloco).
    if (c.tituloEmBloco && m.titulo && m.titulo.linhas.length > 1) {
      const ls = m.titulo.larguras, maior = Math.max(...ls), menor = Math.min(...ls);
      if ((maior - menor) / maior > c.blocoTolerancia) diz('titulo-em-bloco', 'erro', `as linhas do título têm ${ls.map((v) => Math.round(v)).join(' e ')} px de largura: num bloco, todas têm a mesma`, m.titulo.ids[0]);
    }
    // 3. Letra pequena para o celular. Rótulo, micro texto e anotação são do estilo: não entram.
    const legendas = [];
    for (const t of m.textos.filter((x) => x.visivel && !x.decorativo)) {
      if (['palavra', 'titulo', 'apoio', 'texto'].includes(t.papel) && t.tam < c.textoMin) diz('texto-pequeno', 'erro', `${nome(t)} está com ${Math.round(t.tam)} px: pequeno demais para ler no celular (o mínimo é ${c.textoMin} px)`, t.id);
      if (t.papel === 'legenda' && t.tam < c.textoMin) legendas.push(t);
    }
    if (legendas.length) diz('legenda-pequena', 'aviso', `${legendas.length} legenda${legendas.length > 1 ? 's' : ''} com menos de ${c.textoMin} px (a menor, ${Math.round(Math.min(...legendas.map((t) => t.tam)))} px): confira se dá para ler no celular`, legendas[0].id);
    // 4. Os elementos: foco, tamanho do arquivo, tamanho no mesmo plano, quantidade e sombra.
    const vis = m.elementos.filter((e) => e.visivel && !e.caixaDeTexto);
    for (const e of vis) {
      if (e.escala && e.blur < 6) {
        if (e.escala > c.ampliada[1]) diz('imagem-ampliada', 'erro', `${e.arq} aparece com ${Math.round(e.largura)} px e o arquivo tem ${e.natural} px (${e.escala.toFixed(2)} vez o tamanho): vai ficar mole. Use um arquivo maior ou diminua na arte`, e.id);
        else if (e.escala > c.ampliada[0]) diz('imagem-ampliada', 'aviso', `${e.arq} aparece ${e.escala.toFixed(2)} vez o tamanho do arquivo (${Math.round(e.largura)} px na arte, ${e.natural} px no arquivo): pode ficar mole`, e.id);
      }
      if (e.fundo || e.soEscala || e.z === null) continue;
      if (e.z >= 0.3 && e.blur < 4) diz('perto-e-nitido', 'aviso', `${e.arq} está perto da lente (z ${e.z}) e nítido: o que está perto da lente desfoca`, e.id);
      if (Math.abs(e.z) <= 0.05 && e.blur > 3 && !e.mistura && !e.vidro) diz('foco-desfocado', 'aviso', `${e.arq} está no plano do foco (z ${e.z}) e desfocado (${e.blur} px): no plano do texto, nítido`, e.id);
      if (e.z <= -0.5 && e.blur < 3) diz('fundo-nitido', 'aviso', `${e.arq} está no fundo (z ${e.z}) e nítido: o que está longe desfoca um pouco`, e.id);
    }
    const noFoco = {};
    for (const e of vis.filter((x) => !x.fundo && !x.soEscala && x.z !== null && Math.abs(x.z) <= 0.05 && x.blur < 4)) (noFoco[e.especie] ||= []).push(e);
    for (const lista of Object.values(noFoco)) {
      const ls = [...lista].sort((a, b) => a.largura - b.largura);
      if (ls.length > 1 && ls[ls.length - 1].largura / ls[0].largura > c.mesmoPlano) diz('tamanhos-no-mesmo-plano', 'aviso', `${ls[0].arq} aparece nítido no mesmo plano com ${Math.round(ls[0].largura)} e ${Math.round(ls[ls.length - 1].largura)} px: o maior vai parecer gigante (ou muda o z de um deles)`, ls[ls.length - 1].id);
    }
    const nitidos = vis.filter((e) => !e.fundo && !e.soEscala && e.blur < 4 && e.op >= 0.5 && !e.mistura);
    if (nitidos.length > c.elementosMax) diz('elementos-demais', 'aviso', `${nitidos.length} elementos nítidos no card (${nitidos.map((e) => e.arq).join(', ')}); o teto é ${c.elementosMax}: elemento é complemento, confira se não poluiu`, nitidos[0].id);
    const comSombra = vis.filter((e) => e.sombra && Math.hypot(e.sombra.x, e.sombra.y) >= 6);
    for (let i = 0; i < comSombra.length; i++) for (let k = i + 1; k < comSombra.length; k++) {
      const a = comSombra[i].sombra, b = comSombra[k].sombra;
      if ((a.x * b.x + a.y * b.y) / (Math.hypot(a.x, a.y) * Math.hypot(b.x, b.y)) < -0.2) diz('sombras-opostas', 'aviso', `a sombra de ${comSombra[i].arq} cai para um lado e a de ${comSombra[k].arq} para o outro: a luz vem de um lugar só`, comSombra[k].id);
    }
    return r;
  }

  // ------------------------------------------------------------------ só uma parte na tela (as máscaras)
  // so('texto') deixa só os textos; so('elementos', [ids]) só esses elementos (sem ids, todos); so(null) volta ao
  // normal. O fundo fica transparente: a conferência fotografa e cruza com a peça pronta.
  function so(tipo, ids) {
    const slide = oSlide();
    if (!slide) return;
    slide.querySelectorAll('[data-mapa-ver]').forEach((e) => e.removeAttribute('data-mapa-ver'));
    slide.classList.toggle('mapa-so', !!tipo);
    document.documentElement.style.background = tipo ? 'transparent' : '';
    document.body.style.background = tipo ? 'transparent' : '';
    if (tipo === 'texto') slide.querySelectorAll('[data-mapa-tx]').forEach((e) => { if (!ids || ids.includes(e.dataset.mapaTx)) e.setAttribute('data-mapa-ver', 'texto'); });
    if (tipo === 'elementos') slide.querySelectorAll('[data-mapa-id]').forEach((e) => { if (ids ? ids.includes(e.dataset.mapaId) : !/^(fundo|print|caixa)-/.test(e.dataset.mapaId)) e.setAttribute('data-mapa-ver', 'elemento'); });
  }
  // Anda com um elemento da tela larga k cards para o lado: mostra, neste card, a parte dele que aparece no card
  // vizinho (para medir quanto dele cabe em cada card). deslocar(id, 0) devolve ao lugar.
  function deslocar(id, k) {
    const el = oSlide()?.querySelector(`[data-mapa-id="${id}"]`);
    if (!el) return;
    if (el.dataset.mapaLeft === undefined) el.dataset.mapaLeft = el.style.left || '0px';
    el.style.left = `${parseFloat(el.dataset.mapaLeft) - k * W}px`;
  }
  function estilos() {
    if (document.getElementById('mapa-estilos')) return;
    const st = document.createElement('style');
    st.id = 'mapa-estilos';
    st.textContent = `
      .mapa-camada { position: absolute; inset: 0; z-index: 60; pointer-events: none; overflow: hidden; }
      .slide.com-mapa :is(.meio-tom, .grao, .ed-meio-tom, .ed-grao) { display: none; }
      .slide.mapa-so { background: transparent !important; }
      .slide.mapa-so * { visibility: hidden !important; }
      .slide.mapa-so [data-mapa-ver], .slide.mapa-so [data-mapa-ver] * { visibility: visible !important; }
      .slide.mapa-so [data-mapa-ver="texto"] { background-color: transparent !important; border-color: transparent !important; box-shadow: none !important; }
      .slide.mapa-so .placa-fora-de-foco[data-mapa-ver] { background: #fff !important; }
      .mapa-veu { position: absolute; inset: 0; background: rgba(18, 24, 44, 0.9); }
      .mapa-dentro { position: absolute; overflow: hidden; }
      .mapa-rotulo { position: absolute; z-index: 5; font: 600 19px/1 'JetBrains Mono', monospace; color: #ffd24a; background: rgba(0, 0, 0, 0.8); padding: 6px 9px; border-radius: 7px; white-space: nowrap; }
      .mapa-rotulo.legenda { color: #fff; font-size: 16px; }`;
    document.head.appendChild(st);
  }

  // ------------------------------------------------------------------ desenho (SVG por cima da peça)
  const no = (tag, attrs = {}, texto) => { const e = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); if (texto !== undefined) e.textContent = texto; return e; };
  const COR = { fundo: '#9aa1b3', panorama: '#5aa9ff', foco: '#5dff8a', perto: '#ffb347', acima: '#ff5d73', texto: '#ffe14a', luz: '#ffffff', guia: '#ff5dd8', margem: '#4de3ff', ruim: '#ff4d6d', ok: '#5dff8a' };
  function tela(veu) {
    const svg = no('svg', { class: 'mapa-camada', viewBox: `0 0 ${W} ${H}`, width: W, height: H });
    svg.appendChild(no('rect', { x: 0, y: 0, width: W, height: H, fill: `rgba(8,8,12,${veu})` }));
    const defs = no('defs');
    for (const [id, cor] of [['b', '#ffffff'], ['v', COR.ruim], ['a', '#ffd24a'], ['g', COR.ok]]) {
      const mk = no('marker', { id: `mapa-seta-${id}`, viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' });
      mk.appendChild(no('path', { d: 'M0 0L10 5L0 10z', fill: cor }));
      defs.appendChild(mk);
    }
    svg.appendChild(defs);
    oSlide().appendChild(svg);
    return svg;
  }
  const ret = (svg, c, cor, extra = {}) => svg.appendChild(no('rect', { x: c.x, y: c.y, width: Math.max(1, c.w), height: Math.max(1, c.h), fill: 'none', stroke: cor, 'stroke-width': 2, ...extra }));
  const lin = (svg, x1, y1, x2, y2, cor, extra = {}) => svg.appendChild(no('line', { x1, y1, x2, y2, stroke: cor, 'stroke-width': 2, ...extra }));
  // As etiquetas não se empilham: a que cairia em cima de outra desce até achar lugar.
  let postas = [];
  function etiqueta(svg, x, y, texto, cor = '#fff', tam = 18, fixa = false) {
    const larg = texto.length * tam * 0.61 + 14, alt = tam + 10;
    let px = Math.max(4, Math.min(W - larg - 4, x)), py = Math.max(tam + 8, Math.min(H - 6, y));
    if (!fixa) {
      const livre = (y) => y - tam - 5 >= 2 && y + 5 <= H - 2 && !postas.some((p) => px < p.x2 && px + larg > p.x && y - tam - 5 < p.y2 && y + 5 > p.y);
      const y0 = py;
      for (let k = 0; k < 20 && !livre(py); k++) py = y0 + (k % 2 ? -1 : 1) * (Math.floor(k / 2) + 1) * (alt + 2);
    }
    postas.push({ x: px, y: py - tam - 5, x2: px + larg, y2: py + 5 });
    svg.appendChild(no('rect', { x: px, y: py - tam - 5, width: larg, height: alt, rx: 6, fill: 'rgba(0,0,0,.84)' }));
    svg.appendChild(no('text', { x: px + 7, y: py, fill: cor, 'font-family': "'JetBrains Mono', monospace", 'font-size': tam, 'font-weight': 600 }, texto));
  }
  // A cota: a linha com as duas pontas e o número.
  function cota(svg, x1, y1, x2, y2, texto, ok = true) {
    const cor = ok ? COR.ok : COR.ruim, s = ok ? 'g' : 'v';
    if (Math.hypot(x2 - x1, y2 - y1) > 16) lin(svg, x1, y1, x2, y2, cor, { 'marker-start': `url(#mapa-seta-${s})`, 'marker-end': `url(#mapa-seta-${s})` });
    else lin(svg, x1, y1, x2, y2, cor, { 'stroke-width': 4 });
    etiqueta(svg, (x1 + x2) / 2 + (x1 === x2 ? 10 : -22), (y1 + y2) / 2 + (x1 === x2 ? 8 : -12), texto, cor, 20);
  }
  // A caixa de um elemento: girada com ele quando ele gira (a caixa reta de um elemento girado é maior que ele).
  function contorno(svg, e, cor, extra = {}) {
    const a = ((e.angulo % 180) + 180) % 180;
    if (e.largura && e.altura && a > 1 && a < 179) {
      const cx = e.caixa.x + e.caixa.w / 2, cy = e.caixa.y + e.caixa.h / 2;
      svg.appendChild(no('rect', { x: cx - e.largura / 2, y: cy - e.altura / 2, width: e.largura, height: e.altura, fill: 'none', stroke: cor, 'stroke-width': 2, transform: `rotate(${e.angulo} ${cx} ${cy})`, ...extra }));
    } else ret(svg, e.caixa, cor, extra);
  }
  // Em que altura um elemento (a caixa dele, girada) cruza a linha em pé x = X: de y1 a y2, dentro do card.
  function cruzamento(e, X) {
    const cx = e.caixa.x + e.caixa.w / 2, cy = e.caixa.y + e.caixa.h / 2, a = (e.angulo * Math.PI) / 180, w = e.largura || e.caixa.w, h = e.altura || e.caixa.h;
    const p = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([x, y]) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]);
    const ys = [];
    p.forEach(([x1, y1], i) => { const [x2, y2] = p[(i + 1) % 4]; if ((x1 - X) * (x2 - X) <= 0 && x1 !== x2) ys.push(y1 + ((X - x1) / (x2 - x1)) * (y2 - y1)); });
    return ys.length < 2 ? [0, 0] : [Math.max(0, Math.min(...ys)), Math.min(H, Math.max(...ys))];
  }
  // Onde escrever o nome de um elemento: no meio da parte dele que aparece no card.
  const ancora = (c) => ({ x: (Math.max(0, c.x) + Math.min(W, c.x2)) / 2, y: (Math.max(0, c.y) + Math.min(H, c.y2)) / 2 });
  const corDoElemento = (e) => (e.fundo ? COR.fundo : e.camada === 'acima' ? COR.acima : e.camada === 'panorama' || e.camada === 'atras' ? COR.panorama : (e.zMapa || 0) > 0.05 ? COR.perto : COR.foco);
  const cartao = (svg, m, nomeMapa) => etiqueta(svg, 8, 28, `card ${m.slide}/${m.total} · ${nomeMapa}`, '#fff', 17, true);
  const elementosDoMapa = (m) => m.elementos.filter((e) => e.visivel && !e.caixaDeTexto && !e.soEscala);

  // O esqueleto da peça.
  function construcao(m) {
    const svg = tela(0.64), j = m.quadro;
    cartao(svg, m, 'construção');
    ret(svg, j, 'rgba(255,255,255,.75)', m.editorial ? {} : { rx: 46 });
    for (const k of [1, 2]) {
      lin(svg, j.x + (j.w * k) / 3, j.y, j.x + (j.w * k) / 3, j.y2, 'rgba(255,255,255,.22)', { 'stroke-dasharray': '6 8', 'stroke-width': 1.5 });
      lin(svg, j.x, j.y + (j.h * k) / 3, j.x2, j.y + (j.h * k) / 3, 'rgba(255,255,255,.22)', { 'stroke-dasharray': '6 8', 'stroke-width': 1.5 });
    }
    lin(svg, W / 2, j.y, W / 2, j.y2, 'rgba(255,255,255,.42)', { 'stroke-dasharray': '2 6', 'stroke-width': 1.5 });
    lin(svg, j.x, H / 2, j.x2, H / 2, 'rgba(255,255,255,.42)', { 'stroke-dasharray': '2 6', 'stroke-width': 1.5 });
    const principais = [];
    let ordem = 0;
    elementosDoMapa(m).forEach((e) => {
      ordem += 1;
      const cor = corDoElemento(e);
      if (e.fundo) { etiqueta(svg, j.x + 12, j.y2 - 84, `${ordem} fundo: ${e.arq.slice(0, 24)}`, COR.fundo, 16); return; }
      contorno(svg, e, cor, e.suave ? { 'stroke-dasharray': '10 7' } : {});
      const a = ancora(e.caixa);
      etiqueta(svg, a.x - 90, a.y, `${ordem} ${e.arq.slice(0, 18)}${e.z !== null ? ` z${e.z}` : ''}${e.blur ? ` desf.${e.blur}` : ''}`, cor, 16);
      // O que atravessa a divisa: a barra na borda do card, na altura em que ele passa.
      if (e.atravessa) for (const lado of ['esquerda', 'direita']) if (e.atravessa[lado]) {
        const x = lado === 'esquerda' ? 3 : W - 3, [y1, y2] = cruzamento(e, lado === 'esquerda' ? 0 : W);
        if (y2 <= y1) continue;
        lin(svg, x, y1, x, y2, cor, { 'stroke-width': 6 });
        etiqueta(svg, lado === 'esquerda' ? 10 : W - 250, (y1 + y2) / 2 + 40, lado === 'esquerda' ? `< vem do card ${m.slide - 1}` : `segue no card ${m.slide + 1} >`, cor, 15);
      }
      if (!e.suave && e.caixa.w >= 260) principais.push({ nome: e.id, ...e.caixa });
    });
    m.textos.filter((t) => t.visivel).forEach((t) => {
      const doT = m.titulo && m.titulo.ids.includes(t.id);
      t.linhas.forEach((l) => ret(svg, l.caixa, COR.texto, doT ? { 'stroke-width': 3 } : { 'stroke-dasharray': '4 4', 'stroke-width': 1.5 }));
    });
    if (m.titulo) {
      etiqueta(svg, m.titulo.bloco.x, m.titulo.bloco.y - 10, `título (${m.titulo.linhas.map((l) => Math.round(l.caixa.w)).join(' e ')} px)`, COR.texto, 16);
      principais.push({ nome: 'título', ...m.titulo.bloco });
    }
    const leitura = uniao(m.textos.filter((t) => t.visivel && ['apoio', 'texto', 'legenda'].includes(t.papel)).map((t) => t.caixa));
    if (leitura) principais.push({ nome: 'texto', ...leitura });
    m.luzes.forEach((l) => svg.appendChild(no('ellipse', { cx: l.caixa.x + l.caixa.w / 2, cy: l.caixa.y + l.caixa.h / 2, rx: l.caixa.w / 2, ry: l.caixa.h / 2, fill: 'none', stroke: COR.luz, 'stroke-width': 1.5, 'stroke-dasharray': '3 9' })));
    // As bordas alinhadas (até 8 px de diferença) entre as peças principais: a linha que organiza a composição.
    const guia = (eixo) => {
      const pontos = principais.flatMap((p) => (eixo === 'x' ? [[p.x, p.nome], [p.x2, p.nome], [p.x + p.w / 2, p.nome]] : [[p.y, p.nome], [p.y2, p.nome]]));
      const usados = new Set();
      pontos.forEach(([v, nomeP], i) => {
        if (usados.has(i) || v < 20 || v > (eixo === 'x' ? W - 20 : H - 20)) return;
        const grupo = pontos.map(([v2, n2], k) => ({ v2, n2, k })).filter((o) => Math.abs(o.v2 - v) <= 8 && o.n2 !== nomeP);
        if (!grupo.length) return;
        grupo.forEach((o) => usados.add(o.k)); usados.add(i);
        if (eixo === 'x') lin(svg, v, 0, v, H, COR.guia, { 'stroke-width': 1.5 }); else lin(svg, 0, v, W, v, COR.guia, { 'stroke-width': 1.5 });
      });
    };
    guia('x'); guia('y');
    if (m.infinito) {
      if (m.slide > 1) etiqueta(svg, 8, 64, `divisa com o card ${m.slide - 1}`, '#fff', 14, true);
      if (m.slide < m.total) etiqueta(svg, W - 214, 64, `divisa com o card ${m.slide + 1}`, '#fff', 14, true);
    }
    const leg = [['fundo', COR.fundo], ['atrás do texto', COR.panorama], ['plano do foco', COR.foco], ['perto da lente', COR.perto], ['por cima de tudo', COR.acima], ['texto', COR.texto], ['alinhado', COR.guia], ['tracejado: desfocado', '#fff']];
    leg.forEach(([t, c], i) => etiqueta(svg, 8 + (i % 4) * 268, H - 10 - (i < 4 ? 30 : 0), t, c, 15, true));
  }

  // As margens: a do estilo, a tinta de cada texto e a distância até a borda.
  function margens(m) {
    const svg = tela(0.52), j = m.quadro, rs = m.regras || [], mg = m.margem;
    cartao(svg, m, 'margens');
    const ruim = (id) => rs.find((x) => x.alvo === id && /^texto-(colado|fora)|^titulo-em-bloco|^texto-pequeno/.test(x.id));
    ret(svg, j, 'rgba(255,255,255,.8)', m.editorial ? {} : { rx: 46 });
    ret(svg, { x: j.x + mg.x, y: j.y + mg.y, w: j.w - 2 * mg.x, h: j.h - 2 * mg.y }, COR.margem, { 'stroke-dasharray': '10 8', 'stroke-width': 1.5 });
    const origem = { estilo: 'do estilo.css', conferencia: 'do conteúdo', padrao: 'padrão (3% da janela)' }[mg.origem];
    const vis = m.textos.filter((t) => t.visivel);
    vis.forEach((t) => {
      const doT = m.titulo && m.titulo.ids.includes(t.id), cor = ruim(t.id) ? COR.ruim : COR.texto;
      if (doT) t.linhas.forEach((l) => ret(svg, l.caixa, cor, { 'stroke-width': 2.5 })); else ret(svg, t.caixa, cor, { 'stroke-dasharray': '4 4', 'stroke-width': 1.5 });
    });
    // As cotas: o texto mais perto de cada borda e, no título, as três margens dele.
    const feitas = new Set();
    const cotaDe = (t, lado) => {
      const k = `${lado}|${Math.round(t.caixa.x)}|${Math.round(t.caixa.y)}`;
      if (feitas.has(k)) return; feitas.add(k);
      const b = t.caixa, cy = Math.max(j.y + 20, Math.min(j.y2 - 20, b.y + b.h / 2)), cxm = Math.max(j.x + 20, Math.min(j.x2 - 20, b.x + b.w / 2));
      const alvo = lado === 'cima' || lado === 'baixo' ? mg.y : mg.x, d = t.margens[lado], ok = d >= alvo - Math.max(4, alvo * 0.06);
      if (lado === 'esquerda') cota(svg, j.x, cy, b.x, cy, `${Math.round(d)}`, ok);
      if (lado === 'direita') cota(svg, b.x2, cy, j.x2, cy, `${Math.round(d)}`, ok);
      if (lado === 'cima') cota(svg, cxm, j.y, cxm, b.y, `${Math.round(d)}`, ok);
      if (lado === 'baixo') cota(svg, cxm, b.y2, cxm, j.y2, `${Math.round(d)}`, ok);
    };
    if (m.titulo) {
      const T = { caixa: m.titulo.bloco, margens: m.titulo.margens };
      ['cima', 'esquerda', 'direita'].forEach((l) => cotaDe(T, l));
      m.titulo.vaos.forEach((v, i) => etiqueta(svg, m.titulo.bloco.x2 + 8, (m.titulo.linhas[i].caixa.y2 + m.titulo.linhas[i + 1].caixa.y) / 2 + 8, `entre linhas ${Math.round(v)}`, COR.texto, 15));
    }
    if (vis.length) for (const lado of ['esquerda', 'direita', 'cima', 'baixo']) {
      const t = vis.reduce((a, b) => (b.margens[lado] < a.margens[lado] ? b : a));
      if (t.margens[lado] <= 3 * (lado === 'cima' || lado === 'baixo' ? mg.y : mg.x)) cotaDe(t, lado);
    }
    // A letra de cada texto (o título já tem a sua etiqueta).
    vis.filter((t) => !(m.titulo && m.titulo.ids.includes(t.id))).forEach((t) => {
      const tx = `${Math.round(t.tam)} px`, larg = tx.length * 13 * 0.61 + 14, y = t.caixa.y + Math.min(t.caixa.h, 22);
      const livre = (x) => x >= 4 && x + larg <= W - 4 && !vis.some((o) => o !== t && x < o.caixa.x2 && x + larg > o.caixa.x && y - 18 < o.caixa.y2 && y + 5 > o.caixa.y);
      const x = [t.caixa.x2 + 6, t.caixa.x - larg - 6].find(livre);
      if (x !== undefined) etiqueta(svg, x, y, tx, rs.some((r) => r.alvo === t.id && r.id === 'texto-pequeno') ? COR.ruim : COR.texto, 13);
    });
    // O rodapé, de baixo para cima: o que as regras acusam, a margem cobrada e as linhas do título.
    const ruins = rs.filter((x) => /^texto-|^titulo-em-bloco|^legenda/.test(x.id));
    const rodape = ruins.slice(0, 4).map((x) => [`${x.nivel === 'erro' ? '✖' : '!'} ${x.texto}`.slice(0, 112), x.nivel === 'erro' ? COR.ruim : '#ffd24a']);
    if (!ruins.length) rodape.push(['✔ textos dentro da margem', COR.ok]);
    rodape.push([`margem cobrada: ${Math.round(mg.x)} x ${Math.round(mg.y)} px, ${origem} (a linha azul)`, COR.margem]);
    if (m.titulo) [...m.titulo.linhas].reverse().forEach((l, i, v) => rodape.push([`título${v.length > 1 ? `, linha ${v.length - i}` : ''}: ${Math.round(l.caixa.w)} x ${Math.round(l.caixa.h)} px · ${l.fonte.slice(0, 20)} ${Math.round(l.tam)}`, m.conf.tituloEmBloco && rs.some((x) => x.id === 'titulo-em-bloco') ? COR.ruim : COR.texto]));
    rodape.forEach(([tx, cor], i) => etiqueta(svg, 8, H - 12 - i * 28, tx, cor, 15, true));
  }

  // A luz: cada bola e cada ponto de luz, a vinheta, para onde cai cada sombra, o contorno e o que foi escurecido.
  function luz(m) {
    const svg = tela(0.6), j = m.quadro;
    cartao(svg, m, 'luz');
    ret(svg, j, 'rgba(255,255,255,.6)', m.editorial ? {} : { rx: 46 });
    let algo = false;
    if (m.vinheta) {
      const [px, py] = m.vinheta.centro.split(/\s+/).map((v) => parseFloat(v) / 100);
      const cx = j.x + j.w * (px || 0.5), cy = j.y + j.h * (Number.isFinite(py) ? py : 0.5), far = Math.max(cx - j.x, j.x2 - cx) * Math.SQRT2, fary = Math.max(cy - j.y, j.y2 - cy) * Math.SQRT2;
      svg.appendChild(no('ellipse', { cx, cy, rx: far * m.vinheta.de, ry: fary * m.vinheta.de, fill: 'none', stroke: '#c9a6ff', 'stroke-width': 2, 'stroke-dasharray': '12 8' }));
      etiqueta(svg, cx - 190, cy - fary * m.vinheta.de + 30, `vinheta: escurece daqui para fora, até ${Math.round(m.vinheta.forca * 100)}%`, '#c9a6ff', 15);
      algo = true;
    }
    if (m.cantos) { etiqueta(svg, j.x + 12, j.y + 90, `cantos desfocados: ${m.cantos.blur} px`, '#c9a6ff', 15); algo = true; }
    m.luzes.forEach((l) => {
      const cx = l.caixa.x + l.caixa.w / 2, cy = l.caixa.y + l.caixa.h / 2, quente = l.tipo !== 'bola';
      svg.appendChild(no('ellipse', { cx, cy, rx: l.caixa.w / 2, ry: l.caixa.h / 2, fill: quente ? 'rgba(255,170,60,.12)' : 'rgba(255,255,255,.07)', stroke: quente ? '#ffb347' : '#ffffff', 'stroke-width': 2, 'stroke-dasharray': '8 7' }));
      const a = ancora(l.caixa);
      etiqueta(svg, a.x - 110, a.y, `${{ bola: 'bola de luz', ponto: 'ponto de luz', fundo: 'luz de fundo' }[l.tipo]} · ${l.modo} · ${Math.round(l.op * 100)}%`, quente ? '#ffb347' : '#fff', 15);
      algo = true;
    });
    const es = elementosDoMapa(m).filter((e) => !e.fundo);
    // A direção em que a maioria das sombras cai: a que cai para o outro lado sai em vermelho.
    const soma = es.filter((e) => e.sombra).reduce((a, e) => ({ x: a.x + e.sombra.x, y: a.y + e.sombra.y }), { x: 0, y: 0 });
    es.forEach((e) => {
      const a = ancora(e.caixa);
      if (e.sombra) {
        const certo = e.sombra.x * soma.x + e.sombra.y * soma.y >= 0, k = Math.max(1.4, 60 / Math.max(1, Math.hypot(e.sombra.x, e.sombra.y)));
        lin(svg, a.x, a.y, a.x + e.sombra.x * k, a.y + e.sombra.y * k, certo ? '#fff' : COR.ruim, { 'stroke-width': 3, 'marker-end': `url(#mapa-seta-${certo ? 'b' : 'v'})` });
        etiqueta(svg, a.x + e.sombra.x * k + 8, a.y + e.sombra.y * k + 8, `sombra de ${e.arq.slice(0, 14)}: ${Math.round(e.sombra.x)},${Math.round(e.sombra.y)}${e.sombra.op ? ` · ${Math.round(e.sombra.op * 100)}%` : ''}`, certo ? '#fff' : COR.ruim, 15);
        algo = true;
      }
      const marcas = [e.contorno ? 'luz de contorno' : '', e.escurece ? 'sombra em degradê' : '', e.luz !== null && e.luz < 1 ? `escurecido ${e.luz}` : '', e.luz !== null && e.luz > 1 ? `clareado ${e.luz}` : '', e.sat !== null && e.sat !== 1 ? `cor ${e.sat > 1 ? '+' : ''}${Math.round((e.sat - 1) * 100)}%` : '', e.mistura ? `mistura ${e.mistura}` : ''].filter(Boolean);
      if (marcas.length) { contorno(svg, e, '#ffd24a', { 'stroke-dasharray': '3 6', 'stroke-width': 1.5 }); etiqueta(svg, a.x - 80, a.y + 30, `${e.arq.slice(0, 14)}: ${marcas.join(', ')}`, '#ffd24a', 15); algo = true; }
    });
    if (!algo) etiqueta(svg, 8, H - 12, 'sem luz, sombra nem vinheta neste card', '#fff', 16, true);
    else if (es.some((e) => e.sombra)) etiqueta(svg, 8, H - 12, 'a luz vem de um lugar só: as sombras caem todas para o mesmo lado (a que foge sai em vermelho)', '#fff', 15, true);
  }

  // Profundidade e desfoque: a peça fica escura e cada elemento vira um cinza, na ordem em que é pintado.
  function profundidade(m, modo) {
    const slide = oSlide(), raiz = document.createElement('div');
    raiz.className = 'mapa-camada';
    raiz.innerHTML = '<div class="mapa-veu"></div>';
    const cinzaDe = (e) => (modo === 'desfoque' ? 1 - Math.min(1, e.blur / 36) * 0.8 : 0.3 + 0.7 * (0.5 + 0.5 * Math.max(-1, Math.min(1, e.zMapa))));
    const rotulos = [];
    elementosDoMapa(m).filter((e) => !e.fundo).forEach((e) => {
      const g = cinzaDe(e), pai = e.el.offsetParent || slide, cp = caixa(pai);
      // O molde fica no mesmo lugar do original: uma caixa igual à de quem o segura e, se ele mora na janela, o
      // recorte dela por fora.
      let onde = raiz;
      const jan = e.el.closest('.janela');
      if (jan) {
        const cj = caixa(jan), dentro = document.createElement('div');
        dentro.className = 'mapa-dentro';
        dentro.style.cssText = `left:${cj.x}px;top:${cj.y}px;width:${cj.w}px;height:${cj.h}px;border-radius:${getComputedStyle(jan).borderRadius}`;
        raiz.appendChild(dentro);
        onde = dentro; cp.x -= cj.x; cp.y -= cj.y;
      }
      const base = document.createElement('div');
      base.style.cssText = `position:absolute;left:${cp.x}px;top:${cp.y}px;width:${cp.w}px;height:${cp.h}px`;
      let molde;
      if (e.vidro) {
        molde = document.createElement('div');
        molde.style.cssText = `position:absolute;left:${e.el.style.left};top:${e.el.style.top};width:${e.el.style.width};height:${e.el.style.height};transform:${e.el.style.transform};border-radius:${e.el.style.borderRadius};background:rgb(${Array(3).fill(Math.round(255 * g)).join(',')})`;
      } else {
        molde = e.el.cloneNode(true);
        molde.removeAttribute('data-mapa-id');
        molde.querySelectorAll('.escurece').forEach((x) => x.remove());
        molde.querySelectorAll('*').forEach((x) => { if (x.style && x.style.filter) x.style.filter = 'none'; });
        molde.style.filter = `brightness(0) invert(${g.toFixed(2)})`;
        molde.style.opacity = 1; molde.style.mixBlendMode = 'normal';
      }
      base.appendChild(molde); onde.appendChild(base);
      const a = ancora(e.caixa);
      const texto = modo === 'desfoque' ? `${e.arq.slice(0, 14)}: ${e.blur ? `desfoque ${e.blur}` : 'nítido'}${e.rastro ? ` · rastro ${e.rastro.px}` : ''}` : `${e.arq.slice(0, 14)}: z ${e.z !== null ? e.z : `${e.zMapa} (sem z no conteúdo)`}${e.blur ? ` · desfoque ${e.blur}` : ''}${e.sombra ? ' · sombra' : ''}`;
      rotulos.push({ x: a.x, y: a.y, texto });
    });
    slide.appendChild(raiz);
    const postos = [];
    const rotulo = (x, y, texto, classe = '') => {
      const el = document.createElement('div');
      el.className = `mapa-rotulo ${classe}`; el.textContent = texto;
      raiz.appendChild(el);
      const w = el.offsetWidth, h = el.offsetHeight;
      let px = Math.max(6, Math.min(W - w - 6, x - w / 2)), py = Math.max(6, Math.min(H - h - 6, y - h / 2));
      const livre = (y) => y >= 2 && y + h <= H - 2 && !postos.some((p) => px < p.x2 && px + w > p.x && y < p.y2 && y + h > p.y);
      const y0 = py;
      for (let k = 0; k < 20 && !livre(py); k++) py = y0 + (k % 2 ? -1 : 1) * (Math.floor(k / 2) + 1) * (h + 4);
      postos.push({ x: px, y: py, x2: px + w, y2: py + h });
      el.style.left = `${px}px`; el.style.top = `${py}px`;
    };
    rotulo(0, 0, `card ${m.slide}/${m.total} · ${modo}`, 'legenda');
    rotulo(W / 2, H - 24, modo === 'desfoque' ? 'branco = nítido · escuro = muito desfocado · o texto fica no foco' : 'mais claro = mais perto da lente · cinza médio = o plano do foco (o do texto) · escuro = fundo', 'legenda');
    rotulos.forEach((r) => rotulo(r.x, r.y, r.texto));
    if (!rotulos.length) rotulo(W / 2, H / 2, 'nenhum elemento neste card', 'legenda');
    return Promise.all([...raiz.querySelectorAll('img')].map((i) => (i.decode ? i.decode().catch(() => null) : null)));
  }

  // ------------------------------------------------------------------ a entrada
  async function depois() {
    if (!ATIVO) return;
    const slide = oSlide();
    if (!slide) return;
    await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = r; i.onerror = r; }))));
    estilos();
    slide.querySelectorAll('.mapa-camada').forEach((e) => e.remove());
    const m = medir();
    if (!m) return;
    ATUAL = { ...m, regras: regras(m) };
    window.MEDIDAS = limpo(ATUAL);
    if (MAPA === 'texto' || MAPA === 'elementos') so(MAPA); else if (MAPA) await desenhar(MAPA);
  }
  // Desenha um mapa com as medidas que estão guardadas (o exportador chama um depois do outro, na mesma página).
  async function desenhar(nomeMapa) {
    const slide = oSlide();
    if (!slide || !ATUAL) return;
    slide.querySelectorAll('.mapa-camada').forEach((e) => e.remove());
    slide.classList.add('com-mapa');
    await document.fonts.load("600 16px 'JetBrains Mono'").catch(() => null);
    postas = [];
    if (nomeMapa === 'construcao') construcao(ATUAL);
    if (nomeMapa === 'margens') margens(ATUAL);
    if (nomeMapa === 'luz') luz(ATUAL);
    if (nomeMapa === 'profundidade' || nomeMapa === 'desfoque') await profundidade(ATUAL, nomeMapa);
  }

  window.MEDIR = () => { const m = medir(); return m ? limpo({ ...m, regras: regras(m) }) : null; };
  window.MAPAS = { ativo: ATIVO, mapa: MAPA, depois, so, deslocar, ajustar, desenhar, regras, padrao: PADRAO };
})();
