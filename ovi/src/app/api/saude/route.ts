import { rotaAberta } from '@/lib/servidor/acesso'
import { db } from '@/lib/servidor/db'

export const GET = rotaAberta(async () => { await (await db()).query('select 1'); return { ok: true } })
