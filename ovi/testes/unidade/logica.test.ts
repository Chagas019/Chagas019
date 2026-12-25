import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Frases, paraFalar } from '../../src/lib/fala'
import { calcular } from '../../src/lib/servidor/calculo'
import { FiltroFala } from '../../src/lib/servidor/filtro'
import { traduzirErro } from '../../src/lib/servidor/erros'
import { isoLocal, localParaData } from '../../src/lib/servidor/tempo'
import { andar, comecar, type Ponto } from '../../src/lib/cobrinha'
import { resumoDosDias } from '../../src/lib/habitos'
import { pedidoClaro } from '../../src/lib/servidor/pedidos'
import { lerPerguntas } from '../../src/lib/servidor/quiz'
import { jogadaDoOvi, linhaFeita, type Casa } from '../../src/lib/velha'
import { climaNaCidade } from '../../src/lib/servidor/clima'
import { procurarLugar } from '../../src/lib/servidor/mapa'
import { ehLocal } from '../../src/lib/servidor/acesso'

const filtrar = (pedacos: string[]) => {
  const f = new FiltroFala()
  const saidas = [...pedacos.map((p) => f.empurrar(p)), f.fechar()]
  return { texto: saidas.map((s) => s.texto).join(''), humores: saidas.flatMap((s) => s.humores) }
}

test('filtro: a marca de humor some do texto, mesmo quebrada em pedaços', () => {
  assert.deepEqual(filtrar(['[fe', 'liz', '] Oi', ' [1] [link](x)']), { texto: 'Oi [1] [link](x)', humores: ['feliz'] })
  assert.deepEqual(filtrar([...'[surpreso] Uau!']), { texto: 'Uau!', humores: ['surpreso'] })
})
test('filtro: raciocínio em voz alta é descartado; colchete solto no fim aparece', () => {
  assert.equal(filtrar(['<thi', 'nk>segredo</th', 'ink>\n\nOlá <b']).texto, 'Olá <b')
  assert.equal(filtrar(['</thi', 'nk>\n\n</think>\n56']).texto, '56')
  assert.equal(filtrar(['a [f']).texto, 'a [f')
})
test('cálculo: contas certas e funções perigosas bloqueadas', () => {
  assert.equal(calcular('0.15*200'), '30')
  assert.equal(calcular('0.1+0.2'), '0.3')
  assert.equal(calcular('sqrt(144) + 2^10'), '1036')
  assert.equal(calcular('12 x 12'), '144')
  assert.equal(calcular('3 km to m'), '3000 m')
  for (const ruim of ['import({a:1})', 'zeros(1e9)', 'evaluate("1")', 'createUnit("x")', 'parse("1")', 'x'.repeat(400)]) assert.throws(() => calcular(ruim), ruim)
})
test('tempo: hora local vira instante certo em qualquer fuso', () => {
  assert.equal(localParaData('2026-12-26T15:00', 'America/Sao_Paulo')!.toISOString(), '2026-12-26T18:00:00.000Z')
  assert.equal(localParaData('2026-07-01T09:30', 'America/New_York')!.toISOString(), '2026-07-01T13:30:00.000Z')
  assert.equal(isoLocal(new Date('2026-12-26T02:00:00Z'), 'America/Sao_Paulo'), '2026-12-25T23:00')
  assert.equal(localParaData('amanhã', 'America/Sao_Paulo'), null)
  assert.equal(localParaData('2026-02-31T10:00', 'America/Sao_Paulo'), null)
})
test('fala: divide em frases enquanto chega e limpa markdown', () => {
  const f = new Frases()
  const saida = [...'O Dr. Silva chegou às 10.30 hoje. **Que** bom! Fim'].flatMap((c) => f.empurrar(c))
  assert.deepEqual([...saida, ...f.fechar()], ['O Dr. Silva chegou às 10.30 hoje.', 'Que bom!', 'Fim'])
  assert.equal(paraFalar('## Título\n- [site](http://a.b) 😀 `x`').replace(/\s+/g, ' '), 'Título site x')
})
test('erros: chave nunca vaza na mensagem', () => {
  const e = traduzirErro({ status: 400, message: 'bad key sk-ant-abcdef1234567890' })
  assert.doesNotMatch(e.message, /abcdef/)
  assert.equal(traduzirErro({ status: 401, message: 'x' }).codigo, 'chave_invalida')
})
test('acesso: só localhost dispensa senha', () => {
  assert.ok(ehLocal('localhost:3210') && ehLocal('127.0.0.1'))
  assert.ok(!ehLocal('ovi.vercel.app') && !ehLocal('localhost.evil.com') && !ehLocal('192.168.0.5:3210'))
})

test('velha: atento, o OVI nunca perde; distraído, dá para ganhar', () => {
  const partidas = (sorte: () => number) => {
    let derrotas = 0
    const jogar = (t: Casa[], vez: 'X' | 'O'): void => {
      const l = linhaFeita(t)
      if (l) { if (t[l[0]] === 'X') derrotas++; return }
      const livres = t.flatMap((c, i) => (c ? [] : [i]))
      const por = (i: number, c: Casa) => t.map((x, k) => (k === i ? c : x))
      if (!livres.length) return
      if (vez === 'O') return jogar(por(jogadaDoOvi(t, sorte), 'O'), 'X')
      livres.forEach((i) => jogar(por(i, 'X'), 'O'))
    }
    jogar(Array(9).fill(null), 'X')
    jogar(Array(9).fill(null), 'O')
    return derrotas
  }
  assert.equal(partidas(() => 0.9), 0)
  assert.ok(partidas(() => 0) > 0)
})

test('clima: a sigla do estado escolhe a cidade certa', async () => {
  const original = globalThis.fetch
  const urls: string[] = []
  globalThis.fetch = (async (u: string) => {
    urls.push(u)
    return Response.json(u.includes('geocoding') ? { results: [
      { name: 'Santa Maria', admin1: 'Distrito Federal', country_code: 'BR', latitude: -16, longitude: -48 },
      { name: 'Santa Maria', admin1: 'Rio Grande do Sul', country_code: 'BR', latitude: -29.68, longitude: -53.8 },
    ] } : {
      current: { temperature_2m: 21.6, apparent_temperature: 22.4, relative_humidity_2m: 70, wind_speed_10m: 8.2, weather_code: 3, is_day: 1 },
      daily: { time: ['2026-12-25'], temperature_2m_max: [30.2], temperature_2m_min: [18.7], precipitation_probability_max: [null], weather_code: [61] },
    })
  }) as typeof fetch
  try {
    const c = await climaNaCidade('Santa Maria, RS')
    assert.equal(c.lugar, 'Santa Maria, Rio Grande do Sul')
    assert.ok(urls[1].includes('latitude=-29.68'))
    assert.deepEqual([c.agora.temp, c.dias[0]], [22, { data: '2026-12-25', max: 30, min: 19, chuva: 0, codigo: 61 }])
  } finally { globalThis.fetch = original }
})

test('hábitos: hoje em aberto não quebra a sequência, um dia pulado quebra', () => {
  const r = (dias: string[]) => { const x = resumoDosDias(dias, '2027-01-02'); return [x.feitoHoje, x.sequencia, x.recorde] }
  assert.deepEqual(r([]), [false, 0, 0])
  assert.deepEqual(r(['2026-12-31', '2027-01-01']), [false, 2, 2])
  assert.deepEqual(r(['2026-12-31', '2027-01-01', '2027-01-02']), [true, 3, 3])
  assert.deepEqual(r(['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31']), [false, 0, 4])
  assert.deepEqual(resumoDosDias(['2027-01-01'], '2027-01-02').semana.map((d) => d.feito), [false, false, false, false, false, true, false])
})

test('quiz: embaralha sem perder a resposta certa e descarta pergunta malfeita', () => {
  const boa = { pergunta: 'Qual é a certa?', opcoes: ['sim', 'a', 'b', 'c'], certa: 0, comentario: 'ok' }
  const lista = [boa, { ...boa, opcoes: ['a', 'A', 'b', 'c'] }, { ...boa, certa: 4 }, { ...boa, opcoes: ['a', 'b'] }]
  for (let i = 0; i < 40; i++) {
    const r = lerPerguntas(`<think>[1]</think>Aqui:\n\`\`\`json\n${JSON.stringify(lista)}\n\`\`\``)
    assert.equal(r.length, 1)
    assert.equal(r[0].opcoes[r[0].certa], 'sim')
    assert.equal(new Set(r[0].opcoes).size, 4)
  }
  assert.deepEqual(lerPerguntas('não consegui'), [])
})

test('cobrinha: come, dá a volta na borda, não vira para trás e bate em si mesma', () => {
  const dir: Ponto = [1, 0]
  let p = { ...comecar(() => 0), comida: [6, 6] as Ponto }
  p = andar(p, dir, () => 0)
  assert.equal(p.corpo.length, 4)
  assert.deepEqual(andar(p, [-1, 0]).corpo[0], [7, 6])
  for (let i = 0; i < 7; i++) p = andar({ ...p, comida: [0, 0] }, dir)
  assert.deepEqual(p.corpo[0], [0, 6])
  const volta = { corpo: [[2, 2], [2, 3], [3, 3], [3, 2], [3, 1]] as Ponto[], rumo: [0, -1] as Ponto, comida: [9, 9] as Ponto, fim: false }
  assert.equal(andar(volta, [1, 0]).fim, true)
})

test('erros: limite por minuto, cota do dia e falta de crédito são coisas diferentes', () => {
  const google = 'You exceeded your current quota, please check your plan and billing details. '.padEnd(400, '.')
  assert.equal(traduzirErro({ status: 429, message: `${google} "quotaId":"GenerateRequestsPerMinutePerProjectPerModel-FreeTier"` }).codigo, 'limite')
  assert.equal(traduzirErro({ status: 429, message: `${google} "quotaId":"GenerateRequestsPerDayPerProjectPerModel-FreeTier"` }).codigo, 'cota_do_dia')
  assert.equal(traduzirErro({ status: 429, message: 'insufficient_quota: check your billing' }).codigo, 'sem_credito')
})

test('pedido claro de jogo é reconhecido; conversa comum, não', () => {
  assert.deepEqual(pedidoClaro('Faz um quiz de dinossauros!'), { acao: 'abrir', tela: 'quiz', tema: 'dinossauros' })
  assert.deepEqual(pedidoClaro('Abre a cobrinha'), { acao: 'abrir', tela: 'cobrinha' })
  for (const t of ['Quem inventou o pinball?', 'Quero um roteiro de vídeo', 'Meu quiz de ontem foi ótimo', 'Faz um resumo']) assert.equal(pedidoClaro(t), null)
})

test('mapa: limpa o endereço e avisa quando não acha', async () => {
  const original = globalThis.fetch
  const respostas = [[{ name: 'Masp', display_name: 'Masp, Ponto de ônibus', lat: '0', lon: '0', importance: 0, boundingbox: ['0', '0', '0', '0'] }, { name: 'Masp', display_name: 'Masp, Avenida Paulista, São Paulo, Região Sudeste, 01310-200, Brasil', lat: '-23.56', lon: '-46.65', importance: 0.5, boundingbox: ['-23.57', '-23.55', '-46.66', '-46.64'] }], []]
  let pedidos = 0
  globalThis.fetch = (async () => { pedidos++; return Response.json(respostas.shift()) }) as typeof fetch
  try {
    assert.deepEqual((await procurarLugar('masp')).slice(0, 1), [{ nome: 'Masp', detalhe: 'Avenida Paulista, São Paulo', lat: -23.56, lon: -46.65, caixa: [[-23.57, -46.66], [-23.55, -46.64]] }])
    await procurarLugar('MASP')
    assert.equal(pedidos, 1)
    await assert.rejects(procurarLugar('nada'), /Não achei "nada"/)
  } finally { globalThis.fetch = original }
})

test('preço: lê formatos do Brasil e de fora sem confundir milhar com decimal', async () => {
  const { lerValor, lerProduto } = await import('../../src/lib/servidor/pagina')
  for (const [t, v] of [['R$ 1.299,90', 1299.9], ['1,299.90', 1299.9], ['1299.90', 1299.9], ['49,9', 49.9], ['1.299', 1299], ['R$ 0,00', null], ['', null], [12.5, 12.5]] as const) assert.equal(lerValor(t), v, String(t))
  assert.equal(lerProduto('<p>R$ 10,00</p>'), null)
  assert.equal(lerProduto('<meta property="product:price:amount" content="89.90"><title>Copo</title>')?.preco, 89.9)
})
test('rede: só endereços públicos', async () => {
  const { ipPublico, conferirUrl } = await import('../../src/lib/servidor/rede')
  for (const ip of ['127.0.0.1', '10.1.1.1', '169.254.169.254', '192.168.0.1', '172.20.0.1', '100.64.0.1', '0.0.0.0', '::1', 'fd00::1', 'fe80::1', '::ffff:127.0.0.1', '::ffff:8.8.8.8', '2002:7f00:1::', '64:ff9b::7f00:1']) assert.equal(ipPublico(ip), false, ip)
  for (const ip of ['8.8.8.8', '2606:4700::1111']) assert.equal(ipPublico(ip), true, ip)
  for (const u of ['http://localhost/', 'http://127.1/', 'http://0x7f000001/', 'http://2130706433/', 'http://[::1]/', 'file:///etc/passwd', 'https://a:b@loja.com/', 'https://loja.com:8080/', 'http://metadata.google.internal/']) assert.throws(() => conferirUrl(u), Error, u)
  assert.equal(conferirUrl('https://loja.com.br/p?x=1').hostname, 'loja.com.br')
})
test('links: só o que foi escrito ou pesquisado, e parâmetros novos não passam', async () => {
  const { Links } = await import('../../src/lib/servidor/links')
  const l = new Links()
  l.doTexto('vê loja.com/fone e (https://www.jornal.com/a?id=2).')
  assert.ok(l.pode('https://loja.com/fone') && l.pode('https://jornal.com/a?id=2'))
  assert.ok(!l.pode('https://loja.com/fone?d=segredo') && !l.pode('https://loja.com/outro') && !l.pode('https://jornal.com/a?id=3'))
})
test('rotina: próxima vez respeita dias e fuso', async () => {
  const { proximaVez } = await import('../../src/lib/servidor/tempo')
  const agora = new Date('2026-12-25T12:00:00Z') // sexta, 9h em São Paulo
  assert.equal(proximaVez('10:00', '0123456', 'America/Sao_Paulo', agora)?.toISOString(), '2026-12-25T13:00:00.000Z')
  assert.equal(proximaVez('08:00', '0123456', 'America/Sao_Paulo', agora)?.toISOString(), '2026-12-26T11:00:00.000Z')
  assert.equal(proximaVez('08:00', '5', 'America/Sao_Paulo', agora)?.toISOString(), '2027-01-01T11:00:00.000Z')
  assert.equal(proximaVez('08:00', '', 'America/Sao_Paulo', agora), null)
})

test('bichinho: o tempo passa certo, a comida enche e ele recusa quando está cheio', async () => {
  const { nascer, evoluir, somar, aceita, pedido, diasJuntos, COMIDAS } = await import('../../src/lib/bicho')
  const h = 3_600_000, b = nascer(0)
  const fora = evoluir(b, 10 * h, 'fora')
  assert.deepEqual([fora.comida, fora.alegria, fora.energia], [10, 30, 100])
  assert.equal(pedido(fora), 'Tô com fome...')
  const comeu = somar(somar(fora, COMIDAS.pizza[1]), COMIDAS.pizza[1])
  assert.equal(comeu.comida, 74)
  assert.equal(pedido(comeu), null)
  assert.equal(aceita(somar(comeu, { comida: 90 }), 'maca'), false)
  assert.equal(evoluir(b, 1000 * h, 'fora').comida, 0)
  assert.equal(evoluir({ ...b, energia: 10 }, 30_000, 'soneca').energia, 40)
  assert.equal(evoluir(b, -5 * h, 'fora').comida, 60)
  assert.equal(diasJuntos(b, 49 * h), 3)
})
test('dança: acha 120 batidas por minuto e ignora silêncio e som contínuo', async () => {
  const { Batida } = await import('../../src/lib/batida')
  const rodar = (som: (t: number) => number) => { const b = new Batida(); let n = 0; for (let t = 0; t < 12_000; t += 16.7) if (b.empurrar(som(t), t)) n++; return { n, bpm: b.bpm() } }
  const musica = rodar((t) => 0.25 + 0.6 * Math.exp(-(t % 500) / 70))
  assert.ok(musica.n >= 20 && musica.n <= 25, String(musica.n))
  assert.ok(Math.abs(musica.bpm! - 120) <= 3, String(musica.bpm))
  assert.equal(rodar(() => 0.02).n, 0)
  assert.equal(rodar(() => 0.6).n, 0)
})
