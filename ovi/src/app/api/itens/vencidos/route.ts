import { rota } from '@/lib/servidor/acesso'
import { itensVencidos } from '@/lib/servidor/itens'

export const GET = rota(() => itensVencidos())
