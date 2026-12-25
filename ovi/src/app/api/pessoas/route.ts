import { rota, soDono } from '@/lib/servidor/acesso'
import { pessoas } from '@/lib/servidor/contas'

/** Só nome, e-mail e uso do dia. O conteúdo das conversas de cada um não passa por aqui. */
export const GET = rota(async (_req, _ctx, eu) => { soDono(eu); return pessoas() })
