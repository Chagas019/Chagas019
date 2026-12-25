import { z } from 'zod'
import { corpo, rota } from '@/lib/servidor/acesso'
import { apagarRotina, ligarRotina, rodarAgora } from '@/lib/servidor/rotinas'

export const maxDuration = 300
type Ctx = { params: Promise<{ id: string }> }
export const PATCH = rota<Ctx>(async (req, { params }, eu) => ligarRotina(eu.id, (await params).id, (await corpo(req, z.object({ ativa: z.boolean() }))).ativa))
export const POST = rota<Ctx>(async (_req, { params }, eu) => rodarAgora(eu.id, (await params).id))
export const DELETE = rota<Ctx>(async (_req, { params }, eu) => apagarRotina(eu.id, (await params).id))
