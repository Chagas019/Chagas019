import { api } from '@/lib/api'

export interface Escuta { parar(): void; cancelar(): void }
interface Avisos {
  nivel: { current: number }
  parcial(t: string): void
  /** O áudio acabou e está virando texto. */
  transcrevendo(): void
  /** Texto final; vazio quando ninguém falou. */
  final(t: string): void
  erro(msg: string): void
}

// Tipos mínimos da Web Speech API, ausentes do TypeScript padrão.
interface Reconhecedor {
  lang: string; interimResults: boolean; continuous: boolean
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void
  onerror: (e: { error: string }) => void
  onend: () => void
  onspeechstart: () => void
  onspeechend: () => void
  start(): void; stop(): void; abort(): void
}

const classe = () => {
  const w = window as unknown as Record<string, (new () => Reconhecedor) | undefined>
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}
export const navegadorReconhece = () => typeof window !== 'undefined' && !!classe()

const ERROS: Record<string, string> = {
  'not-allowed': 'O microfone está bloqueado. Libere o acesso nas permissões do navegador.',
  'service-not-allowed': 'O reconhecimento de voz está desativado neste navegador. Use a escuta pelo servidor em Ajustes → Voz.',
  'audio-capture': 'Não encontrei nenhum microfone.',
  network: 'O reconhecimento do navegador está sem conexão. Tente de novo ou use a escuta pelo servidor em Ajustes → Voz.',
  'language-not-supported': 'Este navegador não reconhece português. Use a escuta pelo servidor em Ajustes → Voz.',
}

export function ouvirNavegador(a: Avisos): Escuta {
  const C = classe()
  if (!C) { a.erro('Este navegador não reconhece fala. Ative a escuta pelo servidor em Ajustes → Voz.'); return { parar() {}, cancelar() {} } }
  const r = new C()
  r.lang = 'pt-BR'
  r.interimResults = true
  r.continuous = false
  let texto = '', morto = false
  r.onspeechstart = () => { a.nivel.current = 0.6 }
  r.onspeechend = () => { a.nivel.current = 0 }
  r.onresult = (e) => {
    texto = Array.from(e.results, (x) => x[0].transcript).join('')
    a.nivel.current = 0.4 + Math.random() * 0.5
    a.parcial(texto)
  }
  r.onerror = (e) => {
    if (morto || e.error === 'aborted' || e.error === 'no-speech') return
    morto = true
    a.nivel.current = 0
    a.erro(ERROS[e.error] ?? `O reconhecimento de voz falhou (${e.error}).`)
  }
  r.onend = () => { a.nivel.current = 0; if (!morto) { morto = true; a.final(texto.trim()) } }
  r.start()
  return { parar: () => r.stop(), cancelar: () => { morto = true; a.nivel.current = 0; r.abort() } }
}

const SILENCIO_MS = 1100
const ESPERA_MS = 8000
const MAXIMO_MS = 120_000

/** Grava, percebe sozinho quando a pessoa parou de falar e transcreve no servidor. */
export function ouvirServidor(a: Avisos): Escuta {
  let vivo = true
  let encerrar: (enviar: boolean) => void = () => { vivo = false }

  void (async () => {
    let som: MediaStream
    try {
      if (!navigator.mediaDevices) throw Object.assign(new Error(), { name: 'Inseguro' })
      som = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
    } catch (e) {
      const n = (e as Error).name
      return a.erro(
        n === 'NotAllowedError' ? ERROS['not-allowed']
        : n === 'Inseguro' ? 'O navegador só libera o microfone em HTTPS ou em localhost.'
        : ERROS['audio-capture'])
    }
    if (!vivo) return som.getTracks().forEach((t) => t.stop())

    const tipo = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg'].find((t) => MediaRecorder.isTypeSupported(t))
    const gravador = new MediaRecorder(som, tipo ? { mimeType: tipo } : undefined)
    const pedacos: Blob[] = []
    gravador.ondataavailable = (e) => { if (e.data.size) pedacos.push(e.data) }

    const ctx = new AudioContext()
    const medidor = ctx.createAnalyser()
    medidor.fftSize = 1024
    ctx.createMediaStreamSource(som).connect(medidor)
    const onda = new Float32Array(medidor.fftSize)
    const inicio = performance.now()
    let ultimaFala = 0, quadrosDeFala = 0, ruido = 0.008

    const relogio = setInterval(() => {
      medidor.getFloatTimeDomainData(onda)
      const rms = Math.sqrt(onda.reduce((s, x) => s + x * x, 0) / onda.length)
      const agora = performance.now()
      const falando = rms > Math.max(0.012, ruido * 2.8)
      if (!falando) ruido += (rms - ruido) * 0.05
      a.nivel.current = Math.min(1, rms * 9)
      if (falando) { if (++quadrosDeFala >= 3) ultimaFala = agora } else if (!ultimaFala) quadrosDeFala = 0
      if (ultimaFala ? agora - ultimaFala > SILENCIO_MS : agora - inicio > ESPERA_MS) encerrar(!!ultimaFala)
      else if (agora - inicio > MAXIMO_MS) encerrar(true)
    }, 50)

    encerrar = (enviar) => {
      encerrar = () => { vivo = false }
      clearInterval(relogio)
      a.nivel.current = 0
      gravador.onstop = async () => {
        som.getTracks().forEach((t) => t.stop())
        void ctx.close()
        if (!vivo) return
        if (!enviar || !pedacos.length) return a.final('')
        a.transcrevendo()
        try {
          const mime = (gravador.mimeType || 'audio/webm').split(';')[0]
          const form = new FormData()
          form.append('audio', new File(pedacos, `fala.${mime.includes('mp4') ? 'mp4' : mime.includes('ogg') ? 'ogg' : 'webm'}`, { type: mime }))
          const { texto } = await api<{ texto: string }>('/api/voz/ouvir', 'POST', form)
          if (vivo) a.final(texto)
        } catch (e) { if (vivo) a.erro((e as Error).message) }
      }
      gravador.stop()
    }
    gravador.start(250)
  })()

  return { parar: () => encerrar(true), cancelar: () => { vivo = false; encerrar(false) } }
}
