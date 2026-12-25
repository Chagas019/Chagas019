import type { Config, IdProvedor } from '@/lib/tipos'
import { lerChave } from '../cofre'
import { provedorAtivo, urlLocal } from '../config'
import { ErroOvi } from '../erros'
import { anthropic } from './anthropic'
import { PROVEDORES } from './catalogo'
import { compativel } from './compativel'

export async function ligacao(c: Config, id: IdProvedor) {
  const info = PROVEDORES.find((p) => p.id === id)!
  return {
    ia: info.tipo === 'anthropic' ? anthropic : compativel,
    chave: await lerChave(id),
    baseUrl: id === 'local' ? urlLocal(c) : info.baseUrl,
    nome: info.nome,
  }
}

export async function iaAtiva(c: Config) {
  const ativo = await provedorAtivo(c)
  if (!ativo)
    throw new ErroOvi('sem_ia', 'Ainda não tenho um cérebro conectado. Abra Ajustes → Inteligência e cole uma chave de API.', 412)
  return { ...ativo, ...(await ligacao(c, ativo.provedor)) }
}
