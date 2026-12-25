import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Frases, paraFalar } from '../../src/lib/fala'
import { calcular } from '../../src/lib/servidor/calculo'
import { FiltroFala } from '../../src/lib/servidor/filtro'
import { traduzirErro } from '../../src/lib/servidor/erros'
import { isoLocal, localParaData } from '../../src/lib/servidor/tempo'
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
