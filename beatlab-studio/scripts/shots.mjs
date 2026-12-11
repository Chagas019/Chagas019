// Capturas de tela em celular (retrato e paisagem) para revisão visual.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const OUT = process.env.OUT || 'e2e-out/shots';
mkdirSync(OUT, { recursive: true });
const srv = spawn('npx', ['vite', 'preview', '--port', '4181', '--strictPort']);
await new Promise((r) => setTimeout(r, 2500));
const b = await chromium.launch();
for (const [name, dev] of [['portrait', devices['iPhone 13']], ['landscape', devices['iPhone 13 landscape']]]) {
  const ctx = await b.newContext({ ...dev });
  const p = await ctx.newPage();
  await p.goto('http://localhost:4181/?debug=1');
  await p.screenshot({ path: `${OUT}/${name}-0-home.png` });
  await p.getByRole('button', { name: /House/ }).tap();
  await p.waitForSelector('text=Stabs');
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${OUT}/${name}-1-studio.png` });
  for (const tab of ['Piano', 'Bateria', 'Som', 'Teclado', 'Mixer']) {
    const btn = p.locator('nav[aria-label="Painéis"] button', { hasText: tab });
    if ((await btn.getAttribute('aria-pressed')) !== 'true') await btn.tap();
    await p.waitForTimeout(400);
    await p.screenshot({ path: `${OUT}/${name}-2-${tab.replace(' ', '')}.png` });
  }
  await ctx.close();
}
await b.close();
srv.kill();
