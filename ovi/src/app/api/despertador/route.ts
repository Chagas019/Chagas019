import { handleCallback } from '@vercel/queue'
import { despertar } from '@/lib/servidor/relogio'

export const maxDuration = 300
/** Só a fila da Vercel chega aqui: a rota com gatilho não fica pública, e a mensagem não carrega dados de ninguém. */
export const POST = handleCallback(async () => { await despertar() }, { retry: (_e, m) => (m.deliveryCount > 4 ? { acknowledge: true } : { afterSeconds: 30 }) })
