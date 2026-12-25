import { NextResponse, type NextRequest } from 'next/server'

const DEV = process.env.NODE_ENV === 'development'

/** Política de conteúdo: só roda script que saiu deste servidor nesta resposta (nonce), e a página só fala com quem está na lista. */
export function proxy(req: NextRequest) {
  const nonce = Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString('base64')
  const mapa = 'https://tiles.openfreemap.org'
  const csp = [
    `default-src 'self'`,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${DEV ? " 'unsafe-eval'" : ''}`,
    `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' data: blob: ${mapa}`,
    `font-src 'self' data:`,
    `media-src 'self' data: blob:`,
    `connect-src 'self' ${mapa}${DEV ? ' ws:' : ''}`,
    `worker-src 'self' blob:`,
    `object-src 'none'`, `base-uri 'none'`, `form-action 'self'`, `frame-ancestors 'none'`,
  ].join('; ')
  const cabecalhos = new Headers(req.headers)
  cabecalhos.set('x-nonce', nonce)
  cabecalhos.set('content-security-policy', csp)
  const r = NextResponse.next({ request: { headers: cabecalhos } })
  r.headers.set('content-security-policy', csp)
  return r
}
export const config = { matcher: ['/((?!api/|_next/|.*\\.[a-z0-9]+$).*)'] }
