// ler-texto.mjs: acha o TEXTO numa imagem (sem ler as palavras) e mede a letra. Usado pelo ler-referencia.mjs e pelo
// teste-de-estilo.mjs; sozinho não faz nada. Tudo no seu computador, de graça, sem serviço pago e sem modelo baixado.
// (Este arquivo é igual no kit em português e no kit em inglês: as frases saem na língua pedida.)
//
// COMO ACHA O TEXTO (sem saber que palavra é):
//   1. Marca a "tinta": cada ponto bem mais escuro (ou bem mais claro) que a vizinhança dele, em duas escalas (letra
//      pequena e letra grande).
//   2. Junta os pontos marcados em manchas e fica só com as que têm cara de letra (tamanho, formato, contraste).
//   3. Uma LINHA de texto é uma fileira de pelo menos 3 letras da mesma altura, lado a lado, na mesma base. É isso que
//      separa letra de textura: uma dobra de tecido ou um anel não formam fileira.
//   4. Linhas da mesma altura, uma embaixo da outra, viram um BLOCO (um título de 2 linhas, um parágrafo).
//   5. O bloco de letra bem maior que os outros é o TÍTULO. Letra com menos de 20 px de altura (na largura de 1080)
//      é MICRO TEXTO. O resto é APOIO.
//   6. Na letra do título mede: o peso (a grossura do traço), o contraste do traço (grosso e fino, como numa serifa de
//      revista, ou uniforme), a inclinação (itálico), a caixa alta, a cor e o degradê. No apoio: o peso, a cor e se
//      tem uma faixa ou caixa atrás.
//
// QUANDO DIZ "NÃO MEDI" (de propósito, para não dar número errado):
//   - Não achou nenhuma fileira de letras (texto muito pequeno, apagado ou escrito à mão bem solta).
//   - Achou fileiras demais ou texto demais (textura que parece letra): a medida inteira do texto sai como não medida.
//   - Letra ligada (cursiva, script): a caixa alta e o peso podem sair como "não medi".
//   - Letra que não separa do fundo (a cor da letra e a do fundo muito parecidas): a letra sai como "não medi".
// LIMITES: letra muito decorada, contorno sem preenchimento e letra cortada por uma foto podem ser lidas pela metade.
// Texto com menos de uns 5 px de altura (micro texto num print pequeno) não aparece. Confira sempre na folha: as
// caixas desenhadas mostram exatamente o que ele achou.

const luma = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const arred = (v, c = 1) => +Number(v).toFixed(c);
const hexDe = (r, g, b) => `#${[r, g, b].map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')}`;
const pctl = (lista, p) => { if (!lista.length) return 0; const v = [...lista].sort((a, b) => a - b); return v[Math.min(v.length - 1, Math.max(0, Math.floor((v.length - 1) * p)))]; };

// ---------------------------------------------------------------- a tinta
function integrais(L, W, H) {
  const S = new Float64Array((W + 1) * (H + 1)), S2 = new Float64Array((W + 1) * (H + 1));
  for (let y = 0; y < H; y++) {
    let a = 0, a2 = 0;
    for (let x = 0; x < W; x++) {
      const v = L[y * W + x]; a += v; a2 += v * v;
      S[(y + 1) * (W + 1) + x + 1] = S[y * (W + 1) + x + 1] + a; S2[(y + 1) * (W + 1) + x + 1] = S2[y * (W + 1) + x + 1] + a2;
    }
  }
  return { S, S2 };
}
function mediaEm(I, W, H, x, y, r) {
  const x0 = Math.max(0, x - r), y0 = Math.max(0, y - r), x1 = Math.min(W, x + r + 1), y1 = Math.min(H, y + r + 1), W1 = W + 1;
  return (I[y1 * W1 + x1] - I[y0 * W1 + x1] - I[y1 * W1 + x0] + I[y0 * W1 + x0]) / ((x1 - x0) * (y1 - y0));
}
// 1 = tinta escura (mais escura que a vizinhança), 2 = tinta clara, 0 = nada. A diferença mínima é fixa (14 níveis de
// 0 a 255): pouca variação (grão, tecido liso) não marca.
function marcarTinta(L, W, H) {
  const { S } = integrais(L, W, H), DIF = 14, r1 = Math.max(6, Math.round(W / 60)), r2 = r1 * 4;
  const escura = new Uint8Array(W * H), clara = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, v = L[i], m1 = mediaEm(S, W, H, x, y, r1), m2 = mediaEm(S, W, H, x, y, r2);
    if (v < m1 - DIF || v < m2 - DIF * 1.6) escura[i] = 1;
    if (v > m1 + DIF || v > m2 + DIF * 1.6) clara[i] = 1;
  }
  return { escura, clara };
}

// A distância de cada ponto marcado até o ponto não marcado mais perto (chanfro 3-4, em terços de px).
function distancia(mask, W, H, dentro = true) {
  const G = 1e8, d = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) d[i] = (mask[i] ? dentro : !dentro) ? G : 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (!d[i]) continue; let v = d[i];
    if (x > 0) v = Math.min(v, d[i - 1] + 3); else if (dentro) v = Math.min(v, 3);
    if (y > 0) { v = Math.min(v, d[i - W] + 3); if (x > 0) v = Math.min(v, d[i - W - 1] + 4); if (x < W - 1) v = Math.min(v, d[i - W + 1] + 4); } else if (dentro) v = Math.min(v, 3);
    d[i] = v;
  }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
    const i = y * W + x; if (!d[i]) continue; let v = d[i];
    if (x < W - 1) v = Math.min(v, d[i + 1] + 3); else if (dentro) v = Math.min(v, 3);
    if (y < H - 1) { v = Math.min(v, d[i + W] + 3); if (x < W - 1) v = Math.min(v, d[i + W + 1] + 4); if (x > 0) v = Math.min(v, d[i + W - 1] + 4); } else if (dentro) v = Math.min(v, 3);
    d[i] = v;
  }
  return d;
}
// Tira da marcação o que é grosso demais para ser traço de letra (uma gota, um braço, um pedaço de foto): fica só o
// fino. Assim a letra encostada numa forma grande se solta dela.
function soFino(mask, W, H, R) {
  const d = distancia(mask, W, H), nucleo = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) nucleo[i] = d[i] > R * 3 ? 1 : 0;
  const perto = distancia(nucleo, W, H, false), fino = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) fino[i] = mask[i] && !(perto[i] <= R * 3 + 2) ? 1 : 0;
  return fino;
}

// ---------------------------------------------------------------- as manchas
function manchas(mask, W, H, L, minimo = 8) {
  const rot = new Int32Array(W * H), pilha = new Int32Array(W * H), lista = [];
  let id = 0;
  for (let s = 0; s < W * H; s++) {
    if (!mask[s] || rot[s]) continue;
    id++; let topo = 0; pilha[topo++] = s; rot[s] = id;
    let x0 = W, x1 = -1, y0 = H, y1 = -1, n = 0, somaL = 0, somaL2 = 0, borda = false;
    while (topo) {
      const p = pilha[--topo], x = p % W, y = (p - x) / W;
      n++; somaL += L[p]; somaL2 += L[p] * L[p];
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) borda = true;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
        const q = yy * W + xx;
        if (mask[q] && !rot[q]) { rot[q] = id; pilha[topo++] = q; }
      }
    }
    if (n >= minimo) lista.push({ id, x0, x1, y0, y1, w: x1 - x0 + 1, h: y1 - y0 + 1, n, luz: somaL / n, desvio: Math.sqrt(Math.max(0, somaL2 / n - (somaL / n) ** 2)), borda });
  }
  return { lista, rot };
}
const pareceLetra = (c, W, H) => {
  const fill = c.n / (c.w * c.h), asp = c.w / c.h;
  return !c.borda && c.h >= 5 && c.h <= H * 0.4 && c.w <= W * 0.9 && asp >= 0.06 && asp <= 12
    && fill >= 0.07 && (fill <= 0.9 || (asp < 0.4 && fill <= 0.98)) && c.w * c.h <= W * H * 0.08;
};
// quantas letras uma mancha parece ter (uma palavra cursiva ligada vira uma mancha larga)
const letrasNa = (c) => Math.max(1, Math.round(c.w / c.h / 0.75));

// ---------------------------------------------------------------- as linhas
function juntarLinhas(comps) {
  comps.sort((a, b) => a.x0 - b.x0);
  const pai = comps.map((_, i) => i), raiz = (i) => { while (pai[i] !== i) { pai[i] = pai[pai[i]]; i = pai[i]; } return i; };
  for (let i = 0; i < comps.length; i++) {
    const a = comps[i];
    for (let j = i + 1; j < comps.length; j++) {
      const b = comps[j];
      if (b.x0 > a.x1 + a.h * 2.2) break;
      const hmin = Math.min(a.h, b.h), hmax = Math.max(a.h, b.h);
      if (hmax / hmin > 2.0) continue;
      const sobre = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
      if (sobre < 0.55 * hmin) continue;
      const vao = b.x0 - a.x1;
      if (vao > 0.9 * hmax) continue;
      pai[raiz(j)] = raiz(i);
    }
  }
  const grupos = new Map();
  comps.forEach((c, i) => { const r = raiz(i); if (!grupos.has(r)) grupos.set(r, []); grupos.get(r).push(c); });
  return [...grupos.values()];
}

function otsu(valores) {
  const hist = new Float64Array(256); let n = 0, soma = 0;
  for (const v of valores) { hist[Math.min(255, Math.max(0, Math.round(v)))]++; n++; soma += v; }
  let sB = 0, wB = 0, melhor = -1, limiar = 128;
  for (let t = 0; t < 256; t++) {
    wB += hist[t]; if (!wB) continue; const wF = n - wB; if (!wF) break;
    sB += t * hist[t]; const mB = sB / wB, mF = (soma - sB) / wF, entre = wB * wF * (mB - mF) ** 2;
    if (entre > melhor) { melhor = entre; limiar = t; }
  }
  return limiar;
}

// ---------------------------------------------------------------- a letra de uma linha ou de um bloco
function medirLetra(L, rgb, W, H, cx, escuraDaLinha, altLetra) {
  // a caixa com uma folga em volta, para o fundo aparecer bem (o tom que mais aparece é o do fundo)
  const folga = Math.round(altLetra * 0.35);
  const x0 = Math.max(0, cx.x0 - folga), y0 = Math.max(0, cx.y0 - folga), x1 = Math.min(W - 1, cx.x1 + folga), y1 = Math.min(H - 1, cx.y1 + folga), w = x1 - x0 + 1, h = y1 - y0 + 1;
  const vals = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) vals.push(L[y * W + x]);
  // Fundo liso (a maior parte da caixa num tom só): a letra é o grupo maior entre o que é mais claro e o que é mais
  // escuro que o fundo (o menor costuma ser a sombra ou o contorno). Fundo com foto: o corte de Otsu, na tinta da linha.
  const hist = new Float64Array(256); for (const v of vals) hist[Math.round(v)]++;
  let moda = 0; for (let v = 1; v < 256; v++) if (hist[v] > hist[moda]) moda = v;
  let noTom = 0, claros = 0, escuros = 0;
  for (let v = 0; v < 256; v++) { if (Math.abs(v - moda) <= 10) noTom += hist[v]; if (v > moda + 30) claros += hist[v]; if (v < moda - 30) escuros += hist[v]; }
  const fundoLiso = noTom / vals.length >= 0.35 && claros + escuros > vals.length * 0.08;
  const escura = fundoLiso ? escuros >= claros : escuraDaLinha;
  const t = fundoLiso ? (escura ? moda - 30 : moda + 30) : otsu(vals);
  const tinta = new Uint8Array(w * h); let nT = 0, sT = 0, sF = 0, nF = 0;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const v = L[y * W + x], e = escura ? v < t : v > t;
    if (e) { tinta[(y - y0) * w + x - x0] = 1; nT++; sT += v; } else { nF++; sF += v; }
  }
  const sep = Math.abs(sT / Math.max(1, nT) - sF / Math.max(1, nF));
  if (nT < 20 || sep < 30 || nT / (w * h) > 0.7) return { medida: false, motivo: 'a letra não separa bem do fundo' };
  // fundo da caixa com foto (muita variação fora da letra): a grossura e o contraste do traço saem errados
  const fora = []; for (let y = y0; y <= y1; y += 2) for (let x = x0; x <= x1; x += 2) { const v = L[y * W + x]; if (escura ? v >= t : v <= t) fora.push(v); }
  // (fundo liso com uma sombra dura não conta: a maior parte do fundo fica perto de um tom só)
  const histF = new Float64Array(256); for (const v of fora) histF[Math.round(v)]++;
  let modaF = 0; for (let v = 1; v < 256; v++) if (histF[v] > histF[modaF]) modaF = v;
  let perto = 0; for (let v = Math.max(0, modaF - 10); v <= Math.min(255, modaF + 10); v++) perto += histF[v];
  const fundoComFoto = pctl(fora, 0.85) - pctl(fora, 0.15) > 28 && perto / Math.max(1, fora.length) < 0.6;
  // peso: 2 x área / contorno = a grossura do traço
  let contorno = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!tinta[i]) continue;
    if (x === 0 || y === 0 || x === w - 1 || y === h - 1 || !tinta[i - 1] || !tinta[i + 1] || !tinta[i - w] || !tinta[i + w]) contorno++;
  }
  const traco = (2 * nT) / Math.max(1, contorno), pesoRel = traco / altLetra;
  // contraste do traço: os trechos de tinta de cada fileira (grossura das hastes em pé) contra os de cada coluna
  // (grossura dos traços deitados)
  const runsH = [], runsV = [];
  for (let y = 0; y < h; y++) { let r = 0; for (let x = 0; x <= w; x++) { if (x < w && tinta[y * w + x]) r++; else { if (r) runsH.push(r); r = 0; } } }
  for (let x = 0; x < w; x++) { let r = 0; for (let y = 0; y <= h; y++) { if (y < h && tinta[y * w + x]) r++; else { if (r) runsV.push(r); r = 0; } } }
  const hastes = pctl(runsH, 0.35), deitados = pctl(runsV, 0.35);
  const contrasteTraco = Math.max(hastes, deitados) / Math.max(1, Math.min(hastes, deitados));
  // inclinação: a inclinação que deixa as hastes mais em pé (a coluna de tinta mais concentrada)
  let melhorS = 0, melhorV = -1;
  const pad = Math.ceil(0.46 * h) + 1;
  for (let s = -0.45; s <= 0.451; s += 0.03) {
    const col = new Float64Array(w + 2 * pad);
    for (let y = 0; y < h; y++) { const d = s * (h - 1 - y); for (let x = 0; x < w; x++) if (tinta[y * w + x]) col[Math.round(x - d) + pad]++; }
    let v = 0; for (const c of col) v += c * c;
    if (v > melhorV * 1.002) { melhorV = v; melhorS = s; }
  }
  const inclinacao = (Math.atan(melhorS) * 180) / Math.PI;
  // as letras soltas (para a caixa alta)
  const pedacos = manchas(tinta, w, h, new Float32Array(w * h), Math.max(6, Math.round(altLetra * altLetra * 0.01))).lista.filter((c) => c.h >= altLetra * 0.25);
  const alturas = pedacos.map((c) => c.h);
  const ligada = pedacos.length < 3 || pedacos.some((c) => c.w / c.h > 2.2);
  let caixa = 'não medi';
  if (!ligada && !fundoComFoto && pedacos.length >= 5) { const r = pctl(alturas, 0.25) / Math.max(1, pctl(alturas, 0.9)); caixa = r >= 0.88 ? 'alta' : r <= 0.76 ? 'baixa' : 'não medi'; }
  // cor da tinta e degradê (a tinta do meio da faixa de luz, para a borda misturada não entrar)
  const lums = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (tinta[y * w + x]) lums.push(L[(y + y0) * W + x + x0]);
  const lo = pctl(lums, escura ? 0.05 : 0.4), hi = pctl(lums, escura ? 0.6 : 0.95);
  const soma = [0, 0, 0]; let n = 0; const terc = [[0, 0], [0, 0], [0, 0]], meio = [[0, 0], [0, 0]];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!tinta[y * w + x]) continue; const p = (y + y0) * W + x + x0, v = L[p]; if (v < lo || v > hi) continue;
    soma[0] += rgb[p * 3]; soma[1] += rgb[p * 3 + 1]; soma[2] += rgb[p * 3 + 2]; n++;
    const tc = terc[Math.min(2, Math.floor((x * 3) / w))]; tc[0] += v; tc[1]++;
    const mm = meio[y < h / 2 ? 0 : 1]; mm[0] += v; mm[1]++;
  }
  const cor = n ? hexDe(soma[0] / n, soma[1] / n, soma[2] / n) : null;
  const luzDe = (a) => (a[1] ? a[0] / a[1] / 2.55 : null);
  const esq = luzDe(terc[0]), dir = luzDe(terc[2]), cima = luzDe(meio[0]), baixo = luzDe(meio[1]);
  let degrade = null;
  if (esq !== null && dir !== null && Math.abs(esq - dir) >= 10) degrade = { direcao: esq > dir ? 'mais clara à esquerda' : 'mais clara à direita', diferenca: arred(Math.abs(esq - dir)) };
  else if (cima !== null && baixo !== null && Math.abs(cima - baixo) >= 10) degrade = { direcao: cima > baixo ? 'mais clara em cima' : 'mais clara embaixo', diferenca: arred(Math.abs(cima - baixo)) };
  return {
    medida: true, fundo_com_foto: fundoComFoto, tinta: escura ? 'escura' : 'clara',
    peso: fundoComFoto ? 'não medi' : pesoRel < 0.075 ? 'fina' : pesoRel < 0.12 ? 'regular' : pesoRel < 0.17 ? 'seminegrito' : 'pesada', traco_sobre_altura: arred(pesoRel, 3),
    contraste_do_traco: fundoComFoto || (ligada && pedacos.length < 2) ? 'não medi' : contrasteTraco >= 2.2 ? 'alto' : contrasteTraco <= 1.45 ? 'uniforme' : 'médio', contraste_valor: arred(contrasteTraco, 2),
    italico: Math.abs(inclinacao) >= 7 ? 'sim' : 'não', inclinacao_graus: arred(inclinacao),
    caixa, ligada,
    cor, degrade,
  };
}

// faixa ou caixa atrás de uma linha: o fundo em volta da letra é liso e diferente do que está mais longe
function faixaAtras(L, W, H, c, alt) {
  const p = Math.round(alt * 0.35), q = Math.round(alt * 1.3);
  const dentro = [], fora = [];
  const X0 = Math.max(0, c.x0 - q), X1 = Math.min(W - 1, c.x1 + q), Y0 = Math.max(0, c.y0 - q), Y1 = Math.min(H - 1, c.y1 + q);
  for (let y = Y0; y <= Y1; y += 2) for (let x = X0; x <= X1; x += 2) {
    const v = L[y * W + x], naCaixa = x >= c.x0 - p && x <= c.x1 + p && y >= c.y0 - p && y <= c.y1 + p, naLetra = x >= c.x0 && x <= c.x1 && y >= c.y0 && y <= c.y1;
    if (naCaixa && !naLetra) dentro.push(v); else if (!naCaixa) fora.push(v);
  }
  if (dentro.length < 20 || fora.length < 20) return null;
  const md = pctl(dentro, 0.5), mf = pctl(fora, 0.5), dd = pctl(dentro, 0.85) - pctl(dentro, 0.15), df = pctl(fora, 0.85) - pctl(fora, 0.15);
  const dif = (md - mf) / 2.55;
  return Math.abs(dif) >= 7 && dd < Math.max(10, df * 0.6) ? { tem: true, diferenca: arred(dif) } : { tem: false };
}

// ---------------------------------------------------------------- o principal
// rgb: a imagem (3 canais); W, H: o tamanho dela; fator: de px desta imagem para px na base de 1080.
export function acharTexto(rgb, W, H, fator = 1080 / W) {
  const L = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) L[i] = luma(rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]);
  const { escura, clara } = marcarTinta(L, W, H);
  const linhas = [], R = Math.max(8, Math.round(W / 40));
  const tudo = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) tudo[i] = escura[i] | clara[i];
  for (const [mask, ehEscura] of [[escura, true], [clara, false], [soFino(escura, W, H, R), true], [soFino(clara, W, H, R), false]]) {
    const { lista: todas, rot } = manchas(mask, W, H, L);
    const comps = todas.filter((c) => pareceLetra(c, W, H));
    // Uma mancha grande demais (a letra encostada numa foto ou numa forma) é cortada em faixas: as fileiras dela com
    // muitas entradas e saídas de tinta (letras lado a lado) viram uma faixa, e a faixa é separada de novo em letras.
    for (const c of todas) if (c.h > H * 0.08 && !pareceLetra(c, W, H)) comps.push(...cortarEmFaixas(c, rot, W, H, L));
    for (const g0 of juntarLinhas(comps)) {
      // o miolo de uma letra (o buraco do O) e o pedaço de sombra ficam dentro da caixa de outra letra: saem
      const dentroDe = (c, o) => { const ix = Math.min(c.x1, o.x1) - Math.max(c.x0, o.x0), iy = Math.min(c.y1, o.y1) - Math.max(c.y0, o.y0); return o !== c && ix > 0 && iy > 0 && o.w * o.h > c.w * c.h && ix * iy >= 0.8 * c.w * c.h; };
      const g = g0.filter((c) => !g0.some((o) => dentroDe(c, o)));
      const letras = g.reduce((s, c) => s + letrasNa(c), 0);
      if (letras < 3 || g.length < 3) continue;
      const x0 = Math.min(...g.map((c) => c.x0)), x1 = Math.max(...g.map((c) => c.x1)), y0 = Math.min(...g.map((c) => c.y0)), y1 = Math.max(...g.map((c) => c.y1));
      const alts = g.map((c) => c.h), alt = pctl(alts, 0.8), larg = x1 - x0 + 1, grande = alt > W * 0.06;
      if (larg < alt * 1.2) continue;
      const ocupa = g.reduce((s, c) => s + c.w, 0) / larg;
      if (ocupa < 0.35 || ocupa > (grande ? 1.15 : 1.25)) continue;
      if (pctl(alts, 0.9) / Math.max(1, pctl(alts, 0.1)) > (grande ? 1.7 : 2.1)) continue;
      // letra grande é traço, não bloco cheio (uma foto ou um objeto enche a caixa)
      if (grande && pctl(g.map((c) => c.n / c.w / c.h), 0.5) > 0.78) continue;
      const bases = g.map((c) => c.y1), mb = pctl(bases, 0.5);
      if (pctl(bases.map((b) => Math.abs(b - mb)), 0.5) > alt * 0.22) continue;
      // a letra tem que ser a minoria da caixa e bem diferente do fundo dela (senão é o vão entre letras)
      const amostra = []; for (let y = y0; y <= y1; y += 2) for (let x = x0; x <= x1; x += 2) amostra.push(L[y * W + x]);
      const fundo = pctl(amostra, ehEscura ? 0.75 : 0.25), luzLetra = g.reduce((s, c) => s + c.luz * c.n, 0) / g.reduce((s, c) => s + c.n, 0);
      const contraste = ehEscura ? fundo - luzLetra : luzLetra - fundo;
      if (contraste < 22) continue;
      // texto pequeno no meio de textura (tecido, cabelo): em volta dele também há "tinta" por toda parte
      if (contraste < 90) {
        // só dos lados (a linha de cima e a de baixo de um texto de duas linhas não contam)
        const q = Math.round(Math.max(12, Math.min(alt * 2.5, W * 0.08))); let n = 0, marcados = 0;
        for (let y = y0; y <= y1; y++) for (const [xa, xb] of [[x0 - q, x0 - 2], [x1 + 2, x1 + q]]) for (let x = Math.max(0, xa); x <= Math.min(W - 1, xb); x++) { n++; marcados += tudo[y * W + x]; }
        if (n > alt * 4 && marcados / n > 0.15) continue;
      }
      if (alt * fator < 16 && contraste < 40) continue;
      if (grande && g.length < 4 && contraste < 120) continue;
      if (globalThis.DEPURAR_TEXTO) console.log(`  [linha] y${y0}-${y1} x${x0}-${x1} alt ${alt} letras ${letras} n ${g.length} contr ${contraste.toFixed(0)} ocupa ${ocupa.toFixed(2)} ${ehEscura ? 'esc' : 'cla'}`);
      linhas.push({ x0, x1, y0, y1, alt, escura: ehEscura, letras, contraste });
    }
  }
  // A mesma linha achada duas vezes (nas duas tintas, ou um pedaço dela: a sombra, o miolo das letras): fica a de
  // letra maior; entre duas do mesmo tamanho, a de mais contraste.
  linhas.sort((a, b) => b.alt - a.alt || b.contraste * b.letras - a.contraste * a.letras);
  const ficam = [];
  for (const l of linhas) {
    const k = ficam.findIndex((f) => {
      const ix = Math.min(f.x1, l.x1) - Math.max(f.x0, l.x0), iy = Math.min(f.y1, l.y1) - Math.max(f.y0, l.y0);
      if (ix <= 0 || iy <= 0) return false;
      const a = (l.x1 - l.x0) * (l.y1 - l.y0), b = (f.x1 - f.x0) * (f.y1 - f.y0);
      return (ix * iy) / Math.min(a, b) > 0.4;
    });
    if (k < 0) ficam.push(l);
    else if (ficam[k].alt < l.alt * 1.4 && l.contraste * l.letras > ficam[k].contraste * ficam[k].letras) ficam[k] = l;
  }
  const areaTexto = ficam.reduce((s, l) => s + (l.x1 - l.x0) * (l.y1 - l.y0), 0) / (W * H);
  const B = (v) => Math.round(v * fator), baseH = Math.round(H * fator);
  if (!ficam.length) return { medido: false, motivo: 'não achei nenhuma fileira de letras', linhas: [], blocos: [] };
  if (ficam.length > 45 || areaTexto > 0.6) return { medido: false, motivo: `achei "texto" demais (${ficam.length} linhas, ${Math.round(areaTexto * 100)}% da imagem): deve ser textura`, linhas: [], blocos: [] };

  // os blocos
  ficam.sort((a, b) => a.y0 - b.y0);
  const pai = ficam.map((_, i) => i), raiz = (i) => { while (pai[i] !== i) i = pai[i]; return i; };
  for (let i = 0; i < ficam.length; i++) for (let j = i + 1; j < ficam.length; j++) {
    const a = ficam[i], b = ficam[j], hr = Math.max(a.alt, b.alt) / Math.min(a.alt, b.alt);
    if (hr > 1.45 || (a.escura !== b.escura && hr > 1.25)) continue;
    const vao = Math.max(a.y0, b.y0) - Math.min(a.y1, b.y1);
    if (vao > Math.max(a.alt, b.alt) * 1.0) continue;
    if (Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) < -Math.max(a.alt, b.alt) * 0.5) continue;
    pai[raiz(j)] = raiz(i);
  }
  const mapa = new Map();
  ficam.forEach((l, i) => { const r = raiz(i); if (!mapa.has(r)) mapa.set(r, []); mapa.get(r).push(l); });
  let blocos = [...mapa.values()].map((ls) => ({
    linhas: ls, x0: Math.min(...ls.map((l) => l.x0)), x1: Math.max(...ls.map((l) => l.x1)), y0: Math.min(...ls.map((l) => l.y0)), y1: Math.max(...ls.map((l) => l.y1)),
    alt: Math.max(...ls.map((l) => l.alt)), escura: ls[0].escura, letras: ls.reduce((s, l) => s + l.letras, 0),
  }));
  blocos.sort((a, b) => b.alt - a.alt);
  const MICRO = 20 / fator; // 20 px na base de 1080
  const titulo = blocos[0], segundo = blocos[1];
  const temTitulo = titulo.alt >= MICRO && (!segundo || titulo.alt >= segundo.alt * 1.3);
  blocos.forEach((b) => { b.papel = b === titulo && temTitulo ? 'título' : b.alt < MICRO ? 'micro' : 'apoio'; });

  // alinhamento de um bloco
  const alinhamento = (b) => {
    const cxImg = W / 2;
    if (b.linhas.length >= 2) {
      const esq = b.linhas.map((l) => l.x0), dir = b.linhas.map((l) => l.x1), cen = b.linhas.map((l) => (l.x0 + l.x1) / 2);
      const desvio = (v) => pctl(v, 1) - pctl(v, 0), d = [desvio(esq), desvio(cen), desvio(dir)], m = Math.min(...d);
      if (m > b.alt * 1.2) return 'livre';
      return ['à esquerda', 'centralizado', 'à direita'][d.indexOf(m)];
    }
    const c = (b.x0 + b.x1) / 2;
    return Math.abs(c - cxImg) < W * 0.04 ? 'centralizado' : c < cxImg ? 'à esquerda' : 'à direita';
  };
  const saidaBloco = (b) => ({
    papel: b.papel, x: B(b.x0), y: B(b.y0), largura: B(b.x1 - b.x0 + 1), altura: B(b.y1 - b.y0 + 1), linhas: b.linhas.length,
    altura_da_letra: B(b.alt), altura_da_letra_pct_largura: arred((b.alt / W) * 100, 2), largura_pct: arred(((b.x1 - b.x0 + 1) / W) * 100),
    centro_x_pct: arred(((b.x0 + b.x1) / 2 / W) * 100), centro_y_pct: arred(((b.y0 + b.y1) / 2 / H) * 100),
    tinta: b.escura ? 'escura' : 'clara', alinhamento: alinhamento(b),
  });

  const t = { medido: true, como: 'fileiras de letras achadas pela forma (as palavras não são lidas)', base: { largura: 1080, altura: baseH } };
  t.linhas = ficam.map((l) => ({ x: B(l.x0), y: B(l.y0), largura: B(l.x1 - l.x0 + 1), altura: B(l.y1 - l.y0 + 1), altura_da_letra: B(l.alt), tinta: l.escura ? 'escura' : 'clara', papel: blocos.find((b) => b.linhas.includes(l)).papel }));
  t.blocos = blocos.map(saidaBloco);
  // os níveis de tamanho: alturas de letra que diferem mais de 1,3 vez
  const alts = [...new Set(blocos.map((b) => b.alt))].sort((a, b) => b - a), niveis = [];
  for (const a of alts) if (!niveis.length || niveis[niveis.length - 1] / a > 1.3) niveis.push(a);
  t.niveis = { quantos: niveis.length, alturas_da_letra: niveis.map(B) };
  // a margem do texto (de todo texto e sem os micro textos)
  const margem = (lista) => (lista.length ? (() => {
    const x0 = Math.min(...lista.map((b) => b.x0)), x1 = Math.max(...lista.map((b) => b.x1)), y0 = Math.min(...lista.map((b) => b.y0)), y1 = Math.max(...lista.map((b) => b.y1));
    const lado = (v, tot) => ({ px: B(v), pct: arred((v / tot) * 100) });
    return { esquerda: lado(x0, W), direita: lado(W - 1 - x1, W), cima: lado(y0, H), baixo: lado(H - 1 - y1, H) };
  })() : null);
  t.margem_do_texto = margem(blocos);
  t.margem_sem_micro = margem(blocos.filter((b) => b.papel !== 'micro'));
  // o título
  if (temTitulo) {
    const tt = saidaBloco(titulo);
    const letra = medirLetra(L, rgb, W, H, titulo, titulo.escura, titulo.alt);
    t.titulo = { ...tt, ...(letra.medida ? { tinta: letra.tinta } : {}), letra: letra.medida ? letra : { medida: false, motivo: letra.motivo } };
  } else t.titulo = { medido: false, motivo: segundo ? 'nenhum texto é bem maior que os outros (sem palavra grande)' : 'só achei texto pequeno' };
  // o apoio (o maior bloco de apoio)
  const apoio = blocos.find((b) => b.papel === 'apoio');
  if (apoio) {
    const letra = medirLetra(L, rgb, W, H, apoio, apoio.escura, apoio.alt);
    t.apoio = { ...saidaBloco(apoio), letra: letra.medida ? { peso: letra.peso, cor: letra.cor, italico: letra.italico } : { medida: false, motivo: letra.motivo }, faixa_atras: faixaAtras(L, W, H, apoio, apoio.alt) };
  } else t.apoio = null;
  t.micro = { quantos: blocos.filter((b) => b.papel === 'micro').length, onde: blocos.filter((b) => b.papel === 'micro').map((b) => zonaDe(((b.x0 + b.x1) / 2) / W, ((b.y0 + b.y1) / 2) / H)) };
  // caixas na escala desta imagem (para desenhar e para tirar o texto da conta da nitidez)
  t._caixas = ficam.map((l) => ({ x0: l.x0, y0: l.y0, x1: l.x1, y1: l.y1, papel: blocos.find((b) => b.linhas.includes(l)).papel }));
  return t;
}

const ZONAS = { pt: ['em cima à esquerda', 'em cima', 'em cima à direita', 'à esquerda', 'no centro', 'à direita', 'embaixo à esquerda', 'embaixo', 'embaixo à direita'], en: ['top left', 'top', 'top right', 'left', 'center', 'right', 'bottom left', 'bottom', 'bottom right'] };
export function zonaDe(fx, fy, en = false) { return ZONAS[en ? 'en' : 'pt'][Math.min(2, Math.floor(fy * 3)) * 3 + Math.min(2, Math.floor(fx * 3))]; }

// ---------------------------------------------------------------- frases
const TR = {
  'fina': 'thin', 'regular': 'regular', 'seminegrito': 'semibold', 'pesada': 'heavy', 'alto': 'high', 'uniforme': 'even', 'médio': 'medium', 'não medi': 'not measured',
  'alta': 'all caps', 'baixa': 'upper and lower case', 'sim': 'yes', 'não': 'no', 'à esquerda': 'left', 'centralizado': 'centered', 'à direita': 'right', 'livre': 'free',
  'mais clara à esquerda': 'lighter on the left', 'mais clara à direita': 'lighter on the right', 'mais clara em cima': 'lighter at the top', 'mais clara embaixo': 'lighter at the bottom',
  'escura': 'dark', 'clara': 'light',
};
export function frasesDoTexto(t, en = false) {
  const tr = (s) => (en ? TR[s] ?? s : s), n = (v) => (en ? String(v) : String(v).replace('.', ','));
  if (!t || !t.medido) return [en ? `Text: not measured (${t?.motivo === 'não achei nenhuma fileira de letras' ? 'no row of letters found' : 'too much "text": probably texture'}). Measure the text margin on the grid.` : `Texto: não medi (${t?.motivo || 'sem leitura'}). A margem do texto, meça na grade.`];
  const f = [];
  const m = t.margem_do_texto, ms = t.margem_sem_micro;
  f.push(en
    ? `Text: ${t.blocos.length} block(s), ${t.niveis.quantos} size level(s). Text margin (all text): left ${m.esquerda.px} px, right ${m.direita.px} px, top ${m.cima.px} px, bottom ${m.baixo.px} px.${ms && t.micro.quantos ? ` Without the micro texts: left ${ms.esquerda.px}, right ${ms.direita.px}, top ${ms.cima.px}, bottom ${ms.baixo.px}.` : ''}`
    : `Texto: ${t.blocos.length} bloco(s), ${t.niveis.quantos} nível(is) de tamanho. Margem do texto (todo o texto): esquerda ${m.esquerda.px} px, direita ${m.direita.px} px, em cima ${m.cima.px} px, embaixo ${m.baixo.px} px.${ms && t.micro.quantos ? ` Sem os micro textos: esquerda ${ms.esquerda.px}, direita ${ms.direita.px}, em cima ${ms.cima.px}, embaixo ${ms.baixo.px}.` : ''}`);
  if (t.titulo && t.titulo.medido !== false) {
    const tt = t.titulo, l = tt.letra;
    const letra = l.medida === false ? (en ? 'letter not measured' : `letra não medida (${l.motivo})`)
      : en ? `${tr(l.peso)} weight, ${tr(l.contraste_do_traco)} stroke contrast, italic ${tr(l.italico)} (${n(l.inclinacao_graus)}°), case ${tr(l.caixa)}, color ${l.cor}${l.degrade ? `, gradient ${tr(l.degrade.direcao)} (${n(l.degrade.diferenca)} points)` : ', flat color'}`
        : `peso ${l.peso}, contraste do traço ${l.contraste_do_traco}, itálico ${l.italico} (${n(l.inclinacao_graus)}°), caixa ${l.caixa}, cor ${l.cor}${l.degrade ? `, degradê ${l.degrade.direcao} (${n(l.degrade.diferenca)} pontos)` : ', cor chapada'}`;
    f.push(en
      ? `Title: letter ${tt.altura_da_letra} px tall (${n(tt.altura_da_letra_pct_largura)}% of the width), ${tt.linhas} line(s), ${n(tt.largura_pct)}% of the width, center at x ${n(tt.centro_x_pct)}% y ${n(tt.centro_y_pct)}%, ${tr(tt.alinhamento)}, ${tr(tt.tinta)} ink; ${letra}.`
      : `Título: letra de ${tt.altura_da_letra} px de altura (${n(tt.altura_da_letra_pct_largura)}% da largura), ${tt.linhas} linha(s), ocupa ${n(tt.largura_pct)}% da largura, centro em x ${n(tt.centro_x_pct)}% y ${n(tt.centro_y_pct)}%, ${tt.alinhamento}, tinta ${tt.tinta}; ${letra}.`);
  } else f.push(en ? 'Title: no text is much bigger than the others (no big word).' : `Título: ${t.titulo?.motivo || 'não achei'}.`);
  if (t.apoio) {
    const a = t.apoio, l = a.letra;
    f.push(en
      ? `Support text: letter ${a.altura_da_letra} px, ${a.linhas} line(s), ${tr(a.alinhamento)}${l.medida === false ? '' : `, ${tr(l.peso)} weight, color ${l.cor}`}${a.faixa_atras?.tem ? `, with a band or box behind (${n(a.faixa_atras.diferenca)} points of light from the surroundings)` : ''}.`
      : `Apoio: letra de ${a.altura_da_letra} px, ${a.linhas} linha(s), ${a.alinhamento}${l.medida === false ? '' : `, peso ${l.peso}, cor ${l.cor}`}${a.faixa_atras?.tem ? `, com faixa ou caixa atrás (${n(a.faixa_atras.diferenca)} pontos de luz de diferença do entorno)` : ''}.`);
  }
  if (t.micro.quantos) f.push(en ? `Micro texts: ${t.micro.quantos} (${t.micro.onde.map((z) => ZONAS.en[ZONAS.pt.indexOf(z)] || z).join(', ')}).` : `Micro textos: ${t.micro.quantos} (${t.micro.onde.join(', ')}).`);
  return f;
}

// Corta uma mancha grande em faixas de fileiras com muitas letras lado a lado e devolve as letras de cada faixa.
function cortarEmFaixas(c, rot, W, H, L) {
  const linhasCom = [];
  for (let y = c.y0; y <= c.y1; y++) {
    let entradas = 0, dentro = false;
    for (let x = c.x0; x <= c.x1; x++) { const em = rot[y * W + x] === c.id; if (em && !dentro) entradas++; dentro = em; }
    linhasCom.push(entradas >= 4);
  }
  const faixas = []; let ini = -1, buraco = 0;
  for (let k = 0; k <= linhasCom.length; k++) {
    if (k < linhasCom.length && linhasCom[k]) { if (ini < 0) ini = k; buraco = 0; continue; }
    if (ini >= 0 && k < linhasCom.length && buraco < 3) { buraco++; continue; }
    if (ini >= 0) { const fim = k - 1 - buraco; if (fim - ini + 1 >= H * 0.035) faixas.push([c.y0 + ini, c.y0 + fim]); }
    ini = -1; buraco = 0;
  }
  const saida = [];
  for (const [ya, yb] of faixas) {
    const w = c.x1 - c.x0 + 1, h = yb - ya + 1, sub = new Uint8Array(w * h), subL = new Float32Array(w * h);
    for (let y = ya; y <= yb; y++) for (let x = c.x0; x <= c.x1; x++) { const k = (y - ya) * w + x - c.x0; sub[k] = rot[y * W + x] === c.id ? 1 : 0; subL[k] = L[y * W + x]; }
    for (const p of manchas(sub, w, h, subL).lista) {
      const q = { ...p, x0: p.x0 + c.x0, x1: p.x1 + c.x0, y0: p.y0 + ya, y1: p.y1 + ya, borda: p.x0 + c.x0 === 0 || p.x1 + c.x0 === W - 1 || p.y0 + ya === 0 || p.y1 + ya === H - 1 };
      if (q.h >= h * 0.5 && pareceLetra(q, W, H)) saida.push(q);
    }
  }
  return saida;
}
