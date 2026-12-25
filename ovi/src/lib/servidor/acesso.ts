import { cookies, headers } from 'next/headers'
import type { Config } from '@/lib/tipos'
import { db } from './db'
import { ErroOvi, traduzirErro } from './erros'
import { limitar } from './limites'
import { iguais, resumir, tokenNovo } from './senhas'

// Dois modos:
//  - local: sem OVI_SENHA, só no próprio computador, sem login. Tudo pertence ao dono.
//  - contas: com OVI_SENHA. Cada pessoa tem conta, sessão e dados só dela. A OVI_SENHA serve uma vez: criar a conta do dono.

const DIAS = 30
const HORA = 3600_000
export const DONO = 'dono'
const codigoDono = () => process.env.OVI_SENHA ?? ''

export interface Usuario { id: string; nome: string; email: string | null; papel: 'dono' | 'membro'; preferencias: Partial<Config> | null; sessao: string }
export type Situacao = { tipo: 'ok'; eu: Usuario } | { tipo: 'entrar' | 'criar_dono' | 'configurar_senha' }

export const ehLocal = (host: string) => /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host)
export const comContas = () => !!codigoDono()
export const confereCodigoDono = (c: string) => comContas() && iguais(c, codigoDono())

export async function ipDoPedido() {
  const h = await headers()
  return h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0].trim() || 'desconhecido'
}
const emHttps = async () => (await headers()).get('x-forwarded-proto')?.split(',')[0] === 'https'
const nomeCookie = (https: boolean) => (https ? '__Host-ovi_sessao' : 'ovi_sessao')

const donoPronto = async () => !!(await (await db()).query('select 1 from ovi_usuarios where id=$1 and senha is not null', [DONO])).rows[0]

export async function situacaoAcesso(): Promise<Situacao> {
  const banco = await db()
  if (!comContas()) {
    if (process.env.VERCEL || !ehLocal((await headers()).get('host') ?? '')) return { tipo: 'configurar_senha' }
    const { rows } = await banco.query<Omit<Usuario, 'sessao'>>('select id, nome, email, papel, preferencias from ovi_usuarios where id=$1', [DONO])
    return { tipo: 'ok', eu: { ...rows[0], sessao: '' } }
  }
  const token = (await cookies()).get(nomeCookie(await emHttps()))?.value
  if (token) {
    const sessao = resumir(token)
    const { rows } = await banco.query<Omit<Usuario, 'sessao'> & { visto_em: Date | string }>(
      `select u.id, u.nome, u.email, u.papel, u.preferencias, s.visto_em from ovi_sessoes s join ovi_usuarios u on u.id=s.usuario_id
       where s.token=$1 and s.expira_em > now()`, [sessao])
    if (rows[0]) {
      const { visto_em, ...eu } = rows[0]
      // Quem usa continua conectado; quem some por 30 dias precisa entrar de novo.
      if (Date.now() - new Date(visto_em).getTime() > HORA)
        await banco.query(`update ovi_sessoes set visto_em=now(), expira_em=now() + make_interval(days => $2) where token=$1`, [sessao, DIAS])
      return { tipo: 'ok', eu: { ...eu, sessao } }
    }
  }
  return { tipo: (await donoPronto()) ? 'entrar' : 'criar_dono' }
}

export async function abrirSessao(usuarioId: string) {
  const token = tokenNovo()
  const banco = await db()
  const aparelho = aparelhoDe((await headers()).get('user-agent') ?? '')
  await banco.query('delete from ovi_sessoes where expira_em < now()')
  await banco.query('insert into ovi_sessoes (token, usuario_id, aparelho, expira_em) values ($1,$2,$3, now() + make_interval(days => $4))', [resumir(token), usuarioId, aparelho, DIAS])
  const https = await emHttps()
  // O navegador guarda por mais tempo que a sessão vale; quem decide a validade é o banco.
  ;(await cookies()).set(nomeCookie(https), token, { httpOnly: true, sameSite: 'strict', secure: https, path: '/', maxAge: 180 * 86400 })
}

export async function fecharSessao() {
  const https = await emHttps()
  const pote = await cookies()
  const token = pote.get(nomeCookie(https))?.value
  if (token) await (await db()).query('delete from ovi_sessoes where token=$1', [resumir(token)])
  pote.set(nomeCookie(https), '', { httpOnly: true, sameSite: 'strict', secure: https, path: '/', maxAge: 0 })
}

function aparelhoDe(ua: string) {
  const onde = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'Aparelho'
  if (/ OVI\//.test(ua)) return `App no ${onde}`
  const com = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : ''
  return com ? `${com} no ${onde}` : onde
}

type Resposta = Response | object | void

function envolver<C>(fn: (req: Request, ctx: C) => Promise<Resposta>) {
  return async (req: Request, ctx: C): Promise<Response> => {
    try {
      // Só a própria página pode chamar a API (proteção contra pedidos forjados por outros sites).
      const origem = req.headers.get('origin'), site = req.headers.get('sec-fetch-site')
      if (origem && (!URL.canParse(origem) || new URL(origem).host !== req.headers.get('host'))) throw new ErroOvi('origem', 'Origem não permitida.', 403)
      if (site && site !== 'same-origin' && site !== 'none') throw new ErroOvi('origem', 'Origem não permitida.', 403)
      const r = await fn(req, ctx)
      return r instanceof Response ? r : Response.json(r ?? { ok: true }, { headers: { 'cache-control': 'no-store' } })
    } catch (e) {
      const erro = traduzirErro(e)
      return Response.json({ erro: erro.codigo, mensagem: erro.message }, { status: erro.status, headers: { 'cache-control': 'no-store' } })
    }
  }
}

/** Rota que não exige login. */
export const rotaAberta = <C = unknown>(fn: (req: Request, ctx: C) => Promise<Resposta>) => envolver(fn)

/** Rota de quem está conectado. Toda consulta dentro dela deve filtrar por eu.id. */
export function rota<C = unknown>(fn: (req: Request, ctx: C, eu: Usuario) => Promise<Resposta>) {
  return envolver<C>(async (req, ctx) => {
    const s = await situacaoAcesso()
    if (s.tipo === 'configurar_senha') throw new ErroOvi(s.tipo, 'Defina OVI_SENHA no servidor para acessar de fora deste computador.', 403)
    if (s.tipo !== 'ok') throw new ErroOvi('pedir_senha', 'Entre na sua conta.', 401)
    if (req.method !== 'GET') await limitar(`mudar:${s.eu.id}`, 240, 60)
    return fn(req, ctx, s.eu)
  })
}

export const soDono = (eu: Usuario) => { if (eu.papel !== 'dono') throw new ErroOvi('so_dono', 'Só quem administra este OVI pode mudar isso.', 403) }

export async function corpo<T>(req: Request, esquema: { safeParse(v: unknown): { success: true; data: T } | { success: false; error: { issues: { path: PropertyKey[]; message: string }[] } } }): Promise<T> {
  const r = esquema.safeParse(await req.json().catch(() => undefined))
  if (!r.success) throw new ErroOvi('invalido', `Dados inválidos: ${r.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`)
  return r.data
}
