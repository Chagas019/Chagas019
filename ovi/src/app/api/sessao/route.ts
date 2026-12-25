import { z } from 'zod'
import { corpo, entrar, rota, sair, situacaoAcesso } from '@/lib/servidor/acesso'

export const GET = rota(async () => ({ situacao: await situacaoAcesso() }), true)
export const POST = rota(async (req) => entrar((await corpo(req, z.object({ senha: z.string().max(200) }))).senha), true)
export const DELETE = rota(async () => sair())
