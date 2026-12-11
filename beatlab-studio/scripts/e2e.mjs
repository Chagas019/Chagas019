// Teste de ponta a ponta no Chromium: fluxo real de produção com áudio.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';

const OUT = process.env.E2E_OUT || 'e2e-out';
mkdirSync(OUT, { recursive: true });
const PORT = 4179;
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' });
await new Promise((r) => { server.stdout.on('data', (d) => d.toString().includes('Local') && r()); setTimeout(r, 6000); });
const URL = `http://localhost:${PORT}/?debug=1`;

const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
let failed = 0;
const openTab = async (pg, re) => { const b = pg.getByRole('button', { name: re }); if ((await b.getAttribute('aria-pressed')) !== 'true') await b.click(); };
const ok = (c, m) => { console.log(`${c ? '✔' : '✘'} ${m}`); if (!c) failed++; };
try {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(URL);
  await page.screenshot({ path: `${OUT}/01-home.png` });
  ok(await page.getByText('Novo projeto').first().isVisible(), 'tela inicial');

  await page.getByRole('button', { name: /Trap/ }).click();
  await page.waitForSelector('text=808 Bass');
  ok(true, 'projeto Trap aberto');

  // play: transporte avança e há sinal no master
  await page.getByRole('button', { name: /Tocar/ }).click();
  await page.waitForTimeout(1500);
  const st = await page.evaluate(() => ({ pos: window.__beatlab.engine.position(), state: window.__beatlab.engine.state, playing: window.__beatlab.engine.playing }));
  ok(st.playing && st.state === 'running' && st.pos > 1, `reprodução avança (posição ${st.pos.toFixed(2)} tempos, contexto ${st.state})`);
  let peak = 0;
  for (let i = 0; i < 20; i++) { peak = Math.max(peak, await page.evaluate(() => window.__beatlab.engine.level())); await page.waitForTimeout(40); }
  ok(peak > 0.01, `há áudio saindo do master (pico ${peak.toFixed(3)})`);
  await page.screenshot({ path: `${OUT}/02-studio-playing.png` });

  // BPM altera a velocidade
  const p1 = await page.evaluate(() => window.__beatlab.engine.position());
  await page.waitForTimeout(500);
  const p2 = await page.evaluate(() => window.__beatlab.engine.position());
  await page.evaluate(() => window.__beatlab.useStudio.setState((s) => ({ project: { ...s.project, bpm: 70 } })));
  await page.waitForTimeout(300);
  const p3 = await page.evaluate(() => window.__beatlab.engine.position());
  await page.waitForTimeout(500);
  const p4 = await page.evaluate(() => window.__beatlab.engine.position());
  const r1 = (p2 - p1), r2 = (p4 - p3);
  ok(Math.abs(r2 / r1 - 0.5) < 0.12, `BPM 140→70 reduz a velocidade pela metade (razão ${(r2 / r1).toFixed(2)})`);

  // mute do master: volume zero silencia
  await page.getByRole('button', { name: /Pausar/ }).click();
  ok(!(await page.evaluate(() => window.__beatlab.engine.playing)), 'pausa');

  // drum machine: liga um passo
  await page.getByRole('button', { name: 'Drum Kit', exact: false }).first();
  await page.getByRole('button', { name: /Clipe Groove/ }).click();
  await openTab(page, /Drum Machine/);
  const step = page.getByRole('button', { name: 'Tom passo 3', exact: true });
  await step.click();
  ok((await step.getAttribute('aria-pressed')) === 'true', 'passo da bateria ativado');
  await page.screenshot({ path: `${OUT}/03-drums.png` });

  // piano roll: desenha uma nota
  await page.getByRole('button', { name: /Clipe Acordes/ }).click();
  await openTab(page, /^Piano Roll/);
  const before = await page.evaluate(() => window.__beatlab.useStudio.getState().project.tracks[2].clips[0].notes.length);
  const view = await page.locator('div[aria-label="Piano Roll"] .overflow-auto').first().boundingBox();
  await page.mouse.click(view.x + view.width * 0.6, view.y + view.height * 0.4);
  const after = await page.evaluate(() => window.__beatlab.useStudio.getState().project.tracks[2].clips[0].notes.length);
  ok(after === before + 1, `nota criada no piano roll (${before}→${after})`);
  await page.keyboard.press('Control+z');
  const undone = await page.evaluate(() => window.__beatlab.useStudio.getState().project.tracks[2].clips[0].notes.length);
  ok(undone === before, 'desfazer remove a nota');
  await page.keyboard.press('Control+Shift+z');
  await page.screenshot({ path: `${OUT}/04-pianoroll.png` });

  // mixer
  await page.getByRole('button', { name: /^Mixer/ }).click();
  await page.screenshot({ path: `${OUT}/05-mixer.png` });
  await page.getByRole('button', { name: /^Instrumento/ }).click();
  await page.screenshot({ path: `${OUT}/06-instrument.png` });
  await page.getByRole('button', { name: /^Teclado/ }).click();
  await page.screenshot({ path: `${OUT}/07-keyboard.png` });

  // exportação WAV real
  await page.getByRole('button', { name: /Exportar/ }).first().click();
  const dl = page.waitForEvent('download');
  await page.getByRole('button', { name: /Renderizar WAV/ }).click();
  const file = await (await dl).path();
  const buf = readFileSync(file);
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let max = 0, nonzero = 0;
  for (let o = 44; o + 2 <= buf.length; o += 2) { const v = Math.abs(dv.getInt16(o, true)); if (v > 0) nonzero++; max = Math.max(max, v); }
  ok(buf.toString('ascii', 0, 4) === 'RIFF' && buf.length > 1e6, `WAV gerado (${(buf.length / 1048576).toFixed(1)} MB)`);
  ok(max > 20000 && nonzero > buf.length / 8, `WAV contém a mixagem (pico ${max}, ${nonzero} amostras não nulas)`);
  await page.screenshot({ path: `${OUT}/08-export.png` });
  await page.getByRole('button', { name: 'Fechar' }).click();

  // salvamento e recarga
  await page.waitForTimeout(1200);
  const id = await page.evaluate(() => window.__beatlab.useStudio.getState().project.id);
  await page.reload();
  await page.waitForSelector('text=808 Bass');
  const reloaded = await page.evaluate(() => window.__beatlab.useStudio.getState().project);
  ok(reloaded.id === id && reloaded.bpm === 70 && reloaded.tracks[0].clips[0].pattern.lanes.tom[2] === 1, 'projeto salvo e restaurado após recarregar (BPM, passos)');

  await page.goto(URL.replace('?debug=1', '') + '#/');
  await page.waitForSelector('text=Projetos recentes');
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/09-home-recent.png` });

  // celular (paisagem e retrato)
  for (const [name, vp] of [['iphone-landscape', { width: 844, height: 390 }], ['iphone-portrait', { width: 390, height: 844 }]]) {
    const m = await browser.newContext({ viewport: vp, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    const mp = await m.newPage();
    mp.on('pageerror', (e) => errors.push(e.message));
    await mp.goto(URL);
    await mp.getByRole('button', { name: /House/ }).click();
    await mp.waitForSelector('text=Stabs');
    await mp.screenshot({ path: `${OUT}/m-${name}-studio.png` });
    await mp.getByRole('button', { name: /Clipe Groove/ }).tap();
    await openTab(mp, /Drum Machine|Bateria/);
    await mp.screenshot({ path: `${OUT}/m-${name}-drums.png` });
    const overflow = await mp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    ok(!overflow, `${name}: sem rolagem horizontal da página`);
    await m.close();
  }

  ok(errors.length === 0, `sem erros no console${errors.length ? ': ' + errors.join(' | ') : ''}`);
} catch (e) {
  console.error(e);
  failed++;
} finally {
  await browser.close();
  server.kill();
}
console.log(failed ? `\n${failed} falha(s)` : '\nTudo certo');
process.exit(failed ? 1 : 0);
