// profundidade.mjs: lê a distância de cada ponto de uma foto (o que está perto, o que está longe), no seu computador,
// de graça. A foto não sai do computador.
//
// Serve para três coisas: enxergar os PLANOS de uma foto ou de uma referência (o que está na frente, no meio e no
// fundo), separar cada plano num PNG (para pôr um elemento ENTRE dois planos) e dar o DESFOQUE DE LENTE de verdade:
// nítido num plano e cada vez mais desfocado longe dele, como numa câmera.
//
// PRECISA, UMA VEZ SÓ (no terminal, dentro da pasta do projeto):
//   npm install onnxruntime-node sharp
// São as mesmas duas peças do recortar.mjs: quem já recorta não precisa instalar nada. onnxruntime-node (Microsoft,
// licença MIT) roda o modelo; sharp (licença Apache 2.0) abre e grava as imagens. Não precisa de placa de vídeo nem
// de Python. Funciona no Windows e no Mac.
//
// O MODELO (o "cérebro" que mede a distância) baixa sozinho na primeira vez, para ferramentas/modelos/:
//   Depth Anything V2 Small, uns 99 MB. Uns 2 a 6 s por foto no processador.
// Licença Apache 2.0: pode usar em trabalho comercial. (As versões maiores desse modelo NÃO podem: por isso só a
// Small entra aqui.) Vem do Hugging Face, no formato ONNX publicado em onnx-community/depth-anything-v2-small.
// O download é conferido (soma SHA-256) antes de usar.
//
// COMO USAR (no terminal, dentro da pasta do projeto):
//   node ferramentas/profundidade.mjs --checar                     confere o que falta (não baixa nada)
//   node ferramentas/profundidade.mjs --baixar                     só baixa o modelo
//
//   node ferramentas/profundidade.mjs mapa <imagem> [saida.png] [--planos 3]
//        o mapa de profundidade: uma imagem em cinza do mesmo tamanho da foto. CLARO = PERTO, escuro = longe.
//        sem saida: grava <imagem>-profundidade.png ao lado da foto.
//        --planos N   corta a foto em N planos (de 2 a 6) e grava, ao lado do mapa:
//                     <imagem>-plano-1.png ... -plano-N.png   o recorte de cada faixa de distância, com a borda suave
//                                                             (o plano 1 é o fundo; o último é o mais perto)
//                     <imagem>-planos.txt                     o resumo: quanto da imagem está em cada plano e onde
//
//   node ferramentas/profundidade.mjs foco <imagem> [saida] [--ponto x,y] [--abertura 18] [--alcance 0.08]
//        o desfoque de lente: fica nítido o plano do ponto, e o resto desfoca conforme a distância (para trás e
//        para a frente). O fundo desfoca sem "puxar" a cor do assunto, para não ficar contorno em volta dele.
//        sem saida: grava <imagem>-foco.jpg (ou .png) ao lado da foto. O original nunca é apagado.
//        --ponto x,y    onde fica o foco, em px da foto (ou em porcentagem: --ponto 50%,40%).
//                       Sem --ponto, o foco fica no que está no meio da foto.
//        --abertura N   o tamanho do desfoque no ponto mais distante do foco. 18 é o padrão; 8 é discreto; 30 é
//                       forte. O número vale para uma foto de 1080 px de largura e cresce junto com a foto.
//        --alcance N    quanto da distância fica nítida em volta do ponto (0 a 0.5). O padrão, 0.08, é uma faixa
//                       estreita. Assunto com parte desfocada sem querer: aumente para 0.15.
//
// LIMITES (para não se enganar): o modelo mede distância RELATIVA dentro da foto, não metros. Em arte chapada (só
// texto e cor lisa) ele não tem o que medir: o mapa sai, mas não quer dizer nada. Fio de cabelo solto, vidro e
// espelho confundem: confira o resultado de perto antes de usar.
import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream, existsSync, mkdirSync, realpathSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const AQUI = dirname(fileURLToPath(import.meta.url));
const PASTA_MODELOS = join(AQUI, 'modelos');
export const INSTALAR = 'npm install onnxruntime-node sharp';
export const MODELO = {
  nome: 'Depth Anything V2 Small',
  arquivo: 'profundidade-small.onnx',
  // Endereço preso numa versão exata do arquivo, para a soma de conferência valer sempre.
  url: 'https://huggingface.co/onnx-community/depth-anything-v2-small/resolve/4472b7362082ad9968fee890ca0f1e5aca36b93d/onnx/model.onnx',
  sha256: 'afb6a5c28f3b6bf1618c6e43f02073ef9dfdc70e937502d51603e57b0a1df10c',
  mb: 99,
};
const LADO = 518; // o lado menor da foto, do jeito que o modelo enxerga (múltiplos de 14)

export class Aviso extends Error {} // erro com recado pronto para a pessoa (sem despejar código na tela)

export async function carregar(nome) {
  try { const m = await import(nome); return m.default ?? m; } catch (e) {
    if (e.code === 'ERR_MODULE_NOT_FOUND' || String(e.message).includes('Cannot find')) return null;
    throw e;
  }
}
export const caminhoDoModelo = () => join(PASTA_MODELOS, MODELO.arquivo);
export const temModelo = () => existsSync(caminhoDoModelo());

// ---------------------------------------------------------------- baixar o modelo (uma vez só)
async function sha256(arq) {
  const h = createHash('sha256');
  await pipeline(createReadStream(arq), h);
  return h.digest('hex');
}
export async function garantirModelo(dizer = console.log) {
  const arq = caminhoDoModelo();
  if (existsSync(arq)) return arq;
  mkdirSync(PASTA_MODELOS, { recursive: true });
  dizer(`Baixando o modelo ${MODELO.nome} (uns ${MODELO.mb} MB, uma vez só) para ${arq}`);
  let r;
  try { r = await fetch(MODELO.url); } catch (e) { throw new Aviso(`Não consegui baixar o modelo (${e.cause?.code || e.message}). Confira a internet e rode de novo.`); }
  if (!r.ok || !r.body) throw new Aviso(`Não consegui baixar o modelo (${r.status}). Confira a internet e rode de novo.`);
  const total = Number(r.headers.get('content-length')) || MODELO.mb * 1e6;
  let feito = 0, ultimo = 0;
  const parcial = `${arq}.parcial`;
  const corpo = Readable.fromWeb(r.body);
  corpo.on('data', (b) => {
    feito += b.length;
    const p = Math.floor((feito / total) * 100);
    if (p >= ultimo + 5) { ultimo = p; process.stdout.write(`  ${p}%\r`); }
  });
  await pipeline(corpo, createWriteStream(parcial));
  process.stdout.write('\n');
  const soma = await sha256(parcial);
  if (soma !== MODELO.sha256) { unlinkSync(parcial); throw new Aviso(`O download veio diferente do esperado (SHA-256 ${soma}). Apaguei e não usei. Rode de novo.`); }
  renameSync(parcial, arq);
  dizer('  modelo conferido e pronto.');
  return arq;
}

// ---------------------------------------------------------------- contas de imagem (em Float32)
// Média de uma janela de 2r+1 pontos, numa direção, com a borda repetida.
function caixa1(src, dst, w, h, r, deitado) {
  const inv = 1 / (2 * r + 1);
  if (deitado) {
    for (let y = 0; y < h; y++) {
      const o = y * w;
      let soma = 0;
      for (let k = -r; k <= r; k++) soma += src[o + Math.min(w - 1, Math.max(0, k))];
      for (let x = 0; x < w; x++) {
        dst[o + x] = soma * inv;
        soma += src[o + Math.min(w - 1, x + r + 1)] - src[o + Math.max(0, x - r)];
      }
    }
    return;
  }
  // Em pé: uma soma por coluna, andando linha a linha. (Em foto grande, ler a imagem coluna por coluna é dezenas de
  // vezes mais lento: cada ponto cai longe do anterior na memória.)
  const soma = new Float64Array(w);
  for (let k = -r; k <= r; k++) { const o = Math.min(h - 1, Math.max(0, k)) * w; for (let x = 0; x < w; x++) soma[x] += src[o + x]; }
  for (let y = 0; y < h; y++) {
    const o = y * w, entra = Math.min(h - 1, y + r + 1) * w, sai = Math.max(0, y - r) * w;
    for (let x = 0; x < w; x++) { dst[o + x] = soma[x] * inv; soma[x] += src[entra + x] - src[sai + x]; }
  }
}
function caixa(src, w, h, r, tmp, out) {
  caixa1(src, tmp, w, h, r, true);
  caixa1(tmp, out, w, h, r, false);
  return out;
}
// Desfoque gaussiano por três médias seguidas (fica igual ao gaussiano de verdade e custa o mesmo para qualquer raio).
function gauss(src, w, h, sigma, tmp, out) {
  if (sigma < 0.3) { out.set(src); return out; }
  const ideal = Math.sqrt((12 * sigma * sigma) / 3 + 1);
  let menor = Math.floor(ideal); if (menor % 2 === 0) menor--;
  const m = Math.round((12 * sigma * sigma - 3 * menor * menor - 12 * menor - 9) / (-4 * menor - 4));
  let de = src;
  for (let k = 0; k < 3; k++) {
    const r = Math.max(0, ((k < m ? menor : menor + 2) - 1) / 2);
    caixa1(de, tmp, w, h, r, true);
    caixa1(tmp, out, w, h, r, false);
    de = out;
  }
  return out;
}
// O ponto (x, y) de um mapa pequeno, lido entre os quatro vizinhos (para ampliar sem serrilhar).
function entre(m, w, h, x, y) {
  const x0 = Math.max(0, Math.min(w - 1, Math.floor(x))), y0 = Math.max(0, Math.min(h - 1, Math.floor(y)));
  const x1 = Math.min(w - 1, x0 + 1), y1 = Math.min(h - 1, y0 + 1);
  const fx = Math.min(1, Math.max(0, x - x0)), fy = Math.min(1, Math.max(0, y - y0));
  return (m[y0 * w + x0] * (1 - fx) + m[y0 * w + x1] * fx) * (1 - fy) + (m[y1 * w + x0] * (1 - fx) + m[y1 * w + x1] * fx) * fy;
}
// O menor e o maior valor numa janela de 2r+1 pontos em volta de cada ponto.
function extremos(src, w, h, r) {
  const mi = new Float32Array(w * h), ma = new Float32Array(w * h), mi2 = new Float32Array(w * h), ma2 = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let a = Infinity, b = -Infinity;
    for (let k = Math.max(0, x - r); k <= Math.min(w - 1, x + r); k++) { const v = src[y * w + k]; if (v < a) a = v; if (v > b) b = v; }
    mi[y * w + x] = a; ma[y * w + x] = b;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let a = Infinity, b = -Infinity;
    for (let k = Math.max(0, y - r); k <= Math.min(h - 1, y + r); k++) { if (mi[k * w + x] < a) a = mi[k * w + x]; if (ma[k * w + x] > b) b = ma[k * w + x]; }
    mi2[y * w + x] = a; ma2[y * w + x] = b;
  }
  return [mi2, ma2];
}
function percentil(valores, p) {
  const o = Float32Array.from(valores).sort();
  return o[Math.min(o.length - 1, Math.max(0, Math.round((o.length - 1) * p)))];
}

// ---------------------------------------------------------------- medir a profundidade
// Devolve um Float32Array W x H com a distância de cada ponto: 0 = o mais longe, 1 = o mais perto da lente.
// rgb: Buffer com os pixels da foto (3 canais, sem transparência). ort e sharp: as duas peças já carregadas.
let sessaoAberta = null; // o modelo abre uma vez só, mesmo lendo uma pasta inteira de referências
export async function medirProfundidade(rgb, W, H, { ort, sharp, dizer = () => {}, fino = true } = {}) {
  const arqModelo = await garantirModelo(dizer);
  let sessao = sessaoAberta;
  try {
    sessao ??= await ort.InferenceSession.create(arqModelo, { executionProviders: ['cpu'], graphOptimizationLevel: 'all' });
    sessaoAberta = sessao;
  } catch (e) {
    throw new Aviso(`Não consegui abrir o modelo (${String(e.message).split('\n')[0]}). Apague a pasta ferramentas/modelos e rode de novo para baixar outra vez.`);
  }
  // 1. A foto do tamanho que o modelo enxerga: o lado menor com 518 px, os dois lados em múltiplos de 14.
  const escala = LADO / Math.min(W, H);
  const teto = 1960; // foto muito comprida (a tela larga do carrossel): o lado maior para aqui
  const w = Math.min(teto, Math.max(14, Math.round((W * escala) / 14) * 14)), h = Math.min(teto, Math.max(14, Math.round((H * escala) / 14) * 14));
  const pequena = await sharp(rgb, { raw: { width: W, height: H, channels: 3 } }).resize(w, h, { fit: 'fill', kernel: 'cubic' }).raw().toBuffer();
  const n = w * h, MEDIA = [0.485, 0.456, 0.406], DESVIO = [0.229, 0.224, 0.225];
  const tensor = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) tensor[c * n + i] = (pequena[i * 3 + c] / 255 - MEDIA[c]) / DESVIO[c];
  // 2. O modelo. Ele devolve "disparidade": número maior = mais perto.
  const res = await sessao.run({ [sessao.inputNames[0]]: new ort.Tensor('float32', tensor, [1, 3, h, w]) });
  const bruto = res[sessao.outputNames[0]];
  const dims = bruto.dims, hw = dims[dims.length - 1], hh = dims[dims.length - 2];
  if (hw !== w || hh !== h) throw new Aviso(`O modelo devolveu um mapa de tamanho inesperado (${hw} x ${hh}). Avise quem cuida do kit.`);
  // 3. De 0 a 1 pelos percentis 1 e 99, para um ponto estourado não achatar o resto.
  const lo = percentil(bruto.data, 0.01), hi = percentil(bruto.data, 0.99), faixa = Math.max(1e-6, hi - lo);
  const p = new Float32Array(n);
  for (let i = 0; i < n; i++) p[i] = Math.min(1, Math.max(0, (bruto.data[i] - lo) / faixa));
  const d = new Float32Array(W * H), ex = w / W, ey = h / H;
  if (!fino) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) d[y * W + x] = entre(p, w, h, (x + 0.5) * ex - 0.5, (y + 0.5) * ey - 0.5);
    return d;
  }
  // 4. A borda do mapa encaixada na borda da foto ("filtro guiado", He e Sun, 2015). O mapa nasce pequeno e a borda
  //    dele sai mole e um pouco fora do lugar; ampliado assim, o desfoque deixaria uma faixa nítida do fundo em volta
  //    do assunto. Aqui, em cada pedacinho, a distância vira uma conta em cima da COR da foto (a = quanto a distância
  //    acompanha a cor; b = o resto), e essa conta é aplicada na foto grande: a borda da distância cai na da foto.
  const R = 3, EPS = 1e-3;
  const tmp = new Float32Array(n), cor = [0, 1, 2].map((c) => { const v = new Float32Array(n); for (let i = 0; i < n; i++) v[i] = pequena[i * 3 + c] / 255; return v; });
  const media = (v) => caixa(v, w, h, R, tmp, new Float32Array(n));
  const vezes = (a, b) => { const v = new Float32Array(n); for (let i = 0; i < n; i++) v[i] = a[i] * b[i]; return v; };
  const mI = cor.map(media), mP = media(p);
  const cIP = cor.map((v) => media(vezes(v, p)));
  const par = [[0, 0], [0, 1], [0, 2], [1, 1], [1, 2], [2, 2]];
  const cII = par.map(([a, b]) => media(vezes(cor[a], cor[b])));
  const A = [new Float32Array(n), new Float32Array(n), new Float32Array(n)], B = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const m0 = mI[0][i], m1 = mI[1][i], m2 = mI[2][i];
    const s00 = cII[0][i] - m0 * m0 + EPS, s01 = cII[1][i] - m0 * m1, s02 = cII[2][i] - m0 * m2;
    const s11 = cII[3][i] - m1 * m1 + EPS, s12 = cII[4][i] - m1 * m2, s22 = cII[5][i] - m2 * m2 + EPS;
    const k0 = cIP[0][i] - m0 * mP[i], k1 = cIP[1][i] - m1 * mP[i], k2 = cIP[2][i] - m2 * mP[i];
    // inversa da matriz 3 x 3 (simétrica) pelas cofatoras
    const c00 = s11 * s22 - s12 * s12, c01 = s02 * s12 - s01 * s22, c02 = s01 * s12 - s02 * s11;
    const c11 = s00 * s22 - s02 * s02, c12 = s01 * s02 - s00 * s12, c22 = s00 * s11 - s01 * s01;
    const det = s00 * c00 + s01 * c01 + s02 * c02, inv = 1 / (det || 1e-12);
    const a0 = (c00 * k0 + c01 * k1 + c02 * k2) * inv, a1 = (c01 * k0 + c11 * k1 + c12 * k2) * inv, a2 = (c02 * k0 + c12 * k1 + c22 * k2) * inv;
    A[0][i] = a0; A[1][i] = a1; A[2][i] = a2; B[i] = mP[i] - a0 * m0 - a1 * m1 - a2 * m2;
  }
  const mA = A.map(media), mB = media(B);
  // A conta em cima da cor pode exagerar num brilho ou num contorno escuro (e esse fio ficaria nítido no meio do
  // desfoque). Por isso o resultado nunca passa do menor e do maior valor que o mapa pequeno tem ali em volta.
  const [menor, maior] = extremos(p, w, h, R + 1);
  for (let y = 0; y < H; y++) {
    const sy = (y + 0.5) * ey - 0.5;
    for (let x = 0; x < W; x++) {
      const sx = (x + 0.5) * ex - 0.5, i = y * W + x;
      const v = entre(mA[0], w, h, sx, sy) * (rgb[i * 3] / 255) + entre(mA[1], w, h, sx, sy) * (rgb[i * 3 + 1] / 255) + entre(mA[2], w, h, sx, sy) * (rgb[i * 3 + 2] / 255) + entre(mB, w, h, sx, sy);
      d[i] = Math.min(entre(maior, w, h, sx, sy), Math.max(entre(menor, w, h, sx, sy), v));
    }
  }
  return d;
}

// ---------------------------------------------------------------- os planos
const ZONAS = ['em cima à esquerda', 'em cima', 'em cima à direita', 'à esquerda', 'no centro', 'à direita', 'embaixo à esquerda', 'embaixo', 'embaixo à direita'];

// Quantos planos a foto tem de verdade: os "morros" do histograma das distâncias (de 2 a 4).
export function contarPlanos(d) {
  const B = 64, hist = new Float64Array(B);
  for (let i = 0; i < d.length; i++) hist[Math.min(B - 1, Math.floor(d[i] * B))]++;
  const s = new Float64Array(B);
  for (let i = 0; i < B; i++) { let t = 0, k = 0; for (let j = -2; j <= 2; j++) if (i + j >= 0 && i + j < B) { t += hist[i + j]; k++; } s[i] = t / k; }
  const topo = Math.max(...s), picos = [];
  for (let i = 0; i < B; i++) {
    if (s[i] < topo * 0.12) continue;
    if ((i === 0 || s[i] >= s[i - 1]) && (i === B - 1 || s[i] > s[i + 1])) {
      const ant = picos[picos.length - 1];
      if (ant !== undefined) {
        let vale = Infinity;
        for (let j = ant; j <= i; j++) vale = Math.min(vale, s[j]);
        if (vale > Math.min(s[ant], s[i]) * 0.7) { if (s[i] > s[ant]) picos[picos.length - 1] = i; continue; } // mesmo morro
      }
      picos.push(i);
    }
  }
  return Math.min(4, Math.max(2, picos.length));
}

// Corta as distâncias em n planos pelos grupos naturais (k-médias numa dimensão; começa nos quantis). Devolve, do
// fundo para a frente, a faixa de cada plano, quanto da imagem ele ocupa e onde.
export function separarPlanos(d, W, H, n) {
  const B = 256, hist = new Float64Array(B);
  for (let i = 0; i < d.length; i++) hist[Math.min(B - 1, Math.floor(d[i] * B))]++;
  const total = d.length;
  let cent = [];
  { let acc = 0, k = 0; for (let b = 0; b < B && k < n; b++) { acc += hist[b]; while (k < n && acc >= ((k + 0.5) / n) * total) { cent.push((b + 0.5) / B); k++; } } }
  while (cent.length < n) cent.push((cent.length + 0.5) / n);
  for (let it = 0; it < 40; it++) {
    const soma = new Float64Array(n), peso = new Float64Array(n);
    for (let b = 0; b < B; b++) {
      if (!hist[b]) continue;
      const v = (b + 0.5) / B; let m = 0, dm = Infinity;
      for (let k = 0; k < n; k++) { const dd = Math.abs(v - cent[k]); if (dd < dm) { dm = dd; m = k; } }
      soma[m] += v * hist[b]; peso[m] += hist[b];
    }
    const novo = cent.map((c, k) => (peso[k] ? soma[k] / peso[k] : c));
    const mudou = novo.some((c, k) => Math.abs(c - cent[k]) > 1e-5);
    cent = novo; if (!mudou) break;
  }
  cent.sort((a, b) => a - b);
  const cortes = [0]; for (let k = 1; k < n; k++) cortes.push((cent[k - 1] + cent[k]) / 2); cortes.push(1.0001);
  const planos = [];
  for (let k = 0; k < n; k++) {
    const de = cortes[k], ate = cortes[k + 1], zonas = new Float64Array(9);
    let quantos = 0, soma = 0, x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) {
      const zy = Math.min(2, Math.floor((y * 3) / H));
      for (let x = 0; x < W; x++) {
        const v = d[y * W + x];
        if (v < de || v >= ate) continue;
        quantos++; soma += v; zonas[zy * 3 + Math.min(2, Math.floor((x * 3) / W))]++;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    // Onde fica: as zonas (de 9) que juntam 60% do plano, no máximo 3. Espalhado por tudo: "na imagem toda".
    const ordem = [...zonas.keys()].sort((a, b) => zonas[b] - zonas[a]);
    const onde = []; let junto = 0;
    for (const z of ordem) { if (!zonas[z] || onde.length === 3 || junto >= quantos * 0.6) break; onde.push(z); junto += zonas[z]; }
    const espalhado = quantos > 0 && Math.max(...zonas) / quantos < 0.2;
    planos.push({
      plano: k + 1,
      de: +de.toFixed(3), ate: +Math.min(1, ate).toFixed(3), media: quantos ? +(soma / quantos).toFixed(3) : null,
      parte: +((quantos / total) * 100).toFixed(1),
      onde: !quantos ? [] : espalhado ? ['na imagem toda'] : onde.sort((a, b) => a - b).map((z) => ZONAS[z]),
      zonas: [...zonas].map((z) => +((z / Math.max(1, quantos)) * 100).toFixed(1)),
      caixa: quantos ? { x: +((x0 / W) * 100).toFixed(1), y: +((y0 / H) * 100).toFixed(1), largura: +(((x1 - x0 + 1) / W) * 100).toFixed(1), altura: +(((y1 - y0 + 1) / H) * 100).toFixed(1) } : null,
    });
  }
  return planos;
}
export const nomeDoPlano = (k, n) => (k === 1 ? 'o fundo, o mais longe' : k === n ? 'a frente, o mais perto' : n === 3 ? 'o meio' : `o meio ${k - 1}`);
export const fraseDoPlano = (p, n) => `plano ${p.plano} (${nomeDoPlano(p.plano, n)}): ${String(p.parte).replace('.', ',')}% da imagem, ${p.onde.join(', ') || 'vazio'}. Distância de ${p.de.toFixed(2)} a ${p.ate.toFixed(2)}.`;

// ---------------------------------------------------------------- o desfoque de lente
// cor: Buffer RGB ou RGBA (canais = 3 ou 4). d: a profundidade (0 a 1). d0: a distância que fica nítida.
// sigma: o desfoque máximo, em px desta foto. Devolve um Buffer do mesmo formato.
export function desfocarPelaDistancia(cor, canais, W, H, d, d0, sigma, alcance) {
  const N = W * H, NIVEIS = 5;
  const tmp = new Float32Array(N), plano = new Float32Array(N), prod = new Float32Array(N), borrado = new Float32Array(N), quem = new Float32Array(N), peso = new Float32Array(N);
  // O tamanho do desfoque de cada ponto, de 0 (nítido) a 5 (a abertura inteira): zero dentro do alcance, crescendo
  // com a distância até o plano do foco.
  const pos = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    pos[i] = Math.min(1, Math.max(0, (Math.abs(d[i] - d0) - alcance) / Math.max(1e-6, 1 - alcance))) * NIVEIS;
    plano[i] = d[i] > d0 ? pos[i] : 0;
  }
  // O que está NA FRENTE do foco e desfocado derrama um pouco para os lados (numa lente, o desfocado da frente
  // passa por cima do que está nítido atrás dele). Sem isso ele ficaria com a borda dura.
  gauss(plano, W, H, sigma * 0.5, tmp, prod);
  for (let i = 0; i < N; i++) if (prod[i] > pos[i]) pos[i] = prod[i];
  // Um fio de 1 px com outro tamanho de desfoque vira um risco: o tamanho do desfoque muda de leve, nunca de salto.
  gauss(pos, W, H, Math.max(0.8, W / 900), tmp, prod); pos.set(prod);
  const tem4 = canais === 4, saida = Buffer.alloc(N * canais);
  // Com transparência, a conta é feita com a cor "pesada" pela transparência, para o transparente não sujar a borda.
  const ordem = tem4 ? [3, 0, 1, 2] : [0, 1, 2];
  const carregar = (c) => {
    if (c === 3) for (let i = 0; i < N; i++) plano[i] = cor[i * 4 + 3] / 255;
    else if (tem4) for (let i = 0; i < N; i++) plano[i] = cor[i * 4 + c] * (cor[i * 4 + 3] / 255);
    else for (let i = 0; i < N; i++) plano[i] = cor[i * 3 + c];
  };
  const anterior = ordem.map((c) => { carregar(c); return Float32Array.from(plano); });
  const resultado = anterior.map((v) => Float32Array.from(v));
  for (let k = 1; k <= NIVEIS; k++) {
    const sg = (sigma * k) / NIVEIS;
    // A regra que evita o contorno em volta do assunto: neste nível de desfoque, um ponto só recebe cor de quem é
    // pelo menos quase tão desfocado quanto ele. O que está nítido (ou pouco desfocado) não empresta cor para o
    // fundo desfocado ao lado; o contrário pode (o desfocado passa por cima da borda do que está menos desfocado).
    for (let i = 0; i < N; i++) quem[i] = k === 1 ? Math.min(1, pos[i] * 2) : Math.min(1, Math.max(0, pos[i] - (k - 2)));
    gauss(quem, W, H, sg, tmp, peso);
    ordem.forEach((c, j) => {
      carregar(c);
      for (let i = 0; i < N; i++) prod[i] = plano[i] * quem[i];
      gauss(prod, W, H, sg, tmp, borrado);
      const ant = anterior[j], res = resultado[j];
      for (let i = 0; i < N; i++) {
        const atual = peso[i] > 1e-4 ? borrado[i] / peso[i] : plano[i];
        const p = pos[i];
        if (p > k - 1 && (p <= k || k === NIVEIS)) { const t = Math.min(1, p - (k - 1)); res[i] = ant[i] * (1 - t) + atual * t; }
        ant[i] = atual;
      }
    });
  }
  const alfa = tem4 ? resultado[0] : null;
  ordem.forEach((c, j) => {
    const res = resultado[j];
    if (c === 3) for (let i = 0; i < N; i++) saida[i * 4 + 3] = Math.round(Math.min(1, Math.max(0, res[i])) * 255);
    else if (tem4) for (let i = 0; i < N; i++) saida[i * 4 + c] = alfa[i] > 1 / 255 ? Math.round(Math.min(255, Math.max(0, res[i] / alfa[i]))) : cor[i * 4 + c];
    else for (let i = 0; i < N; i++) saida[i * 3 + c] = Math.round(Math.min(255, Math.max(0, res[i])));
  });
  return saida;
}

// ---------------------------------------------------------------- a linha de comando
const souOPrincipal = (() => {
  if (!process.argv[1]) return false;
  try { return realpathSync(resolve(process.argv[1])).toLowerCase() === realpathSync(fileURLToPath(import.meta.url)).toLowerCase(); } catch { return false; }
})();

async function principal() {
  const args = process.argv.slice(2);
  const flag = (k) => { const i = args.indexOf(k); if (i < 0) return false; args.splice(i, 1); return true; };
  const opcao = (k) => { const i = args.indexOf(k); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v ?? ''; };
  const sair = (msg) => { throw new Aviso(msg); };
  const USO = [
    'Uso:',
    '  node ferramentas/profundidade.mjs mapa <imagem> [saida.png] [--planos 3]',
    '  node ferramentas/profundidade.mjs foco <imagem> [saida] [--ponto x,y] [--abertura 18] [--alcance 0.08]',
    '  node ferramentas/profundidade.mjs --checar   (o que falta)      --baixar   (só baixa o modelo)',
    '(a explicação de cada um está no começo deste arquivo)',
  ].join('\n');

  if (flag('--checar')) {
    const ort = await carregar('onnxruntime-node'), sharp = await carregar('sharp');
    console.log(`onnxruntime-node: ${ort ? 'instalado' : `FALTA (${INSTALAR})`}`);
    console.log(`sharp: ${sharp ? 'instalado' : `FALTA (${INSTALAR})`}`);
    console.log(`${MODELO.nome}: ${temModelo() ? `baixado (${Math.round(statSync(caminhoDoModelo()).size / 1e6)} MB)` : `não baixado (uns ${MODELO.mb} MB, baixa sozinho na primeira foto)`}`);
    process.exit(ort && sharp ? 0 : 1);
  }
  if (flag('--baixar')) { await garantirModelo(); return; }

  const comando = args.shift();
  if (comando !== 'mapa' && comando !== 'foco') sair(USO);
  const planosTxt = opcao('--planos'), pontoTxt = opcao('--ponto'), aberturaTxt = opcao('--abertura'), alcanceTxt = opcao('--alcance');
  const semRefino = flag('--sem-refino'); // só para comparar: o mapa ampliado sem encaixar a borda na foto
  const entrada = args[0] && resolve(args[0]);
  if (!entrada) sair(USO);
  if (!existsSync(entrada)) sair(`Não achei a imagem: ${entrada}`);

  const sharp = await carregar('sharp');
  const ort = await carregar('onnxruntime-node');
  if (!sharp || !ort) sair(`Falta instalar ${[!ort && 'o onnxruntime-node', !sharp && 'o sharp'].filter(Boolean).join(' e ')}. Na pasta do projeto, rode uma vez: ${INSTALAR}`);

  const inicio = Date.now();
  // A foto na orientação certa (a do celular). Com transparência, o modelo enxerga a foto sobre branco.
  let foto, temAlfa = false;
  try {
    const base = sharp(entrada).rotate().toColourspace('srgb');
    temAlfa = Boolean((await sharp(entrada).metadata()).hasAlpha);
    foto = await (temAlfa ? base.ensureAlpha() : base.removeAlpha()).raw().toBuffer({ resolveWithObject: true });
  } catch (e) {
    sair(`Não consegui abrir a imagem (${e.message}). Se for HEIC (iPhone), exporte como JPG ou PNG antes.`);
  }
  const { width: W, height: H } = foto.info, canais = temAlfa ? 4 : 3;
  if (W * H > 16e6) console.log(`  foto grande (${W} x ${H}): vai demorar um pouco mais e usar mais memória.`);
  const nome = basename(entrada, extname(entrada)), EXTS = ['.jpg', '.jpeg', '.png', '.webp'];

  // Tudo o que foi pedido é conferido ANTES de rodar o modelo (para não esperar e só então saber do erro).
  let saida, nPlanos = 0, abertura = 18, alcance = 0.08, ponto = null;
  if (comando === 'mapa') {
    saida = resolve(args[1] || join(dirname(entrada), `${nome}-profundidade.png`));
    if (extname(saida).toLowerCase() !== '.png') sair('A saída do mapa precisa terminar em .png.');
    if (planosTxt !== null) { nPlanos = Math.round(Number(planosTxt)); if (!(nPlanos >= 2 && nPlanos <= 6)) sair('Uso: --planos N, com N de 2 a 6.'); }
  } else {
    if (aberturaTxt !== null) abertura = Number(aberturaTxt);
    if (alcanceTxt !== null) alcance = Number(alcanceTxt);
    if (!(abertura > 0 && abertura <= 80)) sair('Uso: --abertura N, com N de 1 a 80 (o padrão é 18).');
    if (!(alcance >= 0 && alcance <= 0.5)) sair('Uso: --alcance N, com N de 0 a 0.5 (o padrão é 0.08).');
    if (pontoTxt !== null) {
      const partes = pontoTxt.split(',').map((v) => v.trim());
      const um = (v, total) => (v.endsWith('%') ? (parseFloat(v) / 100) * (total - 1) : parseFloat(v));
      const px = Math.round(um(partes[0] || '', W)), py = Math.round(um(partes[1] || '', H));
      if (partes.length !== 2 || !Number.isFinite(px) || !Number.isFinite(py)) sair('Uso: --ponto x,y (em px da foto) ou --ponto 50%,40%');
      if (px < 0 || py < 0 || px >= W || py >= H) sair(`O ponto ${px},${py} está fora da foto (${W} x ${H} px).`);
      ponto = [px, py];
    }
    const igual = EXTS.includes(extname(entrada).toLowerCase()) ? extname(entrada).toLowerCase() : '.jpg';
    saida = resolve(args[1] || join(dirname(entrada), `${nome}-foco${temAlfa ? '.png' : igual}`));
    const ext = extname(saida).toLowerCase();
    if (!EXTS.includes(ext)) sair('A saída precisa terminar em .jpg, .png ou .webp.');
    if (temAlfa && (ext === '.jpg' || ext === '.jpeg')) sair('Esta imagem tem transparência: grave a saída em .png (o .jpg perderia o fundo transparente).');
  }
  if (saida === entrada) sair('A saída não pode ser a própria imagem (eu nunca apago o original). Escolha outro nome.');

  const rgb = temAlfa
    ? await sharp(foto.data, { raw: { width: W, height: H, channels: 4 } }).flatten({ background: '#ffffff' }).removeAlpha().raw().toBuffer()
    : foto.data;
  console.log(`  ${MODELO.nome}: medindo a distância de cada ponto...`);
  const d = await medirProfundidade(rgb, W, H, { ort, sharp, dizer: console.log, fino: !semRefino });
  mkdirSync(dirname(saida), { recursive: true });

  if (comando === 'mapa') {
    const cinza = Buffer.alloc(W * H);
    for (let i = 0; i < W * H; i++) cinza[i] = Math.round(d[i] * 255);
    await sharp(cinza, { raw: { width: W, height: H, channels: 1 } }).png({ compressionLevel: 9 }).toFile(saida);
    console.log(saida);
    console.log(`  ${W} x ${H} px, em ${((Date.now() - inicio) / 1000).toFixed(1)} s, no processador. Claro = perto, escuro = longe.`);
    if (nPlanos) {
      const n = nPlanos, planos = separarPlanos(d, W, H, n);
      const suave = Math.max(1.5, Math.min(W, H) / 400);
      const m = new Float32Array(W * H), tmp = new Float32Array(W * H), b = new Float32Array(W * H);
      const linhas = [`Planos de ${basename(entrada)} (${W} x ${H} px). O plano 1 é o fundo; o ${n} é o mais perto. Distância: 0 = o mais longe, 1 = o mais perto.`];
      for (const p of planos) {
        const ate = p.plano === n ? 2 : p.ate;
        for (let i = 0; i < W * H; i++) m[i] = d[i] >= p.de && d[i] < ate ? 1 : 0;
        gauss(m, W, H, suave, tmp, b);
        const rgba = Buffer.alloc(W * H * 4);
        for (let i = 0; i < W * H; i++) {
          rgba[i * 4] = foto.data[i * canais]; rgba[i * 4 + 1] = foto.data[i * canais + 1]; rgba[i * 4 + 2] = foto.data[i * canais + 2];
          const a = Math.round(Math.min(1, Math.max(0, b[i])) * 255);
          rgba[i * 4 + 3] = temAlfa ? Math.min(a, foto.data[i * 4 + 3]) : a;
        }
        const arq = join(dirname(saida), `${nome}-plano-${p.plano}.png`);
        await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).png({ compressionLevel: 9 }).toFile(arq);
        linhas.push(`${fraseDoPlano(p, n)} Arquivo: ${basename(arq)}`);
      }
      const resumo = join(dirname(saida), `${nome}-planos.txt`);
      writeFileSync(resumo, `${linhas.join('\n')}\n`);
      linhas.forEach((l) => console.log(`  ${l}`));
      console.log(resumo);
    }
    return;
  }

  // foco: a distância que fica nítida é a do meio da lista (a mediana) em volta do ponto.
  const mediana = (x0, y0, x1, y1) => {
    const v = [];
    for (let y = Math.max(0, y0); y < Math.min(H, y1); y++) for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) v.push(d[y * W + x]);
    return percentil(v, 0.5);
  };
  const r = Math.max(4, Math.round(Math.min(W, H) / 60));
  const d0 = ponto ? mediana(ponto[0] - r, ponto[1] - r, ponto[0] + r + 1, ponto[1] + r + 1) : mediana(Math.round(W * 0.38), Math.round(H * 0.38), Math.round(W * 0.62), Math.round(H * 0.62));
  console.log(`  desfocando (foco ${ponto ? `no ponto ${ponto[0]},${ponto[1]}` : 'no meio da foto'}, distância ${d0.toFixed(2)})...`);
  const sigma = (abertura * W) / 1080;
  const pronto = desfocarPelaDistancia(foto.data, canais, W, H, d, d0, sigma, alcance);
  const img = sharp(pronto, { raw: { width: W, height: H, channels: canais } }), ext = extname(saida).toLowerCase();
  await (ext === '.png' ? img.png({ compressionLevel: 9 }) : ext === '.webp' ? img.webp({ quality: 95 }) : img.jpeg({ quality: 95, chromaSubsampling: '4:4:4' })).toFile(saida);
  console.log(saida);
  console.log(`  ${W} x ${H} px, em ${((Date.now() - inicio) / 1000).toFixed(1)} s, no processador. Abertura ${abertura} (até ${sigma.toFixed(0)} px de desfoque nesta foto), alcance ${alcance}.`);
  console.log('  Olhe de perto a borda do assunto. Parte do assunto desfocada: aumente --alcance ou mude o --ponto.');
}

if (souOPrincipal) {
  try { await principal(); } catch (e) {
    if (e instanceof Aviso) { console.error(e.message); process.exit(1); }
    throw e;
  }
}
