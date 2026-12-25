import { resumoDosDias, type Habito } from '@/lib/habitos'
import { db, novoId } from './db'
import { ErroOvi } from './erros'
import { isoLocal } from './tempo'

export const hojeEm = (fuso: string) => isoLocal(new Date(), fuso).slice(0, 10)
const simples = (t: string) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()

export async function listarHabitos(eu: string, fuso: string): Promise<Habito[]> {
  const { rows } = await (await db()).query<{ id: string; nome: string; dias: string[] | null }>(
    `select h.id, h.nome, array_agg(d.dia) filter (where d.dia is not null) as dias
     from ovi_habitos h left join ovi_habitos_dias d on d.habito_id=h.id where h.usuario_id=$1 group by h.id order by h.criado_em limit 50`, [eu])
  const hoje = hojeEm(fuso)
  return rows.map(({ id, nome, dias }) => ({ id, nome, ...resumoDosDias(dias ?? [], hoje) }))
}

export async function criarHabito(eu: string, nome: string, fuso: string) {
  const todos = await listarHabitos(eu, fuso)
  const igual = todos.find((h) => simples(h.nome) === simples(nome))
  if (igual) return igual
  if (todos.length >= 50) throw new ErroOvi('invalido', 'São 50 hábitos no máximo. Apague algum primeiro.')
  const id = novoId()
  await (await db()).query('insert into ovi_habitos (id, nome, usuario_id) values ($1,$2,$3)', [id, nome, eu])
  return { id, nome, ...resumoDosDias([], hojeEm(fuso)) }
}

export async function marcarHabito(eu: string, id: string, feito: boolean, fuso: string) {
  const banco = await db()
  if (!(await banco.query('select id from ovi_habitos where id=$1 and usuario_id=$2', [id, eu])).rows[0]) throw new ErroOvi('nao_encontrado', 'Hábito não encontrado.', 404)
  await banco.query(feito
    ? 'insert into ovi_habitos_dias (habito_id, dia) values ($1,$2) on conflict do nothing'
    : 'delete from ovi_habitos_dias where habito_id=$1 and dia=$2', [id, hojeEm(fuso)])
  return (await listarHabitos(eu, fuso)).find((h) => h.id === id)!
}

export async function apagarHabito(eu: string, id: string) {
  const { rows } = await (await db()).query<{ nome: string }>('delete from ovi_habitos where id=$1 and usuario_id=$2 returning nome', [id, eu])
  if (!rows[0]) throw new ErroOvi('nao_encontrado', 'Hábito não encontrado.', 404)
  return rows[0]
}

/** Acha pelo nome dito em conversa. Só vale se não houver dúvida sobre qual é. */
export async function acharHabito(eu: string, nome: string, fuso: string) {
  const todos = await listarHabitos(eu, fuso), alvo = simples(nome)
  const exato = todos.find((h) => simples(h.nome) === alvo)
  const parecidos = todos.filter((h) => simples(h.nome).includes(alvo) || alvo.includes(simples(h.nome)))
  if (exato || parecidos.length === 1) return exato ?? parecidos[0]
  throw new Error(todos.length ? `não sei qual hábito é "${nome}". Existem: ${todos.map((h) => h.nome).join(', ')}` : 'ainda não há hábitos criados')
}
