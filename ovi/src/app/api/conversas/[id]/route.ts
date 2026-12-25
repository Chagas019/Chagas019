import { z } from 'zod'
import { corpo, rota } from '@/lib/servidor/acesso'
import { db } from '@/lib/servidor/db'
import { ErroOvi } from '@/lib/servidor/erros'

type Ctx = { params: Promise<{ id: string }> }

export const GET = rota<Ctx>(async (_req, { params }, eu) => {
  const { id } = await params
  const banco = await db()
  const { rows } = await banco.query('select id, titulo, atualizado_em from ovi_conversas where id=$1 and usuario_id=$2', [id, eu.id])
  if (!rows[0]) throw new ErroOvi('nao_encontrado', 'Conversa não encontrada.', 404)
  const m = await banco.query(`select id, papel, texto, acoes, fontes, anexo->>'nome' as documento, criado_em from ovi_mensagens where conversa_id=$1 order by ordem`, [id])
  return { ...rows[0], mensagens: m.rows }
})
export const PATCH = rota<Ctx>(async (req, { params }, eu) => {
  const { titulo } = await corpo(req, z.object({ titulo: z.string().trim().min(1).max(120) }))
  await (await db()).query('update ovi_conversas set titulo=$2 where id=$1 and usuario_id=$3', [(await params).id, titulo, eu.id])
})
export const DELETE = rota<Ctx>(async (_req, { params }, eu) => {
  await (await db()).query('delete from ovi_conversas where id=$1 and usuario_id=$2', [(await params).id, eu.id])
})
