// Testes de ponta a ponta da Camera Academy (modo local).
// Uso: python3 -m http.server 8765 (na pasta camera-academy) e NODE_PATH=$(npm root -g) node tests/e2e.mjs
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
// ?modo-local: os testes não tocam o Supabase real.
const BASE = process.env.BASE || 'http://localhost:8765/?modo-local';
const SHOTS = process.env.SHOT_DIR || (await import('os')).tmpdir();
let fails = 0, passes = 0;
const ok = (c, m) => { if (c) passes++; else { fails++; console.log('FALHOU:', m); } };

const browser = await chromium.launch();
for (const vp of [{ width: 1366, height: 860, name: 'desktop' }, { width: 375, height: 740, name: 'mobile' }]) {
  const page = await browser.newPage({ viewport: vp });
  const errors = [];
  // Fotos do Wikimedia não são baixadas nos testes (evita tráfego externo); devolvemos 1 pixel.
  await page.route(/upload\.wikimedia\.org/, (r) => r.fulfill({ contentType: 'image/gif', headers: { 'Access-Control-Allow-Origin': '*' }, body: Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64') }));
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errors.push(m.text()); });
  const go = async (h) => { await page.goto(BASE + h.replace(/^\//, '')); await page.waitForTimeout(250); };

  const routes = ['#/', '#/biblioteca', '#/fabricante/apple', '#/fabricante/oppo', '#/celular/iphone-11', '#/celular/galaxy-s7', '#/tutoriais', '#/tutoriais/iphone-13-pro',
    '#/tutorial/iphone-13-pro/grade', '#/tutorial/galaxy-a54/raw', '#/tutoriais/moto-g-2013', '#/escola', '#/escola/fundamentos', '#/aula/fundamentos/iso', '#/aula/edicao/curvas',
    '#/lab', ...['triangulo', 'iso', 'velocidade', 'abertura', 'balanco', 'focal', 'luz', 'dof', 'exposicao', 'paletas', 'composicao', 'glossario', 'desafios'].map((t) => '#/lab/' + t),
    '#/comparar?ids=iphone-11,pixel-3', '#/desafios', '#/planos', '#/entrar', '#/cadastro', '#/recuperar', '#/admin', '#/fontes', '#/certificado/fundamentos', '#/nao-existe'];
  for (const r of routes) {
    await go(r);
    const h1 = await page.locator('main h1').first().textContent().catch(() => '');
    ok(h1 && h1.trim().length > 2, `${vp.name} ${r} sem título`);
    ok(!(await page.locator('main').textContent()).includes('Algo deu errado'), `${vp.name} ${r} quebrou`);
  }

  // busca com sugestões
  await go('#/');
  await page.fill('#home-q', 'galaxy s2');
  ok(await page.locator('#home-q-list li').count() >= 2, 'sugestões da busca');
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  ok(page.url().includes('#/celular/galaxy-s2'), 'enter na sugestão abre o aparelho');

  // filtros
  await go('#/biblioteca');
  const total = await page.locator('#lib-grid .dcard').count();
  await page.selectOption('#f-brand', 'samsung');
  const sam = await page.locator('#lib-grid .dcard').count();
  ok(sam > 0 && sam < total, 'filtro por fabricante');
  await page.selectOption('#f-os', 'iOS');
  ok(await page.locator('#lib-grid .empty').count() === 1, 'estado vazio com filtros conflitantes');
  await page.click('#f-clear');
  ok(await page.locator('#lib-grid .dcard').count() === total, 'limpar filtros');
  await page.selectOption('#f-gen', '2007-2012');
  ok((await page.locator('#lib-grid .dcard').count()) > 0, 'filtro por geração');

  // página do aparelho: dados não confirmados e imagem indisponível
  await go('#/celular/iphone-2g');
  ok(await page.locator('.shot.none').count() === 3, 'imagens indisponíveis sinalizadas');
  ok(await page.locator('.nc').count() > 0, 'campos não confirmados sinalizados');
  await page.click('#fav'); await page.waitForTimeout(200);
  ok((await page.locator('#fav').getAttribute('aria-pressed')) === 'true', 'favoritar');

  // premium bloqueado no free
  await go('#/aula/edicao/curvas');
  ok(await page.locator('.locked').count() === 1, 'aula premium bloqueada');
  ok(await page.locator('.quiz-full, .steps, .diagram').count() === 0, 'conteúdo premium não aparece bloqueado');
  ok(await page.locator('.preview li').count() >= 3, 'prévia premium mostra o que será aprendido');
  await go('#/fontes');
  ok(await page.locator('.credits li').count() >= 40, 'créditos das fotos');
  await go('#/lab/dof');
  ok(await page.locator('.locked').count() === 1, 'ferramenta premium bloqueada');

  // simulador reage
  await go('#/lab/triangulo');
  const before = await page.locator('#s-ev').textContent();
  await page.locator('#s-iso').fill('7'); await page.waitForTimeout(100);
  ok(before !== (await page.locator('#s-ev').textContent()), 'simulador atualiza');
  await page.waitForTimeout(300);
  ok(await page.locator('#s-load').count() === 0, 'simulador carregou a foto real');
  ok(/John Fowler/.test(await page.locator('.photo-credit').textContent()), 'crédito da foto do simulador');
  await go('#/lab/exposicao');
  await page.fill('#e-n', '2'); await page.fill('#e-t', '125'); await page.fill('#e-i', '100');
  ok((await page.locator('#e-out').textContent()).includes('8.97'), 'EV calculado (f/2, 1/125, ISO100 = 8.97)');

  // cadastro, aula e progresso
  const email = `t${Date.now()}@ex.com`;
  await go('#/cadastro');
  await page.fill('input[name=name]', 'Teste'); await page.fill('input[name=email]', email); await page.fill('input[name=password]', 'curta');
  await page.click('#auth button'); ok((await page.locator('#auth-msg').textContent()).includes('8'), 'senha curta rejeitada');
  await page.fill('input[name=password]', 'senha-forte-123'); await page.click('#auth button'); await page.waitForTimeout(800);
  ok(page.url().includes('#/perfil'), 'cadastro leva ao perfil');
  ok((await page.locator('main').textContent()).includes('iPhone (1ª geração)'), 'favorito de visitante migrou para a conta');
  await go('#/aula/fundamentos/iso');
  ok(await page.locator('.lesson .goal').count() === 1, 'aula tem objetivo');
  ok(await page.locator('.lesson figure.photo').count() === 2, 'aula ISO tem 2 fotos reais');
  ok(/Wikimedia Commons/.test(await page.locator('.photo figcaption').first().textContent()) && /CC BY/.test(await page.locator('.photo figcaption').first().textContent()), 'foto com autor e licença');
  ok((await page.locator('.photo img').first().getAttribute('alt')).length > 10, 'foto com texto alternativo');
  ok(await page.locator('.steps li').count() >= 3, 'passo a passo');
  ok(await page.locator('.lesson section.ls').count() >= 16 && await page.locator('#s-proxima').count() === 1, 'aula tem as seções do roteiro, com próxima aula');
  ok(await page.locator('.diagram svg').count() === 1, 'diagrama original');
  ok(await page.locator('.qitem').count() >= 5, 'quiz com pelo menos 5 questões');
  // erra tudo: não conclui
  const answers = await page.locator('.qitem').evaluateAll((fs) => fs.map((f) => Number(f.dataset.answer)));
  for (let i = 0; i < answers.length; i++) await page.locator(`.qitem >> nth=${i}`).locator(`input[value="${(answers[i] + 1) % 3}"]`).check();
  await page.click('#quiz button[type=submit]'); await page.waitForTimeout(300);
  ok((await page.locator('#quiz-result').textContent()).includes('0/'), 'quiz corrige e dá nota');
  ok(!(await page.locator('.qitem .why').first().isHidden()), 'resposta comentada');
  await go('#/escola/fundamentos');
  ok((await page.locator('main').textContent()).includes('0/11'), 'quiz reprovado não conclui a aula');
  await go('#/aula/fundamentos/iso');
  for (let i = 0; i < answers.length; i++) await page.locator(`.qitem >> nth=${i}`).locator(`input[value="${answers[i]}"]`).check();
  await page.click('#quiz button[type=submit]'); await page.waitForTimeout(300);
  ok((await page.locator('#quiz-result').textContent()).includes('Aula concluída'), 'quiz aprovado conclui a aula');
  await go('#/escola/fundamentos');
  ok((await page.locator('main').textContent()).includes('1/11'), 'progresso salvo');
  await go('#/escola');
  ok((await page.locator('.resume:not(.treino-link)').textContent()).includes('ISO'), 'continuar de onde parou');
  ok(await page.locator('.treino-link').count() === 1, 'link da galeria de treino');
  await go('#/treino'); await page.waitForTimeout(1500);
  ok(await page.locator('.zcard').count() === 12, 'galeria de treino: 12 fotos na lista');
  await go('#/treino/passarela'); await page.waitForTimeout(500);
  ok(await page.locator('.zacc').count() === 6, 'treino: missões em acordeão');
  await go('#/escola'); await page.waitForTimeout(300);
  ok(!(await page.evaluate(() => document.body.classList.contains('zest'))), 'sai do estilo da galeria');
  await go('#/escola/liturgica'); await page.waitForTimeout(300);
  ok((await page.locator('main').textContent()).includes('Fotografia católica e litúrgica'), 'módulo litúrgico listado');
  await go('#/aula/liturgica/lit-missa'); await page.waitForTimeout(300);
  ok(await page.locator('#s-evolucao').count() === 1 && await page.locator('#s-proxima .next-lesson').count() === 1, 'aula: seções antes e agora e próxima aula');
  ok(await page.locator('.qitem').count() >= 5 && await page.locator('#s-diagrama svg').count() === 1, 'aula litúrgica: quiz e diagrama');
  await go('#/celulares'); await page.waitForTimeout(300);
  ok(await page.locator('.cmx tbody tr').count() === 25, 'celulares: tabela do iPhone com 25 linhas');
  ok(await page.locator('.fam').count() === 11, 'celulares: 11 famílias Android');
  await page.selectOption('#pk-ios', 'iphone-13-pro'); await page.waitForTimeout(400);
  ok((await page.locator('h1').textContent()).includes('13 Pro'), 'celulares: seletor abre o modelo');
  ok(await page.locator('.feat.no').count() > 0 && await page.locator('.feat a[href^="#/aula/"]').count() > 0, 'celulares: recursos ausentes e aulas ligadas');
  await go('#/celulares'); ok((await page.locator('.cel-pick').textContent()).includes('iPhone 13 Pro'), 'celulares: escolha salva');
  await go('#/celulares/pixel'); ok(await page.locator('.cfam tr').count() === 7, 'celulares: família Android com 7 recursos');
  await go('#/celulares/nao-existe'); ok((await page.locator('main').textContent()).includes('não encontrado'), 'celulares: id inválido');

  // módulos novos: cada um abre, tem aulas e a primeira aula (grátis) tem diagrama, quiz e próxima aula
  const NEW = [['escola-iphone', 7], ['escola-android', 7], ['retratos', 5], ['eventos', 5], ['comercial', 5], ['noturna', 5], ['paisagem', 5], ['equipamentos', 5], ['mercado', 5]];
  for (const [mid, n] of NEW) {
    await go(`#/escola/${mid}`);
    ok(await page.locator('ol.lessons li').count() === n, `módulo ${mid}: ${n} aulas`);
    await page.locator('ol.lessons li a').first().click(); await page.waitForTimeout(300);
    ok(await page.locator('#s-diagrama svg').count() === 1, `módulo ${mid}: diagrama na 1ª aula`);
    ok(await page.locator('#quiz .qitem').count() >= 5, `módulo ${mid}: quiz com 5+ questões`);
    ok(await page.locator('#s-evolucao').count() === 1 && await page.locator('#s-proxima .next-lesson').count() === 1, `módulo ${mid}: antes e agora e próxima aula`);
  }
  await go('#/escola'); ok(await page.locator('.mod').count() === 16, 'escola com 16 módulos');
  ok(await page.locator('.lvl h3').count() >= 1, 'escola: nível do aluno');
  await go('#/escola?nivel=Profissional'); ok((await page.locator('h1').textContent()).includes('Profissional') && await page.locator('ol.lessons li').count() >= 1, 'trilha por nível');

  // favoritos e histórico de aulas
  await go('#/aula/escola-android/and-app'); await page.click('#lfav'); await page.waitForTimeout(300);
  ok((await page.locator('#lfav').textContent()).includes('favorita'), 'aula favoritada');
  await go('#/perfil'); const pf = await page.locator('main').textContent();
  ok(pf.includes('Aulas favoritas') && pf.includes('O app de câmera do seu Android'), 'perfil: aula favorita');
  ok(pf.includes('Histórico de aulas') && pf.includes('Seu nível'), 'perfil: histórico de aulas e nível');

  // laboratório fotográfico
  await go('#/laboratorio'); ok(await page.locator('.labc').count() === 10, 'laboratório com 10 desafios');
  await go('#/laboratorio/horizonte');
  for (const t of ['Objetivo', 'Instruções', 'Configurações sugeridas', 'Dificuldade', 'Critérios de avaliação', 'Resultado esperado']) ok((await page.locator('main').textContent()).includes(t), `laboratório: seção ${t}`);
  await page.click('#lab-done'); await page.waitForTimeout(200);
  ok(!(await page.locator('#lab-done').textContent()).includes('Concluído'), 'laboratório: não conclui sem critérios');
  for (const b of await page.locator('.lab-crit input').all()) await b.check();
  await page.click('#lab-done'); await page.waitForTimeout(400);
  ok((await page.locator('#lab-done').textContent()).includes('Concluído'), 'laboratório: desafio concluído');
  await go('#/laboratorio'); ok((await page.locator('main').textContent()).includes('1/10'), 'laboratório: progresso');
  await go('#/laboratorio/nao-existe'); ok((await page.locator('main').textContent()).includes('não encontrado'), 'laboratório: id inválido');

  // simuladores novos
  await go('#/lab/balanco'); await page.click('#wb-auto'); await page.waitForTimeout(150);
  ok((await page.locator('#wb-out').textContent()).includes('neutras'), 'simulador de balanço de branco');
  await go('#/lab/focal'); await page.locator('#f-s').fill('4'); await page.waitForTimeout(150);
  ok((await page.locator('#f-out').textContent()).includes('°'), 'simulador de distância focal');
  await go('#/lab/luz'); await page.locator('#l-a').fill('90'); await page.waitForTimeout(200);
  ok((await page.locator('#l-out').textContent()).includes('lateral'), 'simulador de iluminação');

  // sem rolagem horizontal nas páginas novas
  for (const r of ['#/laboratorio', '#/laboratorio/trabalho', '#/lab/luz', '#/escola', '#/aula/mercado/mer-preco', '#/aula/eventos/ev-roteiro', '#/perfil']) {
    await go(r); const ov = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(ov <= 1, `${vp.name} ${r} sem rolagem horizontal (${ov}px)`);
  }
  await go('#/perfil');
  ok((await page.locator('main').textContent()).includes('Desempenho nos quizzes'), 'histórico de desempenho no perfil');
  await go('#/desafios'); await page.locator('[data-ch=tercos]').click(); await page.waitForTimeout(200);
  ok((await page.locator('[data-ch=tercos]').textContent()).includes('Concluído'), 'desafio concluído');

  // planos e PIX
  await go('#/planos');
  ok((await page.locator('main').textContent()).replace(/\s/g, ' ').includes('R$ 35,00'), 'preço R$ 35,00');
  ok((await page.locator('main').textContent()).includes('30 dias de acesso'), 'Premium mensal informado');
  await page.click('#subscribe'); await page.waitForTimeout(200);
  ok((await page.locator('#pix-key').textContent()) === '04439153186', 'chave PIX visível');
  ok(await page.locator('#paid').isDisabled(), 'modo local não registra pagamento');
  ok(await page.locator('#gen-qr').isDisabled(), 'sem provedor, sem QR');
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  await page.click('#copy-key'); await page.waitForTimeout(200);
  ok(await page.locator('.toast').count() >= 1, 'copiar chave');
  await go('#/perfil');
  ok((await page.locator('main').textContent()).includes('Plano Free'), 'Premium NÃO liberado ao copiar/clicar');

  // logout e login
  await page.click('#logout'); await page.waitForTimeout(200);
  await go('#/entrar'); await page.fill('input[name=email]', email); await page.fill('input[name=password]', 'errada-123');
  await page.click('#auth button'); await page.waitForTimeout(600);
  ok((await page.locator('#auth-msg').textContent()).includes('incorretos'), 'login com senha errada');
  await page.fill('input[name=password]', 'senha-forte-123'); await page.click('#auth button'); await page.waitForTimeout(800);
  ok(page.url().includes('#/perfil'), 'login');

  // comparador
  await go('#/comparar?ids=iphone-11,pixel-3,galaxy-s10');
  ok(await page.locator('table.cmp thead th').count() === 3, 'free compara 2 aparelhos');

  // navegação mobile
  if (vp.name === 'mobile') {
    ok(await page.locator('.tabbar').isVisible(), 'barra mobile visível');
    await page.click('#burger'); await page.waitForTimeout(400);
    await page.click('#menu a[href="#/escola"]'); await page.waitForTimeout(300);
    ok(page.url().includes('#/escola'), 'menu mobile navega');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    ok(!overflow, 'sem rolagem horizontal no celular');
  }
  // links internos: todos apontam para rotas existentes
  await go('#/');
  const hrefs = await page.$$eval('a[href^="#/"]', (as) => [...new Set(as.map((a) => a.getAttribute('href')))]);
  for (const h of hrefs) { await go(h); ok(!(await page.locator('main').textContent()).includes('Esta página não existe'), `link quebrado ${h}`); }

  ok(errors.length === 0, `${vp.name} erros no console: ${errors.join(' | ')}`);
  await page.screenshot({ path: `${SHOTS}/ca-${vp.name}.png` });
  await page.close();
}
await browser.close();
console.log(`${passes} ok, ${fails} falhas`);
process.exit(fails ? 1 : 0);
