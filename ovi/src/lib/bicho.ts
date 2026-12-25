/** Como o OVI está agora, de 0 a 100. Ele nunca morre nem some: no máximo fica com fome e pede. */
export interface Bicho { comida: number; energia: number; alegria: number; em: number; desde: number }
export type Modo = 'acordado' | 'soneca' | 'fora'

const HORA = 3_600_000
const CHAVE = 'ovi:bicho'
const limitar = (n: number) => Math.max(0, Math.min(100, n))
export const nascer = (agora: number): Bicho => ({ comida: 60, energia: 80, alegria: 60, em: agora, desde: agora })

/** Quanto muda por hora em cada modo. Com o app fechado ele descansa; a soneca aqui na tela é bem mais rápida. */
const ENERGIA: Record<Modo, number> = { acordado: -25, soneca: 3600, fora: 33 }
export function evoluir(b: Bicho, agora: number, modo: Modo): Bicho {
  const h = Math.max(0, agora - b.em) / HORA
  return { ...b, em: agora, comida: limitar(b.comida - 5 * h), alegria: limitar(b.alegria - 3 * h), energia: limitar(b.energia + ENERGIA[modo] * h) }
}

export const COMIDAS = {
  maca: ['Maçã', { comida: 18 }], pizza: ['Pizza', { comida: 32 }], sorvete: ['Sorvete', { comida: 12, alegria: 14 }],
  biscoito: ['Biscoito', { comida: 10, alegria: 8 }], cafe: ['Café', { comida: 4, energia: 22 }],
} as const satisfies Record<string, readonly [string, Partial<Pick<Bicho, 'comida' | 'energia' | 'alegria'>>]>
export type Comida = keyof typeof COMIDAS

export const somar = (b: Bicho, g: Partial<Pick<Bicho, 'comida' | 'energia' | 'alegria'>>): Bicho =>
  ({ ...b, comida: limitar(b.comida + (g.comida ?? 0)), energia: limitar(b.energia + (g.energia ?? 0)), alegria: limitar(b.alegria + (g.alegria ?? 0)) })
/** De barriga cheia ele recusa, e café só ajuda quem está com sono. */
export const aceita = (b: Bicho, c: Comida) => (c === 'cafe' ? b.energia < 95 : b.comida < 95)

/** O que ele pede quando algo está baixo; a fome vem primeiro. */
export function pedido(b: Bicho): string | null {
  return b.comida < 25 ? 'Tô com fome...' : b.energia < 15 ? 'Que sono...' : b.alegria < 25 ? 'Bora brincar?' : null
}
/** 1 no dia em que se conheceram. */
export function diasJuntos(b: Bicho, agora: number) {
  const dia = (t: number) => { const d = new Date(t); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) }
  return Math.max(1, Math.round((dia(agora) - dia(b.desde)) / 86_400_000) + 1)
}

export function ler(agora: number): Bicho {
  try {
    const b = JSON.parse(localStorage.getItem(CHAVE) ?? '') as Bicho
    if ([b.comida, b.energia, b.alegria, b.em, b.desde].every(Number.isFinite)) return evoluir({ ...b, em: Math.min(b.em, agora) }, agora, 'fora')
  } catch { /* primeira vez ou sem armazenamento */ }
  return nascer(agora)
}
export const guardar = (b: Bicho) => { try { localStorage.setItem(CHAVE, JSON.stringify(b)) } catch { /* sem armazenamento */ } }
