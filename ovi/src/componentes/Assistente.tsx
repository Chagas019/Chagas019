'use client'

import { useEffect, useState } from 'react'
import type { Ovi } from '@/ganchos/useOvi'
import { navegadorReconhece } from '@/ganchos/vozEntrada'
import type { Config } from '@/lib/tipos'
import { Aviso, Campo, Chave, Secao, useAjustar } from './Controles'

/** Como ele é e como ele fala: vale só para quem está usando. */
export function Assistente({ ovi, irPara }: { ovi: Ovi; irPara(p: 'memoria'): void }) {
  const { recado, gravar, mudar, voz, jeito } = useAjustar(ovi)
  const [vozes, setVozes] = useState<SpeechSynthesisVoice[]>([])
  useEffect(() => {
    if (!('speechSynthesis' in window)) return
    const ler = () => setVozes(speechSynthesis.getVoices().filter((v) => /^pt/i.test(v.lang)))
    ler()
    speechSynthesis.addEventListener('voiceschanged', ler)
    return () => speechSynthesis.removeEventListener('voiceschanged', ler)
  }, [])
  const c = ovi.ajustes?.config
  if (!c) return <p className="py-10 text-center text-tinta-2">Sem conexão para carregar as preferências.</p>
  return (
    <>
      <Aviso r={recado} />
      <Secao titulo="Personalidade">
        <Campo nome="Nome do assistente"><input className="campo" maxLength={30} defaultValue={c.personalidade.nome} onBlur={(e) => e.target.value.trim() && jeito({ nome: e.target.value.trim() })} /></Campo>
        <Campo nome="Humor">
          <select className="campo" value={c.personalidade.humor} onChange={(e) => jeito({ humor: e.target.value as Config['personalidade']['humor'] })}>
            <option value="brincalhao">Brincalhão</option><option value="equilibrado">Equilibrado</option><option value="serio">Sério</option>
          </select>
        </Campo>
        <Campo nome="Tamanho das respostas">
          <select className="campo" value={c.personalidade.tamanho} onChange={(e) => jeito({ tamanho: e.target.value as Config['personalidade']['tamanho'] })}>
            <option value="curto">Curtas</option><option value="medio">Conforme o assunto</option><option value="detalhado">Detalhadas</option>
          </select>
        </Campo>
        <Campo nome="Instruções suas" dica="Como ele deve tratar você, gírias, assuntos preferidos...">
          <textarea className="campo" rows={3} maxLength={2000} value={c.personalidade.instrucoes} onChange={(e) => jeito({ instrucoes: e.target.value })} />
        </Campo>
      </Secao>

      <Secao titulo="Voz">
        <Chave nome="Responder em voz alta" dica="Também quando você digita. Falando no microfone, ele sempre responde falando." valor={c.voz.responderEmVoz} mudar={(v) => voz({ responderEmVoz: v })} />
        <Chave nome="Conversa contínua" dica="Volta a ouvir sozinho depois de falar." valor={c.voz.conversaContinua} mudar={(v) => voz({ conversaContinua: v })} />
        <Campo nome={`Volume: ${Math.round(c.voz.volume * 100)}%`}><input type="range" min={0} max={1} step={0.05} value={c.voz.volume} onChange={(e) => voz({ volume: +e.target.value })} className="h-8 accent-laranja" /></Campo>
        <Campo nome={`Velocidade: ${c.voz.velocidade.toFixed(2).replace('.', ',')}x`}><input type="range" min={0.5} max={2} step={0.05} value={c.voz.velocidade} onChange={(e) => voz({ velocidade: +e.target.value })} className="h-8 accent-laranja" /></Campo>
        <Campo nome="Quem escuta" dica={c.voz.ouvir === 'navegador' && !navegadorReconhece() ? 'Este navegador não reconhece fala. Escolha o servidor.' : undefined}>
          <select className="campo" value={c.voz.ouvir} onChange={(e) => voz({ ouvir: e.target.value as 'navegador' | 'servidor' })}>
            <option value="navegador">Navegador (grátis)</option><option value="servidor">Servidor (Whisper e similares)</option>
          </select>
        </Campo>
        <Campo nome="Quem fala">
          <select className="campo" value={c.voz.falar} onChange={(e) => voz({ falar: e.target.value as 'navegador' | 'servidor' })}>
            <option value="navegador">Navegador (grátis)</option><option value="servidor">Servidor (voz mais natural)</option>
          </select>
        </Campo>
        {c.voz.falar === 'navegador' && (
          <Campo nome="Voz do navegador" dica={vozes.length ? undefined : 'Não encontrei vozes em português neste aparelho.'}>
            <select className="campo" value={c.voz.vozNavegador} onChange={(e) => voz({ vozNavegador: e.target.value })}>
              <option value="">Automática</option>{vozes.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}
            </select>
          </Campo>
        )}
        <button className="botao bg-creme-2" onClick={async () => { ovi.falante().desbloquear(); if (await gravar()) ovi.lerEmVoz(`Oi! Eu sou o ${c.personalidade.nome}. Tá me ouvindo bem?`) }}>Ouvir a voz</button>
        <p role="alert" className="text-sm font-medium text-brasa empty:hidden">{ovi.aviso}</p>
      </Secao>

      <Secao titulo="Memória">
        <Chave nome="Guardar memórias sozinho" dica="Desligado, só guarda quando você pedir." valor={c.memoriaAutomatica} mudar={(v) => mudar({ memoriaAutomatica: v })} />
        <button className="botao bg-creme-2" onClick={() => irPara('memoria')}>Ver o que ele sabe de mim</button>
      </Secao>
    </>
  )
}
