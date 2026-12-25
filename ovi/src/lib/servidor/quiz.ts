import { z } from 'zod'
import type { Pergunta } from '@/lib/tipos'

const Lida = z.object({
  pergunta: z.string().trim().min(5).max(180),
  opcoes: z.array(z.coerce.string().trim().min(1).max(50)).length(4).refine((o) => new Set(o.map((x) => x.toLowerCase())).size === 4),
  certa: z.number().int().min(0).max(3),
  comentario: z.string().trim().max(240).default(''),
})

/** Lê o que a IA escreveu, joga fora pergunta malfeita e embaralha (a IA tende a pôr a certa sempre no mesmo lugar). */
export function lerPerguntas(texto: string, sorte = Math.random): Pergunta[] {
  const limpo = texto.replace(/<think>[\s\S]*?<\/think>/g, '')
  let dados: unknown
  try { dados = JSON.parse(limpo.slice(limpo.indexOf('['), limpo.lastIndexOf(']') + 1)) } catch { return [] }
  if (!Array.isArray(dados)) return []
  return dados.flatMap((x) => {
    const r = Lida.safeParse(x)
    if (!r.success) return []
    const ordem = [0, 1, 2, 3]
    for (let i = 3; i > 0; i--) { const j = Math.floor(sorte() * (i + 1)); [ordem[i], ordem[j]] = [ordem[j], ordem[i]] }
    return [{ ...r.data, opcoes: ordem.map((i) => r.data.opcoes[i]), certa: ordem.indexOf(r.data.certa) }]
  }).slice(0, 5)
}
