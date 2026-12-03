// ler-referencia.mjs: mede uma referência (ou uma pasta delas), para a ficha de estilo sair de MEDIDA e não de olho.
// Tudo é feito no seu computador, de graça. A imagem não sai do computador.
//
// Para cada imagem saem dois arquivos:
//   <nome>.json         todos os números, para o Claude ler
//   <nome>-folha.jpg    a folha anotada, para olhar: a referência com uma grade de 10 em 10% e os números na margem,
//                       a caixa do conteúdo com as quatro margens, a paleta, o mapa de nitidez e o de profundidade
//
// O QUE ELE MEDE (tudo por conta, sempre com o mesmo resultado; só os planos usam o modelo de profundidade):
//   paleta     as 6 cores que mais ocupam (hex e %), a cor de fundo (a que domina a borda) e a cor de destaque (a
//              mais viva entre as que ocupam pelo menos 0,6% da imagem, fora a do fundo)
//   tom        claro ou escuro, e o contraste geral (luz de 0 = preto a 100 = branco)
//   nitidez    onde está em foco e onde está desfocado, em blocos de 90 px (12 colunas), pela variância do
//              laplaciano. Cada bloco sai nítido, quase nítido, desfocado ou liso, e vem a frase "o que está
//              desfocado fica em: ..."
//   vinheta    as bordas são mais escuras que o centro? quanto (medida no fundo liso, quando ele existe)
//   luz        o lado mais claro, em 8 direções, e se existe um ponto de luz forte (e onde)
//   grão       tem textura de ruído? sem grão, leve, médio ou forte
//   margens    a caixa que contém as bordas fortes (texto e assunto) e a distância dela até cada borda, em px e em %
//   texto      (pelo ler-texto.mjs, nesta mesma pasta) onde há texto, sem ler as palavras: as linhas e os blocos, a
//              MARGEM DO TEXTO (não a da foto), o título (altura da letra, quantas linhas, onde fica, alinhamento) e a
//              letra dele (peso, contraste do traço, itálico, caixa alta, cor, degradê), o apoio (e se tem faixa
//              atrás) e os micro textos. Quando não dá para confiar, diz "não medi" em vez de dar número.
//   planos     quantos planos de distância a imagem tem, o que ocupa cada um e se ele está nítido ou desfocado. Só
//              sai se o profundidade.mjs estiver nesta pasta e o modelo dele já estiver baixado
//              (node ferramentas/profundidade.mjs --baixar)
// As medidas em px valem para a imagem com 1080 px de largura (a escala do slide), como no exportar.mjs.
//
// PRECISA, UMA VEZ SÓ (no terminal, dentro da pasta do projeto):
//   npm install onnxruntime-node sharp
// (as mesmas duas peças do recortar.mjs; sem o onnxruntime-node ele mede tudo menos os planos)
//
// COMO USAR (no terminal, dentro da pasta do projeto):
//   node ferramentas/ler-referencia.mjs <imagem ou pasta> [--saida estilo/medidas] [--sem-planos]
//        <pasta>        mede todas as imagens da pasta (png, jpg, webp)
//        --saida        onde gravar (padrão: estilo/medidas, na pasta do projeto)
//        --sem-planos   pula a leitura de profundidade (mais rápido)
//
// LIMITES (para não se enganar):
//   - Cor chapada e degradê suave não têm detalhe: a nitidez deles sai como "liso", não como desfocado.
//   - Letra nítida por cima de foto desfocada conta como nítido (a letra é nítida). Para saber do fundo, olhe os
//     blocos sem letra no mapa de nitidez da folha.
//   - Com grão médio ou forte, só o desfoque grande aparece (o grão esconde o desfoque leve).
//   - O grão é medido no arquivo que você tem: print de tela e JPG muito comprimido apagam o grão fino.
//   - Sem fundo liso, a vinheta mede a imagem inteira: um assunto claro no meio também conta como "centro mais claro".
//   - A luz é o lado mais claro da imagem: um título claro em cima também puxa. Veja junto "no fundo liso".
//   - Se o fundo é uma foto que vai até a borda, a caixa do conteúdo pega a foto: use a margem do TEXTO (a parte
//     "texto"), que mede só as letras.
//   - O texto é achado pela forma das letras, não lido. Letra fina com degradê sumindo no fundo, letra cursiva bem
//     solta e texto por cima de textura podem ficar de fora; uma fileira de dedos ou de unhas pode virar "texto". As
//     caixas desenhadas na folha mostram exatamente o que ele achou: confira sempre.
//   - Nitidez e planos agora contam sem os blocos de texto (letra nítida não faz a foto de trás parecer nítida).
//   - A cor de destaque nunca é tom de pele (a cor de uma mão numa foto não é a cor da marca). As cores de pele
//     puladas ficam em "destaque_pulou".
//   - Em arte chapada (só texto e formas sobre cor lisa) a leitura de planos não quer dizer nada.
//   - Referência com menos de 1080 px de largura é medida do tamanho que é (não é ampliada).
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = resolve(AQUI, '..');
const INSTALAR = 'npm install onnxruntime-node sharp';
const BASE = 1080; // a largura em que as medidas em px são dadas
const args = process.argv.slice(2);
const flag = (k) => { const i = args.indexOf(k); if (i < 0) return false; args.splice(i, 1); return true; };
const opcao = (k) => { const i = args.indexOf(k); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v ?? ''; };
const sair = (msg) => { console.error(msg); process.exit(1); };
let depurar = false;
// O leitor de texto (ler-texto.mjs) é outro arquivo: sem ele, tudo funciona menos a parte "texto".
let lerTexto = null;
try { if (existsSync(join(AQUI, 'ler-texto.mjs'))) lerTexto = await import(pathToFileURL(join(AQUI, 'ler-texto.mjs')).href); } catch { lerTexto = null; }
async function carregar(nome) {
  try { const m = await import(nome); return m.default ?? m; } catch (e) {
    if (e.code === 'ERR_MODULE_NOT_FOUND' || String(e.message).includes('Cannot find')) return null;
    throw e;
  }
}
const num = (v, casas = 0) => Number(v).toFixed(casas).replace('.', ',');
const arred = (v, casas = 1) => +Number(v).toFixed(casas);

// ---------------------------------------------------------------- as zonas (a imagem em 3 x 3)
const ZONAS = ['em cima à esquerda', 'em cima', 'em cima à direita', 'à esquerda', 'no centro', 'à direita', 'embaixo à esquerda', 'embaixo', 'embaixo à direita'];
function juntarZonas(lista) {
  const tem = new Set(lista);
  if (tem.size === 9) return ['na imagem toda'];
  const faixas = [[[0, 1, 2], 'em toda a faixa de cima'], [[6, 7, 8], 'em toda a faixa de baixo'], [[0, 3, 6], 'em todo o lado esquerdo'], [[2, 5, 8], 'em todo o lado direito'], [[3, 4, 5], 'em toda a faixa do meio'], [[1, 4, 7], 'em toda a coluna do meio']];
  const nomes = [], usados = new Set();
  for (const [g, nome] of faixas) if (g.every((i) => tem.has(i)) && !g.every((i) => usados.has(i))) { nomes.push(nome); g.forEach((i) => usados.add(i)); }
  for (const i of [...tem].sort((a, b) => a - b)) if (!usados.has(i)) nomes.push(ZONAS[i]);
  return nomes;
}

// ---------------------------------------------------------------- cor
const hexDe = (r, g, b) => `#${[r, g, b].map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')}`;
const luma = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
// OKLab: um espaço de cor em que a distância entre dois pontos acompanha a diferença que o olho vê.
const linear = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
function oklab(r, g, b) {
  const R = linear(r), G = linear(g), B = linear(b);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}

// As cores que mais ocupam: os pixels vão para caixinhas de cor; a caixinha mais cheia vira uma cor e leva junto as
// vizinhas parecidas; repete com o que sobrou. A cor mostrada é a da caixinha mais cheia do grupo (a cor que foi
// usada de verdade, não uma média lavada).
function paletaDe(rgb, W, H) {
  const NB = 32768, conta = new Uint32Array(NB), borda = new Uint32Array(NB), sr = new Float64Array(NB), sg = new Float64Array(NB), sb = new Float64Array(NB);
  const aro = Math.max(8, Math.round(Math.min(W, H) * 0.03));
  let naBorda = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3, r = rgb[i], g = rgb[i + 1], b = rgb[i + 2], k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    conta[k]++; sr[k] += r; sg[k] += g; sb[k] += b;
    if (x < aro || y < aro || x >= W - aro || y >= H - aro) { borda[k]++; naBorda++; }
  }
  const caixas = [];
  for (let k = 0; k < NB; k++) if (conta[k]) { const n = conta[k], r = sr[k] / n, g = sg[k] / n, b = sb[k] / n; caixas.push({ k, n, borda: borda[k], r, g, b, lab: oklab(r, g, b), grupo: -1 }); }
  caixas.sort((a, b) => b.n - a.n || a.k - b.k);
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  const RAIO = 0.065, TETO = 48, grupos = [];
  for (const c of caixas) {
    if (c.grupo >= 0) continue;
    if (grupos.length >= TETO) { // sobra: vai para o grupo mais parecido
      let m = 0, dm = Infinity;
      grupos.forEach((g, j) => { const dd = dist(g.lab, c.lab); if (dd < dm) { dm = dd; m = j; } });
      c.grupo = m; grupos[m].n += c.n; grupos[m].borda += c.borda; continue;
    }
    const g = { r: c.r, g: c.g, b: c.b, lab: c.lab, n: 0, borda: 0 }, id = grupos.length;
    grupos.push(g);
    for (const o of caixas) if (o.grupo < 0 && dist(o.lab, c.lab) < RAIO) { o.grupo = id; g.n += o.n; g.borda += o.borda; }
  }
  const N = W * H;
  const cores = grupos.map((g) => ({ rgb: [g.r, g.g, g.b], hex: hexDe(g.r, g.g, g.b), parte: (g.n / N) * 100, luz: luma(g.r, g.g, g.b) / 2.55, croma: Math.hypot(g.lab[1], g.lab[2]), borda: (g.borda / naBorda) * 100 }))
    .sort((a, b) => b.parte - a.parte);
  const fundo = [...cores].sort((a, b) => b.borda - a.borda)[0];
  // Destaque: a cor mais viva (maior croma) entre as que ocupam pelo menos 0,6% da imagem, fora a do fundo e fora
  // tom de pele (laranja amarronzado de croma médio: a cor de uma mão na foto, não a cor da marca).
  const candidatas = cores.filter((c) => c !== fundo && c.parte >= 0.6 && c.croma >= 0.08).sort((a, b) => b.croma - a.croma || b.parte - a.parte);
  const pele = candidatas.filter(pareceDePele);
  return { cores, fundo, destaque: candidatas.find((c) => !pareceDePele(c)) || null, pulou: pele };
}
// Tom de pele em OKLab: matiz de 33 a 66 graus, croma de 0,035 a 0,125 e luz de 0,35 a 0,9 (do moreno-escuro ao claro).
function pareceDePele(c) {
  const [L, a, b] = oklab(...c.rgb), matiz = (Math.atan2(b, a) * 180) / Math.PI, croma = Math.hypot(a, b);
  return matiz >= 33 && matiz <= 66 && croma >= 0.035 && croma <= 0.125 && L >= 0.35 && L <= 0.9;
}

// ---------------------------------------------------------------- as medidas de uma imagem
// Por bloco: a variância do laplaciano (o detalhe fino) e a variação de claro e escuro sem o degradê liso (o que
// sobra depois de tirar o plano inclinado que melhor acompanha o bloco).
function blocosDe({ l, w, h }, COLS, LINS) {
  const nb = COLS * LINS, A = () => new Float64Array(nb);
  const bn = A(), bL = A(), bLL = A(), bx = A(), by = A(), bxx = A(), byy = A(), bxy = A(), bxL = A(), byL = A(), bLap = A(), bLap2 = A();
  for (let y = 1; y < h - 1; y++) {
    const lin = Math.min(LINS - 1, Math.floor((y * LINS) / h));
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, e = l[i], lap = 4 * e - l[i - w] - l[i - 1] - l[i + 1] - l[i + w];
      const col = Math.min(COLS - 1, Math.floor((x * COLS) / w)), j = lin * COLS + col;
      const u = x - (col + 0.5) * (w / COLS), v = y - (lin + 0.5) * (h / LINS); // em volta do meio do bloco
      bn[j]++; bL[j] += e; bLL[j] += e * e; bx[j] += u; by[j] += v; bxx[j] += u * u; byy[j] += v * v; bxy[j] += u * v; bxL[j] += u * e; byL[j] += v * e;
      bLap[j] += lap; bLap2[j] += lap * lap;
    }
  }
  const saida = [];
  for (let j = 0; j < nb; j++) {
    const n = Math.max(1, bn[j]);
    const det = n * (bxx[j] * byy[j] - bxy[j] * bxy[j]) - bx[j] * (bx[j] * byy[j] - bxy[j] * by[j]) + by[j] * (bx[j] * bxy[j] - bxx[j] * by[j]);
    let resto = bLL[j] - (bL[j] * bL[j]) / n;
    if (Math.abs(det) > 1e-6) {
      const a0 = (bL[j] * (bxx[j] * byy[j] - bxy[j] * bxy[j]) - bx[j] * (bxL[j] * byy[j] - bxy[j] * byL[j]) + by[j] * (bxL[j] * bxy[j] - bxx[j] * byL[j])) / det;
      const a1 = (n * (bxL[j] * byy[j] - bxy[j] * byL[j]) - bL[j] * (bx[j] * byy[j] - bxy[j] * by[j]) + by[j] * (bx[j] * byL[j] - bxL[j] * by[j])) / det;
      const a2 = (n * (bxx[j] * byL[j] - bxL[j] * bxy[j]) - bx[j] * (bx[j] * byL[j] - bxL[j] * by[j]) + bL[j] * (bx[j] * bxy[j] - bxx[j] * by[j])) / det;
      resto = bLL[j] - (a0 * bL[j] + a1 * bxL[j] + a2 * byL[j]);
    }
    saida.push({ lapVar: Math.max(0, bLap2[j] / n - (bLap[j] / n) ** 2), variacao: Math.max(0, resto / n), luz: bL[j] / n / 2.55 });
  }
  return saida;
}
// Os limites de nítido e desfocado em cada escala (detalhe fino dividido pela variação), calibrados com uma foto
// nítida e a mesma foto com desfoque e grão conhecidos. Na prática, numa imagem de 1080 px de largura: desfoque de
// uns 2 a 3 px sai "quase nítido" e de 4 px para cima sai "desfocado" (com grão médio ou forte: 3 a 5 px e 6 px).
// O que a calibragem mediu (a mediana dos blocos, na chave 2 e na chave 4): foto nítida 0,34 e 1,04; desfoque de
// 1,5 px 0,12 e 0,71; de 3 px 0,03 e 0,30; de 6 px 0,01 e 0,08; de 12 px 0,01 e 0,03. Nítida com grão 6: 0,90 na
// chave 4. Desfoque de 6 px com grão 4: 0,03 na chave 4. (Chave 2 = imagem em 540 px; chave 4 = em 270 px.)
const LIMITES = { 2: [0.08, 0.03], 4: [0.3, 0.15] };

// fator: de px desta imagem para px na base de 1080. corFundo: [r, g, b] da cor de fundo, se ela domina a borda.
// reduzidas: o claro e escuro da mesma imagem com 540 e com 270 px de largura (para a nitidez).
function medir(rgb, W, H, fator, corFundo, reduzidas, caixasTexto = []) {
  const N = W * H, L = new Float32Array(N), hist = new Float64Array(256);
  let somaL = 0;
  for (let i = 0; i < N; i++) { const v = luma(rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]); L[i] = v; somaL += v; hist[Math.min(255, Math.round(v))]++; }
  const pct = (p) => { let acc = 0; for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= p * N) return v; } return 255; };
  const luzMedia = somaL / N / 2.55, luzMediana = pct(0.5) / 2.55, p5 = pct(0.05) / 2.55, p95 = pct(0.95) / 2.55;
  const tom = { tipo: luzMedia < 38 ? 'escuro' : luzMedia > 62 ? 'claro' : 'meio-tom', luz_media: arred(luzMedia), luz_mediana: arred(luzMediana) };
  const faixa = p95 - p5;
  const contraste = { tipo: faixa < 35 ? 'baixo' : faixa < 65 ? 'médio' : 'alto', faixa: arred(faixa), luz_p5: arred(p5), luz_p95: arred(p95) };

  // Uma passada pela imagem inteira: o operador de ruído (grão) e a força das bordas (margens).
  const COLS = 12, LINS = Math.max(1, Math.round(H / (W / COLS))), nb = COLS * LINS;
  const RC = COLS * 2, RL = LINS * 2, rSoma = new Float64Array(RC * RL), rN = new Float64Array(RC * RL), rLuz = new Float64Array(RC * RL);
  const borda = new Uint8Array(N);
  for (let y = 1; y < H - 1; y++) {
    const rl = Math.min(RL - 1, Math.floor((y * RL) / H));
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      const a = L[i - W - 1], b = L[i - W], c = L[i - W + 1], d = L[i - 1], e = L[i], f = L[i + 1], g = L[i + W - 1], h = L[i + W], k = L[i + W + 1];
      const rui = a - 2 * b + c - 2 * d + 4 * e - 2 * f + g - 2 * h + k;
      const gx = c + 2 * f + k - (a + 2 * d + g), gy = g + 2 * h + k - (a + 2 * b + c);
      borda[i] = Math.min(255, Math.round(Math.sqrt(gx * gx + gy * gy) / 4));
      const r = rl * RC + Math.min(RC - 1, Math.floor((x * RC) / W));
      rSoma[r] += Math.abs(rui); rN[r]++; rLuz[r] += e;
    }
  }

  // GRÃO, primeira medida: o ruído fino (Immerkaer, 1996), em pedaços pequenos. Vale o dos pedaços mais lisos (o
  // percentil 20): textura de verdade (tecido, cabelo) engana para cima; um grão aplicado na peça inteira aparece em
  // todo pedaço. (A segunda medida, mais abaixo, pega o grão grosso ou amassado pelo JPG, que esta não enxerga.)
  const ruidos = [];
  for (let r = 0; r < RC * RL; r++) { if (!rN[r]) continue; const luz = rLuz[r] / rN[r]; if (luz < 6 || luz > 249) continue; ruidos.push((Math.sqrt(Math.PI / 2) / 6) * (rSoma[r] / rN[r])); }
  if (ruidos.length < 8) { ruidos.length = 0; for (let r = 0; r < RC * RL; r++) if (rN[r]) ruidos.push((Math.sqrt(Math.PI / 2) / 6) * (rSoma[r] / rN[r])); }
  ruidos.sort((p, q) => p - q);
  const ruido = ruidos[Math.floor(ruidos.length * 0.2)] ?? 0, ruidoMediano = ruidos[Math.floor(ruidos.length * 0.5)] ?? 0;

  // NITIDEZ: em cada bloco, a variância do laplaciano (quanto detalhe fino existe) contra a variação de claro e
  // escuro que o bloco tem. Detalhe fino alto para a variação que tem = nítido. Variação sem detalhe fino =
  // desfocado. Sem variação nenhuma = liso (não dá para dizer se está em foco).
  // O grão também é detalhe fino e enganaria a conta. Por isso a medida é feita com a imagem em 540 px de largura
  // (onde o grão leve some) ou em 270 px (com grão médio ou forte), e o grão é descontado: o que os 10% de blocos
  // mais lisos da peça têm de variação e de detalhe fino é o grão (ele está em todo bloco), e sai da conta de todos.
  // Um bloco que só tem grão vira "liso". A largura fixa também faz a mesma referência dar o mesmo resultado, venha
  // ela grande ou pequena.
  const p10De = (lista, campo) => lista.map((b) => b[campo]).sort((p, q) => p - q)[Math.floor(lista.length * 0.1)];
  const naMetade = blocosDe(reduzidas[2], COLS, LINS);
  const escala = ruido >= 2.5 || p10De(naMetade, 'lapVar') > 25 ? 4 : 2;
  // GRÃO, segunda medida: quando a peça tem cor de fundo, os 10% de blocos mais lisos são fundo puro, e o que eles
  // variam (já sem o degradê) é o grão. Conferido com grão conhecido: bate com o ruído fino no PNG e continua
  // achando o grão depois do JPG. Sem cor de fundo (foto até a borda) não vale: aí o bloco mais liso ainda é foto.
  const ruidoNoFundo = corFundo ? Math.sqrt(p10De(naMetade, 'variacao')) * (W / reduzidas[2].w) : null, ruidoFinal = Math.max(ruido, ruidoNoFundo ?? 0);
  const grao = {
    tipo: ruidoFinal < 1 ? 'sem grão' : ruidoFinal < 2.5 ? 'leve' : ruidoFinal < 5 ? 'médio' : 'forte', ruido: arred(ruidoFinal, 2),
    unidade: 'desvio do ruído, em níveis de 0 a 255, na imagem medida',
    ruido_fino: arred(ruido, 2), ruido_fino_mediano: arred(ruidoMediano, 2), ruido_no_fundo_liso: ruidoNoFundo === null ? null : arred(ruidoNoFundo, 2),
  };
  const usada = reduzidas[escala], encolheu = W / usada.w;
  const brutos = escala === 2 ? naMetade : blocosDe(usada, COLS, LINS);
  const modelo = (20 * ruido * ruido + 1.67) / (encolheu * encolheu); // o mínimo que o grão e o arredondamento põem no laplaciano
  const piso = Math.max(modelo * 1.08, p10De(brutos, 'lapVar') * 1.35), pisoVariacao = p10De(brutos, 'variacao') * 1.35;
  const LISO = 14, [NITIDO, DESFOCADO] = LIMITES[escala];
  // Bloco com texto (mais de 15% dele coberto pelas linhas achadas pelo ler-texto.mjs): a letra é nítida e faria a
  // foto de trás parecer nítida. Ele fica fora das contas de nitidez e de foco dos planos, se sobrar o bastante.
  const cobertoPorTexto = (j) => {
    if (!caixasTexto.length) return false;
    const col = j % COLS, lin = Math.floor(j / COLS), xa = (col * W) / COLS, xb = ((col + 1) * W) / COLS, ya = (lin * H) / LINS, yb = ((lin + 1) * H) / LINS;
    let a = 0; for (const c of caixasTexto) { const ix = Math.min(xb, c.x1) - Math.max(xa, c.x0), iy = Math.min(yb, c.y1) - Math.max(ya, c.y0); if (ix > 0 && iy > 0) a += ix * iy; }
    return a / ((xb - xa) * (yb - ya)) > 0.15;
  };
  const blocos = brutos.map((b, j) => {
    const variacao = Math.max(0, b.variacao - pisoVariacao), fino = Math.max(0, b.lapVar - piso), razao = fino / (variacao + 1);
    return { tipo: variacao < LISO ? 'L' : razao >= NITIDO ? 'N' : razao < DESFOCADO ? 'D' : 'M', lapVar: b.lapVar, variacao, razao, luz: b.luz, texto: cobertoPorTexto(j) };
  });
  const semTexto = blocos.filter((b) => !b.texto).length >= nb * 0.4;
  const contaBloco = (b) => !(semTexto && b.texto);
  const zonaDoBloco = (j) => Math.min(2, Math.floor((Math.floor(j / COLS) * 3) / LINS)) * 3 + Math.min(2, Math.floor(((j % COLS) * 3) / COLS));
  const porZona = Array.from({ length: 9 }, () => ({ N: 0, M: 0, D: 0, L: 0, n: 0 }));
  blocos.forEach((b, j) => { if (!contaBloco(b)) return; const z = porZona[zonaDoBloco(j)]; z[b.tipo]++; z.n++; });
  const nbConta = Math.max(1, blocos.filter(contaBloco).length);
  const conta = (t) => blocos.filter((b) => contaBloco(b) && b.tipo === t).length;
  const zonasCom = (t, minimo) => porZona.map((z, i) => (z.n && z[t] / z.n >= minimo ? i : -1)).filter((i) => i >= 0);
  const zonasNitidas = zonasCom('N', 0.3), zonasQuase = zonasCom('M', 0.3), zonasDesfocadas = zonasCom('D', 0.3), zonasLisas = zonasCom('L', 0.7);
  const nitidez = {
    colunas: COLS, linhas: LINS, bloco_px: Math.round(BASE / COLS),
    legenda: 'N = nítido, M = quase nítido (desfoque leve), D = desfocado, L = liso (sem detalhe para medir)',
    mapa: Array.from({ length: LINS }, (_, l) => blocos.slice(l * COLS, (l + 1) * COLS).map((b) => b.tipo).join('')),
    variancia_do_laplaciano: Array.from({ length: LINS }, (_, l) => blocos.slice(l * COLS, (l + 1) * COLS).map((b) => arred(b.lapVar))),
    medido_em: `a imagem com ${usada.w} px de largura${escala === 4 ? ' (tem grão ou textura fina em toda parte: só o desfoque grande aparece)' : ''}`,
    sem_os_blocos_de_texto: semTexto && blocos.some((b) => b.texto),
    nitido: arred((conta('N') / nbConta) * 100), quase: arred((conta('M') / nbConta) * 100), desfocado: arred((conta('D') / nbConta) * 100), liso: arred((conta('L') / nbConta) * 100),
    onde_nitido: juntarZonas(zonasNitidas), onde_quase: juntarZonas(zonasQuase), onde_desfocado: juntarZonas(zonasDesfocadas), onde_liso: juntarZonas(zonasLisas),
  };
  nitidez.frase_nitido = zonasNitidas.length ? `o que está nítido fica em: ${nitidez.onde_nitido.join(', ')}` : 'quase nada nítido para medir';
  nitidez.frase_desfocado = zonasDesfocadas.length ? `o que está desfocado fica em: ${nitidez.onde_desfocado.join(', ')}${zonasQuase.length ? ` (desfoque leve em: ${nitidez.onde_quase.join(', ')})` : ''}`
    : zonasQuase.length ? `nenhum desfoque forte; desfoque leve em: ${nitidez.onde_quase.join(', ')}`
      : conta('D') / nbConta >= 0.04 ? 'há pouco desfoque, espalhado (veja o mapa de nitidez)' : 'nada desfocado: o que tem detalhe está nítido';
  if (nitidez.sem_os_blocos_de_texto) nitidez.frase_nitido += ' (contado sem os blocos de texto)';

  // MARGENS: as bordas fortes (letra, contorno do assunto). A caixa vai da primeira à última coluna e linha que têm
  // borda forte de verdade (não um pontinho solto). De quebra, a imagem em quadradinhos de 10 px: o claro e o escuro
  // de cada um (G) e quantas bordas fortes ele tem (Ge), para a vinheta e a luz.
  // "Forte" é bem acima do que o grão faz: 4,5 vezes a borda do meio da lista (a mediana) e nunca menos de 22.
  const histBorda = new Float64Array(256);
  for (let i = 0; i < N; i++) histBorda[borda[i]]++;
  let bordaDoMeio = 0; { let acc = 0; for (let v = 0; v < 256; v++) { acc += histBorda[v]; if (acc >= N / 2) { bordaDoMeio = v; break; } } }
  const forte = Math.max(22, Math.ceil(4.5 * bordaDoMeio)), colunas = new Uint32Array(W), linhas = new Uint32Array(H);
  const GW = Math.max(3, Math.round(W / 10)), GH = Math.max(3, Math.round(H / 10)), NG = GW * GH, G = new Float64Array(NG), Gn = new Float64Array(NG), Ge = new Float64Array(NG), Gcor = [new Float64Array(NG), new Float64Array(NG), new Float64Array(NG)];
  for (let y = 0; y < H; y++) {
    const gy = Math.min(GH - 1, Math.floor((y * GH) / H));
    for (let x = 0; x < W; x++) {
      const i = y * W + x, g = gy * GW + Math.min(GW - 1, Math.floor((x * GW) / W));
      G[g] += L[i]; Gn[g]++; Gcor[0][g] += rgb[i * 3]; Gcor[1][g] += rgb[i * 3 + 1]; Gcor[2][g] += rgb[i * 3 + 2];
      if (borda[i] >= forte) { colunas[x]++; linhas[y]++; Ge[g]++; }
    }
  }
  for (let g = 0; g < NG; g++) G[g] = G[g] / Gn[g] / 2.55;
  const minCol = Math.max(4, Math.round(H * 0.004)), minLin = Math.max(4, Math.round(W * 0.004));
  let x0 = -1, x1 = -1, y0 = -1, y1 = -1;
  for (let x = 0; x < W; x++) if (colunas[x] >= minCol) { if (x0 < 0) x0 = x; x1 = x; }
  for (let y = 0; y < H; y++) if (linhas[y] >= minLin) { if (y0 < 0) y0 = y; y1 = y; }
  let margens = null;
  const baseH = Math.round(H * fator);
  if (x0 >= 0 && y0 >= 0) {
    const px = (v) => Math.round(v * fator);
    const m = { esquerda: px(x0), direita: px(W - 1 - x1), cima: px(y0), baixo: px(H - 1 - y1) };
    const lado1 = (v, total) => ({ px: v, pct: arred((v / total) * 100) });
    margens = {
      base: { largura: BASE, altura: baseH },
      caixa: { x: m.esquerda, y: m.cima, largura: BASE - m.esquerda - m.direita, altura: baseH - m.cima - m.baixo },
      esquerda: lado1(m.esquerda, BASE), direita: lado1(m.direita, BASE), cima: lado1(m.cima, baseH), baixo: lado1(m.baixo, baseH),
      encosta_na_borda: Object.entries(m).filter(([lado2, v]) => v / (lado2 === 'cima' || lado2 === 'baixo' ? baseH : BASE) < 0.012).map(([lado2]) => lado2),
    };
  }

  // O FUNDO LISO: os quadradinhos sem contorno, ligados à borda da imagem e da cor de fundo. A busca sai da borda e
  // anda de vizinho em vizinho enquanto não bate num contorno nem num salto de claro e escuro. O miolo liso de uma
  // letra grossa ou de uma forma fica de fora, porque o contorno dela barra o caminho.
  const doFundo = new Uint8Array(NG);
  if (corFundo) {
    const alvo = oklab(...corFundo), pilha = [];
    const tenta = (g, de) => {
      if (doFundo[g] || Ge[g] > 0) return;
      if (de < 0) { const c = oklab(Gcor[0][g] / Gn[g], Gcor[1][g] / Gn[g], Gcor[2][g] / Gn[g]); if (Math.hypot(c[0] - alvo[0], c[1] - alvo[1], c[2] - alvo[2]) > 0.08) return; }
      else if (Math.abs(G[g] - G[de]) > 4) return;
      doFundo[g] = 1; pilha.push(g);
    };
    for (let gx = 0; gx < GW; gx++) { tenta(gx, -1); tenta((GH - 1) * GW + gx, -1); }
    for (let gy = 0; gy < GH; gy++) { tenta(gy * GW, -1); tenta(gy * GW + GW - 1, -1); }
    while (pilha.length) { const p = pilha.pop(), x = p % GW, y = (p - x) / GW; if (x > 0) tenta(p - 1, p); if (x < GW - 1) tenta(p + 1, p); if (y > 0) tenta(p - GW, p); if (y < GH - 1) tenta(p + GW, p); }
  }

  // VINHETA: as bordas são mais escuras que o centro? Se a imagem tem fundo liso suficiente, a resposta sai só dele
  // (quanto o fundo escurece do centro para o canto), para a letra ou o assunto claro no meio não contarem como
  // vinheta. Sem fundo liso, vale a imagem toda (a mediana do centro contra a dos cantos).
  const lisa = (g) => doFundo[g] === 1;
  const onde = (teste) => { const v = []; for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) { const fx = (gx + 0.5) / GW, fy = (gy + 0.5) / GH; if (teste(fx, fy)) v.push(G[gy * GW + gx]); } return v; };
  const mediana = (v) => (v.length ? Float64Array.from(v).sort()[Math.floor(v.length / 2)] : 0), media = (v) => (v.length ? v.reduce((s, q) => s + q, 0) / v.length : 0);
  const centro = mediana(onde((fx, fy) => Math.hypot(fx - 0.5, fy - 0.5) < 0.2));
  const cantos = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([cx, cy]) => mediana(onde((fx, fy) => Math.abs(fx - cx) < 0.18 && Math.abs(fy - cy) < 0.18)));
  const aro = mediana(onde((fx, fy) => Math.min(fx, 1 - fx, fy, 1 - fy) < 0.1));
  const mediaCantos = media(cantos), quedaCantos = centro - mediaCantos, quedaBordas = centro - aro, cantosEscuros = cantos.filter((v) => v < centro - 2).length;
  // O fundo liso em quatro anéis, do centro (0) para os cantos (3), e em cada canto. E as somas para o plano da luz.
  const aneis = [[], [], [], []], cantosDoFundo = [[], [], [], []];
  let fn = 0, fl = 0, fu = 0, fv = 0, fuu = 0, fvv = 0, fuv = 0, fuL = 0, fvL = 0;
  for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
    const g = gy * GW + gx; if (!lisa(g)) continue;
    const u = (gx + 0.5) / GW - 0.5, v = (gy + 0.5) / GH - 0.5, ro = (u * u + v * v) / 0.5, l = G[g]; // ro: 0 no centro, 1 no canto
    aneis[Math.min(3, Math.floor(ro * 4))].push(l);
    if (Math.abs(u) > 0.32 && Math.abs(v) > 0.32) cantosDoFundo[(v > 0 ? 2 : 0) + (u > 0 ? 1 : 0)].push(l);
    fn++; fl += l; fu += u; fv += v; fuu += u * u; fvv += v * v; fuv += u * v; fuL += u * l; fvL += v * l;
  }
  const parteLisa = fn / NG, minimo = Math.max(12, NG * 0.01), dentro = aneis.findIndex((a, k) => k < 3 && a.length >= minimo);
  let noFundo = null;
  if (dentro >= 0 && aneis[3].length >= minimo) {
    const luzDentro = mediana(aneis[dentro]), medidos = cantosDoFundo.filter((c) => c.length >= 8).map(mediana);
    noFundo = {
      parte_lisa: arred(parteLisa * 100), comparado: `o fundo ${['no centro', 'perto do centro', 'a meio caminho do canto'][dentro]} contra o fundo nos cantos`,
      luz_de_dentro: arred(luzDentro), luz_nos_cantos: arred(mediana(aneis[3])), queda: arred(luzDentro - mediana(aneis[3])),
      cantos_medidos: medidos.length, cantos_mais_escuros: medidos.filter((c) => c < luzDentro - 2).length,
    };
  }
  const temVinheta = noFundo
    ? noFundo.queda >= 5 && noFundo.cantos_medidos >= 2 && noFundo.cantos_mais_escuros >= Math.min(3, noFundo.cantos_medidos)
    : cantosEscuros >= 3 && quedaCantos >= 5 && quedaBordas >= 3;
  const queda = noFundo ? noFundo.queda : quedaCantos;
  const vinheta = {
    tipo: !temVinheta ? 'sem vinheta' : queda < 12 ? 'leve' : queda < 22 ? 'média' : 'forte',
    queda: arred(queda), unidade: 'pontos de luz (0 a 100) do centro até o canto',
    como: noFundo ? 'medida só no fundo liso' : 'medida na imagem toda (não há fundo liso suficiente): um assunto claro no meio também conta',
    no_fundo_liso: noFundo,
    na_imagem_toda: {
      luz_do_centro: arred(centro), luz_das_bordas: arred(aro), luz_dos_cantos: arred(mediaCantos),
      cantos: { em_cima_esquerda: arred(cantos[0]), em_cima_direita: arred(cantos[1]), embaixo_esquerda: arred(cantos[2]), embaixo_direita: arred(cantos[3]) },
      cantos_mais_escuros_que_o_centro: cantosEscuros, queda_nos_cantos: arred(quedaCantos), queda_nas_bordas: arred(quedaBordas),
    },
  };

  // LUZ: o plano inclinado que melhor acompanha o claro e o escuro; ele sobe para o lado mais claro. Na imagem toda
  // e, se houver fundo liso, só nele (o degradê do fundo).
  const LADOS = ['da direita', 'de cima à direita', 'de cima', 'de cima à esquerda', 'da esquerda', 'de baixo à esquerda', 'de baixo', 'de baixo à direita'];
  const CLARO = ['à direita', 'em cima à direita', 'em cima', 'em cima à esquerda', 'à esquerda', 'embaixo à esquerda', 'embaixo', 'embaixo à direita'];
  const ladoDe = (ix, iy) => ((Math.round((Math.atan2(-iy, ix) * 180) / Math.PI / 45) % 8) + 8) % 8;
  let suu = 0, svv = 0, suL = 0, svL = 0;
  for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) { const u = (gx + 0.5) / GW - 0.5, v = (gy + 0.5) / GH - 0.5, l = G[gy * GW + gx]; suu += u * u; svv += v * v; suL += u * l; svL += v * l; }
  const incX = suL / suu, incY = svL / svv, diferenca = Math.hypot(incX, incY), lado = ladoDe(incX, incY);
  const zonasLuz = Array.from({ length: 9 }, (_, z) => arred(media(onde((fx, fy) => Math.min(2, Math.floor(fy * 3)) * 3 + Math.min(2, Math.floor(fx * 3)) === z))));
  let luzFundo = null;
  if (fn && parteLisa >= 0.12 && fuu / fn - (fu / fn) ** 2 >= 0.01 && fvv / fn - (fv / fn) ** 2 >= 0.01) {
    // mínimos quadrados de L = a + b.u + c.v só nos quadradinhos lisos (sistema 3 x 3, pela regra de Cramer)
    const det = fn * (fuu * fvv - fuv * fuv) - fu * (fu * fvv - fuv * fv) + fv * (fu * fuv - fuu * fv);
    if (Math.abs(det) > 1e-9) {
      const bu = (fn * (fuL * fvv - fuv * fvL) - fl * (fu * fvv - fuv * fv) + fv * (fu * fvL - fuL * fv)) / det;
      const bv = (fn * (fuu * fvL - fuL * fuv) - fu * (fu * fvL - fuL * fv) + fl * (fu * fuv - fuu * fv)) / det;
      const dif = Math.hypot(bu, bv);
      luzFundo = { parte_lisa: arred(parteLisa * 100), lado_mais_claro: dif >= 4 ? CLARO[ladoDe(bu, bv)] : 'nenhum (fundo chapado, sem degradê)', diferenca: arred(dif) };
    }
  }
  const luz = {
    de_onde: diferenca >= 6 ? LADOS[lado] : 'sem lado dominante', lado_mais_claro: diferenca >= 6 ? CLARO[lado] : 'nenhum',
    diferenca: arred(diferenca), forca: diferenca < 6 ? 'uniforme' : diferenca < 14 ? 'leve' : diferenca < 28 ? 'média' : 'forte',
    unidade: 'pontos de luz (0 a 100) de um lado ao outro da imagem',
    no_fundo_liso: luzFundo,
    luz_por_zona: { ordem: 'três linhas (em cima, meio, embaixo), cada uma da esquerda para a direita', valores: [zonasLuz.slice(0, 3), zonasLuz.slice(3, 6), zonasLuz.slice(6, 9)] },
  };

  // PONTO DE LUZ: a mancha mais clara, se ela for bem mais clara que o resto, pequena, de borda suave e sem
  // contorno dentro (um brilho, não uma letra ou uma forma clara de borda dura).
  const Gb = new Float64Array(NG);
  {
    const t = new Float64Array(NG), R = 4, sgm = 1.6, k = []; let ks = 0;
    for (let i = -R; i <= R; i++) { const w = Math.exp(-(i * i) / (2 * sgm * sgm)); k.push(w); ks += w; }
    for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) { let s = 0; for (let i = -R; i <= R; i++) s += G[gy * GW + Math.min(GW - 1, Math.max(0, gx + i))] * k[i + R]; t[gy * GW + gx] = s / ks; }
    for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) { let s = 0; for (let i = -R; i <= R; i++) s += t[Math.min(GH - 1, Math.max(0, gy + i)) * GW + gx] * k[i + R]; Gb[gy * GW + gx] = s / ks; }
  }
  let pico = -1, topo = 0; for (let g = 0; g < NG; g++) if (Gb[g] > pico) { pico = Gb[g]; topo = g; }
  const medianaG = mediana(Gb);
  const mancha = (nivel) => {
    const visto = new Uint8Array(NG), pilha = [topo], dentro = []; visto[topo] = 1;
    while (pilha.length) {
      const p = pilha.pop(); dentro.push(p); const x = p % GW, y = (p - x) / GW;
      for (const [q, ok] of [[p - 1, x > 0], [p + 1, x < GW - 1], [p - GW, y > 0], [p + GW, y < GH - 1]]) if (ok && !visto[q] && Gb[q] >= nivel) { visto[q] = 1; pilha.push(q); }
    }
    return dentro;
  };
  const m50 = mancha(medianaG + 0.5 * (pico - medianaG)), m80 = mancha(medianaG + 0.8 * (pico - medianaG));
  const contorno = m50.reduce((s, g) => s + Ge[g], 0) / Math.max(1, m50.reduce((s, g) => s + Gn[g], 0));
  const ppx = ((topo % GW) + 0.5) / GW, ppy = (Math.floor(topo / GW) + 0.5) / GH;
  const ehPonto = pico - medianaG >= 20 && pico >= 50 && m50.length / NG <= 0.25 && m50.length / Math.max(1, m80.length) >= 1.5 && contorno < 0.015;
  const pontoDeLuz = ehPonto ? { x: arred(ppx * 100), y: arred(ppy * 100), onde: ZONAS[Math.min(2, Math.floor(ppy * 3)) * 3 + Math.min(2, Math.floor(ppx * 3))], tamanho: arred((m50.length / NG) * 100), luz: arred(pico), acima_do_resto: arred(pico - medianaG) } : null;

  return { tom, contraste, nitidez, vinheta, luz, pontoDeLuz, grao, margens, blocos, COLS, LINS, escala, piso };
}

// ---------------------------------------------------------------- a folha anotada
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function quebrar(texto, largura) {
  const linhas = []; let atual = '';
  for (const p of texto.split(' ')) { if (atual && (atual + ' ' + p).length > largura) { linhas.push(atual); atual = p; } else atual = atual ? `${atual} ${p}` : p; }
  if (atual) linhas.push(atual);
  return linhas;
}
async function montarFolha(sharp, rgb, W, H, r, d, saida) {
  const PAD = 24, X0 = 92, Y0 = 92, IW = 720, IH = Math.round((IW * H) / W);
  const XR = X0 + IW + 86, MW = 380, MH = Math.round((MW * H) / W), XR2 = XR + MW + 24, LARG = XR2 + MW + PAD;
  const F = 'font-family="Arial, Helvetica, sans-serif"', CLARO = '#e8eaee', APAGADO = '#aab0ba', ROSA = '#ff2d95';
  const s = [];
  const txt = (x, y, t, { tam = 16, cor = CLARO, ancora = 'start', peso = 400 } = {}) => s.push(`<text x="${x}" y="${y}" ${F} font-size="${tam}" font-weight="${peso}" fill="${cor}" text-anchor="${ancora}">${esc(t)}</text>`);
  const etiqueta = (x, y, t, ancora = 'middle') => { // texto numa plaquinha, para ler em cima de qualquer imagem
    const larg = t.length * 8.6 + 16, xx = ancora === 'middle' ? x - larg / 2 : ancora === 'end' ? x - larg : x;
    s.push(`<rect x="${xx}" y="${y - 18}" width="${larg}" height="25" rx="5" fill="#101114" fill-opacity="0.88"/>`);
    txt(xx + larg / 2, y, t, { tam: 15, cor: '#ffffff', ancora: 'middle', peso: 700 });
  };
  // título
  txt(PAD, 34, `${r.arquivo.length > 44 ? `${r.arquivo.slice(0, 41)}...` : r.arquivo}   |   ${r.original.largura} x ${r.original.altura} px   |   formato ${r.formato}`, { tam: 19, peso: 700 });
  const BW = r.base.largura, BH = r.base.altura;
  txt(PAD, 58, `Grade de 10 em 10%. Em cima e à esquerda: %. Embaixo e à direita: px na base de ${BW} px de largura.`, { tam: 14, cor: APAGADO });
  // grade e números
  for (let k = 0; k <= 10; k++) {
    const x = X0 + (IW * k) / 10, y = Y0 + (IH * k) / 10;
    txt(x, Y0 - 9, `${k * 10}%`, { tam: 14, cor: APAGADO, ancora: 'middle' });
    txt(x, Y0 + IH + 20, `${Math.round((BW * k) / 10)}`, { tam: 14, cor: APAGADO, ancora: 'middle' });
    txt(X0 - 9, y + 5, `${k * 10}%`, { tam: 14, cor: APAGADO, ancora: 'end' });
    txt(X0 + IW + 9, y + 5, `${Math.round((BH * k) / 10)}`, { tam: 14, cor: APAGADO });
    if (k > 0 && k < 10) {
      s.push(`<line x1="${x}" y1="${Y0}" x2="${x}" y2="${Y0 + IH}" stroke="#ffffff" stroke-opacity="0.42" stroke-width="1"/><line x1="${x + 1}" y1="${Y0}" x2="${x + 1}" y2="${Y0 + IH}" stroke="#000000" stroke-opacity="0.42" stroke-width="1"/>`);
      s.push(`<line x1="${X0}" y1="${y}" x2="${X0 + IW}" y2="${y}" stroke="#ffffff" stroke-opacity="0.42" stroke-width="1"/><line x1="${X0}" y1="${y + 1}" x2="${X0 + IW}" y2="${y + 1}" stroke="#000000" stroke-opacity="0.42" stroke-width="1"/>`);
    }
  }
  s.push(`<rect x="${X0}" y="${Y0}" width="${IW}" height="${IH}" fill="none" stroke="#5b6170" stroke-width="1"/>`);
  // a caixa do conteúdo e as quatro margens
  if (r.margens) {
    const e = IW / BW, c = r.margens.caixa, bx = X0 + c.x * e, by = Y0 + c.y * e, bw = c.largura * e, bh = c.altura * e, mx = bx + bw / 2, my = by + bh / 2;
    s.push(`<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="none" stroke="#000000" stroke-opacity="0.6" stroke-width="5"/><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="none" stroke="${ROSA}" stroke-width="2.5"/>`);
    const seta = (x1, y1, x2, y2) => s.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${ROSA}" stroke-width="2.5" stroke-dasharray="6 4"/>`);
    seta(X0, my, bx, my); seta(bx + bw, my, X0 + IW, my); seta(mx, Y0, mx, by); seta(mx, by + bh, mx, Y0 + IH);
    const m = r.margens, f = (l) => `${l.px} px | ${num(l.pct, 1)}%`;
    etiqueta(bx + 8, my + 30, `esquerda ${f(m.esquerda)}`, 'start'); etiqueta(bx + bw - 8, my + 30, `direita ${f(m.direita)}`, 'end');
    etiqueta(mx, by + 28, `em cima ${f(m.cima)}`); etiqueta(mx, by + bh - 12, `embaixo ${f(m.baixo)}`);
  }
  // as linhas de texto achadas (azul = título, amarelo = apoio, lilás = micro texto)
  if (r.caixasTexto?.length) {
    const e = IW / W, COR = { 'título': '#00d8ff', apoio: '#ffe14a', micro: '#e27bff' };
    for (const c of r.caixasTexto) s.push(`<rect x="${X0 + c.x0 * e - 2}" y="${Y0 + c.y0 * e - 2}" width="${(c.x1 - c.x0) * e + 4}" height="${(c.y1 - c.y0) * e + 4}" fill="none" stroke="${COR[c.papel]}" stroke-width="2"/>`);
    txt(PAD, Y0 + IH + 44, 'Texto achado: azul = título, amarelo = apoio, lilás = micro texto. Confira se cada caixa é texto de verdade.', { tam: 14, cor: APAGADO });
  }
  // mapa de nitidez
  const CORES = { N: '#2fd17c', M: '#f2c230', D: '#5f7bff' };
  txt(XR, Y0 - 34, 'NITIDEZ', { tam: 17, peso: 700 });
  { let lx = XR; for (const [k, nome] of [['N', 'nítido'], ['M', 'quase'], ['D', 'desfocado'], ['L', 'liso']]) {
    s.push(`<rect x="${lx}" y="${Y0 - 23}" width="13" height="13" fill="${CORES[k] || '#3a3d45'}" stroke="#8a90a0" stroke-width="0.6"/>`); txt(lx + 18, Y0 - 11, nome, { tam: 14, cor: APAGADO }); lx += 30 + nome.length * 7.6; } }
  const bw2 = MW / r.COLS, bh2 = MH / r.LINS;
  r.blocos.forEach((b, j) => {
    const x = XR + (j % r.COLS) * bw2, y = Y0 + Math.floor(j / r.COLS) * bh2;
    if (b.tipo !== 'L') s.push(`<rect x="${x}" y="${y}" width="${bw2}" height="${bh2}" fill="${CORES[b.tipo]}" fill-opacity="${b.texto ? 0.18 : 0.5}"/>`);
    s.push(`<rect x="${x}" y="${y}" width="${bw2}" height="${bh2}" fill="none" stroke="#000000" stroke-opacity="0.35" stroke-width="1"/>`);
  });
  // mapa de profundidade
  txt(XR2, Y0 - 34, 'PROFUNDIDADE', { tam: 17, peso: 700 });
  txt(XR2, Y0 - 11, d ? 'claro = perto, escuro = longe. O número é o plano.' : 'sem leitura de planos', { tam: 14, cor: APAGADO });
  if (!d) {
    s.push(`<rect x="${XR2}" y="${Y0}" width="${MW}" height="${MH}" fill="#202229" stroke="#3a3d45"/>`);
    quebrar(r.planos_aviso || 'Sem leitura de planos.', 40).forEach((l, i) => txt(XR2 + 16, Y0 + 40 + i * 22, l, { tam: 15, cor: APAGADO }));
  } else if (r.planos) {
    for (const p of r.planos.lista) if (p.rotulo) etiqueta(XR2 + (p.rotulo.x / 100) * MW, Y0 + (p.rotulo.y / 100) * MH + 6, String(p.plano));
  }
  // paleta
  let y = Y0 + MH + 40;
  txt(XR, y, 'PALETA (as 6 cores que mais ocupam)', { tam: 17, peso: 700 }); y += 14;
  const sw = (2 * MW + 24 - 5 * 8) / 6;
  r.paleta.forEach((c, k) => {
    const x = XR + k * (sw + 8);
    s.push(`<rect x="${x}" y="${y}" width="${sw}" height="50" rx="4" fill="${c.hex}" stroke="#6a7080" stroke-width="1"/>`);
    txt(x + sw / 2, y + 70, c.hex, { tam: 16, ancora: 'middle', peso: 700 }); txt(x + sw / 2, y + 90, `${num(c.parte, 1)}%`, { tam: 15, cor: APAGADO, ancora: 'middle' });
  });
  y += 122;
  const amostra = (x, cor, rotulo) => { s.push(`<rect x="${x}" y="${y - 22}" width="30" height="30" rx="4" fill="${cor || '#202229'}" stroke="#6a7080" stroke-width="1"/>`); txt(x + 40, y, rotulo, { tam: 16 }); };
  amostra(XR, r.fundo.hex, `fundo ${r.fundo.hex} (${r.fundo.liso ? 'liso' : 'variado'}, ${num(r.fundo.parte_da_borda)}% da borda)`);
  amostra(XR + MW + 24, r.destaque?.hex, r.destaque ? `destaque ${r.destaque.hex} (${num(r.destaque.parte, 1)}%)` : 'sem cor de destaque');
  y += 38;
  for (const frase of r.frases) for (const l of quebrar(frase, 88)) { txt(XR, y, l, { tam: 16 }); y += 23; }
  const ALT = Math.max(Y0 + IH + 60, y + PAD - 8);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${LARG}" height="${ALT}" viewBox="0 0 ${LARG} ${ALT}">${s.join('')}</svg>`;
  const fonte = () => sharp(rgb, { raw: { width: W, height: H, channels: 3 } });
  const camadas = [
    { input: await fonte().resize(IW, IH, { fit: 'fill' }).png().toBuffer(), left: X0, top: Y0 },
    { input: await fonte().resize(MW, MH, { fit: 'fill' }).greyscale().linear(0.6, 8).png().toBuffer(), left: XR, top: Y0 },
  ];
  if (d) {
    const cinza = Buffer.alloc(W * H);
    for (let i = 0; i < W * H; i++) cinza[i] = Math.round(d[i] * 255);
    camadas.push({ input: await sharp(cinza, { raw: { width: W, height: H, channels: 1 } }).resize(MW, MH, { fit: 'fill' }).png().toBuffer(), left: XR2, top: Y0 });
  }
  camadas.push({ input: Buffer.from(svg), left: 0, top: 0 });
  await sharp({ create: { width: LARG, height: ALT, channels: 3, background: '#17181b' } }).composite(camadas).jpeg({ quality: 90, chromaSubsampling: '4:4:4' }).toFile(saida);
}

// ---------------------------------------------------------------- ler uma imagem
const FORMATOS = [['1:1', 1], ['4:5', 0.8], ['3:4', 0.75], ['2:3', 2 / 3], ['9:16', 0.5625], ['16:9', 16 / 9], ['1,91:1', 1.91], ['5:4', 1.25], ['4:3', 4 / 3]];
// O miolo de uma mancha numa grade: o ponto mais longe da borda dela (para escrever o número do plano na folha).
function mioloDe(dentro, gw, gh) {
  const dist = new Int32Array(gw * gh), GRANDE = gw + gh;
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) {
    const i = y * gw + x;
    dist[i] = dentro[i] ? Math.min(x > 0 ? dist[i - 1] + 1 : 1, y > 0 ? dist[i - gw] + 1 : 1, GRANDE) : 0;
  }
  let melhor = -1, onde = -1;
  for (let y = gh - 1; y >= 0; y--) for (let x = gw - 1; x >= 0; x--) {
    const i = y * gw + x;
    if (dentro[i]) dist[i] = Math.min(dist[i], x < gw - 1 ? dist[i + 1] + 1 : 1, y < gh - 1 ? dist[i + gw] + 1 : 1);
    if (dist[i] > melhor) { melhor = dist[i]; onde = i; }
  }
  return melhor > 0 ? { x: ((onde % gw) + 0.5) / gw, y: (Math.floor(onde / gw) + 0.5) / gh } : null;
}

// Mede um arquivo e devolve tudo (sem gravar nada). O teste-de-estilo.mjs usa esta mesma função, para a capa e as
// referências serem medidas do mesmo jeito.
export async function medirArquivo(arq, { sharp, prof = null, ort = null, avisoPlanos = 'Leitura de planos pulada.' }) {
  let meta, foto;
  const reduzidas = {};
  try {
    meta = await sharp(arq).metadata();
    const deitada = (meta.orientation || 1) >= 5, ow = deitada ? meta.height : meta.width, oh = deitada ? meta.width : meta.height;
    // Imagem maior que a base é reduzida para 1080 de largura. Menor fica do tamanho que é (ampliar inventaria
    // desfoque); só os números em px é que são passados para a base.
    const W = Math.max(64, Math.min(BASE, ow)), H = Math.max(8, Math.round((oh * W) / ow));
    foto = await sharp(arq).rotate().flatten({ background: '#ffffff' }).toColourspace('srgb').removeAlpha().resize(W, H, { fit: 'fill', kernel: 'lanczos3' }).raw().toBuffer({ resolveWithObject: true });
    meta = { largura: ow, altura: oh };
    for (const [k, larg] of [[2, BASE / 2], [4, BASE / 4]]) {
      const w = Math.max(32, Math.min(larg, ow)), h = Math.max(8, Math.round((oh * w) / ow));
      const p = await sharp(arq).rotate().flatten({ background: '#ffffff' }).toColourspace('srgb').removeAlpha().resize(w, h, { fit: 'fill', kernel: 'lanczos3' }).raw().toBuffer();
      const l = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) l[i] = luma(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]);
      reduzidas[k] = { l, w, h };
    }
  } catch (e) {
    console.log(`  ${basename(arq)}: não consegui abrir (${e.message}). Se for HEIC (iPhone), exporte como JPG ou PNG antes.`);
    return null;
  }
  const rgb = foto.data, W = foto.info.width, H = foto.info.height, fator = BASE / W, base = { largura: BASE, altura: Math.round(H * fator) };
  const { cores, fundo, destaque, pulou } = paletaDe(rgb, W, H);
  const texto = lerTexto ? lerTexto.acharTexto(rgb, W, H, fator) : null;
  const caixasTexto = texto?._caixas || [];
  const m = medir(rgb, W, H, fator, fundo.borda >= 40 ? fundo.rgb : null, reduzidas, caixasTexto);
  if (depurar) { // para calibrar: o detalhe fino sobre a variação (x 1000) nos blocos que têm variação
    const v = m.blocos.filter((b) => b.tipo !== 'L').map((b) => b.razao * 1000).sort((p, q) => p - q), em = (p) => (v.length ? Math.round(v[Math.floor((v.length - 1) * p)]) : '-');
    console.log(`  [calibrar] ruído fino ${m.grao.ruido_fino}, ruído no fundo liso ${m.grao.ruido_no_fundo_liso}, escala ${m.escala}, piso ${m.piso.toFixed(1)}, blocos com variação ${v.length}: p10 ${em(0.1)}  p25 ${em(0.25)}  p50 ${em(0.5)}  p75 ${em(0.75)}  p90 ${em(0.9)}`);
  }
  const proporcao = W / H, formato = FORMATOS.find(([, v]) => Math.abs(proporcao / v - 1) < 0.025)?.[0] || `${meta.largura} x ${meta.altura}`;
  const avisos = [];
  if (meta.largura < BASE * 0.9) avisos.push(`A referência é pequena (${meta.largura} px de largura). Foi medida do tamanho que é; as medidas em px foram passadas para a base de ${BASE}. Abaixo de 1080 px o grão, o micro texto e o desfoque leve somem: se der, peça um print maior (o post aberto no celular, sem zoom).`);
  if (m.margens?.encosta_na_borda.length) avisos.push(`O conteúdo encosta na borda (${m.margens.encosta_na_borda.join(', ')}): deve ser foto ou forma que sangra. ${texto?.medido ? 'Use a margem do TEXTO (a linha "Texto"), não esta.' : 'A margem do texto, meça na grade da folha.'}`);
  if (texto?.medido && texto.titulo?.medido !== false && texto.titulo.altura_da_letra_pct_largura < 5) avisos.push('O maior texto achado é pequeno (letra com menos de 5% da largura). Se a referência tem uma palavra grande, ela não separou do fundo: meça a palavra grande na grade.');
  if (pulou?.length) avisos.push(`Cor de pele pulada no destaque: ${pulou.map((c) => c.hex).join(', ')}.`);

  // Os planos (se o profundidade.mjs e o modelo estiverem aqui).
  let d = null, planos = null;
  if (prof) {
    d = await prof.medirProfundidade(rgb, W, H, { ort, sharp });
    const n = prof.contarPlanos(d), lista = prof.separarPlanos(d, W, H, n);
    const cortes = lista.map((p) => p.ate), doPlano = (v) => { let k = 0; while (k < n - 1 && v >= cortes[k]) k++; return k; };
    // o foco de cada plano: os blocos de nitidez que caem nele
    const foco = lista.map(() => ({ N: 0, M: 0, D: 0, L: 0, n: 0 }));
    m.blocos.forEach((b, j) => {
      const col = j % m.COLS, lin = Math.floor(j / m.COLS), xa = Math.floor((col * W) / m.COLS), xb = Math.floor(((col + 1) * W) / m.COLS), ya = Math.floor((lin * H) / m.LINS), yb = Math.floor(((lin + 1) * H) / m.LINS);
      let s = 0, q = 0; for (let y = ya; y < yb; y += 4) for (let x = xa; x < xb; x += 4) { s += d[y * W + x]; q++; }
      if (b.texto && m.nitidez.sem_os_blocos_de_texto) return;
      const f = foco[doPlano(s / Math.max(1, q))]; f[b.tipo]++; f.n++;
    });
    // onde escrever o número de cada plano na folha: no miolo da maior área dele
    const gw = Math.ceil(W / 8), gh = Math.ceil(H / 8), qual = new Uint8Array(gw * gh);
    for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) qual[y * gw + x] = doPlano(d[Math.min(H - 1, y * 8 + 4) * W + Math.min(W - 1, x * 8 + 4)]);
    lista.forEach((p, k) => {
      const f = foco[k], comDetalhe = f.N + f.M + f.D, miolo = mioloDe(qual.map((v) => (v === k ? 1 : 0)), gw, gh);
      p.nome = prof.nomeDoPlano(p.plano, n);
      p.foco = !f.n ? 'sem bloco inteiro para medir' : comDetalhe < f.n * 0.2 ? 'liso' : f.N / comDetalhe >= 0.5 ? 'nítido' : f.D / comDetalhe >= 0.5 ? 'desfocado' : (f.D + f.M) / comDetalhe >= 0.6 ? 'desfoque leve' : 'misto';
      p.rotulo = miolo ? { x: arred(miolo.x * 100), y: arred(miolo.y * 100) } : null;
      delete p.zonas;
    });
    planos = { quantos: n, como: 'os grupos de distância do mapa de profundidade (Depth Anything V2 Small); distância 0 = o mais longe, 1 = o mais perto', lista };
    if (fundo.borda >= 55 && fundo.parte >= 60) avisos.push(`O fundo é uma cor lisa (${num(fundo.parte)}% da imagem). Em arte chapada (texto e formas sobre cor) a leitura de planos não quer dizer nada: use os planos só se houver foto.`);
  }

  const paleta = cores.slice(0, 6).map((c) => ({ hex: c.hex, parte: arred(c.parte), luz: arred(c.luz, 0) }));
  const r = {
    arquivo: basename(arq),
    original: meta, base, medida_em: { largura: W, altura: H }, formato,
    paleta, paleta_soma: arred(paleta.reduce((s, c) => s + c.parte, 0)),
    fundo: { hex: fundo.hex, parte_da_borda: arred(fundo.borda), parte: arred(fundo.parte), liso: fundo.borda >= 55 },
    destaque: destaque ? { hex: destaque.hex, parte: arred(destaque.parte), croma: arred(destaque.croma, 3) } : null,
    destaque_pulou: pulou?.length ? pulou.map((c) => ({ hex: c.hex, parte: arred(c.parte), motivo: 'tom de pele' })) : undefined,
    tom: m.tom, contraste: m.contraste, nitidez: m.nitidez, vinheta: m.vinheta, luz: m.luz, ponto_de_luz: m.pontoDeLuz, grao: m.grao, margens: m.margens,
    texto: texto ? (({ _caixas, ...resto }) => resto)(texto) : { medido: false, motivo: 'falta o arquivo ferramentas/ler-texto.mjs' },
    planos, planos_aviso: planos ? undefined : avisoPlanos,
    frases: [], avisos,
  };
  const v = m.vinheta, t = v.na_imagem_toda, mg = m.margens, lf = m.luz.no_fundo_liso;
  const pontos = (q) => (Math.round(Math.abs(q)) === 1 ? '1 ponto' : `${num(Math.abs(q))} pontos`), miolo = v.no_fundo_liso ? 'fundo de dentro' : 'centro';
  const sobe = (q) => (Math.abs(q) < 0.5 ? `iguais ao ${miolo}` : `${pontos(q)} ${q >= 0 ? 'mais escuros' : 'mais claros'} que o ${miolo}`);
  r.frases = [
    `Tom ${m.tom.tipo} (luz média ${num(m.tom.luz_media)} de 100). Contraste ${m.contraste.tipo} (do ${num(m.contraste.luz_p5)} ao ${num(m.contraste.luz_p95)}).`,
    `Nitidez: ${m.nitidez.frase_nitido}; ${m.nitidez.frase_desfocado}.`,
    v.tipo === 'sem vinheta'
      ? `Vinheta: não tem (${v.no_fundo_liso ? `medida no fundo liso: os cantos ficam ${sobe(v.queda)}` : `medida na imagem toda: os cantos ficam ${sobe(t.queda_nos_cantos)}, ${t.cantos_mais_escuros_que_o_centro} de 4 mais escuros`}).`
      : `Vinheta ${v.tipo}: ${v.no_fundo_liso ? `no fundo liso, os cantos são ${pontos(v.queda)} mais escuros que o fundo de dentro` : `os cantos são ${pontos(v.queda)} mais escuros que o centro (medida na imagem toda: um assunto claro no meio também conta)`}.`,
    `Luz: ${m.luz.de_onde === 'sem lado dominante' ? 'sem lado mais claro na imagem toda' : `o lado mais claro da imagem é ${m.luz.lado_mais_claro} (${m.luz.forca}, ${pontos(m.luz.diferenca)} de um lado ao outro)`}.${lf ? ` No fundo liso: ${lf.diferenca < 4 ? 'chapado, sem degradê' : `mais claro ${lf.lado_mais_claro} (${pontos(lf.diferenca)})`}.` : ''} Ponto de luz forte: ${m.pontoDeLuz ? `sim, ${m.pontoDeLuz.onde} (x ${num(m.pontoDeLuz.x)}%, y ${num(m.pontoDeLuz.y)}%)` : 'não'}.`,
    `Grão: ${m.grao.tipo} (ruído ${num(m.grao.ruido, 1)}).`,
    mg ? `Margens do conteúdo na base ${BASE}: esquerda ${mg.esquerda.px} px, direita ${mg.direita.px} px, em cima ${mg.cima.px} px, embaixo ${mg.baixo.px} px.` : 'Margens: não achei borda forte para medir.',
    ...(planos ? [`Planos: ${planos.quantos}. ${planos.lista.map((p) => `${p.plano} (${p.nome.split(',')[0]}) ${num(p.parte)}% ${p.onde.join(' e ')}, ${p.foco}`).join('; ')}.`] : []),
    ...(lerTexto ? lerTexto.frasesDoTexto(texto) : []),
  ];
  return { r, rgb, W, H, m, d, caixasTexto };
}

async function lerUma(arq, pastaSaida, opcoes) {
  const inicio = Date.now();
  const medido = await medirArquivo(arq, opcoes);
  if (!medido) return false;
  const { r, rgb, W, H, m, d, caixasTexto } = medido, { sharp } = opcoes, meta = r.original, paleta = r.paleta, avisos = r.avisos;
  const nome = basename(arq, extname(arq));
  const arqJson = join(pastaSaida, `${nome}.json`), arqFolha = join(pastaSaida, `${nome}-folha.jpg`);
  writeFileSync(arqJson, `${JSON.stringify(r, null, 2)}\n`);
  await montarFolha(sharp, rgb, W, H, { ...r, blocos: m.blocos, COLS: m.COLS, LINS: m.LINS, caixasTexto }, d, arqFolha);
  console.log(`${basename(arq)} (${meta.largura} x ${meta.altura} px, ${((Date.now() - inicio) / 1000).toFixed(1)} s)`);
  console.log(`  paleta: ${paleta.map((c) => `${c.hex} ${num(c.parte)}%`).join('  ')}`);
  console.log(`  fundo ${r.fundo.hex}${r.fundo.liso ? '' : ' (variado)'}; destaque ${r.destaque ? r.destaque.hex : 'não tem'}`);
  r.frases.forEach((f) => console.log(`  ${f}`));
  avisos.forEach((a) => console.log(`  atenção: ${a}`));
  console.log(`  ${arqJson}`);
  console.log(`  ${arqFolha}`);
  return true;
}

// ---------------------------------------------------------------- a linha de comando (só quando este arquivo é rodado; o teste-de-estilo.mjs só importa)
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
const saidaPedida = opcao('--saida');
const semPlanos = flag('--sem-planos');
depurar = flag('--depurar');
const alvo = args[0] && resolve(args[0]);
if (!alvo) sair('Uso: node ferramentas/ler-referencia.mjs <imagem ou pasta> [--saida estilo/medidas] [--sem-planos]\n(a explicação está no começo deste arquivo)');
if (!existsSync(alvo)) sair(`Não achei: ${alvo}`);
const sharp = await carregar('sharp');
if (!sharp) sair(`Falta o sharp. Na pasta do projeto, rode uma vez: ${INSTALAR}`);
const EXT = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const imagens = statSync(alvo).isDirectory()
  ? readdirSync(alvo).filter((f) => EXT.has(extname(f).toLowerCase()) && !/-folha\.jpg$/i.test(f)).sort().map((f) => join(alvo, f))
  : [alvo];
if (!imagens.length) sair(`Não achei imagem (png, jpg ou webp) em ${alvo}`);
const pastaSaida = resolve(saidaPedida || join(RAIZ, 'estilo', 'medidas'));
mkdirSync(pastaSaida, { recursive: true });

// Os planos entram se o profundidade.mjs estiver ao lado, com o onnxruntime-node instalado e o modelo já baixado.
let prof = null, ort = null, avisoPlanos = 'Leitura de planos pulada (--sem-planos).';
if (!semPlanos) {
  const arqProf = join(AQUI, 'profundidade.mjs');
  if (!existsSync(arqProf)) avisoPlanos = 'Sem os planos: falta o arquivo ferramentas/profundidade.mjs.';
  else {
    const modulo = await import(pathToFileURL(arqProf).href);
    ort = await carregar('onnxruntime-node');
    if (!ort) avisoPlanos = `Sem os planos: falta o onnxruntime-node. Rode uma vez: ${INSTALAR}`;
    else if (!modulo.temModelo()) avisoPlanos = 'Sem os planos: o modelo de profundidade ainda não foi baixado. Rode uma vez: node ferramentas/profundidade.mjs --baixar';
    else { prof = modulo; avisoPlanos = null; }
  }
  if (avisoPlanos) console.log(avisoPlanos);
}
let feitas = 0;
for (const arq of imagens) if (await lerUma(arq, pastaSaida, { sharp, prof, ort, avisoPlanos })) feitas++;
if (imagens.length > 1) console.log(`${feitas} de ${imagens.length} imagens medidas em ${pastaSaida}`);
if (!lerTexto) console.log('Sem a leitura do texto: falta o arquivo ferramentas/ler-texto.mjs (copie do kit).');
process.exit(feitas ? 0 : 1);
}
