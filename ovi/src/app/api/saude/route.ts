import { rota } from '@/lib/servidor/acesso'
import { db } from '@/lib/servidor/db'

export const GET = rota(async () => { await (await db()).query('select 1'); return { ok: true } }, true)
