// recortar.mjs: tira o fundo de uma foto no seu computador, de graça. A foto não sai do computador.
//
// Sai um PNG transparente do MESMO tamanho da foto, com a borda limpa: o programa recalcula a cor de cada pixel da
// borda (cabelo, dedos, tecido) para tirar a "franja" da cor do fundo antigo. Assim não fica halo claro nem escuro
// quando o recorte vai para outro fundo.
//
// PRECISA, UMA VEZ SÓ (no terminal, dentro da pasta do projeto):
//   npm install onnxruntime-node sharp
// onnxruntime-node (Microsoft, licença MIT) roda o modelo; sharp (licença Apache 2.0) abre e grava as imagens.
// Não precisa de placa de vídeo nem de Python. Funciona no Windows e no Mac.
//
// O MODELO (o "cérebro" que acha o assunto) baixa sozinho na primeira vez, para ferramentas/modelos/:
//   padrão     BiRefNet geral, uns 930 MB. O melhor para cabelo, dedos e detalhe. Uns 20 a 60 s por foto.
//   --leve     BiRefNet leve, uns 215 MB. Mais rápido (uns 5 a 15 s), para computador com pouca memória (8 GB).
// Os dois são do projeto BiRefNet (licença MIT: pode usar em trabalho comercial), no formato que o projeto rembg
// (licença MIT) publica. O download é conferido (soma MD5) antes de usar.
//
// COMO USAR (no terminal, dentro da pasta do projeto):
//   node ferramentas/recortar.mjs --checar                         confere o que falta (não baixa nada)
//   node ferramentas/recortar.mjs --baixar [--leve]                só baixa o modelo
//   node ferramentas/recortar.mjs <foto> [saida.png] [--leve]      tira o fundo
//        sem saida: grava <foto>-recorte.png ao lado da foto
//        --placa          tenta usar a placa de vídeo (Windows: DirectML; Mac: CoreML). Se não der, usa o processador.
//        --encolher N     quanto a borda entra (0 a 4; o padrão, 2, é mais ou menos 1 px). Halo fino: --encolher 4
//        --sem-limpeza    grava a máscara crua do modelo, sem a limpeza da borda (só para comparar)
//   node ferramentas/recortar.mjs conferir <recorte.png> [--fundo #hex] [--caixa x,y,l,a] [--saida arquivo.png]
//        a folha de conferência: o recorte inteiro no escuro, no claro e na cor que você passar, e as 3 partes da
//        borda com mais detalhe, ampliadas 3 vezes, no escuro e no claro. Sai em <recorte>-conferir.png.
//        --caixa escolhe a parte ampliada à mão (x, y, largura, altura, em px da foto).
//
// TRÊS RECORTES QUE NÃO USAM O MODELO (só o sharp; não baixam nada):
//   node ferramentas/recortar.mjs fundo-liso <imagem> <saida.png> [--tolerancia 16]
//        recorta o que está sobre um FUNDO LISO (uma cor só, com ou sem sombra suave): sai da borda da imagem e vai
//        "enchendo" o fundo até bater no objeto. É para quadro com moldura, cartaz, tela de celular ou objeto com
//        uma pessoa ou um desenho dentro, que o modelo confunde (ele recorta a pessoa de dentro e fura o objeto).
//        O que está dentro do objeto nunca sai (nem o miolo de uma letra). O PNG sai cortado rente ao objeto.
//        Não serve para fundo de foto, com textura ou com degradê forte: aí use o recorte normal.
//        Sobrou fundo em volta: --tolerancia 30. Comeu um pedaço do objeto: --tolerancia 8.
//   node ferramentas/recortar.mjs separar <recorte.png> <pasta> <prefixo> [--minimo 1500]
//        um recorte com várias peças soltas vira um PNG por peça (<prefixo>-1.png, <prefixo>-2.png...), na ordem de
//        leitura: de cima para baixo e, na mesma altura, da esquerda para a direita.
//        --minimo é o tamanho, em pontos, da menor peça que conta (as menores são sujeira e ficam de fora).
//   node ferramentas/recortar.mjs esticar <recorte.png> <saida.png> <px> <x> <y>
//        continua em leque um braço, um caule ou uma haste que acaba num corte reto no canto de CIMA À DIREITA do
//        recorte (a foto acabou ali), para ele sair pela borda do slide em vez de terminar no ar.
//        <px>       quanto a imagem cresce para cima e para a direita.
//        <x> <y>    o ponto de onde o leque abre, em px do recorte (x a partir da esquerda, y a partir de cima):
//                   o lugar onde as duas bordas do braço se encontrariam se você as continuasse PARA DENTRO do
//                   recorte, para longe do corte (para baixo e para a esquerda). Pode cair fora da imagem (x
//                   negativo, ou y maior que a altura). Para achar: ponha uma régua em cada borda do braço e veja
//                   onde as duas se cruzam. Braço que quase não alarga (bordas quase paralelas): o ponto fica bem
//                   longe, para baixo e para a esquerda (por exemplo x = -3000 e y = a altura + 3000).
//        Só serve para o canto de cima à direita (para outro canto, vire o recorte antes e desvire depois). O que já
//        existia não muda: só desce <px> pontos na imagem nova. A parte nova é a última fileira da foto esticada:
//        não tem trama nem detalhe novo. Serve para o pedaço que fica fora do slide, na borda dele ou desfocado.
import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream, existsSync, mkdirSync, renameSync, statSync, unlinkSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const AQUI = dirname(fileURLToPath(import.meta.url));
const PASTA_MODELOS = join(AQUI, 'modelos');
const MODELOS = {
  geral: {
    nome: 'BiRefNet geral',
    arquivo: 'birefnet-geral.onnx',
    url: 'https://github.com/danielgatis/rembg/releases/download/v0.0.0/BiRefNet-general-epoch_244.onnx',
    md5: '7a35a0141cbbc80de11d9c9a28f52697',
    mb: 930,
  },
  leve: {
    nome: 'BiRefNet leve',
    arquivo: 'birefnet-leve.onnx',
    url: 'https://github.com/danielgatis/rembg/releases/download/v0.0.0/BiRefNet-general-bb_swin_v1_tiny-epoch_232.onnx',
    md5: '4fab47adc4ff364be1713e97b7e66334',
    mb: 215,
  },
};
const LADO = 1024; // o modelo enxerga a foto em 1024 x 1024

const args = process.argv.slice(2);
const flag = (k) => { const i = args.indexOf(k); if (i < 0) return false; args.splice(i, 1); return true; };
const opcao = (k) => { const i = args.indexOf(k); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v ?? ''; };
const sair = (msg) => { console.error(msg); process.exit(1); };
const modelo = flag('--leve') ? MODELOS.leve : MODELOS.geral;

async function carregar(nome) {
  try { const m = await import(nome); return m.default ?? m; } catch (e) {
    if (e.code === 'ERR_MODULE_NOT_FOUND' || String(e.message).includes('Cannot find')) return null;
    throw e;
  }
}

// ---------------------------------------------------------------- conferir o que falta
if (flag('--checar')) {
  const ort = await carregar('onnxruntime-node');
  const sharp = await carregar('sharp');
  console.log(`onnxruntime-node: ${ort ? 'instalado' : 'FALTA (npm install onnxruntime-node sharp)'}`);
  console.log(`sharp: ${sharp ? 'instalado' : 'FALTA (npm install onnxruntime-node sharp)'}`);
  for (const m of Object.values(MODELOS)) {
    const arq = join(PASTA_MODELOS, m.arquivo);
    console.log(`${m.nome}${m === MODELOS.leve ? ' (--leve)' : ''}: ${existsSync(arq) ? `baixado (${Math.round(statSync(arq).size / 1e6)} MB)` : `não baixado (uns ${m.mb} MB, baixa sozinho na primeira foto)`}`);
  }
  process.exit(ort && sharp ? 0 : 1);
}

// ---------------------------------------------------------------- baixar o modelo (uma vez só)
async function md5(arq) {
  const h = createHash('md5');
  await pipeline(createReadStream(arq), h);
  return h.digest('hex');
}
async function garantirModelo(m) {
  const arq = join(PASTA_MODELOS, m.arquivo);
  if (existsSync(arq)) return arq;
  mkdirSync(PASTA_MODELOS, { recursive: true });
  console.log(`Baixando o modelo ${m.nome} (uns ${m.mb} MB, uma vez só) para ${arq}`);
  const r = await fetch(m.url);
  if (!r.ok || !r.body) sair(`Não consegui baixar o modelo (${r.status}). Confira a internet e rode de novo.`);
  const total = Number(r.headers.get('content-length')) || m.mb * 1e6;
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
  const soma = await md5(parcial);
  if (soma !== m.md5) { unlinkSync(parcial); sair(`O download veio diferente do esperado (MD5 ${soma}). Apaguei e não usei. Rode de novo.`); }
  renameSync(parcial, arq);
  console.log('  modelo conferido e pronto.');
  return arq;
}
if (flag('--baixar')) { await garantirModelo(modelo); process.exit(0); }

const sharp = await carregar('sharp');
if (!sharp) sair('Falta o sharp. Na pasta do projeto, rode uma vez: npm install onnxruntime-node sharp');

// ---------------------------------------------------------------- contas de imagem (em Float32, canal por canal)
// Desfoque de caixa (média de uma janela r x r), separável, com a borda repetida. É o "blur" do método de cor da borda.
function caixa(src, w, h, r) {
  const meio = Math.floor(r / 2), out = new Float32Array(w * h), tmp = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const o = y * w; let soma = 0;
    for (let k = -meio; k < r - meio; k++) soma += src[o + Math.min(w - 1, Math.max(0, k))];
    for (let x = 0; x < w; x++) {
      tmp[o + x] = soma / r;
      soma += src[o + Math.min(w - 1, x + r - meio)] - src[o + Math.max(0, x - meio)];
    }
  }
  for (let x = 0; x < w; x++) {
    let soma = 0;
    for (let k = -meio; k < r - meio; k++) soma += tmp[Math.min(h - 1, Math.max(0, k)) * w + x];
    for (let y = 0; y < h; y++) {
      out[y * w + x] = soma / r;
      soma += tmp[Math.min(h - 1, y + r - meio) * w + x] - tmp[Math.max(0, y - meio) * w + x];
    }
  }
  return out;
}

// A cor verdadeira do assunto na borda (método "blur fusion", Forte e Pitié, 2021): o pixel da borda é uma mistura da
// cor do assunto com a do fundo; a conta separa as duas e fica só com a do assunto. Duas passadas (janela 90, depois 6).
// Dentro do assunto (alfa 1) a cor não muda nada.
function corDoAssunto(I, a, w, h) {
  const umMenos = a.map((v) => 1 - v);
  const aBlur90 = caixa(a, w, h, 90), aBlur6 = caixa(a, w, h, 6);
  const passada = (F, B, aBlur, r) => {
    const fa = new Float32Array(w * h), b1a = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) { fa[i] = F[i] * a[i]; b1a[i] = B[i] * umMenos[i]; }
    const bF = caixa(fa, w, h, r), bB = caixa(b1a, w, h, r);
    const novoF = new Float32Array(w * h), fundo = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const f = bF[i] / (aBlur[i] + 1e-5), b = bB[i] / (1 - aBlur[i] + 1e-5);
      novoF[i] = Math.min(1, Math.max(0, f + a[i] * (I[i] - a[i] * f - umMenos[i] * b)));
      fundo[i] = b;
    }
    return [novoF, fundo];
  };
  const [F1, B1] = passada(I, I, aBlur90, 90);
  return passada(F1, B1, aBlur6, 6)[0];
}

// Tira as ilhas pequenas soltas (sujeira que o modelo achou longe do assunto). Fica tudo que é grande.
function tirarIlhas(a, w, h) {
  const rot = new Int32Array(w * h).fill(-1), tamanhos = [];
  const pilha = new Int32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    if (a[i] <= 0.02 || rot[i] >= 0) continue;
    const id = tamanhos.length; let topo = 0, n = 0;
    pilha[topo++] = i; rot[i] = id;
    while (topo) {
      const p = pilha[--topo]; n++;
      const x = p % w, y = (p - x) / w;
      if (x > 0 && rot[p - 1] < 0 && a[p - 1] > 0.02) { rot[p - 1] = id; pilha[topo++] = p - 1; }
      if (x < w - 1 && rot[p + 1] < 0 && a[p + 1] > 0.02) { rot[p + 1] = id; pilha[topo++] = p + 1; }
      if (y > 0 && rot[p - w] < 0 && a[p - w] > 0.02) { rot[p - w] = id; pilha[topo++] = p - w; }
      if (y < h - 1 && rot[p + w] < 0 && a[p + w] > 0.02) { rot[p + w] = id; pilha[topo++] = p + w; }
    }
    tamanhos.push(n);
  }
  if (!tamanhos.length) return 0;
  const maior = Math.max(...tamanhos), minimo = Math.max(w * h * 0.0005, maior * 0.01);
  let tiradas = 0;
  for (let i = 0; i < w * h; i++) if (rot[i] >= 0 && tamanhos[rot[i]] < minimo) { a[i] = 0; }
  for (const t of tamanhos) if (t < minimo) tiradas++;
  return tiradas;
}

// ---------------------------------------------------------------- conferir a borda (folha ampliada)
if (args[0] === 'conferir') {
  args.shift();
  const corFundo = opcao('--fundo');
  const caixaTxt = opcao('--caixa');
  const saidaPedida = opcao('--saida');
  const arq = args[0] && resolve(args[0]);
  if (!arq || !existsSync(arq)) sair('Uso: node ferramentas/recortar.mjs conferir <recorte.png> [--fundo #hex] [--caixa x,y,l,a] [--saida arquivo.png]');
  const { data, info } = await sharp(arq).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  if (info.channels !== 4) sair('O arquivo não tem transparência. Confira se é o PNG do recorte.');
  // Onde está a borda: pixels meio transparentes ou vizinhos de transparente com opaco.
  const borda = new Uint8Array(w * h);
  let transparentes = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, al = data[i * 4 + 3];
    if (al === 0) transparentes++;
    if (al > 8 && al < 247) borda[i] = 1;
    else if (x && (al > 127) !== (data[(i - 1) * 4 + 3] > 127)) borda[i] = 1;
    else if (y && (al > 127) !== (data[(i - w) * 4 + 3] > 127)) borda[i] = 1;
  }
  if (transparentes < w * h * 0.01) console.log('  atenção: quase nada transparente. O fundo saiu mesmo?');
  const ALT = 640, larg = Math.round((w / h) * ALT), Z = 330; // Z = tamanho de cada ampliação na folha
  const lado = Math.min(Math.round(Z / 3), w, h); // janela de 110 px da foto, mostrada a 330 px: 3 vezes
  let caixas = [];
  if (caixaTxt) {
    const [x, y, l, a] = caixaTxt.split(',').map(Number);
    if ([x, y, l, a].some((v) => !Number.isFinite(v))) sair('Uso: --caixa x,y,largura,altura');
    caixas = [{ x: Math.max(0, x), y: Math.max(0, y), l: Math.min(l, w - x), a: Math.min(a, h - y) }];
  } else {
    // As 3 janelas com mais borda, sem se sobrepor.
    const passo = Math.round(lado / 3), cand = [];
    for (let y = 0; y + lado <= h; y += passo) for (let x = 0; x + lado <= w; x += passo) {
      let n = 0;
      for (let yy = y; yy < y + lado; yy += 2) for (let xx = x; xx < x + lado; xx += 2) n += borda[yy * w + xx];
      cand.push({ x, y, l: lado, a: lado, n });
    }
    cand.sort((p, q) => q.n - p.n);
    for (const c of cand) {
      if (caixas.length === 3 || !c.n) break;
      if (caixas.every((k) => c.x + c.l <= k.x || k.x + k.l <= c.x || c.y + c.a <= k.y || k.y + k.a <= c.y)) caixas.push(c);
    }
  }
  const ESCURO = '#111111', CLARO = '#f4f1ec';
  const fundos = [ESCURO, CLARO, ...(corFundo ? [corFundo] : [])];
  const sobre = async (cor, extract, tam) => {
    let img = sharp(arq);
    if (extract) img = img.extract({ left: extract.x, top: extract.y, width: extract.l, height: extract.a });
    const recorte = await img.resize(tam.w, tam.h, { kernel: extract ? 'nearest' : 'lanczos3' }).png().toBuffer();
    return sharp({ create: { width: tam.w, height: tam.h, channels: 4, background: cor } }).composite([{ input: recorte }]).png().toBuffer();
  };
  const pedacos = [];
  fundos.forEach((cor, k) => pedacos.push({ cor, extract: null, tam: { w: larg, h: ALT }, left: 20 + k * (larg + 20), top: 20 }));
  const topoZ = 20 + ALT + 40;
  caixas.forEach((c, k) => {
    const escala = Z / Math.max(c.l, c.a);
    const tam = { w: Math.round(c.l * escala), h: Math.round(c.a * escala) };
    pedacos.push({ cor: ESCURO, extract: c, tam, left: 20 + k * (Z * 2 + 40), top: topoZ });
    pedacos.push({ cor: CLARO, extract: c, tam, left: 20 + k * (Z * 2 + 40) + Z + 10, top: topoZ });
  });
  const W = Math.max(20 + fundos.length * (larg + 20), 20 + Math.max(1, caixas.length) * (Z * 2 + 40)), H = topoZ + Z + 20;
  const camadas = [];
  for (const p of pedacos) camadas.push({ input: await sobre(p.cor, p.extract, p.tam), left: p.left, top: p.top });
  const saida = resolve(saidaPedida || join(dirname(arq), `${basename(arq, extname(arq))}-conferir.png`));
  await sharp({ create: { width: W, height: H, channels: 3, background: '#2a2a2a' } }).composite(camadas).png().toFile(saida);
  console.log(saida);
  caixas.forEach((c, k) => console.log(`  ampliação ${k + 1}: x ${c.x}, y ${c.y}, ${c.l} x ${c.a} px (3x em cima do escuro e do claro)`));
  console.log('Olhe a folha: a borda não pode ter contorno claro nem escuro, furo, serrilhado ou pedaço do fundo antigo.');
  process.exit(0);
}

// ---------------------------------------------------------------- fundo liso (sem o modelo)
// Recorta o que está sobre um fundo de uma cor só, enchendo o fundo a partir das bordas da imagem. O que está DENTRO
// do objeto nunca sai, mesmo que tenha a cor do fundo, porque o enchimento só entra pela borda da imagem.
if (args[0] === 'fundo-liso') {
  args.shift();
  const tolTxt = opcao('--tolerancia');
  const USO = 'Uso: node ferramentas/recortar.mjs fundo-liso <imagem> <saida.png> [--tolerancia 16]';
  const entrada = args[0] && resolve(args[0]), saida = args[1] && resolve(args[1]);
  if (!entrada || !saida) sair(USO);
  if (!existsSync(entrada)) sair(`Não achei a imagem: ${entrada}`);
  if (saida === entrada) sair('A saída não pode ser a própria imagem (eu nunca apago o original). Escolha outro nome.');
  if (extname(saida).toLowerCase() !== '.png') sair('A saída precisa terminar em .png (o recorte tem transparência).');
  const tol = tolTxt === null ? 16 : Number(tolTxt);
  if (!(tol >= 1 && tol <= 120)) sair('Uso: --tolerancia N, com N de 1 a 120 (o padrão é 16).');
  let foto;
  try {
    foto = await sharp(entrada).rotate().flatten({ background: '#ffffff' }).toColourspace('srgb').removeAlpha().raw().toBuffer({ resolveWithObject: true });
  } catch (e) {
    sair(`Não consegui abrir a imagem (${e.message}). Se for HEIC (iPhone), exporte como JPG ou PNG antes.`);
  }
  const { data } = foto, W = foto.info.width, H = foto.info.height, N = W * H;
  // A cor do fundo: a do meio da lista (a mediana) de cada canal, numa moldura fina em volta da imagem.
  const aro = Math.max(2, Math.round(Math.min(W, H) * 0.01)), amostras = [[], [], []];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (x >= aro && x < W - aro && y >= aro && y < H - aro) { x = W - aro - 1; continue; }
    const i = (y * W + x) * 3; amostras[0].push(data[i]); amostras[1].push(data[i + 1]); amostras[2].push(data[i + 2]);
  }
  const [fr, fg, fb] = amostras.map((v) => v.sort((p, q) => p - q)[Math.floor(v.length / 2)]);
  // É fundo o ponto que tem o TOM do fundo (pode ser mais claro ou mais escuro: a sombra suave e o degradê entram)
  // e que muda pouco em relação ao vizinho por onde o enchimento chegou (um salto de cor é a borda do objeto).
  const tom = (i) => Math.abs(data[i * 3] - data[i * 3 + 1] - (fr - fg)) <= tol && Math.abs(data[i * 3 + 1] - data[i * 3 + 2] - (fg - fb)) <= tol && Math.abs(data[i * 3] - data[i * 3 + 2] - (fr - fb)) <= tol;
  const fundo = new Uint8Array(N), fila = new Int32Array(N);
  let topo = 0;
  const tenta = (i, de) => {
    if (fundo[i] || !tom(i)) return;
    if (de >= 0 && Math.abs(data[i * 3] - data[de * 3]) + Math.abs(data[i * 3 + 1] - data[de * 3 + 1]) + Math.abs(data[i * 3 + 2] - data[de * 3 + 2]) > 14) return;
    fundo[i] = 1; fila[topo++] = i;
  };
  for (let x = 0; x < W; x++) { tenta(x, -1); tenta((H - 1) * W + x, -1); }
  for (let y = 0; y < H; y++) { tenta(y * W, -1); tenta(y * W + W - 1, -1); }
  let saiu = 0;
  while (topo) {
    const i = fila[--topo], x = i % W, y = (i - x) / W; saiu++;
    if (x > 0) tenta(i - 1, i); if (x < W - 1) tenta(i + 1, i); if (y > 0) tenta(i - W, i); if (y < H - 1) tenta(i + W, i);
  }
  if (saiu < N * 0.02) sair('Quase nada saiu: o fundo não parece liso, ou a tolerância está baixa. Tente --tolerancia 30. Se o fundo for foto, use o recorte normal (sem "fundo-liso").');
  if (saiu > N * 0.985) sair('Quase tudo saiu: o objeto tem o mesmo tom do fundo e sem contorno. Tente --tolerancia 8, ou use o recorte normal (sem "fundo-liso").');
  // A transparência: 0 no fundo, 1 no resto; a borda entra 1 px (a franja da cor do fundo) e fica suave.
  const dura = Buffer.alloc(N);
  for (let i = 0; i < N; i++) dura[i] = fundo[i] ? 0 : 255;
  const suave = await sharp(dura, { raw: { width: W, height: H, channels: 1 } }).blur(1.2).linear(2.2, -150).extractChannel(0).raw().toBuffer();
  const a = new Float32Array(N);
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let i = 0; i < N; i++) {
    a[i] = suave[i] / 255;
    if (suave[i] > 2) { const x = i % W, y = (i - x) / W; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (x1 < 0) sair('Não sobrou nada depois de tirar o fundo. Tente --tolerancia 8.');
  // A cor da borda sem a mistura do fundo antigo (a mesma limpeza do recorte normal: é o que tira o halo).
  const rgba = Buffer.alloc(N * 4);
  for (let c = 0; c < 3; c++) {
    const I = new Float32Array(N);
    for (let i = 0; i < N; i++) I[i] = data[i * 3 + c] / 255;
    const F = corDoAssunto(I, a, W, H);
    for (let i = 0; i < N; i++) rgba[i * 4 + c] = Math.round(F[i] * 255);
  }
  for (let i = 0; i < N; i++) rgba[i * 4 + 3] = suave[i];
  mkdirSync(dirname(saida), { recursive: true });
  await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 }).png({ compressionLevel: 9 }).toFile(saida);
  console.log(saida);
  console.log(`  ${x1 - x0 + 1} x ${y1 - y0 + 1} px (cortado rente ao objeto; a imagem tinha ${W} x ${H}). Fundo #${[fr, fg, fb].map((v) => v.toString(16).padStart(2, '0')).join('')}, ${Math.round((saiu / N) * 100)}% da imagem saiu.`);
  console.log(`  Confira a borda: node ferramentas/recortar.mjs conferir "${saida}"`);
  process.exit(0);
}

// ---------------------------------------------------------------- separar as peças soltas
// Um recorte com várias peças (PNG com transparência) vira um PNG por peça, na ordem de leitura.
if (args[0] === 'separar') {
  args.shift();
  const minTxt = opcao('--minimo');
  const USO = 'Uso: node ferramentas/recortar.mjs separar <recorte.png> <pasta> <prefixo> [--minimo 1500]';
  const entrada = args[0] && resolve(args[0]), pasta = args[1] && resolve(args[1]), prefixo = args[2];
  if (!entrada || !pasta || !prefixo) sair(USO);
  if (!existsSync(entrada)) sair(`Não achei o recorte: ${entrada}`);
  const minimo = minTxt === null ? 1500 : Number(minTxt);
  if (!(minimo >= 1)) sair('Uso: --minimo N (o tamanho, em pontos, da menor peça que conta; o padrão é 1500).');
  const { data, info } = await sharp(entrada).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, N = W * H, CHEIO = 40; // transparência abaixo de 40 (de 255) não liga duas peças
  const rot = new Int32Array(N), pilha = new Int32Array(N), pecas = [];
  for (let i = 0; i < N; i++) {
    if (rot[i] || data[i * 4 + 3] < CHEIO) continue;
    const id = pecas.length + 1, c = { id, x0: W, y0: H, x1: 0, y1: 0, n: 0 };
    let topo = 0; pilha[topo++] = i; rot[i] = id;
    while (topo) {
      const j = pilha[--topo], x = j % W, y = (j - x) / W;
      c.n++; if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y;
      if (x > 0 && !rot[j - 1] && data[(j - 1) * 4 + 3] >= CHEIO) { rot[j - 1] = id; pilha[topo++] = j - 1; }
      if (x < W - 1 && !rot[j + 1] && data[(j + 1) * 4 + 3] >= CHEIO) { rot[j + 1] = id; pilha[topo++] = j + 1; }
      if (y > 0 && !rot[j - W] && data[(j - W) * 4 + 3] >= CHEIO) { rot[j - W] = id; pilha[topo++] = j - W; }
      if (y < H - 1 && !rot[j + W] && data[(j + W) * 4 + 3] >= CHEIO) { rot[j + W] = id; pilha[topo++] = j + W; }
    }
    pecas.push(c);
  }
  if (!pecas.length) sair('Não achei nada opaco neste arquivo. Confira se é o PNG do recorte (com fundo transparente).');
  // A ordem de leitura: em faixas de altura (12% da imagem), de cima para baixo; dentro da faixa, da esquerda para a direita.
  const faixa = Math.max(1, Math.round(H * 0.12));
  const grandes = pecas.filter((c) => c.n > minimo).sort((p, q) => Math.round(p.y0 / faixa) - Math.round(q.y0 / faixa) || p.x0 - q.x0);
  if (!grandes.length) sair(`Achei ${pecas.length} pedaço(s), mas nenhum maior que ${minimo} pontos (o maior tem ${Math.max(...pecas.map((c) => c.n))}). Use --minimo com um número menor.`);
  mkdirSync(pasta, { recursive: true });
  const M = 6; // folga em volta de cada peça
  let k = 0;
  for (const c of grandes) {
    k++;
    const x0 = Math.max(0, c.x0 - M), y0 = Math.max(0, c.y0 - M), w = Math.min(W, c.x1 + M + 1) - x0, h = Math.min(H, c.y1 + M + 1) - y0;
    const out = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const s = (y0 + y) * W + (x0 + x), d = (y * w + x) * 4;
      // fica o que é desta peça e o véu quase transparente em volta dela (a borda suave); o que é de outra peça some
      out[d] = data[s * 4]; out[d + 1] = data[s * 4 + 1]; out[d + 2] = data[s * 4 + 2]; out[d + 3] = rot[s] === c.id || rot[s] === 0 ? data[s * 4 + 3] : 0;
    }
    const arq = join(pasta, `${prefixo}-${k}.png`);
    await sharp(out, { raw: { width: w, height: h, channels: 4 } }).png({ compressionLevel: 9 }).toFile(arq);
    console.log(`${arq}  ${w} x ${h} px`);
  }
  const pequenas = pecas.length - grandes.length;
  console.log(`  ${grandes.length} peça(s) separada(s)${pequenas ? `; ${pequenas} pedacinho(s) menor(es) que ${minimo} pontos ficaram de fora (para incluir: --minimo com um número menor)` : ''}.`);
  process.exit(0);
}

// ---------------------------------------------------------------- esticar (o braço que acaba num corte reto)
// O braço (ou caule, ou haste) abre em leque a partir de um ponto: cada ponto novo, além da borda, copia o ponto da
// imagem que está na mesma reta saindo desse ponto. As bordas continuam retas e ele continua alargando, como na foto.
if (args[0] === 'esticar') {
  args.shift();
  const USO = 'Uso: node ferramentas/recortar.mjs esticar <recorte.png> <saida.png> <px> <x> <y>\n  px: quanto cresce para cima e para a direita. x, y: o ponto de onde o leque abre, em px do recorte\n  (onde as duas bordas do braço se encontrariam, continuadas para baixo e para a esquerda; pode cair fora da imagem).';
  const entrada = args[0] && resolve(args[0]), saida = args[1] && resolve(args[1]);
  const E = Math.round(Number(args[2])), ax = Number(args[3]), ay = Number(args[4]);
  if (!entrada || !saida || args.length < 5 || ![E, ax, ay].every(Number.isFinite)) sair(USO);
  if (!existsSync(entrada)) sair(`Não achei o recorte: ${entrada}`);
  if (saida === entrada) sair('A saída não pode ser o próprio recorte (eu nunca apago o original). Escolha outro nome.');
  if (extname(saida).toLowerCase() !== '.png') sair('A saída precisa terminar em .png (o recorte tem transparência).');
  if (!(E >= 1 && E <= 6000)) sair('O tamanho (px) precisa ser um número de 1 a 6000.');
  const { data, info } = await sharp(entrada).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, M = 6; // a cópia sai de 6 px para dentro da borda (a última fileira costuma vir suja)
  if (W < 20 || H < 20) sair('O recorte é pequeno demais para esticar.');
  if (ax >= W - 1 - M || ay <= M) sair(`O ponto (${ax}, ${ay}) precisa ficar à esquerda da borda direita e abaixo da borda de cima do recorte (${W} x ${H} px): x menor que ${W - 1 - M} e y maior que ${M}. Ele fica para baixo e para a esquerda do corte, não além dele.`);
  const NW = W + E, NH = H + E, out = Buffer.alloc(NW * NH * 4);
  const pega = (x, y, d) => { // o ponto (x, y) do recorte, lido entre os quatro vizinhos
    const xa = Math.max(0, Math.min(W - 1, Math.floor(x))), ya = Math.max(0, Math.min(H - 1, Math.floor(y)));
    const xb = Math.min(W - 1, xa + 1), yb = Math.min(H - 1, ya + 1), fx = Math.min(1, Math.max(0, x - xa)), fy = Math.min(1, Math.max(0, y - ya));
    for (let c = 0; c < 4; c++) {
      const p = data[(ya * W + xa) * 4 + c], q = data[(ya * W + xb) * 4 + c], r = data[(yb * W + xa) * 4 + c], s = data[(yb * W + xb) * 4 + c];
      out[d + c] = Math.round((p * (1 - fx) + q * fx) * (1 - fy) + (r * (1 - fx) + s * fx) * fy);
    }
  };
  let novos = 0;
  for (let Y = 0; Y < NH; Y++) for (let X = 0; X < NW; X++) {
    const x = X, y = Y - E; // na imagem antiga (a nova cresce para cima e para a direita)
    let sx = x, sy = y;
    if (x > W - 1 - M || y < M) {
      const kx = x > W - 1 - M ? (x - ax) / (W - 1 - M - ax) : 1, ky = y < M ? (ay - y) / (ay - M) : 1, k = Math.max(kx, ky, 1);
      sx = ax + (x - ax) / k; sy = ay + (y - ay) / k;
    }
    if (sx < 0 || sy < 0 || sx > W - 1 || sy > H - 1) continue;
    const d = (Y * NW + X) * 4;
    pega(sx, sy, d);
    if ((x > W - 1 || y < 0) && out[d + 3] > 127) novos++;
  }
  if (!novos) console.log('  atenção: nada novo apareceu além da borda. O recorte encosta mesmo na borda de cima ou na da direita?');
  mkdirSync(dirname(saida), { recursive: true });
  await sharp(out, { raw: { width: NW, height: NH, channels: 4 } }).png({ compressionLevel: 9 }).toFile(saida);
  console.log(saida);
  console.log(`  ${NW} x ${NH} px (era ${W} x ${H}; cresceu ${E} px para cima e para a direita). O que já existia ficou no mesmo lugar, ${E} px mais para baixo.`);
  process.exit(0);
}

// ---------------------------------------------------------------- tirar o fundo
// As opções primeiro (saem da lista), depois a foto e a saída.
const semLimpeza = flag('--sem-limpeza');
const placa = flag('--placa');
const encolher = Math.max(0, Math.min(4, Number(opcao('--encolher') ?? 2)));
const entrada = args[0] && resolve(args[0]);
if (!entrada) sair('Uso: node ferramentas/recortar.mjs <foto> [saida.png] [--leve] [--placa] (veja o começo deste arquivo)');
if (!existsSync(entrada)) sair(`Não achei a foto: ${entrada}`);
const saida = resolve(args[1] || join(dirname(entrada), `${basename(entrada, extname(entrada))}-recorte.png`));
if (saida === entrada) sair('A saída não pode ser a própria foto (eu nunca apago o original). Escolha outro nome.');
const ort = await carregar('onnxruntime-node');
if (!ort) sair('Falta o onnxruntime-node. Na pasta do projeto, rode uma vez: npm install onnxruntime-node sharp');
const inicio = Date.now();

// A foto, na orientação certa (a do celular), em RGB. Foto que já tem transparência ganha fundo branco antes.
let foto;
try {
  foto = await sharp(entrada).rotate().flatten({ background: '#ffffff' }).toColourspace('srgb').removeAlpha().raw().toBuffer({ resolveWithObject: true });
} catch (e) {
  sair(`Não consegui abrir a foto (${e.message}). Se for HEIC (iPhone), exporte como JPG ou PNG antes.`);
}
const { width: W, height: H } = foto.info;
if (W * H > 16e6) console.log(`  foto grande (${W} x ${H}): vai demorar um pouco mais e usar mais memória.`);

// 1. O modelo acha o assunto.
const arqModelo = await garantirModelo(modelo);
const provedores = placa ? (process.platform === 'win32' ? ['dml', 'cpu'] : process.platform === 'darwin' ? ['coreml', 'cpu'] : ['cuda', 'cpu']) : ['cpu'];
let sessao;
try {
  sessao = await ort.InferenceSession.create(arqModelo, { executionProviders: provedores, graphOptimizationLevel: 'all' });
} catch (e) {
  if (!placa) throw e;
  console.log('  a placa de vídeo não aceitou; usando o processador.');
  sessao = await ort.InferenceSession.create(arqModelo, { executionProviders: ['cpu'], graphOptimizationLevel: 'all' });
}
const pequena = await sharp(foto.data, { raw: foto.info }).resize(LADO, LADO, { fit: 'fill', kernel: 'lanczos3' }).raw().toBuffer();
let maximo = 1e-6;
for (const v of pequena) if (v > maximo) maximo = v;
const MEDIA = [0.485, 0.456, 0.406], DESVIO = [0.229, 0.224, 0.225];
const tensor = new Float32Array(3 * LADO * LADO);
for (let i = 0; i < LADO * LADO; i++) for (let c = 0; c < 3; c++) tensor[c * LADO * LADO + i] = (pequena[i * 3 + c] / maximo - MEDIA[c]) / DESVIO[c];
console.log(`  ${modelo.nome}: procurando o assunto...`);
const res = await sessao.run({ [sessao.inputNames[0]]: new ort.Tensor('float32', tensor, [1, 3, LADO, LADO]) });
const pred = res[sessao.outputNames[0]].data.subarray(0, LADO * LADO);
let mi = Infinity, ma = -Infinity;
const sig = new Float32Array(LADO * LADO);
for (let i = 0; i < sig.length; i++) { sig[i] = 1 / (1 + Math.exp(-pred[i])); if (sig[i] < mi) mi = sig[i]; if (sig[i] > ma) ma = sig[i]; }
const mascara8 = Buffer.alloc(LADO * LADO);
for (let i = 0; i < sig.length; i++) mascara8[i] = Math.round(((sig[i] - mi) / (ma - mi + 1e-9)) * 255);
// (extractChannel: o sharp devolveria 3 canais iguais; a máscara tem um só)
const mascara = await sharp(mascara8, { raw: { width: LADO, height: LADO, channels: 1 } }).resize(W, H, { fit: 'fill', kernel: 'lanczos3' }).extractChannel(0).raw().toBuffer();

// 2. A limpeza da borda.
const a = new Float32Array(W * H);
for (let i = 0; i < W * H; i++) a[i] = mascara[i] / 255;
const rgba = Buffer.alloc(W * H * 4);
if (semLimpeza) {
  for (let i = 0; i < W * H; i++) { for (let c = 0; c < 3; c++) rgba[i * 4 + c] = foto.data[i * 3 + c]; rgba[i * 4 + 3] = mascara[i]; }
} else {
  // a) o quase transparente vira transparente e o quase opaco vira opaco (tira o véu e os furinhos de 1 a 2%);
  for (let i = 0; i < W * H; i++) a[i] = a[i] < 0.04 ? 0 : a[i] > 0.985 ? 1 : (a[i] - 0.04) / 0.945;
  // b) a borda encolhe 1 px (--encolher N muda): a máscara do modelo costuma passar um fio para fora do assunto, e
  //    esse fio é onde mora a cor do fundo antigo (o halo);
  for (let k = 0; k < encolher; k++) {
    const antes = a.slice();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (!antes[i]) continue;
      let m = antes[i];
      if (x > 0) m = Math.min(m, antes[i - 1]); if (x < W - 1) m = Math.min(m, antes[i + 1]);
      if (y > 0) m = Math.min(m, antes[i - W]); if (y < H - 1) m = Math.min(m, antes[i + W]);
      a[i] = (antes[i] + m) / 2; // meio passo: encolhe sem serrilhar
    }
  }
  // c) as ilhas pequenas soltas saem;
  const ilhas = tirarIlhas(a, W, H);
  if (ilhas) console.log(`  ${ilhas} pedacinho(s) solto(s) tirado(s) da máscara.`);
  // d) a cor da borda sem a mistura do fundo antigo (é o que tira o halo).
  console.log('  limpando a cor da borda...');
  for (let c = 0; c < 3; c++) {
    const I = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) I[i] = foto.data[i * 3 + c] / 255;
    const F = corDoAssunto(I, a, W, H);
    for (let i = 0; i < W * H; i++) rgba[i * 4 + c] = Math.round(F[i] * 255);
  }
  for (let i = 0; i < W * H; i++) rgba[i * 4 + 3] = Math.round(a[i] * 255);
}
mkdirSync(dirname(saida), { recursive: true });
await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).png({ compressionLevel: 9 }).toFile(saida);
console.log(saida);
console.log(`  ${W} x ${H} px, em ${((Date.now() - inicio) / 1000).toFixed(1)} s. Confira a borda: node ferramentas/recortar.mjs conferir "${saida}"`);
