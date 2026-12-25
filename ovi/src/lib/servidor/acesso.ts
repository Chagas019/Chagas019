import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { cookies, headers } from 'next/headers'
import { ErroOvi, traduzirErro } from './erros'

// Sem OVI_SENHA o OVI só atende o próprio computador. Para celular, rede ou internet, a senha é obrigatória.

const COOKIE = 'ovi_sessao'
const DIAS = 60
const senha = () => process.env.OVI_SENHA ?? ''
const assinar = (exp: string) => createHmac('sha256', createHash('sha256').update(`ovi:${senha()}`).digest()).update(exp).digest('hex')
const iguais = (a: string, b: string) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest())

export const ehLocal = (host: string) => /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host)
export const temSenha = () => !!senha()

export async function situacaoAcesso(): Promise<'ok' | 'pedir_senha' | 'configurar_senha'> {
  const h = await headers()
  if (!temSenha()) return ehLocal(h.get('host') ?? '') ? 'ok' : 'configurar_senha'
  const [exp, sig] = ((await cookies()).get(COOKIE)?.value ?? '').split('.')
  return exp && sig && Number(exp) > Date.now() && iguais(sig, assinar(exp)) ? 'ok' : 'pedir_senha'
}

let tentativas: number[] = []
export async function entrar(tentativa: string) {
  const agora = Date.now()
  tentativas = tentativas.filter((t) => agora - t < 10 * 60_000)
  if (tentativas.length >= 10) throw new ErroOvi('muitas_tentativas', 'Muitas tentativas. Espere alguns minutos.', 429)
  if (!temSenha() || !iguais(tentativa, senha())) {
    tentativas.push(agora)
    throw new ErroOvi('senha_errada', 'Senha incorreta.', 401)
  }
  const exp = String(agora + DIAS * 86400_000)
  const seguro = (await headers()).get('x-forwarded-proto') === 'https'
  ;(await cookies()).set(COOKIE, `${exp}.${assinar(exp)}`, { httpOnly: true, sameSite: 'strict', secure: seguro, path: '/', maxAge: DIAS * 86400 })
}
export const sair = async () => { (await cookies()).delete(COOKIE) }

type Tratador<C> = (req: Request, ctx: C) => Promise<Response | object | void>

/** Envolve toda rota da API: confere origem e senha, e devolve erros legíveis. */
export function rota<C = unknown>(fn: Tratador<C>, aberta = false) {
  return async (req: Request, ctx: C): Promise<Response> => {
    try {
      const origem = req.headers.get('origin')
      if (origem && new URL(origem).host !== req.headers.get('host')) throw new ErroOvi('origem', 'Origem não permitida.', 403)
      if (!aberta) {
        const s = await situacaoAcesso()
        if (s === 'configurar_senha') throw new ErroOvi(s, 'Defina OVI_SENHA no servidor para acessar de fora deste computador.', 403)
        if (s === 'pedir_senha') throw new ErroOvi(s, 'Entre com a sua senha.', 401)
      }
      const r = await fn(req, ctx)
      return r instanceof Response ? r : Response.json(r ?? { ok: true })
    } catch (e) {
      const erro = traduzirErro(e)
      return Response.json({ erro: erro.codigo, mensagem: erro.message }, { status: erro.status })
    }
  }
}

export async function corpo<T>(req: Request, esquema: { safeParse(v: unknown): { success: true; data: T } | { success: false; error: { issues: { path: PropertyKey[]; message: string }[] } } }): Promise<T> {
  const r = esquema.safeParse(await req.json().catch(() => undefined))
  if (!r.success) throw new ErroOvi('invalido', `Dados inválidos: ${r.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`)
  return r.data
}
