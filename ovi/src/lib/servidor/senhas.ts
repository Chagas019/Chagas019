import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'

const CUSTO = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }
const derivar = (senha: string, sal: Buffer) =>
  new Promise<Buffer>((ok, erro) => scrypt(senha.normalize('NFKC'), sal, 32, CUSTO, (e, k) => (e ? erro(e) : ok(k))))

export const resumir = (t: string) => createHash('sha256').update(t).digest('hex')
export const iguais = (a: string, b: string) => timingSafeEqual(Buffer.from(resumir(a)), Buffer.from(resumir(b)))
export const tokenNovo = () => randomBytes(32).toString('base64url')

/** Guarda só o resultado do scrypt com sal próprio; a senha em si nunca é gravada. */
export async function cifrarSenha(senha: string) {
  const sal = randomBytes(16)
  return `scrypt$${sal.toString('base64url')}$${(await derivar(senha, sal)).toString('base64url')}`
}

const FALSA = `scrypt$${'A'.repeat(22)}$${'A'.repeat(43)}`
/** Sem conta (null), gasta o mesmo tempo: a demora não revela quais e-mails existem. */
export async function confereSenha(senha: string, guardada: string | null) {
  const [, sal, certo] = (guardada ?? FALSA).split('$')
  const veio = await derivar(senha, Buffer.from(sal, 'base64url'))
  return timingSafeEqual(veio, Buffer.from(certo, 'base64url')) && !!guardada
}

const COMUNS = /^(?:(.)\1+|0?1234567890?|12345678910|senha\d*|password\d*|qwerty\w*|abc?d?e?f?123\d*|mudar123\d*|brasil\d*)$/i
export function problemaDaSenha(senha: string, email: string): string | null {
  if (senha.length < 10) return 'A senha precisa ter pelo menos 10 caracteres.'
  if (COMUNS.test(senha)) return 'Essa senha é fácil demais de adivinhar. Uma frase curta funciona bem.'
  if (senha.toLowerCase() === email.toLowerCase()) return 'A senha não pode ser o próprio e-mail.'
  return null
}

const LETRAS = 'ABCDEFGHJKMNPQRSTVWXYZ23456789' // sem 0/O, 1/I/L
/** Código para anotar no papel: 20 sorteios em 30 letras, cerca de 98 bits. */
export function codigoNovo() {
  let s = ''
  while (s.length < 20) for (const b of randomBytes(32)) if (b < 240 && s.length < 20) s += LETRAS[b % 30]
  return s.match(/.{5}/g)!.join('-')
}
export const limparCodigo = (c: string) => c.toUpperCase().replace(/[^A-Z0-9]/g, '')
