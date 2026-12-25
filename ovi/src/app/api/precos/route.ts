import { z } from 'zod'
import { corpo, rota } from '@/lib/servidor/acesso'
import { limitar } from '@/lib/servidor/limites'
import { listarPrecos, vigiarPreco } from '@/lib/servidor/precos'

export const maxDuration = 60
export const GET = rota(async (_req, _ctx, eu) => listarPrecos(eu.id))
export const POST = rota(async (req, _ctx, eu) => {
  const d = await corpo(req, z.object({ url: z.string().trim().max(2000), alvo: z.number().positive().max(1e9).optional() }))
  await limitar(`paginas:${eu.id}`, 60, 3600)
  return vigiarPreco(eu.id, d)
})
