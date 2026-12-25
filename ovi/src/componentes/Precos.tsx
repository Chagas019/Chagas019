'use client'

import { ExternalLink, Plus, RefreshCw, Trash2, TrendingDown } from 'lucide-react'
import { useState } from 'react'
import { useLista } from '@/ganchos/useLista'
import type { Preco } from '@/lib/tipos'
import { Avisos } from './Avisos'
import { Situacao } from './Painel'

const dinheiro = (v: number, moeda: string) => { try { return v.toLocaleString('pt-BR', { style: 'currency', currency: moeda }) } catch { return `${moeda} ${v}` } }
const quando = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
/** "1.299,90" ou "1299.90" */
const numero = (t: string) => { const n = Number(/,/.test(t) ? t.replace(/\./g, '').replace(',', '.') : t); return n > 0 ? n : undefined }

function Linha({ p }: { p: Preco }) {
  const v = p.historico.map((h) => h.preco)
  if (v.length < 2) return null
  const min = Math.min(...v), faixa = Math.max(...v) - min || 1
  return (
    <svg viewBox="0 0 100 28" preserveAspectRatio="none" className="mt-2 h-8 w-full" role="img" aria-label={`Preço de ${dinheiro(v[0], p.moeda)} para ${dinheiro(v.at(-1)!, p.moeda)}`}>
      <polyline points={v.map((x, i) => `${(i / (v.length - 1)) * 100},${25 - ((x - min) / faixa) * 22}`).join(' ')} fill="none" stroke="var(--color-brasa)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  )
}

export function Precos({ versao }: { versao: number }) {
  const { lista, erro, carregar, fazer } = useLista<Preco>('/api/precos', versao)
  const [indo, setIndo] = useState('')
  const [falha, setFalha] = useState('')
  const rodar = async (id: string, f: () => Promise<boolean>) => { setIndo(id); setFalha(''); const ok = await f(); setIndo(''); return ok }
  return (
    <>
      <p className="text-tinta-2">Cole o link de um produto. O OVI confere o preço duas vezes por dia e avisa quando cair. Ele nunca compra nada.</p>
      <form className="mt-4 grid gap-2" onSubmit={async (e) => {
        e.preventDefault()
        const f = e.currentTarget, d = new FormData(f), alvo = String(d.get('alvo')).trim()
        if (alvo && !numero(alvo)) return setFalha('Não entendi o preço. Escreva como 1.299,90.')
        if (await rodar('novo', () => fazer('/api/precos', 'POST', { url: d.get('url'), alvo: numero(alvo) }))) f.reset()
      }}>
        <input name="url" type="url" required maxLength={2000} className="campo" placeholder="https://loja.com.br/produto" aria-label="Link do produto" />
        <div className="flex gap-2">
          <input name="alvo" inputMode="decimal" className="campo" placeholder="Quero pagar até (opcional)" aria-label="Preço desejado" />
          <button className="botao flex-none bg-tinta text-creme" disabled={indo === 'novo'}><Plus size={18} />{indo === 'novo' ? 'Lendo a loja...' : 'Vigiar'}</button>
        </div>
      </form>
      {falha && <p role="alert" className="mt-2 text-sm text-brasa">{falha}</p>}
      <Situacao carregando={!lista} erro={erro} tentar={carregar} vazio={lista?.length ? '' : 'Nenhum produto ainda. Algumas lojas não deixam ler o preço; se acontecer, eu aviso na hora.'} />
      <ul className="mt-4">
        {lista?.map((p) => {
          const caiu = p.preco !== null && p.preco < (p.historico[0]?.preco ?? 0)
          return (
            <li key={p.id} className="border-b border-linha/70 py-4 last:border-0">
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold break-words">{p.nome}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-tinta-2">
                    <strong className="text-lg text-tinta tabular-nums">{p.preco ? dinheiro(p.preco, p.moeda) : 'Sem preço'}</strong>
                    {caiu && <span className="flex items-center gap-1 text-brasa"><TrendingDown size={16} />era {dinheiro(p.historico[0].preco, p.moeda)}</span>}
                    {p.alvo && <span>alvo {dinheiro(p.alvo, p.moeda)}</span>}
                  </p>
                </div>
                <button className="icone text-tinta-2" aria-label={`Conferir agora: ${p.nome}`} title="Conferir agora" disabled={!!indo} onClick={() => rodar(p.id, () => fazer(`/api/precos/${p.id}`, 'POST'))}><RefreshCw size={17} className={indo === p.id ? 'animate-spin' : ''} /></button>
                <button className="icone text-tinta-2" aria-label={`Parar de vigiar: ${p.nome}`} title="Parar de vigiar" onClick={() => fazer(`/api/precos/${p.id}`, 'DELETE')}><Trash2 size={17} /></button>
              </div>
              <Linha p={p} />
              <p className="mt-1 text-sm text-tinta-2">{p.erro ? <span className="text-brasa">Última tentativa: {p.erro}. </span> : p.verificado_em && `Conferido ${quando.format(new Date(p.verificado_em))}. `}<a href={p.url} target="_blank" rel="noreferrer" className="text-brasa underline underline-offset-3">Abrir na loja <ExternalLink size={12} className="inline" /></a></p>
            </li>
          )
        })}
      </ul>
      <div className="mt-6 border-t border-linha pt-5"><Avisos /></div>
    </>
  )
}
