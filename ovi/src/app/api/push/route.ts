import { z } from 'zod'
import { corpo, rota } from '@/lib/servidor/acesso'
import { chavePublica, desinscrever, inscrever } from '@/lib/servidor/push'
import { ultimaPassada } from '@/lib/servidor/relogio'

const Endereco = z.url().max(1000)
export const GET = rota(async () => ({ chave: await chavePublica(), relogio: await ultimaPassada() }))
export const POST = rota(async (req, _ctx, eu) => {
  const s = await corpo(req, z.object({ endpoint: Endereco, keys: z.object({ p256dh: z.string().regex(/^[\w-]{80,100}=*$/), auth: z.string().regex(/^[\w-]{20,30}=*$/) }) }))
  await inscrever(eu.id, { endpoint: s.endpoint, ...s.keys })
})
export const DELETE = rota(async (req, _ctx, eu) => desinscrever(eu.id, (await corpo(req, z.object({ endpoint: Endereco }))).endpoint))
