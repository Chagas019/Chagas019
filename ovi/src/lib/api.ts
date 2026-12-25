import type { EventoConversa } from './tipos'

export class ErroApi extends Error {
  constructor(public codigo: string, mensagem: string) { super(mensagem) }
}

async function verificar(r: Response) {
  if (r.ok) return r
  const j = await r.json().catch(() => ({}))
  if (j.erro === 'pedir_senha') dispatchEvent(new Event('ovi:senha'))
  throw new ErroApi(j.erro ?? 'http', j.mensagem ?? `O servidor respondeu com erro ${r.status}.`)
}

async function buscar(url: string, init?: RequestInit) {
  try { return await fetch(url, init) } catch (e) {
    if ((e as Error).name === 'AbortError') throw e
    throw new ErroApi('sem_conexao', 'Sem conexão com o servidor do OVI. Ele está ligado?')
  }
}

export async function api<T = unknown>(url: string, metodo = 'GET', corpo?: unknown, sinal?: AbortSignal): Promise<T> {
  const r = await buscar(url, {
    method: metodo, signal: sinal,
    ...(corpo instanceof FormData ? { body: corpo } : corpo !== undefined ? { body: JSON.stringify(corpo), headers: { 'content-type': 'application/json' } } : {}),
  })
  return (await verificar(r)).json()
}

export async function apiAudio(texto: string, sinal: AbortSignal): Promise<Blob> {
  const r = await buscar('/api/voz/falar', { method: 'POST', body: JSON.stringify({ texto }), headers: { 'content-type': 'application/json' }, signal: sinal })
  return (await verificar(r)).blob()
}

export async function* conversar(corpo: unknown, sinal: AbortSignal): AsyncGenerator<EventoConversa> {
  const r = await verificar(await buscar('/api/conversar', { method: 'POST', body: JSON.stringify(corpo), headers: { 'content-type': 'application/json' }, signal: sinal }))
  const leitor = r.body!.pipeThrough(new TextDecoderStream()).getReader()
  let resto = ''
  for (;;) {
    const { done, value } = await leitor.read()
    if (done) break
    const linhas = (resto + value).split('\n')
    resto = linhas.pop()!
    for (const l of linhas) if (l) yield JSON.parse(l)
  }
}
