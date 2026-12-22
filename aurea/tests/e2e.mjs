// Testes de ponta a ponta sobre o build. Uso: npm run build && npm test
import { execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, normalize } from 'node:path';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

let chromium;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); }
catch { ({ chromium } = createRequire(`${execSync('npm root -g')}`.trim() + '/')('playwright')); }

const base = 'http://localhost:4399';
const tipos = { html: 'text/html', css: 'text/css', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', jpg: 'image/jpeg', woff2: 'font/woff2', txt: 'text/plain' };
const servidor = createServer(async (q, r) => {
  const c = decodeURIComponent(new URL(q.url, base).pathname);
  const arq = join('dist', normalize(c), c.endsWith('/') ? 'index.html' : '');
  const corpo = await readFile(arq).catch(() => null);
  r.writeHead(corpo ? 200 : 404, { 'Content-Type': corpo ? (tipos[arq.split('.').pop()] ?? 'application/octet-stream') : 'text/html' });
  r.end(corpo ?? (await readFile('dist/404.html')));
}).listen(4399);

const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const testes = [];
const teste = (nome, opcoes, corpo) => testes.push(async () => {
  const ctx = await nav.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', ...opcoes });
  const p = await ctx.newPage();
  const erros = [];
  p.on('pageerror', (e) => erros.push(e.message));
  p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && erros.push(m.text()));
  p.on('response', (r) => r.status() >= 400 && !r.url().includes('nao-existe') && erros.push(`${r.status()} ${r.url()}`));
  try { await corpo(p, ctx); assert.deepEqual(erros, []); console.log(`ok     ${nome}`); return true; }
  catch (e) { console.log(`FALHOU ${nome}\n       ${e.message}`); return false; }
  finally { await ctx.close(); }
});
const visiveis = (p) => p.locator('[data-grade] > li:visible').count();
const celular = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };

const catalogo = await (await fetch(`${base}/api/imoveis.json`)).json();
const paginas = ['/', '/imoveis/', '/sobre/', '/contato/', ...catalogo.map((i) => `/imoveis/${i.id}/`)];

for (const w of [320, 390, 768, 1024, 1920])
  teste(`sem rolagem lateral e com um h1 em ${w}px`, { viewport: { width: w, height: 800 } }, async (p) => {
    for (const u of paginas) {
      await p.goto(base + u);
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `estouro em ${u}`);
      assert.equal(await p.locator('h1').count(), 1, u);
    }
  });

teste('todos os links internos existem', {}, async (p) => {
  const links = new Set();
  for (const u of paginas) { await p.goto(base + u); for (const l of await p.$$eval('a[href^="/"]', (a) => a.map((x) => x.pathname))) links.add(l); }
  for (const l of links) assert.equal((await fetch(base + l)).status, 200, l);
});
teste('imagens têm alt e imóveis são marcados como demonstração', {}, async (p) => {
  for (const u of paginas) {
    await p.goto(base + u);
    assert.equal(await p.locator('img:not([alt])').count(), 0, u);
    if (/imoveis/.test(u)) assert.ok(await p.locator('.demo').count(), u);
  }
});
teste('filtros combinam, vão para a URL e limpam', {}, async (p) => {
  await p.goto(`${base}/imoveis/`);
  assert.equal(await visiveis(p), catalogo.length);
  assert.equal(await p.locator('[data-vazio]').isVisible(), false);
  const espera = (f) => catalogo.filter(f).length;
  await p.check('[name=finalidade][value=comprar]', { force: true });
  assert.equal(await visiveis(p), espera((i) => i.finalidade === 'comprar'));
  await p.selectOption('#quartos', '5');
  assert.equal(await visiveis(p), espera((i) => i.finalidade === 'comprar' && i.quartos >= 5));
  await p.selectOption('#max', '10000000');
  assert.equal(await visiveis(p), espera((i) => i.finalidade === 'comprar' && i.quartos >= 5 && i.preco <= 1e7));
  assert.match(p.url(), /finalidade=comprar.*max=10000000.*quartos=5/);
  await p.reload();
  assert.equal(await visiveis(p), espera((i) => i.finalidade === 'comprar' && i.quartos >= 5 && i.preco <= 1e7));
  await p.selectOption('#tipo', 'terreno');
  assert.equal(await visiveis(p), 0);
  assert.ok(await p.locator('[data-vazio]').isVisible());
  await p.locator('[data-vazio] [data-limpar]').click();
  assert.equal(await visiveis(p), catalogo.length);
});
teste('cidade restringe bairros; metragem e ordenação funcionam', {}, async (p) => {
  await p.goto(`${base}/imoveis/`);
  await p.selectOption('#cidade', 'Nova Lima');
  const b = await p.$$eval('#bairro option:not([hidden])', (o) => o.map((x) => x.textContent));
  assert.deepEqual(b, ['Todos', 'Vale dos Cristais']);
  await p.selectOption('#cidade', '');
  await p.selectOption('#area', '500');
  assert.equal(await visiveis(p), catalogo.filter((i) => i.area >= 500).length);
  await p.selectOption('#ordem', 'menor');
  const precos = await p.$$eval('[data-grade] > li:not([hidden])', (l) => l.map((x) => +x.dataset.preco));
  assert.deepEqual(precos, [...precos].sort((a, c) => a - c));
});
teste('busca da home leva aos resultados', {}, async (p) => {
  await p.goto(base);
  await p.locator('.busca [name=tipo]').selectOption('cobertura');
  await p.locator('.busca button[type=submit]').click();
  await p.waitForURL(/imoveis\/\?.*tipo=cobertura/);
  assert.equal(await visiveis(p), catalogo.filter((i) => i.tipo === 'cobertura' && i.finalidade === 'comprar').length);
});
teste('galeria amplia, avança pelo teclado e fecha', {}, async (p) => {
  await p.goto(`${base}/imoveis/residencial-aurora/`);
  await p.locator('[data-abrir="0"]').click();
  assert.ok(await p.locator('[data-ampliada]').isVisible());
  await p.keyboard.press('ArrowRight');
  assert.match(await p.locator('[data-legenda]').textContent(), /^2 de/);
  await p.keyboard.press('Escape');
  assert.equal(await p.locator('[data-ampliada]').isVisible(), false);
  assert.match(await p.locator('.valor a.botao').getAttribute('href'), /^https:\/\/wa\.me\/.*text=.*Aurora/);
});
teste('formulário valida e abre o WhatsApp com os dados', {}, async (p) => {
  await p.goto(`${base}/contato/`);
  await p.evaluate(() => { window.open = (u) => { window.aberto = String(u); return null; }; });
  await p.locator('form[data-interesse] button').click();
  assert.equal(await p.evaluate(() => window.aberto), undefined);
  await p.fill('#f-nome', 'Pessoa Teste'); await p.fill('#f-tel', '11900000000');
  await p.locator('form[data-interesse] button').click();
  assert.match(decodeURIComponent(await p.evaluate(() => window.aberto) ?? ''), /wa\.me.*Pessoa Teste/s);
});
teste('menu e filtros no celular', celular, async (p) => {
  await p.goto(`${base}/imoveis/`);
  assert.equal(await p.locator('#tipo').isVisible(), false);
  await p.locator('[data-mais]').click();
  assert.ok(await p.locator('#tipo').isVisible());
  await p.getByRole('button', { name: /menu/i }).click();
  await p.locator('[data-menu]').getByRole('link', { name: 'A Áurea', exact: true }).click();
  await p.waitForURL(/sobre/);
});
const irParada = (p, i) => p.evaluate((n) => { const r = document.querySelector('[data-passeio]'); scrollTo({ top: ((r.offsetHeight - innerHeight) * n) / 5, behavior: 'instant' }); }, i);
teste('passeio em WebGL chega a cada parada', { reducedMotion: 'no-preference', viewport: { width: 480, height: 320 } }, async (p) => {
  await p.goto(base);
  await p.locator('canvas[data-pronto]').waitFor({ timeout: 20000 });
  for (const [i, t] of [[1, 'Living'], [2, 'Suíte'], [5, 'Pavimento tipo'], [0, 'Fachada']]) {
    await irParada(p, i);
    await p.locator('[data-legendas] li.ativa', { hasText: t }).waitFor({ timeout: 25000 });
  }
});
teste('passeio com movimento reduzido usa as fotos', {}, async (p) => {
  await p.goto(base);
  assert.equal(await p.locator('canvas[data-pronto]').count(), 0);
  await irParada(p, 3);
  await p.locator('[data-legendas] li.ativa', { hasText: 'anoitecer' }).waitFor();
  assert.ok(await p.evaluate(() => document.querySelectorAll('.fotos img')[3].classList.contains('ativa')));
});
teste('página 404', {}, async (p) => {
  assert.equal((await p.goto(`${base}/nao-existe/`)).status(), 404);
  assert.ok(await p.getByRole('heading', { level: 1 }).isVisible());
});

const res = [];
const fila = [...testes];
await Promise.all([1, 2, 3, 4].map(async () => { while (fila.length) res.push(await fila.shift()()); }));
await nav.close(); servidor.close();
console.log(`${res.filter(Boolean).length} de ${res.length} testes passaram`);
process.exit(res.every(Boolean) ? 0 : 1);
