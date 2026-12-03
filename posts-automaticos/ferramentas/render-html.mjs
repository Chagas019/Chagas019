// node ferramentas/render-html.mjs <arquivo.html> <saida.png> <largura> <altura> [escala]  (fundo transparente)
import puppeteer from 'puppeteer';
import path from 'node:path';
const [,, html, out, w, h, esc = '1'] = process.argv;
const b = await puppeteer.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
const p = await b.newPage();
await p.setViewport({ width: +w, height: +h, deviceScaleFactor: +esc });
await p.goto('file://' + path.resolve(html), { waitUntil: 'networkidle0' });
await p.evaluate(() => document.fonts.ready);
await p.evaluate(() => window.ajustar && window.ajustar());
await new Promise(r => setTimeout(r, 300));
await p.screenshot({ path: out, omitBackground: true });
await b.close();
