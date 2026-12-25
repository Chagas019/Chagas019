export class ErroOvi extends Error {
  constructor(public codigo: string, mensagem: string, public status = 400) {
    super(mensagem)
  }
}

const recusas = new Set(['ECONNREFUSED', 'ENOTFOUND', 'EAI_AGAIN', 'ETIMEDOUT', 'ECONNRESET'])

function causa(e: unknown): string {
  let atual = e as { code?: string; cause?: unknown } | undefined
  for (let i = 0; atual && i < 5; i++) {
    if (atual.code && recusas.has(atual.code)) return atual.code
    atual = atual.cause as typeof atual
  }
  return ''
}

/** Traduz qualquer falha de um provedor externo para algo que a pessoa entenda. */
export function traduzirErro(e: unknown, servico = 'provedor de IA'): ErroOvi {
  if (e instanceof ErroOvi) return e
  const err = e as { status?: number; message?: string; name?: string }
  const detalhe = (err?.message ?? String(e)).replace(/(sk|gsk|key|tvly|AIza|AQ\.)[-_\w]{8,}/g, '***').slice(0, 300)
  const s = err?.status
  if (/timed out/i.test(detalhe))
    return new ErroOvi('demorou', `O ${servico} não começou a responder. Tente de novo ou escolha outro modelo em Ajustes.`, 504)
  if (s === 401) return new ErroOvi('chave_invalida', `O ${servico} recusou a chave de API. Confira em Ajustes.`, 401)
  // Conta gratuita do Google: o motivo de verdade (por minuto ou por dia) vem no fim de uma mensagem longa.
  if (s === 429 && !/insufficient_quota/i.test(err?.message ?? '')) {
    if (/per ?day|requests per day|\bRPD\b/i.test(err?.message ?? ''))
      return new ErroOvi('cota_do_dia', `Acabou a cota gratuita de hoje no ${servico}. Ela volta amanhã; para usar agora, escolha outro modelo ou outra IA em Ajustes.`, 429)
    return new ErroOvi('limite', `Falamos rápido demais para o limite do ${servico}. Espere um minutinho e tente de novo.`, 429)
  }
  if (s === 402 || /credit|billing|quota|customer_verification/i.test(detalhe))
    return new ErroOvi('sem_credito', `O ${servico} diz que falta crédito ou cobrança na conta. (${detalhe})`, 402)
  if (s === 403) return new ErroOvi('sem_permissao', `O ${servico} não autorizou este uso. (${detalhe})`, 403)
  if (s === 404) return new ErroOvi('modelo_invalido', `Modelo ou endereço não encontrado no ${servico}. (${detalhe})`, 404)
  if (s && s >= 500) return new ErroOvi('instavel', `O ${servico} está instável agora (erro ${s}). Tente de novo.`, 502)
  if (causa(e) || err?.name === 'APIConnectionError' || /fetch failed|Connection error/i.test(detalhe))
    return new ErroOvi('sem_conexao', `Não consegui conectar ao ${servico}. Confira a internet e o endereço em Ajustes.`, 502)
  if (s) return new ErroOvi('recusado', `O ${servico} recusou o pedido (${s}): ${detalhe}`, 502)
  console.error('[ovi] erro inesperado', e)
  return new ErroOvi('interno', 'Algo deu errado aqui dentro. O detalhe está no terminal do servidor.', 500)
}
