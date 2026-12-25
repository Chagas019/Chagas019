import { rota } from '@/lib/servidor/acesso'
import { ErroOvi } from '@/lib/servidor/erros'
import { procurarLugar } from '@/lib/servidor/mapa'

export const GET = rota(async (req) => {
  const q = new URL(req.url).searchParams.get('q')?.trim().slice(0, 150)
  if (!q) throw new ErroOvi('invalido', 'Diga qual lugar procurar.')
  return procurarLugar(q)
})
