import dns from 'node:dns'
import http from 'node:http'
import https from 'node:https'
import net from 'node:net'
import zlib from 'node:zlib'
import { ErroOvi } from './erros'

// Baixa páginas escolhidas pela pessoa sem deixar ninguém usar o servidor para alcançar redes internas:
// só http(s) nas portas comuns, e o endereço é conferido na mesma consulta de DNS usada na conexão.

const bloqueados = new net.BlockList()
for (const [a, n] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4]] as const) bloqueados.addSubnet(a, n, 'ipv4')
const globais = new net.BlockList()
globais.addSubnet('2000::', 3, 'ipv6')
for (const [a, n] of [['2001::', 23], ['2001:db8::', 32], ['2002::', 16], ['3fff::', 20]] as const) bloqueados.addSubnet(a, n, 'ipv6')

export const ipPublico = (ip: string) => {
  const v = net.isIP(ip)
  return v === 4 ? !bloqueados.check(ip, 'ipv4') : v === 6 ? globais.check(ip, 'ipv6') && !bloqueados.check(ip, 'ipv6') : false
}
/** Só para os testes automáticos, que usam servidores no próprio computador. Nunca vale na Vercel. */
export const redeDeTeste = () => process.env.OVI_REDE_DE_TESTE === '1' && !process.env.VERCEL
const recusar = (m = 'Esse endereço não pode ser aberto.') => new ErroOvi('endereco', m, 400)

export function conferirUrl(texto: string) {
  const u = URL.canParse(texto) ? new URL(texto) : null
  if (!u || !/^https?:$/.test(u.protocol) || u.username || u.password) throw recusar()
  if (redeDeTeste()) return u
  const host = u.hostname.replace(/^\[|\]$/g, '')
  if (u.port || (net.isIP(host) && !ipPublico(host)) || (!net.isIP(host) && !host.includes('.')) || /(^|\.)(localhost|local|internal|home|lan)\.?$/i.test(host)) throw recusar()
  return u
}

const buscarIp: net.LookupFunction = (host, op, cb) => {
  dns.lookup(host, { ...op, all: true }, (e, lista) => {
    if (e) return cb(e, '', 4)
    const bons = redeDeTeste() ? lista : lista.filter((x) => ipPublico(x.address))
    if (!bons.length) return cb(recusar(), '', 4)
    if ((op as dns.LookupOptions).all) (cb as unknown as (e: null, l: dns.LookupAddress[]) => void)(null, bons)
    else cb(null, bons[0].address, bons[0].family)
  })
}

const MAXIMO = 3_000_000
function pedir(u: URL, sinal: AbortSignal) {
  return new Promise<{ status: number; vai?: string; tipo: string; corpo: Buffer }>((ok, falhou) => {
    const req = (u.protocol === 'https:' ? https : http).request(u, {
      lookup: buscarIp, signal: sinal, agent: false,
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; OVI/1.0; assistente pessoal)', accept: 'text/html,application/xhtml+xml,application/json;q=0.8,text/plain;q=0.8', 'accept-language': 'pt-BR,pt;q=0.9,en;q=0.6', 'accept-encoding': 'gzip, deflate, br' },
    }, (r) => {
      const status = r.statusCode ?? 0, vai = r.headers.location
      if (status >= 300 && status < 400 && vai) { r.destroy(); return ok({ status, vai, tipo: '', corpo: Buffer.alloc(0) }) }
      const cod = r.headers['content-encoding']
      const saida = cod === 'gzip' ? r.pipe(zlib.createGunzip()) : cod === 'br' ? r.pipe(zlib.createBrotliDecompress()) : cod === 'deflate' ? r.pipe(zlib.createInflate()) : r
      const partes: Buffer[] = []
      let n = 0, acabou = false
      const fim = () => { if (!acabou) { acabou = true; ok({ status, tipo: String(r.headers['content-type'] ?? ''), corpo: Buffer.concat(partes) }) } }
      // O limite vale para o conteúdo já descompactado.
      saida.on('data', (b: Buffer) => { if (acabou) return; n += b.length; partes.push(b); if (n > MAXIMO) { fim(); req.destroy() } })
      saida.on('end', fim)
      saida.on('error', (e) => { if (!acabou) falhou(e) })
      r.on('error', (e) => { if (!acabou) falhou(e) })
    })
    req.on('error', falhou)
    req.end()
  })
}

export async function baixar(texto: string): Promise<{ url: string; html: string; tipo: string }> {
  let u = conferirUrl(texto)
  const sinal = AbortSignal.timeout(15_000)
  for (let i = 0; i < 5; i++) {
    const r = await pedir(u, sinal).catch((e) => { throw e instanceof ErroOvi ? e : new ErroOvi('pagina', `não consegui abrir ${u.hostname} (${sinal.aborted ? 'demorou demais' : 'sem resposta'})`, 502) })
    if (r.vai) { if (!URL.canParse(r.vai, u.href)) throw recusar(); u = conferirUrl(new URL(r.vai, u).href); continue }
    if (r.status === 401 || r.status === 403 || r.status === 429 || r.status === 503) throw new ErroOvi('pagina', `${u.hostname} não deixa programas lerem essa página (erro ${r.status})`, 502)
    if (r.status >= 400) throw new ErroOvi('pagina', `${u.hostname} respondeu com erro ${r.status}`, 502)
    if (r.tipo && !/html|xml|json|text\//i.test(r.tipo)) throw new ErroOvi('pagina', 'isso não é uma página de texto', 415)
    const letras = /charset=["']?([\w-]+)/i.exec(r.tipo)?.[1] ?? /<meta[^>]+charset=["']?([\w-]+)/i.exec(r.corpo.subarray(0, 4096).toString('latin1'))?.[1] ?? 'utf-8'
    let html: string
    try { html = new TextDecoder(letras).decode(r.corpo) } catch { html = r.corpo.toString('utf8') }
    return { url: u.href, html, tipo: r.tipo }
  }
  throw new ErroOvi('pagina', 'a página fica redirecionando sem parar', 502)
}
