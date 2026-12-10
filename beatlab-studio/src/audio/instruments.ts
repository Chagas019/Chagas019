import type { InstrumentId, SynthParams } from '../core/types';
import { midiToFreq } from '../core/music';
import { noiseSource } from './noise';

export interface Voice {
  /** Inicia o release no tempo `at` (tempo do AudioContext). */
  release(at: number): void;
}

const cutoffHz = (c: number) => 60 * Math.pow(2, c * 8.4); // ~60 Hz .. ~20 kHz
const LEVEL: Record<InstrumentId, number> = {
  piano: 0.42, epiano: 0.4, synth: 0.2, bass: 0.5, pad: 0.15, lead: 0.2, strings: 0.14, pluck: 0.32,
};

interface Built {
  oscs: (OscillatorNode | AudioBufferSourceNode)[];
  out: AudioNode; // saída antes do filtro
  extraStops?: number; // tempo extra de cauda
}

function osc(ctx: BaseAudioContext, type: OscillatorType, freq: number, detuneCents: number, dest: AudioNode, gain = 1) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.value = freq;
  o.detune.value = detuneCents;
  if (gain === 1) o.connect(dest);
  else {
    const g = ctx.createGain();
    g.gain.value = gain;
    o.connect(g).connect(dest);
  }
  return o;
}

function vibrato(ctx: BaseAudioContext, targets: OscillatorNode[], time: number, rate: number, cents: number, delay: number) {
  const lfo = ctx.createOscillator();
  lfo.frequency.value = rate;
  const depth = ctx.createGain();
  depth.gain.setValueAtTime(0, time);
  depth.gain.linearRampToValueAtTime(cents, time + delay + 0.2);
  lfo.connect(depth);
  targets.forEach((t) => depth.connect(t.detune));
  return lfo;
}

/** Constrói as fontes sonoras de cada instrumento original do BEATLAB. */
function build(ctx: BaseAudioContext, id: InstrumentId, f: number, p: SynthParams, time: number, sum: GainNode): Built {
  const dt = p.detune;
  switch (id) {
    case 'piano': {
      const a = osc(ctx, 'triangle', f, 0, sum, 1);
      const b = osc(ctx, 'sine', f * 2, dt * 6, sum, 0.25 + p.tone * 0.35);
      const c = osc(ctx, 'square', f, -dt * 8, sum, 0.04 + p.tone * 0.08);
      // ataque do martelo
      const n = noiseSource(ctx);
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = Math.min(9000, f * 6);
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.25 * p.tone, time);
      ng.gain.exponentialRampToValueAtTime(0.0001, time + 0.03);
      n.connect(hp).connect(ng).connect(sum);
      return { oscs: [a, b, c, n], out: sum };
    }
    case 'epiano': {
      // FM: modulador na mesma razão gera o timbre de "tine"
      const car = osc(ctx, 'sine', f, 0, sum, 1);
      const car2 = osc(ctx, 'sine', f, dt * 10, sum, 0.5);
      const mod = ctx.createOscillator();
      mod.frequency.value = f;
      const idx = ctx.createGain();
      const peak = f * (0.8 + p.tone * 2.4);
      idx.gain.setValueAtTime(peak, time);
      idx.gain.setTargetAtTime(peak * 0.12, time, 0.25);
      mod.connect(idx);
      idx.connect(car.frequency);
      idx.connect(car2.frequency);
      const bell = ctx.createOscillator();
      bell.frequency.value = f * 14;
      const bi = ctx.createGain();
      bi.gain.setValueAtTime(f * 1.5 * p.tone, time);
      bi.gain.exponentialRampToValueAtTime(0.01, time + 0.08);
      bell.connect(bi).connect(car.frequency);
      return { oscs: [car, car2, mod, bell], out: sum };
    }
    case 'synth': {
      const a = osc(ctx, 'sawtooth', f, -dt * 18, sum);
      const b = osc(ctx, 'sawtooth', f, dt * 18, sum);
      const c = osc(ctx, 'square', f / 2, 0, sum, 0.3 * p.tone);
      return { oscs: [a, b, c], out: sum };
    }
    case 'bass': {
      const a = osc(ctx, 'sine', f, 0, sum, 1);
      const b = osc(ctx, 'square', f, dt * 6, sum, 0.15 + 0.45 * p.tone);
      const c = osc(ctx, 'sawtooth', f * 2, -dt * 6, sum, 0.1 * p.tone);
      return { oscs: [a, b, c], out: sum };
    }
    case 'pad': {
      const spread = 8 + dt * 28;
      const a = osc(ctx, 'sawtooth', f, -spread, sum);
      const b = osc(ctx, 'sawtooth', f, spread, sum);
      const c = osc(ctx, 'sawtooth', f * 2, spread * 0.5, sum, 0.35 * p.tone);
      const d = osc(ctx, 'triangle', f / 2, 0, sum, 0.6);
      return { oscs: [a, b, c, d], out: sum };
    }
    case 'lead': {
      const a = osc(ctx, 'sawtooth', f, 0, sum);
      const b = osc(ctx, 'square', f, dt * 12, sum, 0.6);
      const c = osc(ctx, 'sawtooth', f * 2, -dt * 8, sum, 0.25 * p.tone);
      const l = vibrato(ctx, [a, b, c], time, 5.6, 9, 0.25);
      return { oscs: [a, b, c, l], out: sum };
    }
    case 'strings': {
      const spread = 6 + dt * 20;
      const a = osc(ctx, 'sawtooth', f, -spread, sum);
      const b = osc(ctx, 'sawtooth', f, spread, sum);
      const c = osc(ctx, 'sawtooth', f, spread * 0.3, sum, 0.8);
      const d = osc(ctx, 'sawtooth', f * 2, -spread * 0.6, sum, 0.25 * p.tone);
      const l = vibrato(ctx, [a, b, c, d], time, 5, 7, 0.35);
      return { oscs: [a, b, c, d, l], out: sum };
    }
    case 'pluck':
    default: {
      const a = osc(ctx, 'sawtooth', f, 0, sum, 0.7);
      const b = osc(ctx, 'triangle', f, dt * 10, sum, 1);
      const c = osc(ctx, 'square', f * 2, 0, sum, 0.2 * p.tone);
      return { oscs: [a, b, c], out: sum };
    }
  }
}

/**
 * Toca uma voz. Com `duration` definido, o release já fica agendado (sequenciador);
 * sem ele, a nota fica sustentada até `release()` (teclado ao vivo).
 */
export function playSynthVoice(
  ctx: BaseAudioContext,
  dest: AudioNode,
  instrument: InstrumentId,
  params: SynthParams,
  pitch: number,
  time: number,
  velocity: number,
  duration?: number,
): Voice {
  const f = midiToFreq(pitch);
  const p = params;
  const sum = ctx.createGain();
  sum.gain.value = 1;
  const built = build(ctx, instrument, f, p, time, sum);

  // filtro com envelope
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.Q.value = 0.5 + p.resonance * 14;
  const base = Math.min(19000, cutoffHz(p.cutoff) * (instrument === 'bass' ? 1 : 1 + (pitch - 60) / 96));
  const envAmount = instrument === 'pluck' ? 6 : instrument === 'pad' || instrument === 'strings' ? 1.6 : 3;
  const top = Math.min(19000, base * (1 + envAmount * (0.4 + velocity * 0.6)));
  filter.frequency.setValueAtTime(top, time);
  filter.frequency.setTargetAtTime(base, time + p.attack, Math.max(0.02, p.decay / 3));

  // amplitude: env (ADS) * rel (R) * nível
  const keyScale = instrument === 'piano' || instrument === 'epiano' ? Math.pow(2, -(pitch - 60) / 30) : 1;
  const decay = Math.max(0.01, p.decay * keyScale);
  const peak = LEVEL[instrument] * (0.25 + 0.75 * velocity);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0, time);
  env.gain.linearRampToValueAtTime(peak, time + Math.max(0.001, p.attack));
  env.gain.setTargetAtTime(peak * p.sustain, time + Math.max(0.001, p.attack), decay / 3);
  const rel = ctx.createGain();
  rel.gain.value = 1;

  sum.connect(filter).connect(env).connect(rel).connect(dest);
  built.oscs.forEach((o) => o.start(time));

  let released = false;
  const doRelease = (at: number) => {
    if (released) return;
    released = true;
    const t = Math.max(at, time + 0.005);
    const r = Math.max(0.01, p.release);
    rel.gain.setValueAtTime(1, t);
    rel.gain.setTargetAtTime(0, t, r / 4);
    const end = t + r * 1.6 + 0.05;
    built.oscs.forEach((o) => {
      try { o.stop(end); } catch { /* já parado */ }
    });
    const first = built.oscs[0];
    first.onended = () => {
      try { rel.disconnect(); } catch { /* ok */ }
    };
  };
  if (duration !== undefined) doRelease(time + Math.max(0.01, duration));
  return { release: doRelease };
}
