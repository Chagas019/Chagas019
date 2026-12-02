// usage: node render.cjs <outDir> <fps> <start> <end>   |   node render.cjs <outDir> list t1,t2,...
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const [out, a, b, c] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('console', m => console.log('PAGE', m.text())); page.on('pageerror', e => console.log('ERR', e.message));
  await page.goto('http://localhost:8765/index.html');
  await page.waitForFunction('window.ready===true', null, { timeout: 180000 });
  let times;
  if (a === 'list') times = b.split(',').map(Number).map((t, i) => [t, `p_${t.toFixed(2)}`]);
  else { const fps = +a, s = Math.round(+b * fps), e = Math.round(+c * fps); times = []; for (let i = s; i < e; i++) times.push([i / fps, 'f_' + String(i).padStart(4, '0')]); }
  const t0 = Date.now();
  for (const [t, name] of times) {
    await page.evaluate(t => window.seek(t), t);
    await page.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 95 });
  }
  console.log(`done ${times.length} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  await browser.close();
})();
