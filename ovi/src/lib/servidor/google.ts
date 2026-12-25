import { createHash, randomBytes } from 'node:crypto'
import { cifrar, decifrar, lerChave } from './cofre'
import { db } from './db'
import { enderecoDoSite } from './email'
import { ErroOvi } from './erros'
import { redeDeTeste } from './rede'
import { resumir } from './senhas'
import { decodificar } from './pagina'
import { formatar } from './tempo'

// Gmail e Google Agenda de cada pessoa, pela tela oficial de permissão do Google (OAuth com PKCE).
// As chaves de acesso ficam cifradas no banco e nunca vão ao navegador nem à IA.

const teste = () => (redeDeTeste() ? process.env.OVI_GOOGLE_TESTE : '')
const URLS = () => {
  const t = teste()
  return t ? { entrar: `${t}/entrar`, token: `${t}/token`, revogar: `${t}/revogar`, gmail: `${t}/gmail`, agenda: `${t}/agenda` }
    : { entrar: 'https://accounts.google.com/o/oauth2/v2/auth', token: 'https://oauth2.googleapis.com/token', revogar: 'https://oauth2.googleapis.com/revoke', gmail: 'https://gmail.googleapis.com/gmail/v1/users/me', agenda: 'https://www.googleapis.com/calendar/v3/calendars/primary' }
}
const ESCOPOS = ['openid', 'email', 'https://www.googleapis.com/auth/gmail.readonly', 'https://www.googleapis.com/auth/gmail.send', 'https://www.googleapis.com/auth/calendar.events']
export const enderecoDeVolta = () => `${enderecoDoSite()}/api/google/volta`
const credenciais = async () => ({ id: await lerChave('google_id'), segredo: await lerChave('google_segredo') })

export async function situacaoGoogle(eu: string) {
  const c = await credenciais()
  const { rows } = await (await db()).query<{ email: string }>('select email from ovi_google where usuario_id=$1', [eu])
  return { configurado: !!(c.id && c.segredo), email: rows[0]?.email ?? null, volta: enderecoDeVolta() }
}

/** Endereço da tela de permissão. O "estado" vale uma vez, por 10 minutos, e só no navegador que começou. */
export async function comecarLigacao(eu: string) {
  const c = await credenciais()
  if (!c.id || !c.segredo) throw new ErroOvi('sem_google', 'A conexão com o Google ainda não foi configurada neste OVI.', 503)
  const estado = randomBytes(32).toString('base64url'), verificador = randomBytes(48).toString('base64url')
  const banco = await db()
  await banco.query('delete from ovi_ligacoes where expira_em < now() or usuario_id=$1', [eu])
  await banco.query(`insert into ovi_ligacoes (estado, usuario_id, verificador, expira_em) values ($1,$2,$3, now() + interval '10 minutes')`, [resumir(estado), eu, cifrar(verificador)])
  const u = new URL(URLS().entrar)
  u.search = new URLSearchParams({
    client_id: c.id, redirect_uri: enderecoDeVolta(), response_type: 'code', scope: ESCOPOS.join(' '), access_type: 'offline', prompt: 'consent', state: estado,
    code_challenge: createHash('sha256').update(verificador).digest('base64url'), code_challenge_method: 'S256',
  }).toString()
  return { url: u.href, estado }
}

async function pedirToken(campos: Record<string, string>) {
  const c = await credenciais()
  const r = await fetch(URLS().token, { method: 'POST', body: new URLSearchParams({ client_id: c.id, client_secret: c.segredo, ...campos }), signal: AbortSignal.timeout(15_000) })
  const j = (await r.json().catch(() => ({}))) as { access_token?: string; refresh_token?: string; expires_in?: number; id_token?: string; scope?: string; error?: string }
  return { ok: r.ok && !!j.access_token, ...j }
}

export async function concluirLigacao(estado: string, codigo: string) {
  const banco = await db()
  const { rows } = await banco.query<{ usuario_id: string; verificador: string }>('delete from ovi_ligacoes where estado=$1 and expira_em > now() returning usuario_id, verificador', [resumir(estado)])
  if (!rows[0]) return 'vencida'
  const t = await pedirToken({ grant_type: 'authorization_code', code: codigo, redirect_uri: enderecoDeVolta(), code_verifier: decifrar(rows[0].verificador) })
  if (!t.ok || !t.refresh_token) { console.error('[ovi] google', t.error); return 'erro' }
  // Na tela do Google dá para desmarcar permissões: sem todas, as ferramentas falhariam depois.
  const dadas = new Set((t.scope ?? '').split(' '))
  if (!ESCOPOS.slice(2).every((e) => dadas.has(e))) return 'faltou_permissao'
  let email = ''
  // Veio direto do Google por HTTPS nesta mesma resposta; é só para mostrar qual conta está ligada.
  try { email = String(JSON.parse(Buffer.from(t.id_token!.split('.')[1], 'base64url').toString()).email ?? '') } catch { /* fica sem o e-mail */ }
  await banco.query(
    `insert into ovi_google (usuario_id, email, renovar, acesso, expira_em) values ($1,$2,$3,$4,$5)
     on conflict (usuario_id) do update set email=excluded.email, renovar=excluded.renovar, acesso=excluded.acesso, expira_em=excluded.expira_em, criado_em=now()`,
    [rows[0].usuario_id, email || 'Conta Google', cifrar(t.refresh_token), cifrar(t.access_token!), new Date(Date.now() + (t.expires_in ?? 3600) * 1000)])
  return 'ligada'
}

export async function desligarGoogle(eu: string) {
  const { rows } = await (await db()).query<{ renovar: string }>('delete from ovi_google where usuario_id=$1 returning renovar', [eu])
  if (rows[0]) try { await fetch(URLS().revogar, { method: 'POST', body: new URLSearchParams({ token: decifrar(rows[0].renovar) }), signal: AbortSignal.timeout(8000) }) } catch (e) { console.error('[ovi] revogar', (e as Error).message) }
}

const desligado = () => new ErroOvi('google_desligado', 'a conta Google não está conectada (ou a permissão venceu). Conecte em Configurações → Google.', 409)
async function acesso(eu: string) {
  const banco = await db()
  const { rows } = await banco.query<{ renovar: string; acesso: string; expira_em: string }>('select renovar, acesso, expira_em from ovi_google where usuario_id=$1', [eu])
  if (!rows[0]) throw desligado()
  if (new Date(rows[0].expira_em).getTime() > Date.now() + 60_000) return decifrar(rows[0].acesso)
  const t = await pedirToken({ grant_type: 'refresh_token', refresh_token: decifrar(rows[0].renovar) })
  if (!t.ok) {
    if (t.error === 'invalid_grant') { await banco.query('delete from ovi_google where usuario_id=$1', [eu]); throw desligado() }
    throw new ErroOvi('google', 'o Google não renovou o acesso agora. Tente de novo.', 502)
  }
  await banco.query('update ovi_google set acesso=$2, expira_em=$3 where usuario_id=$1', [eu, cifrar(t.access_token!), new Date(Date.now() + (t.expires_in ?? 3600) * 1000)])
  return t.access_token!
}

async function chamar<T>(eu: string, url: string, metodo = 'GET', corpo?: unknown): Promise<T> {
  const token = await acesso(eu)
  const r = await fetch(url, { method: metodo, headers: { authorization: `Bearer ${token}`, ...(corpo ? { 'content-type': 'application/json' } : {}) }, body: corpo ? JSON.stringify(corpo) : undefined, signal: AbortSignal.timeout(20_000) })
    .catch(() => { throw new ErroOvi('google', 'o Google não respondeu. Antes de repetir, confira se a ação já aconteceu.', 502) })
  if (r.status === 401) throw desligado()
  if (!r.ok) {
    const motivo = ((await r.json().catch(() => ({}))) as { error?: { message?: string } }).error?.message ?? ''
    throw new ErroOvi(r.status < 500 ? 'google_recusou' : 'google', `o Google recusou (${r.status}): ${motivo.slice(0, 200)}`, 502)
  }
  return r.status === 204 ? (undefined as T) : ((await r.json()) as T)
}

interface Parte { mimeType?: string; body?: { data?: string }; parts?: Parte[]; headers?: { name: string; value: string }[] }
interface MensagemGmail { id: string; threadId: string; snippet?: string; labelIds?: string[]; internalDate?: string; payload?: Parte }
const cabecalho = (m: MensagemGmail, n: string) => m.payload?.headers?.find((h) => h.name.toLowerCase() === n.toLowerCase())?.value ?? ''

export async function buscarEmails(eu: string, busca: string, maximo: number, fuso: string) {
  const { gmail } = URLS()
  const { messages = [] } = await chamar<{ messages?: { id: string }[] }>(eu, `${gmail}/messages?${new URLSearchParams({ q: busca, maxResults: String(maximo) })}`)
  const l = await Promise.all(messages.map((m) => chamar<MensagemGmail>(eu, `${gmail}/messages/${encodeURIComponent(m.id)}?format=metadata&metadataHeaders=From&metadataHeaders=Subject`)))
  return l.map((m) => `id=${m.id}${m.labelIds?.includes('UNREAD') ? ' [não lido]' : ''} | ${formatar(new Date(Number(m.internalDate)), fuso)} | de: ${cabecalho(m, 'From')} | assunto: ${cabecalho(m, 'Subject')} | ${decodificar(m.snippet ?? '')}`)
}

function textoDe(p?: Parte, tipo = 'text/plain'): string {
  if (!p) return ''
  if (p.mimeType === tipo && p.body?.data) return Buffer.from(p.body.data, 'base64url').toString('utf8')
  for (const x of p.parts ?? []) { const t = textoDe(x, tipo); if (t) return t }
  return ''
}
export async function lerEmail(eu: string, id: string, fuso: string) {
  const m = await chamar<MensagemGmail>(eu, `${URLS().gmail}/messages/${encodeURIComponent(id)}?format=full`)
  const texto = textoDe(m.payload) || decodificar(textoDe(m.payload, 'text/html').replace(/<(style|script)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/[ \t]+/g, ' ')
  return `De: ${cabecalho(m, 'From')}\nPara: ${cabecalho(m, 'To')}\nAssunto: ${cabecalho(m, 'Subject')}\nData: ${formatar(new Date(Number(m.internalDate)), fuso)}\n\n${texto.trim().slice(0, 12_000) || m.snippet || '(sem texto)'}`
}

/** Cabeçalho com acento vai em pedaços codificados (RFC 2047), cada um abaixo de 75 letras. */
const emUtf8 = (t: string) => (/^[\x20-\x7e]*$/.test(t) ? t : t.match(/.{1,11}/gu)!.map((x) => `=?UTF-8?B?${Buffer.from(x).toString('base64')}?=`).join('\r\n '))
export function montarEmail(d: { para: string[]; assunto: string; texto: string }, resposta?: { id: string; referencias: string }) {
  const linha = (t: string) => t.replace(/[\r\n]+/g, ' ')
  return [
    `To: ${d.para.map(linha).join(', ')}`, `Subject: ${emUtf8(linha(d.assunto))}`,
    ...(resposta?.id ? [`In-Reply-To: ${linha(resposta.id)}`, `References: ${linha(`${resposta.referencias} ${resposta.id}`.trim())}`] : []),
    'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '',
    (Buffer.from(d.texto).toString('base64').match(/.{1,76}/g) ?? []).join('\r\n'),
  ].join('\r\n')
}
export async function enviarEmail(eu: string, d: { para: string[]; assunto: string; texto: string; respondendo?: string }) {
  const { gmail } = URLS()
  let resposta: { id: string; referencias: string } | undefined, threadId: string | undefined
  if (d.respondendo) {
    const m = await chamar<MensagemGmail>(eu, `${gmail}/messages/${encodeURIComponent(d.respondendo)}?format=metadata&metadataHeaders=Message-ID&metadataHeaders=References`)
    threadId = m.threadId
    resposta = { id: cabecalho(m, 'Message-ID'), referencias: cabecalho(m, 'References') }
  }
  await chamar(eu, `${gmail}/messages/send`, 'POST', { raw: Buffer.from(montarEmail(d, resposta)).toString('base64url'), ...(threadId ? { threadId } : {}) })
}

interface Evento { id: string; summary?: string; location?: string; start?: { dateTime?: string; date?: string }; end?: { dateTime?: string; date?: string } }
const quandoE = (e: Evento, fuso: string) => (e.start?.dateTime ? formatar(e.start.dateTime, fuso) : `${e.start?.date} (dia todo)`)
export async function listarEventos(eu: string, de: Date, ate: Date, fuso: string) {
  const { items = [] } = await chamar<{ items?: Evento[] }>(eu, `${URLS().agenda}/events?${new URLSearchParams({ timeMin: de.toISOString(), timeMax: ate.toISOString(), singleEvents: 'true', orderBy: 'startTime', maxResults: '50' })}`)
  return items.map((e) => `id=${e.id} | ${quandoE(e, fuso)} | ${e.summary ?? '(sem título)'}${e.location ? ` | ${e.location}` : ''}`)
}
export async function verEvento(eu: string, id: string, fuso: string) {
  const e = await chamar<Evento>(eu, `${URLS().agenda}/events/${encodeURIComponent(id)}`)
  return { id: e.id, titulo: (e.summary ?? '(sem título)').slice(0, 250), quando: quandoE(e, fuso) }
}
export async function criarEvento(eu: string, d: { titulo: string; inicio: string; fim: string; fuso: string; local?: string; detalhes?: string; convidados: string[] }) {
  await chamar(eu, `${URLS().agenda}/events?sendUpdates=${d.convidados.length ? 'all' : 'none'}`, 'POST', {
    summary: d.titulo, location: d.local, description: d.detalhes, start: { dateTime: d.inicio, timeZone: d.fuso }, end: { dateTime: d.fim, timeZone: d.fuso }, attendees: d.convidados.map((email) => ({ email })),
  })
}
export const apagarEvento = (eu: string, id: string) => chamar<void>(eu, `${URLS().agenda}/events/${encodeURIComponent(id)}`, 'DELETE')
