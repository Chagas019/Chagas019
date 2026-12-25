import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cifrarSenha, codigoNovo, confereSenha, limparCodigo, problemaDaSenha } from '../../src/lib/servidor/senhas'

test('senha: nunca guarda o texto, usa sal e confere', async () => {
  const a = await cifrarSenha('uma frase bem boa'), b = await cifrarSenha('uma frase bem boa')
  assert.notEqual(a, b)
  assert.ok(!a.includes('frase'))
  assert.equal(await confereSenha('uma frase bem boa', a), true)
  assert.equal(await confereSenha('uma frase bem bob', a), false)
  assert.equal(await confereSenha('qualquer', null), false)
})
test('senha: recusa as fracas e aceita as boas', () => {
  for (const s of ['curta', '1234567890', 'aaaaaaaaaaaa', 'eu@exemplo.com']) assert.ok(problemaDaSenha(s, 'eu@exemplo.com'), s)
  assert.equal(problemaDaSenha('girafa toma chá às 5', 'eu@exemplo.com'), null)
})
test('código de recuperação: 20 letras sem ambiguidade, aceito com ou sem traços', () => {
  const c = codigoNovo()
  assert.match(c, /^([A-Z2-9]{5}-){3}[A-Z2-9]{5}$/)
  assert.equal(limparCodigo(c.toLowerCase().replaceAll('-', ' ')), c.replaceAll('-', ''))
  assert.notEqual(c, codigoNovo())
})
