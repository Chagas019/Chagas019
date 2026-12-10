// editor-carrossel.mjs: o EDITOR DO CARROSSEL. Abre o carrossel numa página em que você arrasta os textos e os
// elementos, aumenta, gira, inverte, alinha, usa a grade e o ímã, escreve uma nota em cada bloco e rabisca por cima.
// No fim, o botão "Terminei" copia uma mensagem pronta: você cola na conversa e o Claude aplica com este mesmo script.
// (The CAROUSEL EDITOR: the same script works in the English kit, with the English names in parentheses.)
//
// NÃO PRECISA INSTALAR NADA NOVO: usa o mesmo puppeteer do ferramentas/exportar.mjs.
//
// COMO USAR (no terminal, na pasta do projeto). <conteudo> é o nome do arquivo em design/modelo/conteudos/, sem ".js".
//   node ferramentas/editor-carrossel.mjs gerar <conteudo> [--abrir] [--escala 0.6]        (make <content> [--open])
//       Fotografa o carrossel card por card: o fundo de cada card e cada bloco sozinho (os textos, a palavra grande, o
//       assunto, os elementos, as anotações e o que atravessa de um card para o outro). Sai UM arquivo só, que abre em
//       qualquer navegador, no computador ou no celular: posts/<conteudo>/editor/editor.html. Com --abrir, já abre.
//   node ferramentas/editor-carrossel.mjs aplicar <conteudo> <arquivo> [--simular]         (apply <content> <file> [--dry-run])
//       <arquivo> é a mensagem que o editor copiou (cole num .txt) ou o .json que ele baixou. Mostra o que mudou, bloco
//       por bloco, com a nota; grava os ajustes no fim do conteúdo (um trecho entre marcas, que se apaga para desfazer);
//       guarda a arte de antes em posts/<conteudo>/editor/antes/; e desenha os rabiscos por cima da arte em
//       posts/<conteudo>/editor/rabiscos.png. Com --simular, só mostra e desenha. Depois: exporte de novo.
//   node ferramentas/editor-carrossel.mjs comparar <conteudo>                               (compare <content>)
//       A arte de antes (em cima) e a de agora (embaixo), card por card: posts/<conteudo>/editor/antes-e-depois.png.
//
// A conta de cada bloco (igual no editor, aqui e no modelo/blocos-editor.js): o ponto p vai para
// centro + (dx, dy) + R(rot) · (escala · espelho, escala) · (p - centro), com o espelho na horizontal antes do giro.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = resolve(AQUI, '..');
const CARD = 1080, ALTURA = 1350;
const sair = (msg) => { console.error(msg); process.exit(1); };

// ---------------------------------------------------------------- onde está cada coisa (kit em português ou inglês)
const pastaPt = [join(RAIZ, 'design', 'modelo'), join(RAIZ, 'modelo')].find((p) => existsSync(join(p, 'modelo.html')));
const pastaEn = [join(RAIZ, 'design', 'template'), join(RAIZ, 'template')].find((p) => existsSync(join(p, 'template.html')));
const EN = !pastaPt && !!pastaEn;
const t = (pt, en) => (EN ? en : pt);
const pastaModelo = pastaPt || pastaEn;
if (!pastaModelo) sair('Não achei o modelo em design/modelo/modelo.html. (I could not find the template in design/template/template.html.)');
const paginaModelo = join(pastaModelo, EN ? 'template.html' : 'modelo.html');
const pastaConteudos = join(pastaModelo, EN ? 'contents' : 'conteudos');
const arqBlocos = join(pastaModelo, EN ? 'editor-blocks.js' : 'blocos-editor.js');
const nucleo = join(AQUI, 'editor', 'editor.html');
const PASTA_ARTE = EN ? 'art' : 'arte';
const CHAVE_AJUSTES = EN ? 'adjustments' : 'ajustes';
// Codex no lugar do Claude: o projeto tem AGENTS.md e não tem CLAUDE.md. Só muda o nome que aparece na página.
const ASSISTENTE = existsSync(join(RAIZ, 'AGENTS.md')) && !existsSync(join(RAIZ, 'CLAUDE.md')) ? 'Codex' : 'Claude';

// ---------------------------------------------------------------- os argumentos
const args = process.argv.slice(2);
const opcao = (...k) => { for (const c of k) { const i = args.indexOf(c); if (i >= 0) { const v = args[i + 1]; args.splice(i, 2); return v ?? ''; } } return null; };
const tem = (...k) => { let achou = false; for (const c of k) { const i = args.indexOf(c); if (i >= 0) { args.splice(i, 1); achou = true; } } return achou; };
const escalaPedida = opcao('--escala', '--scale');
const abrirDepois = tem('--abrir', '--open');
const simular = tem('--simular', '--dry-run');
const ACOES = { gerar: 'gerar', make: 'gerar', aplicar: 'aplicar', apply: 'aplicar', comparar: 'comparar', compare: 'comparar' };
const [acaoDita, nomeDito, arquivoAjustes] = args.filter((a) => !a.startsWith('--'));
const acao = ACOES[acaoDita];
const nome = String(nomeDito || '').replace(/\.js$/, '');
const USO = t(
  'Uso:\n  node ferramentas/editor-carrossel.mjs gerar <conteudo> [--abrir]\n  node ferramentas/editor-carrossel.mjs aplicar <conteudo> <mensagem.txt ou ajustes.json> [--simular]\n  node ferramentas/editor-carrossel.mjs comparar <conteudo>',
  'Usage:\n  node tools/carousel-editor.mjs make <content> [--open]\n  node tools/carousel-editor.mjs apply <content> <message.txt or adjustments.json> [--dry-run]\n  node tools/carousel-editor.mjs compare <content>',
);
if (!acao || !nome || !/^[a-zA-Z0-9_-]+$/.test(nome)) sair(USO);
const conteudo = join(pastaConteudos, `${nome}.js`);
if (!existsSync(conteudo)) sair(t(`Não achei o conteúdo ${conteudo}.`, `I could not find the content ${conteudo}.`));
const pastaPost = join(RAIZ, 'posts', nome);
const saida = join(pastaPost, 'editor');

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
    try { return await puppeteer.launch({ headless: true, args: ARGS }); } catch (e) {
      if (!chromeDoComputador) throw e;
      return await puppeteer.launch({ headless: true, args: ARGS, executablePath: chromeDoComputador });
    }
  } catch (e) {
    if (e.code !== 'ERR_MODULE_NOT_FOUND' && !String(e.message).includes('Cannot find')) throw e;
  }
  try {
    const { default: puppeteer } = await import('puppeteer-core');
    if (!chromeDoComputador) sair(t('Não achei o Chrome. Rode "npm install puppeteer" na pasta do projeto.', 'I could not find Chrome. Run "npm install puppeteer" in the project folder.'));
    return await puppeteer.launch({ headless: true, args: ARGS, executablePath: chromeDoComputador });
  } catch (e) {
    if (e.code === 'ERR_MODULE_NOT_FOUND') sair(t('Falta o puppeteer. Na pasta do projeto, rode uma vez: npm install puppeteer', 'The puppeteer is missing. In the project folder, run once: npm install puppeteer'));
    throw e;
  }
}

// Abre um arquivo no programa padrão do computador (o navegador, para o .html; o visualizador, para o .png).
function abrirNoComputador(arq) {
  const [cmd, a] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', arq]] : process.platform === 'darwin' ? ['open', [arq]] : ['xdg-open', [arq]];
  try { spawn(cmd, a, { detached: true, stdio: 'ignore' }).unref(); } catch { /* sem visualizador: o caminho já foi impresso */ }
}

// O conteúdo sem o trecho dos ajustes: é ele que diz se o carrossel mudou depois que o editor foi gerado.
const INI = t('// >>> ajustes do Editor do carrossel (ferramentas/editor-carrossel.mjs aplicar). Para desfazer, apague este trecho.', '// >>> Carousel editor adjustments (tools/carousel-editor.mjs apply). To undo, delete this block.');
const FIM = t('// <<< ajustes do Editor do carrossel', '// <<< Carousel editor adjustments');
const reTrecho = /\n?\/\/ >>> (ajustes do Editor do carrossel|Carousel editor adjustments)[\s\S]*?\/\/ <<< (ajustes do Editor do carrossel|Carousel editor adjustments)\n?/;
const semAjustes = (txt) => txt.replace(reTrecho, '\n').replace(/\s*$/, '\n');
const impressao = (txt) => createHash('sha1').update(semAjustes(txt)).digest('hex').slice(0, 12);

if (acao === 'gerar') await gerar();
else if (acao === 'aplicar') await aplicar();
else await comparar();

// ================================================================ gerar
async function gerar() {
  const escala = Math.min(1, Math.max(0.3, Number(escalaPedida) || 0.6));
  if (!existsSync(nucleo)) sair(t(`Falta a página do editor: ${nucleo}. Copie a pasta ferramentas/editor/ do kit.`, `The editor page is missing: ${nucleo}. Copy the tools/editor/ folder from the kit.`));
  const t0 = Date.now();
  mkdirSync(saida, { recursive: true }); // a pasta guarda também a arte de antes e a mensagem: só o editor.html é trocado
  const navegador = await abrirNavegador();
  const pagina = await navegador.newPage();
  pagina.on('pageerror', (e) => console.log(`  ${t('erro na página', 'page error')}: ${e.message}`));
  let avisouBlocos = false;
  const abrir = async (n, dsf = 1) => {
    await pagina.setViewport({ width: CARD, height: ALTURA, deviceScaleFactor: dsf });
    await pagina.goto(`${pathToFileURL(paginaModelo).href}?c=${encodeURIComponent(nome)}&s=${n}`, { waitUntil: 'networkidle0', timeout: 60000 });
    await pagina.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = r; i.onerror = r; }))));
    });
    await pagina.waitForFunction(() => window.PRONTO === true, { timeout: 10000 }).catch(() => console.log(t(`  (card ${n}: o alinhamento não confirmou)`, `  (card ${n}: the alignment did not confirm)`)));
    if (!(await pagina.evaluate(() => !!window.BLOCOS_EDITOR))) {
      // Modelo de antes do editor: o modelo.html não carrega o blocos-editor.js. Funciona, mas os ajustes não entram na
      // arte exportada até o modelo ser atualizado.
      if (!existsSync(arqBlocos)) { await navegador.close(); sair(t(`Falta ${arqBlocos}. Copie do kit (modelo/blocos-editor.js).`, `${arqBlocos} is missing. Copy it from the kit (template/editor-blocks.js).`)); }
      if (!avisouBlocos) { avisouBlocos = true; console.log(t('  AVISO: o modelo.html não carrega o blocos-editor.js: os ajustes não vão entrar na arte. Atualize o modelo com o kit (ATUALIZAR-O-KIT.md).', '  WARNING: template.html does not load editor-blocks.js: the adjustments will not reach the art. Update the template from the kit (UPDATE-THE-KIT.md).')); }
      await pagina.addScriptTag({ path: arqBlocos });
      await pagina.evaluate(() => window.BLOCOS_EDITOR.aplicar());
    }
    await new Promise((r) => setTimeout(r, 200));
  };

  await abrir(1);
  const total = await pagina.evaluate(() => window.SLIDES || 0);
  if (!total) { await navegador.close(); sair(t('O conteúdo não tem slides (ou tem um erro: abra o modelo.html no navegador para ver).', 'The content has no slides (or it has an error: open template.html in the browser to see).')); }
  const info = await pagina.evaluate(() => {
    const css = getComputedStyle(document.documentElement);
    const px = (v) => parseFloat(css.getPropertyValue(v)) || 0;
    const C = window.CARROSSEL || {};
    return { titulo: String((C.editor || {}).titulo || C.titulo || ''), margem: { x: px('--ed-margem-x'), y: px('--ed-margem-y') }, janela: px('--janela-margem'), editor: C.editor || null, classico: !document.querySelector('#raiz .slide.ed') };
  });
  console.log(`${t('editor', 'editor')} ${nome}: ${total} cards -> ${saida}`);

  const blocos = [];
  const feitos = new Set();
  const cards = [];
  for (let n = 1; n <= total; n++) {
    if (n > 1) await abrir(n);
    const lista = await pagina.evaluate((n, CARD) => {
      const dx = (n - 1) * CARD;
      return window.BLOCOS_EDITOR.listar().map((b, k) => {
        [b.el, ...(b.extra || [])].forEach((el) => el.setAttribute('data-editor-id', b.id));
        const it = b.item;
        const item = it ? { x: it.x || 0, y: it.y || 0, w: b.el.offsetWidth, h: b.el.offsetHeight, rot: it.rot || 0, espelho: !!(it.espelho ?? it.espelhar), fonte: it.id ? { id: it.id } : it.arq ? { arq: it.arq } : { indice: Number(b.id.split(':')[1].split('-')[0]) } } : null;
        // O que a pessoa reconhece: as palavras do texto, ou o nome do elemento (o `nome` ou o `id` do item no conteúdo,
        // senão "aviso", "forma" ou o nome do arquivo).
        const texto = b.tipo === 'texto' ? (b.el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80) : '';
        const base = String(it ? it.arq || '' : '').split('/').pop().replace(/\.\w+$/, '').replace(/[-_]+/g, ' ');
        const rotulo = it ? String(it.nome || it.id || (it.vidro ? (document.documentElement.lang === 'en' ? 'notice' : 'aviso') : it.svg ? (document.documentElement.lang === 'en' ? 'shape' : 'forma') : base) || '') : '';
        return { id: b.id, nome: b.nome, tipo: b.tipo, grupo: b.grupo, camada: b.camada, ordem: k, item, dx, texto, rotulo, vidro: !!(it && it.vidro) };
      });
    }, n, CARD);
    // O fundo do card: tudo menos os blocos e a textura final (grão, meio-tom), já reduzido e em JPEG.
    await abrir(n, escala);
    await pagina.evaluate(() => window.BLOCOS_EDITOR.listar().forEach((b) => [b.el, ...(b.extra || [])].forEach((el) => el.setAttribute('data-editor-id', b.id))));
    await pagina.addStyleTag({ content: '[data-editor-id],[data-editor-id] *{visibility:hidden!important} .grao,.meio-tom,.ed-grao,.ed-meio-tom{display:none!important}' });
    const arqBase = `base-${String(n).padStart(2, '0')}.jpg`;
    const jpg = await pagina.screenshot({ type: 'jpeg', quality: 82, encoding: 'base64', clip: { x: 0, y: 0, width: CARD, height: ALTURA } });
    cards.push({ n, base: `data:image/jpeg;base64,${jpg}`, arq: arqBase });

    // Cada bloco sozinho, em fundo transparente. O resto do slide fica com opacidade zero (sem mudar o lugar de nada;
    // esconder com visibility apagaria a letra com degradê, que usa background-clip: text), e a página cresce só o
    // necessário para caber o que passa da borda do card.
    await abrir(n);
    const ext = await pagina.evaluate((n, CARD, total) => {
      const sr = document.querySelector('#raiz .slide').getBoundingClientRect();
      let x0 = 0, y0 = 0, x1 = CARD, y1 = 1350;
      window.BLOCOS_EDITOR.listar().forEach((b) => [b.el, ...(b.extra || [])].forEach((el) => {
        el.setAttribute('data-editor-id', b.id);
        if (b.item && Math.min(Math.max(Math.floor(((b.item.x || 0) + el.offsetWidth / 2) / CARD) + 1, 1), total) !== n) return;
        const q = el.getBoundingClientRect();
        x0 = Math.min(x0, q.left - sr.left); y0 = Math.min(y0, q.top - sr.top); x1 = Math.max(x1, q.right - sr.left); y1 = Math.max(y1, q.bottom - sr.top);
      }));
      return { x0, y0, x1, y1 };
    }, n, CARD, total);
    const FOLGA = 360;
    const OX = Math.ceil(Math.min(6000, -ext.x0) + FOLGA), OY = Math.ceil(Math.min(4000, -ext.y0) + FOLGA);
    const VW = Math.ceil(OX + Math.min(CARD + 6000, ext.x1) + FOLGA), VH = Math.ceil(OY + Math.min(ALTURA + 4000, ext.y1) + FOLGA);
    await pagina.setViewport({ width: VW, height: VH, deviceScaleFactor: 1 });
    await pagina.addStyleTag({ content: `html,body{width:auto!important;height:auto!important;overflow:visible!important;background:transparent!important} #raiz .slide{overflow:visible!important;left:${OX}px;top:${OY}px;background:transparent!important} .janela{overflow:visible!important} [data-ed-manter]{background:transparent!important;box-shadow:none!important;border-color:transparent!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important} #raiz .slide *:not([data-ed-manter]):not([data-ed-foto]):not([data-ed-foto] *){opacity:0!important} .grao,.meio-tom,.ed-grao,.ed-meio-tom,.c-luz,.vinheta,.cantos{display:none!important}` });
    for (const b of lista) {
      if (feitos.has(b.id)) continue;
      if (b.item) {
        const casa = Math.min(Math.max(Math.floor((b.item.x + b.item.w / 2) / CARD) + 1, 1), total);
        if (casa !== n) continue; // o item da tela larga é fotografado uma vez só, no card onde está o centro dele
      }
      feitos.add(b.id);
      const r = await pagina.evaluate((id) => {
        document.querySelectorAll('[data-ed-foto],[data-ed-manter]').forEach((el) => { el.removeAttribute('data-ed-foto'); el.removeAttribute('data-ed-manter'); });
        const slide = document.querySelector('#raiz .slide');
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        document.querySelectorAll(`[data-editor-id="${CSS.escape(id)}"]`).forEach((el) => {
          el.setAttribute('data-ed-foto', '');
          for (let p = el.parentElement; p && p !== slide.parentElement; p = p.parentElement) p.setAttribute('data-ed-manter', '');
          const q = el.getBoundingClientRect(); x0 = Math.min(x0, q.left); y0 = Math.min(y0, q.top); x1 = Math.max(x1, q.right); y1 = Math.max(y1, q.bottom);
        });
        return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
      }, b.id);
      await new Promise((ok) => setTimeout(ok, 30));
      const pad = b.item ? 320 : 160;
      const x0 = Math.max(0, Math.floor(r.x - pad)), y0 = Math.max(0, Math.floor(r.y - pad));
      const x1 = Math.min(VW, Math.ceil(r.x + r.w + pad)), y1 = Math.min(VH, Math.ceil(r.y + r.h + pad));
      if (x1 - x0 < 2 || y1 - y0 < 2) continue;
      const png = await pagina.screenshot({ type: 'png', omitBackground: true, encoding: 'base64', clip: { x: x0, y: y0, width: x1 - x0, height: y1 - y0 } });
      // Num canvas fora da tela, na própria página (outra aba deixaria a captura parada): a caixa da imagem (tudo que tem tinta) e a caixa do bloco (o que se vê: alfa acima de 40% do máximo),
      // e a imagem recortada, reduzida e em WebP.
      const m = await pagina.evaluate(async (png, escala) => {
        const im = new Image();
        im.src = `data:image/png;base64,${png}`;
        await im.decode();
        const c = Object.assign(document.createElement('canvas'), { width: im.naturalWidth, height: im.naturalHeight });
        const g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(im, 0, 0);
        const { data, width, height } = g.getImageData(0, 0, c.width, c.height);
        let max = 0;
        for (let i = 3; i < data.length; i += 4) if (data[i] > max) max = data[i];
        if (max < 3) return null;
        const caixaDe = (lim) => {
          let ax = 1e9, ay = 1e9, bx = -1, by = -1;
          for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
            if (data[(y * width + x) * 4 + 3] > lim) { if (x < ax) ax = x; if (x > bx) bx = x; if (y < ay) ay = y; if (y > by) by = y; }
          }
          return { x: ax, y: ay, w: bx - ax + 1, h: by - ay + 1 };
        };
        const tinta = caixaDe(2), visto = caixaDe(Math.max(3, max * 0.4));
        const W = Math.max(1, Math.round(tinta.w * escala)), H = Math.max(1, Math.round(tinta.h * escala));
        const s = Object.assign(document.createElement('canvas'), { width: W, height: H });
        const gs = s.getContext('2d');
        gs.imageSmoothingQuality = 'high';
        gs.drawImage(c, tinta.x, tinta.y, tinta.w, tinta.h, 0, 0, W, H);
        return { tinta, visto, src: s.toDataURL('image/webp', 0.86) };
      }, png, escala);
      if (!m) { console.log(`  ${b.id}: ${t('nada visível, ficou de fora', 'nothing visible, left out')}`); continue; }
      const dxLarga = (n - 1) * CARD - OX, dyLarga = -OY; // da página para a tela larga
      const caixa = { x: x0 + m.visto.x + dxLarga, y: y0 + m.visto.y + dyLarga, w: m.visto.w, h: m.visto.h };
      const bloco = {
        id: b.id, nome: b.nome, tipo: b.tipo, grupo: b.grupo, camada: b.camada, ordem: b.ordem,
        card: Math.min(Math.max(Math.floor((caixa.x + caixa.w / 2) / CARD) + 1, 1), total),
        caixa, img: { src: m.src, x: x0 + m.tinta.x + dxLarga, y: y0 + m.tinta.y + dyLarga, w: m.tinta.w, h: m.tinta.h },
      };
      if (b.item) bloco.item = b.item;
      if (b.texto) bloco.texto = b.texto;
      if (b.rotulo) bloco.rotulo = b.rotulo;
      if (b.vidro) bloco.vidro = true;
      blocos.push(bloco);
      console.log(`  ${b.id.padEnd(24)} ${String(caixa.w).padStart(4)} x ${String(caixa.h).padEnd(4)} ${t('em', 'at')} ${caixa.x}, ${caixa.y}`);
    }
  }
  await navegador.close();

  // De baixo para cima: pela camada do modelo, depois pelo card e pela ordem dentro dele.
  blocos.sort((a, b) => a.camada - b.camada || a.card - b.card || a.ordem - b.ordem);
  blocos.forEach((b) => { delete b.camada; delete b.ordem; });
  const margemEstilo = info.margem.x || info.margem.y ? info.margem : (info.classico ? { x: Math.round(info.janela + 60), y: Math.round(info.janela + 90) } : { x: 100, y: 120 });
  const EDITOR = {
    formato: 1,
    nome,
    // O nome amigável: editor.titulo ou titulo do conteúdo, senão as palavras da capa (frase de cima e palavra grande).
    titulo: (info.titulo || ['1:acima', '1:palavra-1', '1:palavra-2', '1:titulo'].map((id) => (blocos.find((b) => b.id === id) || {}).texto).filter(Boolean).join(' ') || nome).replace(/\s+/g, ' ').trim().slice(0, 90),
    ...(EN ? { idioma: 'en' } : {}),
    ...(ASSISTENTE !== 'Claude' ? { assistente: ASSISTENTE } : {}),
    tela: { largura: total * CARD, altura: ALTURA },
    escala,
    grade: { card: CARD, altura: ALTURA, moldura: info.classico ? info.janela : 0, margem: { ...margemEstilo, ...((info.editor || {}).margem || {}) } },
    cards: cards.map((c) => ({ n: c.n, base: c.base })),
    blocos,
  };
  EDITOR.versao = createHash('sha1').update(JSON.stringify(EDITOR)).digest('hex').slice(0, 10);
  EDITOR.geradoEm = new Date().toISOString();

  // Um arquivo só: a página do editor com os dados dentro. Abre por file:// no computador e no celular.
  let html = readFileSync(nucleo, 'utf8');
  if (ASSISTENTE !== 'Claude') html = html.replace(/\bClaude\b/g, ASSISTENTE);
  const dados = `<script>window.EDITOR = ${JSON.stringify(EDITOR).replace(/<\/script/gi, '<\\/script')};</script>`;
  html = /<script src="dados\.js"><\/script>/.test(html) ? html.replace(/<script src="dados\.js"><\/script>/, () => dados) : html.replace(/<script\b/i, () => `${dados}\n<script`);
  if (!/^\s*<!doctype/i.test(html)) html = `<!doctype html>\n<html lang="${EN ? 'en' : 'pt-BR'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>\n${html}\n</body></html>\n`;
  const arq = join(saida, 'editor.html');
  writeFileSync(arq, html);
  writeFileSync(join(saida, 'gerado.json'), JSON.stringify({ versao: EDITOR.versao, conteudo: impressao(readFileSync(conteudo, 'utf8')), geradoEm: EDITOR.geradoEm, blocos: blocos.length }, null, 2));
  console.log(t(`\n${blocos.length} blocos em ${total} cards, ${(html.length / 1048576).toFixed(2)} MB, em ${((Date.now() - t0) / 1000).toFixed(0)} s.`, `\n${blocos.length} blocks on ${total} cards, ${(html.length / 1048576).toFixed(2)} MB, in ${((Date.now() - t0) / 1000).toFixed(0)} s.`));
  console.log(`${t('Abra', 'Open')}: ${arq}`);
  if (abrirDepois) abrirNoComputador(arq);
}

// ================================================================ aplicar
// A mensagem do "Terminei" traz o JSON no meio do texto: acha o objeto do editor (o que tem "blocos").
function lerAjustes(txt) {
  try { const o = JSON.parse(txt); return o.data && o.data.blocos ? o.data : o; } catch { /* não é JSON puro */ }
  for (let i = txt.indexOf('{'); i >= 0; i = txt.indexOf('{', i + 1)) {
    let nivel = 0, aspas = false, escape = false;
    for (let j = i; j < txt.length; j++) {
      const c = txt[j];
      if (aspas) { if (escape) escape = false; else if (c === '\\') escape = true; else if (c === '"') aspas = false; continue; }
      if (c === '"') aspas = true;
      else if (c === '{') nivel++;
      else if (c === '}' && --nivel === 0) {
        try { const o = JSON.parse(txt.slice(i, j + 1)); if (o && (Array.isArray(o.blocos) || (o.data && o.data.blocos))) return o.data && o.data.blocos ? o.data : o; } catch { /* segue procurando */ }
        break;
      }
    }
  }
  return null;
}

async function aplicar() {
  if (!arquivoAjustes || !existsSync(arquivoAjustes)) sair(t('Passe o arquivo com a mensagem do editor (o texto que o "Terminei" copiou, salvo num .txt) ou o .json que ele baixou.', 'Pass the file with the editor message (the text that "Done" copied, saved as a .txt) or the .json it downloaded.'));
  const aj = lerAjustes(readFileSync(arquivoAjustes, 'utf8'));
  if (!aj) sair(t('Não achei os ajustes nesse arquivo. Cole a mensagem inteira que o editor copiou.', 'I could not find the adjustments in that file. Paste the whole message the editor copied.'));
  if (aj.carrossel && aj.carrossel !== nome) console.warn(t(`! Estes ajustes são do carrossel "${aj.carrossel}", não de "${nome}".`, `! These adjustments are for the carousel "${aj.carrossel}", not "${nome}".`));
  const texto0 = readFileSync(conteudo, 'utf8');
  const gerado = existsSync(join(saida, 'gerado.json')) ? JSON.parse(readFileSync(join(saida, 'gerado.json'), 'utf8')) : null;
  if (gerado && aj.dados && gerado.versao !== aj.dados) console.warn(t('! Estes ajustes vieram de um editor gerado antes do último. Confira o resultado com atenção.', '! These adjustments came from an editor made before the last one. Check the result carefully.'));
  if (gerado && gerado.conteudo !== impressao(texto0)) console.warn(t('! O conteúdo mudou depois que o editor foi gerado: um bloco pode ter mudado de lugar ou de número. Confira o resultado.', '! The content changed after the editor was made: a block may have moved or changed number. Check the result.'));
  const r1 = (v) => Math.round(v * 10) / 10;
  const sinal = (v) => `${v >= 0 ? '+' : ''}${Math.round(v)}`;

  // 1. O relatório
  console.log(t(`Ajustes de ${aj.carrossel || nome}, enviados em ${aj.enviadoEm || '(sem data)'}\n`, `Adjustments for ${aj.carrossel || nome}, sent at ${aj.enviadoEm || '(no date)'}\n`));
  for (const b of aj.blocos || []) {
    const partes = [];
    if (Math.round(b.dx || 0) || Math.round(b.dy || 0)) partes.push(t(`andou ${sinal(b.dx || 0)}, ${sinal(b.dy || 0)} px`, `moved ${sinal(b.dx || 0)}, ${sinal(b.dy || 0)} px`));
    if (Math.abs((b.escala || 1) - 1) > 0.004) partes.push(t(`tamanho ${Math.round((b.escala || 1) * 100)}%`, `size ${Math.round((b.escala || 1) * 100)}%`));
    if (Math.abs(b.rot || 0) > 0.05) partes.push(t(`girou ${r1(b.rot)}°`, `turned ${r1(b.rot)}°`));
    if (b.espelho) partes.push(t('invertido', 'flipped'));
    if (!partes.length && !b.nota && !b.pedido) continue;
    console.log(`- ${b.nome || b.id} (${b.id}): ${partes.length ? partes.join('; ') : t('não mudou de lugar', 'did not move')}`);
    if (b.nota) console.log(`    ${t('nota', 'note')}: "${b.nota}"`);
  }
  // Os pedidos (o que o editor não faz sozinho, porque os textos são imagem): trocar o texto, trocar a imagem, remover.
  // Este script não faz: o Claude faz, depois de aplicar as posições (a skill de design diz como).
  const pedidos = (aj.blocos || []).filter((b) => b.pedido && b.pedido.tipo);
  if (pedidos.length) {
    console.log(t('\n========== PEDIDOS PARA O CLAUDE FAZER (o aplicar não faz sozinho) ==========', '\n========== REQUESTS FOR CLAUDE TO DO (apply does not do them) =========='));
    const QUE = EN ? { texto: 'CHANGE THE TEXT to', imagem: 'CHANGE THE IMAGE:', remover: 'REMOVE the block' } : { texto: 'TROCAR O TEXTO por', imagem: 'TROCAR A IMAGEM:', remover: 'REMOVER o bloco' };
    for (const b of pedidos) console.log(`>> ${b.nome || b.id} (${b.id}): ${QUE[b.pedido.tipo] || b.pedido.tipo}${b.pedido.valor ? ` "${b.pedido.valor}"` : ''}`);
    console.log('==============================================================================');
  }
  if (aj.rabiscos?.length) console.log(t(`\nRabiscos: ${aj.rabiscos.length} traço(s).`, `\nScribbles: ${aj.rabiscos.length} stroke(s).`) + (aj.notaRabisco ? ` ${t('Nota', 'Note')}: "${aj.notaRabisco}"` : ''));
  if (aj.recado) console.log(t(`\nRecado geral: "${aj.recado}"`, `\nGeneral note: "${aj.recado}"`));

  // 2. Os ajustes no conteúdo. Um ajuste novo em cima de um velho vira um só (o novo foi medido em cima do velho).
  const rad = (g) => (g * Math.PI) / 180;
  const leva = (b, p) => {
    const s = b.escala || 1, f = b.espelho ? -1 : 1, a = rad(b.rot || 0);
    const vx = (p.x - b.centro.x) * s * f, vy = (p.y - b.centro.y) * s;
    return { x: b.centro.x + (b.dx || 0) + vx * Math.cos(a) - vy * Math.sin(a), y: b.centro.y + (b.dy || 0) + vx * Math.sin(a) + vy * Math.cos(a) };
  };
  const mudou = (b) => Math.abs(b.dx || 0) > 0.4 || Math.abs(b.dy || 0) > 0.4 || Math.abs((b.escala || 1) - 1) > 0.002 || Math.abs(b.rot || 0) > 0.05 || !!b.espelho;
  const antigos = lerAjustesDoConteudo(texto0);
  const ajustes = { ...antigos };
  let n = 0;
  for (const b of aj.blocos || []) {
    if (!mudou(b) || !b.centro) continue;
    const novo = { dx: b.dx || 0, dy: b.dy || 0, escala: b.escala || 1, rot: b.rot || 0, espelho: !!b.espelho, cx: b.centro.x, cy: b.centro.y };
    const v = ajustes[b.id];
    let fim = novo;
    if (v) {
      const A1 = { centro: { x: v.cx, y: v.cy }, dx: v.dx || 0, dy: v.dy || 0, escala: v.escala ?? v.scale ?? 1, rot: v.rot || 0, espelho: !!(v.espelho ?? v.mirror) };
      const A2 = { centro: { x: novo.cx, y: novo.cy }, dx: novo.dx, dy: novo.dy, escala: novo.escala, rot: novo.rot, espelho: novo.espelho };
      const p = leva(A2, { x: A1.centro.x + A1.dx, y: A1.centro.y + A1.dy });
      fim = { dx: p.x - A1.centro.x, dy: p.y - A1.centro.y, escala: A1.escala * A2.escala, rot: A2.rot + (A2.espelho ? -1 : 1) * A1.rot, espelho: A1.espelho !== A2.espelho, cx: A1.centro.x, cy: A1.centro.y };
    }
    const rot = ((r1(fim.rot) % 360) + 540) % 360 - 180;
    ajustes[b.id] = EN
      ? { dx: r1(fim.dx), dy: r1(fim.dy), scale: Math.round(fim.escala * 10000) / 10000, rot: r1(rot), ...(fim.espelho ? { mirror: true } : {}), cx: r1(fim.cx), cy: r1(fim.cy) }
      : { dx: r1(fim.dx), dy: r1(fim.dy), escala: Math.round(fim.escala * 10000) / 10000, rot: r1(rot), ...(fim.espelho ? { espelho: true } : {}), cx: r1(fim.cx), cy: r1(fim.cy) };
    n += 1;
  }

  if (!simular) {
    // A arte de antes, para o antes e depois (só se ainda não foi guardada nesta rodada).
    const arte = join(pastaPost, PASTA_ARTE);
    const antes = join(saida, 'antes');
    if (existsSync(arte)) {
      rmSync(antes, { recursive: true, force: true });
      mkdirSync(antes, { recursive: true });
      readdirSync(arte).filter((f) => /^\d+\.png$/.test(f)).forEach((f) => copyFileSync(join(arte, f), join(antes, f)));
    }
    let texto = semAjustes(texto0);
    if (Object.keys(ajustes).length) {
      const corpo = Object.entries(ajustes).map(([k, v]) => `  '${k}': ${JSON.stringify(v).replace(/"(\w+)":/g, '$1: ').replace(/,(?=\w+: )/g, ', ')},`).join('\n');
      texto = `${texto.replace(/\s*$/, '')}\n\n${INI}\nwindow.CARROSSEL.${CHAVE_AJUSTES} = {\n${corpo}\n};\n${FIM}\n`;
    }
    writeFileSync(conteudo, texto);
    console.log(t(`\nConteúdo atualizado (${n} bloco(s)): ${conteudo}`, `\nContent updated (${n} block(s)): ${conteudo}`));
    console.log(t(`Agora exporte de novo: node ferramentas/exportar.mjs ${nome}\nE compare: node ferramentas/editor-carrossel.mjs comparar ${nome}`, `Now export again: node tools/export.mjs ${nome}\nAnd compare: node tools/carousel-editor.mjs compare ${nome}`));
  } else console.log(t(`\n(simulação: o conteúdo não mudou; seriam ${n} bloco(s))`, `\n(dry run: the content did not change; it would be ${n} block(s))`));

  // 3. Os rabiscos por cima da arte (ou do fundo dos cards, se a arte ainda não foi exportada)
  if (aj.rabiscos?.length) {
    mkdirSync(saida, { recursive: true });
    const W = aj.tela?.largura || CARD * 1, H = aj.tela?.altura || ALTURA;
    const cards = Math.round(W / CARD);
    const fotos = [];
    for (let k = 1; k <= cards; k++) {
      const f = [join(pastaPost, PASTA_ARTE, `${String(k).padStart(2, '0')}.png`), join(saida, 'antes', `${String(k).padStart(2, '0')}.png`)].find((x) => existsSync(x));
      fotos.push(f ? `<img src="data:image/png;base64,${readFileSync(f).toString('base64')}" style="position:absolute;left:${(k - 1) * CARD}px;top:0;width:${CARD}px;height:${ALTURA}px">` : '');
    }
    const linhas = aj.rabiscos.map((tr) => `<polyline points="${(tr.pontos || []).map((p) => (Array.isArray(p) ? p.join(',') : p)).join(' ')}" fill="none" stroke="${tr.cor || '#ff2a1f'}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    const html = `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#111;position:relative;width:${W}px;height:${H}px">${fotos.join('')}<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" style="position:absolute;left:0;top:0">${linhas}</svg></body>`;
    const arq = join(saida, simular ? 'rabiscos-simulado.png' : 'rabiscos.png');
    await fotografar(html, W, H, arq);
    console.log(t(`\nDesenho dos rabiscos: ${arq}`, `\nScribble drawing: ${arq}`));
  }
}

// Lê o trecho dos ajustes que já está no conteúdo (de uma rodada anterior).
function lerAjustesDoConteudo(txt) {
  const m = txt.match(reTrecho);
  if (!m) return {};
  const corpo = m[0].match(/=\s*(\{[\s\S]*\});/);
  if (!corpo) return {};
  try { return Function(`"use strict"; return (${corpo[1]});`)(); } catch { return {}; }
}

// Uma página HTML em PNG (a tira com os rabiscos, o antes e depois). Com muitos cards, sai um pouco reduzida.
async function fotografar(html, W, H, arq) {
  const navegador = await abrirNavegador();
  const pagina = await navegador.newPage();
  const escala = Math.min(1, 16000 / W);
  await pagina.setViewport({ width: W, height: H, deviceScaleFactor: escala });
  await pagina.setContent(html, { waitUntil: 'load' });
  await pagina.screenshot({ path: arq, type: 'png', clip: { x: 0, y: 0, width: W, height: H } });
  await navegador.close();
}

// ================================================================ comparar
async function comparar() {
  const antes = join(saida, 'antes'), agora = join(pastaPost, PASTA_ARTE);
  const lista = existsSync(antes) ? readdirSync(antes).filter((f) => /^\d+\.png$/.test(f)).sort() : [];
  if (!lista.length) sair(t('Não achei a arte de antes. Ela é guardada quando os ajustes são aplicados (aplicar).', 'I could not find the before art. It is saved when the adjustments are applied (apply).'));
  const L = 360, A = 450, G = 16;
  const W = G + lista.length * (L + G), H = 3 * G + 2 * A + 60;
  const img = (f) => (existsSync(f) ? `<img src="data:image/png;base64,${readFileSync(f).toString('base64')}" style="width:${L}px;height:${A}px;display:block">` : `<div style="width:${L}px;height:${A}px;background:#222"></div>`);
  const linha = (pasta) => `<div style="display:flex;gap:${G}px">${lista.map((f) => img(join(pasta, f))).join('')}</div>`;
  const html = `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#111;color:#ddd;font:22px system-ui,sans-serif;padding:${G}px;width:${W}px;box-sizing:border-box">
    <div style="margin-bottom:6px">${t('Antes', 'Before')}</div>${linha(antes)}<div style="margin:${G}px 0 6px">${t('Depois', 'After')}</div>${linha(agora)}</body>`;
  const arq = join(saida, t('antes-e-depois.png', 'before-and-after.png'));
  await fotografar(html, W, H, arq);
  console.log(arq);
}
