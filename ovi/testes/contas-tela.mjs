// Contas pela tela: dono, convite, cadastro, sair, entrar, recuperar, remover e excluir.
// Precisa de um OVI ligado com banco vazio e senha de acesso:
//   OVI_DADOS=/tmp/vazio OVI_SENHA=acesso-teste OVI_SEGREDO=x npx next start -p 3212
//   OVI_URL=http://localhost:3212 OVI_SENHA=acesso-teste node testes/contas-tela.mjs
import { mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
const { chromium, devices } = createRequire(import.meta.url)('playwright')
const URL_OVI = process.env.OVI_URL ?? 'http://localhost:3212'
mkdirSync('resultado', { recursive: true })
let falhas = 0
const conferir = (nome, ok, extra = '') => { if (!ok) falhas++; console.log(`${ok ? 'ok   ' : 'FALHA'} ${nome}${!ok && extra ? ` (${extra})` : ''}`) }
const nav = await chromium.launch()
const problemas = []
async function aparelho(op) {
  const c = await nav.newContext({ locale: 'pt-BR', permissions: ['clipboard-read', 'clipboard-write'], ...op })
  const p = await c.newPage()
  p.setDefaultTimeout(12_000)
  p.on('pageerror', (e) => problemas.push(e.message))
  p.on('console', (m) => m.type() === 'error' && !/40[0-9]/.test(m.text()) && problemas.push(m.text()))
  p.on('dialog', (d) => d.accept())
  return p
}
const foto = (p, n) => p.waitForTimeout(500).then(() => p.screenshot({ path: `resultado/conta-${n}.png` }))
const guardar = async (p) => {
  const codigo = await p.locator('[data-codigo]').innerText()
  await p.getByLabel('Já guardei o código').check()
  await p.getByRole('button', { name: 'Continuar', exact: true }).click()
  return codigo
}
const preencher = async (p, nome) => {
  await p.getByLabel('Como quer ser chamado').fill(nome)
  await p.getByLabel('E-mail').fill(`${nome.toLowerCase()}@exemplo.com`)
  await p.getByLabel('Crie uma senha').fill(`frase boa de ${nome}`)
  for (const c of await p.getByRole('checkbox').all()) await c.check()
  await p.getByRole('button', { name: 'Criar conta' }).click()
}
const pular = (p) => p.getByRole('button', { name: 'Pular apresentação' }).click()
const abrir = async (p, t) => {
  await p.locator('.aparelho').waitFor()
  if (await p.getByRole('button', { name: 'Abrir menu' }).isVisible()) await p.getByRole('button', { name: 'Abrir menu' }).click()
  await p.getByRole('navigation', { name: 'Menu' }).filter({ visible: true }).getByRole('button', { name: t, exact: true }).click()
  return p.getByRole('dialog', { name: t })
}
try {
  const dono = await aparelho({ viewport: { width: 1280, height: 800 } })
  await dono.goto(URL_OVI)
  await foto(dono, 'dono')
  await dono.getByLabel('Senha de acesso atual').fill('errada')
  await preencher(dono, 'Dona')
  await dono.getByRole('alert').filter({ hasText: /\S/ }).waitFor()
  conferir('senha de acesso errada mostra o erro', true)
  await dono.getByLabel('Senha de acesso atual').fill(process.env.OVI_SENHA)
  await dono.getByRole('button', { name: 'Criar conta' }).click()
  await guardar(dono)
  await pular(dono)
  let d = await abrir(dono, 'Configurações')
  await d.getByRole('button', { name: 'Criar convite' }).click()
  const convite = await d.locator('[data-convite]').innerText()
  await foto(dono, 'pessoas')
  conferir('dono cria convite', convite.includes('#convite='), convite)

  const ana = await aparelho(devices['iPhone 13'])
  await ana.goto(`${URL_OVI}/#convite=${convite.split('=')[1]}`)
  conferir('o convite vem preenchido e sai do endereço', (await ana.getByLabel('Convite').inputValue()) === convite.split('=')[1] && !ana.url().includes('convite='))
  await foto(ana, 'cadastro')
  await preencher(ana, 'Ana')
  await ana.locator('[data-codigo]').waitFor()
  await foto(ana, 'codigo')
  const codigo = await guardar(ana)
  await pular(ana)
  await ana.getByText('Quem administra este OVI ainda precisa conectar').waitFor()
  conferir('membro sem IA vê o aviso certo', (await ana.getByRole('button', { name: 'Conectar uma IA' }).count()) === 0)
  d = await abrir(ana, 'Configurações')
  conferir('membro não vê chaves nem pessoas', (await d.getByText('Pessoas').count()) === 0 && (await d.getByText('Chave de API').count()) === 0)
  await d.getByRole('button', { name: 'Fechar' }).click()
  d = await abrir(ana, 'Perfil')
  await foto(ana, 'perfil')
  await d.getByRole('button', { name: 'Sair', exact: true }).click()
  await ana.getByRole('heading', { name: 'Que bom te ver' }).waitFor()
  conferir('sair volta para a entrada', true)
  await foto(ana, 'entrar')
  await ana.getByLabel('E-mail').fill('ana@exemplo.com')
  await ana.getByLabel('Senha').fill('não é esta')
  await ana.getByRole('button', { name: 'Entrar' }).click()
  await ana.getByRole('alert').filter({ hasText: /\S/ }).waitFor()
  await ana.getByRole('button', { name: 'Esqueci a senha' }).click()
  await ana.getByLabel('E-mail').fill('ana@exemplo.com')
  await ana.getByLabel('Código de recuperação').fill(codigo)
  await ana.getByLabel('Nova senha').fill('minha senha nova')
  await foto(ana, 'recuperar')
  await ana.getByRole('button', { name: 'Trocar a senha' }).click()
  conferir('recuperar entrega um código novo', (await guardar(ana)) !== codigo)
  d = await abrir(ana, 'Perfil')
  await d.getByRole('button', { name: 'Sair', exact: true }).click()
  await ana.getByLabel('E-mail').fill('ana@exemplo.com')
  await ana.getByLabel('Senha').fill('minha senha nova')
  await ana.getByRole('button', { name: 'Entrar' }).click()
  d = await abrir(ana, 'Perfil')
  conferir('entra com a senha nova', true)
  await d.getByText('Excluir minha conta').click()
  await d.locator('details[open]').getByLabel('Sua senha').fill('minha senha nova')
  await d.getByRole('button', { name: 'Excluir para sempre' }).click()
  await ana.getByRole('heading', { name: 'Que bom te ver' }).waitFor()
  conferir('exclui a conta pela tela', true)
  await dono.reload()
  d = await abrir(dono, 'Configurações')
  await d.getByText('dona@exemplo.com').waitFor()
  conferir('a conta some da lista do dono', (await d.getByText('ana@exemplo.com').count()) === 0)
  await ana.goto(`${URL_OVI}/privacidade`)
  await foto(ana, 'privacidade')
  conferir('console sem erros', !problemas.length, problemas.join('; '))
} catch (e) { conferir('terminou sem quebrar', false, e.message) }
await nav.close()
console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.')
process.exit(falhas ? 1 : 0)
