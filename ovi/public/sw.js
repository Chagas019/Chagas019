// Deixa o OVI abrir sem internet. Guarda só arquivos do app e a página vazia: nada de conversas, chaves ou respostas da API.
const ARQUIVOS = 'ovi-arquivos', PAGINA = 'ovi-pagina', FIXOS = 'ovi-fixos-1'
const MAXIMO = 160

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(FIXOS).then((c) => c.addAll(['/offline.html', '/icone-192.png', '/icone-512.png'])).then(() => self.skipWaiting()))
})
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const n of await caches.keys()) if (n.startsWith('ovi-') && ![ARQUIVOS, PAGINA, FIXOS].includes(n)) await caches.delete(n)
    await self.clients.claim()
  })())
})

async function arquivo(req) {
  const c = await caches.open(ARQUIVOS)
  const tem = await c.match(req)
  if (tem) return tem
  const r = await fetch(req)
  if (r.ok) {
    await c.put(req, r.clone())
    // O nome muda a cada versão: os mais antigos saem.
    const todos = await c.keys()
    for (const k of todos.slice(0, Math.max(0, todos.length - MAXIMO))) await c.delete(k)
  }
  return r
}

self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  if (e.request.method !== 'GET' || u.origin !== location.origin) return
  if (u.pathname.startsWith('/_next/static/')) return e.respondWith(arquivo(e.request))
  if (e.request.mode === 'navigate')
    e.respondWith(fetch(e.request).catch(async () => (u.pathname === '/' && (await caches.match('/', { cacheName: PAGINA }))) || caches.match('/offline.html')))
  else if (/^\/icone-/.test(u.pathname)) e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)))
})

self.addEventListener('message', (e) => {
  if (e.data?.tipo !== 'guardar') return
  e.waitUntil((async () => {
    const c = await caches.open(ARQUIVOS)
    for (const u of e.data.arquivos.slice(0, MAXIMO)) if (new URL(u).origin === location.origin && !(await c.match(u))) await c.add(u).catch(() => {})
    // A página por último: se ela está guardada, o que ela precisa também está.
    const r = await fetch('/', { credentials: 'same-origin' })
    if (r.ok) await (await caches.open(PAGINA)).put('/', r)
  })())
})
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((l) => (l[0] ? l[0].focus() : self.clients.openWindow('/'))))
})
