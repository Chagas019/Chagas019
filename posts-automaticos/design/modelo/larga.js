// larga.js: a TELA LARGA do modelo (o carrossel infinito) e os elementos de profundidade.
//
// O carrossel infinito é uma tela só, larga, cortada em fatias de 1080 px. O que está nela continua de um card para o
// outro e a emenda casa no pixel, porque cada card desenha a mesma tela com a mesma conta e mostra só a sua fatia.
// Este arquivo é chamado pelo modelo.js depois que o slide é montado (window.LARGA.aplicar) e põe as camadas novas no
// lugar. Conteúdo sem nenhuma destas opções sai igual a antes: nada é acrescentado ao slide.
//
// NO CONTEÚDO (ao lado de slides: [...], não dentro de um slide), em coordenadas da TELA LARGA: x vai de 0 a 1080 vezes
// o número de cards (o card k começa em (k - 1) * 1080; a divisa entre o card 1 e o 2 é x = 1080) e y vai de 0 a 1350.
//   panorama:  [...]   a cena contínua por dentro dos cards, ATRÁS do conteúdo (por cima do fundo).
//   travessia: [...]   o que atravessa de um card para o outro, NA FRENTE do conteúdo. Com acima: true, por cima de
//                      tudo (até dos micro textos e do acabamento); só a textura da etapa 5 fica por cima.
// Slide que não quer: semPanorama: true ou semTravessia: true.
//
// CADA ITEM das duas listas é um destes:
//   Imagem ou forma  { arq (imagem; só o nome procura em imagens/) ou svg ('<svg viewBox=...>...</svg>', a forma em
//                      código), x, y, w, h, rot, espelho, z, blur, luz, sat, matiz, op, mistura, sombra, contorno,
//                      escurece, rastro, limpar }
//       z         a distância: -1 (fundo, longe) ... 0 (o plano do foco, o do texto) ... 1 (colado na lente). O
//                 desfoque sai dele, com a mesma conta para todos: 0,35 = 6 px; 0,6 = 14; 0,9 = 30; no fundo, -1 = 10.
//                 blur: N manda no desfoque na mão.
//       luz, sat, matiz   a cor do elemento para ele entrar na cena: brilho (1 = igual), saturação (1 = igual) e
//                 giro do matiz em graus. O que está desfocado no fundo fica mais escuro (luz abaixo de 1).
//       limpar    true = passa o recorte limpo (fecha furinhos e come 1 px da borda do recorte), como no assunto.
//       sombra    não tem por padrão. true = a sombra pela distância (só para o que está perto de uma superfície);
//                 { x, y, blur, op } muda. O que voa no ar ou sai pela borda fica sem.
//       contorno  '#cor': a luz de contorno na borda (o contraluz).
//       mistura   o modo de mesclagem ('multiply', 'screen', 'overlay'...). No panorama mistura com o fundo.
//       escurece  a sombra em degradê por cima do próprio elemento, só onde ele é opaco: true ou { de: 'baixo' |
//                 'cima' | 'esquerda' | 'direita' | graus | 'bordas', forca, ate, centro, y0, y1 }.
//       rastro    o desfoque num eixo só, de quem passou voando: { px, angulo }.
//   Aviso fora de foco  { vidro: true, x, y, w, h, rot, raio, titulo, texto, icone, iconeFundo, tom: 'claro' |
//                      'escuro', fundo, tinta, desfoque (o do que está atrás, 16), borda (a moleza da borda, 26),
//                      dentro (o desfoque do conteúdo, 6), brilho, op }
//       Uma placa perto da lente, inteira fora de foco: a borda some, o conteúdo fica borrado (dá para adivinhar, não
//       é para ler) e o que está ATRÁS dela borra junto. icone: um '<svg ...>', um emoji ou o caminho de uma imagem
//       (sem icone, não tem ícone). O desfoque do fundo só aparece onde há o que desfocar: ponha a ponta dela por cima
//       de uma caixa, de uma foto ou de um texto. Ela fica inteira num card (encostada na divisa, sem atravessar).
//   Bola de luz      { halo: true, x, y (o centro), d (o diâmetro), cor (o centro), borda (a cor em volta), blur, op,
//                      mistura: 'screen' | 'overlay' | 'soft-light' | 'color-dodge' }
//   Ponto de luz     { luz: true, x, y (o centro), r (o raio do núcleo; o brilho vai até 5 vezes ele), blur, cor, op,
//                      mistura }   ('screen' por padrão; em fundo claro a luz some: use mistura: 'normal')
//   Na travessia, a bola e o ponto de luz vão para uma camada de luz por cima do conteúdo e acendem o que está embaixo.
//   A luz ATRÁS de um elemento vai no panorama.
//
// NO SLIDE (em coordenadas do slide, 1080 x 1350):
//   vinheta:   { forca, de, centro, cor, mistura }   escurece o fundo e o panorama para as bordas (de: onde começa,
//              de 0 a 1; centro: '50% 50%'). O texto e o que está na frente não escurecem.
//   cantos:    { blur, de }                          desfoque nos cantos: o fundo, a palavra e o assunto desfocam do
//              meio para fora; o texto da frente continua nítido.
//   anotacoes: [{ texto, x, y, rot, tam, fonte, cor, op, blur, mistura, larg, alinha, seta, atras }]
//              o recado à mão, pequeno e discreto. A fonte vem de fonte: 'Nome' ou da variável --ed-fonte-anotacao do
//              estilo.css (sem as duas, Caveat). atras: true = atrás da palavra e do assunto.
//
// ETAPAS: na 1 (o mínimo) as imagens entram sem desfoque e sem sombra, e não há aviso, luz, vinheta, cantos nem
// anotação. Da 3 em diante, tudo. Não há movimento aqui: é imagem parada.
(function () {
  const CARD = 1080;
  const listaDe = (v) => (Array.isArray(v) ? v : v ? [v] : []);
  const SEM_UNIDADE = new Set(['lineHeight', 'opacity', 'zIndex', 'fontWeight', 'flex']);
  const estilo = (o = {}) => Object.entries(o)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}:${typeof v === 'number' && !SEM_UNIDADE.has(k) ? `${v}px` : v}`).join(';');
  // A mesma regra do modelo.js: só o nome do arquivo procura em ../imagens/; caminho ou link vale como está.
  const caminho = (arq) => (/^(https?:|data:|\.{1,2}\/|\/|[a-zA-Z]:)/.test(arq) || arq.includes('/') ? arq : `../imagens/${arq}`);
  // A forma em código (svg: '<svg ...>') vira uma imagem: ganha tudo o que a imagem tem (desfoque, cor, giro, sombra).
  const svgUri = (svg) => {
    let txt = String(svg).trim();
    if (!/xmlns=/.test(txt)) txt = txt.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(txt).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29')}`;
  };
  const origem = (t) => {
    if (t.svg) return svgUri(t.svg);
    if (t.arq) return caminho(t.arq);
    throw new Error('um item do panorama ou da travessia está sem arq (imagem) e sem svg (forma em código)');
  };
  const ehLuz = (t) => !!t.halo || t.luz === true;

  // ---------------------------------------------------------------- cor, distância e filtro de cada elemento
  const corDe = (t) => [
    t.matiz ? `hue-rotate(${t.matiz}deg)` : '',
    t.sat !== undefined && t.sat !== 1 ? `saturate(${t.sat})` : '',
    typeof t.luz === 'number' && t.luz !== 1 ? `brightness(${t.luz})` : '',
  ].filter(Boolean);
  // z vira desfoque (e a sombra, se pedida, muda com ele: quanto mais longe da superfície, mais deslocada, maior e
  // mais fraca; no fundo não há sombra). A mesma conta para todos os elementos.
  function comProfundidade(t) {
    if (t.z === undefined) return t;
    const z = Math.max(-1, Math.min(1, Number(t.z) || 0));
    const blur = t.blur ?? Math.round(z > 0 ? 30 * z * z + 6 * z : -10 * z);
    const sombra = !t.sombra || z < 0 ? false
      : (typeof t.sombra === 'object' ? t.sombra : { x: Math.round(18 + 150 * z), y: Math.round(26 + 190 * z), blur: Math.round(26 + 110 * z), op: Math.max(0.12, Math.round((0.42 - 0.26 * z) * 100) / 100) });
    return { ...t, z, blur, sombra, comZ: true };
  }
  function filtroDe(t, etapa) {
    // limpar: true = o recorte limpo do modelo.html (fecha furinhos e come 1 px da borda). É base, vale em toda etapa.
    const f = t.limpar ? ['url(#recorte)'] : [];
    if (etapa < 3) return [...f, ...corDe(t)].join(' ') || 'none';
    if (t.blur) f.push(`blur(${t.blur}px)`);
    if (t.contorno) f.push(`drop-shadow(0 0 3px ${t.contorno})`, `drop-shadow(0 0 26px color-mix(in srgb, ${t.contorno} 44%, transparent))`);
    if (t.sombra) {
      const p = { x: 22, y: 34, blur: 38, op: 0.42, ...(typeof t.sombra === 'object' ? t.sombra : {}) };
      // A sombra de contato (curta e escura) só no que encosta na superfície; o que está acima dela fica só com a larga.
      if (!t.comZ || t.z <= 0.05) f.push(`drop-shadow(0 4px 5px rgba(0,0,0,${Math.min(0.6, p.op + 0.1)}))`);
      f.push(`drop-shadow(${p.x}px ${p.y}px ${p.blur}px rgba(0,0,0,${p.op}))`);
    }
    return [...f, ...corDe(t)].join(' ') || 'none';
  }

  // ---------------------------------------------------------------- as peças
  const DIRECAO = { baixo: 0, esquerda: 90, cima: 180, direita: 270 };
  // O que cada elemento é (data-*): serve para conferir a peça depois (a distância, o desfoque, a camada).
  const dados = (t, camada, largura) => {
    const nome = t.svg ? 'forma' : String(t.arq || '').split('/').pop().replace(/\.\w+$/, '');
    return ` data-arq="${nome}" data-camada="${camada}" data-z="${t.z ?? ''}" data-blur="${t.blur || 0}"`
      + (t.sombra && typeof t.sombra === 'object' ? ` data-sombra="${t.sombra.x},${t.sombra.y},${t.sombra.blur},${t.sombra.op}"` : '')
      + (t.sat !== undefined ? ` data-sat="${t.sat}"` : '') + (typeof t.luz === 'number' ? ` data-luz="${t.luz}"` : '')
      + (t.rastro ? ` data-rastro="${t.rastro.px ?? 10},${t.rastro.angulo || 0}"` : '')
      + (t.fundo || (camada === 'panorama' && (t.w || largura) >= 2000) ? ' data-fundo="1"' : '')
      + (t.contorno ? ' data-contorno="1"' : '') + (t.escurece ? ' data-escurece="1"' : '')
      + (t.mistura ? ` data-mistura="${t.mistura}"` : '') + ((t.blur || 0) >= 16 || t.mistura ? ' data-suave="1"' : '');
  };

  function elemento(t, left, top, classe, camada, ctx) {
    const url = origem(t);
    const espelho = t.espelho ?? t.espelhar;
    const giro = t.rot || espelho ? `rotate(${t.rot || 0}deg)${espelho ? ' scaleX(-1)' : ''}` : undefined;
    const caixa = { left, top, width: t.w || ctx.largura, height: t.h };
    const resto = { opacity: t.op, mixBlendMode: t.mistura };
    const filtro = filtroDe(t, ctx.etapa);
    const d = dados(t, camada, ctx.largura);
    if (ctx.etapa < 3 || (!t.escurece && !t.rastro)) return `<img class="${classe}" src="${url}" alt=""${d} style="${estilo({ ...caixa, transform: giro, filter: filtro, ...resto })}">`;
    // Em grupo: a imagem e, por cima, a sombra em degradê recortada no próprio elemento (a máscara é a imagem dele).
    const e = t.escurece && { de: 'baixo', forca: 0.85, ate: 0.8, ...(t.escurece === true ? {} : t.escurece) };
    const alvo = e ? (typeof e.de === 'number' ? e.de : DIRECAO[e.de] ?? 0) : 0;
    const local = espelho ? (t.rot || 0) - alvo : alvo - (t.rot || 0); // a direção é a da tela, mesmo com o elemento girado
    // Com y0 e y1 (alturas no slide: escuro em y0, limpo em y1), o degradê é medido no slide e não na caixa da peça:
    // serve para a peça girada que só mostra a ponta. Quem acerta é ajustarEscurece(), quando a imagem carrega.
    const naTela = e && e.y0 !== undefined ? ` data-y0="${e.y0}" data-y1="${e.y1 ?? 0}" data-forca="${e.forca}" data-rot="${t.rot || 0}" data-espelho="${espelho ? 1 : 0}"` : '';
    // de: 'bordas' = a vinheta no próprio elemento: limpo no centro até a fração `ate`, escurecendo até as bordas.
    const degrade = e && e.de === 'bordas'
      ? `radial-gradient(ellipse farthest-corner at ${e.centro || '50% 45%'}, rgba(0,0,0,0) ${Math.round((t.escurece.ate ?? 0.35) * 100)}%, rgba(0,0,0,${e.forca}) 100%)`
      : e ? `linear-gradient(${local}deg, rgba(0,0,0,${e.forca}) 0%, rgba(0,0,0,0) ${Math.round(e.ate * 100)}%)` : '';
    const dentro = `<img src="${url}" alt="" style="display:block;width:100%${t.h ? ';height:100%' : ''}">${e ? `<div class="escurece"${naTela} style="background:${degrade};-webkit-mask-image:url('${url}');mask-image:url('${url}')"></div>` : ''}`;
    if (!t.rastro) return `<div class="${classe} grupo"${d} style="${estilo({ ...caixa, transform: giro, filter: filtro, ...resto })}">${dentro}</div>`;
    // O rastro: o desfoque só num eixo. O grupo gira para o eixo cair na direção do voo e a imagem desgira por dentro.
    const r = { px: 10, angulo: 0, ...t.rastro };
    ctx.rastros.add(r.px);
    return `<div class="${classe} grupo"${d} style="${estilo({ ...caixa, transform: `rotate(${r.angulo}deg)`, filter: `url(#lg-rastro-${r.px})`, ...resto })}"><div style="position:relative;transform:rotate(${(t.rot || 0) - r.angulo}deg)${espelho ? ' scaleX(-1)' : ''};filter:${filtro}">${dentro}</div></div>`;
  }

  // O aviso fora de foco. Três partes: a placa de fora (posição e giro), o FUNDO (uma folha sem filhos: é ela que
  // desfoca o que está atrás e tem a borda que some, por uma máscara de dois degradês cruzados) e, ao lado dela, o
  // CONTEÚDO borrado. O desfoque de fundo com máscara só funciona numa folha sem filhos: por isso o conteúdo é irmão.
  const TOM = {
    claro: { fundo: 'linear-gradient(140deg, rgba(255,255,255,.66) 0%, rgba(255,255,255,.42) 55%, rgba(255,255,255,.52) 100%)', tinta: '#1d1b19', icone: 'rgba(0,0,0,.08)', brilho: 1.04 },
    escuro: { fundo: 'linear-gradient(140deg, rgba(22,22,24,.56) 0%, rgba(22,22,24,.38) 55%, rgba(22,22,24,.46) 100%)', tinta: '#ffffff', icone: 'rgba(255,255,255,.16)', brilho: 0.92 },
  };
  const ehImagem = (v) => /^(data:image|https?:|\.{1,2}\/|\/)/.test(v) || /\.(png|jpe?g|webp|gif|svg|avif)$/i.test(v);
  function vidro(t, left, top, classe, camada) {
    const tom = TOM[t.tom] || TOM.claro;
    const temTexto = !!(t.titulo || t.texto);
    const w = t.w || 420, h = t.h || (temTexto ? Math.round(w * 0.3) : w);
    const raio = t.raio ?? Math.round(Math.min(w, h) * 0.3), mole = t.borda ?? 26, desf = t.desfoque ?? 16, op = t.op ?? 1;
    // A máscara: dois degradês cruzados (um deitado, um em pé; vale onde os dois valem), cada um subindo de 0 a 1 em
    // curva suave nos `mole` px de cada ponta. Subida em linha reta deixa um quadrado visível dentro da placa.
    // Para o canto sair redondo, mais um par cruzado, na diagonal, que apara as quatro quinas na medida do `raio`.
    const PASSOS = 8;
    const sobe = Array.from({ length: PASSOS + 1 }, (_, k) => k / PASSOS).map((p) => [p * p * (3 - 2 * p), p]);
    const some = (g, de, ate) => `linear-gradient(${g}deg, ${sobe.map(([a, p]) => `rgba(0,0,0,${a.toFixed(3)}) ${(de + p * (ate - de)).toFixed(1)}px`).join(', ')}, ${sobe.slice().reverse().map(([a, p]) => `rgba(0,0,0,${a.toFixed(3)}) calc(100% - ${(de + p * (ate - de)).toFixed(1)}px)`).join(', ')})`;
    const quina = 0.207 * mole + 0.414 * raio; // onde a quina começa a aparecer, medido na diagonal a partir do canto
    const mascara = [some(90, 0, mole), some(180, 0, mole), ...(raio > mole * 0.3 ? [some(45, quina, quina + mole), some(135, quina, quina + mole)] : [])].join(', ');
    // O canto do fundo nunca passa de metade da borda mole: canto maior que isso deixaria o arco dele à vista (uma
    // borda nítida). Quem arredonda a placa é a própria máscara.
    const canto = Math.min(raio, Math.round(mole / 2));
    const atras = `blur(${desf}px) brightness(${t.brilho ?? tom.brilho}) saturate(1.3)`;
    const lado = Math.round(h * (temTexto ? 0.56 : 0.6));
    const azulejo = `flex:none;width:${lado}px;height:${lado}px;border-radius:${Math.round(lado * 0.26)}px;overflow:hidden;display:grid;place-items:center`;
    const fundoIcone = t.iconeFundo === false ? 'none' : (t.iconeFundo || tom.icone);
    const ic = t.icone ? String(t.icone).trim() : '';
    const icone = !ic ? ''
      : ic.startsWith('<') ? `<div class="vidro-icone" style="${azulejo};background:${fundoIcone}"><div style="width:66%;height:66%;display:grid;place-items:center">${ic}</div></div>`
        : ehImagem(ic) ? `<div class="vidro-icone" style="${azulejo}"><img src="${caminho(ic)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block"></div>`
          : `<div class="vidro-icone" style="${azulejo};background:${fundoIcone};font-size:${Math.round(lado * 0.56)}px;line-height:1">${ic}</div>`;
    const linhas = temTexto ? `<div style="min-width:0;display:flex;flex-direction:column;gap:${Math.round(h * 0.05)}px;white-space:nowrap">${t.titulo ? `<b style="font-weight:700;font-size:${Math.round(h * 0.22)}px;line-height:1">${t.titulo}</b>` : ''}${t.texto ? `<span style="font-weight:400;font-size:${Math.round(h * 0.17)}px;line-height:1;opacity:.86">${t.texto}</span>` : ''}</div>` : '';
    // A opacidade vai nas duas partes de dentro, nunca na placa: opacidade na placa desliga o desfoque do fundo.
    return `<div class="${classe} placa-fora-de-foco" data-arq="vidro" data-camada="${camada}" data-z="${t.z ?? ''}" data-blur="${desf}" data-suave="1" style="${estilo({ left, top, width: w, height: h, transform: t.rot ? `rotate(${t.rot}deg)` : undefined, borderRadius: raio })}">`
      + `<div class="vidro-fundo" style="border-radius:${canto}px;opacity:${op};background:${t.fundo || tom.fundo};-webkit-backdrop-filter:${atras};backdrop-filter:${atras};-webkit-mask-image:${mascara};mask-image:${mascara}"></div>`
      + `<div class="vidro-dentro" style="opacity:${op};color:${t.tinta || tom.tinta};gap:${Math.round(h * 0.16)}px;padding:0 ${Math.round(h * (temTexto ? 0.2 : 0))}px;justify-content:${temTexto ? 'flex-start' : 'center'};filter:blur(${t.dentro ?? 6}px)">${icone}${linhas}</div></div>`;
  }

  // A bola de luz: uma bola desfocada na cor da cena, com o centro mais claro, em modo tela (ou sobrepor), com pouca
  // opacidade. `cor` é o centro; `borda`, a cor em volta dele.
  const bola = (t, x, y, isolada) => {
    const d = t.d || 900, cor = t.cor || '#ffffff';
    return `<div class="halo-luz" data-modo="${t.mistura || 'screen'}" data-op="${t.op ?? 0.5}" style="${estilo({ left: x - d / 2, top: y - d / 2, width: d, height: d, opacity: t.op ?? 0.5, filter: t.blur ? `blur(${t.blur}px)` : undefined, mixBlendMode: isolada ? undefined : (t.mistura || 'screen'), background: t.borda ? `radial-gradient(circle, ${cor} 0%, ${t.borda} 42%, transparent 70%)` : `radial-gradient(circle, ${cor} 0%, transparent 68%)` })}"></div>`;
  };
  // O ponto de luz: o núcleo quase branco, a cor em volta e o brilho que some até a borda (o raio do núcleo é 1/10 do
  // quadrado). No plano do foco, núcleo nítido (sem blur); perto da lente, grande e desfocado; no fundo, pequeno,
  // desfocado e mais fraco.
  const ponto = (t, x, y, isolada) => {
    const r = t.r || 6, d = r * 10, cor = t.cor || '#fff2cc';
    const tom = (p) => `color-mix(in srgb, ${cor} ${p}%, transparent)`;
    const fundo = `radial-gradient(circle, color-mix(in srgb, ${cor} 28%, #fff) 0 6%, ${tom(95)} 10%, ${tom(58)} 18%, ${tom(24)} 30%, ${tom(8)} 42%, transparent 50%)`;
    return `<div class="ponto-luz" data-r="${r}" data-op="${t.op ?? 1}" style="${estilo({ left: x - d / 2, top: y - d / 2, width: d, height: d, opacity: t.op ?? 1, filter: t.blur ? `blur(${t.blur}px)` : undefined, mixBlendMode: isolada ? undefined : (t.mistura || 'screen'), background: fundo })}"></div>`;
  };
  const luzDe = (t, x, y, isolada) => (t.halo ? bola(t, x, y, isolada) : ponto(t, x, y, isolada));

  // ---------------------------------------------------------------- o que é do slide
  const SETAS = { direita: 0, baixo: 90, esquerda: 180, cima: 270 };
  const anotacao = (a, j) => {
    const tam = a.tam || 34;
    const seta = a.seta !== undefined ? `<svg viewBox="0 0 120 60" width="${Math.round(tam * 2.1)}" style="display:block;margin:6px 0 0 18px;transform:rotate(${typeof a.seta === 'number' ? a.seta : SETAS[a.seta] ?? 0}deg);overflow:visible"><path d="M6 40c26-22 58-26 96-14M84 12l20 14-22 12" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>` : '';
    return `<div class="anotacao${a.atras ? ' atras' : ''}"${a.mistura ? '' : ' data-auto="1"'} style="${estilo({ left: a.x - j, top: a.y - j, width: a.larg, fontFamily: a.fonte ? `'${a.fonte}', cursive` : undefined, fontSize: tam, color: a.cor, opacity: a.op ?? 0.4, filter: `blur(${a.blur ?? 0.6}px)`, mixBlendMode: a.mistura, textAlign: a.alinha, transform: a.rot ? `rotate(${a.rot}deg)` : undefined })}">${String(a.texto).split('\n').join('<br>')}${seta}</div>`;
  };
  const vinheta = (v) => {
    const fim = `color-mix(in srgb, ${v.cor || '#000'} ${Math.round((v.forca ?? 0.7) * 100)}%, transparent)`;
    return `<div class="vinheta" style="background:radial-gradient(ellipse farthest-corner at ${v.centro || '50% 50%'}, transparent ${Math.round((v.de ?? 0.4) * 100)}%, ${fim} 100%)${v.mistura ? `;mix-blend-mode:${v.mistura}` : ''}"></div>`;
  };
  const cantos = (c) => `<div class="cantos" style="--cantos-blur:${c.blur ?? 7}px;--cantos-de:${Math.round((c.de ?? 0.58) * 100)}%"></div>`;

  // A sombra em degradê medida no slide (escurece: { y0, y1 }): acha o centro da peça e escreve o degradê com as
  // paradas em px, na direção que, depois do giro da peça, fica na vertical do slide.
  function ajustarEscurece(el) {
    const w = el.offsetWidth, h = el.offsetHeight, g = el.closest('.grupo');
    if (!w || !h || !g) return;
    const r = g.getBoundingClientRect(), cy = r.top + r.height / 2;
    const rot = Number(el.dataset.rot) || 0, y0 = Number(el.dataset.y0), y1 = Number(el.dataset.y1), sobe = y1 < y0;
    const alvo = sobe ? 0 : 180, a = el.dataset.espelho === '1' ? rot - alvo : alvo - rot, rad = (a * Math.PI) / 180;
    const L = Math.abs(w * Math.sin(rad)) + Math.abs(h * Math.cos(rad));
    const p = (y) => Math.round(L / 2 + (sobe ? cy - y : y - cy));
    el.style.background = `linear-gradient(${a}deg, rgba(0,0,0,${el.dataset.forca}) ${p(y0)}px, rgba(0,0,0,0) ${p(y1)}px)`;
  }

  // ---------------------------------------------------------------- põe tudo no slide já montado
  // C = o conteúdo (window.CARROSSEL), n = o número do slide, etapa = 1, 3 ou 5, janela = a margem da janela do estilo
  // clássico em px (0 no editorial e quando a janela está desligada).
  function aplicar({ C, n, etapa = 5, janela = 0 }) {
    const slide = document.querySelector('#raiz .slide');
    if (!slide || !C) return;
    const s = (C.slides || [])[n - 1] || {};
    const editorial = slide.classList.contains('ed');
    const dentro = slide.querySelector('.janela') || slide; // no clássico, as camadas de trás moram dentro da janela
    const c0 = dentro.querySelector('.c0'), c2 = dentro.querySelector('.c2');
    if (!c0 || !c2) return;
    const j = editorial ? 0 : janela;
    const dx = (n - 1) * CARD;
    const ctx = { etapa, largura: CARD * ((C.slides || []).length || 1), rastros: new Set() };
    const efeitos = etapa >= 3;

    const peca = (t, camada, jx) => {
      const x = (t.x || 0) - dx - jx, y = (t.y || 0) - jx;
      const classe = camada === 'panorama' ? 'panorama' : 'travessa';
      if (ehLuz(t)) return efeitos ? luzDe(t, x, y, false) : '';
      if (t.vidro) return efeitos ? vidro(t, x, y, classe, camada) : '';
      return elemento(comProfundidade(t), x, y, classe, camada, ctx);
    };

    // 1. O panorama: no fim da camada 0, por cima do fundo e atrás de todo o resto.
    const panorama = s.semPanorama ? '' : listaDe(C.panorama).map((t) => peca(t, 'panorama', j)).join('');
    if (panorama) c0.insertAdjacentHTML('beforeend', panorama);
    // 2. A vinheta: logo depois do fundo e do panorama (atrás da palavra, do assunto e do texto).
    if (s.vinheta && efeitos) c0.insertAdjacentHTML('afterend', vinheta(s.vinheta));
    // 3. As anotações e o desfoque dos cantos: depois do assunto, atrás do texto da frente.
    const notas = efeitos ? listaDe(s.anotacoes).map((a) => anotacao(a, j)).join('') : '';
    c2.insertAdjacentHTML('afterend', `${notas}${s.cantos && efeitos ? cantos(s.cantos) : ''}`);

    // 4. A travessia: por cima do conteúdo (e, com acima, por cima do acabamento). As luzes vão para camadas de luz,
    //    uma por modo de mesclagem: a camada inteira se mistura com o que está embaixo dela.
    const todas = s.semTravessia ? [] : listaDe(C.travessia);
    const pecas = todas.filter((t) => !ehLuz(t));
    const frente = pecas.filter((t) => !t.acima).map((t) => peca(t, 'travessia', 0)).join('');
    const acima = pecas.filter((t) => t.acima).map((t) => peca(t, 'acima', 0)).join('');
    const luzes = efeitos ? todas.filter(ehLuz) : [];
    const grupos = [...new Set(luzes.map((t) => `${t.acima ? 1 : 0}|${t.mistura || 'screen'}`))];
    const camadasDeLuz = grupos.map((g) => {
      const [porCima, modo] = g.split('|');
      const jl = porCima === '1' ? 0 : j; // a luz comum fica presa na janela; a que passa por cima de tudo, não
      const html = luzes.filter((t) => `${t.acima ? 1 : 0}|${t.mistura || 'screen'}` === g).map((t) => luzDe(t, (t.x || 0) - dx - jl, (t.y || 0) - jl, true)).join('');
      return `<div class="camada c-luz${porCima === '1' ? ' acima' : ''}" style="mix-blend-mode:${modo}">${html}</div>`;
    }).join('');
    const defs = ctx.rastros.size ? `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${[...ctx.rastros].map((px) => `<filter id="lg-rastro-${px}" x="-80%" y="-80%" width="260%" height="260%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${px} 0"/></filter>`).join('')}</defs></svg>` : '';
    if (defs) slide.insertAdjacentHTML('afterbegin', defs);
    slide.insertAdjacentHTML('beforeend', `${frente ? `<div class="camada c-trav">${frente}</div>` : ''}${camadasDeLuz}${acima ? `<div class="camada c-trav acima">${acima}</div>` : ''}`);
    // Com travessia, a textura e a margem são as mesmas em todos os cards (senão a emenda aparece na divisa).
    if (frente || acima || camadasDeLuz) slide.classList.add('larga');

    // A anotação sem `mistura` escolhe sozinha: tinta escura (fundo claro) multiplica; tinta clara (fundo escuro), tela.
    slide.querySelectorAll('.anotacao[data-auto]').forEach((el) => {
      const cor = getComputedStyle(el).color;
      const v = (cor.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number).map((x) => (cor.startsWith('color(') ? x * 255 : x));
      el.style.mixBlendMode = (0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]) / 255 > 0.55 ? 'screen' : 'multiply';
    });
    slide.querySelectorAll('.escurece[data-y0]').forEach((el) => {
      const img = el.parentElement.querySelector('img');
      if (img && !img.complete) img.addEventListener('load', () => ajustarEscurece(el)); else ajustarEscurece(el);
    });
  }

  // O conteúdo é um carrossel infinito? (o exportar.mjs pergunta, para salvar a larga.png)
  const tem = (C) => !!C && (listaDe(C.panorama).length > 0 || listaDe(C.travessia).length > 0);

  window.LARGA = { aplicar, tem };
})();
