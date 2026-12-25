import { cookies } from 'next/headers'
import { rota } from '@/lib/servidor/acesso'
import { comecarLigacao, desligarGoogle, enderecoDeVolta, situacaoGoogle } from '@/lib/servidor/google'

export const GET = rota(async (_req, _ctx, eu) => situacaoGoogle(eu.id))
export const POST = rota(async (_req, _ctx, eu) => {
  const { url, estado } = await comecarLigacao(eu.id)
  // Precisa ser "lax": a volta vem de outro site, e aí o cookie da sessão (strict) não aparece.
  ;(await cookies()).set('ovi_google', estado, { httpOnly: true, sameSite: 'lax', secure: enderecoDeVolta().startsWith('https'), path: '/api/google', maxAge: 600 })
  return { url }
})
export const DELETE = rota(async (_req, _ctx, eu) => desligarGoogle(eu.id))
