import type { Project } from '../core/types';
import { collectEvents } from './events';
import { MixGraph } from './graph';

export interface RenderOptions {
  startBeat: number;
  endBeat: number;
  sampleRate: number;
  tailSeconds: number;
}

/**
 * Renderiza a mixagem real do projeto num OfflineAudioContext,
 * usando o mesmo grafo e os mesmos instrumentos da reprodução ao vivo.
 */
export async function renderProject(project: Project, opts: RenderOptions, onProgress?: (p: number) => void): Promise<AudioBuffer> {
  const spb = 60 / project.bpm;
  const span = Math.max(0.25, opts.endBeat - opts.startBeat);
  const duration = span * spb + opts.tailSeconds;
  const length = Math.ceil(duration * opts.sampleRate);
  const ctx = new OfflineAudioContext(2, length, opts.sampleRate);
  const graph = new MixGraph(ctx, ctx.destination);
  graph.sync(project, true);
  const tracks = new Map(project.tracks.map((t) => [t.id, t]));
  for (const ev of collectEvents(project, opts.startBeat, opts.endBeat)) {
    const t = tracks.get(ev.trackId);
    if (t) graph.play(ev, (ev.beat - opts.startBeat) * spb, spb, t);
  }
  // progresso real: suspende o render em pontos fixos
  if (onProgress) {
    const steps = 20;
    for (let i = 1; i < steps; i++) {
      const t = (duration * i) / steps;
      ctx.suspend(t).then(() => {
        onProgress(i / steps);
        ctx.resume();
      }).catch(() => {});
    }
  }
  const out = await ctx.startRendering();
  onProgress?.(1);
  return out;
}

/** Normaliza para o pico alvo (dBFS) sem passar do limite. */
export function normalize(buffer: AudioBuffer, targetDb = -0.3) {
  let peak = 0;
  const chs = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
  for (const d of chs) for (let i = 0; i < d.length; i++) peak = Math.max(peak, Math.abs(d[i]));
  if (peak < 1e-6) return chs;
  const gain = Math.pow(10, targetDb / 20) / peak;
  return chs.map((d) => {
    const o = new Float32Array(d.length);
    for (let i = 0; i < d.length; i++) o[i] = d[i] * gain;
    return o;
  });
}
