import { rota } from '@/lib/servidor/acesso'
import { itensVencidos } from '@/lib/servidor/itens'

export const GET = rota(async (_req, _ctx, eu) => itensVencidos(eu.id))
