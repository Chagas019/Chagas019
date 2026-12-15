// uso: node render.js <w> <h> <saida.mp4|--stills t1,t2,...> [dir]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path'); const fs = require('fs');
(async () => {
  const [w, h, out, extra] = process.argv.slice(2);
  const TL = JSON.parse(fs.readFileSync(path.join(__dirname, 'timeline.json')));
  const b = await chromium.launch({ args: ['--disable-web-security', '--allow-file-access-from-files', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
  p.on('console', m => console.log('page:', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + path.join(__dirname, (process.env.PAGE || 'index.html')) + `?w=${w}&h=${h}`);
  await p.evaluate(() => window.ready);
  if (out === '--stills') {
    fs.mkdirSync(extra, { recursive: true });

    const ts = process.argv[6].split(',').map(Number);
    for (const t of ts) { await p.evaluate(t => render(t), t); await p.screenshot({ path: `${extra}/f_${String(t).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 85 }); }
    await b.close(); return;
  }
  const fps = TL.fps, N = Math.round((+process.env.DUR || TL.duration) * fps);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = 0; f < N; f++) {
    await p.evaluate(t => render(t), f / fps);
    const buf = await p.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 150 === 0) console.log(`${out}: ${f}/${N} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('done', out);
})();
