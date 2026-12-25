import { ErroOvi } from './erros'

// Segundo plano. Na Vercel, o relógio (vercel.json) passa a cada 30 minutos e coloca na fila um despertador
// para a hora exata do que está por vir. Fora dela, qualquer agendador que chame /api/relogio faz o mesmo papel.

export const TOPICO = 'ovi-despertador'
/** Alcança a próxima passada do relógio, mesmo atrasada. */
export const ADIANTE = 80 * 60_000
export const temFila = () => !!process.env.VERCEL && !!process.env.CRON_SECRET

/** Marca um despertador se o horário está perto; o que está longe fica para o relógio. */
export async function agendar(quando: string | Date | null) {
  if (!quando || !temFila()) return
  const t = new Date(quando).getTime(), falta = t - Date.now()
  if (falta > ADIANTE) return
  try {
    const { send } = await import('@vercel/queue')
    // Vários avisos no mesmo minuto acordam o servidor uma vez só.
    await send(TOPICO, { t }, { delaySeconds: Math.max(0, Math.ceil(falta / 1000)), idempotencyKey: `t-${Math.ceil(t / 1000)}` })
  } catch (e) { console.error('[ovi] fila', (e as Error).message) } // o relógio cobre, com atraso
}

export function conferirRelogio(req: Request) {
  const s = process.env.CRON_SECRET
  if (!s || s.length < 16 || req.headers.get('authorization') !== `Bearer ${s}`) throw new ErroOvi('nao_autorizado', 'Não autorizado.', 401)
}
