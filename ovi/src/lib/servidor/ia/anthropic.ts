import Anthropic from '@anthropic-ai/sdk'
import { z } from 'zod'
import { ErroOvi } from '../erros'
import { MAX_RODADAS, type ProvedorIA } from './tipos'

type Msg = Anthropic.Beta.Messages.BetaMessageParam
type Resultado = Anthropic.Beta.Messages.BetaToolResultBlockParam

// Modelos com classificadores de segurança que aceitam alternativa automática no servidor.
const COM_ALTERNATIVA = /^claude-(opus-5|sonnet-5-[56]|fable-5-[12])/
const COM_ESFORCO = /^claude-(opus|sonnet|fable|haiku)-5/

export const anthropic: ProvedorIA = {
  async *conversar(p) {
    const cliente = new Anthropic({ apiKey: p.chave })
    const mensagens: Msg[] = p.historico.map((m, i) => ({
      role: m.papel,
      content: p.imagem && i === p.historico.length - 1
        ? [{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: p.imagem } }, { type: 'text', text: m.texto }]
        : m.texto,
    }))
    const alternativa = COM_ALTERNATIVA.test(p.modelo)
    let falhasJson = 0

    for (let rodada = 0; rodada < MAX_RODADAS; rodada++) {
      const fluxo = cliente.beta.messages.stream(
        {
          model: p.modelo,
          max_tokens: 32000,
          system: [
            { type: 'text', text: p.sistemaFixo, cache_control: { type: 'ephemeral' } },
            { type: 'text', text: p.sistemaVariavel },
          ],
          messages: mensagens,
          tools: [
            ...p.ferramentas.map((f) => ({
              name: f.nome,
              description: f.descricao,
              input_schema: z.toJSONSchema(f.entrada) as Anthropic.Beta.Messages.BetaTool.InputSchema,
              eager_input_streaming: true,
            })),
            { type: 'web_search_20260318' as const, name: 'web_search' as const, max_uses: 5 },
          ],
          // Conversa pede resposta rápida; esforço baixo mantém a latência curta.
          ...(COM_ESFORCO.test(p.modelo) ? { output_config: { effort: 'low' as const } } : {}),
          ...(alternativa ? { betas: ['server-side-fallback-2026-07-01' as const], fallbacks: 'default' as const } : {}),
        },
        { signal: p.sinal },
      )

      let resposta: Anthropic.Beta.Messages.BetaMessage
      let emitiu = false
      try {
        for await (const ev of fluxo) {
          if (ev.type === 'content_block_start' && ev.content_block.type === 'server_tool_use' && ev.content_block.name === 'web_search')
            yield { tipo: 'pesquisando' }
          if (ev.type === 'content_block_delta' && ev.delta.type === 'text_delta') {
            emitiu = true
            yield { tipo: 'texto', texto: ev.delta.text }
          }
          if (ev.type === 'content_block_delta' && ev.delta.type === 'citations_delta' && ev.delta.citation.type === 'web_search_result_location')
            yield { tipo: 'fonte', url: ev.delta.citation.url, titulo: ev.delta.citation.title ?? ev.delta.citation.url }
        }
        resposta = await fluxo.finalMessage()
        falhasJson = 0
      } catch (e) {
        // Entrada de ferramenta ilegível: refaz a rodada, desde que nada tenha aparecido na tela.
        if (e instanceof Anthropic.APIError || p.sinal.aborted || emitiu || falhasJson++ >= 1) throw e
        continue
      }

      if (resposta.stop_reason === 'refusal') throw new ErroOvi('recusa', 'A IA preferiu não responder a esse pedido. Tente reformular.', 422)
      if (resposta.stop_reason === 'pause_turn') {
        mensagens.push({ role: 'assistant', content: resposta.content })
        continue
      }
      if (resposta.stop_reason === 'max_tokens') {
        yield { tipo: 'texto', texto: '\n\n*(a resposta ficou longa demais e parou aqui; peça "continue")*' }
        return
      }
      if (resposta.stop_reason !== 'tool_use') return

      const chamadas = resposta.content.filter((b) => b.type === 'tool_use')
      const resultados: Resultado[] = []
      for (const c of chamadas) {
        const r = await p.executar(c.name, c.input)
        resultados.push({ type: 'tool_result', tool_use_id: c.id, content: r.texto, is_error: r.erro })
      }
      mensagens.push({ role: 'assistant', content: resposta.content }, { role: 'user', content: resultados })
      if (emitiu) yield { tipo: 'texto', texto: '\n\n' }
    }
    throw new ErroOvi('muitas_rodadas', 'Me enrolei com as ferramentas nessa. Pode pedir de novo, em partes?', 500)
  },

  async listarModelos(chave) {
    const ids: string[] = []
    for await (const m of new Anthropic({ apiKey: chave }).models.list()) ids.push(m.id)
    return ids
  },
}
