import { z } from 'zod'
import { corpo, rota } from '@/lib/servidor/acesso'
import { decidir } from '@/lib/servidor/acoes'

/** A resposta da pessoa a uma ação que a IA preparou. É o único caminho que envia algo para fora. */
export const POST = rota<{ params: Promise<{ id: string }> }>(async (req, { params }, eu) => decidir(eu.id, (await params).id, (await corpo(req, z.object({ sim: z.boolean() }))).sim))
