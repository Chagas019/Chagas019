import { create } from 'zustand';
import { produce, type Draft } from 'immer';
import type { Clip, InstrumentId, Project, Track, TrackKind } from '../core/types';
import { cloneClip, cloneTrack, createClip, createTrack, INSTRUMENTS } from '../core/factory';
import { AudioEngine } from '../audio/engine';

export type Panel = 'piano' | 'drums' | 'instrument' | 'keyboard' | 'mixer';
export type SaveState = 'saved' | 'saving' | 'unsaved' | 'error';

interface StudioState {
  project: Project | null;
  past: Project[];
  future: Project[];
  selectedTrackId: string | null;
  selectedClipId: string | null;
  panel: Panel | null;
  pxPerBeat: number;
  snap: number; // tempos
  recording: boolean;
  saveState: SaveState;
  saveError: string | null;
}

const HISTORY_LIMIT = 120;
let lastCoalesce: { key: string; at: number } | null = null;

export const useStudio = create<StudioState>(() => ({
  project: null,
  past: [],
  future: [],
  selectedTrackId: null,
  selectedClipId: null,
  panel: null,
  pxPerBeat: 36,
  snap: 1,
  recording: false,
  saveState: 'saved',
  saveError: null,
}));

const EMPTY: Project = {
  id: '-', version: 1, name: '', bpm: 120, beatsPerBar: 4, loop: { enabled: false, start: 0, end: 16 },
  masterVolume: 0.8, metronome: false, tracks: [], createdAt: 0, updatedAt: 0,
};

/** Motor de áudio único da aplicação. */
export const engine = new AudioEngine(() => useStudio.getState().project ?? EMPTY);

const get = useStudio.getState;
const set = useStudio.setState;

export interface UpdateOpts {
  /** false = não entra no histórico (ex.: durante um arraste, após `checkpoint`). */
  history?: boolean;
  /** agrupa alterações seguidas com a mesma chave num único passo de desfazer */
  coalesce?: string;
}

/** Altera o projeto de forma imutável, com histórico de desfazer. */
export function update(recipe: (p: Draft<Project>) => void, opts: UpdateOpts = {}) {
  const cur = get().project;
  if (!cur) return;
  const next = produce(cur, (d) => {
    recipe(d);
    d.updatedAt = Date.now();
  });
  if (next === cur) return;
  let pushHistory = opts.history !== false;
  if (pushHistory && opts.coalesce) {
    const now = Date.now();
    if (lastCoalesce && lastCoalesce.key === opts.coalesce && now - lastCoalesce.at < 1200) pushHistory = false;
    lastCoalesce = { key: opts.coalesce, at: now };
  } else if (pushHistory) {
    lastCoalesce = null;
  }
  set((s) => ({
    project: next,
    past: pushHistory ? [...s.past.slice(-HISTORY_LIMIT), cur] : s.past,
    future: pushHistory ? [] : s.future,
    saveState: 'unsaved',
  }));
}

/** Salva o estado atual no histórico antes de uma série de updates sem histórico (arrastes). */
export function checkpoint() {
  const cur = get().project;
  if (!cur) return;
  lastCoalesce = null;
  set((s) => ({ past: [...s.past.slice(-HISTORY_LIMIT), cur], future: [] }));
}

export function undo() {
  const { past, project, future } = get();
  if (!past.length || !project) return;
  const prev = past[past.length - 1];
  lastCoalesce = null;
  set({ project: prev, past: past.slice(0, -1), future: [project, ...future], saveState: 'unsaved' });
}

export function redo() {
  const { past, project, future } = get();
  if (!future.length || !project) return;
  lastCoalesce = null;
  set({ project: future[0], past: [...past, project], future: future.slice(1), saveState: 'unsaved' });
}

export function openProject(p: Project) {
  engine.stop();
  const firstTrack = p.tracks[0];
  set({
    project: p,
    past: [],
    future: [],
    selectedTrackId: firstTrack?.id ?? null,
    selectedClipId: firstTrack?.clips[0]?.id ?? null,
    // no celular cada painel ocupa a tela inteira: começa pelo arranjo
    panel: !firstTrack || (typeof matchMedia !== 'undefined' && matchMedia('(max-width: 767px), (max-height: 520px)').matches) ? null : firstTrack.kind === 'drums' ? 'drums' : 'piano',
    recording: false,
    saveState: 'saved',
    saveError: null,
  });
  engine.stoppedAt = 0;
  engine.sync();
}

export function closeProject() {
  engine.stop();
  set({ project: null, past: [], future: [], selectedClipId: null, selectedTrackId: null });
}

// ---------- seleção / UI ----------
export const selectTrack = (id: string | null) => set({ selectedTrackId: id });
export function selectClip(trackId: string, clipId: string | null, openEditor = false) {
  const t = get().project?.tracks.find((x) => x.id === trackId);
  set((s) => ({
    selectedTrackId: trackId,
    selectedClipId: clipId,
    panel: openEditor && t ? (t.kind === 'drums' ? 'drums' : 'piano') : s.panel,
  }));
}
export const setPanel = (panel: Panel | null) => set({ panel });
export const setZoom = (px: number) => set({ pxPerBeat: Math.min(240, Math.max(6, px)) });
export const setSnap = (snap: number) => set({ snap });

// ---------- helpers ----------
export const findTrack = (p: Project | Draft<Project>, id: string | null) => p.tracks.find((t) => t.id === id);
export function findClip(p: Project | Draft<Project>, clipId: string | null): { track: Track; clip: Clip } | null {
  if (!clipId) return null;
  for (const t of p.tracks) {
    const c = t.clips.find((x) => x.id === clipId);
    if (c) return { track: t as Track, clip: c as Clip };
  }
  return null;
}

// ---------- trilhas ----------
export function addTrack(kind: TrackKind, instrument: InstrumentId = 'piano') {
  const p = get().project;
  if (!p) return;
  const t = createTrack(kind, p.tracks.length, instrument);
  const bars = p.beatsPerBar;
  const clip = createClip(kind, 0, kind === 'drums' ? bars : bars * 2, kind === 'drums' ? 'Padrão' : INSTRUMENTS[instrument].label);
  t.clips.push(clip);
  update((d) => { d.tracks.push(t); });
  set({ selectedTrackId: t.id, selectedClipId: clip.id, panel: kind === 'drums' ? 'drums' : 'piano' });
}

export function removeTrack(id: string) {
  update((d) => { d.tracks = d.tracks.filter((t) => t.id !== id); });
  const s = get();
  if (s.selectedTrackId === id) set({ selectedTrackId: s.project?.tracks[0]?.id ?? null, selectedClipId: null });
}

export function duplicateTrack(id: string) {
  const p = get().project;
  const t = p && findTrack(p, id);
  if (!t) return;
  const c = cloneTrack(t);
  c.name = `${t.name} (cópia)`;
  c.solo = false;
  c.arm = false;
  update((d) => { d.tracks.splice(d.tracks.findIndex((x) => x.id === id) + 1, 0, c); });
  set({ selectedTrackId: c.id });
}

export function moveTrack(id: string, dir: -1 | 1) {
  update((d) => {
    const i = d.tracks.findIndex((t) => t.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= d.tracks.length) return;
    const [t] = d.tracks.splice(i, 1);
    d.tracks.splice(j, 0, t);
  });
}

export function patchTrack(id: string, patch: Partial<Track>, coalesce?: string) {
  update((d) => {
    const t = findTrack(d, id);
    if (t) Object.assign(t, patch);
  }, { coalesce: coalesce ? `${coalesce}:${id}` : undefined });
}

export function setInstrument(id: string, instrument: InstrumentId) {
  update((d) => {
    const t = findTrack(d, id);
    if (!t) return;
    const oldDefault = INSTRUMENTS[t.instrument].label;
    if (t.name === oldDefault) t.name = INSTRUMENTS[instrument].label;
    t.instrument = instrument;
    t.synth = { ...INSTRUMENTS[instrument].defaults };
  });
}

/** Armar é exclusivo: define a trilha que recebe a gravação. */
export function armTrack(id: string) {
  update((d) => {
    const target = findTrack(d, id);
    const on = !target?.arm;
    d.tracks.forEach((t) => (t.arm = t.id === id ? on : false));
  }, { history: false });
  set({ selectedTrackId: id });
}

// ---------- clipes ----------
export function addClip(trackId: string, start: number, length?: number) {
  const p = get().project;
  const t = p && findTrack(p, trackId);
  if (!t || !p) return;
  const c = createClip(t.kind, start, length ?? (t.kind === 'drums' ? p.beatsPerBar : p.beatsPerBar * 2));
  update((d) => { findTrack(d, trackId)?.clips.push(c); });
  set({ selectedTrackId: trackId, selectedClipId: c.id });
  return c;
}

export function deleteClip(clipId: string) {
  update((d) => { d.tracks.forEach((t) => (t.clips = t.clips.filter((c) => c.id !== clipId))); });
  if (get().selectedClipId === clipId) set({ selectedClipId: null });
}

export function duplicateClip(clipId: string) {
  const p = get().project;
  const f = p && findClip(p, clipId);
  if (!f) return;
  const c = cloneClip(f.clip);
  c.start = f.clip.start + f.clip.length;
  update((d) => { findTrack(d, f.track.id)?.clips.push(c); });
  set({ selectedClipId: c.id });
}

/** Trilha que recebe o teclado: armada > selecionada (instrumento) > primeira de instrumento. */
export function keyboardTarget(p: Project | null, selectedTrackId: string | null): Track | null {
  if (!p) return null;
  return (
    p.tracks.find((t) => t.arm && t.kind === 'instrument') ??
    p.tracks.find((t) => t.id === selectedTrackId && t.kind === 'instrument') ??
    p.tracks.find((t) => t.kind === 'instrument') ??
    null
  );
}

// sincroniza o motor de áudio com o projeto (volumes, pan, mute/solo)
useStudio.subscribe((s, prev) => {
  if (s.project !== prev.project) engine.sync();
});

/** Clipe que o editor deve abrir quando o selecionado é de outro tipo: o do playhead, ou o primeiro. */
export function pickClip(p: Project, kind: TrackKind, selectedTrackId: string | null): { track: Track; clip: Clip } | null {
  const tracks = [
    ...p.tracks.filter((t) => t.id === selectedTrackId && t.kind === kind),
    ...(kind === 'instrument' ? [keyboardTarget(p, selectedTrackId)].filter((t): t is Track => !!t) : []),
    ...p.tracks.filter((t) => t.kind === kind),
  ];
  const pos = engine.position();
  for (const t of tracks) {
    const c = t.clips.find((c) => pos >= c.start && pos < c.start + c.length) ?? [...t.clips].sort((a, b) => a.start - b.start)[0];
    if (c) return { track: t, clip: c };
  }
  return null;
}
