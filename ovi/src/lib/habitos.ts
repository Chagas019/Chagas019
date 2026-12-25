export interface Habito { id: string; nome: string; feitoHoje: boolean; sequencia: number; recorde: number; semana: { dia: string; feito: boolean }[] }

export const somarDias = (dia: string, n: number) => new Date(Date.parse(`${dia}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10)

/** Dias seguidos até hoje. Hoje ainda em aberto não quebra a sequência: ela só cai quando o dia vira. */
export function resumoDosDias(dias: Iterable<string>, hoje: string) {
  const feitos = new Set(dias)
  let sequencia = 0
  for (let d = feitos.has(hoje) ? hoje : somarDias(hoje, -1); feitos.has(d); d = somarDias(d, -1)) sequencia++
  let recorde = 0
  for (const inicio of feitos) {
    if (feitos.has(somarDias(inicio, -1))) continue
    let n = 0
    for (let d = inicio; feitos.has(d); d = somarDias(d, 1)) n++
    recorde = Math.max(recorde, n)
  }
  const semana = Array.from({ length: 7 }, (_, i) => { const dia = somarDias(hoje, i - 6); return { dia, feito: feitos.has(dia) } })
  return { feitoHoje: feitos.has(hoje), sequencia, recorde, semana }
}
