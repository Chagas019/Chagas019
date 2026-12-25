import type { Item } from '@/lib/tipos'
import { db } from './db'
import { ADIANTE, agendar } from './fila'
import { conferirPrecos } from './precos'
import { empurrar } from './push'
import { rodarRotinas } from './rotinas'

/** Lembretes e compromissos cuja hora chegou: avisa uma vez cada, mesmo com o OVI fechado. */
async function avisarItens() {
  const { rows } = await (await db()).query<Pick<Item, 'id' | 'tipo' | 'titulo'> & { usuario_id: string }>(
    `update ovi_itens set empurrado_em=now() where tipo in ('lembrete','compromisso') and quando <= now() and quando > now() - interval '6 hours'
     and not avisado and not concluido and empurrado_em is null returning id, tipo, titulo, usuario_id`)
  await Promise.allSettled(rows.map((i) => empurrar(i.usuario_id, { titulo: i.tipo === 'lembrete' ? 'OVI: lembrete' : 'OVI: compromisso', texto: i.titulo, tela: 'agenda', marca: `item-${i.id}` })))
  return rows.length
}

/** O que já passou da hora. Pode ser chamado a qualquer momento, por quantos servidores for. */
export async function despertar() {
  const r = await Promise.allSettled([avisarItens(), rodarRotinas()])
  r.forEach((x) => { if (x.status === 'rejected') console.error('[ovi] despertar', x.reason) })
}

/** Passada do relógio: faz o que venceu, confere preços e marca os próximos despertadores. */
export async function relogio() {
  const banco = await db()
  await banco.query(`insert into ovi_config (chave, valor) values ('relogio', $1) on conflict (chave) do update set valor=excluded.valor`, [JSON.stringify(new Date().toISOString())])
  const ate = new Date(Date.now() + ADIANTE)
  const { rows } = await banco.query<{ t: string }>(
    `select distinct t from (select quando as t from ovi_itens where tipo in ('lembrete','compromisso') and quando > now() and quando <= $1 and not avisado and not concluido
     union select proxima from ovi_rotinas where ativa and proxima > now() and proxima <= $1) x order by t limit 500`, [ate])
  for (let i = 0; i < rows.length; i += 20) await Promise.all(rows.slice(i, i + 20).map((r) => agendar(r.t)))
  await Promise.allSettled([despertar(), conferirPrecos()])
}

/** Quando o relógio passou pela última vez; null se nunca. */
export async function ultimaPassada() {
  return (await (await db()).query<{ valor: string }>(`select valor from ovi_config where chave='relogio'`)).rows[0]?.valor ?? null
}
