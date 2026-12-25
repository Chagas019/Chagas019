import { corpo, fecharSessao, rota, rotaAberta, situacaoAcesso } from '@/lib/servidor/acesso'
import { Entrada, entrar } from '@/lib/servidor/contas'
import { db } from '@/lib/servidor/db'

export const GET = rotaAberta(async () => ({ situacao: (await situacaoAcesso()).tipo }))
export const POST = rotaAberta(async (req) => entrar(await corpo(req, Entrada)))
/** Sai deste aparelho ou, com ?todos=1, de todos. */
export const DELETE = rota(async (req, _ctx, eu) => {
  if (new URL(req.url).searchParams.get('todos')) await (await db()).query('delete from ovi_sessoes where usuario_id=$1', [eu.id])
  await fecharSessao()
})
