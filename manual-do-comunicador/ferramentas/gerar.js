// Gera os QR Codes (qr/*.svg) e o PDF final do MANUAL DO COMUNICADOR.
// Monta livro-fonte.html + capitulos/*.html, pagina o texto corrido em A4,
// grava livro.html (usado pelo site) e exporta o PDF.
// Uso: node ferramentas/gerar.js            (precisa de "qrcode" e "playwright")
//      node ferramentas/gerar.js --checar   (só confere se algum texto passou da página)
const fs = require('fs');
const path = require('path');
const http = require('http');

const raiz = path.resolve(__dirname, '..');
const links = JSON.parse(fs.readFileSync(path.join(__dirname, 'links.json'), 'utf8'));

async function gerarQR() {
  const QR = require('qrcode');
  fs.mkdirSync(path.join(raiz, 'qr'), { recursive: true });
  for (const [nome, url] of Object.entries(links)) {
    const svg = await QR.toString(url, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#0A1F44', light: '#FFFFFF' } });
    fs.writeFileSync(path.join(raiz, 'qr', nome + '.svg'), svg);
  }
  console.log('QR Codes:', Object.keys(links).length);
}

function servir() {
  const tipos = { '.html': 'text/html', '.css': 'text/css', '.svg': 'image/svg+xml', '.js': 'text/javascript', '.json': 'application/json', '.pdf': 'application/pdf' };
  return new Promise((ok) => {
    const s = http.createServer((req, res) => {
      const rota = decodeURIComponent(req.url.split('?')[0]);
      if (rota === '/montado.html') { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(montar()); }
      const f = path.join(raiz, rota);
      if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': tipos[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    }).listen(0, () => ok(s));
  });
}

function montar() {
  return fs.readFileSync(path.join(raiz, 'livro-fonte.html'), 'utf8')
    .replace(/<!--INCLUIR ([^>]+)-->/g, (_, arq) => fs.existsSync(path.join(raiz, arq)) ? fs.readFileSync(path.join(raiz, arq), 'utf8') : '');
}

async function main() {
  const soChecar = process.argv.includes('--checar');
  if (!soChecar) await gerarQR();
  const { chromium } = require('playwright');
  const srv = await servir();
  const base = `http://localhost:${srv.address().port}`;
  const nav = await chromium.launch();
  let pg = await nav.newPage();
  pg.on('console', (m) => m.type() === 'warning' && console.log('aviso:', m.text()));
  await pg.goto(base + '/montado.html', { waitUntil: 'networkidle' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.addScriptTag({ path: path.join(__dirname, 'paginar.js') });
  const total = await pg.evaluate(() => paginar());
  const html = '<!DOCTYPE html>\n' + await pg.evaluate(() => { document.querySelectorAll('script').forEach((s) => s.remove()); return document.documentElement.outerHTML; });
  fs.writeFileSync(path.join(raiz, 'livro.html'), html);
  console.log('livro.html:', total, 'páginas');
  await pg.close();
  pg = await nav.newPage();
  await pg.goto(base + '/livro.html', { waitUntil: 'networkidle' });
  await pg.evaluate(() => document.fonts.ready);
  // Confere estouro de conteúdo em cada página
  const problemas = await pg.evaluate(() => {
    const out = [];
    document.querySelectorAll('.page').forEach((p, i) => {
      const lim = p.getBoundingClientRect();
      const corpo = p.querySelector('.corpo');
      const alvo = corpo ? corpo.getBoundingClientRect() : lim;
      p.querySelectorAll('.corpo *, .ab-conteudo *, .parte-conteudo *, .cc-conteudo *').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.height && (r.bottom > alvo.bottom + 1 || r.right > alvo.right + 1)) out.push(`p.${i + 1} ${el.tagName}.${el.className} passa ${Math.round(r.bottom - alvo.bottom)}px`);
      });
      if (corpo && corpo.scrollHeight > corpo.clientHeight + 1) out.push(`p.${i + 1} corpo rola (${corpo.scrollHeight - corpo.clientHeight}px)`);
    });
    return [...new Set(out)];
  });
  if (problemas.length) console.log('ATENÇÃO — conteúdo fora da página:\n' + problemas.slice(0, 40).join('\n'));
  else console.log('Diagramação: nenhuma página estourada.');
  if (!soChecar) {
    await pg.emulateMedia({ media: 'print' });
    await pg.pdf({ path: path.join(raiz, 'manual-do-comunicador.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true });
    console.log('PDF: manual-do-comunicador.pdf');
  }
  await nav.close();
  srv.close();
  process.exitCode = problemas.length ? 1 : 0;
}
main().catch((e) => { console.error(e); process.exit(1); });
