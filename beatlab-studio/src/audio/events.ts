import type { DrumVoice, Project } from '../core/types';
import { DRUM_VOICES } from '../core/types';

export type SchedEvent =
  | { type: 'note'; trackId: string; beat: number; length: number; pitch: number; velocity: number }
  | { type: 'drum'; trackId: string; beat: number; voice: DrumVoice; velocity: number };

export const STEP = 0.25; // 1/16 em tempos
/** Deslocamento do swing aplicado aos passos ímpares (em tempos). */
export const swingOffset = (swing: number) => swing * 0.14;

/**
 * Lista todos os eventos que começam no intervalo [from, to) em tempos absolutos.
 * Função pura: usada pelo agendador ao vivo e pela renderização offline (exportação).
 */
export function collectEvents(project: Project, from: number, to: number): SchedEvent[] {
  const out: SchedEvent[] = [];
  if (to <= from) return out;
  for (const track of project.tracks) {
    for (const clip of track.clips) {
      const cStart = clip.start;
      const cEnd = clip.start + clip.length;
      if (cEnd <= from || cStart >= to) continue;
      if (track.kind === 'instrument') {
        for (const note of clip.notes) {
          if (note.start >= clip.length || note.start < 0) continue;
          const beat = cStart + note.start;
          if (beat < from || beat >= to) continue;
          const length = Math.min(note.length, clip.length - note.start);
          out.push({ type: 'note', trackId: track.id, beat, length, pitch: note.pitch, velocity: note.velocity });
        }
      } else if (clip.pattern) {
        const pat = clip.pattern;
        const first = Math.max(0, Math.ceil((from - cStart) / STEP - 1e-9));
        const total = Math.round(clip.length / STEP);
        for (let i = first; i < total; i++) {
          const stepBeat = cStart + i * STEP;
          if (stepBeat >= to) break;
          if (stepBeat < from) continue;
          const s = i % pat.steps;
          const beat = stepBeat + (s % 2 === 1 ? swingOffset(pat.swing) : 0);
          for (const voice of DRUM_VOICES) {
            const v = pat.lanes[voice]?.[s] ?? 0;
            if (v > 0) out.push({ type: 'drum', trackId: track.id, beat, voice, velocity: v * (pat.laneVolume[voice] ?? 1) });
          }
        }
      }
    }
  }
  out.sort((a, b) => a.beat - b.beat);
  return out;
}
