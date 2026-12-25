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
/** Deixa tocando só os da lista. */
export function definirSons(lista: readonly Som[]) {
  for (const s of ['chuva', 'mar', 'fogueira', 'vento'] as const) if (tocando.has(s) !== lista.includes(s)) alternarSom(s)
}
/** Dentro de um toque: depois disso, sons podem começar sozinhos (iPhone exige). */
export function liberarSons() { void preparar().resume() }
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

/** Escala pentatônica: qualquer combinação soa bem. */
export const NOTAS = [
  ['Dó', 261.63], ['Ré', 293.66], ['Mi', 329.63], ['Sol', 392], ['Lá', 440],
  ['Dó agudo', 523.25], ['Ré agudo', 587.33], ['Mi agudo', 659.25], ['Sol agudo', 783.99], ['Lá agudo', 880],
] as const
const vozes = new Map<number, { osc: OscillatorNode[]; g: GainNode }>()

export function tocarNota(id: number, nota: number, forca: number) {
  const c = preparar()
  void c.resume()
  acertar()
  const hz = NOTAS[nota][1]
  let v = vozes.get(id)
  if (!v) {
    const g = c.createGain()
    g.gain.value = 0
    g.connect(geral)
    const osc = [1, 2].map((m) => {
      const o = c.createOscillator(), og = c.createGain()
      o.type = m === 1 ? 'triangle' : 'sine'
      o.frequency.value = hz * m
      og.gain.value = m === 1 ? 1 : 0.25
      o.connect(og).connect(g)
      o.start()
      return o
    })
    v = { osc, g }
    vozes.set(id, v)
  }
  v.osc.forEach((o, i) => o.frequency.setTargetAtTime(hz * (i + 1), c.currentTime, 0.02))
  v.g.gain.setTargetAtTime(forca * 0.28, c.currentTime, 0.02)
}
export function calarNota(id?: number) {
  for (const k of id === undefined ? [...vozes.keys()] : [id]) {
    const v = vozes.get(k)
    if (!v || !ctx) continue
    vozes.delete(k)
    v.g.gain.setTargetAtTime(0, ctx.currentTime, 0.12)
    v.osc.forEach((o) => o.stop(ctx!.currentTime + 0.9))
  }
}

let ronco: (() => void) | undefined
/** Ronronado enquanto recebe carinho. */
export function ronronar(ligado: boolean) {
  if (!ligado) { ronco?.(); ronco = undefined; return }
  if (ronco) return
  const c = preparar()
  void c.resume()
  acertar()
  const saida = c.createGain()
  saida.gain.value = 0
  saida.gain.setTargetAtTime(1, c.currentTime, 0.2)
  saida.connect(geral)
  const a = camada(c, saida, 'lowpass', 210, 0.55)
  const fontes = [a.f, onda(c, a.g.gain, 24, 0.5), onda(c, a.filtro.frequency, 0.55, 70)]
  ronco = () => { saida.gain.setTargetAtTime(0, c.currentTime, 0.15); setTimeout(() => { fontes.forEach((f) => f.stop()); saida.disconnect() }, 1000) }
}

export type Efeito = 'esquilo' | 'monstro' | 'robo' | 'eco'
export const lerGravacao = async (b: Blob) => preparar().decodeAudioData(await b.arrayBuffer())

/** Repete uma gravação com efeito. Devolve como parar. */
export function tocarVoz(gravacao: AudioBuffer, efeito: Efeito, aoFim: () => void): () => void {
  const c = preparar()
  void c.resume()
  acertar()
  const f = c.createBufferSource(), saida = c.createGain()
  f.buffer = gravacao
  f.playbackRate.value = { esquilo: 1.6, monstro: 0.68, robo: 1, eco: 1 }[efeito]
  saida.gain.value = 1.5
  saida.connect(geral)
  let resto = 0
  let osc: OscillatorNode | undefined
  if (efeito === 'robo') {
    // Modulação em anel: a voz multiplicada por um tom grave.
    const anel = c.createGain()
    anel.gain.value = 0
    osc = c.createOscillator()
    osc.type = 'square'
    osc.frequency.value = 62
    osc.connect(anel.gain)
    osc.start()
    f.connect(anel).connect(saida)
  } else {
    f.connect(saida)
    if (efeito === 'eco') {
      const atraso = c.createDelay(1), volta = c.createGain()
      atraso.delayTime.value = 0.28
      volta.gain.value = 0.5
      f.connect(atraso).connect(volta).connect(atraso)
      volta.connect(saida)
      resto = 1600
    }
  }
  let relogio: ReturnType<typeof setTimeout> | undefined
  const limpar = () => { clearTimeout(relogio); osc?.stop(); osc = undefined; saida.disconnect() }
  f.onended = () => { relogio = setTimeout(() => { limpar(); aoFim() }, resto) }
  f.start()
  return () => { f.onended = null; try { f.stop() } catch { /* já parou */ } limpar() }
}
