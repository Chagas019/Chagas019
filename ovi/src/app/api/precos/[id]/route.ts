import { z } from 'zod'
import { corpo, rota } from '@/lib/servidor/acesso'
import { limitar } from '@/lib/servidor/limites'
import { conferirAgora, mudarAlvo, pararPreco } from '@/lib/servidor/precos'

export const maxDuration = 60
type Ctx = { params: Promise<{ id: string }> }
export const PATCH = rota<Ctx>(async (req, { params }, eu) => mudarAlvo(eu.id, (await params).id, (await corpo(req, z.object({ alvo: z.number().positive().max(1e9).nullable() }))).alvo))
export const POST = rota<Ctx>(async (_req, { params }, eu) => { await limitar(`paginas:${eu.id}`, 60, 3600); await conferirAgora(eu.id, (await params).id) })
export const DELETE = rota<Ctx>(async (_req, { params }, eu) => pararPreco(eu.id, (await params).id))
