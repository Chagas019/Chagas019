import { z } from 'zod'
import { corpo, rota } from '@/lib/servidor/acesso'
import { criarItem, listarItens } from '@/lib/servidor/itens'

const Novo = z
  .object({
    tipo: z.enum(['tarefa', 'compromisso', 'lembrete']),
    titulo: z.string().trim().min(1).max(500),
    detalhes: z.string().max(1000).optional(),
    lista: z.string().trim().max(80).optional(),
    quando: z.iso.datetime().nullish(),
  })
  .refine((i) => i.tipo === 'tarefa' || i.quando, { message: 'precisa de data e hora', path: ['quando'] })

export const GET = rota(async (_req, _ctx, eu) => listarItens(eu.id))
export const POST = rota(async (req, _ctx, eu) => { const i = await corpo(req, Novo); return criarItem(eu.id, { ...i, quando: i.quando ? new Date(i.quando) : null }) })
