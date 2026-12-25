import { ErroOvi } from './erros'

// Recuperação de senha por e-mail, pela Resend (https://resend.com). Sem as duas variáveis, a opção nem aparece.
export const emailAtivo = () => !!process.env.RESEND_API_KEY && !!process.env.OVI_EMAIL_DE

/** Nunca vem do pedido: um cabeçalho Host falso mandaria o link secreto para outro site. */
export function enderecoDoSite() {
  const u = process.env.OVI_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) || `http://localhost:${process.env.PORT || 3210}`
  return u.replace(/\/+$/, '')
}

export async function enviarEmail(para: string, assunto: string, texto: string) {
  const r = await fetch(process.env.OVI_EMAIL_API || 'https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: process.env.OVI_EMAIL_DE, to: [para], subject: assunto, text: texto }),
    signal: AbortSignal.timeout(15_000),
  }).catch(() => null)
  if (!r?.ok) {
    console.error('[ovi] e-mail não enviado', r?.status, (await r?.text().catch(() => ''))?.slice(0, 200))
    throw new ErroOvi('email_falhou', 'Não consegui enviar o e-mail agora. Tente mais tarde ou use o código de recuperação.', 502)
  }
}
