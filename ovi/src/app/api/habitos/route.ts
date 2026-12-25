import { z } from 'zod'
import { corpo, rota } from '@/lib/servidor/acesso'
import { criarHabito, listarHabitos } from '@/lib/servidor/habitos'
import { fusoValido } from '@/lib/servidor/tempo'

const Novo = z.object({ nome: z.string().trim().min(1).max(60), fuso: z.string().max(60).optional() })

export const GET = rota(async (req, _ctx, eu) => listarHabitos(eu.id, fusoValido(new URL(req.url).searchParams.get('fuso'))))
export const POST = rota(async (req, _ctx, eu) => { const h = await corpo(req, Novo); return criarHabito(eu.id, h.nome, fusoValido(h.fuso)) })
