import { corpo, rota, soDono } from '@/lib/servidor/acesso'
import { denunciar, listarDenuncias, NovaDenuncia } from '@/lib/servidor/denuncias'

export const GET = rota(async (_req, _ctx, eu) => { soDono(eu); return listarDenuncias() })
export const POST = rota(async (req, _ctx, eu) => denunciar(eu.id, await corpo(req, NovaDenuncia)))
