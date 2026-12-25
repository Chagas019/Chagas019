import type { Item } from './tipos'

// Conversa com o app de iPhone (lojas/ios). No navegador e no Android nada disto existe, e o site segue sozinho.

type Ponte = { postMessage(m: { nome: string; dados?: unknown }): Promise<unknown> }
const ponte = () => (typeof window === 'undefined' ? undefined : (window as unknown as { webkit?: { messageHandlers?: { ovi?: Ponte } } }).webkit?.messageHandlers?.ovi)

export const noAppDoIphone = () => !!ponte()
export async function pedir<T>(nome: 'pronto' | 'avisos' | 'avisos.ligar' | 'avisos.desligar' | 'avisos.testar' | 'lembretes', dados?: unknown): Promise<T> {
  const p = ponte()
  if (!p) throw new Error('Isto só existe no app do iPhone.')
  return (await p.postMessage({ nome, dados })) as T
}

/** Deixa os próximos lembretes marcados no próprio iPhone: tocam mesmo com o app fechado e sem internet. */
export async function marcarLembretes(itens: Item[]) {
  const agora = Date.now()
  await pedir('lembretes', itens
    .filter((i) => i.quando && !i.concluido && i.tipo !== 'tarefa' && new Date(i.quando).getTime() > agora)
    .sort((a, b) => a.quando!.localeCompare(b.quando!)).slice(0, 60)
    .map((i) => ({ id: i.id, titulo: i.titulo, tipo: i.tipo, em: new Date(i.quando!).getTime() / 1000 })))
}
