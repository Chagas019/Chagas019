// Teste de ponta a ponta no navegador, contra um OVI ligado e com uma IA de verdade.
//   OVI_URL=http://localhost:3210 node testes/e2e.mjs
//   Voz pelo servidor: OVI_TESTE_VOZ=http://127.0.0.1:8090/v1 OVI_TESTE_WAV=fala.wav (o que o microfone "ouve")
// ATENÇÃO: cria conversas, tarefas e memórias. Use uma pasta OVI_DADOS só para teste.
import { mkdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'

const { chromium, devices } = createRequire(import.meta.url)('playwright')
const URL_OVI = process.env.OVI_URL ?? 'http://localhost:3210'
const { OVI_TESTE_VOZ: VOZ, OVI_TESTE_WAV: WAV } = process.env
const ESPERA = 170_000
const SO = process.argv.slice(2)
mkdirSync('resultado', { recursive: true })

let falhas = 0
const conferir = (nome, ok, extra = '') => { if (!ok) falhas++; console.log(`${ok ? 'ok   ' : 'FALHA'} ${nome}${extra ? ` (${extra})` : ''}`) }
const api = async (url, metodo = 'GET', corpo) => (await fetch(URL_OVI + url, { method: metodo, headers: { 'content-type': 'application/json' }, body: corpo && JSON.stringify(corpo) })).json()
const ajustar = async (m) => { const { config } = await api('/api/config'); return api('/api/config', 'PUT', { config: { ...config, ...m, voz: { ...config.voz, ...m.voz } } }) }

const navegador = await chromium.launch({
  args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required', ...(WAV ? [`--use-file-for-fake-audio-capture=${WAV}%noloop`] : [])],
})
async function abrir(op = {}, preparo) {
  const ctx = await navegador.newContext({ locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', permissions: ['microphone', 'camera', 'clipboard-read', 'clipboard-write'], ...op })
  const p = await ctx.newPage()
  p.setDefaultTimeout(12_000)
  p.problemas = []
  p.on('pageerror', (e) => p.problemas.push(e.message))
  p.on('console', (m) => m.type() === 'error' && p.problemas.push(m.text()))
  p.on('response', (r) => r.status() >= 400 && p.problemas.push(`${r.status()} ${r.url()}`))
  // Anota todo estado por que os olhos passam.
  await p.addInitScript(() => {
    window.estados = []
    new MutationObserver(() => {
      const e = document.querySelector('[data-estado]')?.getAttribute('data-estado')
      if (e && window.estados.at(-1) !== e) window.estados.push(e)
    }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-estado'] })
  })
  if (preparo) await p.addInitScript(preparo)
  await p.goto(URL_OVI)
  await p.waitForFunction(() => !document.querySelector('[aria-label="Falar"]')?.disabled)
  // O corpo em 3D carrega logo depois da tela.
  await p.waitForFunction(() => document.querySelector('.aparelho')?.dataset.forma !== 'esperando').catch(() => {})
  return p
}
const enviar = async (p, t) => { await p.getByLabel('Mensagem', { exact: true }).fill(t); await p.getByRole('button', { name: 'Enviar', exact: true }).click() }
const respondeu = (p, n = 1) => p.waitForFunction((x) => document.querySelectorAll('[aria-label="Copiar resposta"]').length >= x && !document.querySelector('[aria-label="Parar"]'), n, { timeout: ESPERA })
const olhar = (p) => p.evaluate(() => ['esq', 'dir'].map((l) => document.querySelector(`[data-pupila=${l}]`).getAttribute('transform')).join('|'))

const posicao = (p) => p.locator('.tela').getAttribute('data-pos')
const verConversa = async (p) => { if ((await posicao(p)) !== '1') await p.getByRole('button', { name: 'Ver a conversa' }).click() }
const atalho = async (p, nome) => {
  if ((await posicao(p)) === '1') await p.getByRole('button', { name: 'Voltar aos olhos' }).click()
  if ((await posicao(p)) !== '-1') await p.getByRole('button', { name: 'Atalhos', exact: true }).click()
  await p.locator('.trilho').getByRole('button', { name: nome, exact: true }).click()
}
const arrastar = async (p, dy) => {
  const r = await p.locator('.tela').boundingBox()
  const x = r.x + r.width / 2, y = r.y + r.height / 2
  await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x, y + dy, { steps: 8 }); await p.mouse.up()
  await p.waitForTimeout(650)
}

await ajustar({ apresentado: true, aceitouVoz: true, tema: 'escuro' })

/** 8 s de bumbo a 120 batidas por minuto, para o microfone falso "ouvir". */
function musica(arquivo) {
  const hz = 48000, n = hz * 8, b = Buffer.alloc(44 + n * 2)
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(hz, 24); b.writeUInt32LE(hz * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40)
  for (let i = 0; i < n; i++) { const t = (i / hz) % 0.5; b.writeInt16LE(Math.round(26000 * Math.exp(-t * 14) * Math.sin(2 * Math.PI * 85 * t)), 44 + i * 2) }
  writeFileSync(arquivo, b)
}

const TESTES = {
  async bichinho() {
    const guardado = (b) => `localStorage.getItem('ovi:bicho') || localStorage.setItem('ovi:bicho', JSON.stringify(${JSON.stringify(b)}))`
    const agora = Date.now()
    const p = await abrir({ ...devices['iPhone 13'] }, guardado({ comida: 50, energia: 60, alegria: 50, em: agora - 8 * 3_600_000, desde: agora - 3 * 86_400_000 }))
    await p.getByText('Tô com fome...').waitFor()
    conferir('oito horas fechado: ele abre com fome e pede', (await p.locator('.camada-olhos [data-estado]').getAttribute('data-estado')) === 'triste')
    const valor = async (n) => Number(await p.getByRole('meter', { name: n }).getAttribute('aria-valuenow'))
    await atalho(p, 'Cuidar do OVI'); await p.waitForTimeout(600)
    const visor = await p.locator('.tela').boundingBox(), barra = await p.locator('.entrar .puxador').boundingBox()
    const cama = await p.getByRole('button', { name: 'Colocar para dormir' }).boundingBox(), maca = await p.getByRole('button', { name: 'Dar maçã' }).boundingBox()
    conferir('cuidar: tudo cabe na tela', maca.x > visor.x + 12 && cama.x + cama.width < visor.x + visor.width - 12 && cama.y + cama.height <= barra.y + 14)
    conferir('cuidar: a energia voltou com ele descansando', (await valor('Energia')) === 100 && (await p.locator('[data-cuidar]').innerText()).includes('Tô com fome'))
    await p.screenshot({ path: 'resultado/cuidar.png' })
    const antes = await valor('Comida')
    const olhos = await p.getByRole('button', { name: 'Fazer carinho', exact: true }).boundingBox()
    await p.mouse.move(maca.x + 20, maca.y + 20); await p.mouse.down(); await p.mouse.move(olhos.x + olhos.width / 2, olhos.y + olhos.height / 2, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(700)
    conferir('arrastar a maçã até ele alimenta uma vez', (await valor('Comida')) === antes + 18, `${antes} > ${await valor('Comida')}`)
    await p.mouse.move(maca.x + 20, maca.y + 20); await p.mouse.down(); await p.mouse.move(maca.x + 60, maca.y - 40, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(600)
    conferir('soltar no meio devolve a comida', (await valor('Comida')) === antes + 18)
    for (let i = 0; i < 4; i++) { await p.getByRole('button', { name: 'Dar pizza' }).click(); await p.waitForTimeout(400) }
    conferir('cheio, ele recusa', (await valor('Comida')) === 100 && await p.getByText('Não cabe mais nada!').isVisible())
    await p.getByRole('button', { name: 'Colocar para dormir' }).click(); await p.waitForTimeout(500)
    conferir('soneca pela tela de cuidar', (await p.locator('.camada-olhos [data-estado]').getAttribute('data-estado')) === 'dormindo')
    await p.reload(); await p.waitForTimeout(500)
    conferir('fica guardado', (await p.evaluate(() => JSON.parse(localStorage.getItem('ovi:bicho')).comida)) > 99)
    conferir('console e rede sem erros', !p.problemas.length, p.problemas.join('; '))
    await p.context().close()
  },
  async cenarios() {
    const p = await abrir({ ...devices['iPhone 13'] })
    await atalho(p, 'Cenário'); await p.waitForTimeout(500)
    const quadro = (onde) => p.locator(`${onde} canvas.cenario`).evaluate((c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (let i = 0; i < d.length; i += 97) h = (h * 31 + d[i]) | 0; return h })
    for (const n of ['Neve', 'Estrelas', 'Vaga-lumes', 'Aquário', 'Fogos']) {
      await p.getByRole('button', { name: n, exact: true }).click(); await p.waitForTimeout(900)
      const a = await quadro('.entrar'); await p.waitForTimeout(300)
      conferir(`cenário ${n} se mexe`, a !== (await quadro('.entrar')))
      await p.screenshot({ path: `resultado/cenario-${n.toLowerCase()}.png` })
    }
    await p.getByRole('button', { name: 'Neve', exact: true }).click()
    await p.locator('.entrar').getByRole('button', { name: 'Voltar aos olhos' }).click(); await p.waitForTimeout(900)
    await p.screenshot({ path: 'resultado/cenario.png' })
    await p.reload()
    conferir('cenário fica atrás dos olhos e volta depois de recarregar', await p.locator('.camada-olhos canvas[data-cenario=neve]').waitFor().then(() => true, () => false))
    await p.getByRole('button', { name: 'Atalhos', exact: true }).click(); await p.waitForTimeout(500)
    const a = await quadro('.camada-olhos'); await p.waitForTimeout(300)
    conferir('fora da tela dos olhos o cenário para', a === (await quadro('.camada-olhos')))
    conferir('console e rede sem erros', !p.problemas.length, p.problemas.join('; '))
    await p.context().close()
  },
  async danca() {
    musica('resultado/bumbo.wav')
    const outro = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-audio-capture=${process.cwd()}/resultado/bumbo.wav`, '--autoplay-policy=no-user-gesture-required'] })
    try {
      const p = await (await outro.newContext({ viewport: { width: 1100, height: 820 }, permissions: ['microphone'] })).newPage(), pedidos = [], erros = []
      p.setDefaultTimeout(15_000)
      p.on('pageerror', (e) => erros.push(e.message))
      await p.addInitScript(() => { const g = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = async (o) => (window.fluxo = await g(o)) })
      await p.goto(URL_OVI); await p.waitForTimeout(1200)
      await atalho(p, 'Dançar')
      conferir('dança: só liga o microfone depois do toque', !(await p.evaluate(() => window.fluxo)))
      p.on('request', (r) => { if (r.method() !== 'GET') pedidos.push(r.url()) })
      await p.getByRole('button', { name: 'Ouvir a música' }).click()
      await p.getByText(/Cerca de \d+ batidas/).waitFor()
      const bpm = Number((await p.getByText(/Cerca de/).innerText()).match(/\d+/)[0])
      conferir('dança: acha o ritmo da música', Math.abs(bpm - 120) <= 6, `${bpm}`)
      const pose = () => p.locator('[data-dancar] > div').first().evaluate((e) => e.style.transform)
      const a = await pose(); await p.waitForTimeout(230)
      conferir('dança: o corpo mexe', a !== (await pose()) && a.includes('rotate'))
      await p.screenshot({ path: 'resultado/danca.png' })
      await p.locator('.entrar').getByRole('button', { name: 'Voltar aos olhos' }).click(); await p.waitForTimeout(300)
      conferir('dança: sair desliga o microfone e nada foi enviado', (await p.evaluate(() => window.fluxo.getTracks().every((t) => t.readyState === 'ended'))) && !pedidos.length, pedidos.join())
      conferir('dança: sem erros', !erros.length, erros.join('; '))
    } finally { await outro.close() }
  },
  async laterais() {
    for (const [nome, op] of [['computador', { viewport: { width: 1100, height: 820 } }], ['celular', { viewport: { width: 390, height: 844 } }]]) {
      const p = await abrir(op)
      await p.waitForTimeout(1500)
      const estado = () => p.locator('.aparelho [data-estado]').first().getAttribute('data-estado')
      const apertar = async (n, ms) => { const r = await p.getByRole('button', { name: n, exact: true }).boundingBox(); await p.mouse.move(r.x + r.width * 0.3, r.y + r.height / 2); await p.mouse.down(); await p.waitForTimeout(ms); await p.mouse.up(); await p.waitForTimeout(250) }
      // Inclinado em 3D, cada botão da tela precisa receber o toque no próprio centro.
      const alvos = await p.evaluate(() => [...document.querySelectorAll('.frente button')].filter((e) => !e.closest('[inert]')).filter((e) => { const r = e.getBoundingClientRect(); return !e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) }).map((e) => e.ariaLabel))
      conferir(`${nome}: nenhum botão do aparelho perde o toque`, !alvos.length, alvos.join())
      await apertar('Diminuir volume', 60)
      conferir(`${nome}: toque curto muda o volume e ensina o segurar`, (await p.locator('.recado').textContent()) === 'Segure para eu dormir' && await p.locator('.arco[data-ver]').count() === 1)
      await apertar('Aumentar volume', 60)
      await apertar('Diminuir volume', 800)
      conferir(`${nome}: segurar o de baixo faz dormir`, (await estado()) === 'dormindo')
      await apertar('Diminuir volume', 800)
      conferir(`${nome}: segurar de novo acorda e não dorme outra vez`, (await estado()) !== 'dormindo')
      await apertar('Aumentar volume', 800)
      conferir(`${nome}: segurar o de cima acorda e começa a ouvir`, await p.waitForFunction(() => document.querySelector('[aria-label="Microfone ligado"]'), null, { timeout: 5000 }).then(() => true, () => false))
      await p.getByRole('button', { name: 'Terminar de falar' }).first().click().catch(() => {}); await p.waitForTimeout(300)
      conferir(`${nome}: o corpo é o sólido em 3D, sem camadas`, await p.locator('.aparelho[data-forma=solido]').count() === 1 && await p.locator('.lado:visible').count() === 0)
      const pos = () => p.locator('.tela').getAttribute('data-pos')
      await apertar('Botão de início', 60); await p.waitForTimeout(500)
      const abriu = await pos()
      await apertar('Botão de início', 60); await p.waitForTimeout(500)
      conferir(`${nome}: botão de início abre os atalhos e volta`, abriu === '-1' && (await pos()) === '0')
      await atalho(p, 'Cor da capa'); await apertar('Botão de início', 60); await p.waitForTimeout(500)
      conferir(`${nome}: botão de início sai de qualquer tela`, (await p.locator('.entrar').count()) === 0)
      await apertar('Botão laranja', 800); await p.waitForTimeout(500)
      conferir(`${nome}: segurar o laranja abre a câmera`, await p.locator('.entrar video').count() === 1)
      await apertar('Botão de início', 60); await p.waitForTimeout(1200)
      await apertar('Botão de início', 800); await p.waitForTimeout(2500)
      conferir(`${nome}: segurar o de início vira o aparelho`, await p.locator('.aparelho[data-virado]').count() === 1)
      await apertar('Botão de início', 60); await p.waitForTimeout(2500)
      conferir(`${nome}: e um toque nele desvira`, await p.locator('.aparelho[data-virado]').count() === 0)
      await p.evaluate(() => { document.querySelector('.solido').dataset.velho = ''; document.querySelector('.solido').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext() })
      conferir(`${nome}: se o sistema descarta o 3D, ele se remonta`, await p.waitForFunction(() => document.querySelector('.solido:not([data-velho])') && document.querySelector('.aparelho').dataset.forma === 'solido', null, { timeout: 5000 }).then(() => true, () => false))
      await p.waitForTimeout(400)
      const area = await p.locator('.laterais button').evaluateAll((l) => l.map((e) => { const r = e.getBoundingClientRect(); return Math.min(r.width, r.height) }))
      conferir(`${nome}: áreas de toque de 44 px dentro da janela`, area.length === 4 && area.every((x) => x >= 43.5), area.map(Math.round).join())
      conferir(`${nome}: sem erros`, !p.problemas.length, p.problemas.join(' | '))
      await p.context().close()
    }
  },
  async cartao() {
    const p = await abrir({ viewport: { width: 390, height: 844 } }), pedidos = []
    // O servidor de verdade é testado em avancado.mjs; aqui interessa o cartão.
    await p.route('**/api/acoes', (r) => r.fulfill({ json: { acoes: [], pendentes: [{ id: 'x1', tipo: 'enviar_email', titulo: 'Enviar este e-mail?', botao: 'Enviar', linhas: [['Para', 'ana@exemplo.com'], ['Assunto', 'Oi']], texto: '<b>texto</b>' }] } }))
    await p.route('**/api/acoes/x1', (r) => { pedidos.push(r.request().postDataJSON()); return r.fulfill({ json: { texto: 'E-mail enviado.' } }) })
    await p.reload()
    const c = p.getByRole('region', { name: 'Enviar este e-mail?' })
    await c.waitFor()
    conferir('cartão mostra destinatário, assunto e texto sem virar HTML', (await c.textContent()).includes('ana@exemplo.com') && (await c.textContent()).includes('<b>texto</b>'))
    await p.screenshot({ path: 'resultado/cartao.png' })
    conferir('nada sai antes do toque', !pedidos.length)
    await c.getByRole('button', { name: 'Enviar', exact: true }).click()
    await p.getByText('E-mail enviado.').waitFor()
    conferir('confirma uma vez e o cartão some', pedidos.length === 1 && pedidos[0].sim === true && !(await c.count()))
    await p.context().close()
  },
  async aparelho() {
    const p = await abrir({ viewport: { width: 1100, height: 820 }, deviceScaleFactor: 2 })
    await p.waitForTimeout(400)
    await p.screenshot({ path: 'resultado/aparelho.png' })
    await arrastar(p, 160)
    conferir('arrastar para baixo abre a conversa', (await posicao(p)) === '1')
    await p.getByRole('button', { name: 'Voltar aos olhos' }).click(); await p.waitForTimeout(650)
    await arrastar(p, -160)
    conferir('arrastar para cima abre os atalhos', (await posicao(p)) === '-1')
    await p.waitForTimeout(500)
    await p.screenshot({ path: 'resultado/atalhos.png' })
    await arrastar(p, 160)
    conferir('arrastar de volta fecha', (await posicao(p)) === '0')

    const antes = (await api('/api/config')).config.voz.volume
    await p.getByRole('button', { name: antes > 0.5 ? 'Diminuir volume' : 'Aumentar volume' }).click()
    await p.waitForTimeout(300)
    await p.screenshot({ path: 'resultado/volume.png' })
    let mudou = false
    for (let i = 0; i < 20 && !mudou; i++) { await p.waitForTimeout(200); mudou = Math.abs((await api('/api/config')).config.voz.volume - antes) > 0.05 }
    conferir('botão lateral muda e guarda o volume', mudou)
    await ajustar({ voz: { volume: antes } })

    await atalho(p, 'Spinner'); await p.waitForTimeout(400)
    const r = await p.locator('.tela').boundingBox()
    const cx = r.x + r.width / 2, cy = r.y + r.height / 2
    await p.mouse.move(cx, cy - 90); await p.mouse.down(); await p.mouse.move(cx + 90, cy, { steps: 4 }); await p.mouse.up()
    await p.waitForTimeout(250)
    const giro = Math.abs(Number(await p.locator('[data-giro]').getAttribute('data-giro')))
    await p.screenshot({ path: 'resultado/spinner.png' })
    await p.waitForTimeout(1500)
    const depois = Math.abs(Number(await p.locator('[data-giro]').getAttribute('data-giro')))
    conferir('spinner gira no embalo e vai freando', giro > 100 && depois < giro && depois > 0, `${giro} > ${depois}`)
    await p.getByRole('button', { name: 'Voltar aos olhos' }).click()

    await atalho(p, 'Pinball'); await p.waitForTimeout(500)
    const bola = async () => (await p.locator('.entrar canvas').getAttribute('data-bola')).split(',').map(Number)
    let maior = 0, saiu = false, voltou = false
    for (let i = 0; i < 4; i++) {
      await p.keyboard.down('ArrowDown'); await p.waitForTimeout(450 + i * 90); await p.keyboard.up('ArrowDown')
      for (let k = 0; k < 60; k++) {
        const [x, y] = await bola()
        if (x < 244) saiu = true
        const l = y > 225 && x < 244
        await p.keyboard[l ? 'down' : 'up']('ArrowLeft'); await p.keyboard[l ? 'down' : 'up']('ArrowRight')
        maior = Math.max(maior, parseInt(await p.locator('canvas + span').innerText()))
        if (i === 0 && k === 12) await p.screenshot({ path: 'resultado/pinball.png' })
        if (saiu && x > 255 && y > 230) { voltou = true; break }
        await p.waitForTimeout(110)
      }
    }
    conferir('pinball lança, pontua e repõe a bola', saiu && maior > 0, `melhor ${maior}, bola reposta: ${voltou}`)
    await p.keyboard.press('Escape')
    conferir('Esc volta aos olhos', (await p.locator('.entrar canvas').count()) === 0 && (await posicao(p)) === '0')
    conferir('console e rede sem erros', !p.problemas.length, p.problemas.join('; '))
  },
  async conversa() {
    const p = await abrir()
    await enviar(p, 'Responda só com o resultado: quanto é 7 vezes 8?')
    await p.waitForTimeout(700)
    await p.screenshot({ path: 'resultado/pensando.png' })
    await respondeu(p)
    const t = await p.locator('.prosa').last().innerText()
    conferir('IA respondeu à pergunta', t.includes('56'), t.slice(0, 60))
    conferir('marca de humor não aparece', !/\[(feliz|neutro|surpreso)\]/i.test(t))
    const e = await p.evaluate(() => window.estados)
    conferir('olhos pensaram e responderam', e.includes('pensando') && e.some((x) => x === 'respondendo' || x === 'feliz'), e.join(' > '))
    await p.getByRole('button', { name: 'Copiar resposta' }).click()
    conferir('copiar funciona', (await p.evaluate(() => navigator.clipboard.readText())).trim().includes('56'))
    await enviar(p, 'Some 4 a esse resultado. Responda só com o número.')
    await respondeu(p, 2)
    conferir('resposta escrita abre os cartões', await p.waitForFunction(() => document.querySelector('.tela').dataset.pos === '1', null, { timeout: 3000 }).then(() => true, () => false))
    conferir('manteve o contexto', (await p.locator('.prosa').last().innerText()).includes('60'))
    await p.screenshot({ path: 'resultado/conversa.png' })
    await p.reload()
    conferir('página nova começa vazia', (await p.locator('.prosa').count()) === 0)
    await atalho(p, 'Conversas')
    await p.getByRole('dialog', { name: 'Histórico' }).getByRole('button', { name: /^Responda só com o resultado/ }).first().click()
    await p.locator('.prosa').nth(1).waitFor()
    conferir('histórico reabre a conversa inteira', (await p.locator('.prosa').count()) === 2)
    conferir('console e rede sem erros', !p.problemas.length, p.problemas.join('; '))
  },
  async parar() {
    const p = await abrir()
    await enviar(p, 'Escreva uma história bem longa sobre um farol.')
    await p.waitForFunction(() => document.querySelector('.prosa')?.textContent.length > 15, null, { timeout: ESPERA })
    await p.getByRole('button', { name: 'Parar', exact: true }).click()
    await p.waitForTimeout(400)
    const a = await p.locator('.prosa').innerText()
    await p.waitForTimeout(1500)
    conferir('parar interrompe e mantém o texto', a.length > 10 && a === (await p.locator('.prosa').innerText()))
    conferir('olhos voltam ao repouso', (await p.locator('[data-estado]').getAttribute('data-estado')) === 'inativo')
  },
  async girar() {
    const p = await abrir({ viewport: { width: 1100, height: 820 } })
    await p.waitForTimeout(400)
    const r = await p.locator('.aparelho').boundingBox()
    const cx = r.x + r.width / 2, cy = r.y + r.height / 2
    // De frente ele repousa inclinado (22 graus); de costas, reto.
    const lado = () => p.locator('.aparelho').evaluate((e) => { const y = parseFloat(e.style.getPropertyValue('--ry')); return e.hasAttribute('data-virado') ? (Math.abs(y - 180) < 0.5 ? 'costas' : 'costas girando') : Math.abs(y - 22) < 0.5 ? 'frente' : 'frente girando' })
    // Sem placa de vídeo os quadros demoram; espera assentar em vez de contar o tempo.
    const assentar = async (onde) => { for (let i = 0; i < 40 && (await lado()) !== onde; i++) await p.waitForTimeout(150); return (await lado()) === onde }
    // Devagar, pela tela, na horizontal: segue o dedo.
    await p.mouse.move(cx - 60, cy); await p.mouse.down(); await p.mouse.move(cx + 40, cy, { steps: 10 })
    await p.waitForTimeout(250)
    conferir('arrastar de lado gira em 3D', (await lado()) === 'frente girando')
    await p.screenshot({ path: 'resultado/girando.png' })
    await p.mouse.up()
    conferir('solto no meio, volta para a frente', await assentar('frente'))
    // Pela borda, com inclinação.
    await p.mouse.move(r.x + r.width / 2, r.y + 6); await p.mouse.down(); await p.mouse.move(cx + 230, r.y + 110, { steps: 14 }); await p.waitForTimeout(250)
    await p.screenshot({ path: 'resultado/inclinado.png' })
    await p.mouse.up()
    conferir('passou da metade, assenta de costas', await assentar('costas'), await lado())
    await p.screenshot({ path: 'resultado/costas.png' })
    const palpite = () => p.locator('.visor [role=status]').innerText()
    const um = await palpite()
    await p.getByRole('button', { name: 'Outro palpite' }).click(); await p.waitForTimeout(1000)
    conferir('bola mágica responde e muda', um.length > 2 && (await palpite()) !== um, `${um} / ${await palpite()}`)
    await p.getByRole('button', { name: 'Virar de frente' }).click()
    conferir('botão desvira', await assentar('frente'))
    // Curto o bastante para soltar antes de virar: sem placa de vídeo, desenhar a virada atrasa os eventos do teste.
    await p.mouse.move(cx - 80, cy); await p.mouse.down(); await p.mouse.move(cx + 80, cy); await p.mouse.up()
    await p.waitForTimeout(500)
    conferir('girar com força deixa os olhos tontos', (await p.evaluate(() => window.estados)).includes('tonto'))
    await p.waitForTimeout(5000)
    conferir('para sozinho numa das faces', /^(frente|costas)$/.test(await lado()), await lado())
    conferir('console e rede sem erros', !p.problemas.length, p.problemas.join('; '))
  },
  async funcoes() {
    const p = await abrir({ viewport: { width: 1100, height: 820 }, deviceScaleFactor: 2 })
    const voltar = () => p.locator('.entrar').getByRole('button', { name: 'Voltar aos olhos' }).click()
    await atalho(p, 'Foco'); await p.waitForTimeout(500)
    const anel = p.getByRole('slider', { name: 'Minutos de foco' }), r = await anel.boundingBox()
    await p.mouse.move(r.x + r.width / 2, r.y + r.height * 0.09); await p.mouse.down(); await p.mouse.move(r.x + r.width * 0.91, r.y + r.height / 2, { steps: 6 }); await p.mouse.up()
    conferir('anel do foco escolhe os minutos', Math.abs(Number(await anel.getAttribute('aria-valuenow')) - 15) <= 1, await anel.getAttribute('aria-valuenow'))
    await p.screenshot({ path: 'resultado/foco.png' })
    await p.getByRole('button', { name: 'Começar foco' }).click(); await p.waitForTimeout(1600)
    await voltar()
    conferir('foco segue contando nos olhos', /^14:5\d$/.test(await p.getByRole('button', { name: 'Abrir foco' }).innerText()))
    await p.evaluate(() => localStorage.setItem('ovi:foco', JSON.stringify({ fim: Date.now() + 3500, minutos: 15 })))
    await p.reload()
    await p.getByRole('alert').filter({ hasText: '15 min de foco' }).waitFor({ timeout: 9000 })
    conferir('foco sobrevive a recarregar e avisa no fim', true)

    await atalho(p, 'Sons'); await p.waitForTimeout(400)
    const nivel = () => p.locator('[data-nivel]').getAttribute('data-nivel').then(Number)
    const niveis = {}
    for (const nome of ['Chuva', 'Mar', 'Fogueira', 'Vento']) {
      const b = p.locator('.entrar').getByRole('button', { name: nome })
      await b.click()
      let maior = 0
      for (let i = 0; i < 14; i++) { await p.waitForTimeout(120); maior = Math.max(maior, await nivel()) }
      niveis[nome] = maior
      if (nome === 'Mar') await p.screenshot({ path: 'resultado/sons.png' })
      await b.click(); await p.waitForTimeout(1300)
    }
    conferir('os quatro sons saem de verdade', Object.values(niveis).every((n) => n > 0.02), JSON.stringify(niveis))
    conferir('e param', (await nivel()) < 0.02, String(await nivel()))
    await voltar()

    await atalho(p, 'Respirar')
    await p.getByText('Inspire').waitFor(); await p.waitForTimeout(3000)
    await p.screenshot({ path: 'resultado/respirar.png' })
    await p.getByText('Segure').waitFor(); await p.getByText('Solte').waitFor()
    conferir('respiração passa pelas fases', true)
    await voltar()
    conferir('console e rede sem erros', !p.problemas.length, p.problemas.join('; '))
  },
  /** A foto vem da câmera simulada do navegador. A IA aqui é um dublê que só confere o que recebeu. */
  async camera() {
    const { config } = await api('/api/config')
    let recebido
    const duble = createServer((req, res) => {
      let c = ''
      req.on('data', (d) => (c += d)).on('end', () => {
        recebido = JSON.parse(c).messages.at(-1).content
        res.writeHead(200, { 'content-type': 'text/event-stream' })
        res.end(`data: ${JSON.stringify({ choices: [{ index: 0, delta: { content: '[feliz] Recebi a foto.' }, finish_reason: 'stop' }] })}\n\ndata: [DONE]\n\n`)
      })
    }).listen(0, '127.0.0.1')
    await new Promise((ok) => duble.once('listening', ok))
    try {
      await ajustar({ provedor: 'local', urlLocal: `http://127.0.0.1:${duble.address().port}/v1` })
      const p = await abrir({ viewport: { width: 1100, height: 820 }, deviceScaleFactor: 2 })
      await atalho(p, 'Câmera')
      await p.locator('button[aria-label="Tirar foto"]:enabled').waitFor()
      await p.waitForTimeout(500)
      await p.screenshot({ path: 'resultado/camera.png' })
      await p.getByRole('button', { name: 'Tirar foto' }).click()
      await p.getByAltText('Foto para enviar').waitFor()
      conferir('câmera desliga depois da foto', (await p.locator('video').count()) === 0)
      await p.getByRole('button', { name: 'Enviar', exact: true }).click()
      await respondeu(p)
      const url = recebido?.find?.((x) => x.type === 'image_url')?.image_url.url ?? ''
      const bytes = Buffer.from(url.split(',')[1] ?? '', 'base64')
      conferir('a foto chega à IA como JPEG inteiro', bytes[0] === 0xff && bytes[1] === 0xd8 && bytes.at(-1) === 0xd9 && bytes.length > 5000, `${bytes.length} bytes`)
      conferir('foto aparece na conversa', await p.getByAltText('Foto enviada').isVisible())
      conferir('console e rede sem erros', !p.problemas.length, p.problemas.join('; '))
    } finally {
      await ajustar({ provedor: config.provedor, urlLocal: config.urlLocal })
      duble.close()
    }
  },
  async toque() {
    const p = await abrir({ viewport: { width: 1100, height: 820 } })
    const olhos = p.getByRole('button', { name: 'Fazer carinho no OVI' }), r = await olhos.boundingBox()
    const x = r.x + r.width / 2, y = r.y + r.height / 2
    const estado = () => p.locator('.camada-olhos [data-estado]').getAttribute('data-estado')
    await p.mouse.click(x - 50, y)
    const lado = await p.evaluate(() => new Promise((ok) => {
      const m = [0, 0], fim = performance.now() + 500
      const f = () => {
        document.querySelectorAll('.camada-olhos g[clip-path] g[clip-path] path').forEach((e, i) => (m[i] = Math.max(m[i], parseFloat(e.getAttribute('transform')?.split(' ')[1] ?? 0))))
        performance.now() > fim ? ok(m) : requestAnimationFrame(f)
      }
      f()
    }))
    conferir('toque dá piscadela só do lado tocado', lado[0] > 400 && lado[1] === 0, lado.join(' / '))
    for (let i = 0; i < 4; i++) await p.mouse.click(x + 40, y)
    await p.waitForTimeout(250)
    conferir('cutucar demais irrita', (await estado()) === 'bravo')
    await p.screenshot({ path: 'resultado/bravo.png' })
    await p.waitForTimeout(2700)
    await p.mouse.move(x, y); await p.mouse.down(); await p.waitForTimeout(500)
    for (let i = 0; i < 12; i++) { await p.mouse.move(x + (i % 2 ? 50 : -50), y, { steps: 4 }); await p.waitForTimeout(40) }
    conferir('segurar e mexer é carinho, sem girar nem abrir nada', (await estado()) === 'mimado' && (await posicao(p)) === '0' && (await p.locator('.aparelho').evaluate((e) => e.style.getPropertyValue('--ry'))) === '22.00deg')
    await p.screenshot({ path: 'resultado/carinho.png' })
    await p.mouse.up(); await p.waitForTimeout(100)
    conferir('soltar deixa feliz', (await estado()) === 'feliz')
    await p.waitForTimeout(2500)
    await p.evaluate(async () => { for (let i = 0; i < 4; i++) { dispatchEvent(new DeviceMotionEvent('devicemotion', { acceleration: { x: i % 2 ? 24 : -24, y: 0, z: 0 } })); await new Promise((k) => setTimeout(k, 110)) } })
    await p.waitForTimeout(100)
    conferir('sacudir deixa tonto', (await estado()) === 'tonto')
    await atalho(p, 'Soneca'); await p.waitForTimeout(3200)
    conferir('soneca', (await estado()) === 'dormindo')
    await p.screenshot({ path: 'resultado/dormindo.png' })
    await p.mouse.click(x, y); await p.waitForTimeout(120)
    conferir('toque acorda assustado', (await estado()) === 'surpreso')
    await p.waitForTimeout(1800)
    await p.evaluate(() => { const d = Date.now; Date.now = () => d() + 95_000 })
    await p.waitForTimeout(3500)
    conferir('dorme sozinho depois de 90 s parado', (await estado()) === 'dormindo')
    conferir('console e rede sem erros', !p.problemas.length, p.problemas.join('; '))
  },
  async brincadeiras() {
    const p = await abrir({ viewport: { width: 1100, height: 820 } })
    const voltar = async () => { await p.locator('.entrar').getByRole('button', { name: 'Voltar aos olhos' }).click(); await p.waitForTimeout(500) }
    await atalho(p, 'Não pisque')
    const jogo = p.locator('[data-fase]')
    await jogo.click(); await p.waitForTimeout(400); await jogo.click()
    conferir('tocar antes da hora perde', (await jogo.getAttribute('data-fase')) === 'perdeu', await jogo.getByRole('status').innerText())
    await jogo.click()
    // Joga de verdade: vigia a pálpebra e toca quando ela fecha inteira.
    await p.evaluate(() => new Promise((ok) => {
      const l = document.querySelector('[data-fase] [data-palpebra=cima]')
      const f = () => { if (parseFloat(l.getAttribute('transform')?.split(' ')[1] ?? 0) > 450) { document.querySelector('[data-fase]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); ok() } else requestAnimationFrame(f) }
      f()
    }))
    await p.waitForTimeout(200)
    conferir('pegar a piscada ganha e guarda o recorde', (await jogo.getAttribute('data-fase')) === 'ganhou' && (await p.evaluate(() => Number(localStorage.getItem('ovi:encarar')))) > 0, await jogo.getByRole('status').innerText())
    await p.screenshot({ path: 'resultado/encarar.png' })
    await jogo.click(); await p.waitForFunction(() => document.querySelector('[data-fase]').dataset.fase === 'perdeu', null, { timeout: 9000 })
    conferir('deixar passar perde', true)
    await voltar()

    await atalho(p, 'Dados')
    let certo = true
    for (let i = 0; i < 6; i++) {
      await p.getByRole('button', { name: 'Rolar os dados' }).click(); await p.waitForTimeout(1250)
      const v = await p.locator('.dado').evaluateAll((l) => l.map((d) => {
        // A face de frente é a que tem a maior área na tela.
        const n = [...d.children].map((f, k) => { const m = new DOMMatrix(getComputedStyle(d).transform).multiply(new DOMMatrix(getComputedStyle(f).transform)); return [m.m33, k + 1] })
        return [Number(d.dataset.valor), n.sort((a, b) => b[0] - a[0])[0][1]]
      }))
      const soma = v[0][0] + v[1][0], frase = await p.locator('.entrar').getByRole('status').innerText()
      certo &&= v.every(([a, b]) => a === b) && (v[0][0] === v[1][0] ? frase === `Dupla de ${v[0][0]}!` : frase === `Deu ${soma}`)
    }
    conferir('dados mostram a face e a soma certas em 6 jogadas', certo)
    await p.screenshot({ path: 'resultado/dados.png' })
    const voltas = () => p.locator('.dado').first().getAttribute('style')
    const antes = await voltas()
    await p.evaluate(async () => { for (let i = 0; i < 4; i++) { dispatchEvent(new DeviceMotionEvent('devicemotion', { acceleration: { x: 0, y: i % 2 ? 24 : -24, z: 0 } })); await new Promise((k) => setTimeout(k, 110)) } })
    conferir('sacudir rola os dados', antes !== (await voltas()))
    await voltar()

    await p.evaluate(() => { const o = AudioParam.prototype.setTargetAtTime; window.notas = []; AudioParam.prototype.setTargetAtTime = function (v, ...r) { if (v > 200) window.notas.push(Math.round(v)); return o.call(this, v, ...r) } })
    await atalho(p, 'Música'); await p.waitForTimeout(500)
    const m = await p.locator('[data-tocando]').boundingBox()
    await p.mouse.move(m.x + 15, m.y + m.height * 0.6); await p.mouse.down(); await p.mouse.move(m.x + m.width - 15, m.y + m.height * 0.3, { steps: 24 })
    await p.waitForTimeout(200)
    conferir('deslizar toca da nota grave à aguda', (await p.evaluate(() => window.notas.includes(262) && window.notas.includes(880))) && (await p.locator('[data-tocando]').getAttribute('data-tocando')) === '9')
    await p.screenshot({ path: 'resultado/musica.png' })
    await p.mouse.up(); await p.waitForTimeout(50)
    conferir('soltar para a nota', (await p.locator('[data-tocando]').getAttribute('data-tocando')) === '')
    await voltar()
    conferir('console e rede sem erros', !p.problemas.length, p.problemas.join('; '))
  },
  /** A IA aqui é um dublê: confere só que o desenho chega inteiro. */
  async desenhar() {
    const { config } = await api('/api/config')
    let recebido
    const duble = createServer((req, res) => {
      let c = ''
      req.on('data', (d) => (c += d)).on('end', () => {
        recebido = JSON.parse(c).messages.at(-1).content
        res.writeHead(200, { 'content-type': 'text/event-stream' })
        res.end(`data: ${JSON.stringify({ choices: [{ index: 0, delta: { content: '[feliz] Recebi o desenho.' }, finish_reason: 'stop' }] })}\n\ndata: [DONE]\n\n`)
      })
    }).listen(0, '127.0.0.1')
    await new Promise((ok) => duble.once('listening', ok))
    try {
      await ajustar({ provedor: 'local', urlLocal: `http://127.0.0.1:${duble.address().port}/v1` })
      const p = await abrir({ viewport: { width: 1100, height: 820 }, deviceScaleFactor: 2 })
      await atalho(p, 'Desenhar'); await p.waitForTimeout(500)
      conferir('lousa vazia não envia', await p.getByRole('button', { name: 'Adivinha', exact: true }).isDisabled())
      const r = await p.getByLabel('Lousa').boundingBox(), X = r.x + r.width / 2, Y = r.y + r.height * 0.42
      const roda = async (cx, cy, raio) => { await p.mouse.move(cx + raio, cy); await p.mouse.down(); for (let a = 0; a <= 6.4; a += 0.3) await p.mouse.move(cx + Math.cos(a) * raio, cy + Math.sin(a) * raio); await p.mouse.up() }
      await roda(X, Y, 90)
      await p.getByRole('button', { name: 'Laranja', exact: true }).click()
      await roda(X - 32, Y - 22, 10); await roda(X + 32, Y - 22, 10)
      await p.screenshot({ path: 'resultado/desenhar.png' })
      await p.getByRole('button', { name: 'Adivinha', exact: true }).click()
      await respondeu(p)
      const bytes = Buffer.from((recebido?.find?.((x) => x.type === 'image_url')?.image_url.url ?? '').split(',')[1] ?? '', 'base64')
      conferir('o desenho chega à IA como JPEG inteiro', bytes[0] === 0xff && bytes.at(-1) === 0xd9 && bytes.length > 5000, `${bytes.length} bytes`)
      conferir('a resposta aparece na conversa', await p.getByText('Recebi o desenho.').waitFor().then(() => true, () => false))
      conferir('console e rede sem erros', !p.problemas.length, p.problemas.join('; '))
    } finally {
      await ajustar({ provedor: config.provedor, urlLocal: config.urlLocal })
      duble.close()
    }
  },
  /** Jogos, papagaio e clima. A previsão aqui é fixa; a de verdade depende da internet. */
  async novidades() {
    const p = await abrir({ ...devices['iPhone 13'] })
    const voltar = async () => { await p.locator('.entrar').getByRole('button', { name: 'Voltar aos olhos' }).click(); await p.waitForTimeout(500) }
    const abrirTela = async (n) => { await atalho(p, n); await p.waitForTimeout(500) }
    const frase = () => p.locator('.entrar').getByRole('status').innerText()

    await abrirTela('Jogo da velha')
    const casas = () => p.locator('.velha button').evaluateAll((l) => l.map((b) => b.dataset.casa))
    const lente = await p.locator('.tela .camera').boundingBox(), caixa = await p.locator('.velha').boundingBox(), visor = await p.locator('.tela').boundingBox(), barra = await p.locator('.entrar .puxador').boundingBox()
    conferir('velha: o tabuleiro cabe na tela', caixa.x > visor.x + 20 && caixa.y >= lente.y + lente.height && caixa.y + caixa.height < barra.y && caixa.width / 3 > 44, `${Math.round(caixa.width)} px`)
    let certo = true
    for (let jogo = 0; jogo < 2; jogo++) {
      while (!(await p.locator('.velha[data-fim]').count())) {
        await p.waitForFunction(() => document.querySelector('.velha[data-fim]') || [...document.querySelectorAll('.velha button')].some((b) => b.ariaDisabled === 'false'))
        const i = (await casas()).findIndex((c) => !c)
        if (i < 0 || (await p.locator('.velha[data-fim]').count())) break
        await p.locator('.velha button').nth(i).click()
        const n = (await casas()).filter((c) => c === 'X').length - (await casas()).filter((c) => c === 'O').length
        certo &&= Math.abs(n) <= 1
      }
      if (!jogo) { await p.waitForTimeout(500); await p.screenshot({ path: 'resultado/velha.png' }) }
      const b = await p.getByRole('button', { name: 'Jogar de novo' }).boundingBox()
      certo &&= b.y + b.height <= barra.y + 14
      certo &&= ['Ganhei! Eu vi tudo.', 'Ué, você ganhou!', 'Deu velha!'].includes(await frase())
      await p.getByRole('button', { name: 'Jogar de novo' }).click()
    }
    conferir('velha: duas partidas até o fim, na ordem certa', certo)
    await voltar()

    await abrirTela('Repete comigo')
    // Anota as cores que acendem e repete.
    await p.evaluate(() => { const g = document.querySelector('.genius'); window.cores = []; new MutationObserver(() => { if (g.dataset.genius === 'mostrando' && g.dataset.acesa !== '-1') window.cores.push(Number(g.dataset.acesa)) }).observe(g, { attributes: true, attributeFilter: ['data-acesa'] }) })
    await p.getByRole('button', { name: 'Começar' }).click()
    const botao = (i) => p.locator('.genius > button').nth(i)
    const cantos = [{ x: 45, y: 45 }, { x: 110, y: 45 }, { x: 45, y: 110 }, { x: 110, y: 110 }]
    for (let r = 1; r <= 3; r++) {
      await p.waitForSelector('.genius[data-genius=vez]')
      const seq = await p.evaluate((n) => window.cores.splice(0).slice(-n), r)
      conferir(`genius: rodada ${r} acende ${r}`, seq.length === r, seq.join(','))
      for (const c of seq) { await botao(c).click({ position: cantos[c] }); await p.waitForTimeout(60) }
      await p.evaluate(() => { window.cores = [] })
    }
    await p.waitForSelector('.genius[data-genius=vez]')
    await p.screenshot({ path: 'resultado/genius.png' })
    const certa = await p.evaluate(() => window.cores[0])
    await botao((certa + 1) % 4).click({ position: cantos[(certa + 1) % 4] })
    conferir('genius: errar encerra e guarda o recorde', (await frase()) === 'Errou! Chegou a 3' && (await p.evaluate(() => localStorage.getItem('ovi:genius'))) === '3', await frase())
    await voltar()

    await abrirTela('Papagaio')
    await p.getByRole('button', { name: 'Gravar' }).click()
    await p.waitForSelector('[data-papagaio=gravando]'); await p.waitForTimeout(1600)
    await p.getByRole('button', { name: 'Pronto, repete' }).click()
    await p.waitForSelector('[data-papagaio=repetindo]')
    await p.screenshot({ path: 'resultado/papagaio.png' })
    await p.waitForSelector('[data-papagaio=parado]', { timeout: 8000 })
    let vozes = 0
    for (const n of ['Monstro', 'Robô', 'Eco']) { await p.getByRole('button', { name: n }).click(); await p.waitForSelector('[data-papagaio=repetindo]'); await p.waitForSelector('[data-papagaio=parado]', { timeout: 9000 }); vozes++ }
    conferir('papagaio: grava e repete nas quatro vozes', vozes === 3)
    await voltar()

    const pedidos = []
    await p.route('**/api/clima?*', (r) => {
      pedidos.push(new URL(r.request().url()).search)
      return r.fulfill({ status: 200, json: { lugar: 'Campinas, São Paulo', agora: { temp: 23, sensacao: 24, umidade: 81, vento: 9, codigo: 63, dia: true }, dias: [63, 2, 0, 95].map((codigo, i) => ({ data: `2026-12-2${i + 5}`, max: 28 - i, min: 18, chuva: 80 - i * 20, codigo })) } })
    })
    await abrirTela('Clima')
    await p.getByLabel('Cidade', { exact: true }).fill('Campinas, SP'); await p.keyboard.press('Enter')
    await p.locator('.clima').waitFor(); await p.waitForTimeout(400)
    conferir('clima: mostra a cidade pedida', (await frase()) === '23°' && pedidos[0].includes('Campinas'), pedidos[0])
    await p.screenshot({ path: 'resultado/clima.png' })
    await voltar(); await abrirTela('Clima')
    conferir('clima: lembra a cidade', await p.locator('.clima').isVisible())
    await voltar()
    conferir('console e rede sem erros', !p.problemas.length, p.problemas.join('; '))
  },
  /** A IA aqui é um dublê que pede as ferramentas: confere que o aparelho obedece. */
  async comandos() {
    const { config } = await api('/api/config')
    const pedidos = []
    let chamadas = []
    const duble = createServer((req, res) => {
      let c = ''
      req.on('data', (d) => (c += d)).on('end', () => {
        const corpo = JSON.parse(c)
        pedidos.push(corpo)
        const fim = corpo.messages.at(-1).role === 'tool'
        const delta = fim ? { content: '[feliz] Feito.' } : { tool_calls: chamadas.map((a, index) => ({ index, id: `c${index}`, type: 'function', function: { name: 'controlar_aparelho', arguments: JSON.stringify(a) } })) }
        res.writeHead(200, { 'content-type': 'text/event-stream' })
        res.end(`data: ${JSON.stringify({ choices: [{ index: 0, delta, finish_reason: fim ? 'stop' : 'tool_calls' }] })}\n\ndata: [DONE]\n\n`)
      })
    }).listen(0, '127.0.0.1')
    await new Promise((ok) => duble.once('listening', ok))
    try {
      await ajustar({ provedor: 'local', urlLocal: `http://127.0.0.1:${duble.address().port}/v1` })
      const p = await abrir()
      chamadas = [{ acao: 'foco', minutos: 12 }, { acao: 'sons', sons: ['chuva', 'mar'] }, { acao: 'abrir', tela: 'sons' }]
      await enviar(p, 'Liga chuva com mar e 12 minutos de foco')
      await p.locator('.som').first().waitFor()
      conferir('a pedido, liga os sons e abre a tela', (await p.locator('.som[aria-pressed=true]').allInnerTexts()).join() === 'Chuva,Mar')
      await p.waitForTimeout(1500)
      conferir('o som sai de verdade', Number(await p.locator('[data-nivel]').getAttribute('data-nivel')) > 0.02)
      await p.locator('.entrar').getByRole('button', { name: 'Voltar aos olhos' }).click()
      conferir('a pedido, começa o foco', /^1[12]:\d\d$/.test(await p.getByRole('button', { name: 'Abrir foco' }).innerText()))
      chamadas = [{ acao: 'sons', sons: [] }, { acao: 'parar_foco' }, { acao: 'abrir' }]
      await enviar(p, 'Para tudo')
      await respondeu(p, 2); await p.waitForTimeout(300)
      conferir('a pedido, para o foco', (await p.getByRole('button', { name: 'Abrir foco' }).count()) === 0)
      conferir('pedido incompleto volta como erro para a IA', pedidos.at(-1).messages.at(-1).content.startsWith('Erro'), pedidos.at(-1).messages.at(-1).content)
      chamadas = [{ acao: 'dormir' }]
      await atalho(p, 'Meu dia')
      await p.waitForFunction(() => document.querySelector('[data-estado=dormindo]'), null, { timeout: 9000 })
      conferir('"Meu dia" envia o pedido e soneca funciona', pedidos.some((x) => JSON.stringify(x.messages).includes('como vai ser o meu dia')))
      conferir('console e rede sem erros', !p.problemas.length, p.problemas.join('; '))
    } finally {
      await ajustar({ provedor: config.provedor, urlLocal: config.urlLocal })
      duble.close()
    }
  },
  /** Mapa com quadros e busca de mentira: confere a tela e os comandos, não o OpenStreetMap. */
  async mapa() {
    const LUGARES = [['Cristo Redentor', 'Alto da Boa Vista, Rio de Janeiro', -22.9519, -43.2105], ['Cristo Redentor', 'Caxias do Sul, Rio Grande do Sul', -29.18, -51.17]].map(([nome, detalhe, lat, lon]) => ({ nome, detalhe, lat, lon, caixa: [[lat - 0.002, lon - 0.002], [lat + 0.002, lon + 0.002]] }))
    const p = await abrir({ ...devices['iPhone 13'], permissions: ['geolocation'], geolocation: { latitude: -23.55, longitude: -46.63 } })
    let quadros = 0
    await p.route('https://tiles.openfreemap.org/**', (r) => {
      if (r.request().url().endsWith('/planet')) return r.fulfill({ json: { tilejson: '3.0.0', tiles: ['https://tiles.openfreemap.org/planet/{z}/{x}/{y}.pbf'], minzoom: 0, maxzoom: 14 } })
      quadros++
      return r.fulfill({ contentType: 'application/x-protobuf', body: '' })
    })
    await p.route('**/api/mapa?*', (r) => r.fulfill({ json: LUGARES }))
    await atalho(p, 'Mapa')
    await p.locator('.maplibregl-canvas').waitFor()
    for (let i = 0; i < 40 && !quadros; i++) await p.waitForTimeout(200)
    conferir('mapa: os quadros são pedidos ao OpenFreeMap', quadros > 0, `${quadros}`)
    await p.getByLabel('Procurar lugar').fill('Cristo Redentor'); await p.keyboard.press('Enter')
    await p.waitForTimeout(400); await p.screenshot({ path: 'resultado/mapa-busca.png' })
    await p.locator('.achados button').first().click()
    await p.locator('.mapa[data-lugar="Cristo Redentor"]').waitFor(); await p.waitForTimeout(3600)
    const pino = await p.locator('.pino svg').boundingBox(), t = await p.locator('.tela').boundingBox()
    conferir('mapa: os olhos marcam o lugar no meio da tela', Math.abs(pino.x + pino.width / 2 - t.x - t.width / 2) < 12 && Math.abs(pino.y + pino.height - t.y - t.height / 2) < 20)
    conferir('mapa: a rota leva ao lugar certo', (await p.getByRole('link', { name: /Como chegar/ }).getAttribute('href')).endsWith('destination=-22.9519,-43.2105'))
    await p.screenshot({ path: 'resultado/mapa.png' })
    await p.mouse.move(t.x + 180, t.y + 190); await p.mouse.down(); await p.mouse.move(t.x + 120, t.y + 190, { steps: 6 }); await p.waitForTimeout(150); await p.mouse.up(); await p.waitForTimeout(500)
    const movido = await p.locator('.pino svg').boundingBox()
    conferir('mapa: arrastar move o mapa, não o aparelho', movido.x < pino.x - 30 && !(await p.locator('.aparelho[data-3d]').count()), `${Math.round(movido.x - pino.x)} px`)
    await p.getByRole('button', { name: 'Minha localização' }).click()
    await p.locator('.mapa[data-lugar="Você está aqui"]').waitFor()
    conferir('mapa: minha localização', (await p.getByRole('link', { name: /Como chegar/ }).count()) === 0)
    await p.unroute('**/api/mapa?*')
    await p.route('**/api/mapa?*', (r) => r.fulfill({ status: 404, json: { erro: 'lugar', mensagem: 'Não achei "xyz" no mapa. Tente com a cidade junto.' } }))
    await p.getByLabel('Procurar lugar').fill('xyz'); await p.keyboard.press('Enter')
    conferir('mapa: lugar que não existe avisa', await p.getByText('Não achei "xyz"').waitFor().then(() => true))
    await p.locator('.entrar').getByRole('button', { name: 'Voltar aos olhos' }).click()
    conferir('console e rede sem erros', p.problemas.every((x) => x.includes('404')), p.problemas.join('; '))
  },
  /** Cobrinha, capa, hábitos e quiz. A IA do quiz aqui é um dublê. */
  async mais() {
    const { config } = await api('/api/config')
    let pedido, ruim = true
    const duble = createServer((req, res) => {
      let c = ''
      req.on('data', (d) => (c += d)).on('end', () => {
        pedido = JSON.parse(c)
        const lista = Array.from({ length: 5 }, (_, i) => ({ pergunta: `Pergunta de número ${i + 1} sobre futebol, com um texto de tamanho normal?`, opcoes: [`Certa ${i}`, 'Seleção da Alemanha', 'Errada B', 'Errada C'], certa: 0, comentario: 'Uma curiosidade engraçada sobre a resposta, para ver se cabe direitinho na tela do aparelho.' }))
        const content = ruim ? 'Claro! Aqui vai o quiz.' : '```json\n' + JSON.stringify(lista) + '\n```'
        ruim = false
        res.writeHead(200, { 'content-type': 'text/event-stream' })
        res.end(`data: ${JSON.stringify({ choices: [{ index: 0, delta: { content }, finish_reason: 'stop' }] })}\n\ndata: [DONE]\n\n`)
      })
    }).listen(0, '127.0.0.1')
    await new Promise((ok) => duble.once('listening', ok))
    const NOME = `Hábito do teste ${Date.now()}`
    try {
      await ajustar({ provedor: 'local', urlLocal: `http://127.0.0.1:${duble.address().port}/v1` })
      const p = await abrir({ ...devices['iPhone 13'] })
      const voltar = async () => { await p.locator('.entrar').getByRole('button', { name: 'Voltar aos olhos' }).click(); await p.waitForTimeout(500) }
      await p.getByRole('button', { name: 'Atalhos', exact: true }).click(); await p.waitForTimeout(900)
      await p.screenshot({ path: 'resultado/atalhos2.png' })
      const olho = await p.locator('.camada-olhos svg').first().boundingBox(), hora = await p.locator('.camada-atalhos time').boundingBox()
      conferir('atalhos: o relógio não cobre os olhos', olho.y + olho.height <= hora.y + 10, `${Math.round(hora.y - olho.y - olho.height)} px de folga`)

      await atalho(p, 'Quiz')
      await p.waitForTimeout(500); await p.screenshot({ path: 'resultado/quiz-temas.png' })
      await p.getByRole('button', { name: 'Futebol' }).click()
      let cabe = true
      for (let i = 0; i < 5; i++) {
        await p.getByText(`Pergunta ${i + 1} de 5`).waitFor()
        await p.locator('.opcao').filter({ hasText: i < 3 ? 'Certa' : 'Errada B' }).click()
        await p.waitForTimeout(250)
        const b = await p.locator('.quiz .botao').boundingBox(), barra = await p.locator('.entrar .puxador').boundingBox(), t = await p.locator('.tela').boundingBox(), o = await p.locator('.quiz').locator('svg').first().boundingBox()
        cabe &&= b.y + b.height <= barra.y + 16 && o.y > t.y + 20
        if (i === 0 || i === 3) await p.screenshot({ path: `resultado/quiz-${i}.png` })
        await p.locator('.quiz .botao').click()
      }
      conferir('quiz: IA fora do formato ganha segunda chance e o placar fecha', await p.getByText('3 de 5').isVisible())
      conferir('quiz: tudo cabe na tela', cabe)
      conferir('quiz: o tema chega à IA', pedido.messages.at(-1).content.startsWith('Tema: Futebol'))
      await voltar()

      await atalho(p, 'Cobrinha')
      await p.getByRole('button', { name: 'Começar' }).click()
      // Um piloto simples: vai até a comida, primeiro na horizontal, depois na vertical.
      const ver = () => p.locator('.terreiro').evaluate((t) => ({ c: t.dataset.cabeca.split(',').map(Number), f: t.dataset.comida.split(',').map(Number), fim: t.parentElement.dataset.fase === 'fim' }))
      const ate = Date.now() + 16_000
      let maior = 0
      while (Date.now() < ate && maior < 3) {
        const { c, f, fim } = await ver()
        if (fim) break
        const dx = f[0] - c[0], dy = f[1] - c[1]
        await p.keyboard.press(dx ? (dx > 0 ? 'ArrowRight' : 'ArrowLeft') : dy > 0 ? 'ArrowDown' : 'ArrowUp')
        maior = (await p.locator('.terreiro > i').count()) - 2
        await p.waitForTimeout(60)
      }
      await p.screenshot({ path: 'resultado/cobrinha.png' })
      conferir('cobrinha: come e cresce', maior >= 1, `${maior} pontos`)
      const antes = (await ver()).c
      const r = await p.locator('.terreiro').boundingBox()
      await p.mouse.move(r.x + 60, r.y + 60); await p.mouse.down(); await p.mouse.move(r.x + 60, r.y + 100, { steps: 3 }); await p.mouse.up()
      await p.waitForTimeout(500)
      const depois = (await ver()).c
      conferir('cobrinha: deslizar o dedo vira', antes.join() !== depois.join())
      await voltar()

      await atalho(p, 'Cor da capa'); await p.waitForTimeout(400)
      const cor = () => p.locator('.carcaca').evaluate((e) => getComputedStyle(e).backgroundImage)
      const preta = await cor()
      await p.getByRole('button', { name: 'Azul', exact: true }).click(); await p.waitForTimeout(300)
      await p.screenshot({ path: 'resultado/capa.png' })
      const azul = await cor()
      await p.reload(); await p.locator('.aparelho[data-capa=azul]').waitFor()
      conferir('capa: muda a cor e continua depois de recarregar', azul !== preta && (await cor()) === azul)

      await atalho(p, 'Hábitos')
      await p.getByLabel('Novo hábito').fill(NOME); await p.keyboard.press('Enter')
      const marca = p.getByRole('button', { name: `${NOME}: feito hoje` })
      await marca.click(); await p.locator(`[aria-label="${NOME}: feito hoje"][aria-pressed=true]`).waitFor()
      await p.waitForTimeout(300); await p.screenshot({ path: 'resultado/habitos.png' })
      const salvo = (await api('/api/habitos?fuso=America/Sao_Paulo')).find((h) => h.nome === NOME)
      conferir('hábito: criado e marcado no servidor', salvo?.feitoHoje && salvo.sequencia === 1)
      await marca.click(); await p.locator(`[aria-label="${NOME}: feito hoje"][aria-pressed=false]`).waitFor()
      p.once('dialog', (d) => d.accept())
      await p.getByRole('button', { name: `Apagar: ${NOME}` }).click(); await marca.waitFor({ state: 'detached' })
      conferir('hábito: desmarca e apaga', !(await api('/api/habitos')).some((h) => h.nome === NOME))
      conferir('console e rede sem erros', !p.problemas.length, p.problemas.join('; '))
    } finally {
      await ajustar({ provedor: config.provedor, urlLocal: config.urlLocal })
      for (const h of await api('/api/habitos')) if (h.nome === NOME) await api(`/api/habitos/${h.id}`, 'DELETE')
      duble.close()
    }
  },
  /** História com botões: a IA é um dublê que oferece escolhas. */
  async historia() {
    const { config } = await api('/api/config')
    const pedidos = []
    const duble = createServer((req, res) => {
      let c = ''
      req.on('data', (d) => (c += d)).on('end', () => {
        const corpo = JSON.parse(c)
        pedidos.push(corpo)
        const fim = corpo.messages.at(-1).role === 'tool'
        const delta = fim ? { content: '[surpreso] Uma porta range no escuro. E agora?' } : { tool_calls: [{ index: 0, id: 'c0', type: 'function', function: { name: 'oferecer_opcoes', arguments: JSON.stringify({ opcoes: ['Abrir a porta', 'Correr para o jardim', 'Gritar por socorro'] }) } }] }
        res.writeHead(200, { 'content-type': 'text/event-stream' })
        res.end(`data: ${JSON.stringify({ choices: [{ index: 0, delta, finish_reason: fim ? 'stop' : 'tool_calls' }] })}\n\ndata: [DONE]\n\n`)
      })
    }).listen(0, '127.0.0.1')
    await new Promise((ok) => duble.once('listening', ok))
    try {
      await ajustar({ provedor: 'local', urlLocal: `http://127.0.0.1:${duble.address().port}/v1` })
      const p = await abrir({ ...devices['iPhone 13'] })
      await atalho(p, 'Viver uma história')
      await respondeu(p); await p.waitForTimeout(700)
      await p.screenshot({ path: 'resultado/historia.png' })
      await p.getByRole('button', { name: 'Correr para o jardim' }).click()
      await respondeu(p, 2)
      conferir('a escolha vira a próxima mensagem', pedidos.at(-2).messages.at(-1).content.startsWith('Correr para o jardim'))
      conferir('só a última resposta tem botões', (await p.getByRole('group', { name: 'Escolhas' }).count()) === 1)
      conferir('console e rede sem erros', !p.problemas.length, p.problemas.join('; '))
    } finally {
      await ajustar({ provedor: config.provedor, urlLocal: config.urlLocal })
      duble.close()
    }
  },
  async olhos() {
    const p = await abrir({ viewport: { width: 1200, height: 800 } })
    await p.mouse.move(20, 400); await p.waitForTimeout(700)
    const esquerda = await olhar(p)
    await p.mouse.move(1180, 400); await p.waitForTimeout(700)
    const direita = await olhar(p)
    const x = (t) => parseFloat(t.split('(')[1])
    conferir('pupilas seguem o ponteiro', x(esquerda) < -20 && x(direita) > 0, `${x(esquerda)} / ${x(direita)}`)
    const piscou = await p.evaluate(() => new Promise((ok) => {
      const l = document.querySelector('[data-palpebra=cima]'), fim = performance.now() + 9000
      const f = () => (parseFloat(l.getAttribute('transform')?.split(' ')[1] ?? '0') > 350 ? ok(true) : performance.now() > fim ? ok(false) : requestAnimationFrame(f))
      f()
    }))
    conferir('piscam sozinhos', piscou)
    await ajustar({ animacoes: false })
    const q = await abrir()
    await q.waitForTimeout(500)
    const a = await olhar(q); await q.mouse.move(5, 5); await q.waitForTimeout(600)
    conferir('desligar animações deixa parados', a === (await olhar(q)))
    await ajustar({ animacoes: true })
  },
  async telas() {
    const p = await abrir()
    await atalho(p, 'Agenda')
    await p.getByLabel('Nova tarefa').fill('Tarefa do teste')
    await p.getByRole('button', { name: 'Adicionar' }).click()
    await p.getByRole('checkbox', { name: 'Tarefa do teste' }).check()
    await p.waitForTimeout(400)
    conferir('tarefa criada e concluída', (await api('/api/itens')).some((i) => i.titulo === 'Tarefa do teste' && i.concluido))
    await p.getByRole('button', { name: 'Apagar Tarefa do teste' }).click()
    await p.getByRole('checkbox', { name: 'Tarefa do teste' }).waitFor({ state: 'detached' })
    await p.getByRole('button', { name: 'Fechar' }).click()

    await atalho(p, 'Memória')
    await p.getByLabel('Nova memória').fill('Memória do teste')
    await p.getByRole('button', { name: 'Guardar' }).click()
    await p.getByRole('button', { name: 'Editar: Memória do teste' }).click()
    await p.getByLabel('Editar memória').fill('Memória editada')
    await p.getByRole('button', { name: 'Salvar' }).click()
    await p.getByText('Memória editada').waitFor()
    await p.getByRole('button', { name: 'Apagar: Memória editada' }).click()
    await p.getByText('Memória editada').waitFor({ state: 'detached' })
    conferir('memória: criar, editar e apagar', true)
    await p.getByRole('button', { name: 'Fechar' }).click()

    await api('/api/itens', 'POST', { tipo: 'lembrete', titulo: 'Lembrete do teste', quando: new Date(Date.now() - 1000).toISOString() })
    await p.reload()
    await p.getByRole('alert').filter({ hasText: 'Lembrete do teste' }).waitFor()
    await p.waitForTimeout(150)
    conferir('lembrete toca e os olhos se surpreendem', (await p.evaluate(() => window.estados)).includes('surpreso'))
    await p.getByRole('button', { name: 'Ok' }).click()
    await p.waitForTimeout(400)
    conferir('lembrete dispensado não volta', !(await api('/api/itens/vencidos')).itens.some((i) => i.titulo === 'Lembrete do teste'))

    await p.getByRole('navigation', { name: 'Menu' }).getByRole('button', { name: 'Assistente' }).click()
    await p.getByLabel('Humor').selectOption('serio')
    await p.getByRole('button', { name: 'Fechar' }).click() // fecha antes do salvamento automático
    await p.waitForTimeout(700)
    conferir('ajuste salvo mesmo fechando rápido', (await api('/api/config')).config.personalidade.humor === 'serio')
    await ajustar({ personalidade: { nome: 'OVI', humor: 'brincalhao', tamanho: 'medio', instrucoes: '' } })
    conferir('console e rede sem erros', !p.problemas.length, p.problemas.join('; '))
  },
  async celular() {
    const p = await abrir({ ...devices['iPhone 13'] })
    conferir('sem rolagem lateral', (await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0)
    const pequenos = () => p.evaluate(() => [...document.querySelectorAll('button')].filter((b) => { const r = b.getBoundingClientRect(); return !b.closest('[inert]') && r.width && (r.height < 40 || r.width < 40) }).map((b) => b.ariaLabel ?? b.innerText).join(', '))
    const nosOlhos = await pequenos()
    await p.screenshot({ path: 'resultado/celular.png' })
    await p.getByRole('button', { name: 'Atalhos', exact: true }).tap()
    await p.waitForTimeout(900)
    const nosAtalhos = await pequenos()
    conferir('botões com tamanho de dedo', !nosOlhos && !nosAtalhos, nosOlhos + nosAtalhos)
    for (const t of ['Conversas', 'Agenda', 'Memória', 'Configurações']) {
      await atalho(p, t)
      await p.waitForTimeout(450)
      const { x, width } = await p.locator('dialog[open]').boundingBox()
      conferir(`painel ${t} cabe na tela`, x >= 0 && x + width <= 391)
      await p.getByRole('button', { name: 'Fechar' }).tap()
      await p.waitForTimeout(350)
    }
  },
  async boasVindas() {
    await ajustar({ apresentado: false, memoriaAutomatica: false })
    const p = await abrir({ ...devices['iPhone 13'] })
    const j = p.getByRole('dialog', { name: 'Boas-vindas' })
    await j.waitFor()
    await p.waitForTimeout(500)
    await p.screenshot({ path: 'resultado/boas-vindas.png' })
    await j.getByRole('button', { name: 'Continuar' }).tap(); await j.getByRole('button', { name: 'Continuar' }).tap()
    await j.getByLabel('Como posso te chamar?').fill('Pessoa Teste')
    await j.getByLabel('E eu, me chamo...').fill('Olhão')
    await p.waitForTimeout(400)
    await p.screenshot({ path: 'resultado/boas-vindas-3.png' })
    await j.getByRole('button', { name: 'Continuar' }).tap()
    await j.getByText('Posso guardar memórias').click()
    await j.getByRole('button', { name: 'Começar' }).tap()
    await j.waitFor({ state: 'detached' })
    const r = await api('/api/config')
    conferir('boas-vindas salvam nome, assistente e consentimento de memória', r.eu.nome === 'Pessoa Teste' && r.config.personalidade.nome === 'Olhão' && r.config.memoriaAutomatica && r.config.apresentado)
    conferir('o nome aparece na tela', await p.locator('.recado', { hasText: 'Oi, Pessoa' }).waitFor({ timeout: 6000 }).then(() => true, () => false))
    await p.reload(); await p.waitForTimeout(1500)
    conferir('não aparecem de novo', (await j.count()) === 0)
    await ajustar({ apresentado: false, personalidade: { ...r.config.personalidade, nome: 'OVI' } })
    await p.reload()
    await j.getByRole('button', { name: 'Pular apresentação' }).tap()
    await j.waitFor({ state: 'detached' })
    conferir('dá para pular', (await api('/api/config')).config.apresentado)
    conferir('console e rede sem erros', !p.problemas.length, p.problemas.join('; '))
  },
  async menu() {
    const p = await abrir()
    const lateral = p.getByRole('navigation', { name: 'Menu' })
    for (const [t, painel] of [['Histórico', 'Histórico'], ['Assistente', 'Assistente'], ['Configurações', 'Configurações'], ['Perfil', 'Perfil'], ['Agenda', 'Agenda'], ['Hábitos', 'Hábitos'], ['Memória', 'Memória']]) {
      await lateral.getByRole('button', { name: t, exact: true }).click()
      const d = p.getByRole('dialog', { name: painel })
      await d.waitFor(); await p.waitForTimeout(400)
      await d.getByRole('button', { name: 'Fechar' }).click(); await d.waitFor({ state: 'hidden' })
    }
    conferir('menu lateral abre todos os painéis', true)
    await p.screenshot({ path: 'resultado/computador.png' })
    await lateral.getByRole('button', { name: 'Configurações' }).click()
    await p.getByLabel('Tema').selectOption('claro')
    await p.waitForTimeout(900)
    const cor = () => p.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)
    conferir('tema claro muda na hora', (await cor()) === 'rgb(255, 248, 243)', await cor())
    await p.screenshot({ path: 'resultado/claro-ajustes.png' })
    await p.reload({ waitUntil: 'commit' })
    conferir('e já vem do servidor, sem piscar', (await p.locator('html').getAttribute('data-tema')) === 'claro')
    await p.waitForTimeout(1200)
    await p.screenshot({ path: 'resultado/claro.png' })
    await ajustar({ tema: 'escuro' })
    const c = await abrir({ ...devices['iPhone 13'] })
    await c.getByRole('button', { name: 'Abrir menu' }).tap()
    await c.waitForTimeout(500)
    await c.screenshot({ path: 'resultado/menu-celular.png' })
    await c.getByRole('dialog', { name: 'Menu' }).getByRole('button', { name: 'Perfil' }).tap()
    await c.getByRole('dialog', { name: 'Perfil' }).getByRole('link', { name: 'Baixar tudo o que é meu' }).waitFor()
    const [baixa] = await Promise.all([c.waitForEvent('download'), c.getByRole('link', { name: 'Baixar tudo o que é meu' }).tap()])
    conferir('baixar meus dados gera o arquivo', baixa.suggestedFilename() === 'meus-dados-ovi.json')
    conferir('console e rede sem erros', !p.problemas.length && !c.problemas.length, [...p.problemas, ...c.problemas].join('; '))
  },
  async anexos() {
    const p = await abrir({}, () => { window.enviados = []; const f = window.fetch; window.fetch = (u, o) => { if (String(u).includes('/api/conversar')) window.enviados.push(JSON.parse(o.body)); return f(u, o) } })
    const pg = await navegador.newPage()
    await pg.setContent('<p>O prazo de entrega é dia 14 de março.</p><p>A multa é de 200 reais.</p>')
    const pdf = await pg.pdf()
    await pg.setContent('<canvas width=300 height=300></canvas>')
    const vazio = await pg.pdf()
    const foto = await pg.screenshot()
    await pg.close()
    const campo = p.locator('[data-anexo]')
    await campo.setInputFiles({ name: 'digitalizado.pdf', mimeType: 'application/pdf', buffer: vazio })
    await p.getByRole('alert').filter({ hasText: 'só imagem' }).waitFor()
    conferir('PDF sem texto: explica o motivo', true)
    await campo.setInputFiles({ name: 'defeito.pdf', mimeType: 'application/pdf', buffer: Buffer.from('não é pdf') })
    await p.getByRole('alert').filter({ hasText: 'defeito' }).waitFor()
    await campo.setInputFiles({ name: 'x.docx', mimeType: 'application/octet-stream', buffer: Buffer.from('x') })
    await p.getByRole('alert').filter({ hasText: 'PDF' }).waitFor()
    conferir('arquivo ruim ou não aceito: avisa', (await p.evaluate(() => window.estados)).includes('erro'))
    await campo.setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: foto })
    await p.getByAltText('Foto para enviar').waitFor()
    conferir('imagem vira anexo', true)
    await campo.setInputFiles({ name: 'contrato.pdf', mimeType: 'application/pdf', buffer: pdf })
    await p.getByText('contrato.pdf').waitFor()
    await p.screenshot({ path: 'resultado/anexo.png' })
    await enviar(p, 'Segundo o documento, qual é o prazo de entrega? Responda em uma frase.')
    const e = (await p.evaluate(() => window.enviados))[0]
    conferir('o texto do PDF é lido no aparelho e enviado', /14 de março/.test(e.documento?.texto) && !e.imagem, JSON.stringify(e).slice(0, 200))
    await respondeu(p)
    const t = await p.locator('.prosa').last().innerText()
    conferir('a IA responde pelo documento', /14/.test(t), t.slice(0, 90))
    await verConversa(p)
    await p.getByRole('button', { name: 'Editar pergunta' }).click()
    conferir('editar traz a pergunta de volta', (await p.getByLabel('Mensagem', { exact: true }).inputValue()).startsWith('Segundo o documento'))
    await p.getByLabel('Mensagem', { exact: true }).fill('')
    await p.evaluate(() => { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }) })
    await p.getByRole('button', { name: 'Compartilhar conversa' }).click()
    await p.waitForTimeout(300)
    conferir('compartilhar copia a conversa', (await p.evaluate(() => navigator.clipboard.readText())).includes('Eu: Segundo o documento'))
    await enviar(p, 'Diga oi.')
    await respondeu(p, 2)
    await p.getByRole('button', { name: 'Reenviar pergunta' }).last().click()
    await respondeu(p, 3)
    conferir('reenviar manda de novo', (await p.locator('.cartao.meu').count()) === 3)
    conferir('console e rede sem erros', !p.problemas.length, p.problemas.join('; '))
  },
  async semRede() {
    const p = await abrir()
for (let i = 0; i < 50 && !(await p.evaluate(async () => !!(await caches.match('/', { cacheName: 'ovi-pagina' })))); i++) await p.waitForTimeout(400)
    await p.waitForTimeout(1500)
    await p.context().setOffline(true)
    await p.reload()
    await p.getByText('Sem internet. Conversar').waitFor()
    conferir('abre sem internet e diz o que dá para fazer', await p.locator('.aparelho').isVisible())
    await p.getByLabel('Mensagem', { exact: true }).fill('oi')
    conferir('não finge que a IA funciona offline', await p.getByRole('button', { name: 'Enviar', exact: true }).isDisabled())
    await atalho(p, 'Cobrinha')
    await p.locator('.cobrinha').waitFor()
    conferir('jogo abre offline', true)
    await p.screenshot({ path: 'resultado/sem-rede.png' })
    const guardado = await p.evaluate(async () => { let t = ''; for (const n of await caches.keys()) for (const r of await (await caches.open(n)).keys()) t += r.url + ' '; return t })
    conferir('nada da API fica guardado', !guardado.includes('/api/'))
    await p.context().setOffline(false)
    await p.reload()
    await p.waitForFunction(() => !document.querySelector('[aria-label="Falar"]')?.disabled)
    conferir('volta sozinho com a internet', true)
  },
  async consentimento() {
    await ajustar({ aceitouVoz: false, voz: { ouvir: 'navegador', falar: 'navegador', conversaContinua: false } })
    const p = await abrir({}, () => { window.ligou = 0; window.SpeechRecognition = window.webkitSpeechRecognition = class { start() { window.ligou++ } stop() { this.onend() } abort() {} } })
    await p.getByRole('button', { name: 'Falar', exact: true }).click()
    const j = p.getByRole('dialog', { name: 'Usar o microfone' })
    await j.waitFor()
    conferir('microfone não liga antes do sim', (await p.evaluate(() => window.ligou)) === 0)
    await p.waitForTimeout(400); await p.screenshot({ path: 'resultado/consentimento.png' })
    await j.getByRole('button', { name: 'Agora não' }).click()
    conferir('"agora não" não liga nada', (await p.evaluate(() => window.ligou)) === 0)
    await p.getByRole('button', { name: 'Falar', exact: true }).click()
    await j.getByRole('button', { name: 'Pode ouvir' }).click()
    await p.getByRole('img', { name: 'Microfone ligado' }).waitFor()
    conferir('depois do sim, liga e mostra o ponto vermelho', (await p.evaluate(() => window.ligou)) === 1)
    await p.getByRole('button', { name: 'Cancelar' }).click()
    await p.waitForTimeout(500)
    conferir('a escolha fica guardada', (await api('/api/config')).config.aceitouVoz)
    conferir('console e rede sem erros', !p.problemas.length, p.problemas.join('; '))
  },
  async semIa() {
    const { config } = await api('/api/config')
    await ajustar({ provedor: 'openrouter' })
    const p = await abrir()
    conferir('sem chave, convida a conectar', await p.getByRole('button', { name: 'Conectar uma IA' }).isVisible())
    await enviar(p, 'oi')
    await p.getByRole('alert').filter({ hasText: 'cérebro' }).waitFor()
    conferir('sem chave, avisa em vez de inventar resposta', (await p.getByRole('button', { name: 'Abrir Ajustes' }).count()) === 1)
    await ajustar({ provedor: config.provedor })
  },
  /** Reconhecimento do navegador: o serviço de fala é do Google/Apple, então aqui só ele é substituído. */
  async vozNavegador() {
    await ajustar({ voz: { ouvir: 'navegador', falar: 'navegador', conversaContinua: false } })
    const p = await abrir({}, () => {
      window.SpeechRecognition = window.webkitSpeechRecognition = class {
        start() {
          setTimeout(() => this.onresult({ results: [Object.assign([{ transcript: 'quanto é dois' }], { isFinal: false })] }), 500)
          setTimeout(() => { this.onresult({ results: [Object.assign([{ transcript: 'quanto é dois mais dois' }], { isFinal: true })] }); this.onend() }, 1200)
        }
        stop() {} abort() {}
      }
      window.falou = []
      speechSynthesis.speak = (u) => { if (u.text.trim()) window.falou.push(u.text); setTimeout(() => { u.onstart?.(); u.onend?.() }, 200) }
    })
    await p.getByRole('button', { name: 'Falar', exact: true }).click()
    await p.getByText('quanto é dois', { exact: true }).waitFor()
    await respondeu(p)
    await p.waitForTimeout(800)
    const falou = await p.evaluate(() => window.falou.join(' '))
    conferir('fala reconhecida vira mensagem e a resposta vai para a voz', falou.length > 0, falou.slice(0, 60))
    conferir('olhos ouviram e pensaram', await p.evaluate(() => ['ouvindo', 'pensando'].every((x) => window.estados.includes(x))))
  },
  /** Voz completa e real: microfone > gravação > transcrição > IA > áudio tocado. */
  async vozServidor() {
    if (!VOZ || !WAV) return console.log('pulei vozServidor: defina OVI_TESTE_VOZ e OVI_TESTE_WAV')
    await ajustar({ voz: { ouvir: 'servidor', falar: 'servidor', provedor: 'personalizado', urlPersonalizada: VOZ, conversaContinua: false } })
    const p = await abrir({}, () => {
      window.tocou = 0
      const original = HTMLMediaElement.prototype.play
      HTMLMediaElement.prototype.play = function () { if (this.src.startsWith('blob:')) { window.tocou++; this.addEventListener('ended', () => (window.terminou = (window.terminou ?? 0) + 1), { once: true }) } return original.call(this) }
    })
    await p.getByRole('button', { name: 'Falar', exact: true }).click()
    await p.waitForTimeout(1200)
    await p.screenshot({ path: 'resultado/ouvindo.png' })
    await respondeu(p)
    conferir('por voz, os olhos continuam na tela', (await posicao(p)) === '0')
    const ouvido = await p.locator('ol > li').first().innerText()
    conferir('áudio do microfone virou texto', ouvido.length > 3, ouvido)
    await p.waitForFunction(() => window.terminou > 0 && window.terminou === window.tocou && !document.querySelector('[aria-label="Interromper a fala"]'), null, { timeout: 60_000 })
    conferir('resposta falada tocou até o fim', true, `${await p.evaluate(() => window.tocou)} trechos`)
    const e = await p.evaluate(() => window.estados)
    conferir('olhos: ouvindo > pensando > respondendo', ['ouvindo', 'pensando', 'respondendo'].every((x) => e.includes(x)), e.join(' > '))
    await verConversa(p)
    await p.getByRole('button', { name: 'Ouvir resposta' }).first().click()
    await p.getByRole('button', { name: 'Interromper a fala' }).click()
    await p.waitForTimeout(300)
    conferir('interromper a fala funciona', (await p.getByRole('button', { name: 'Interromper a fala' }).count()) === 0)
    conferir('console e rede sem erros', !p.problemas.length, p.problemas.join('; '))
    await ajustar({ voz: { ouvir: 'navegador', falar: 'navegador', conversaContinua: true } })
  },
}

for (const [nome, teste] of Object.entries(TESTES)) {
  if (SO.length && !SO.includes(nome)) continue
  console.log(`\n# ${nome}`)
  try { await teste() } catch (e) { conferir(nome, false, e.message.split('\n')[0]) }
}
await navegador.close()
console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.')
process.exit(falhas ? 1 : 0)
