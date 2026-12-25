import type { Lugar } from '@/lib/tipos'
import { ErroOvi } from './erros'

// Nominatim (OpenStreetMap): grátis e sem chave, com no máximo um pedido por segundo.
const guardados = new Map<string, Lugar[]>()
let fila: Promise<unknown> = Promise.resolve()

export function procurarLugar(busca: string): Promise<Lugar[]> {
  const chave = busca.trim().toLowerCase()
  const pronto = guardados.get(chave)
  if (pronto) return Promise.resolve(pronto)
  const vez = fila.then(() => pedir(busca))
  fila = vez.catch(() => {}).then(() => new Promise((ok) => setTimeout(ok, 1100)))
  return vez.then((l) => {
    if (guardados.size > 200) guardados.clear()
    guardados.set(chave, l)
    return l
  })
}

async function pedir(busca: string): Promise<Lugar[]> {
  type Achado = { name?: string; display_name: string; lat: string; lon: string; importance?: number; boundingbox: [string, string, string, string] }
  const q = new URLSearchParams({ q: busca, format: 'jsonv2', limit: '5', 'accept-language': 'pt-BR' })
  const r = await fetch(`https://nominatim.openstreetmap.org/search?${q}`, { headers: { 'user-agent': 'OVI-assistente/1.0' }, signal: AbortSignal.timeout(10_000) }).catch(() => null)
  if (!r?.ok) throw new ErroOvi('mapa', 'A busca de lugares não respondeu. Tente de novo daqui a pouco.', 502)
  const achados = (await r.json()) as Achado[]
  if (!achados.length) throw new ErroOvi('lugar', `Não achei "${busca}" no mapa. Tente com a cidade junto.`, 404)
  // Sem isto, um ponto de ônibus chamado "Catedral" passa na frente da catedral.
  achados.sort((a, b) => (b.importance ?? 0) - (a.importance ?? 0))
  return achados.map((a) => {
    const partes = a.display_name.split(', ')
    const [sul, norte, oeste, leste] = a.boundingbox.map(Number)
    return { nome: a.name || partes[0], detalhe: partes.slice(1).filter((x) => !/^\d{5}-?\d{3}$|^Região |^Brasil$/.test(x)).join(', '), lat: +a.lat, lon: +a.lon, caixa: [[sul, oeste], [norte, leste]] }
  })
}
