import { cookies } from 'next/headers'
import { concluirLigacao } from '@/lib/servidor/google'
import { iguais } from '@/lib/servidor/senhas'

/** Retorno da tela de permissão do Google. A página abre o OVI por conta própria, para a sessão (cookie strict) valer. */
export async function GET(req: Request) {
  const p = new URL(req.url).searchParams, pote = await cookies()
  const estado = p.get('state') ?? '', guardado = pote.get('ovi_google')?.value ?? ''
  pote.set('ovi_google', '', { path: '/api/google', maxAge: 0 })
  let fim = 'cancelada'
  if (!p.get('error')) {
    try { fim = estado && guardado && iguais(estado, guardado) ? await concluirLigacao(estado, p.get('code') ?? '') : 'vencida' } catch (e) { console.error('[ovi] google', (e as Error).message); fim = 'erro' }
  }
  return new Response(`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>OVI</title><meta http-equiv="refresh" content="0;url=/#google=${fim}"><body style="background:#0f0603;color:#fff4ec;font-family:system-ui"><p><a style="color:#ff8a55" href="/#google=${fim}">Voltar ao OVI</a></p>`, {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'", 'referrer-policy': 'no-referrer' },
  })
}
