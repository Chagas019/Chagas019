import { rota, soDono } from '@/lib/servidor/acesso'
import { resolverDenuncia } from '@/lib/servidor/denuncias'

export const DELETE = rota<{ params: Promise<{ id: string }> }>(async (_req, ctx, eu) => { soDono(eu); return resolverDenuncia((await ctx.params).id) })
