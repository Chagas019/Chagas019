import { rota } from '@/lib/servidor/acesso'
import { limparAcoes, listarAcoes, listarPendentes } from '@/lib/servidor/acoes'

export const GET = rota(async (_req, _ctx, eu) => { const [acoes, pendentes] = await Promise.all([listarAcoes(eu.id), listarPendentes(eu.id)]); return { acoes, pendentes } })
export const DELETE = rota(async (_req, _ctx, eu) => limparAcoes(eu.id))
