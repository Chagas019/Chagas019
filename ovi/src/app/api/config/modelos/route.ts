import { rota, soDono } from '@/lib/servidor/acesso'
import { lerConfig } from '@/lib/servidor/config'
import { ErroOvi, traduzirErro } from '@/lib/servidor/erros'
import { ligacao } from '@/lib/servidor/ia'
import { PROVEDORES } from '@/lib/servidor/ia/catalogo'

export const GET = rota(async (req, _ctx, eu) => {
  soDono(eu)
  const p = PROVEDORES.find((x) => x.id === new URL(req.url).searchParams.get('provedor'))
  if (!p) throw new ErroOvi('invalido', 'Provedor desconhecido.')
  const l = await ligacao(await lerConfig(eu), p.id)
  if (p.id === 'local' ? !l.baseUrl : !l.chave) throw new ErroOvi('sem_ia', 'Salve a chave (ou o endereço) antes de listar os modelos.', 412)
  try { return await l.ia.listarModelos(l.chave, l.baseUrl) } catch (e) { throw traduzirErro(e, p.nome) }
})
