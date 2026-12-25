import type { Preco } from '@/lib/tipos'
import { registrar } from './acoes'
import { db, novoId } from './db'
import { ErroOvi } from './erros'
import { lerProduto } from './pagina'
import { empurrar } from './push'
import { baixar, conferirUrl } from './rede'

const CAMPOS = 'id, nome, url, moeda, alvo, preco, historico, erro, verificado_em'
const MAXIMO = 20
export const dinheiro = (v: number, moeda: string) => { try { return v.toLocaleString('pt-BR', { style: 'currency', currency: moeda }) } catch { return `${moeda} ${v}` } }

export const listarPrecos = async (eu: string) => (await (await db()).query<Preco>(`select ${CAMPOS} from ovi_precos where usuario_id=$1 order by criado_em desc`, [eu])).rows

export async function vigiarPreco(eu: string, d: { url: string; alvo?: number; nome?: string }): Promise<Preco> {
  const url = conferirUrl(d.url).href
  const banco = await db()
  if ((await banco.query<{ n: number }>('select count(*)::int as n from ovi_precos where usuario_id=$1', [eu])).rows[0].n >= MAXIMO) throw new ErroOvi('invalido', `Já são ${MAXIMO} produtos vigiados. Remova algum antes.`)
  if ((await banco.query('select 1 from ovi_precos where usuario_id=$1 and url=$2', [eu, url])).rows[0]) throw new ErroOvi('invalido', 'Esse produto já está sendo vigiado.')
  const p = lerProduto((await baixar(url)).html)
  // Só vigia o que consegue ler de verdade.
  if (!p) throw new ErroOvi('sem_preco', 'Essa loja não informa o preço de um jeito que eu consiga ler. Tente o link do mesmo produto em outra loja.', 422)
  const { rows } = await banco.query<Preco>(
    `insert into ovi_precos (id, usuario_id, nome, url, moeda, alvo, preco, historico, proxima, verificado_em) values ($1,$2,$3,$4,$5,$6,$7,$8, now() + interval '12 hours', now()) returning ${CAMPOS}`,
    [novoId(), eu, d.nome || p.nome, url, p.moeda, d.alvo ?? null, p.preco, JSON.stringify([{ em: new Date().toISOString(), preco: p.preco }])])
  return rows[0]
}
export async function mudarAlvo(eu: string, id: string, alvo: number | null) {
  const { rows } = await (await db()).query<Preco>(`update ovi_precos set alvo=$3 where id=$1 and usuario_id=$2 returning ${CAMPOS}`, [id, eu, alvo])
  if (!rows[0]) throw new ErroOvi('nao_encontrado', 'Produto não encontrado.', 404)
  return rows[0]
}
export async function pararPreco(eu: string, id: string) {
  const { rows } = await (await db()).query<{ nome: string }>('delete from ovi_precos where id=$1 and usuario_id=$2 returning nome', [id, eu])
  if (!rows[0]) throw new ErroOvi('nao_encontrado', 'Produto não encontrado.', 404)
  return rows[0]
}

type Linha = Preco & { usuario_id: string }
export async function conferir(l: Linha) {
  const banco = await db()
  let p
  try {
    p = lerProduto((await baixar(l.url)).html)
    if (!p) throw new Error('a loja não mostrou o preço desta vez')
  } catch (e) { return void (await banco.query('update ovi_precos set erro=$2, verificado_em=now() where id=$1', [l.id, (e as Error).message.slice(0, 200)])) }
  const historico = [...l.historico, { em: new Date().toISOString(), preco: p.preco }].slice(-60)
  await banco.query(`update ovi_precos set preco=$2, moeda=$3, historico=$4, erro='', verificado_em=now() where id=$1`, [l.id, p.preco, p.moeda, JSON.stringify(historico)])
  if (l.preco === null || p.moeda !== l.moeda || p.preco >= l.preco) return
  const chegou = l.alvo !== null && p.preco <= l.alvo
  // Centavos a menos não merecem interromper ninguém.
  if (!chegou && p.preco > l.preco * 0.99) return
  const texto = `${l.nome}: de ${dinheiro(l.preco, l.moeda)} por ${dinheiro(p.preco, p.moeda)}`
  await registrar(l.usuario_id, 'preco_caiu', `Preço caiu. ${texto}`, true, 'segundo plano')
  await empurrar(l.usuario_id, { titulo: chegou ? 'Chegou no preço que você queria' : 'O preço caiu', texto, tela: 'precos', marca: `preco-${l.id}` })
}

export async function conferirPrecos() {
  // Reserva antes de abrir as páginas: dois servidores acordando juntos não conferem o mesmo produto.
  const { rows } = await (await db()).query<Linha>(
    `update ovi_precos set proxima=now() + interval '12 hours' where id in (select id from ovi_precos where proxima <= now() order by proxima limit 12 for update skip locked) returning ${CAMPOS}, usuario_id`)
  await Promise.allSettled(rows.map(conferir))
  return rows.length
}
export async function conferirAgora(eu: string, id: string) {
  const { rows } = await (await db()).query<Linha>(`update ovi_precos set proxima=now() + interval '12 hours' where id=$1 and usuario_id=$2 returning ${CAMPOS}, usuario_id`, [id, eu])
  if (!rows[0]) throw new ErroOvi('nao_encontrado', 'Produto não encontrado.', 404)
  await conferir(rows[0])
}
