/** No próprio computador, o servidor é o relógio. Na Vercel quem chama é o agendador (vercel.json). */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.VERCEL) return
  const { relogio, despertar } = await import('./lib/servidor/relogio')
  let n = 0, ocupado = false
  setInterval(async () => {
    if (ocupado) return
    ocupado = true
    try { await (n++ % 15 === 0 ? relogio() : despertar()) } catch (e) { console.error('[ovi] relógio', (e as Error).message) } finally { ocupado = false }
  }, Number(process.env.OVI_RELOGIO_MS) || 20_000).unref()
}
