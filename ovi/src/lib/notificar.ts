/** Aviso do sistema, se a pessoa permitiu. No Android só funciona pelo service worker. */
export async function notificar(titulo: string, texto: string, marca?: string) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return
  const op = { body: texto, icon: '/icone-192.png', badge: '/icone-192.png', ...(marca ? { tag: marca } : {}) }
  try {
    const sw = await navigator.serviceWorker?.getRegistration()
    if (sw) await sw.showNotification(titulo, op)
    else new Notification(titulo, op)
  } catch { /* o aviso na tela cobre */ }
}
