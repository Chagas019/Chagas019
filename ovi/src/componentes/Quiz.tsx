'use client'

import { ArrowRight, Check, Sparkles, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '@/lib/api'
import type { EstadoOlhos, Pergunta } from '@/lib/tipos'
import { Olhos } from './Olhos'

const TEMAS = ['Surpresa', 'Bíblia', 'Futebol', 'Cinema', 'Animais', 'Brasil']
const lidas = (): string[] => { try { return JSON.parse(localStorage.getItem('ovi:quiz') ?? '[]') } catch { return [] } }

/** Cinco perguntas feitas pela IA na hora, sobre o tema que a pessoa quiser. */
export function TelaQuiz({ animar, temaInicial }: { animar: boolean; temaInicial?: string }) {
  const [perguntas, setPerguntas] = useState<Pergunta[] | null>(null)
  const [n, setN] = useState(0)
  const [escolha, setEscolha] = useState<number | null>(null)
  const [certas, setCertas] = useState(0)
  const [montando, setMontando] = useState(false)
  const [erro, setErro] = useState('')
  const [tema, setTema] = useState('')
  const pedido = useRef<AbortController | null>(null)

  const montar = useCallback(async (t: string) => {
    pedido.current?.abort()
    const c = (pedido.current = new AbortController())
    setTema(t)
    setErro('')
    setMontando(true)
    try {
      const p = await api<Pergunta[]>('/api/quiz', 'POST', { tema: t === 'Surpresa' ? 'conhecimentos gerais curiosos, assuntos variados' : t, evitar: lidas() }, c.signal)
      if (c.signal.aborted) return
      setPerguntas(p); setN(0); setCertas(0); setEscolha(null)
      try { localStorage.setItem('ovi:quiz', JSON.stringify([...p.map((x) => x.pergunta), ...lidas()].slice(0, 30))) } catch { /* sem armazenamento */ }
    } catch (e) { if (!c.signal.aborted) setErro((e as Error).message) }
    if (!c.signal.aborted) setMontando(false)
  }, [])
  useEffect(() => { if (temaInicial) void montar(temaInicial); return () => pedido.current?.abort() }, [temaInicial, montar])

  const olhos = (estado: EstadoOlhos, tamanho: string) => <Olhos estado={estado} animar={animar} className={`${tamanho} w-auto flex-none`} />
  if (!perguntas) return (
    <div className="absolute inset-0 grid place-content-center justify-items-center gap-3 px-[11%] pb-[4%]">
      {olhos(montando ? 'pensando' : erro ? 'surpreso' : 'inativo', 'h-[calc(var(--w)*0.18)]')}
      <p role="status" className="text-center leading-tight font-semibold">{erro || (montando ? 'Bolando as perguntas...' : 'Quiz de quê?')}</p>
      {!montando && (
        <>
          <form className="flex w-full items-center gap-1 rounded-full bg-white/12 p-1 pl-4" onSubmit={(e) => { e.preventDefault(); const t = String(new FormData(e.currentTarget).get('tema')).trim(); if (t) void montar(t) }}>
            <input name="tema" aria-label="Tema do quiz" placeholder="Qualquer tema" maxLength={80} defaultValue={erro ? tema : ''} className="min-w-0 flex-1 bg-transparent text-base outline-none select-text placeholder:text-white/65" />
            <button className="icone bg-chama text-black hover:bg-chama" aria-label="Montar quiz"><Sparkles size={19} /></button>
          </form>
          <div className="grid w-full grid-cols-3 gap-1.5">
            {TEMAS.map((t) => <button key={t} className="min-h-11 rounded-full bg-white/12 text-sm font-medium hover:bg-white/20" onClick={() => void montar(t)}>{t}</button>)}
          </div>
        </>
      )}
    </div>
  )
  if (n >= perguntas.length) return (
    <div className="absolute inset-0 grid place-content-center justify-items-center gap-2 px-[12%] text-center">
      {olhos(certas >= perguntas.length / 2 ? 'feliz' : 'surpreso', 'h-[calc(var(--w)*0.26)]')}
      <p role="status" className="text-2xl font-semibold">{certas} de {perguntas.length}</p>
      <p className="leading-tight text-white/80">{certas === perguntas.length ? 'Gabaritou! Tava olhando minha cola?' : certas >= perguntas.length / 2 ? 'Mandou bem demais!' : 'Foi aquecimento, né? Bora de novo.'}</p>
      <div className="mt-1 flex gap-2">
        <button className="botao bg-chama text-black" onClick={() => { setPerguntas(null); void montar(tema) }}>Mais 5</button>
        <button className="botao bg-white/12" onClick={() => setPerguntas(null)}>Outro tema</button>
      </div>
      <p className="text-xs text-white/70">Perguntas feitas por IA: pode ter erro.</p>
    </div>
  )
  const p = perguntas[n], respondeu = escolha !== null, acertou = escolha === p.certa
  const responder = (i: number) => {
    if (respondeu) return
    setEscolha(i)
    if (i === p.certa) setCertas((c) => c + 1)
    else try { navigator.vibrate?.(120) } catch { /* sem vibração */ }
  }
  return (
    <div className="quiz">
      <div className="flex items-center gap-3">
        {olhos(!respondeu ? 'inativo' : acertou ? 'feliz' : 'surpreso', 'h-[calc(var(--w)*0.12)]')}
        <p role="status" className="text-sm font-medium">{!respondeu ? `Pergunta ${n + 1} de ${perguntas.length}` : acertou ? 'Acertou!' : 'Errou!'}</p>
      </div>
      <p className="grid min-h-[calc(var(--w)*0.19)] place-items-center text-center leading-tight font-semibold text-balance" data-longa={(respondeu && p.comentario ? p.comentario : p.pergunta).length > 90 || undefined}>{respondeu && p.comentario ? p.comentario : p.pergunta}</p>
      <div className="grid w-full grid-cols-2 gap-1.5">
        {p.opcoes.map((o, i) => (
          <button key={i} className="opcao" aria-disabled={respondeu} data-certa={(respondeu && i === p.certa) || undefined} data-errada={(respondeu && i === escolha && !acertou) || undefined} onClick={() => responder(i)}>
            <span>{o}</span>{respondeu && i === p.certa && <Check size={16} strokeWidth={3} aria-label="certa" />}{respondeu && i === escolha && !acertou && <X size={16} strokeWidth={3} aria-label="sua resposta" />}
          </button>
        ))}
      </div>
      <div className="grid min-h-11 place-items-center">
        {respondeu && <button className="botao bg-chama py-1 text-black" autoFocus onClick={() => { setN(n + 1); setEscolha(null) }}>{n + 1 < perguntas.length ? 'Próxima' : 'Ver resultado'}<ArrowRight size={17} /></button>}
      </div>
    </div>
  )
}
