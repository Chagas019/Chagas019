'use client'

import { Copy, Trash2, UserPlus } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { copiarTexto } from '@/lib/copiar'
import { MOTIVOS_DENUNCIA, type Config, type Denuncia } from '@/lib/tipos'
import { Aviso, Campo, Secao, type Recado } from './Controles'

interface Lista { pessoas: { id: string; nome: string; email: string; papel: string; visto_em: string | null; hoje: number }[]; convites: number }

/** Só para quem administra: quem entra, quanto usa e quem sai. */
export function Pessoas({ c, mudar }: { c: Config; mudar(m: Partial<Config>): void }) {
  const [l, setL] = useState<Lista | null>(null)
  const [denuncias, setDenuncias] = useState<Denuncia[]>([])
  const [link, setLink] = useState('')
  const [recado, setRecado] = useState<Recado | null>(null)
  const carregar = useCallback(async () => {
    try { const [p, d] = await Promise.all([api<Lista>('/api/pessoas'), api<Denuncia[]>('/api/denuncias')]); setL(p); setDenuncias(d) } catch (e) { setRecado({ ok: false, texto: (e as Error).message }) }
  }, [])
  useEffect(() => { void carregar() }, [carregar])
  const tentar = async (f: () => Promise<string>) => { try { const texto = await f(); setRecado(texto ? { ok: true, texto } : null); void carregar() } catch (e) { setRecado({ ok: false, texto: (e as Error).message }) } }
  return (
    <Secao titulo="Pessoas">
      <Campo nome="Quem pode criar conta" dica={c.cadastro === 'aberto' ? 'Qualquer pessoa com o endereço entra e usa a sua chave de IA, até o limite diário.' : undefined}>
        <select className="campo" value={c.cadastro} onChange={(e) => mudar({ cadastro: e.target.value as Config['cadastro'] })}>
          <option value="convite">Só com convite</option><option value="aberto">Qualquer pessoa</option><option value="fechado">Ninguém</option>
        </select>
      </Campo>
      <Campo nome="Mensagens por dia, por pessoa" dica="Protege a cota da sua chave de IA. Não vale para você.">
        <input className="campo" type="number" min={1} max={2000} defaultValue={c.limiteDiario} onBlur={(e) => { const n = Math.round(+e.target.value); if (n >= 1 && n <= 2000) mudar({ limiteDiario: n }); else e.target.value = String(c.limiteDiario) }} />
      </Campo>
      {c.cadastro === 'convite' && (
        <button className="botao bg-tinta text-creme" onClick={() => tentar(async () => { setLink((await api<{ link: string }>('/api/convites', 'POST')).link); return '' })}><UserPlus size={18} />Criar convite</button>
      )}
      {link && (
        <div className="grid gap-2 rounded-2xl border border-linha p-3">
          <p className="text-sm text-tinta-2">Mande este link para uma pessoa. Vale uma vez, por 7 dias, e aparece só agora.</p>
          <p data-convite className="text-sm break-all select-all">{link}</p>
          <button className="botao bg-creme-2" onClick={() => tentar(async () => ((await copiarTexto(link)) ? 'Link copiado.' : 'Selecione o link e copie.'))}><Copy size={17} />Copiar link</button>
        </div>
      )}
      {!!l?.convites && <p className="text-sm text-tinta-2">{l.convites} convite(s) em aberto. <button className="min-h-9 font-semibold text-brasa underline underline-offset-3" onClick={() => tentar(async () => { await api('/api/convites', 'DELETE'); setLink(''); return 'Convites cancelados.' })}>Cancelar todos</button></p>}
      <Aviso r={recado} />
      <ul className="grid gap-1">
        {l?.pessoas.map((p) => (
          <li key={p.id} className="flex items-center gap-2">
            <div className="min-w-0 flex-1 py-1.5"><p className="truncate font-medium">{p.nome}{p.papel === 'dono' && ' (você)'}</p><p className="truncate text-sm text-tinta-2">{p.email} · {p.hoje} hoje</p></div>
            {p.papel !== 'dono' && <button className="icone text-tinta-2" aria-label={`Remover ${p.nome}`} onClick={() => confirm(`Remover ${p.nome}? A conta e todos os dados dessa pessoa serão apagados.`) && tentar(async () => { await api(`/api/pessoas/${p.id}`, 'DELETE'); return 'Conta removida.' })}><Trash2 size={17} /></button>}
          </li>
        ))}
      </ul>
      {l && <h4 className="font-bold">Respostas denunciadas</h4>}
      {l && !denuncias.length && <p className="text-sm text-tinta-2">Nenhuma denúncia.</p>}
      <ul className="grid gap-3">
        {denuncias.map((d) => (
          <li key={d.id} data-denuncia className="grid gap-2 rounded-2xl border border-linha p-3">
            <p className="font-medium">{MOTIVOS_DENUNCIA[d.motivo]}<span className="block text-sm font-normal text-tinta-2">{d.nome || 'Você'} · {new Date(d.criado_em).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</span></p>
            {d.detalhe && <p className="text-sm">“{d.detalhe}”</p>}
            <details><summary className="min-h-11 py-2 text-sm font-medium">Ver a resposta</summary><p className="max-h-60 overflow-y-auto text-sm whitespace-pre-wrap">{d.texto}</p></details>
            <button className="botao justify-self-start bg-creme-2" onClick={() => tentar(async () => { await api(`/api/denuncias/${d.id}`, 'DELETE'); return 'Denúncia resolvida.' })}>Já resolvi</button>
          </li>
        ))}
      </ul>
    </Secao>
  )
}
