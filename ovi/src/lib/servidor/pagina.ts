// Leitura de páginas: texto principal, preço de produto e notícias. Sem dependências e sem executar nada da página.

const ENTIDADES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', atilde: 'ã', otilde: 'õ', ccedil: 'ç', acirc: 'â', ecirc: 'ê', ocirc: 'ô', agrave: 'à', ordm: 'º', ordf: 'ª', ndash: '–', mdash: '—', hellip: '…', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”' }
export const decodificar = (t: string) => t.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (tudo, n: string) => {
  if (n[0] !== '#') return ENTIDADES[n] ?? (ENTIDADES[n.toLowerCase()] ? ENTIDADES[n.toLowerCase()].toUpperCase() : tudo)
  const c = n[1].toLowerCase() === 'x' ? parseInt(n.slice(2), 16) : Number(n.slice(1))
  return c > 0 && c <= 0x10ffff ? String.fromCodePoint(c) : ''
})
const semTags = (t: string) => decodificar(t.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()

function atributos(tag: string) {
  const a: Record<string, string> = {}
  for (const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)) a[m[1].toLowerCase()] = decodificar(m[2] ?? m[3] ?? m[4] ?? '')
  return a
}
const metas = (html: string) => {
  const m: Record<string, string> = {}
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) { const a = atributos(tag), n = (a.property ?? a.name ?? a.itemprop ?? '').toLowerCase(); if (n && a.content) m[n] ??= a.content }
  return m
}

export function lerPagina(html: string, maximo = 14_000) {
  const m = metas(html)
  const titulo = (m['og:title'] || semTags(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? '')).slice(0, 200)
  const limpo = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|noscript|svg|template|iframe|nav|footer|form)\b[\s\S]*?<\/\1\s*>/gi, ' ')
  const miolo = /<article\b[\s\S]*<\/article>/i.exec(limpo)?.[0] ?? /<main\b[\s\S]*<\/main>/i.exec(limpo)?.[0] ?? /<body\b[\s\S]*/i.exec(limpo)?.[0] ?? limpo
  const texto = decodificar(miolo.replace(/<(?:br|\/p|\/div|\/li|\/h[1-6]|\/tr|\/section)\b[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' '))
    .split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter((l) => l.length > 1).join('\n')
  return { titulo, descricao: (m['og:description'] || m.description || '').slice(0, 400), texto: texto.slice(0, maximo), cortado: texto.length > maximo }
}

/** "1.299,90", "1,299.90", "R$ 1299" → número. */
export function lerValor(v: unknown): number | null {
  if (typeof v === 'number') return v > 0 && Number.isFinite(v) ? v : null
  let t = String(v ?? '').replace(/[^\d.,]/g, '')
  if (!/\d/.test(t)) return null
  const p = t.lastIndexOf('.'), c = t.lastIndexOf(',')
  if (p >= 0 && c >= 0) t = c > p ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, '')
  else if (c >= 0) t = /,\d{3}$/.test(t) && !/^0,/.test(t) ? t.replace(/,/g, '') : t.replace(/,(?=.*,)/g, '').replace(',', '.')
  else if (/^\d{1,3}(\.\d{3})+$/.test(t) && !/^0/.test(t)) t = t.replace(/\./g, '')
  const n = Number(t)
  return n > 0 && Number.isFinite(n) ? n : null
}

export interface Produto { nome: string; preco: number; moeda: string }
/** Usa só o preço que a loja declara para máquinas (schema.org ou meta). Não adivinha número solto no texto. */
export function lerProduto(html: string): Produto | null {
  const m = metas(html)
  const nomeDaPagina = m['og:title'] || semTags(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? '')
  const pronto = (nome: unknown, preco: number | null, moeda: unknown): Produto | null =>
    preco ? { nome: decodificar(String(nome || nomeDaPagina || 'Produto')).replace(/\s+/g, ' ').trim().slice(0, 160), preco, moeda: /^[A-Z]{3}$/.test(String(moeda)) ? String(moeda) : 'BRL' } : null

  const daOferta = (o: unknown): { preco: number; moeda: unknown } | null => {
    if (!o || typeof o !== 'object') return null
    if (Array.isArray(o)) return o.map(daOferta).filter((x) => x !== null).sort((a, b) => a.preco - b.preco)[0] ?? null
    const x = o as Record<string, unknown>
    const esp = (Array.isArray(x.priceSpecification) ? x.priceSpecification[0] : x.priceSpecification) as Record<string, unknown> | undefined
    // Em JSON, o ponto é sempre decimal quando não há vírgula.
    const num = (v: unknown) => (typeof v === 'string' && /^\d+\.\d+$/.test(v.trim()) ? Number(v) || null : lerValor(v))
    const preco = num(x.price) ?? num(x.lowPrice) ?? num(esp?.price)
    return preco ? { preco, moeda: x.priceCurrency ?? esp?.priceCurrency } : x.offers ? daOferta(x.offers) : null
  }
  const procurar = (n: unknown, nivel = 0): Produto | null => {
    if (!n || typeof n !== 'object' || nivel > 6) return null
    if (Array.isArray(n)) { for (const x of n) { const r = procurar(x, nivel + 1); if (r) return r } return null }
    const x = n as Record<string, unknown>
    if ([x['@type']].flat().some((t) => /(^|\/)(Product|ProductGroup|IndividualProduct|Book)$/i.test(String(t)))) {
      const o = daOferta(x.offers)
      if (o) return pronto(x.name, o.preco, o.moeda)
    }
    return procurar([x['@graph'], x.mainEntity, x.hasVariant].filter(Boolean), nivel + 1)
  }
  for (const [, bloco] of html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try { const r = procurar(JSON.parse(bloco.trim())); if (r) return r } catch { /* bloco malfeito */ }
  }
  const meta = m['product:price:amount'] ?? m['og:price:amount'] ?? m['twitter:data1']?.match(/^\D{0,4}[\d.,]+$/)?.[0]
  if (meta) return pronto('', lerValor(meta), m['product:price:currency'] ?? m['og:price:currency'])
  for (const [tag] of html.matchAll(/<[a-z]+\b[^>]*itemprop\s*=\s*["']price["'][^>]*>/gi)) {
    const v = lerValor(atributos(tag).content)
    if (v) return pronto('', v, m.pricecurrency)
  }
  return null
}

export function lerNoticias(xml: string, maximo = 8) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)].slice(0, maximo).map(([, i]) => {
    const pega = (t: string) => semTags((new RegExp(`<${t}\\b[^>]*>([\\s\\S]*?)</${t}>`, 'i').exec(i)?.[1] ?? '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1'))
    return { titulo: pega('title'), url: pega('link'), fonte: pega('source'), data: pega('pubDate') }
  }).filter((n) => n.titulo && /^https?:/.test(n.url))
}
