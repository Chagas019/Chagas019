import { db, novoId } from './db'
import { ErroOvi } from './erros'
import type { Item, Memoria, TipoItem } from '@/lib/tipos'

const CAMPOS = 'id, tipo, titulo, detalhes, lista, quando, concluido, avisado'

export async function listarItens(tipo?: TipoItem, comConcluidos = true) {
  const { rows } = await (await db()).query<Item>(
    `select ${CAMPOS} from ovi_itens where ($1::text is null or tipo=$1) and ($2 or not concluido)
     order by concluido, quando nulls last, criado_em limit 500`,
    [tipo ?? null, comConcluidos],
  )
  return rows
}

export async function criarItem(i: { tipo: TipoItem; titulo: string; detalhes?: string; lista?: string; quando?: Date | null }) {
  const { rows } = await (await db()).query<Item>(
    `insert into ovi_itens (id, tipo, titulo, detalhes, lista, quando) values ($1,$2,$3,$4,$5,$6) returning ${CAMPOS}`,
    [novoId(), i.tipo, i.titulo, i.detalhes ?? '', i.lista ?? '', i.quando ?? null],
  )
  return rows[0]
}

export async function mudarItem(id: string, m: Partial<Pick<Item, 'titulo' | 'detalhes' | 'lista' | 'concluido' | 'avisado'>> & { quando?: Date | null }) {
  // Remarcar um horário faz o aviso valer de novo.
  const mudancas = { ...m, ...(m.quando !== undefined && m.avisado === undefined ? { avisado: false } : {}) }
  const nomes = (['titulo', 'detalhes', 'lista', 'quando', 'concluido', 'avisado'] as const).filter((n) => mudancas[n] !== undefined)
  if (!nomes.length) throw new ErroOvi('invalido', 'Nada para mudar.')
  const { rows } = await (await db()).query<Item>(
    `update ovi_itens set ${nomes.map((n, i) => `${n}=$${i + 2}`).join(', ')} where id=$1 returning ${CAMPOS}`,
    [id, ...nomes.map((n) => mudancas[n])],
  )
  if (!rows[0]) throw new ErroOvi('nao_encontrado', 'Item não encontrado.', 404)
  return rows[0]
}

export async function apagarItem(id: string) {
  const { rows } = await (await db()).query<{ titulo: string }>('delete from ovi_itens where id=$1 returning titulo', [id])
  if (!rows[0]) throw new ErroOvi('nao_encontrado', 'Item não encontrado.', 404)
  return rows[0]
}

/** Lembretes e compromissos cuja hora chegou e que ainda não foram avisados. */
export async function itensVencidos() {
  const { rows } = await (await db()).query<Item>(
    `select ${CAMPOS} from ovi_itens
     where tipo in ('lembrete','compromisso') and quando <= now() and not avisado and not concluido order by quando limit 20`,
  )
  return rows
}

export async function listarMemorias() {
  return (await (await db()).query<Memoria>('select id, conteudo, categoria, criado_em from ovi_memorias order by criado_em desc limit 500')).rows
}

export async function criarMemoria(conteudo: string, categoria: string) {
  const banco = await db()
  const igual = await banco.query<Memoria>('select id, conteudo, categoria, criado_em from ovi_memorias where lower(conteudo)=lower($1)', [conteudo])
  if (igual.rows[0]) return igual.rows[0]
  return (await banco.query<Memoria>(
    'insert into ovi_memorias (id, conteudo, categoria) values ($1,$2,$3) returning id, conteudo, categoria, criado_em',
    [novoId(), conteudo, categoria],
  )).rows[0]
}

export async function mudarMemoria(id: string, conteudo: string, categoria?: string) {
  const { rows } = await (await db()).query<Memoria>(
    'update ovi_memorias set conteudo=$2, categoria=coalesce($3, categoria) where id=$1 returning id, conteudo, categoria, criado_em',
    [id, conteudo, categoria ?? null],
  )
  if (!rows[0]) throw new ErroOvi('nao_encontrado', 'Memória não encontrada.', 404)
  return rows[0]
}

export async function apagarMemoria(id: string) {
  const { rows } = await (await db()).query('delete from ovi_memorias where id=$1 returning id', [id])
  if (!rows[0]) throw new ErroOvi('nao_encontrado', 'Memória não encontrada.', 404)
}
