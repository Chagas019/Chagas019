import { z } from 'zod'
import { corpo, fecharSessao, rota, rotaAberta } from '@/lib/servidor/acesso'
import { Cadastro, cadastrar, confirmarSenha, excluirConta, nomeDaPessoa } from '@/lib/servidor/contas'
import { db } from '@/lib/servidor/db'

export const GET = rota(async (_req, _ctx, eu) => ({
  nome: eu.nome, email: eu.email, papel: eu.papel,
  aparelhos: (await (await db()).query('select aparelho, visto_em, token=$2 as este from ovi_sessoes where usuario_id=$1 and expira_em > now() order by visto_em desc limit 30', [eu.id, eu.sessao])).rows,
}))
export const POST = rotaAberta(async (req) => cadastrar(await corpo(req, Cadastro)))
export const PATCH = rota(async (req, _ctx, eu) => {
  const { nome } = await corpo(req, z.object({ nome: nomeDaPessoa }))
  await (await db()).query('update ovi_usuarios set nome=$2 where id=$1', [eu.id, nome])
})
export const DELETE = rota(async (req, _ctx, eu) => {
  await confirmarSenha(eu, (await corpo(req, z.object({ senha: z.string().max(200) }))).senha)
  await excluirConta(eu)
  await fecharSessao()
})
