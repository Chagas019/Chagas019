import { z } from 'zod'
import { corpo, rota } from '@/lib/servidor/acesso'
import { db } from '@/lib/servidor/db'
import { criarMemoria, listarMemorias } from '@/lib/servidor/itens'
import { CATEGORIAS_MEMORIA } from '@/lib/tipos'

const Nova = z.object({ conteudo: z.string().trim().min(1).max(500), categoria: z.enum(CATEGORIAS_MEMORIA).default('outro') })

export const GET = rota(async (_req, _ctx, eu) => listarMemorias(eu.id))
export const POST = rota(async (req, _ctx, eu) => { const m = await corpo(req, Nova); return criarMemoria(eu.id, m.conteudo, m.categoria) })
export const DELETE = rota(async (_req, _ctx, eu) => { await (await db()).query('delete from ovi_memorias where usuario_id=$1', [eu.id]) })
