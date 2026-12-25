import { lerChave } from './cofre'
import { configDoSistema } from './config'
import { ErroOvi, traduzirErro } from './erros'
import { lerNoticias } from './pagina'
import { baixar } from './rede'

export interface Achado { titulo: string; url: string; trecho?: string }
/** Resultado da pesquisa: um resumo (Google) ou trechos das páginas (Tavily), sempre com as fontes. */
export interface Pesquisa { resumo: string; achados: Achado[] }

/** Tavily, se houver chave; senão, a pesquisa do Google que vem junto com a chave do Gemini. */
export async function viaDaPesquisa(): Promise<'tavily' | 'google' | null> {
  return (await lerChave('tavily')) ? 'tavily' : (await lerChave('gemini')) ? 'google' : null
}

async function tavily(consulta: string): Promise<Pesquisa> {
  const r = await fetch('https://api.tavily.com/search', {
    method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${await lerChave('tavily')}` },
    body: JSON.stringify({ query: consulta, max_results: 6 }), signal: AbortSignal.timeout(20_000),
  })
  if (!r.ok) throw new ErroOvi('pesquisa', `a pesquisa falhou (${r.status})`, 502)
  const { results = [] } = (await r.json()) as { results?: { title: string; url: string; content: string }[] }
  return { resumo: '', achados: results.map((x) => ({ titulo: x.title, url: x.url, trecho: x.content.slice(0, 900) })) }
}

interface RespostaGemini { candidates?: { content?: { parts?: { text?: string }[] }; groundingMetadata?: { groundingChunks?: { web?: { uri?: string; title?: string } }[]; webSearchQueries?: string[] } }[] }
async function google(consulta: string): Promise<Pesquisa> {
  const modelo = (await configDoSistema()).modelos.gemini || 'gemini-flash-lite-latest'
  const base = process.env.OVI_GEMINI_TESTE && !process.env.VERCEL ? process.env.OVI_GEMINI_TESTE : 'https://generativelanguage.googleapis.com/v1beta'
  const r = await fetch(`${base}/models/${encodeURIComponent(modelo)}:generateContent`, {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': await lerChave('gemini') },
    body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: `Pesquise na internet e responda em português do Brasil, de forma objetiva, com datas, números e o nome de cada fonte. Hoje é ${new Date().toISOString().slice(0, 10)}. Pesquisa: ${consulta}` }] }], tools: [{ google_search: {} }] }),
    signal: AbortSignal.timeout(40_000),
  })
  if (!r.ok) {
    const m = ((await r.json().catch(() => ({}))) as { error?: { message?: string } }).error?.message ?? ''
    const e = traduzirErro({ status: r.status, message: m }, 'Google')
    throw new ErroOvi(e.codigo, `a pesquisa do Google não funcionou: ${e.message}`, 502)
  }
  const c = ((await r.json()) as RespostaGemini).candidates?.[0]
  const g = c?.groundingMetadata
  const achados = (g?.groundingChunks ?? []).flatMap((x) => (x.web?.uri ? [{ titulo: x.web.title || 'Fonte', url: x.web.uri }] : []))
  // Sem fontes, o modelo respondeu de memória: isso não é pesquisa.
  if (!achados.length) throw new ErroOvi('pesquisa', 'a pesquisa não trouxe nenhuma fonte', 502)
  const buscas = (g?.webSearchQueries ?? []).slice(0, 2).map((q) => ({ titulo: `Google: ${q}`, url: `https://www.google.com/search?${new URLSearchParams({ q })}` }))
  return { resumo: (c?.content?.parts ?? []).map((p) => p.text ?? '').join('').slice(0, 9000), achados: [...achados, ...buscas] }
}

export async function pesquisar(consulta: string): Promise<Pesquisa> {
  return (await viaDaPesquisa()) === 'tavily' ? tavily(consulta) : google(consulta)
}

/** Manchetes do Google Notícias (RSS público, sem chave). */
export async function noticias(assunto?: string) {
  const base = process.env.OVI_NOTICIAS_TESTE && !process.env.VERCEL ? process.env.OVI_NOTICIAS_TESTE : 'https://news.google.com/rss'
  const local = 'hl=pt-BR&gl=BR&ceid=BR:pt-419'
  return lerNoticias((await baixar(assunto ? `${base}/search?q=${encodeURIComponent(assunto)}&${local}` : `${base}?${local}`)).html)
}
