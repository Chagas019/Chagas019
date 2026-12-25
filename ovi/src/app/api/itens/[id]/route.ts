import { z } from 'zod'
import { corpo, rota } from '@/lib/servidor/acesso'
import { apagarItem, mudarItem } from '@/lib/servidor/itens'

type Ctx = { params: Promise<{ id: string }> }
const Mudanca = z.object({
  titulo: z.string().trim().min(1).max(500), detalhes: z.string().max(1000), lista: z.string().trim().max(80),
  concluido: z.boolean(), avisado: z.boolean(), quando: z.iso.datetime().nullable(),
}).partial()

export const PATCH = rota<Ctx>(async (req, { params }, eu) => {
  const { quando, ...m } = await corpo(req, Mudanca)
  return mudarItem(eu.id, (await params).id, { ...m, ...(quando !== undefined ? { quando: quando ? new Date(quando) : null } : {}) })
})
export const DELETE = rota<Ctx>(async (_req, { params }, eu) => apagarItem(eu.id, (await params).id))
