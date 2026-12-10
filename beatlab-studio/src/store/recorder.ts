import { createClip } from '../core/factory';
import { uid } from '../core/factory';
import { engine, findTrack, keyboardTarget, update, useStudio } from './studio';

/**
 * Gravação MIDI: com REC ligado e o transporte tocando, as notas do teclado
 * (virtual, do computador ou MIDI externo) são gravadas na trilha armada.
 */
const pending = new Map<number, { start: number; velocity: number; trackId: string }>();
let take = '';

export function startTake() {
  take = uid();
}

export function recNoteOn(pitch: number, velocity: number) {
  const s = useStudio.getState();
  if (!s.recording || !engine.playing) return;
  const t = keyboardTarget(s.project, s.selectedTrackId);
  if (!t) return;
  pending.set(pitch, { start: engine.position(), velocity, trackId: t.id });
}

export function recNoteOff(pitch: number) {
  const pend = pending.get(pitch);
  pending.delete(pitch);
  const s = useStudio.getState();
  const p = s.project;
  if (!pend || !p) return;
  let end = engine.position();
  // passou pelo fim do loop: fecha a nota no fim do loop
  if (end < pend.start) end = p.loop.end;
  const length = Math.max(0.0625, end - pend.start);
  const start = pend.start;
  update((d) => {
    const t = findTrack(d, pend.trackId);
    if (!t) return;
    let clip = t.clips.find((c) => start >= c.start && start < c.start + c.length);
    if (!clip) {
      const bar = d.beatsPerBar;
      const c = createClip('instrument', Math.floor(start / bar) * bar, bar, 'Gravação');
      t.clips.push(c);
      clip = t.clips[t.clips.length - 1];
    }
    const rel = start - clip.start;
    const needed = Math.ceil((rel + length) / d.beatsPerBar) * d.beatsPerBar;
    if (needed > clip.length) clip.length = needed;
    clip.notes.push({ id: uid(), pitch, start: rel, length, velocity: pend.velocity });
  }, { coalesce: `rec:${take}` });
}

export function flushRecording() {
  for (const pitch of [...pending.keys()]) recNoteOff(pitch);
}
