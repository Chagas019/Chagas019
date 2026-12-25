/** Cores da carcaça: [nome, luz, base, sombra]. */
export const CAPAS = {
  fume: ['Fumê', '#6f7178', '#15161a', '#3a3c43'],
  preto: ['Preto', '#3a3a40', '#0b0b0d', '#26262b'],
  laranja: ['Laranja', '#ff9a6b', '#e8430f', '#a92c05'],
  azul: ['Azul', '#7cc8ff', '#0a7fe0', '#064b93'],
  verde: ['Verde', '#86e0a5', '#1f9d55', '#0f5e31'],
  rosa: ['Rosa', '#ffc1d8', '#f0659a', '#b23566'],
  lilas: ['Lilás', '#d3c4ff', '#8f6fe8', '#5a3fb0'],
  amarelo: ['Amarelo', '#ffe9a3', '#f5b915', '#b98202'],
  branco: ['Branco', '#ffffff', '#e4e0dc', '#aaa39d'],
} as const
export type Capa = keyof typeof CAPAS
export const NOMES_CAPAS = Object.keys(CAPAS) as [Capa, ...Capa[]]
