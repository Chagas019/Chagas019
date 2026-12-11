import type { DrumVoice, Project } from '../core/types';
import { collectEvents } from './events';
import { MixGraph } from './graph';
import { playSynthVoice, type Voice } from './instruments';
import { playDrum } from './drums';

const LOOKAHEAD = 0.12; // s agendados à frente
const TICK_MS = 25;

interface Anchor { time: number; beat: number; bpm: number }
type Listener = () => void;

/**
 * Motor de áudio ao vivo: AudioContext, mixer, transporte e agendador com lookahead.
 * O agendador lê o projeto a cada tick, então edições entram na reprodução em ~100 ms.
 */
export class AudioEngine {
  ctx: AudioContext | null = null;
  graph: MixGraph | null = null;
  private getProject: () => Project;
  private timer: ReturnType<typeof setInterval> | null = null;
  private anchors: Anchor[] = [];
  private cursor = 0; // até onde já foi agendado (tempos)
  private live = new Map<string, Voice>();
  private listeners = new Set<Listener>();
  playing = false;
  /** posição quando parado */
  stoppedAt = 0;

  constructor(getProject: () => Project) {
    this.getProject = getProject;
  }

  subscribe = (l: Listener) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };
  private emit() {
    this.listeners.forEach((l) => l());
  }

  /** Precisa ser chamado dentro de um gesto do usuário (exigência do iOS/Safari). */
  async ensure(): Promise<AudioContext> {
    if (!this.ctx) {
      // iOS 16.4+: toca mesmo com a chave de silêncio ligada
      const nav = navigator as Navigator & { audioSession?: { type: string } };
      if (nav.audioSession) {
        try { nav.audioSession.type = 'playback'; } catch { /* ok */ }
      }
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctor({ latencyHint: 'interactive' });
      this.graph = new MixGraph(this.ctx, this.ctx.destination);
      this.graph.sync(this.getProject(), true);
      this.ctx.addEventListener('statechange', () => this.emit());
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
      });
    }
    if (this.ctx.state !== 'running') {
      try { await this.ctx.resume(); } catch { /* tratado pela UI via state */ }
    }
    return this.ctx;
  }

  get state(): AudioContextState | 'uninitialized' | 'interrupted' {
    return (this.ctx?.state as AudioContextState | 'interrupted') ?? 'uninitialized';
  }

  sync() {
    this.graph?.sync(this.getProject());
  }

  // ---------- Transporte ----------
  async play(fromBeat = this.stoppedAt) {
    const ctx = await this.ensure();
    if (this.playing) return;
    const p = this.getProject();
    this.graph!.sync(p);
    const t0 = ctx.currentTime + 0.06;
    this.anchors = [{ time: t0, beat: fromBeat, bpm: p.bpm }];
    this.cursor = fromBeat;
    this.playing = true;
    this.tick();
    this.timer = setInterval(this.tick, TICK_MS);
    this.emit();
  }

  pause() {
    if (!this.playing) return;
    this.stoppedAt = this.position();
    this.halt();
  }

  /** Para e volta ao início (ou ao início do loop, se ativo). */
  stop() {
    const p = this.getProject();
    this.halt();
    this.stoppedAt = p.loop.enabled ? p.loop.start : 0;
    this.emit();
  }

  private halt() {
    this.playing = false;
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    // silencia rapidamente o que já foi agendado
    if (this.graph && this.ctx) {
      const g = this.graph.master.gain;
      const now = this.ctx.currentTime;
      const v = g.value;
      g.cancelScheduledValues(now);
      g.setValueAtTime(v, now);
      g.linearRampToValueAtTime(0, now + 0.03);
      const old = this.graph;
      // novo grafo para descartar notas agendadas no futuro
      const ng = new MixGraph(this.ctx, this.ctx.destination);
      ng.sync(this.getProject(), true);
      this.graph = ng;
      setTimeout(() => old.limiter.disconnect(), 80);
    }
    this.live.clear();
    this.emit();
  }

  seek(beat: number) {
    const b = Math.max(0, beat);
    if (this.playing) {
      this.halt();
      this.stoppedAt = b;
      this.play(b);
    } else {
      this.stoppedAt = b;
      this.emit();
    }
  }

  /** Posição atual em tempos. */
  position(): number {
    if (!this.playing || !this.ctx) return this.stoppedAt;
    const now = this.ctx.currentTime;
    let a = this.anchors[0];
    for (const x of this.anchors) if (x.time <= now) a = x;
    return a.beat + (Math.max(0, now - a.time) * a.bpm) / 60;
  }

  private pushAnchor(a: Anchor) {
    this.anchors.push(a);
    const now = this.ctx!.currentTime;
    while (this.anchors.length > 2 && this.anchors[1].time <= now) this.anchors.shift();
  }

  private tick = () => {
    const ctx = this.ctx;
    const graph = this.graph;
    if (!ctx || !graph || !this.playing) return;
    const p = this.getProject();
    let a = this.anchors[this.anchors.length - 1];
    // mudança de BPM: nova âncora no ponto já agendado
    if (p.bpm !== a.bpm) {
      const time = a.time + (this.cursor - a.beat) * (60 / a.bpm);
      a = { time, beat: this.cursor, bpm: p.bpm };
      this.pushAnchor(a);
    }
    const spb = 60 / p.bpm;
    const horizon = ctx.currentTime + LOOKAHEAD;
    const loop = p.loop;
    for (let guard = 0; guard < 8; guard++) {
      const toBeat = a.beat + (horizon - a.time) / spb;
      if (toBeat <= this.cursor) break;
      const loopOn = loop.enabled && loop.end > loop.start && this.cursor < loop.end;
      if (loopOn && toBeat >= loop.end) {
        this.schedule(p, this.cursor, loop.end, a, spb);
        const wrapTime = a.time + (loop.end - a.beat) * spb;
        a = { time: wrapTime, beat: loop.start, bpm: p.bpm };
        this.pushAnchor(a);
        this.cursor = loop.start;
        continue;
      }
      this.schedule(p, this.cursor, toBeat, a, spb);
      this.cursor = toBeat;
      break;
    }
  };

  private schedule(p: Project, from: number, to: number, a: Anchor, spb: number) {
    const ctx = this.ctx!;
    const graph = this.graph!;
    const tracks = new Map(p.tracks.map((t) => [t.id, t]));
    for (const ev of collectEvents(p, from, to)) {
      const track = tracks.get(ev.trackId);
      if (!track) continue;
      const time = Math.max(ctx.currentTime, a.time + (ev.beat - a.beat) * spb);
      graph.play(ev, time, spb, track);
    }
    if (p.metronome) {
      for (let b = Math.ceil(from - 1e-9); b < to; b++) {
        const time = a.time + (b - a.beat) * spb;
        if (time >= ctx.currentTime - 0.001) this.click(time, b % p.beatsPerBar === 0);
      }
    }
  }

  private click(time: number, accent: boolean) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.frequency.value = accent ? 1760 : 1175;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.exponentialRampToValueAtTime(accent ? 0.35 : 0.22, time + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);
    o.connect(g).connect(ctx.destination);
    o.start(time);
    o.stop(time + 0.06);
  }

  // ---------- Execução ao vivo (teclado, pré-escuta) ----------
  async noteOn(trackId: string, pitch: number, velocity = 0.8) {
    const ctx = await this.ensure();
    const p = this.getProject();
    const t = p.tracks.find((x) => x.id === trackId);
    const ch = this.graph!.channels.get(trackId);
    if (!t || !ch) return;
    const key = `${trackId}:${pitch}`;
    this.live.get(key)?.release(ctx.currentTime);
    if (t.kind === 'drums') return;
    this.live.set(key, playSynthVoice(ctx, ch.input, t.instrument, t.synth, pitch, ctx.currentTime, velocity));
  }

  noteOff(trackId: string, pitch: number) {
    const key = `${trackId}:${pitch}`;
    const v = this.live.get(key);
    if (v && this.ctx) {
      v.release(this.ctx.currentTime);
      this.live.delete(key);
    }
  }

  async preview(trackId: string, pitch: number, velocity = 0.8, seconds = 0.35) {
    const ctx = await this.ensure();
    const t = this.getProject().tracks.find((x) => x.id === trackId);
    const ch = this.graph!.channels.get(trackId);
    if (!t || !ch || t.kind === 'drums') return;
    playSynthVoice(ctx, ch.input, t.instrument, t.synth, pitch, ctx.currentTime, velocity, seconds);
  }

  async previewDrum(trackId: string, voice: DrumVoice, velocity = 0.9) {
    const ctx = await this.ensure();
    const t = this.getProject().tracks.find((x) => x.id === trackId);
    const ch = this.graph!.channels.get(trackId);
    if (!t || !ch) return;
    playDrum(ctx, ch.input, voice, ctx.currentTime, velocity, t.kit, ch.choke);
  }

  // ---------- Medidores ----------
  private buf = new Float32Array(1024);
  level(trackId?: string): number {
    const g = this.graph;
    if (!g) return 0;
    const an = trackId ? g.channels.get(trackId)?.analyser : g.analyser;
    if (!an) return 0;
    const n = an.fftSize;
    if (this.buf.length < n) this.buf = new Float32Array(n);
    const view = this.buf.subarray(0, n);
    an.getFloatTimeDomainData(view);
    let peak = 0;
    for (let i = 0; i < n; i++) {
      const v = Math.abs(view[i]);
      if (v > peak) peak = v;
    }
    return peak;
  }
}
