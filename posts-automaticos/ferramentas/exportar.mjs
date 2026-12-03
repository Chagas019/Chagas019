// exportar.mjs: transforma o modelo de arte em camadas (design/modelo/) em PNG 1080 x 1350, pronto para o Instagram.
//
// PRECISA, UMA VEZ SÓ (no terminal, dentro da pasta do projeto):
//   npm install puppeteer
// Isso baixa um Chrome só para este robô (algumas centenas de MB). Se o puppeteer não estiver instalado, o script
// tenta o puppeteer-core com o Google Chrome do computador (para apontar outro navegador: variável CHROME).
//
// COMO USAR (no terminal, dentro da pasta do projeto). <conteudo> é o nome do arquivo em design/modelo/conteudos/
// sem o ".js" (ex.: 2026-10-23-meu-post).
//
//   node ferramentas/exportar.mjs <conteudo>                    a peça final (etapa 5)
//   node ferramentas/exportar.mjs <conteudo> --etapa 1          etapa 1: o mínimo, sem efeito e sem textura
//   node ferramentas/exportar.mjs <conteudo> --etapa 3          etapa 3: com os efeitos, ainda sem textura
//   node ferramentas/exportar.mjs <conteudo> --so 1,6           só alguns slides (no carrossel infinito, a larga.png
//                                                               é refeita com eles e com os outros que já estão na pasta)
//   node ferramentas/exportar.mjs <conteudo> --tema escuro      força um tema em todos (marca, escuro ou claro)
//   node ferramentas/exportar.mjs <conteudo> --zoom 1,300,200,480,360 [--etapa 1|3]
//                                                               recorte ampliado 2x para conferir de perto
//                                                               (slide, x, y, largura, altura, em px do slide)
//   node ferramentas/exportar.mjs <conteudo> --camadas 1        cada camada do slide 1 num PNG transparente
//   node ferramentas/exportar.mjs <conteudo> --mapas [lista]    os mapas de conferência, cada um numa tira com todos
//                                                               os cards: margens, construcao, profundidade, desfoque
//                                                               e luz (ou só os da lista: --mapas margens,luz). Não
//                                                               refaz a peça. O que cada mapa mostra: modelo/mapas.js.
//                                                               A conferência com erro e aviso: ferramentas/conferir.mjs
//   node ferramentas/exportar.mjs <conteudo> --saida <pasta>    salva tudo em outra pasta
//   node ferramentas/exportar.mjs lado-a-lado <img> <img> [...] [--saida arquivo.png] [--altura 900]
//                                                               imagens lado a lado, na mesma altura (a capa ao lado
//                                                               das referências; o rosto real x o gerado)
//
// MEDIR AS REFERÊNCIAS (para a ficha de estilo; tudo na escala do slide, 1080 px de largura):
//   node ferramentas/exportar.mjs cores <img> [--n 6] [--pontos "x,y x,y"]
//                                                               as cores que mais aparecem (hex e %) e a cor exata
//                                                               nos pontos; sai cores-<img>.png ao lado da imagem
//   node ferramentas/exportar.mjs grade <img> [mais...]         a imagem com uma grade a cada 100 px: para medir
//                                                               margens, tamanhos e posições; sai grade-<img>.png
//   node ferramentas/exportar.mjs fontes "<palavra>" --fontes "Fonte A|Fonte B" [--italico] [--peso 400]
//        [--caixa-alta] [--ref <img> --caixa x,y,largura,altura] [--ajustes "'opsz' 30"] [--espaco -0.03em]
//                                                               a palavra em cada fonte do Google Fonts, embaixo do
//                                                               trecho da referência: a que ficar igual é a escolhida
//
// ONDE SAI (sem --saida):
//   posts/<conteudo>/arte/01.png ... NN.png        a peça final (só o que vai para o Instagram)
//   posts/<conteudo>/arte/capa-<tema>.png          capas extras, se o conteúdo pedir (capas: [...])
//   posts/<conteudo>/conferir/previa.png           todos os slides em fila, para ler a sequência
//   posts/<conteudo>/conferir/larga.png            só no carrossel infinito (panorama ou travessia no conteúdo): a tela
//                                                  larga inteira, os cards colados em tamanho real, para conferir a
//                                                  emenda (o que atravessa a divisa tem de casar no pixel)
//   posts/<conteudo>/conferir/etapa-1/ e etapa-3/  as etapas de revisão
//   posts/<conteudo>/conferir/zoom-... .png        os recortes ampliados
//   posts/<conteudo>/conferir/camadas/             as camadas
//   posts/<conteudo>/conferir/mapas/               os mapas de conferência (margens.jpg, construcao.jpg...)
// Com --saida <pasta>: a peça final e a prévia na pasta; etapas, zoom, camadas e mapas em subpastas dela.
//
// A raiz do projeto é a pasta de cima desta (ferramentas/..). O modelo fica em design/modelo/ (ou modelo/, no kit).
import { existsSync, mkdirSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { dirname, join, resolve, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LARGURA = 1080, ALTURA = 1350;
const args = process.argv.slice(2);
const opcao = (k) => { const i = args.indexOf(k); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v ?? ''; };
const sair = (msg) => { console.error(msg); process.exit(1); };

// ---------------------------------------------------------------- o navegador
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

// ---------------------------------------------------------------- lado a lado (conferir o rosto)
if (args[0] === 'lado-a-lado') {
  args.shift();
  const saida = resolve(opcao('--saida') || join(RAIZ, 'design', 'conferir', 'lado-a-lado.png'));
  const altura = Number(opcao('--altura') || 900);
  const imagens = args.map((a) => resolve(a));
  if (imagens.length < 2) sair('Uso: node ferramentas/exportar.mjs lado-a-lado <imagem> <imagem> [mais...] [--saida arquivo.png] [--altura 900]');
  const falta = imagens.filter((i) => !existsSync(i));
  if (falta.length) sair(`Não achei: ${falta.join(', ')}`);
  mkdirSync(dirname(saida), { recursive: true });
  const html = join(dirname(saida), '_lado-a-lado.html');
  writeFileSync(html, `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#111;display:flex;gap:10px;padding:10px;width:max-content">
${imagens.map((i) => `<figure style="margin:0"><img src="${pathToFileURL(i).href}" style="height:${altura}px;display:block"><figcaption style="color:#ccc;font:16px sans-serif;margin-top:6px">${basename(dirname(i))}/${basename(i)}</figcaption></figure>`).join('')}
</body>`);
  const navegador = await abrirNavegador();
  const pagina = await navegador.newPage();
  await pagina.setViewport({ width: 800, height: altura + 60 });
  await pagina.goto(pathToFileURL(html).href, { waitUntil: 'networkidle0' });
  await pagina.screenshot({ path: saida, type: 'png', fullPage: true });
  await navegador.close();
  unlinkSync(html);
  console.log(saida);
  process.exit(0);
}

// ---------------------------------------------------------------- medir as referências (cores, grade, fontes)
// Para a ficha de estilo: medir em vez de chutar. Tudo na escala do slide (1080 px de largura).
const paginaDe = async (largura, altura) => {
  const navegador = await abrirNavegador();
  const pagina = await navegador.newPage();
  await pagina.setViewport({ width: largura, height: altura, deviceScaleFactor: 1 });
  return { navegador, pagina };
};
const html = (corpo) => `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#1b1b1b;color:#ddd;font:15px/1.3 system-ui,sans-serif">${corpo}</body>`;

if (args[0] === 'cores') {
  // As cores que mais aparecem (agrupadas) e a cor exata em pontos que você escolher (média de 7 x 7 px).
  args.shift();
  const n = Number(opcao('--n') || 6);
  const pontosTxt = opcao('--pontos');
  const saidaPedida = opcao('--saida');
  const img = args[0] && resolve(args[0]);
  if (!img || !existsSync(img)) sair('Uso: node ferramentas/exportar.mjs cores <imagem> [--n 6] [--pontos "x,y x,y"] [--saida arquivo.png]\n(x e y na escala do slide: a imagem com 1080 px de largura; use a "grade" para achar os pontos)');
  const pontos = (pontosTxt || '').trim().split(/\s+/).filter(Boolean).map((p) => p.split(',').map(Number));
  const { navegador, pagina } = await paginaDe(1300, 900);
  await pagina.goto(pathToFileURL(img).href);
  const r = await pagina.evaluate(async (n, pontos) => {
    const im = document.querySelector('img');
    await im.decode();
    const W = 1080, H = Math.round((im.naturalHeight / im.naturalWidth) * 1080);
    const c = Object.assign(document.createElement('canvas'), { width: W, height: H });
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(im, 0, 0, W, H);
    const d = g.getImageData(0, 0, W, H).data;
    const hex = (r, gg, b) => `#${[r, gg, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
    // Agrupamento (k-means) em pixels de amostra.
    const am = [];
    for (let i = 0; i < d.length; i += 4 * 7) am.push([d[i], d[i + 1], d[i + 2]]);
    let cent = Array.from({ length: n }, (_, k) => am[Math.floor((k + 0.5) * am.length / n)].slice());
    let grupo = new Int32Array(am.length);
    for (let it = 0; it < 14; it++) {
      const soma = cent.map(() => [0, 0, 0, 0]);
      am.forEach((p, i) => {
        let m = 0, dm = Infinity;
        cent.forEach((q, k) => { const dd = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; if (dd < dm) { dm = dd; m = k; } });
        grupo[i] = m; soma[m][0] += p[0]; soma[m][1] += p[1]; soma[m][2] += p[2]; soma[m][3]++;
      });
      cent = soma.map((s, k) => (s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : cent[k]));
    }
    const contagem = cent.map(() => 0); grupo.forEach((k) => contagem[k]++);
    const grupos = cent.map((q, k) => ({ hex: hex(...q), parte: Math.round((contagem[k] / am.length) * 100), luz: Math.round((0.2126 * q[0] + 0.7152 * q[1] + 0.0722 * q[2]) / 2.55) }))
      .filter((x) => x.parte > 0).sort((a, b) => b.parte - a.parte);
    const nosPontos = pontos.map(([x, y]) => {
      let s = [0, 0, 0], k = 0;
      for (let yy = Math.max(0, y - 3); yy <= Math.min(H - 1, y + 3); yy++) for (let xx = Math.max(0, x - 3); xx <= Math.min(W - 1, x + 3); xx++) {
        const i = (yy * W + xx) * 4; s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; k++;
      }
      return { x, y, hex: k ? hex(s[0] / k, s[1] / k, s[2] / k) : '?' };
    });
    // A folha: a imagem e as amostras ao lado, com o código.
    const AL = 640, LA = Math.round((W / H) * AL);
    const f = Object.assign(document.createElement('canvas'), { width: LA + 380, height: Math.max(AL, 60 + (grupos.length + nosPontos.length) * 56) + 40 });
    const gf = f.getContext('2d');
    gf.fillStyle = '#1b1b1b'; gf.fillRect(0, 0, f.width, f.height);
    gf.drawImage(im, 20, 20, LA, AL);
    gf.font = '18px system-ui'; let y0 = 40;
    const linha = (cor, txt) => { gf.fillStyle = cor; gf.fillRect(LA + 40, y0, 70, 44); gf.strokeStyle = '#555'; gf.strokeRect(LA + 40, y0, 70, 44); gf.fillStyle = '#ddd'; gf.fillText(txt, LA + 124, y0 + 28); y0 += 56; };
    grupos.forEach((x) => linha(x.hex, `${x.hex}  ${x.parte}%`));
    nosPontos.forEach((p) => {
      linha(p.hex, `${p.hex}  ponto ${p.x},${p.y}`);
      gf.strokeStyle = '#ff2d55'; gf.lineWidth = 2; gf.beginPath(); gf.arc(20 + (p.x / W) * LA, 20 + (p.y / H) * AL, 9, 0, 7); gf.stroke();
    });
    return { grupos, nosPontos, folha: f.toDataURL('image/png') };
  }, n, pontos);
  await navegador.close();
  const saida = resolve(saidaPedida || join(dirname(img), `cores-${basename(img).replace(/\.[^.]+$/, '')}.png`));
  writeFileSync(saida, Buffer.from(r.folha.split(',')[1], 'base64'));
  console.log(`Cores que mais aparecem em ${basename(img)} (luz: 0 = preto, 100 = branco):`);
  r.grupos.forEach((g) => console.log(`  ${g.hex}  ${String(g.parte).padStart(3)}% da imagem  luz ${g.luz}`));
  r.nosPontos.forEach((p) => console.log(`  ponto ${p.x},${p.y}: ${p.hex}`));
  console.log(saida);
  process.exit(0);
}

if (args[0] === 'grade') {
  // A imagem com 1080 px de largura e uma grade a cada 100 px (fina a cada 50): para medir posições e tamanhos na
  // escala do slide (margens, altura da palavra grande, onde fica cada texto).
  args.shift();
  const saidaPedida = opcao('--saida');
  const imgs = args.map((a) => resolve(a));
  if (!imgs.length || imgs.some((i) => !existsSync(i))) sair('Uso: node ferramentas/exportar.mjs grade <imagem> [mais imagens] [--saida pasta]');
  const { navegador, pagina } = await paginaDe(1080, 1350);
  for (const img of imgs) {
    const linhas = [];
    for (let v = 50; v < 1080; v += 50) linhas.push(`<div style="position:absolute;top:0;bottom:0;left:${v}px;width:1px;background:rgba(255,0,90,${v % 100 ? 0.25 : 0.6})"></div>${v % 100 ? '' : `<span style="position:absolute;top:2px;left:${v + 3}px;font:bold 15px monospace;color:#ff005a;background:rgba(255,255,255,.75);padding:0 2px">${v}</span>`}`);
    for (let v = 50; v < 2000; v += 50) linhas.push(`<div style="position:absolute;left:0;right:0;top:${v}px;height:1px;background:rgba(0,150,255,${v % 100 ? 0.25 : 0.6})"></div>${v % 100 ? '' : `<span style="position:absolute;left:2px;top:${v + 2}px;font:bold 15px monospace;color:#0070d0;background:rgba(255,255,255,.75);padding:0 2px">${v}</span>`}`);
    const pagHtml = join(dirname(img), '_grade.html');
    writeFileSync(pagHtml, html(`<div id="q" style="position:relative;width:1080px;overflow:hidden"><img src="${pathToFileURL(img).href}" style="width:1080px;display:block">${linhas.join('')}</div>`));
    await pagina.goto(pathToFileURL(pagHtml).href, { waitUntil: 'load' });
    const alt = await pagina.evaluate(() => document.querySelector('#q').getBoundingClientRect().height);
    await pagina.setViewport({ width: 1080, height: Math.ceil(alt), deviceScaleFactor: 1 });
    const saida = saidaPedida ? join(resolve(saidaPedida), `grade-${basename(img).replace(/\.[^.]+$/, '')}.png`) : join(dirname(img), `grade-${basename(img).replace(/\.[^.]+$/, '')}.png`);
    mkdirSync(dirname(saida), { recursive: true });
    await (await pagina.$('#q')).screenshot({ path: saida });
    unlinkSync(pagHtml);
    console.log(`${saida}  (1080 x ${Math.round(alt)} px na escala do slide)`);
  }
  await navegador.close();
  process.exit(0);
}

if (args[0] === 'fontes') {
  // Prova de fontes: o trecho da referência em cima e a mesma palavra em cada fonte candidata do Google Fonts embaixo,
  // na mesma largura. A que fica igual (forma das letras, contraste, peso, itálico) é a escolhida.
  args.shift();
  const fontesTxt = opcao('--fontes');
  const ref = opcao('--ref');
  const caixaTxt = opcao('--caixa');
  const italico = args.includes('--italico'); if (italico) args.splice(args.indexOf('--italico'), 1);
  const caixaAlta = args.includes('--caixa-alta'); if (caixaAlta) args.splice(args.indexOf('--caixa-alta'), 1);
  const peso = opcao('--peso') || '400';
  const ajustes = opcao('--ajustes');
  const espaco = opcao('--espaco');
  const saidaPedida = opcao('--saida');
  const texto = args[0];
  if (!texto || !fontesTxt) sair('Uso: node ferramentas/exportar.mjs fontes "<palavra>" --fontes "Fonte A|Fonte B|Fonte C" [--italico] [--peso 400] [--caixa-alta]\n       [--ref <imagem> --caixa x,y,largura,altura] [--ajustes "\'opsz\' 30"] [--espaco -0.03em] [--saida arquivo.png]\n(cada fonte pode trazer os eixos do Google Fonts: "Bodoni Moda:ital,opsz,wght@1,6..96,400")');
  const fontes = fontesTxt.split('|').map((f) => f.trim()).filter(Boolean).map((f) => {
    const [nomeF, eixos] = f.split(':');
    const spec = eixos ? `${nomeF}:${eixos}` : `${nomeF}:${italico ? `ital,wght@1,${peso}` : `wght@${peso}`}`;
    return { nome: nomeF.trim(), rotulo: eixos ? `${nomeF.trim()} (${eixos.trim()})` : nomeF.trim(), url: `https://fonts.googleapis.com/css2?family=${spec.trim().replace(/ /g, '+')}&display=block` };
  });
  let refHtml = '';
  if (ref) {
    const refAbs = resolve(ref);
    if (!existsSync(refAbs)) sair(`Não achei a referência: ${refAbs}`);
    const [x, y, l, a] = (caixaTxt || '0,0,1080,1350').split(',').map(Number);
    // A referência na escala do slide (1080 de largura), recortada na caixa.
    refHtml = `<div style="padding:16px 20px 4px">referência: ${basename(refAbs)} (${x},${y},${l},${a})</div><div style="width:1000px;height:${Math.round((a / l) * 1000)}px;overflow:hidden;position:relative;background:#fff;margin:0 20px"><img src="${pathToFileURL(refAbs).href}" style="position:absolute;width:${Math.round((1080 / l) * 1000)}px;left:${-Math.round((x / l) * 1000)}px;top:${-Math.round((y / l) * 1000)}px"></div>`;
  }
  const linhas = fontes.map((f, k) => `<link rel="stylesheet" href="${f.url}" onerror="document.getElementById('e${k}').textContent='(não existe com esse peso ou itálico no Google Fonts)'">
 <div style="padding:16px 20px 4px">${f.rotulo}${ajustes ? ` · ${ajustes}` : ''} <span id="e${k}" style="color:#ff6b6b"></span></div>
    <div style="background:#fff;margin:0 20px;width:1000px;overflow:hidden"><span class="amostra" style="display:inline-block;white-space:nowrap;color:#111;font-family:'${f.nome}';font-weight:${peso};font-style:${italico ? 'italic' : 'normal'};${caixaAlta ? 'text-transform:uppercase;' : ''}${ajustes ? `font-variation-settings:${ajustes};` : ''}${espaco ? `letter-spacing:${espaco};` : ''}font-size:160px;line-height:1.1;padding:0 20px">${texto}</span></div>`).join('');
  const saida = resolve(saidaPedida || join(RAIZ, 'design', 'conferir', `fontes-${texto.replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase()}.png`));
  const pagHtml = join(dirname(saida), '_fontes.html');
  mkdirSync(dirname(pagHtml), { recursive: true });
  writeFileSync(pagHtml, html(`<div id="q" style="width:1040px;padding-bottom:20px">${refHtml}${linhas}</div>`));
  const { navegador, pagina } = await paginaDe(1040, 1000);
  await pagina.goto(pathToFileURL(pagHtml).href, { waitUntil: 'networkidle0', timeout: 60000 });
  await pagina.evaluate(async () => { await document.fonts.ready; });
  // Cada amostra ocupa a largura toda (960 px), como a palavra da referência: dá para comparar a forma das letras.
  const avisos = await pagina.evaluate(() => [...document.querySelectorAll('.amostra')].map((s) => {
    const w = s.getBoundingClientRect().width - 40;
    s.style.fontSize = `${160 * (960 / w)}px`;
    const fam = s.style.fontFamily.replace(/["']/g, '');
    const ok = [...document.fonts].some((f) => f.family.replace(/["']/g, '') === fam && f.status === 'loaded');
    return ok ? null : fam;
  }).filter(Boolean));
  await pagina.evaluate(async () => { await document.fonts.ready; });
  const alt = await pagina.evaluate(() => document.querySelector('#q').getBoundingClientRect().height);
  await pagina.setViewport({ width: 1040, height: Math.ceil(alt), deviceScaleFactor: 1 });
  await (await pagina.$('#q')).screenshot({ path: saida });
  await navegador.close();
  unlinkSync(pagHtml);
  avisos.forEach((f) => console.log(`  AVISO: a fonte "${f}" não carregou (nome errado, ou não tem esse peso ou itálico). A linha dela saiu com outra letra.`));
  console.log(saida);
  process.exit(0);
}

// ---------------------------------------------------------------- exportar o carrossel
const etapaPedida = opcao('--etapa');
const etapa = [1, 3].includes(Number(etapaPedida)) ? Number(etapaPedida) : 5;
const soTxt = opcao('--so');
const so = soTxt ? soTxt.split(',').map(Number).filter(Boolean) : null;
const tema = opcao('--tema');
const zoom = opcao('--zoom');
const camadasDe = opcao('--camadas');
const saidaPedida = opcao('--saida');
// --mapas: todos os mapas de conferência; --mapas margens,luz: só esses.
const MAPAS = ['margens', 'construcao', 'profundidade', 'desfoque', 'luz'];
let mapas = null;
if (args.includes('--mapas')) {
  const i = args.indexOf('--mapas'), v = args[i + 1];
  const lista = v && v.split(',').every((m) => MAPAS.includes(m)) ? v.split(',') : null;
  args.splice(i, lista ? 2 : 1);
  mapas = lista || MAPAS;
}
const nome = (args.find((a) => !a.startsWith('--')) || '').replace(/\.js$/, '');
if (!nome) sair('Uso: node ferramentas/exportar.mjs <conteudo> [--etapa 1|3] [--so 1,5] [--tema marca|escuro|claro] [--zoom s,x,y,l,a] [--camadas N] [--mapas] [--saida pasta]\n(veja o começo deste arquivo)');

const pastaModelo = [join(RAIZ, 'design', 'modelo'), join(RAIZ, 'modelo')].find((p) => existsSync(join(p, 'modelo.html')));
if (!pastaModelo) sair(`Não achei o modelo em ${join(RAIZ, 'design', 'modelo', 'modelo.html')}.`);
if (!existsSync(join(pastaModelo, 'conteudos', `${nome}.js`))) sair(`Não achei o conteúdo ${join(pastaModelo, 'conteudos', `${nome}.js`)}.`);
const modelo = pathToFileURL(join(pastaModelo, 'modelo.html')).href;

const base = saidaPedida ? resolve(saidaPedida) : join(RAIZ, 'posts', nome);
const pastaArte = saidaPedida ? base : join(base, 'arte');
const pastaConferir = saidaPedida ? base : join(base, 'conferir');

const navegador = await abrirNavegador();
const pagina = await navegador.newPage();
pagina.on('pageerror', (e) => console.log(`  erro na página: ${e.message}`));
// Avisos do modelo (ex.: "a fonte X não carregou"): aparecem uma vez cada.
const avisados = new Set();
pagina.on('console', (m) => {
  if (m.type() !== 'warning' && m.type() !== 'warn') return;
  if (!avisados.has(m.text())) { avisados.add(m.text()); console.log(`  AVISO: ${m.text()}`); }
});

async function abrir(params, escala = 1) {
  await pagina.setViewport({ width: LARGURA, height: ALTURA, deviceScaleFactor: escala });
  const url = `${modelo}?c=${encodeURIComponent(nome)}&${new URLSearchParams(params)}`;
  await pagina.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });
  await pagina.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = r; i.onerror = r; }))));
  });
  // O modelo alinha as linhas de apoio e o selo depois das fontes (window.PRONTO).
  await pagina.waitForFunction(() => window.PRONTO === true, { timeout: 10000 }).catch(() => console.log('  (o alinhamento não confirmou: confira o slide)'));
  const quebradas = await pagina.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.getAttribute('src')));
  if (quebradas.length) console.log(`  imagem não encontrada: ${quebradas.join(', ')}`);
  await new Promise((r) => setTimeout(r, 250));
}

console.log(`${nome} -> ${saidaPedida ? base : join('posts', nome)}`);
await abrir({ s: 1 });
const total = await pagina.evaluate(() => window.SLIDES || 0);
const capas = await pagina.evaluate(() => window.CAPAS || []);
// Carrossel infinito: o conteúdo tem panorama ou travessia (a tela larga, em modelo/larga.js).
const infinito = await pagina.evaluate(() => {
  const C = window.CARROSSEL || {}, tem = (v) => (Array.isArray(v) ? v.length > 0 : !!v);
  return tem(C.panorama) || tem(C.travessia);
});
if (!total) { await navegador.close(); sair('O conteúdo não tem slides (ou tem um erro: abra o modelo.html no navegador para ver).'); }

if (zoom) {
  // Recorte ampliado 2x de um slide.
  const [s, x, y, w, h] = zoom.split(',').map(Number);
  if ([s, x, y, w, h].some((v) => !Number.isFinite(v))) { await navegador.close(); sair('Uso: --zoom slide,x,y,largura,altura (ex.: --zoom 1,300,200,480,360)'); }
  mkdirSync(pastaConferir, { recursive: true });
  await abrir({ s, etapa, ...(tema ? { tema } : {}) }, 2);
  const arq = join(pastaConferir, `zoom-${s}-${x}-${y}${etapa < 5 ? `-etapa-${etapa}` : ''}.png`);
  await pagina.screenshot({ path: arq, type: 'png', clip: { x, y, width: w, height: h } });
  console.log(`  ${arq}`);
} else if (camadasDe) {
  // Cada camada do slide num PNG transparente (fundo, imagem, titulo, assunto, frente, acabamento).
  const s = Number(camadasDe) || 1;
  const pasta = join(pastaConferir, 'camadas', `slide-${s}`);
  mkdirSync(pasta, { recursive: true });
  for (const c of ['fundo', 'imagem', 'titulo', 'assunto', 'frente', 'acabamento']) {
    await abrir({ s, etapa, so: c });
    await pagina.screenshot({ path: join(pasta, `${c}.png`), type: 'png', omitBackground: true, clip: { x: 0, y: 0, width: LARGURA, height: ALTURA } });
  }
  console.log(`  ${pasta} (fundo, imagem, titulo, assunto, frente, acabamento)`);
} else if (mapas) {
  // Os mapas de conferência (modelo/mapas.js desenha por cima da peça pronta): cada mapa numa tira com todos os cards.
  if (!(await pagina.evaluate(() => !!window.MAPAS))) { await navegador.close(); sair(`Não achei o ${join(pastaModelo, 'mapas.js')} (ou o modelo.html não chama o mapas.js).`); }
  const pasta = join(pastaConferir, 'mapas');
  mkdirSync(pasta, { recursive: true });
  const cards = Array.from({ length: total }, (_, k) => k + 1).filter((s) => !so || so.includes(s));
  const clip = { x: 0, y: 0, width: LARGURA, height: ALTURA };
  const fotosDe = Object.fromEntries(mapas.map((m) => [m, []]));
  for (const s of cards) {
    await abrir({ s, medir: 1, ...(tema ? { tema } : {}) });
    // A tinta das letras grandes é conferida na imagem (a medida pela fonte erra nas fontes com tamanho óptico): o
    // mapas.js recebe a foto só dos textos e acerta as medidas antes de desenhar.
    await pagina.evaluate(() => window.MAPAS.so('texto'));
    const soTextos = await pagina.screenshot({ type: 'png', encoding: 'base64', omitBackground: true, clip });
    await pagina.evaluate(async (b) => { await window.MAPAS.ajustar(b); window.MAPAS.so(null); }, soTextos);
    for (const mapa of mapas) {
      await pagina.evaluate((m) => window.MAPAS.desenhar(m), mapa);
      fotosDe[mapa].push(await pagina.screenshot({ type: 'jpeg', quality: 90, encoding: 'base64', clip }));
    }
  }
  for (const mapa of mapas) {
    const fotos = fotosDe[mapa];
    const arqHtml = join(pasta, `_${mapa}.html`);
    writeFileSync(arqHtml, `<!doctype html><meta charset="utf-8"><body style="margin:0;display:flex;background:#000">${fotos.map((b) => `<img src="data:image/jpeg;base64,${b}" style="width:${LARGURA}px;height:${ALTURA}px;display:block">`).join('')}</body>`);
    // O navegador não fotografa mais de uns 16 mil px de lado: com muitos cards, a tira sai um pouco reduzida.
    const escala = Math.min(1, 16000 / (cards.length * LARGURA));
    await pagina.setViewport({ width: cards.length * LARGURA, height: ALTURA, deviceScaleFactor: escala });
    await pagina.goto(pathToFileURL(arqHtml).href, { waitUntil: 'load' });
    await pagina.screenshot({ path: join(pasta, `${mapa}.jpg`), type: 'jpeg', quality: 88, clip: { x: 0, y: 0, width: cards.length * LARGURA, height: ALTURA } });
    unlinkSync(arqHtml);
    console.log(`  ${join(pasta, `${mapa}.jpg`)}`);
  }
} else {
  const pasta = etapa < 5 ? join(pastaConferir, `etapa-${etapa}`) : pastaArte;
  mkdirSync(pasta, { recursive: true });
  const feitos = [];
  for (let s = 1; s <= total; s++) {
    if (so && !so.includes(s)) continue;
    await abrir({ s, etapa, ...(tema ? { tema } : {}) });
    const arq = join(pasta, `${String(s).padStart(2, '0')}.png`);
    await pagina.screenshot({ path: arq, type: 'png', clip: { x: 0, y: 0, width: LARGURA, height: ALTURA } });
    feitos.push(arq);
    console.log(`  ${arq}`);
  }
  // Capas extras (a oficial já saiu como 01.png).
  const extras = [];
  if (!so || so.includes(1)) {
    for (const t of capas.slice(1)) {
      await abrir({ s: 1, etapa, tema: t });
      const arq = join(pasta, `capa-${t}.png`);
      await pagina.screenshot({ path: arq, type: 'png', clip: { x: 0, y: 0, width: LARGURA, height: ALTURA } });
      extras.push(arq);
      console.log(`  ${arq}`);
    }
  }
  // Prévia: os slides em fila (como no arrastar do Instagram) e as capas extras embaixo.
  if (!so && feitos.length > 1) {
    mkdirSync(pastaConferir, { recursive: true });
    const b64 = (f) => `data:image/png;base64,${readFileSync(f).toString('base64')}`;
    const html = `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#111;padding:40px;display:flex;flex-direction:column;gap:40px;width:max-content">
      <div style="display:flex">${feitos.map((f) => `<img src="${b64(f)}">`).join('')}</div>
      ${extras.length ? `<div style="display:flex;gap:30px"><img src="${b64(feitos[0])}">${extras.map((f) => `<img src="${b64(f)}">`).join('')}</div>` : ''}
      <style>img{width:360px;height:450px;display:block}</style></body>`;
    const arqHtml = join(pastaConferir, '_previa.html');
    writeFileSync(arqHtml, html);
    await pagina.setViewport({ width: 80 + feitos.length * 360, height: 80 + 450 * (extras.length ? 2 : 1) + (extras.length ? 40 : 0), deviceScaleFactor: 1 });
    await pagina.goto(pathToFileURL(arqHtml).href, { waitUntil: 'load' });
    const nomePrevia = etapa < 5 ? `previa-etapa-${etapa}.png` : 'previa.png';
    await pagina.screenshot({ path: join(pastaConferir, nomePrevia), type: 'png', fullPage: true });
    unlinkSync(arqHtml);
    console.log(`  ${join(pastaConferir, nomePrevia)}`);
  }
  // Carrossel infinito: a tela larga inteira, os cards colados em tamanho real, para conferir a emenda. Com --so, entram
  // os slides refeitos agora e os outros que já estão na pasta (se faltar algum, a larga fica para a exportação inteira).
  if (infinito) {
    const todos = Array.from({ length: total }, (_, k) => join(pasta, `${String(k + 1).padStart(2, '0')}.png`));
    const faltam = todos.filter((f) => !existsSync(f));
    if (faltam.length) {
      console.log(`  (larga.png não foi refeita: falta${faltam.length > 1 ? 'm' : ''} ${faltam.map((f) => basename(f)).join(', ')} na pasta. Exporte o carrossel inteiro uma vez, sem --so.)`);
    } else {
      mkdirSync(pastaConferir, { recursive: true });
      const b64 = (f) => `data:image/png;base64,${readFileSync(f).toString('base64')}`;
      const arqHtml = join(pastaConferir, '_larga.html');
      writeFileSync(arqHtml, `<!doctype html><meta charset="utf-8"><body style="margin:0;display:flex;background:#000">${todos.map((f) => `<img src="${b64(f)}" style="width:${LARGURA}px;height:${ALTURA}px;display:block">`).join('')}</body>`);
      // O navegador não fotografa mais de uns 16 mil px de lado: com muitos cards, a larga sai um pouco reduzida.
      const escala = Math.min(1, 16000 / (total * LARGURA));
      await pagina.setViewport({ width: total * LARGURA, height: ALTURA, deviceScaleFactor: escala });
      await pagina.goto(pathToFileURL(arqHtml).href, { waitUntil: 'load' });
      const nomeLarga = etapa < 5 ? `larga-etapa-${etapa}.png` : 'larga.png';
      await pagina.screenshot({ path: join(pastaConferir, nomeLarga), type: 'png', clip: { x: 0, y: 0, width: total * LARGURA, height: ALTURA } });
      unlinkSync(arqHtml);
      console.log(`  ${join(pastaConferir, nomeLarga)}  (a tela larga: ${total * LARGURA} x ${ALTURA}${escala < 1 ? `, reduzida a ${Math.round(escala * 100)}%` : ''})`);
    }
  }
}
await navegador.close();
