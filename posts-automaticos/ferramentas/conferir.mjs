// conferir.mjs: a conferência da arte. Mede o que o olho deixa passar e diz, com número, o que está errado.
//
// Abre cada slide no navegador, lê as medidas (modelo/mapas.js) e cruza três imagens: a peça pronta, só os textos e só
// os elementos. As regras são de TÉCNICA e valem para qualquer estilo; a margem cobrada é a do estilo da pessoa (as
// variáveis --ed-margem-x e --ed-margem-y do estilo.css). Só lê e mede: não muda a peça.
//
// PRECISA do mesmo que o exportar.mjs (uma vez só, na pasta do projeto): npm install puppeteer
//
// COMO USAR (no terminal, dentro da pasta do projeto):
//   node ferramentas/conferir.mjs <conteudo>              confere todos os slides
//   node ferramentas/conferir.mjs <conteudo> --so 1,3     só alguns slides
//   node ferramentas/conferir.mjs <conteudo> --json       o resultado em JSON na tela (para outro programa ler)
//   node ferramentas/conferir.mjs <conteudo> --saida <pasta>   grava o relatório em outra pasta
//
// ONDE SAI: posts/<conteudo>/conferir/conferencia.md (o relatório) e conferencia.json (as medidas todas).
// O comando termina com ERRO (código 1) quando há erro: só mostre a peça com zero erro. Aviso é para olhar.
//
// ERROS (reprovam)
//   texto-colado-na-borda   texto a menos da metade da margem do estilo, ou saindo do quadro
//   titulo-em-bloco         linhas do título com larguras diferentes (só com tituloEmBloco: true)
//   texto-pequeno           texto para ler com menos de 26 px (some no celular)
//   texto-coberto           um elemento cobre o texto (mais de 50% da palavra grande ou 15% de um texto)
//   contraste-baixo         não dá para ler o texto contra o que está atrás dele
//   imagem-ampliada         imagem com mais de 1,5 vez o tamanho do arquivo (fica mole)
//   fatia-fina              menos de 6% de um elemento aparece num card (uma lasca na divisa)
//   emenda                  os dois lados de uma divisa do carrossel infinito não casam
//   fonte-nao-carregou      o texto sairia com outra letra
//   imagem-nao-encontrada   o arquivo de uma imagem não foi achado
// AVISOS (para olhar)
//   texto-fora-da-margem, texto-coberto (entre o aviso e o erro), contraste-baixo (no limite), legenda-pequena,
//   imagem-ampliada (de 1,15 a 1,5 vez), perto-e-nitido, foco-desfocado, fundo-nitido, tamanhos-no-mesmo-plano,
//   elementos-demais, sombras-opostas, fatia-fina (de elemento desfocado), emenda (pouca), medida-nao-confere (a
//   tinta de uma letra grande fica longe de onde o modelo mede pela fonte: o alinhamento automático sai fora)
// Os números de cada regra mudam no conteúdo (conferencia: { ... }): veja o começo de modelo/mapas.js.
//
// A raiz do projeto é a pasta de cima desta (ferramentas/..). O modelo fica em design/modelo/ (ou modelo/, no kit).
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const W = 1080, H = 1350;
const args = process.argv.slice(2);
const opcao = (k) => { const i = args.indexOf(k); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v ?? ''; };
const sair = (msg) => { console.error(msg); process.exit(2); };
const soTxt = opcao('--so');
const so = soTxt ? soTxt.split(',').map(Number).filter(Boolean) : null;
const saidaPedida = opcao('--saida');
const emJson = args.includes('--json');
const nome = (args.find((a) => !a.startsWith('--')) || '').replace(/\.js$/, '');
if (!nome) sair('Uso: node ferramentas/conferir.mjs <conteudo> [--so 1,3] [--json] [--saida pasta]\n(veja o começo deste arquivo)');

const pastaModelo = [join(RAIZ, 'design', 'modelo'), join(RAIZ, 'modelo')].find((p) => existsSync(join(p, 'modelo.html')));
if (!pastaModelo) sair(`Não achei o modelo em ${join(RAIZ, 'design', 'modelo', 'modelo.html')}.`);
if (!existsSync(join(pastaModelo, 'conteudos', `${nome}.js`))) sair(`Não achei o conteúdo ${join(pastaModelo, 'conteudos', `${nome}.js`)}.`);
if (!existsSync(join(pastaModelo, 'mapas.js'))) sair(`Não achei o ${join(pastaModelo, 'mapas.js')}: a conferência precisa dele (e do modelo.html que chama o mapas.js).`);
const modelo = pathToFileURL(join(pastaModelo, 'modelo.html')).href;
const saida = saidaPedida ? resolve(saidaPedida) : join(RAIZ, 'posts', nome, 'conferir');

// ---------------------------------------------------------------- o navegador (o mesmo do exportar.mjs)
async function abrirNavegador() {
  const ARGS = ['--allow-file-access-from-files', '--font-render-hinting=none'];
  const chromeDoComputador = process.env.CHROME || [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    `${process.env.LOCALAPPDATA || ''}/Google/Chrome/Application/chrome.exe`,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].find((c) => c && existsSync(c));
  try {
    const { default: puppeteer } = await import('puppeteer');
    try {
      return await puppeteer.launch({ headless: true, args: ARGS });
    } catch (e) {
      if (!chromeDoComputador) throw e;
      return await puppeteer.launch({ headless: true, args: ARGS, executablePath: chromeDoComputador });
    }
  } catch (e) {
    if (e.code !== 'ERR_MODULE_NOT_FOUND' && !String(e.message).includes('Cannot find')) throw e;
  }
  try {
    const { default: puppeteer } = await import('puppeteer-core');
    if (!chromeDoComputador) sair('Não achei o Chrome. Rode "npm install puppeteer" na pasta do projeto.');
    return await puppeteer.launch({ headless: true, args: ARGS, executablePath: chromeDoComputador });
  } catch (e) {
    if (e.code === 'ERR_MODULE_NOT_FOUND') sair('Falta o puppeteer. Na pasta do projeto, rode uma vez: npm install puppeteer');
    throw e;
  }
}

// ---------------------------------------------------------------- as contas de pixel (rodam dentro do navegador)
// As fotos de cada slide voltam para a página, que abre os PNG e faz as contas. Assim a conferência não precisa de
// nenhum programa além do navegador que o exportador já usa.
function bancada() {
  const W = 1080, H = 1350;
  let guardado = null;
  async function ler(b64) {
    const bin = atob(b64), bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const bmp = await createImageBitmap(new Blob([bytes], { type: 'image/png' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const g = new OffscreenCanvas(W, H).getContext('2d', { willReadFrequently: true });
    g.drawImage(bmp, 0, 0);
    return g.getImageData(0, 0, W, H).data;
  }
  const lum = (r, g, b) => { const f = (v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const contraste = (a, b) => { const [x, y] = a > b ? [a, b] : [b, a]; return (x + 0.05) / (y + 0.05); };
  // A cor em Lab, para medir a diferença de cor (o amarelo no branco tem pouco contraste de claro e escuro e muita
  // diferença de cor: lê-se bem).
  function lab(r, g, b) {
    const f = (v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    const [R, G, B] = [f(r), f(g), f(b)];
    const g3 = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    const X = g3((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047), Y = g3(0.2126 * R + 0.7152 * G + 0.0722 * B), Z = g3((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
    return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)];
  }
  const mediana = (v) => { const o = [...v].sort((a, b) => a - b); return o[Math.floor(o.length / 2)]; };
  const dentro = (c, f = 0) => ({ x0: Math.max(0, Math.floor(c.x - f)), y0: Math.max(0, Math.floor(c.y - f)), x1: Math.min(W, Math.ceil(c.x2 + f)), y1: Math.min(H, Math.ceil(c.y2 + f)) });

  // Quantos pixels de uma máscara estão pintados, e onde.
  async function contar(b64, limiar = 64) {
    const d = await ler(b64);
    let n = 0, x = W, x2 = -1, y = H, y2 = -1;
    for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) if (d[(yy * W + xx) * 4 + 3] > limiar) { n += 1; if (xx < x) x = xx; if (xx > x2) x2 = xx; if (yy < y) y = yy; if (yy > y2) y2 = yy; }
    return { n, x, x2, y, y2 };
  }

  // Um card: para cada texto, quanto da tinta dele está debaixo de um elemento pintado por cima e qual é o contraste
  // com o que está atrás, no pior trecho (o texto vale pelo pior pedaço dele).
  async function card({ n, final, texto, conjuntos, textos }) {
    const F = await ler(final), T = await ler(texto), S = {};
    for (const [k, b] of Object.entries(conjuntos)) S[k] = await ler(b);
    // As colunas das duas bordas, para a emenda: a média de 2 colunas, e a diferença para as 2 seguintes por dentro.
    const col = (xa, xb) => { const v = []; for (let y = 0; y < H; y++) for (let c = 0; c < 3; c++) v.push((F[(y * W + xa) * 4 + c] + F[(y * W + xb) * 4 + c]) / 2); return v; };
    const bordas = { esq: col(0, 1), esq2: col(2, 3), dir: col(W - 2, W - 1), dir2: col(W - 4, W - 3) };
    const out = {};
    for (const t of textos) {
      const E = t.conj ? S[t.conj] : null;
      const { x0, y0, x1, y1 } = dentro(t.caixa, 6);
      let amax = 0;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const a = T[(y * W + x) * 4 + 3]; if (a > amax) amax = a; }
      if (amax < 24) { out[t.id] = { semTinta: true }; continue; }
      const lim = Math.max(24, amax * 0.5), nucleo = amax * 0.85;
      let tinta = 0, coberta = 0, px = null;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        const i = (y * W + x) * 4 + 3;
        // A caixa dos pixels pega até o traço mais fino da letra (uma serifa de 1 px quase não pinta).
        if (T[i] > 40) { if (!px) px = { x, y, x2: x, y2: y }; else { if (x < px.x) px.x = x; if (x > px.x2) px.x2 = x; if (y < px.y) px.y = y; if (y > px.y2) px.y2 = y; } }
        if (T[i] <= lim) continue;
        tinta += 1;
        if (E && E[i] > 128) coberta += 1;
      }
      // O contraste, em faixas ao longo da largura. Só conta a tinta que aparece (a que não está coberta).
      const b = dentro(t.caixa, 10), passo = (b.x1 - b.x0) * (b.y1 - b.y0) > 90000 ? 2 : 1;
      const faixas = Math.max(1, Math.min(8, Math.floor((b.x1 - b.x0) / 70))), larg = (b.x1 - b.x0) / faixas;
      let pior = null;
      for (let f = 0; f < faixas; f++) {
        const ti = [[], [], []], fu = [[], [], []];
        for (let y = b.y0; y < b.y1; y += passo) for (let x = Math.floor(b.x0 + f * larg); x < Math.floor(b.x0 + (f + 1) * larg); x += passo) {
          const i = (y * W + x) * 4;
          if (E && E[i + 3] > 128) continue;
          const alvo = T[i + 3] >= nucleo ? ti : T[i + 3] < 8 ? fu : null;
          if (alvo) { alvo[0].push(F[i]); alvo[1].push(F[i + 1]); alvo[2].push(F[i + 2]); }
        }
        if (ti[0].length < 24 || fu[0].length < 24) continue;
        const ct = ti.map(mediana), cf = fu.map(mediana);
        const c = contraste(lum(...ct), lum(...cf));
        const [l1, a1, b1] = lab(...ct), [l2, a2, b2] = lab(...cf);
        const de = Math.hypot(l1 - l2, a1 - a2, b1 - b2);
        // O trecho vale pelo melhor dos dois (lê-se por claro e escuro ou por cor).
        const nota = Math.max(c / 2, de / 40);
        if (pior === null || nota < pior.nota) pior = { c, de, nota, x: Math.round(b.x0 + (f + 0.5) * larg) };
      }
      out[t.id] = { tinta, cobertura: tinta ? coberta / tinta : 0, contraste: pior, pixel: px };
    }
    guardado = T;
    return { textos: out, bordas };
  }
  // Quanto da tinta de um texto (do último card medido) fica debaixo desta máscara: para dizer QUEM cobre.
  async function cobre(b64, caixa) {
    const E = await ler(b64), { x0, y0, x1, y1 } = dentro(caixa, 6);
    let amax = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const a = guardado[(y * W + x) * 4 + 3]; if (a > amax) amax = a; }
    const lim = Math.max(24, amax * 0.5);
    let tinta = 0, coberta = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * W + x) * 4 + 3; if (guardado[i] > lim) { tinta += 1; if (E[i] > 128) coberta += 1; } }
    return tinta ? coberta / tinta : 0;
  }
  window.A = { contar, card, cobre };
}

// A emenda entre o card a e o seguinte: em cada altura, a borda direita de um e a esquerda do outro são vizinhas na tela
// larga e têm de ter quase a mesma cor (a diferença de um pixel para o do lado, não mais que isso).
const bordas = {};
function emenda(a, b) {
  const A1 = bordas[a], B1 = bordas[b];
  if (!A1 || !B1) return null;
  const ruim = new Uint8Array(H);
  let maior = 0;
  for (let y = 2; y < H - 2; y++) {
    let d = 0, va = 0, vb = 0;
    for (let c = 0; c < 3; c++) {
      let ma = 0, mb = 0, ma2 = 0, mb2 = 0;
      for (let k = -2; k <= 2; k++) { const i = (y + k) * 3 + c; ma += A1.dir[i]; mb += B1.esq[i]; ma2 += A1.dir2[i]; mb2 += B1.esq2[i]; }
      d += Math.abs(ma - mb) / 5; va += Math.abs(ma - ma2) / 5; vb += Math.abs(mb - mb2) / 5;
    }
    d /= 3; va /= 3; vb /= 3;
    if (d > 3 * Math.max(va, vb) + 10) { ruim[y] = 1; if (d > maior) maior = d; }
  }
  // Só conta o trecho com 8 px ou mais (menos que isso é a textura).
  const faixas = [];
  for (let y = 0; y < H; y++) if (ruim[y]) { const y0 = y; while (y < H && ruim[y]) y += 1; if (y - y0 >= 8) faixas.push([y0, y - 1]); }
  return { fracao: faixas.reduce((s, [y0, y1]) => s + (y1 - y0 + 1), 0) / H, faixas, maior: Math.round(maior) };
}

// ---------------------------------------------------------------- abrir e fotografar
const navegador = await abrirNavegador();
const pagina = await navegador.newPage();
await pagina.setViewport({ width: W, height: H, deviceScaleFactor: 1 });

let avisosDoModelo = [];
pagina.on('console', (m) => { if (m.type() === 'warning' || m.type() === 'warn') avisosDoModelo.push(m.text()); });
pagina.on('pageerror', (e) => avisosDoModelo.push(`erro na página: ${e.message}`));

async function abrir(n) {
  avisosDoModelo = [];
  await pagina.goto(`${modelo}?c=${encodeURIComponent(nome)}&s=${n}&medir=1`, { waitUntil: 'networkidle0', timeout: 60000 });
  await pagina.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = r; i.onerror = r; }))));
  });
  await pagina.waitForFunction(() => window.PRONTO === true, { timeout: 15000 }).catch(() => {});
  await pagina.evaluate(`(${bancada.toString()})()`);
  await new Promise((r) => setTimeout(r, 250));
}
const foto = (transparente) => pagina.screenshot({ type: 'png', encoding: 'base64', omitBackground: !!transparente, clip: { x: 0, y: 0, width: W, height: H } });

// ---------------------------------------------------------------- a conferência
await abrir(1);
const total = await pagina.evaluate(() => window.SLIDES || 0);
if (!total) { await navegador.close(); sair('O conteúdo não tem slides (ou tem um erro: abra o modelo.html no navegador para ver).'); }
const cards = Array.from({ length: total }, (_, k) => k + 1).filter((n) => !so || so.includes(n));
if (!cards.length) { await navegador.close(); sair(`Nenhum slide para conferir: o conteúdo tem ${total} e o --so pediu ${soTxt}.`); }

const achados = [], medidas = [], fatias = new Map();
const diz = (nivel, slide, id, texto, ignorar = []) => { if (!ignorar.includes(id)) achados.push({ nivel, slide, id, texto }); };
const curto = (s, n = 38) => `"${s.slice(0, n)}${s.length > n ? '…' : ''}"`;
const pc = (v) => `${Math.round(v * 100)}%`;

for (const n of cards) {
  await abrir(n);
  if (!(await pagina.evaluate(() => !!window.MEDIDAS))) { diz('erro', n, 'sem-medidas', 'o modelo não devolveu as medidas: confira se o modelo.html chama o mapas.js e se o slide abre no navegador'); continue; }
  // As imagens: a peça pronta e só os textos. Com a foto dos textos, o mapas.js acerta a tinta das letras grandes (a
  // medida pela fonte erra nas fontes com tamanho óptico) e refaz as regras.
  const final = await foto(false);
  await pagina.evaluate(() => window.MAPAS.so('texto'));
  const texto = await foto(true);
  await pagina.evaluate((b) => window.MAPAS.ajustar(b), texto);
  const m = await pagina.evaluate(() => window.MEDIDAS);
  const ig = m.conf.ignorar || [];
  const el = Object.fromEntries(m.elementos.map((e) => [e.id, e]));
  // 1. O que o modelo avisou (fonte que não carregou) e as imagens que não abriram.
  for (const a of [...new Set(avisosDoModelo)]) diz(/fonte/i.test(a) ? 'erro' : 'aviso', n, /fonte/i.test(a) ? 'fonte-nao-carregou' : 'aviso-do-modelo', a, ig);
  const quebradas = await pagina.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => (i.getAttribute('src') || '').slice(0, 80)));
  for (const q of [...new Set(quebradas)]) diz('erro', n, 'imagem-nao-encontrada', `a imagem ${q} não foi encontrada`, ig);
  // 2. As regras que saem só das medidas (margem, bloco do título, letra pequena, foco, tamanho, quantidade).
  for (const r of m.regras || []) diz(r.nivel, n, r.id, r.texto, ig);

  for (const t of m.textos.filter((x) => x.visivel && x.ajuste)) {
    const d = Math.max(Math.abs(t.ajuste.esquerda), Math.abs(t.ajuste.direita));
    if (d > Math.max(6, t.tam * 0.03)) diz('aviso', n, 'medida-nao-confere', `a tinta de ${curto(t.texto)} fica ${Math.round(d)} px fora de onde o modelo mede pela fonte (comum em fonte com tamanho óptico): o que o modelo alinha a ela (frase de apoio, largura pedida) sai até ${Math.round(d)} px fora. Olhe o alinhamento; as margens daqui já usam a medida da imagem`, ig);
  }
  // 3. Para cada grupo de textos, a foto só dos elementos pintados por cima deles.
  const conjuntos = {};
  const textos = m.textos.filter((t) => t.visivel).map((t) => ({ id: t.id, caixa: t.caixa, conj: t.sobre.length ? [...t.sobre].sort().join('+') : null }));
  for (const chave of [...new Set(textos.map((t) => t.conj).filter(Boolean))]) {
    await pagina.evaluate((ids) => window.MAPAS.so('elementos', ids), chave.split('+'));
    conjuntos[chave] = await foto(true);
  }
  // 4. O que atravessa a divisa: quanto de cada elemento aparece em cada card (a parte do vizinho se mede trazendo
  //    o elemento um card para o lado).
  for (const e of m.elementos.filter((x) => x.visivel && x.atravessa && (x.atravessa.esquerda || x.atravessa.direita) && !fatias.has(x.id))) {
    const areas = {};
    for (let k = 1 - n; k <= total - n; k++) {
      if (!(e.caixa.x2 - k * W > 0 && e.caixa.x - k * W < W)) continue;
      const viz = m.vizinhos[n - 1 + k] || {};
      if (e.camada === 'panorama' ? viz.semPanorama : viz.semTravessia) { areas[n + k] = { n: 0 }; continue; }
      await pagina.evaluate((id, kk) => { window.MAPAS.deslocar(id, kk); window.MAPAS.so('elementos', [id]); }, e.id, k);
      areas[n + k] = await pagina.evaluate((b) => window.A.contar(b, 64), await foto(true));
    }
    await pagina.evaluate((id) => window.MAPAS.deslocar(id, 0), e.id);
    fatias.set(e.id, { e, areas, conf: m.conf });
  }
  await pagina.evaluate(() => window.MAPAS.so(null));

  const contas = await pagina.evaluate((d) => window.A.card(d), { n, final, texto, conjuntos, textos });
  const px = contas.textos;
  bordas[n] = contas.bordas;
  // 5. Texto coberto e contraste.
  for (const t of m.textos.filter((x) => x.visivel)) {
    const r = px[t.id];
    if (!r || r.semTinta) continue;
    t.cobertura = Math.round(r.cobertura * 1000) / 1000;
    t.contraste = r.contraste ? { c: Math.round(r.contraste.c * 100) / 100, de: Math.round(r.contraste.de) } : null;
    const grande = t.papel === 'palavra';
    if (!t.decorativo && r.cobertura > 0) {
      const [aviso, erro] = grande ? m.conf.cobreTitulo : m.conf.cobreTexto;
      // Quem cobre: com mais de um elemento por cima, mede um por um (só quando vai acusar).
      let ids = t.sobre;
      if (ids.length > 1 && r.cobertura >= aviso) {
        const partes = [];
        for (const id of ids) {
          await pagina.evaluate((i) => window.MAPAS.so('elementos', [i]), id);
          partes.push([id, await pagina.evaluate((b, c) => window.A.cobre(b, c), await foto(true), t.caixa)]);
        }
        await pagina.evaluate(() => window.MAPAS.so(null));
        ids = partes.filter(([, p]) => p >= 0.01).sort((a, b) => b[1] - a[1]).map(([id]) => id);
      }
      const quem = [...new Set(ids.map((id) => (el[id] ? el[id].arq : id)))].join(', ');
      if (r.cobertura >= erro) diz('erro', n, 'texto-coberto', `${curto(t.texto)}: ${pc(r.cobertura)} ${grande ? 'da palavra' : 'do texto'} está coberto por ${quem} (o teto é ${pc(erro)}): não dá para ler`, ig);
      else if (r.cobertura >= aviso) diz('aviso', n, 'texto-coberto', `${curto(t.texto)}: ${pc(r.cobertura)} ${grande ? 'da palavra' : 'do texto'} está coberto por ${quem}: confira se ainda se lê`, ig);
    }
    // Lê-se com contraste de claro e escuro ou com diferença de cor. Letra grande (48 px ou mais) pede menos. Texto
    // decorativo (anotação, texto quase transparente) fica de fora; micro texto (menos de 20 px) só avisa quando some.
    if (r.contraste && !t.decorativo && t.tam < 20 && r.cobertura < 0.9 && r.contraste.c < 1.45 && r.contraste.de < 28) diz('aviso', n, 'contraste-baixo', `o micro texto ${curto(t.texto)} some no que está atrás dele (contraste ${r.contraste.c.toFixed(1)}, perto de x ${r.contraste.x})`, ig);
    if (r.contraste && !t.decorativo && t.tam >= 20 && r.cobertura < 0.9) {
      const k = r.contraste, larga = grande || t.tam >= 48;
      const ok = larga ? k.c >= 2 || k.de >= 40 : k.c >= 3.2 || k.de >= 55;
      const ruim = larga ? k.c < 1.45 && k.de < 28 : k.c < 2.3 && k.de < 38;
      const txt = `${curto(t.texto)}: no pior trecho (perto de x ${k.x}), contraste ${k.c.toFixed(1)} e diferença de cor ${Math.round(k.de)}`;
      if (ruim) diz('erro', n, 'contraste-baixo', `${txt}: não dá para ler ali`, ig);
      else if (!ok) diz('aviso', n, 'contraste-baixo', `${txt}: confira a leitura`, ig);
    }
  }
  medidas.push(m);
}

// 6. A fatia fina: o elemento que só encosta num card.
const travessias = [];
for (const { e, areas, conf } of fatias.values()) {
  const soma = Object.values(areas).reduce((s, a) => s + a.n, 0);
  if (!soma) continue;
  travessias.push({ id: e.id, arq: e.arq, desfoque: e.blur, cards: Object.fromEntries(Object.entries(areas).map(([c, a]) => [c, Math.round((a.n / soma) * 1000) / 10])) });
  for (const [c, a] of Object.entries(areas)) {
    const parte = a.n / soma;
    if (!cards.includes(Number(c)) || a.n < 60 || parte >= conf.fatiaMin) continue;
    const outro = Object.entries(areas).sort((x, y) => y[1].n - x[1].n)[0][0];
    diz(e.blur >= 16 ? 'aviso' : 'erro', Number(c), 'fatia-fina', `só ${(parte * 100).toFixed(1)}% de ${e.arq} aparece neste card (uma lasca de ${a.x2 - a.x + 1} px na borda; o resto está no card ${outro}): ou ele entra mais (pelo menos ${pc(conf.fatiaMin)}), ou fica inteiro no card ${outro}`, conf.ignorar || []);
  }
}
// 7. A emenda do carrossel infinito.
for (const m of medidas) {
  const prox = medidas.find((x) => x.slide === m.slide + 1);
  if (!prox || !m.infinito || m.conf.emenda === false || prox.conf.emenda === false) continue;
  const r = emenda(m.slide, prox.slide);
  if (!r || !r.faixas.length) continue;
  m.emenda = r;
  const onde = r.faixas.slice(0, 3).map(([a, b]) => `y ${a} a ${b}`).join(', ');
  const txt = `a emenda com o card ${prox.slide} não casa em ${pc(r.fracao)} da altura (${onde}): abra a larga.png e olhe a divisa`;
  if (r.fracao >= 0.08) diz('erro', m.slide, 'emenda', txt, m.conf.ignorar || []);
  else if (r.fracao >= 0.02) diz('aviso', m.slide, 'emenda', txt, m.conf.ignorar || []);
}
await navegador.close();

// ---------------------------------------------------------------- o relatório
achados.sort((a, b) => a.slide - b.slide);
const erros = achados.filter((a) => a.nivel === 'erro'), avisos = achados.filter((a) => a.nivel === 'aviso');
const L = [`# Conferência da arte: ${nome}`, '', `${medidas.length} slide${medidas.length === 1 ? '' : 's'} conferido${medidas.length === 1 ? '' : 's'}${so ? ` (--so ${soTxt})` : ''}. ${erros.length} erro(s), ${avisos.length} aviso(s).`, ''];
if (erros.length) { L.push('## Erros (reprovam: conserte antes de mostrar)', ''); erros.forEach((a) => L.push(`- Card ${a.slide} · \`${a.id}\`: ${a.texto}`)); L.push(''); }
if (avisos.length) { L.push('## Avisos (para olhar)', ''); avisos.forEach((a) => L.push(`- Card ${a.slide} · \`${a.id}\`: ${a.texto}`)); L.push(''); }
if (!achados.length) L.push('Nada a corrigir.', '');
L.push('## Medidas', '', '| Card | Tipo | Margem cobrada | Texto mais perto da borda | Título (largura das linhas) | Menor letra para ler | Elementos (nítidos / todos) | Texto mais coberto | Pior contraste |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
for (const m of medidas) {
  const vis = m.textos.filter((t) => t.visivel);
  const perto = vis.map((t) => Object.entries(t.margens).map(([lado, d]) => ({ t, lado, d }))).flat().sort((a, b) => a.d - b.d)[0];
  const ler = vis.filter((t) => !t.decorativo && ['palavra', 'titulo', 'apoio', 'texto'].includes(t.papel)).sort((a, b) => a.tam - b.tam)[0];
  const es = m.elementos.filter((e) => e.visivel && !e.fundo && !e.caixaDeTexto && !e.soEscala);
  const coberto = vis.filter((t) => t.cobertura).sort((a, b) => b.cobertura - a.cobertura)[0];
  const contr = vis.filter((t) => t.contraste && !t.decorativo && t.tam >= 20).sort((a, b) => a.contraste.c - b.contraste.c)[0];
  L.push(`| ${m.slide} | ${m.tipo}${m.tema && !m.editorial ? ` ${m.tema}` : ''} | ${Math.round(m.margem.x)} x ${Math.round(m.margem.y)} px (${{ estilo: 'do estilo', conferencia: 'do conteúdo', padrao: 'padrão' }[m.margem.origem]}) | ${perto ? `${Math.round(perto.d)} px, ${perto.lado}: ${curto(perto.t.texto, 22)}` : ''} | ${m.titulo ? m.titulo.larguras.map((v) => Math.round(v)).join(' e ') : ''} | ${ler ? `${Math.round(ler.tam)} px` : ''} | ${es.filter((e) => e.blur < 4).length} / ${es.length} | ${coberto ? `${pc(coberto.cobertura)}: ${curto(coberto.texto, 22)}` : 'nenhum'} | ${contr ? `${contr.contraste.c.toFixed(1)}: ${curto(contr.texto, 22)}` : ''} |`);
}
if (travessias.length) {
  L.push('', '## O que atravessa a divisa (quanto de cada elemento aparece em cada card)', '');
  travessias.forEach((v) => L.push(`- ${v.arq} (${v.id})${v.desfoque ? `, desfoque ${v.desfoque}` : ''}: ${Object.entries(v.cards).map(([c, p]) => `card ${c}, ${p}%`).join('; ')}`));
}
L.push('', 'Os mapas (margens, construção, profundidade, desfoque e luz) saem com `node ferramentas/exportar.mjs ' + nome + ' --mapas`.', '');
mkdirSync(saida, { recursive: true });
writeFileSync(join(saida, 'conferencia.md'), L.join('\n'));
writeFileSync(join(saida, 'conferencia.json'), JSON.stringify({ nome, slides: cards, erros, avisos, travessias, medidas }, null, 1));
if (emJson) console.log(JSON.stringify({ nome, slides: cards, erros, avisos }, null, 1));
else {
  console.log(`conferência de ${nome}: ${erros.length} erro(s), ${avisos.length} aviso(s)`);
  erros.forEach((a) => console.log(`  ✖ card ${a.slide} [${a.id}]: ${a.texto}`));
  avisos.forEach((a) => console.log(`  ! card ${a.slide} [${a.id}]: ${a.texto}`));
  console.log(`  relatório: ${join(saida, 'conferencia.md')}`);
}
process.exit(erros.length ? 1 : 0);
