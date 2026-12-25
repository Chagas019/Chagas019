export const LADO = 13
export type Ponto = readonly [number, number]
export interface Partida { corpo: Ponto[]; rumo: Ponto; comida: Ponto; fim: boolean }

const igual = (a: Ponto, b: Ponto) => a[0] === b[0] && a[1] === b[1]
function novaComida(corpo: Ponto[], sorte: () => number): Ponto {
  const livres: Ponto[] = []
  for (let x = 0; x < LADO; x++) for (let y = 0; y < LADO; y++) if (!corpo.some((c) => igual(c, [x, y]))) livres.push([x, y])
  return livres[Math.floor(sorte() * livres.length)] ?? [-1, -1]
}
export function comecar(sorte = Math.random): Partida {
  const corpo: Ponto[] = [[5, 6], [4, 6], [3, 6]]
  return { corpo, rumo: [1, 0], comida: novaComida(corpo, sorte), fim: false }
}
/** Um passo. As bordas dão a volta; só bater em si mesma acaba o jogo. */
export function andar(p: Partida, querer: Ponto, sorte = Math.random): Partida {
  const rumo = querer[0] === -p.rumo[0] && querer[1] === -p.rumo[1] ? p.rumo : querer
  const cabeca: Ponto = [(p.corpo[0][0] + rumo[0] + LADO) % LADO, (p.corpo[0][1] + rumo[1] + LADO) % LADO]
  const comeu = igual(cabeca, p.comida)
  const resto = comeu ? p.corpo : p.corpo.slice(0, -1)
  if (resto.some((c) => igual(c, cabeca))) return { ...p, rumo, fim: true }
  const corpo = [cabeca, ...resto]
  return { corpo, rumo, comida: comeu ? novaComida(corpo, sorte) : p.comida, fim: corpo.length === LADO * LADO }
}
