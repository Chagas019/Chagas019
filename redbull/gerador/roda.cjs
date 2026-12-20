// node gerador/roda.cjs artes|fotos <json de pedidos>  — grava em public/
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERRO', e.message)); p.on('console', m => m.type() === 'error' && console.log('console', m.text()));
  await p.goto('http://localhost:5174/gerador/index.html'); await p.waitForFunction(() => window.artes);
  const qual = process.argv[2];
  const arg = process.argv[3] ? JSON.parse(fs.readFileSync(process.argv[3], 'utf8')) : null;
  const out = await p.evaluate(([q, a]) => window[q](a), [qual, arg]);
  const destino = process.argv[4] || path.join(__dirname, '..', 'public');
  for (const [n, v] of Object.entries(out)) {
    if (typeof v !== 'string') { console.log(n, JSON.stringify(v)); continue; }
    const f = path.join(destino, n); fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, Buffer.from(v.split(',')[1], 'base64')); console.log('gravou', n);
  }
  await b.close();
})();
