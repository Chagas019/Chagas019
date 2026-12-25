import type { Comando } from '@/lib/tipos'

const JOGOS = [['dancar', /\bdancar\b/], ['quiz', /\bquiz\b/], ['cobrinha', /\bcobrinha\b/], ['velha', /\bjogo da velha\b/], ['pinball', /\bpinball\b/], ['papagaio', /\bpapagaio\b/], ['mapa', /\bo mapa$/]] as const

/** Rede de segurança: pedido curto e claro para abrir um jogo. Usada só quando a IA respondeu sem chamar ferramenta nenhuma. */
export function pedidoClaro(texto: string): Comando | null {
  const original = texto.trim().replace(/[.!?]+$/, '')
  const t = original.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  if (t.length > 80 || !/^(ovi,? )?(abre|abra|abrir|bora|vamos|quero|faz|faca|monta|comeca|joga|jogar)\b/.test(t)) return null
  const jogo = JOGOS.find(([, r]) => r.test(t))?.[0]
  if (!jogo) return null
  const tema = jogo === 'quiz' ? /\bquiz\s+(?:de|sobre|do|da|dos|das)\s+(.+)$/i.exec(original)?.[1] : undefined
  return { acao: 'abrir', tela: jogo, ...(tema ? { tema } : {}) }
}
