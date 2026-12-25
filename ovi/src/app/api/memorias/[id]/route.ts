import { z } from 'zod'
import { corpo, rota } from '@/lib/servidor/acesso'
import { apagarMemoria, mudarMemoria } from '@/lib/servidor/itens'
import { CATEGORIAS_MEMORIA } from '@/lib/tipos'

type Ctx = { params: Promise<{ id: string }> }
const Mudanca = z.object({ conteudo: z.string().trim().min(1).max(500), categoria: z.enum(CATEGORIAS_MEMORIA).optional() })

export const PATCH = rota<Ctx>(async (req, { params }, eu) => {
  const m = await corpo(req, Mudanca)
  return mudarMemoria(eu.id, (await params).id, m.conteudo, m.categoria)
})
export const DELETE = rota<Ctx>(async (_req, { params }, eu) => apagarMemoria(eu.id, (await params).id))
