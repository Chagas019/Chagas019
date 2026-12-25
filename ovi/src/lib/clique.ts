let audio: AudioContext | undefined

/** Estalo curto de botão físico, feito na hora, com uma vibração leve onde o aparelho tem. */
export function clique(descendo: boolean, vibrar = descendo ? 12 : 0) {
  if (vibrar) navigator.vibrate?.(vibrar)
  try {
    audio ??= new AudioContext()
    void audio.resume()
    const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain()
    o.type = 'triangle'
    o.frequency.setValueAtTime(descendo ? 1500 : 2300, t)
    o.frequency.exponentialRampToValueAtTime(descendo ? 240 : 500, t + 0.025)
    g.gain.setValueAtTime(descendo ? 0.12 : 0.06, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04)
    o.connect(g).connect(audio.destination)
    o.start(t)
    o.stop(t + 0.05)
  } catch { /* sem áudio, o botão continua funcionando */ }
}
