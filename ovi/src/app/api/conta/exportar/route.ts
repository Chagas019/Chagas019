import { rota } from '@/lib/servidor/acesso'
import { exportar } from '@/lib/servidor/contas'
import { limitar } from '@/lib/servidor/limites'

export const GET = rota(async (_req, _ctx, eu) => {
  await limitar(`exportar:${eu.id}`, 10, 3600)
  return new Response(JSON.stringify(await exportar(eu), null, 2), {
    headers: { 'content-type': 'application/json; charset=utf-8', 'content-disposition': 'attachment; filename="meus-dados-ovi.json"', 'cache-control': 'no-store' },
  })
})
