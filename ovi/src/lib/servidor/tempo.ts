export function fusoValido(f: unknown): string {
  try { new Intl.DateTimeFormat('pt-BR', { timeZone: String(f) }); return f ? String(f) : 'America/Sao_Paulo' } catch { return 'America/Sao_Paulo' }
}

function deslocamento(ms: number, fuso: string): number {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: fuso, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
      .formatToParts(ms).map((x) => [x.type, x.value]),
  )
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000
}

/** "2026-12-26T15:00" no fuso da pessoa → instante real. Devolve null se não for uma data. */
export function localParaData(texto: string, fuso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::\d{2})?)?$/.exec(texto.trim())
  if (!m) return null
  const [a, me, d, h, mi] = [m[1], m[2], m[3], m[4] ?? '09', m[5] ?? '00'].map(Number)
  const base = Date.UTC(a, me - 1, d, h, mi)
  if (new Date(base).getUTCDate() !== d || h > 23 || mi > 59) return null
  const palpite = base - deslocamento(base, fuso)
  return new Date(base - deslocamento(palpite, fuso))
}

export const formatar = (d: Date | string, fuso: string) =>
  new Intl.DateTimeFormat('pt-BR', { timeZone: fuso, weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(d))

export function isoLocal(d: Date, fuso: string) {
  return new Date(d.getTime() + deslocamento(d.getTime(), fuso)).toISOString().slice(0, 16)
}
