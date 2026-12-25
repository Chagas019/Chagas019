import { rota } from '@/lib/servidor/acesso'
import { ErroOvi } from '@/lib/servidor/erros'
import { limitar } from '@/lib/servidor/limites'
import { procurarLugar } from '@/lib/servidor/mapa'

export const GET = rota(async (req, _ctx, eu) => {
  await limitar(`mapa:${eu.id}`, 30, 60)
  const q = new URL(req.url).searchParams.get('q')?.trim().slice(0, 150)
  if (!q) throw new ErroOvi('invalido', 'Diga qual lugar procurar.')
  return procurarLugar(q)
})
