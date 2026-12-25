import { rota } from '@/lib/servidor/acesso'
import { limitar } from '@/lib/servidor/limites'
import { empurrar } from '@/lib/servidor/push'

export const POST = rota(async (_req, _ctx, eu) => {
  await limitar(`push-teste:${eu.id}`, 5, 300)
  return { aparelhos: await empurrar(eu.id, { titulo: 'OVI', texto: 'Funcionou! É assim que eu te chamo.', marca: 'teste' }) }
})
