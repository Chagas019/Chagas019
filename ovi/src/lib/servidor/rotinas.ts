import type { Rotina } from '@/lib/tipos'
import type { Usuario } from './acesso'
import { registrar } from './acoes'
import { lerConfig } from './config'
import { db, novoId } from './db'
import { ErroOvi, traduzirErro } from './erros'
import { executar, ferramentasDisponiveis, memoriaNoPrompt, NAS_ROTINAS, rotuloDe } from './ferramentas'
import { agendar } from './fila'
import { FiltroFala } from './filtro'
import { iaAtiva } from './ia'
import { listarMemorias } from './itens'
import { gastarIa } from './limites'
import { Links } from './links'
import { promptFixo } from './personalidade'
import { empurrar } from './push'
import { proximaVez } from './tempo'

const CAMPOS = 'id, titulo, pedido, hora, dias, ativa, proxima, ultima, erro, conversa_id'
const MAXIMO = 10
export const listarRotinas = async (eu: string) => (await (await db()).query<Rotina>(`select ${CAMPOS} from ovi_rotinas where usuario_id=$1 order by hora`, [eu])).rows

export async function criarRotina(eu: string, d: { titulo: string; pedido: string; hora: string; dias: string; fuso: string }) {
  const banco = await db()
  if ((await banco.query<{ n: number }>('select count(*)::int as n from ovi_rotinas where usuario_id=$1', [eu])).rows[0].n >= MAXIMO) throw new ErroOvi('invalido', `Já são ${MAXIMO} rotinas. Apague alguma antes.`)
  const proxima = proximaVez(d.hora, d.dias, d.fuso)
  if (!proxima) throw new ErroOvi('invalido', 'Escolha pelo menos um dia da semana.')
  const { rows } = await banco.query<Rotina>(`insert into ovi_rotinas (id, usuario_id, titulo, pedido, hora, dias, fuso, proxima) values ($1,$2,$3,$4,$5,$6,$7,$8) returning ${CAMPOS}`, [novoId(), eu, d.titulo, d.pedido, d.hora, d.dias, d.fuso, proxima])
  await agendar(proxima)
  return rows[0]
}
export async function ligarRotina(eu: string, id: string, ativa: boolean) {
  const banco = await db()
  const { rows } = await banco.query<{ hora: string; dias: string; fuso: string }>('select hora, dias, fuso from ovi_rotinas where id=$1 and usuario_id=$2', [id, eu])
  if (!rows[0]) throw new ErroOvi('nao_encontrado', 'Rotina não encontrada.', 404)
  const proxima = proximaVez(rows[0].hora, rows[0].dias, rows[0].fuso)!
  const r = (await banco.query<Rotina>(`update ovi_rotinas set ativa=$3, proxima=$4, erro='' where id=$1 and usuario_id=$2 returning ${CAMPOS}`, [id, eu, ativa, proxima])).rows[0]
  if (ativa) await agendar(proxima)
  return r
}
export async function apagarRotina(eu: string, id: string) {
  const { rows } = await (await db()).query<{ titulo: string }>('delete from ovi_rotinas where id=$1 and usuario_id=$2 returning titulo', [id, eu])
  if (!rows[0]) throw new ErroOvi('nao_encontrado', 'Rotina não encontrada.', 404)
  return rows[0]
}

type Linha = Rotina & { usuario_id: string; fuso: string }
/** Faz o pedido à IA sem ninguém na tela, guarda na conversa da rotina e avisa no celular. */
async function rodar(r: Linha) {
  const banco = await db()
  const eu = (await banco.query<Usuario>(`select id, nome, email, papel, preferencias, '' as sessao from ovi_usuarios where id=$1`, [r.usuario_id])).rows[0]
  try {
    const config = await lerConfig(eu)
    const ia = await iaAtiva(config)
    await gastarIa(eu, config.limiteDiario)
    // Sem a pessoa olhando, só consulta e prepara: nada que apague ou altere.
    const lista = (await ferramentasDisponiveis(eu.id, ia.provedor === 'anthropic')).filter((f) => NAS_ROTINAS.has(f.nome))
    let conversaId = r.conversa_id ?? ''
    if (!conversaId || !(await banco.query('select 1 from ovi_conversas where id=$1 and usuario_id=$2', [conversaId, eu.id])).rows[0]) {
      conversaId = novoId()
      await banco.query('insert into ovi_conversas (id, titulo, usuario_id) values ($1,$2,$3)', [conversaId, `Rotina: ${r.titulo}`.slice(0, 60), eu.id])
      await banco.query('update ovi_rotinas set conversa_id=$2 where id=$1', [r.id, conversaId])
    }
    const links = new Links(), fontes: { url: string; titulo: string }[] = [], acoes: { nome: string; rotulo: string; ok: boolean }[] = []
    links.doTexto(r.pedido)
    const filtro = new FiltroFala()
    let texto = '', confirmar = 0
    const acharFonte = (url: string, titulo: string) => { links.incluir(url); if (/^https?:/.test(url) && !fontes.some((f) => f.url === url)) fontes.push({ url, titulo }) }
    const contexto = { eu: eu.id, fuso: r.fuso, conversaId, origem: 'rotina' as const, links, aoAcharFonte: acharFonte, aoComandar() {}, aoOferecer() {}, aoConfirmar() { confirmar++ } }
    for await (const e of ia.ia.conversar({
      modelo: ia.modelo, chave: ia.chave, baseUrl: ia.baseUrl,
      sistemaFixo: `${promptFixo(config, eu.nome, false, { pesquisa: ia.provedor === 'anthropic' || lista.some((f) => f.nome === 'pesquisar_na_internet'), google: lista.some((f) => f.nome === 'buscar_emails') })}\n\nIsto é uma rotina automática: a pessoa não está na tela agora e vai ler depois, começando por uma notificação. Faça o pedido até o fim sem perguntar nada e comece pela informação mais importante.`,
      sistemaVariavel: memoriaNoPrompt({ ...config, memoriaAutomatica: false }, await listarMemorias(eu.id), r.fuso),
      historico: [{ papel: 'user', texto: r.pedido }], ferramentas: lista, sinal: AbortSignal.timeout(200_000),
      async executar(nome, entrada) {
        const x = await executar(lista, nome, entrada, contexto)
        acoes.push({ nome, rotulo: rotuloDe(nome), ok: !x.erro })
        return x
      },
    })) {
      if (e.tipo === 'texto') texto += filtro.empurrar(e.texto).texto
      else if (e.tipo === 'fonte') acharFonte(e.url, e.titulo)
    }
    texto = (texto + filtro.fechar().texto).trim()
    if (!texto) throw new ErroOvi('vazio', 'A IA não devolveu nenhum texto.', 502)
    await banco.query('insert into ovi_mensagens (id, conversa_id, papel, texto) values ($1,$2,$3,$4)', [novoId(), conversaId, 'user', r.pedido])
    await banco.query(`insert into ovi_mensagens (id, conversa_id, papel, texto, acoes, fontes) values ($1,$2,'assistant',$3,$4,$5)`, [novoId(), conversaId, texto, JSON.stringify(acoes), JSON.stringify(fontes)])
    await banco.query('update ovi_conversas set atualizado_em=now() where id=$1', [conversaId])
    await banco.query(`update ovi_rotinas set ultima=now(), erro='' where id=$1`, [r.id])
    await registrar(eu.id, 'rotina', `Rotina "${r.titulo}" pronta${confirmar ? ', com algo para você confirmar' : ''}`, true, 'rotina')
    await empurrar(eu.id, { titulo: r.titulo, texto: texto.replace(/[*_#`>|]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\s+/g, ' ').slice(0, 300), tela: `conversa=${conversaId}`, marca: `rotina-${r.id}` })
    return conversaId
  } catch (e) {
    const erro = traduzirErro(e)
    await banco.query('update ovi_rotinas set erro=$2 where id=$1', [r.id, erro.message.slice(0, 300)])
    await registrar(eu.id, 'rotina', `Rotina "${r.titulo}" não funcionou: ${erro.message}`, false, 'rotina')
    await empurrar(eu.id, { titulo: r.titulo, texto: 'Não consegui fazer esta rotina agora. Toque para ver o motivo.', tela: 'rotinas', marca: `rotina-${r.id}` })
    throw erro
  }
}

const ATRASO_MAXIMO = 6 * 3600_000
export async function rodarRotinas() {
  const banco = await db()
  const { rows } = await banco.query<Linha>(`select ${CAMPOS}, usuario_id, fuso from ovi_rotinas where ativa and proxima <= now() order by proxima limit 10`)
  const minhas: Linha[] = []
  for (const r of rows) {
    // Só um servidor consegue avançar o horário, e é ele quem executa.
    const { rows: ganhei } = await banco.query('update ovi_rotinas set proxima=$3 where id=$1 and proxima=$2 and ativa returning id', [r.id, r.proxima, proximaVez(r.hora, r.dias, r.fuso)])
    if (ganhei[0] && Date.now() - new Date(r.proxima).getTime() < ATRASO_MAXIMO) minhas.push(r)
  }
  await Promise.allSettled(minhas.map(rodar))
  return minhas.length
}
export async function rodarAgora(eu: string, id: string) {
  const { rows } = await (await db()).query<Linha>(`select ${CAMPOS}, usuario_id, fuso from ovi_rotinas where id=$1 and usuario_id=$2`, [id, eu])
  if (!rows[0]) throw new ErroOvi('nao_encontrado', 'Rotina não encontrada.', 404)
  return { conversaId: await rodar(rows[0]) }
}
