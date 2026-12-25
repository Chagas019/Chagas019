import * as webpush from 'web-push'
import { cifrar, decifrar } from './cofre'
import { db } from './db'
import { enderecoDoSite } from './email'
import { ErroOvi } from './erros'
import { redeDeTeste } from './rede'

// Notificações com o OVI fechado (Web Push). As chaves nascem sozinhas na primeira vez e ficam no banco, a privada cifrada.

/** Só os serviços dos próprios navegadores: o endereço vem do cliente e não pode apontar para qualquer lugar. */
const SERVICOS = /(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/

async function chaves(): Promise<{ publica: string; privada: string }> {
  const banco = await db()
  const ler = async () => (await banco.query<{ valor: { publica: string; privada: string } }>(`select valor from ovi_config where chave='push'`)).rows[0]?.valor
  let v = await ler()
  if (!v) {
    const n = webpush.generateVAPIDKeys()
    await banco.query(`insert into ovi_config (chave, valor) values ('push', $1) on conflict do nothing`, [JSON.stringify({ publica: n.publicKey, privada: cifrar(n.privateKey) })])
    v = (await ler())!
  }
  return { publica: v.publica, privada: decifrar(v.privada) }
}
export const chavePublica = async () => (await chaves()).publica

export async function inscrever(eu: string, s: { endpoint: string; p256dh: string; auth: string }) {
  const u = new URL(s.endpoint)
  if (!redeDeTeste() && (u.protocol !== 'https:' || u.port || !SERVICOS.test(u.hostname))) throw new ErroOvi('invalido', 'Este navegador usa um serviço de notificações que eu não conheço.')
  const banco = await db()
  // O mesmo navegador passa a avisar só quem está conectado nele agora.
  await banco.query(`insert into ovi_push (endpoint, usuario_id, p256dh, auth) values ($1,$2,$3,$4)
    on conflict (endpoint) do update set usuario_id=excluded.usuario_id, p256dh=excluded.p256dh, auth=excluded.auth`, [s.endpoint, eu, s.p256dh, s.auth])
  await banco.query('delete from ovi_push where usuario_id=$1 and endpoint not in (select endpoint from ovi_push where usuario_id=$1 order by criado_em desc limit 10)', [eu])
}
export async function desinscrever(eu: string, endpoint: string) {
  await (await db()).query('delete from ovi_push where usuario_id=$1 and endpoint=$2', [eu, endpoint])
}

/** Devolve em quantos aparelhos o aviso foi aceito. */
export async function empurrar(eu: string, aviso: { titulo: string; texto: string; tela?: string; marca?: string }) {
  const banco = await db()
  const { rows } = await banco.query<{ endpoint: string; p256dh: string; auth: string }>('select endpoint, p256dh, auth from ovi_push where usuario_id=$1', [eu])
  if (!rows.length) return 0
  const k = await chaves(), site = enderecoDoSite()
  const envios = await Promise.all(rows.map(async (s) => {
    try {
      const d = webpush.generateRequestDetails({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify({ ...aviso, texto: aviso.texto.slice(0, 600) }), {
        TTL: 86400, urgency: 'high', vapidDetails: { subject: site.startsWith('https') ? site : 'https://ovi-assistente.vercel.app', publicKey: k.publica, privateKey: k.privada },
      })
      const r = await fetch(d.endpoint, { method: 'POST', headers: d.headers as Record<string, string>, body: new Uint8Array(d.body as Buffer), signal: AbortSignal.timeout(10_000), redirect: 'error' })
      // Permissão retirada ou navegador reinstalado: não adianta insistir.
      if (r.status === 404 || r.status === 410) await banco.query('delete from ovi_push where endpoint=$1', [s.endpoint])
      if (!r.ok) console.error('[ovi] push recusado', r.status)
      return r.ok
    } catch (e) { console.error('[ovi] push', (e as Error).message); return false }
  }))
  return envios.filter(Boolean).length
}
