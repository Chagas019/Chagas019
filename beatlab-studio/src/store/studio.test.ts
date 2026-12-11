import { describe, expect, it, vi } from 'vitest';
vi.mock('../audio/engine', () => ({
  AudioEngine: class { stop() {} sync() {} stoppedAt = 0; playing = false; position() { return 0; } },
}));
import { createFromTemplate } from '../core/factory';
import { addTrack, checkpoint, openProject, redo, undo, update, useStudio, duplicateTrack, moveTrack } from './studio';

describe('store', () => {
  it('desfaz e refaz alterações', () => {
    openProject(createFromTemplate('trap', 'T'));
    const bpm0 = useStudio.getState().project!.bpm;
    update((d) => { d.bpm = 99; });
    expect(useStudio.getState().project!.bpm).toBe(99);
    undo();
    expect(useStudio.getState().project!.bpm).toBe(bpm0);
    redo();
    expect(useStudio.getState().project!.bpm).toBe(99);
  });
  it('agrupa alterações contínuas (knobs) num único passo', () => {
    openProject(createFromTemplate('empty', 'E'));
    for (let i = 0; i < 10; i++) update((d) => { d.masterVolume = i / 10; }, { coalesce: 'm' });
    expect(useStudio.getState().past.length).toBe(1);
  });
  it('arrastes: checkpoint + updates sem histórico = 1 passo', () => {
    openProject(createFromTemplate('empty', 'E'));
    checkpoint();
    for (let i = 0; i < 5; i++) update((d) => { d.tracks[0].clips[0].start = i; }, { history: false });
    expect(useStudio.getState().past.length).toBe(1);
    undo();
    expect(useStudio.getState().project!.tracks[0].clips[0].start).toBe(0);
  });
  it('adiciona, duplica e reordena trilhas', () => {
    openProject(createFromTemplate('empty', 'E'));
    addTrack('instrument', 'bass');
    const s = useStudio.getState();
    expect(s.project!.tracks.length).toBe(3);
    const bass = s.project!.tracks[2];
    duplicateTrack(bass.id);
    expect(useStudio.getState().project!.tracks.length).toBe(4);
    moveTrack(bass.id, -1);
    expect(useStudio.getState().project!.tracks[1].id).toBe(bass.id);
  });
});
