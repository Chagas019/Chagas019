import { z } from 'zod'
import { corpo, rota } from '@/lib/servidor/acesso'
import { criarRotina, listarRotinas } from '@/lib/servidor/rotinas'
import { fusoValido } from '@/lib/servidor/tempo'

const Nova = z.object({ titulo: z.string().trim().min(1).max(60), pedido: z.string().trim().min(3).max(2000), hora: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/), dias: z.string().regex(/^[0-6]{1,7}$/), fuso: z.string().max(60) })
export const GET = rota(async (_req, _ctx, eu) => listarRotinas(eu.id))
export const POST = rota(async (req, _ctx, eu) => { const d = await corpo(req, Nova); return criarRotina(eu.id, { ...d, fuso: fusoValido(d.fuso) }) })
