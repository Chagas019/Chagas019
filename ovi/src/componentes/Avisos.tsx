'use client'

import { BellRing } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { desligarAvisos, ligarAvisos, verAvisos, type SituacaoAvisos } from '@/lib/avisos'
import { noAppDoIphone, pedir } from '@/lib/nativo'
import { Chave } from './Controles'

const EXPLICA: Record<SituacaoAvisos, string> = {
  ligado: 'Lembretes, rotinas e quedas de preço chegam mesmo com o OVI fechado.',
  desligado: 'Receba lembretes, rotinas e quedas de preço mesmo com o OVI fechado.',
  bloqueado: 'As notificações estão bloqueadas neste navegador. Libere nas permissões do site e volte aqui.',
  instalar: 'No iPhone, primeiro instale o OVI: Compartilhar → Adicionar à Tela de Início. Depois abra por lá e ative aqui.',
  sem_suporte: 'Este navegador não entrega notificações com o site fechado.',
}

export function Avisos() {
  const [s, setS] = useState<SituacaoAvisos | null>(null)
  const [recado, setRecado] = useState('')
  const [indo, setIndo] = useState(false)
  useEffect(() => { void verAvisos().then(setS, () => setS('sem_suporte')) }, [])
  const fazer = async (f: () => Promise<unknown>) => { setIndo(true); setRecado(''); try { await f() } catch (e) { setRecado((e as Error).message) } finally { setIndo(false) } }
  if (!s) return null
  const nativo = noAppDoIphone()
  const explica = nativo && s !== 'bloqueado' ? 'Lembretes e compromissos tocam mesmo com o app fechado. Rotinas e quedas de preço aparecem quando você abre o OVI.' : nativo ? 'As notificações estão bloqueadas. Libere em Ajustes do iPhone → OVI → Notificações e volte aqui.' : EXPLICA[s]
  const pode = s === 'ligado' || s === 'desligado'
  return (
    <div className="grid gap-3">
      {pode ? (
        <Chave nome="Notificações neste aparelho" dica={explica} valor={s === 'ligado'} mudar={(v) => { if (!indo) void fazer(async () => { if (v) setS(await ligarAvisos()); else { await desligarAvisos(); setS('desligado') } }) }} />
      ) : <p className="flex gap-3 text-sm text-tinta-2"><BellRing size={19} className="mt-0.5 flex-none text-brasa" />{explica}</p>}
      {s === 'ligado' && <button className="botao justify-self-start bg-creme-2" disabled={indo} onClick={() => fazer(async () => {
        if (nativo) { await pedir('avisos.testar'); return setRecado('Marquei um aviso para daqui a 5 segundos. Saia do app para ver.') }
        const { aparelhos } = await api<{ aparelhos: number }>('/api/push/teste', 'POST')
        setRecado(aparelhos ? 'Enviei. Deve aparecer em alguns segundos.' : 'O serviço de notificações recusou. Desligue e ligue de novo.')
      })}>Mandar um teste</button>}
      <p role="status" className="text-sm font-medium empty:hidden">{recado}</p>
    </div>
  )
}
