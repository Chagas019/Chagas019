const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
(async () => {
  const mode = process.argv[2] || 'preview';
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('console', m => console.log('[page]', m.text()));
  page.on('pageerror', e => console.log('[err]', e.message));
  await page.goto('http://localhost:8123/index.html');
  await page.waitForFunction('window.READY===true', null, { timeout: 180000 });
  const el = await page.$('#stage');
  if (mode === 'preview') {
    const ts = (process.argv[3] || '1.5,4.2,5.8,8.8,11.6,13.4,14.2,16.8').split(',').map(Number);
    fs.mkdirSync((process.env.PV||'preview'), { recursive: true });
    for (const t of ts) {
      const t0 = Date.now();
      await page.evaluate(t => window.renderAt(t), t);
      await el.screenshot({ path: `${process.env.PV||'preview'}/f_${t.toFixed(2)}.jpg`, type: 'jpeg', quality: 90 });
      console.log('frame', t, Date.now() - t0, 'ms');
    }
  } else {
    const fps = 30, dur = 18, n = fps * dur;
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', String(fps), 'video_noaudio.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let f = 0; f < n; f++) {
      await page.evaluate(t => window.renderAt(t), f / fps);
      const buf = await el.screenshot({ type: 'jpeg', quality: 96 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (f % 30 === 0) console.log(`frame ${f}/${n}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
    console.log('done', ((Date.now() - t0) / 1000).toFixed(0), 's');
  }
  await browser.close();
})();
