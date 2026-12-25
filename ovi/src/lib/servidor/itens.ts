import { db, novoId } from './db'
import { ErroOvi } from './erros'
import { agendar } from './fila'
import type { Item, Memoria, TipoItem } from '@/lib/tipos'

const CAMPOS = 'id, tipo, titulo, detalhes, lista, quando, concluido, avisado'

export async function listarItens(eu: string, tipo?: TipoItem, comConcluidos = true) {
  const { rows } = await (await db()).query<Item>(
    `select ${CAMPOS} from ovi_itens where usuario_id=$3 and ($1::text is null or tipo=$1) and ($2 or not concluido)
     order by concluido, quando nulls last, criado_em limit 500`,
    [tipo ?? null, comConcluidos, eu],
  )
  return rows
}

export async function criarItem(eu: string, i: { tipo: TipoItem; titulo: string; detalhes?: string; lista?: string; quando?: Date | null }) {
  const { rows } = await (await db()).query<Item>(
    `insert into ovi_itens (id, tipo, titulo, detalhes, lista, quando, usuario_id) values ($1,$2,$3,$4,$5,$6,$7) returning ${CAMPOS}`,
    [novoId(), i.tipo, i.titulo, i.detalhes ?? '', i.lista ?? '', i.quando ?? null, eu],
  )
  await agendar(rows[0].quando)
  return rows[0]
}

export async function mudarItem(eu: string, id: string, m: Partial<Pick<Item, 'titulo' | 'detalhes' | 'lista' | 'concluido' | 'avisado'>> & { quando?: Date | null }) {
  // Remarcar um horário faz o aviso valer de novo.
  const mudancas = { ...m, ...(m.quando !== undefined && m.avisado === undefined ? { avisado: false } : {}) }
  const nomes = (['titulo', 'detalhes', 'lista', 'quando', 'concluido', 'avisado'] as const).filter((n) => mudancas[n] !== undefined)
  if (!nomes.length) throw new ErroOvi('invalido', 'Nada para mudar.')
  const { rows } = await (await db()).query<Item>(
    `update ovi_itens set ${nomes.map((n, i) => `${n}=$${i + 3}`).join(', ')}${m.quando !== undefined ? ', empurrado_em=null' : ''} where id=$1 and usuario_id=$2 returning ${CAMPOS}`,
    [id, eu, ...nomes.map((n) => mudancas[n])],
  )
  if (!rows[0]) throw new ErroOvi('nao_encontrado', 'Item não encontrado.', 404)
  if (m.quando) await agendar(rows[0].quando)
  return rows[0]
}

export async function apagarItem(eu: string, id: string) {
  const { rows } = await (await db()).query<{ titulo: string }>('delete from ovi_itens where id=$1 and usuario_id=$2 returning titulo', [id, eu])
  if (!rows[0]) throw new ErroOvi('nao_encontrado', 'Item não encontrado.', 404)
  return rows[0]
}

/** Lembretes e compromissos cuja hora chegou e ainda não foram avisados, e a hora do próximo. */
export async function itensVencidos(eu: string) {
  const { rows } = await (await db()).query<Item>(
    `select ${CAMPOS} from ovi_itens
     where usuario_id=$1 and tipo in ('lembrete','compromisso') and quando is not null and not avisado and not concluido order by quando limit 21`, [eu])
  const agora = Date.now(), venceu = (i: Item) => new Date(i.quando!).getTime() <= agora
  return { itens: rows.filter(venceu).slice(0, 20), proximo: rows.find((i) => !venceu(i))?.quando ?? null }
}

export async function listarMemorias(eu: string) {
  return (await (await db()).query<Memoria>('select id, conteudo, categoria, criado_em from ovi_memorias where usuario_id=$1 order by criado_em desc limit 500', [eu])).rows
}

export async function criarMemoria(eu: string, conteudo: string, categoria: string) {
  const banco = await db()
  const igual = await banco.query<Memoria>('select id, conteudo, categoria, criado_em from ovi_memorias where usuario_id=$2 and lower(conteudo)=lower($1)', [conteudo, eu])
  if (igual.rows[0]) return igual.rows[0]
  return (await banco.query<Memoria>(
    'insert into ovi_memorias (id, conteudo, categoria, usuario_id) values ($1,$2,$3,$4) returning id, conteudo, categoria, criado_em',
    [novoId(), conteudo, categoria, eu],
  )).rows[0]
}

export async function mudarMemoria(eu: string, id: string, conteudo: string, categoria?: string) {
  const { rows } = await (await db()).query<Memoria>(
    'update ovi_memorias set conteudo=$2, categoria=coalesce($3, categoria) where id=$1 and usuario_id=$4 returning id, conteudo, categoria, criado_em',
    [id, conteudo, categoria ?? null, eu],
  )
  if (!rows[0]) throw new ErroOvi('nao_encontrado', 'Memória não encontrada.', 404)
  return rows[0]
}

export async function apagarMemoria(eu: string, id: string) {
  const { rows } = await (await db()).query('delete from ovi_memorias where id=$1 and usuario_id=$2 returning id', [id, eu])
  if (!rows[0]) throw new ErroOvi('nao_encontrado', 'Memória não encontrada.', 404)
}
