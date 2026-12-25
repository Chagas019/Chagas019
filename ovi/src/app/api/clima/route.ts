import { rota } from '@/lib/servidor/acesso'
import { climaEm, climaNaCidade } from '@/lib/servidor/clima'
import { ErroOvi } from '@/lib/servidor/erros'

export const GET = rota(async (req) => {
  const q = new URL(req.url).searchParams
  const cidade = q.get('cidade')?.trim().slice(0, 100)
  if (cidade) return climaNaCidade(cidade)
  const lat = parseFloat(q.get('lat') ?? ''), lon = parseFloat(q.get('lon') ?? '')
  if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) throw new ErroOvi('invalido', 'Diga a cidade ou libere a localização.')
  return climaEm(lat, lon, 'Onde você está')
})
