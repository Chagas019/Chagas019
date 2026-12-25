import { z } from 'zod'
import { corpo, rota } from '@/lib/servidor/acesso'
import { lerConfig } from '@/lib/servidor/config'
import { db, novoId } from '@/lib/servidor/db'
import { ErroOvi, traduzirErro } from '@/lib/servidor/erros'
import { executar, ferramentasDisponiveis, memoriaNoPrompt, rotuloDe } from '@/lib/servidor/ferramentas'
import { FiltroFala } from '@/lib/servidor/filtro'
import { iaAtiva } from '@/lib/servidor/ia'
import { gastarIa } from '@/lib/servidor/limites'
import { Links } from '@/lib/servidor/links'
import { listarMemorias } from '@/lib/servidor/itens'
import { promptFixo } from '@/lib/servidor/personalidade'
import { pedidoClaro } from '@/lib/servidor/pedidos'
import { fusoValido } from '@/lib/servidor/tempo'
import type { AcaoFeita, EventoConversa, Fonte } from '@/lib/tipos'

export const maxDuration = 300

const Pedido = z.object({
  conversaId: z.string().max(60).nullish(),
  texto: z.string().trim().min(1).max(100_000),
  /** Foto da câmera. Vai para a IA nesta mensagem e não fica guardada. */
  imagem: z.string().max(4_000_000).regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/).optional(),
  /** Texto lido no aparelho da pessoa; o arquivo em si não é enviado. */
  documento: z.object({ nome: z.string().trim().min(1).max(120), texto: z.string().trim().min(1).max(120_000) }).optional(),
  porVoz: z.boolean().default(false),
  fuso: z.string().max(60).optional(),
  /** Barras do bichinho virtual, guardadas no aparelho da pessoa. */
  bicho: z.object({ comida: z.number().min(0).max(100), energia: z.number().min(0).max(100), alegria: z.number().min(0).max(100) }).optional(),
  /** Refaz a última resposta sem repetir a mensagem da pessoa. */
  refazer: z.boolean().default(false),
})

const MAX_MENSAGENS = 60
const MAX_LETRAS = 200_000

async function historico(conversaId: string) {
  const { rows } = await (await db()).query<{ papel: 'user' | 'assistant'; texto: string; anexo: { nome: string; texto: string } | null }>(
    'select papel, texto, anexo from ovi_mensagens where conversa_id=$1 order by ordem desc limit $2', [conversaId, MAX_MENSAGENS])
  const saida: { papel: 'user' | 'assistant'; texto: string }[] = []
  let letras = 0
  for (const { papel, texto, anexo } of rows) {
    // O documento volta em toda rodada, para dar para continuar perguntando sobre ele.
    const m = { papel, texto: anexo ? `<documento nome=${JSON.stringify(anexo.nome)}>\n${anexo.texto}\n</documento>\n\n${texto}` : texto }
    letras += m.texto.length
    if (saida.length && letras > MAX_LETRAS) break
    // Duas mensagens seguidas do mesmo lado (ex.: resposta que falhou) viram uma só.
    if (saida[0]?.papel === m.papel) saida[0] = { papel: m.papel, texto: `${m.texto}\n\n${saida[0].texto}` }
    else saida.unshift(m)
  }
  while (saida[0]?.papel === 'assistant') saida.shift()
  return saida
}

export const POST = rota(async (req, _ctx, eu) => {
  const p = await corpo(req, Pedido)
  const config = await lerConfig(eu)
  const ia = await iaAtiva(config) // sem IA configurada, falha aqui, antes de gravar qualquer coisa
  await gastarIa(eu, config.limiteDiario)
  const banco = await db()
  const fuso = fusoValido(p.fuso)

  let conversaId = p.conversaId ?? ''
  let titulo = ''
  if (conversaId) {
    const { rows } = await banco.query<{ titulo: string }>('select titulo from ovi_conversas where id=$1 and usuario_id=$2', [conversaId, eu.id])
    if (!rows[0]) throw new ErroOvi('nao_encontrado', 'Essa conversa não existe mais.', 404)
    titulo = rows[0].titulo
  } else {
    conversaId = novoId()
    const limpo = p.texto.replace(/\s+/g, ' ')
    titulo = limpo.length > 48 ? `${limpo.slice(0, 47).trimEnd()}…` : limpo
    await banco.query('insert into ovi_conversas (id, titulo, usuario_id) values ($1,$2,$3)', [conversaId, titulo, eu.id])
  }
  if (p.refazer) {
    await banco.query(
      `delete from ovi_mensagens where conversa_id=$1 and papel='assistant'
       and ordem > (select max(ordem) from ovi_mensagens where conversa_id=$1 and papel='user')`, [conversaId])
  } else {
    await banco.query('insert into ovi_mensagens (id, conversa_id, papel, texto, anexo) values ($1,$2,$3,$4,$5)', [novoId(), conversaId, 'user', p.texto, p.documento ? JSON.stringify(p.documento) : null])
  }
  await banco.query('update ovi_conversas set atualizado_em=now() where id=$1', [conversaId])

  const parar = new AbortController()
  req.signal.addEventListener('abort', () => parar.abort())
  const cod = new TextEncoder()

  const corrente = new ReadableStream<Uint8Array>({
    async start(saida) {
      const enviar = (e: EventoConversa) => {
        try { saida.enqueue(cod.encode(JSON.stringify(e) + '\n')) } catch { /* navegador desconectou */ }
      }
      let resposta = ''
      const acoes: AcaoFeita[] = []
      const fontes: Fonte[] = []
      const filtro = new FiltroFala()
      const links = new Links()
      const acharFonte = (url: string, tituloFonte: string) => {
        if (!/^https?:\/\//.test(url) || fontes.some((f) => f.url === url)) return
        links.incluir(url)
        fontes.push({ url, titulo: tituloFonte })
        enviar({ t: 'fonte', url, titulo: tituloFonte })
      }
      const falar = ({ texto, humores }: ReturnType<FiltroFala['fechar']>) => {
        humores.forEach((v) => enviar({ t: 'humor', v }))
        if (texto) { resposta += texto; enviar({ t: 'texto', v: texto }) }
      }
      const gravar = async () => {
        if (!resposta.trim() && !acoes.length) return ''
        const id = novoId()
        await banco.query(
          `insert into ovi_mensagens (id, conversa_id, papel, texto, acoes, fontes) values ($1,$2,'assistant',$3,$4,$5)`,
          [id, conversaId, resposta.trim() || '(sem texto)', JSON.stringify(acoes), JSON.stringify(fontes)])
        return id
      }

      enviar({ t: 'inicio', conversaId, titulo })
      try {
        const nativa = ia.provedor === 'anthropic'
        const lista = await ferramentasDisponiveis(eu.id, nativa)
        const pode = { pesquisa: nativa || lista.some((f) => f.nome === 'pesquisar_na_internet'), google: lista.some((f) => f.nome === 'buscar_emails') }
        // O texto de documentos não conta: só o que a pessoa escreveu e o que as pesquisas acharam.
        const { rows: antes } = await banco.query<{ papel: string; texto: string; fontes: Fonte[] }>('select papel, texto, fontes from ovi_mensagens where conversa_id=$1 order by ordem desc limit 40', [conversaId])
        for (const m of antes) { if (m.papel === 'user') links.doTexto(m.texto); m.fontes.forEach((f) => links.incluir(f.url)) }
        const eventos = ia.ia.conversar({
          modelo: ia.modelo, chave: ia.chave, baseUrl: ia.baseUrl,
          sistemaFixo: promptFixo(config, eu.nome, p.porVoz, pode),
          sistemaVariavel: memoriaNoPrompt(config, await listarMemorias(eu.id), fuso)
            + (p.bicho ? `\n\nBrincadeira do bichinho virtual: na tela Cuidar você tem barras de comida ${Math.round(p.bicho.comida)}/100, energia ${Math.round(p.bicho.energia)}/100 e alegria ${Math.round(p.bicho.alegria)}/100. Só comente se perguntarem como você está ou se tem fome ou sono; para comer, a pessoa abre a tela cuidar.` : ''),
          historico: await historico(conversaId),
          imagem: p.imagem?.slice(p.imagem.indexOf(',') + 1),
          ferramentas: lista,
          sinal: parar.signal,
          async executar(nome, entrada) {
            const rotulo = rotuloDe(nome)
            enviar({ t: 'acao', fase: 'inicio', nome, rotulo })
            const r = await executar(lista, nome, entrada, { eu: eu.id, fuso, conversaId, origem: 'conversa', links, aoConfirmar: (v) => enviar({ t: 'confirmar', v }), aoAcharFonte: acharFonte, aoComandar: (v) => enviar({ t: 'aparelho', v }), aoOferecer: (v) => enviar({ t: 'opcoes', v }) })
            acoes.push({ nome, rotulo, ok: !r.erro })
            enviar({ t: 'acao', fase: 'fim', nome, rotulo, ok: !r.erro })
            return r
          },
        })
        for await (const e of eventos) {
          if (e.tipo === 'texto') falar(filtro.empurrar(e.texto))
          else if (e.tipo === 'fonte') acharFonte(e.url, e.titulo)
          else {
            const acao = { nome: 'pesquisar_na_internet', rotulo: rotuloDe('pesquisar_na_internet') }
            acoes.push({ ...acao, ok: true })
            enviar({ t: 'acao', fase: 'inicio', ...acao })
          }
        }
        falar(filtro.fechar())
        if (!resposta.trim() && !parar.signal.aborted) throw new ErroOvi('vazio', 'A IA não devolveu nenhum texto. Tente de novo.', 502)
        const esquecido = acoes.length || parar.signal.aborted ? null : pedidoClaro(p.texto)
        if (esquecido) enviar({ t: 'aparelho', v: esquecido })
        enviar({ t: 'fim', mensagemId: await gravar() })
      } catch (e) {
        falar(filtro.fechar())
        await gravar().catch((x) => console.error('[ovi] ao gravar', x))
        if (!parar.signal.aborted) {
          const erro = traduzirErro(e, ia.nome)
          enviar({ t: 'erro', codigo: erro.codigo, mensagem: erro.message + (p.imagem && /^(recusado|modelo_invalido)$/.test(erro.codigo) ? ' Pode ser que este modelo não enxergue fotos: escolha outro em Configurações.' : '') })
        }
      }
      try { saida.close() } catch { /* já fechado */ }
    },
    cancel() { parar.abort() },
  })
  return new Response(corrente, {
    headers: { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store, no-transform', 'x-accel-buffering': 'no' },
  })
})
