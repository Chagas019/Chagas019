// Contas, isolamento entre pessoas e segurança da API. Sobe um OVI próprio, com banco vazio e uma IA de mentira (só para este teste).
//   npm run build && npm run test:contas        (com DATABASE_URL, usa esse Postgres: precisa estar vazio)
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const PORTA = 3299, URL_OVI = `http://localhost:${PORTA}`, SENHA_DONO = 'senha-de-acesso-do-teste'
let falhas = 0
const conferir = (nome, ok, extra = '') => { if (!ok) falhas++; console.log(`${ok ? 'ok   ' : 'FALHA'} ${nome}${!ok && extra ? ` (${JSON.stringify(extra).slice(0, 300)})` : ''}`) }

const pedidos = []
const ia = createServer((req, res) => {
  let b = ''
  req.on('data', (x) => (b += x)).on('end', () => {
    pedidos.push(JSON.parse(b || '{}'))
    res.writeHead(200, { 'content-type': 'text/event-stream' })
    for (const content of ['[feliz] Resposta ', 'de teste.']) res.write(`data: ${JSON.stringify({ choices: [{ index: 0, delta: { content } }] })}\n\n`)
    res.end(`data: ${JSON.stringify({ choices: [{ index: 0, delta: {}, finish_reason: 'stop' }] })}\n\ndata: [DONE]\n\n`)
  })
}).listen(0)
const emails = []
const correio = createServer((req, res) => { let b = ''; req.on('data', (x) => (b += x)).on('end', () => { emails.push(JSON.parse(b)); res.end('{}') }) }).listen(0)
await new Promise((ok) => setTimeout(ok, 50))

const pasta = mkdtempSync(join(tmpdir(), 'ovi-contas-'))
const servidor = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', String(PORTA)], {
  env: { ...process.env, OVI_DADOS: pasta, OVI_SENHA: SENHA_DONO, OVI_SEGREDO: 'segredo-do-teste', OVI_ANDROID_DIGITAIS: `${Array(32).fill('ab').join(':')}, torta`, OVI_URL: 'https://ovi.exemplo', RESEND_API_KEY: 'x', OVI_EMAIL_DE: 'OVI <ovi@exemplo.com>', OVI_EMAIL_API: `http://127.0.0.1:${correio.address().port}`, NODE_USE_ENV_PROXY: '' },
  stdio: ['ignore', 'ignore', 'inherit'],
})
const fim = () => { servidor.kill(); ia.close(); correio.close(); rmSync(pasta, { recursive: true, force: true }) }
process.on('exit', fim)

let ip = 0
function pessoa() {
  let cookie = ''
  const meuIp = `10.0.0.${++ip}`
  const f = async (url, metodo = 'GET', corpo, extra = {}) => {
    const r = await fetch(URL_OVI + url, { method: metodo, redirect: 'manual', headers: { 'content-type': 'application/json', 'x-real-ip': meuIp, ...(cookie ? { cookie } : {}), ...extra }, body: corpo && JSON.stringify(corpo) })
    const c = r.headers.getSetCookie().find((x) => x.startsWith('ovi_sessao=') || x.startsWith('__Host-ovi_sessao='))
    if (c) { cookie = c.split(';')[0]; f.setCookie = c }
    const t = await r.text()
    let j; try { j = JSON.parse(t) } catch { j = t }
    return { s: r.status, j, h: r.headers }
  }
  Object.defineProperty(f, 'cookie', { get: () => cookie, set: (v) => (cookie = v) })
  return f
}
const conversar = async (p, m) => { const r = await p('/api/conversar', 'POST', m); return { ...r, eventos: typeof r.j === 'string' ? r.j.trim().split('\n').map((l) => JSON.parse(l)) : [] } }

try {
  for (let i = 0; i < 60; i++) { try { if ((await fetch(`${URL_OVI}/api/saude`)).ok) break } catch { /* subindo */ } await new Promise((ok) => setTimeout(ok, 300)) }

  console.log('\n# conta do dono')
  const dono = pessoa(), ana = pessoa(), beto = pessoa(), ninguem = pessoa()
  conferir('começa pedindo a conta do dono', (await dono('/api/sessao')).j.situacao === 'criar_dono')
  const base = { nome: 'Dona', email: 'Dona@Exemplo.com', senha: 'uma frase bem boa', aceite: true, aceiteIa: true }
  conferir('senha de acesso errada não cria dono', (await dono('/api/conta', 'POST', { ...base, codigoDono: 'errada' })).s === 401)
  conferir('sem aceitar a privacidade não cria', (await dono('/api/conta', 'POST', { ...base, aceite: false, codigoDono: SENHA_DONO })).s === 400)
  conferir('sem autorizar o envio à IA não cria', (await dono('/api/conta', 'POST', { ...base, aceiteIa: false, codigoDono: SENHA_DONO })).s === 400)
  for (const senha of ['curta', '1234567890', 'aaaaaaaaaaaa', 'dona@exemplo.com']) conferir(`recusa senha fraca: ${senha}`, (await dono('/api/conta', 'POST', { ...base, senha, codigoDono: SENHA_DONO })).j.erro === 'senha_fraca')
  const criada = await dono('/api/conta', 'POST', { ...base, codigoDono: SENHA_DONO })
  conferir('cria o dono e devolve o código de recuperação', criada.s === 200 && /^(\w{5}-){3}\w{5}$/.test(criada.j.codigo), criada.j)
  conferir('cookie HttpOnly e SameSite=strict', /HttpOnly/i.test(dono.setCookie) && /SameSite=strict/i.test(dono.setCookie), dono.setCookie)
  conferir('ninguém assume o dono pela segunda vez', (await ninguem('/api/conta', 'POST', { ...base, email: 'outro@exemplo.com', codigoDono: SENHA_DONO })).s === 409)
  conferir('dono conecta a IA', (await dono('/api/config', 'PUT', { config: { ...(await dono('/api/config')).j.config, provedor: 'local', urlLocal: `http://127.0.0.1:${ia.address().port}/v1`, limiteDiario: 4 } })).j.ativo?.provedor === 'local')
  conferir('dono guarda uma chave e ela não volta', !JSON.stringify((await dono('/api/config', 'PUT', { chaves: { openai: 'sk-teste-1234567890' } })).j).includes('sk-teste'))

  console.log('\n# convites')
  const nova = (nome, convite) => ({ nome, email: `${nome}@exemplo.com`, senha: `frase da ${nome} 1`, aceite: true, aceiteIa: true, convite })
  conferir('cadastro aberto: entra sem convite', (await pessoa()('/api/conta', 'POST', nova('livre'))).s === 200)
  await dono(`/api/pessoas/${(await dono('/api/pessoas')).j.pessoas.find((x) => x.nome === 'livre').id}`, 'DELETE')
  const geral = (await dono('/api/config')).j.config
  await dono('/api/config', 'PUT', { config: { ...geral, cadastro: 'convite' } })
  conferir('sem convite não entra', (await ana('/api/conta', 'POST', nova('ana', ''))).j.erro === 'convite_invalido')
  const convite = async () => (await dono('/api/convites', 'POST')).j.link
  const l1 = await convite()
  conferir('link do convite usa o endereço configurado', l1.startsWith('https://ovi.exemplo/#convite='), l1)
  const codigoAna = (await ana('/api/conta', 'POST', nova('ana', l1.split('=')[1]))).j.codigo
  conferir('ana entra com o convite', !!codigoAna)
  conferir('convite não serve duas vezes', (await beto('/api/conta', 'POST', nova('beto', l1.split('=')[1]))).s === 403)
  conferir('beto entra com outro', (await beto('/api/conta', 'POST', nova('beto', (await convite()).split('=')[1].toLowerCase()))).s === 200)
  conferir('e-mail repetido é recusado', (await ninguem('/api/conta', 'POST', nova('ana', ''))).j.erro === 'email_em_uso')

  console.log('\n# isolamento')
  const c = await conversar(ana, { texto: 'segredo da ana', fuso: 'America/Sao_Paulo', documento: { nome: 'contrato.pdf', texto: 'Cláusula 7: sigilo da ana' } })
  const conversaId = c.eventos.find((e) => e.t === 'inicio')?.conversaId
  conferir('ana conversa e recebe a resposta em partes', c.eventos.filter((e) => e.t === 'texto').length >= 1 && c.eventos.at(-1).t === 'fim', c.eventos)
  conferir('o documento chegou à IA', JSON.stringify(pedidos.at(-1).messages).includes('Cláusula 7'))
  await conversar(ana, { conversaId, texto: 'e agora?' })
  conferir('o documento continua no contexto', JSON.stringify(pedidos.at(-1).messages).includes('Cláusula 7'))
  conferir('a IA sabe o nome de quem fala', JSON.stringify(pedidos.at(-1).messages).includes('ana'))
  const item = (await ana('/api/itens', 'POST', { tipo: 'lembrete', titulo: 'da ana', quando: new Date(Date.now() - 5000).toISOString() })).j
  const mem = (await ana('/api/memorias', 'POST', { conteudo: 'memória da ana' })).j
  const hab = (await ana('/api/habitos', 'POST', { nome: 'hábito da ana' })).j
  for (const [quem, p] of [['beto', beto], ['dono', dono]]) {
    for (const url of ['/api/conversas', '/api/conversas?busca=segredo', '/api/memorias', '/api/itens', '/api/habitos']) conferir(`${quem} não vê ${url}`, (await p(url)).j.length === 0)
    conferir(`${quem} não recebe o lembrete`, (await p('/api/itens/vencidos')).j.itens.length === 0)
    conferir(`${quem} não abre a conversa pelo id`, (await p(`/api/conversas/${conversaId}`)).s === 404)
    conferir(`${quem} não continua a conversa`, (await p('/api/conversar', 'POST', { conversaId, texto: 'oi' })).s === 404)
    await p(`/api/conversas/${conversaId}`, 'PATCH', { titulo: 'invadida' })
    await p(`/api/conversas/${conversaId}`, 'DELETE')
    conferir(`${quem} não muda nem apaga item, memória ou hábito`, (await Promise.all([p(`/api/itens/${item.id}`, 'PATCH', { titulo: 'x' }), p(`/api/itens/${item.id}`, 'DELETE'), p(`/api/memorias/${mem.id}`, 'PATCH', { conteudo: 'x' }), p(`/api/memorias/${mem.id}`, 'DELETE'), p(`/api/habitos/${hab.id}`, 'PATCH', { feitoHoje: true }), p(`/api/habitos/${hab.id}`, 'DELETE')])).every((r) => r.s === 404))
    await p('/api/conversas', 'DELETE'); await p('/api/memorias', 'DELETE')
    conferir(`exportação de ${quem} não traz nada da ana`, !JSON.stringify((await p('/api/conta/exportar')).j).includes('ana'))
  }
  const depois = await ana(`/api/conversas/${conversaId}`)
  conferir('a conversa da ana continua intacta', depois.j.titulo === 'segredo da ana' && depois.j.mensagens.length === 4 && depois.j.mensagens[0].documento === 'contrato.pdf', depois.j)
  const copia = (await ana('/api/conta/exportar')).j
  conferir('ana baixa tudo o que é dela', copia.conversas.length === 1 && copia.memorias.length === 1 && copia.agenda.length === 1 && copia.habitos.length === 1 && !JSON.stringify(copia).includes('scrypt'))

  console.log('\n# permissões')
  const rc = (await ana('/api/config')).j
  conferir('membro não vê chaves nem endereços', !Object.keys(rc.chaves).length && rc.config.urlLocal === '' && rc.provedores.length <= 1)
  conferir('membro não troca chaves', (await ana('/api/config', 'PUT', { chaves: { openai: 'sk-invadida' } })).s === 403)
  await ana('/api/config', 'PUT', { config: { ...rc.config, urlLocal: 'http://169.254.169.254/', provedor: 'openai', limiteDiario: 2000, cadastro: 'aberto', tema: 'claro' } })
  const doDono = (await dono('/api/config')).j.config
  conferir('preferência do membro não toca no sistema', doDono.provedor === 'local' && doDono.urlLocal.includes('127.0.0.1') && doDono.limiteDiario === 4 && doDono.cadastro === 'convite' && doDono.tema === 'escuro')
  conferir('mas vale para ele', (await ana('/api/config')).j.config.tema === 'claro')
  for (const [u, m] of [['/api/pessoas', 'GET'], ['/api/convites', 'POST'], ['/api/config/testar', 'POST'], ['/api/config/modelos?provedor=local', 'GET']]) conferir(`membro não usa ${u}`, (await ana(u, m)).s === 403)
  for (const u of ['/api/conversas', '/api/config', '/api/conta', '/api/pessoas', '/api/conta/exportar', '/api/mapa?q=x']) conferir(`sem login não abre ${u}`, (await ninguem(u)).s === 401)
  const lista = (await dono('/api/pessoas')).j
  conferir('dono vê pessoas, sem senha nem conteúdo', lista.pessoas.length === 3 && !/scrypt|segredo/.test(JSON.stringify(lista)))
  conferir('uso do dia contado', lista.pessoas.find((x) => x.nome === 'ana').hoje === 2, lista.pessoas)

  console.log('\n# limites e origem')
  await conversar(ana, { texto: 'três' }); await conversar(ana, { texto: 'quatro' })
  conferir('limite diário vale para o membro', (await ana('/api/conversar', 'POST', { texto: 'cinco' })).j.erro === 'limite_pessoal')
  for (const h of [{ origin: 'https://mal.exemplo' }, { origin: 'null' }, { 'sec-fetch-site': 'cross-site' }]) conferir(`recusa pedido de outro site ${JSON.stringify(h)}`, (await ana('/api/memorias', 'DELETE', undefined, h)).s === 403)
  const forca = pessoa()
  let ultimo
  for (let i = 0; i < 11; i++) ultimo = await forca('/api/sessao', 'POST', { email: 'ana@exemplo.com', senha: `tentativa ${i}` })
  conferir('força bruta é barrada', ultimo.s === 429, ultimo.j)
  conferir('e a dona da conta ainda entra de outro lugar', (await pessoa()('/api/sessao', 'POST', { email: 'ana@exemplo.com', senha: 'frase da ana 1' })).s === 200)

  console.log('\n# senha e sessão')
  const erroA = await pessoa()('/api/sessao', 'POST', { email: 'ana@exemplo.com', senha: 'x' }), erroB = await pessoa()('/api/sessao', 'POST', { email: 'naoexiste@exemplo.com', senha: 'x' })
  conferir('erro igual para conta que existe e que não existe', JSON.stringify(erroA.j) === JSON.stringify(erroB.j))
  const outro = pessoa()
  await outro('/api/sessao', 'POST', { email: 'ANA@exemplo.com ', senha: 'frase da ana 1' })
  conferir('trocar senha exige a atual', (await ana('/api/conta/senha', 'PUT', { atual: 'errada', nova: 'outra frase boa' })).s === 403)
  conferir('troca a senha', (await ana('/api/conta/senha', 'PUT', { atual: 'frase da ana 1', nova: 'outra frase boa' })).s === 200)
  conferir('os outros aparelhos caem e este fica', (await outro('/api/conta')).s === 401 && (await ana('/api/conta')).s === 200)
  const velho = beto.cookie
  await beto('/api/sessao', 'DELETE')
  beto.cookie = velho
  conferir('cookie copiado não vale depois de sair', (await beto('/api/conta')).s === 401)
  await beto('/api/sessao', 'POST', { email: 'beto@exemplo.com', senha: 'frase da beto 1' })

  console.log('\n# recuperação')
  const rec = pessoa()
  conferir('código errado não recupera', (await rec('/api/conta/senha', 'POST', { email: 'ana@exemplo.com', codigo: 'AAAAA-AAAAA-AAAAA-AAAAA', nova: 'senha nova da ana' })).s === 401)
  const r1 = await rec('/api/conta/senha', 'POST', { email: 'ana@exemplo.com', codigo: codigoAna.toLowerCase().replaceAll('-', ' '), nova: 'senha nova da ana' })
  conferir('código certo recupera, troca o código e conecta', r1.s === 200 && r1.j.codigo !== codigoAna && (await rec('/api/conta')).s === 200, r1.j)
  conferir('recuperar derruba as sessões antigas', (await ana('/api/conta')).s === 401)
  conferir('o código usado não vale de novo', (await pessoa()('/api/conta/senha', 'POST', { email: 'ana@exemplo.com', codigo: codigoAna, nova: 'mais uma senha' })).s === 401)
  const semConta = await pessoa()('/api/conta/link', 'POST', { email: 'naoexiste@exemplo.com' }), comConta = await pessoa()('/api/conta/link', 'POST', { email: 'ana@exemplo.com' }, { host: 'mal.exemplo' })
  conferir('pedir link responde igual com e sem conta', semConta.s === comConta.s && emails.length === 1)
  const token = /https:\/\/ovi\.exemplo\/#redefinir=(\S+)/.exec(emails[0]?.text)?.[1]
  conferir('o link do e-mail ignora Host falso', !!token, emails[0])
  conferir('o link troca a senha', (await rec('/api/conta/senha', 'POST', { token, nova: 'senha do e-mail da ana' })).s === 200)
  conferir('o link só vale uma vez', (await pessoa()('/api/conta/senha', 'POST', { token, nova: 'senha do e-mail da ana' })).s === 410)

  console.log('\n# denúncias')
  const falada = await conversar(beto, { texto: 'oi' }), idMsg = falada.eventos.find((e) => e.t === 'fim')?.mensagemId
  conferir('beto denuncia uma resposta', (await beto('/api/denuncias', 'POST', { mensagemId: idMsg, motivo: 'ofensivo', detalhe: 'não gostei' })).s === 200, falada.eventos)
  conferir('motivo inventado é recusado', (await beto('/api/denuncias', 'POST', { mensagemId: idMsg, motivo: 'x' })).s === 400)
  conferir('ninguém denuncia a conversa de outra pessoa', (await rec('/api/denuncias', 'POST', { mensagemId: idMsg, motivo: 'outro' })).s === 404)
  conferir('sem login não denuncia', (await pessoa()('/api/denuncias', 'POST', { mensagemId: idMsg, motivo: 'outro' })).s === 401)
  conferir('só o dono lê as denúncias', (await beto('/api/denuncias')).s === 403)
  const lidas = (await dono('/api/denuncias')).j
  conferir('o dono vê motivo, explicação e só aquela resposta', lidas.length === 1 && lidas[0].motivo === 'ofensivo' && lidas[0].detalhe === 'não gostei' && lidas[0].texto.includes('Resposta de teste') && lidas[0].nome === 'beto', lidas)
  conferir('membro não resolve denúncia', (await beto(`/api/denuncias/${lidas[0].id}`, 'DELETE')).s === 403)
  conferir('vai junto no download dos dados', (await beto('/api/conta/exportar')).j.denuncias?.length === 1)
  conferir('o dono resolve', (await dono(`/api/denuncias/${lidas[0].id}`, 'DELETE')).s === 200 && (await dono('/api/denuncias')).j.length === 0)

  console.log('\n# exclusão')
  conferir('apagar dados exige a senha', (await rec('/api/conta/dados', 'DELETE', { senha: 'errada' })).s === 403 && (await rec('/api/conversas')).j.length > 0)
  conferir('apaga os dados e mantém a conta', (await rec('/api/conta/dados', 'DELETE', { senha: 'senha do e-mail da ana' })).s === 200 && (await rec('/api/conversas')).j.length === 0 && (await rec('/api/conta')).s === 200)
  conferir('dono não some deixando gente para trás', (await dono('/api/conta', 'DELETE', { senha: base.senha })).j.erro === 'tem_pessoas')
  conferir('exclui a conta', (await rec('/api/conta', 'DELETE', { senha: 'senha do e-mail da ana' })).s === 200 && (await rec('/api/conta')).s === 401)
  conferir('conta excluída não entra mais', (await pessoa()('/api/sessao', 'POST', { email: 'ana@exemplo.com', senha: 'senha do e-mail da ana' })).s === 401)
  const idBeto = (await dono('/api/pessoas')).j.pessoas.find((x) => x.nome === 'beto').id
  conferir('dono remove uma conta e a sessão dela cai', (await dono(`/api/pessoas/${idBeto}`, 'DELETE')).s === 200 && (await beto('/api/conta')).s === 401)

  console.log('\n# página')
  const pg = await ninguem('/')
  const csp = pg.h.get('content-security-policy') ?? '', nonce = /'nonce-([^']+)'/.exec(csp)?.[1]
  conferir('CSP com nonce em todos os scripts', !!nonce && [...pg.j.matchAll(/<script\b[^>]*>/g)].every(([t]) => t.includes(`nonce="${nonce}"`)), csp)
  conferir('sem unsafe-inline em scripts', !/script-src[^;]*unsafe/.test(csp))
  conferir('cabeçalhos de proteção', pg.h.get('x-frame-options') === 'DENY' && pg.h.get('x-content-type-options') === 'nosniff' && !!pg.h.get('strict-transport-security'))
  conferir('página de exclusão é pública', (await ninguem('/excluir-conta')).j.includes('Excluir minha conta'))
  const elos = (await ninguem('/.well-known/assetlinks.json')).j
  conferir('assetlinks publica só digitais válidas', elos[0]?.target.package_name === 'com.chagas019.ovi' && elos[0].target.sha256_cert_fingerprints.length === 1, elos)
  conferir('página de privacidade é pública', (await ninguem('/privacidade')).j.includes('LGPD'))
} catch (e) { conferir('terminou sem quebrar', false, e.stack) }
console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.')
process.exit(falhas ? 1 : 0)
