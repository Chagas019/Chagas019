import { rota } from '@/lib/servidor/acesso'
import { db } from '@/lib/servidor/db'

export const GET = rota(async (req, _ctx, eu) => {
  const busca = new URL(req.url).searchParams.get('busca')?.trim()
  const filtro = busca ? `%${busca.replace(/[\\%_]/g, '\\$&')}%` : null
  const { rows } = await (await db()).query(
    `select id, titulo, atualizado_em from ovi_conversas c
     where usuario_id=$2 and ($1::text is null or titulo ilike $1 or exists (select 1 from ovi_mensagens m where m.conversa_id=c.id and m.texto ilike $1))
     order by atualizado_em desc limit 200`, [filtro, eu.id])
  return rows
})
export const DELETE = rota(async (_req, _ctx, eu) => { await (await db()).query('delete from ovi_conversas where usuario_id=$1', [eu.id]) })
