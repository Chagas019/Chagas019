export async function copiarTexto(t: string) {
  try { await navigator.clipboard.writeText(t); return true } catch {
    // Fora de HTTPS a área de transferência moderna não existe.
    const a = Object.assign(document.createElement('textarea'), { value: t })
    document.body.append(a); a.select()
    const ok = document.execCommand('copy')
    a.remove()
    return ok
  }
}
