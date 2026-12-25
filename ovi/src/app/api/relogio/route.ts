import { rotaAberta } from '@/lib/servidor/acesso'
import { conferirRelogio } from '@/lib/servidor/fila'
import { relogio } from '@/lib/servidor/relogio'

export const maxDuration = 300
/** Chamada pelo agendador, com CRON_SECRET. Repetir não duplica avisos. */
export const GET = rotaAberta(async (req) => { conferirRelogio(req); await relogio() })
