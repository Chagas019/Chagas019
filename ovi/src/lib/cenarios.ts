export const CENARIOS = { nenhum: 'Nenhum', neve: 'Neve', estrelas: 'Estrelas', vagalumes: 'Vaga-lumes', aquario: 'Aquário', fogos: 'Fogos' } as const
export type Cenario = keyof typeof CENARIOS
export const NOMES_CENARIOS = Object.keys(CENARIOS) as [Cenario, ...Cenario[]]
