/** Guarda a casca do app (sem nenhum dado da pessoa) para abrir sem internet. */
export async function guardarOffline() {
  const sw = await navigator.serviceWorker?.ready
  const arquivos = performance.getEntriesByType('resource').map((r) => r.name).filter((u) => u.startsWith(`${location.origin}/_next/static/`))
  sw?.active?.postMessage({ tipo: 'guardar', arquivos: [...new Set(arquivos)] })
}
/** Ao sair, este aparelho esquece a página e as escolhas locais (cidade do clima, recordes...). */
export async function esquecerOffline() {
  try { for (const k of Object.keys(localStorage)) if (k.startsWith('ovi:')) localStorage.removeItem(k) } catch { /* sem armazenamento */ }
  if ('caches' in window) await caches.delete('ovi-pagina').catch(() => false)
}
