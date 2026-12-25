import { z } from 'zod'
import { corpo, rota } from '@/lib/servidor/acesso'
import { confirmarSenha, trocarCodigo } from '@/lib/servidor/contas'

export const POST = rota(async (req, _ctx, eu) => {
  await confirmarSenha(eu, (await corpo(req, z.object({ senha: z.string().max(200) }))).senha)
  return trocarCodigo(eu)
})
