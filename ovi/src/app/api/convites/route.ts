import { rota, soDono } from '@/lib/servidor/acesso'
import { criarConvite } from '@/lib/servidor/contas'
import { db } from '@/lib/servidor/db'

export const POST = rota(async (_req, _ctx, eu) => { soDono(eu); return criarConvite() })
export const DELETE = rota(async (_req, _ctx, eu) => { soDono(eu); await (await db()).query('delete from ovi_convites') })
