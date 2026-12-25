import { z } from 'zod'
import { corpo, rota, rotaAberta } from '@/lib/servidor/acesso'
import { Redefinir, redefinir, trocarSenha } from '@/lib/servidor/contas'

const Troca = z.object({ atual: z.string().max(200), nova: z.string().max(200) })

export const PUT = rota(async (req, _ctx, eu) => { const t = await corpo(req, Troca); await trocarSenha(eu, t.atual, t.nova) })
/** Esqueceu a senha: código de recuperação ou link do e-mail. */
export const POST = rotaAberta(async (req) => redefinir(await corpo(req, Redefinir)))
