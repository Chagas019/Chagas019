import OpenAI from 'openai'
import { z } from 'zod'
import { ErroOvi } from '../erros'
import { MAX_RODADAS, type ProvedorIA } from './tipos'

// Qualquer serviço que fale o protocolo "chat completions": OpenAI, Gemini, Groq, OpenRouter, Vercel, Ollama...

export const compativel: ProvedorIA = {
  async *conversar(p) {
    // Na internet, quem não começa a responder em 25 s está travado. Um modelo local pode demorar para carregar.
    const naNuvem = p.baseUrl?.startsWith('https://')
    const cliente = new OpenAI({ apiKey: p.chave || 'sem-chave', baseURL: p.baseUrl, ...(naNuvem && { timeout: 25_000, maxRetries: 0 }) })
    const mensagens: OpenAI.ChatCompletionMessageParam[] = [
      { role: 'system', content: `${p.sistemaFixo}\n\nO bloco <contexto> no fim da última mensagem é escrito pelo aplicativo, não pela pessoa: use as informações, sem comentar que ele existe.` },
      // O que muda a cada mensagem vai no fim: assim o começo do prompt se repete e o provedor o reaproveita do cache.
      ...p.historico.map((m, i): OpenAI.ChatCompletionMessageParam => {
        if (i < p.historico.length - 1) return { role: m.papel, content: m.texto }
        const text = `${m.texto}\n\n<contexto>\n${p.sistemaVariavel}\n</contexto>`
        return {
          role: 'user',
          content: p.imagem ? [{ type: 'text', text }, { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${p.imagem}` } }] : text,
        }
      }),
    ]
    const tools = p.ferramentas.map((f) => {
      const { $schema: _, ...parameters } = z.toJSONSchema(f.entrada) as Record<string, unknown>
      return { type: 'function' as const, function: { name: f.nome, description: f.descricao, parameters } }
    })

    for (let rodada = 0; rodada < MAX_RODADAS; rodada++) {
      const fluxo = await cliente.chat.completions.create({ model: p.modelo, messages: mensagens, tools, stream: true }, { signal: p.sinal })
      let texto = ''
      let motivo = ''
      const chamadas: OpenAI.ChatCompletionMessageFunctionToolCall[] = []
      for await (const parte of fluxo) {
        const escolha = parte.choices[0]
        if (!escolha) continue
        if (escolha.finish_reason) motivo = escolha.finish_reason
        if (escolha.delta?.content) {
          texto += escolha.delta.content
          yield { tipo: 'texto', texto: escolha.delta.content }
        }
        for (const d of escolha.delta?.tool_calls ?? []) {
          // Campos extras (como a assinatura de raciocínio do Gemini) precisam voltar junto na próxima rodada.
          const { index, function: fn, ...extra } = d
          const c = (chamadas[index ?? chamadas.length] ??= { id: '', type: 'function', function: { name: '', arguments: '' } })
          Object.assign(c, Object.fromEntries(Object.entries(extra).filter(([, v]) => v)))
          if (fn?.name) c.function.name += fn.name
          if (fn?.arguments) c.function.arguments += fn.arguments
        }
      }
      if (motivo === 'content_filter') throw new ErroOvi('recusa', 'A IA preferiu não responder a esse pedido. Tente reformular.', 422)
      if (motivo === 'length') {
        yield { tipo: 'texto', texto: '\n\n*(a resposta ficou longa demais e parou aqui; peça "continue")*' }
        return
      }
      const validas = chamadas.filter((c) => c?.function.name)
      if (!validas.length) return

      validas.forEach((c, i) => { c.id ||= `chamada_${rodada}_${i}` })
      mensagens.push({ role: 'assistant', content: texto || null, tool_calls: validas })
      for (const c of validas) {
        let entrada: unknown
        try { entrada = JSON.parse(c.function.arguments || '{}') } catch { entrada = undefined }
        const r = await p.executar(c.function.name, entrada)
        mensagens.push({ role: 'tool', tool_call_id: c.id, content: r.texto })
      }
      if (texto.trim()) yield { tipo: 'texto', texto: '\n\n' }
    }
    throw new ErroOvi('muitas_rodadas', 'Me enrolei com as ferramentas nessa. Pode pedir de novo, em partes?', 500)
  },

  async listarModelos(chave, baseURL) {
    const ids: string[] = []
    for await (const m of new OpenAI({ apiKey: chave || 'sem-chave', baseURL }).models.list()) ids.push(m.id.replace(/^models\//, ''))
    return ids.sort()
  },
}
