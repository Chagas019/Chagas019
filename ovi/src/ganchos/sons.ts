'use client'

// Sons ambiente gerados na hora com ruído e filtros: não baixam nada e nunca repetem.
export type Som = 'chuva' | 'mar' | 'fogueira' | 'vento'

let ctx: AudioContext | undefined
let geral: GainNode
let medidor: AnalyserNode
let ruido: AudioBuffer
let volume = 1
let atenuacao = 1
const tocando = new Map<Som, () => void>()

function preparar() {
  if (ctx) return ctx
  ctx = new AudioContext()
  geral = ctx.createGain()
  medidor = ctx.createAnalyser()
  geral.connect(medidor).connect(ctx.destination)
  ruido = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate)
  const d = ruido.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return ctx
}
const acertar = () => ctx && geral.gain.setTargetAtTime(volume * atenuacao, ctx.currentTime, 0.15)

function camada(c: AudioContext, saida: AudioNode, tipo: BiquadFilterType, hz: number, ganho: number, q = 0.7) {
  const f = c.createBufferSource(), filtro = c.createBiquadFilter(), g = c.createGain()
  f.buffer = ruido
  f.loop = true
  filtro.type = tipo
  filtro.frequency.value = hz
  filtro.Q.value = q
  g.gain.value = ganho
  f.connect(filtro).connect(g).connect(saida)
  f.start(0, Math.random() * 5)
  return { f, filtro, g }
}
/** Faz um parâmetro subir e descer devagar. */
function onda(c: AudioContext, alvo: AudioParam, hz: number, tamanho: number) {
  const o = c.createOscillator(), g = c.createGain()
  o.frequency.value = hz
  g.gain.value = tamanho
  o.connect(g).connect(alvo)
  o.start()
  return o
}

export function alternarSom(som: Som): Som[] {
  const parar = tocando.get(som)
  if (parar) { parar(); tocando.delete(som); return [...tocando.keys()] }
  const c = preparar()
  void c.resume()
  acertar()
  const saida = c.createGain()
  saida.gain.setValueAtTime(0, c.currentTime)
  saida.gain.linearRampToValueAtTime(1, c.currentTime + 1.2)
  saida.connect(geral)
  const fontes: AudioScheduledSourceNode[] = []
  let estalos: ReturnType<typeof setInterval> | undefined

  if (som === 'chuva') {
    fontes.push(camada(c, saida, 'highpass', 2600, 0.13).f, camada(c, saida, 'bandpass', 700, 0.12).f)
  } else if (som === 'mar') {
    const a = camada(c, saida, 'lowpass', 520, 0.32), b = camada(c, saida, 'bandpass', 1800, 0.06)
    fontes.push(a.f, b.f, onda(c, a.g.gain, 0.1, 0.22), onda(c, b.g.gain, 0.1, 0.05), onda(c, a.filtro.frequency, 0.1, 260))
  } else if (som === 'vento') {
    const a = camada(c, saida, 'bandpass', 480, 0.5, 3.5), b = camada(c, saida, 'lowpass', 240, 0.25)
    fontes.push(a.f, b.f, onda(c, a.filtro.frequency, 0.07, 190), onda(c, a.filtro.frequency, 0.19, 80), onda(c, a.g.gain, 0.11, 0.25))
  } else {
    fontes.push(camada(c, saida, 'lowpass', 260, 0.4).f)
    estalos = setInterval(() => {
      if (Math.random() > 0.55) return
      const e = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime
      e.buffer = ruido
      f.type = 'bandpass'
      f.frequency.value = 1200 + Math.random() * 3500
      f.Q.value = 2
      g.gain.setValueAtTime(0.15 + Math.random() * 0.55, t)
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.02 + Math.random() * 0.06)
      e.connect(f).connect(g).connect(saida)
      e.start(t, Math.random() * 5, 0.1)
    }, 90)
  }
  tocando.set(som, () => {
    clearInterval(estalos)
    saida.gain.cancelScheduledValues(c.currentTime)
    saida.gain.setTargetAtTime(0, c.currentTime, 0.25)
    setTimeout(() => { fontes.forEach((f) => f.stop()); saida.disconnect() }, 1500)
  })
  return [...tocando.keys()]
}
export const sonsTocando = () => [...tocando.keys()]
export function volumeDosSons(v: number) { volume = v; acertar() }
/** Abaixa enquanto o OVI fala e silencia enquanto ele escuta, para não atrapalhar o microfone. */
export function atenuarSons(v: number) { atenuacao = v; acertar() }
/** Nível real que está saindo (0 a 1). */
export function nivelDosSons() {
  if (!ctx) return 0
  const d = new Uint8Array(256)
  medidor.getByteTimeDomainData(d)
  return Math.max(...d.map((x) => Math.abs(x - 128))) / 128
}
