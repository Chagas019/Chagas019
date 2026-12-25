'use client'

import { Check, Copy, RotateCcw, TriangleAlert, Volume2 } from 'lucide-react'
import { memo, useState } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { MensagemTela } from '@/ganchos/useOvi'

async function copiarTexto(t: string) {
  try { await navigator.clipboard.writeText(t); return true } catch {
    // Fora de HTTPS a área de transferência moderna não existe.
    const a = Object.assign(document.createElement('textarea'), { value: t })
    document.body.append(a); a.select()
    const ok = document.execCommand('copy')
    a.remove()
    return ok
  }
}

interface Props { m: MensagemTela; acaoAtual: string | null; ultima: boolean; ler(t: string): void; refazer(): void; ajustes(): void; escolher?(t: string): void }

export const Mensagem = memo(function Mensagem({ m, acaoAtual, ultima, ler, refazer, ajustes, escolher }: Props) {
  const [copiou, setCopiou] = useState<boolean | null>(null)
  if (m.papel === 'user')
    return <li className="cartao meu">{m.imagem && <img src={m.imagem} alt="Foto enviada" className="mx-auto mb-3 max-h-64 rounded-2xl" />}{m.texto}</li>
  const acoes = [...new Map(m.acoes.map((a) => [a.nome + a.ok, a])).values()]
  return (
    <li className={`cartao ${m.texto.length < 180 && !m.texto.includes("\n") ? "curto" : ""}`}>
      {acoes.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[#46586a]">
          {acoes.map((a) => <li key={a.nome + a.ok} className="flex items-center gap-1.5">{a.ok ? <Check size={15} className="text-azul-escuro" /> : <TriangleAlert size={15} className="text-azul-escuro" />}{a.rotulo}{!a.ok && ' (não deu certo)'}</li>)}
        </ul>
      )}
      <div className="prosa">
        <Markdown remarkPlugins={[remarkGfm]} components={{ a: ({ node: _, ...p }) => <a {...p} target="_blank" rel="noreferrer" />, img: ({ alt }) => <em>{alt}</em> }}>{m.texto}</Markdown>
      </div>
      {m.parcial && (!m.texto || acaoAtual) && (
        <div role="status" className="flex min-h-8 items-center gap-3 text-[#46586a]">
          <span className="pontos flex gap-1.5"><i /><i /><i /></span>{acaoAtual ?? <span className="sr-only">Digitando</span>}
        </div>
      )}
      {m.fontes.length > 0 && (
        <ul className="mt-3 grid gap-1 text-sm" aria-label="Fontes">
          {m.fontes.slice(0, 8).map((f) => <li key={f.url} className="truncate"><a href={f.url} target="_blank" rel="noreferrer" className="text-azul-escuro underline underline-offset-3">{f.titulo}</a></li>)}
        </ul>
      )}
      {m.erro && (
        <div role="alert" className="mt-2 rounded-2xl bg-white/70 p-4">
          <p>{m.erro.mensagem}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {/^(sem_ia|chave_invalida|modelo_invalido|sem_credito|cota_do_dia|sem_permissao)$/.test(m.erro.codigo) && <button onClick={ajustes} className="botao bg-azul-escuro text-white">Abrir Ajustes</button>}
            <button onClick={refazer} className="botao bg-white"><RotateCcw size={17} />Tentar de novo</button>
          </div>
        </div>
      )}
      {ultima && !m.parcial && !m.erro && !!m.opcoes?.length && (
        <div className="mt-4 grid gap-2" role="group" aria-label="Escolhas">
          {m.opcoes.map((o) => <button key={o} disabled={!escolher} className="botao w-full bg-azul-escuro text-white hover:bg-[#084f9e]" onClick={() => escolher?.(o)}>{o}</button>)}
        </div>
      )}
      {!m.parcial && m.texto && (
        <div className="-mb-3 mt-1 flex justify-center text-[#46586a]">
          <button className="icone hover:bg-white/60" aria-label="Copiar resposta" title="Copiar" onClick={async () => { setCopiou(await copiarTexto(m.texto)); setTimeout(() => setCopiou(null), 1600) }}>
            {copiou ? <Check size={17} className="text-azul-escuro" /> : <Copy size={17} />}
          </button>
          <button className="icone hover:bg-white/60" aria-label="Ouvir resposta" title="Ouvir" onClick={() => ler(m.texto)}><Volume2 size={18} /></button>
          {ultima && !m.erro && <button className="icone hover:bg-white/60" aria-label="Refazer resposta" title="Refazer" onClick={refazer}><RotateCcw size={17} /></button>}
          <span role="status" className="self-center text-sm">{copiou === true ? 'Copiado' : copiou === false ? 'Não consegui copiar' : ''}</span>
        </div>
      )}
    </li>
  )
})
