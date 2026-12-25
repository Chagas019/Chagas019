import { z } from 'zod'
import { corpo, rota } from '@/lib/servidor/acesso'
import { falar } from '@/lib/servidor/voz'

export const maxDuration = 60

export const POST = rota(async (req) => {
  const { texto } = await corpo(req, z.object({ texto: z.string().trim().min(1).max(4000) }))
  const audio = await falar(texto, req.signal)
  return new Response(audio.body, { headers: { 'content-type': audio.headers.get('content-type') ?? 'audio/mpeg', 'cache-control': 'no-store' } })
})
