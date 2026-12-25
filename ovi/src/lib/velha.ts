export type Casa = 'X' | 'O' | null
const LINHAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]

export const linhaFeita = (t: Casa[]) => LINHAS.find(([a, b, c]) => t[a] && t[a] === t[b] && t[a] === t[c])
const livres = (t: Casa[]) => t.flatMap((c, i) => (c ? [] : [i]))
const com = (t: Casa[], i: number, c: Casa) => t.map((x, k) => (k === i ? c : x))

/** Nota da posição para o OVI (O), jogando perfeito dos dois lados. */
function nota(t: Casa[], vez: 'X' | 'O', fundo = 0): number {
  const l = linhaFeita(t)
  if (l) return t[l[0]] === 'O' ? 10 - fundo : fundo - 10
  const casas = livres(t)
  if (!casas.length) return 0
  const n = casas.map((i) => nota(com(t, i, vez), vez === 'O' ? 'X' : 'O', fundo + 1))
  return vez === 'O' ? Math.max(...n) : Math.min(...n)
}
/** Fecha a linha se puder; no resto joga bem, mas às vezes se distrai (senão ninguém ganharia dele). */
export function jogadaDoOvi(t: Casa[], sorte = Math.random): number {
  const casas = livres(t)
  const ganha = casas.find((i) => linhaFeita(com(t, i, 'O')))
  if (ganha !== undefined) return ganha
  if (sorte() < 0.25) return casas[Math.floor(sorte() * casas.length)]
  return casas.map((i) => [nota(com(t, i, 'O'), 'X', 1), i]).sort((a, b) => b[0] - a[0])[0][1]
}
