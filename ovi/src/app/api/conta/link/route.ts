import { corpo, rotaAberta } from '@/lib/servidor/acesso'
import { mandarLink, PedidoEmail } from '@/lib/servidor/contas'

export const POST = rotaAberta(async (req) => mandarLink((await corpo(req, PedidoEmail)).email))
