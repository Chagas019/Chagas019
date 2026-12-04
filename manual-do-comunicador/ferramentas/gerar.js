// Gera os QR Codes (qr/*.svg) e o PDF final do MANUAL DO COMUNICADOR.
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
      const f = path.join(raiz, decodeURIComponent(req.url.split('?')[0]));
      if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': tipos[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    }).listen(0, () => ok(s));
  });
}

async function main() {
  const soChecar = process.argv.includes('--checar');
  if (!soChecar) await gerarQR();
  const { chromium } = require('playwright');
  const srv = await servir();
  const url = `http://localhost:${srv.address().port}/livro.html`;
  const nav = await chromium.launch();
  const pg = await nav.newPage();
  await pg.goto(url, { waitUntil: 'networkidle' });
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
