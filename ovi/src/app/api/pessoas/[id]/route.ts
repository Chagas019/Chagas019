import { rota, soDono } from '@/lib/servidor/acesso'
import { db } from '@/lib/servidor/db'
import { ErroOvi } from '@/lib/servidor/erros'

export const DELETE = rota<{ params: Promise<{ id: string }> }>(async (_req, { params }, eu) => {
  soDono(eu)
  const { rows } = await (await db()).query(`delete from ovi_usuarios where id=$1 and papel<>'dono' returning id`, [(await params).id])
  if (!rows[0]) throw new ErroOvi('nao_encontrado', 'Conta não encontrada.', 404)
})
