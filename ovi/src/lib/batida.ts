/** Acha a batida da música: um pico do grave bem acima da média do último segundo e meio. */
export class Batida {
  private passado: { t: number; v: number }[] = []
  private batidas: number[] = []
  private ultima = -1e9
  empurrar(grave: number, t: number): boolean {
    this.passado.push({ t, v: grave })
    while (this.passado[0].t < t - 1500) this.passado.shift()
    if (t - this.passado[0].t < 500) return false
    const media = this.passado.reduce((s, x) => s + x.v, 0) / this.passado.length
    const antes = this.passado.at(-2)?.v ?? 0
    if (grave < 0.12 || grave < media * 1.25 || grave <= antes || t - this.ultima < 280) return false
    this.ultima = t
    this.batidas.push(t)
    while (this.batidas[0] < t - 8000) this.batidas.shift()
    return true
  }
  /** Batidas por minuto, só quando o ritmo está firme. */
  bpm(): number | null {
    const d = this.batidas.slice(1).map((t, i) => t - this.batidas[i]).sort((a, b) => a - b)
    if (d.length < 6) return null
    const meio = d[d.length >> 1]
    if (d.filter((x) => Math.abs(x - meio) < meio * 0.12).length < d.length * 0.6) return null
    return Math.round(60_000 / meio)
  }
}
