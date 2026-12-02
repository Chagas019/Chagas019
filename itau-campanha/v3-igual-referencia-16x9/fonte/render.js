const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
(async () => {
  const mode = process.argv[2] || 'preview', PV = process.env.PV || 'pv';
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.log('[err]', e.message));
  await page.goto('http://localhost:8125/index.html');
  await page.waitForFunction('window.READY===true', null, { timeout: 120000 });
  const el = await page.$('#stage');
  if (mode === 'preview') {
    fs.mkdirSync(PV, { recursive: true });
    for (const t of process.argv[3].split(',').map(Number)) {
      await page.evaluate(t => window.renderAt(t), t);
      await el.screenshot({ path: `${PV}/f_${t.toFixed(2).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 90 });
    }
  } else {
    const SUB = 2, fps = 30, dur = 20, n = fps * dur * SUB;
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps * SUB), '-c:v', 'mjpeg', '-i', '-',
      '-vf', `tmix=frames=${SUB},fps=${fps}`, '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', 'video_noaudio.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let f = 0; f < n; f++) {
      // centraliza os subquadros no intervalo do quadro final
      await page.evaluate(t => window.renderAt(t), (f + 0.5) / (fps * SUB));
      const buf = await el.screenshot({ type: 'jpeg', quality: 95 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (f % 240 === 0) console.log(`frame ${f}/${n} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
    console.log('done', ((Date.now() - t0) / 1000).toFixed(0), 's');
  }
  await browser.close();
})();
