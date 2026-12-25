import type { z } from 'zod'

export interface Ferramenta {
  nome: string
  descricao: string
  entrada: z.ZodType
}
export interface ResultadoFerramenta { texto: string; erro?: boolean }

export type EventoIA =
  | { tipo: 'texto'; texto: string }
  | { tipo: 'pesquisando' }
  | { tipo: 'fonte'; url: string; titulo: string }

export interface PedidoIA {
  modelo: string
  chave: string
  baseUrl?: string
  /** Parte estável do prompt (pode ir para cache). */
  sistemaFixo: string
  /** Data, memórias e o que muda a cada mensagem. */
  sistemaVariavel: string
  historico: { papel: 'user' | 'assistant'; texto: string }[]
  /** Foto JPEG em base64 que acompanha a última mensagem da pessoa. */
  imagem?: string
  ferramentas: Ferramenta[]
  executar(nome: string, entrada: unknown): Promise<ResultadoFerramenta>
  sinal: AbortSignal
}

/** Contrato que todo provedor cumpre. Trocar de IA = trocar a implementação. */
export interface ProvedorIA {
  conversar(p: PedidoIA): AsyncGenerator<EventoIA>
  listarModelos(chave: string, baseUrl?: string): Promise<string[]>
}

export const MAX_RODADAS = 10
