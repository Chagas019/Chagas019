import type { Project, Track } from '../core/types';
import type { SchedEvent } from './events';
import { playSynthVoice } from './instruments';
import { playDrum, type ChokeState } from './drums';

/** Curva do fader: 0..1 -> ganho (0.8 ≈ 0 dB nominal). */
export const faderGain = (v: number) => Math.pow(Math.max(0, v), 2) * 1.5625;
export const gainToDb = (g: number) => (g <= 0.00001 ? -Infinity : 20 * Math.log10(g));

export interface Channel {
  input: GainNode; // entrada dos instrumentos
  volume: GainNode;
  pan: StereoPannerNode;
  mute: GainNode;
  analyser: AnalyserNode;
  choke: ChokeState;
}

/**
 * Grafo de mixagem: canal por trilha -> master -> limitador -> saída.
 * Usado ao vivo (AudioContext) e na exportação (OfflineAudioContext).
 */
export class MixGraph {
  readonly master: GainNode;
  readonly limiter: DynamicsCompressorNode;
  readonly analyser: AnalyserNode;
  readonly channels = new Map<string, Channel>();
  private ctx: BaseAudioContext;

  constructor(ctx: BaseAudioContext, dest: AudioNode) {
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.limiter = ctx.createDynamicsCompressor();
    // limitador de proteção do master (evita clipping na saída)
    this.limiter.threshold.value = -2;
    this.limiter.knee.value = 0;
    this.limiter.ratio.value = 20;
    this.limiter.attack.value = 0.002;
    this.limiter.release.value = 0.12;
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 1024;
    this.master.connect(this.limiter).connect(this.analyser).connect(dest);
  }

  private createChannel(): Channel {
    const c = this.ctx;
    const ch: Channel = {
      input: c.createGain(),
      volume: c.createGain(),
      pan: c.createStereoPanner(),
      mute: c.createGain(),
      analyser: c.createAnalyser(),
      choke: {},
    };
    ch.analyser.fftSize = 512;
    ch.input.connect(ch.volume).connect(ch.pan).connect(ch.mute).connect(ch.analyser).connect(this.master);
    return ch;
  }

  /** Sincroniza canais e parâmetros com o projeto. `immediate` para renderização offline. */
  sync(project: Project, immediate = false) {
    const now = this.ctx.currentTime;
    const set = (p: AudioParam, v: number) => (immediate ? p.setValueAtTime(v, 0) : p.setTargetAtTime(v, now, 0.015));
    const anySolo = project.tracks.some((t) => t.solo);
    const ids = new Set(project.tracks.map((t) => t.id));
    for (const [id, ch] of this.channels) {
      if (!ids.has(id)) {
        ch.analyser.disconnect();
        this.channels.delete(id);
      }
    }
    for (const t of project.tracks) {
      let ch = this.channels.get(t.id);
      if (!ch) {
        ch = this.createChannel();
        this.channels.set(t.id, ch);
      }
      set(ch.volume.gain, faderGain(t.volume));
      set(ch.pan.pan, t.pan);
      set(ch.mute.gain, isAudible(t, anySolo) ? 1 : 0);
    }
    set(this.master.gain, faderGain(project.masterVolume));
  }

  play(ev: SchedEvent, time: number, secondsPerBeat: number, track: Track) {
    const ch = this.channels.get(ev.trackId);
    if (!ch) return;
    if (ev.type === 'note') {
      playSynthVoice(this.ctx, ch.input, track.instrument, track.synth, ev.pitch, time, ev.velocity, ev.length * secondsPerBeat);
    } else {
      playDrum(this.ctx, ch.input, ev.voice, time, ev.velocity, track.kit, ch.choke);
    }
  }
}

export const isAudible = (t: Track, anySolo: boolean) => !t.mute && (!anySolo || t.solo);
