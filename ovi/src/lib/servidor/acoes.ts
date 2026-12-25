import { z } from 'zod'
import type { AcaoRegistrada, Confirmacao } from '@/lib/tipos'
import { db, novoId } from './db'
import { ErroOvi, traduzirErro } from './erros'
import * as google from './google'
import { formatar } from './tempo'

export type Origem = 'conversa' | 'rotina' | 'confirmada' | 'segundo plano'

/** Registro do que o OVI fez, para a pessoa conferir em Atividade. */
export async function registrar(eu: string, nome: string, resumo: string, ok: boolean, origem: Origem) {
  const banco = await db()
  await banco.query('insert into ovi_acoes (id, usuario_id, nome, resumo, ok, origem) values ($1,$2,$3,$4,$5,$6)', [novoId(), eu, nome, resumo.replace(/\s+/g, ' ').slice(0, 300), ok, origem])
  if (Math.random() < 0.02) await banco.query(`delete from ovi_acoes where usuario_id=$1 and criado_em < now() - interval '90 days'`, [eu])
}
export const listarAcoes = async (eu: string) =>
  (await (await db()).query<AcaoRegistrada>('select id, nome, resumo, ok, origem, criado_em from ovi_acoes where usuario_id=$1 order by criado_em desc limit 100', [eu])).rows
export const limparAcoes = async (eu: string) => void (await (await db()).query('delete from ovi_acoes where usuario_id=$1', [eu]))

// Ações externas: a IA só prepara. Quem dispara é a pessoa, tocando no botão, e cada pedido vale uma vez.
const email = z.email().max(200)
export const ESQUEMAS = {
  enviar_email: z.object({ para: z.array(email).min(1).max(10), assunto: z.string().trim().max(250), texto: z.string().trim().min(1).max(20_000), respondendo: z.string().regex(/^[\w-]{1,60}$/).optional() }),
  criar_evento: z.object({ titulo: z.string().trim().min(1).max(250), inicio: z.iso.datetime(), fim: z.iso.datetime(), fuso: z.string(), local: z.string().max(300).optional(), detalhes: z.string().max(4000).optional(), convidados: z.array(email).max(20).default([]) }),
  apagar_evento: z.object({ id: z.string().regex(/^[\w-]{1,300}$/), titulo: z.string().max(250), quando: z.string().max(200) }),
}
export type TipoAcao = keyof typeof ESQUEMAS

export function descrever(tipo: string, d: Record<string, unknown>): Omit<Confirmacao, 'id'> {
  if (tipo === 'enviar_email') {
    const e = d as z.infer<typeof ESQUEMAS.enviar_email>
    return { tipo, titulo: 'Enviar este e-mail?', botao: 'Enviar', linhas: [['Para', e.para.join(', ')], ['Assunto', e.assunto || '(sem assunto)']], texto: e.texto }
  }
  if (tipo === 'criar_evento') {
    const e = d as z.infer<typeof ESQUEMAS.criar_evento>
    return { tipo, titulo: 'Criar no Google Agenda?', botao: 'Criar evento', linhas: [['O quê', e.titulo], ['Começa', formatar(e.inicio, e.fuso)], ['Termina', formatar(e.fim, e.fuso)], ...(e.local ? [['Onde', e.local] as [string, string]] : []), ...(e.convidados.length ? [['Convite por e-mail', e.convidados.join(', ')] as [string, string]] : [])], texto: e.detalhes ?? '' }
  }
  const e = d as z.infer<typeof ESQUEMAS.apagar_evento>
  return { tipo, titulo: 'Apagar do Google Agenda?', botao: 'Apagar evento', linhas: [['O quê', e.titulo], ['Quando', e.quando]], texto: '' }
}

export async function pedirConfirmacao(eu: string, tipo: TipoAcao, dados: unknown): Promise<Confirmacao> {
  const d = ESQUEMAS[tipo].parse(dados) as Record<string, unknown>
  const banco = await db(), id = novoId()
  await banco.query(`delete from ovi_pendentes where usuario_id=$1 and expira_em < now()`, [eu])
  await banco.query(`insert into ovi_pendentes (id, usuario_id, tipo, dados, expira_em) values ($1,$2,$3,$4, now() + interval '24 hours')`, [id, eu, tipo, JSON.stringify(d)])
  return { id, ...descrever(tipo, d) }
}
export async function listarPendentes(eu: string): Promise<Confirmacao[]> {
  const { rows } = await (await db()).query<{ id: string; tipo: string; dados: Record<string, unknown> }>(
    `select id, tipo, dados from ovi_pendentes where usuario_id=$1 and situacao='pendente' and expira_em > now() order by criado_em limit 20`, [eu])
  return rows.map((r) => ({ id: r.id, ...descrever(r.tipo, r.dados) }))
}

export async function decidir(eu: string, id: string, sim: boolean) {
  const banco = await db()
  // Muda de situação antes de agir: dois toques, ou duas abas, nunca enviam duas vezes.
  const { rows } = await banco.query<{ tipo: TipoAcao; dados: unknown }>(
    `update ovi_pendentes set situacao=$3 where id=$1 and usuario_id=$2 and situacao='pendente' and expira_em > now() returning tipo, dados`, [id, eu, sim ? 'feita' : 'recusada'])
  if (!rows[0]) throw new ErroOvi('nao_encontrado', 'Esse pedido já foi respondido ou venceu.', 404)
  const { tipo } = rows[0]
  if (!sim) return { texto: 'Cancelado. Nada foi enviado.' }
  let resumo = ''
  try {
    if (tipo === 'enviar_email') { const d = ESQUEMAS.enviar_email.parse(rows[0].dados); resumo = `E-mail para ${d.para.join(', ')}: ${d.assunto}`; await google.enviarEmail(eu, d) }
    else if (tipo === 'criar_evento') { const d = ESQUEMAS.criar_evento.parse(rows[0].dados); resumo = `Evento "${d.titulo}" no Google Agenda`; await google.criarEvento(eu, d) }
    else { const d = ESQUEMAS.apagar_evento.parse(rows[0].dados); resumo = `Evento "${d.titulo}" apagado do Google Agenda`; await google.apagarEvento(eu, d.id) }
  } catch (e) {
    const erro = traduzirErro(e, 'Google')
    // Só volta a valer quando é certo que o Google recusou; se a resposta se perdeu, repetir poderia duplicar.
    if (erro.codigo === 'google_recusou' || erro.codigo === 'google_desligado') await banco.query(`update ovi_pendentes set situacao='pendente' where id=$1`, [id])
    await registrar(eu, tipo, resumo, false, 'confirmada')
    throw erro
  }
  await registrar(eu, tipo, resumo, true, 'confirmada')
  return { texto: tipo === 'enviar_email' ? 'E-mail enviado.' : tipo === 'criar_evento' ? 'Evento criado na sua agenda.' : 'Evento apagado.' }
}
