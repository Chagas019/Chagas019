export interface Clima {
  lugar: string
  agora: { temp: number; sensacao: number; umidade: number; vento: number; codigo: number; dia: boolean }
  dias: { data: string; max: number; min: number; chuva: number; codigo: number }[]
}
export type Ceu = 'limpo' | 'nuvens' | 'neblina' | 'chuva' | 'neve' | 'trovoada'

/** Códigos de tempo da OMM, usados pela Open-Meteo. */
export function ceu(c: number): Ceu {
  if (c <= 1) return 'limpo'
  if (c <= 3) return 'nuvens'
  if (c <= 48) return 'neblina'
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'neve'
  return c >= 95 ? 'trovoada' : 'chuva'
}
export function descreverCeu(c: number): string {
  if (c === 0) return 'Céu limpo'
  if (c === 1) return 'Poucas nuvens'
  if (c === 2) return 'Parcialmente nublado'
  if (c === 3) return 'Nublado'
  if (c >= 51 && c <= 57) return 'Garoa'
  if (c === 65 || c === 67 || c === 82) return 'Chuva forte'
  return { limpo: 'Céu limpo', nuvens: 'Nublado', neblina: 'Neblina', chuva: 'Chuva', neve: 'Neve', trovoada: 'Trovoada' }[ceu(c)]
}
