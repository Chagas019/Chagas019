import { z } from 'zod'
import { corpo, rota } from '@/lib/servidor/acesso'
import { apagarDados, confirmarSenha } from '@/lib/servidor/contas'

/** Apaga conversas, memórias, agenda e hábitos; a conta continua. */
export const DELETE = rota(async (req, _ctx, eu) => {
  await confirmarSenha(eu, (await corpo(req, z.object({ senha: z.string().max(200) }))).senha)
  await apagarDados(eu)
})
