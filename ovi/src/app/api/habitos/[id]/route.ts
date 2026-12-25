import { z } from 'zod'
import { corpo, rota } from '@/lib/servidor/acesso'
import { apagarHabito, marcarHabito } from '@/lib/servidor/habitos'
import { fusoValido } from '@/lib/servidor/tempo'

type Ctx = { params: Promise<{ id: string }> }
const Marca = z.object({ feitoHoje: z.boolean(), fuso: z.string().max(60).optional() })

export const PATCH = rota<Ctx>(async (req, { params }, eu) => { const m = await corpo(req, Marca); return marcarHabito(eu.id, (await params).id, m.feitoHoje, fusoValido(m.fuso)) })
export const DELETE = rota<Ctx>(async (_req, { params }, eu) => apagarHabito(eu.id, (await params).id))
