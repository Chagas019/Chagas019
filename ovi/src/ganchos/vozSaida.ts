import { apiAudio } from '@/lib/api'
import type { Config } from '@/lib/tipos'

type Voz = Config['voz']

/** Fila de falas: recebe frases conforme a IA escreve e toca uma após a outra. */
export class Falante {
  private fila: { texto: string; audio?: Promise<Blob> }[] = []
  private tocando = false
  private abortar = new AbortController()
  private el?: HTMLAudioElement
  private ctx?: AudioContext
  private medidor?: AnalyserNode
  private terminar?: () => void
  private quadro = 0
  voz!: Voz
  /** Frase que está sendo falada agora, para a legenda. */
  aoFrase?: (texto: string) => void

  constructor(
    private nivel: { current: number },
    private aoMudar: (falando: boolean) => void,
    private aoErro: (msg: string) => void,
  ) {}

  /** Precisa rodar dentro de um toque: iPhone e Chrome só liberam som assim. */
  desbloquear() {
    if (!this.el) {
      this.el = new Audio()
      this.el.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='
      this.el.play().catch(() => {})
      try {
        this.ctx = new AudioContext()
        this.medidor = this.ctx.createAnalyser()
        this.medidor.fftSize = 256
        this.ctx.createMediaElementSource(this.el).connect(this.medidor)
        this.medidor.connect(this.ctx.destination)
      } catch { this.medidor = undefined }
      if ('speechSynthesis' in window) speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(' '), { volume: 0 }))
    }
    void this.ctx?.resume()
  }

  get ocupado() { return this.tocando || this.fila.length > 0 }

  dizer(texto: string) {
    const partes = texto.match(/[\s\S]{1,900}(?=\s|$)|[\s\S]{1,900}/g) ?? []
    for (const p of partes) this.fila.push({ texto: p })
    this.adiantar()
    if (!this.tocando) void this.rodar()
  }

  parar() {
    this.fila = []
    this.abortar.abort()
    this.abortar = new AbortController()
    if ('speechSynthesis' in window) speechSynthesis.cancel()
    this.el?.pause()
    this.terminar?.()
  }

  volume(v: number) { if (this.el) this.el.volume = v }

  // Busca o áudio das próximas frases enquanto a atual toca.
  private adiantar() {
    if (this.voz.falar !== 'servidor') return
    for (const f of this.fila.slice(0, 2)) {
      f.audio ??= apiAudio(f.texto, this.abortar.signal)
      f.audio.catch(() => {})
    }
  }

  private async rodar() {
    this.tocando = true
    this.aoMudar(true)
    while (this.fila.length) {
      const f = this.fila.shift()!
      this.adiantar()
      this.aoFrase?.(f.texto)
      try {
        if (this.voz.falar === 'servidor') await this.tocar(await (f.audio ?? apiAudio(f.texto, this.abortar.signal)))
        else await this.sintetizar(f.texto)
      } catch (e) {
        if ((e as Error).name === 'AbortError') continue
        this.fila = []
        this.aoErro((e as Error).message)
      }
    }
    cancelAnimationFrame(this.quadro)
    this.nivel.current = 0
    this.tocando = false
    this.aoFrase?.('')
    this.aoMudar(false)
  }

  private async tocar(b: Blob) {
    this.desbloquear()
    const el = this.el!
    const url = URL.createObjectURL(b)
    el.src = url
    el.volume = this.voz.volume
    const dados = new Uint8Array(128)
    const medir = () => {
      this.medidor?.getByteFrequencyData(dados)
      this.nivel.current = Math.min(1, dados.reduce((a, x) => a + x, 0) / dados.length / 90)
      this.quadro = requestAnimationFrame(medir)
    }
    try {
      await new Promise<void>((ok, falha) => {
        this.terminar = ok
        el.onended = () => ok()
        el.onerror = () => falha(new Error('Não consegui tocar o áudio recebido.'))
        el.play().then(() => { cancelAnimationFrame(this.quadro); medir() }, (e) =>
          falha(new Error((e as Error).name === 'NotAllowedError' ? 'O navegador bloqueou o som. Toque na tela e tente de novo.' : 'Não consegui tocar o áudio recebido.')))
      })
    } finally {
      this.terminar = undefined
      cancelAnimationFrame(this.quadro)
      URL.revokeObjectURL(url)
    }
  }

  private sintetizar(texto: string) {
    if (!('speechSynthesis' in window)) throw new Error('Este navegador não fala. Ative a voz do servidor em Ajustes → Voz.')
    return new Promise<void>((ok, falha) => {
      const u = new SpeechSynthesisUtterance(texto)
      const vozes = speechSynthesis.getVoices()
      u.voice = vozes.find((v) => v.voiceURI === this.voz.vozNavegador) ?? vozes.find((v) => /^pt[-_]BR/i.test(v.lang)) ?? null
      u.lang = u.voice?.lang ?? 'pt-BR'
      u.volume = this.voz.volume
      u.rate = this.voz.velocidade
      let relogio: ReturnType<typeof setTimeout>
      const acabar = () => { clearTimeout(relogio); this.terminar = undefined; ok() }
      this.terminar = acabar
      u.onstart = () => { clearTimeout(relogio) }
      u.onboundary = () => { this.nivel.current = 0.7; setTimeout(() => { this.nivel.current = 0.1 }, 110) }
      u.onend = acabar
      u.onerror = (e) => {
        if (e.error === 'canceled' || e.error === 'interrupted') return acabar()
        clearTimeout(relogio)
        falha(new Error('A voz do navegador falhou. Tente a voz do servidor em Ajustes → Voz.'))
      }
      speechSynthesis.speak(u)
      // Alguns navegadores não têm nenhuma voz e simplesmente ficam mudos.
      relogio = setTimeout(() => { speechSynthesis.cancel(); this.terminar = undefined; falha(new Error('Este navegador não tem voz instalada. Use a voz do servidor em Ajustes → Voz.')) }, 6000)
    })
  }
}
