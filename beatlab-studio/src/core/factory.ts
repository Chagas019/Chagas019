import type { Clip, DrumPattern, DrumVoice, InstrumentId, Note, Project, SynthParams, Track, TrackKind } from './types';
import { DRUM_VOICES } from './types';

export const uid = () =>
  (globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`).slice(0, 18);

export const TRACK_COLORS = ['#A6FF00', '#FF873D', '#38BDF8', '#F472B6', '#FACC15', '#A78BFA', '#34D399', '#FB7185'];

export const INSTRUMENTS: Record<InstrumentId, { label: string; defaults: SynthParams }> = {
  piano: { label: 'Piano', defaults: { attack: 0.002, decay: 1.4, sustain: 0.15, release: 0.35, cutoff: 0.7, resonance: 0.1, detune: 0.1, tone: 0.5 } },
  epiano: { label: 'Electric Piano', defaults: { attack: 0.003, decay: 1.6, sustain: 0.3, release: 0.4, cutoff: 0.6, resonance: 0.05, detune: 0.15, tone: 0.45 } },
  synth: { label: 'Synthesizer', defaults: { attack: 0.01, decay: 0.3, sustain: 0.6, release: 0.25, cutoff: 0.55, resonance: 0.35, detune: 0.35, tone: 0.5 } },
  bass: { label: 'Bass', defaults: { attack: 0.004, decay: 0.25, sustain: 0.7, release: 0.12, cutoff: 0.35, resonance: 0.25, detune: 0.05, tone: 0.5 } },
  pad: { label: 'Pad', defaults: { attack: 0.6, decay: 1.0, sustain: 0.8, release: 1.4, cutoff: 0.45, resonance: 0.15, detune: 0.55, tone: 0.5 } },
  lead: { label: 'Lead', defaults: { attack: 0.005, decay: 0.2, sustain: 0.75, release: 0.18, cutoff: 0.7, resonance: 0.3, detune: 0.25, tone: 0.5 } },
  strings: { label: 'Strings', defaults: { attack: 0.25, decay: 0.6, sustain: 0.85, release: 0.7, cutoff: 0.5, resonance: 0.1, detune: 0.45, tone: 0.4 } },
  pluck: { label: 'Pluck', defaults: { attack: 0.001, decay: 0.35, sustain: 0.0, release: 0.2, cutoff: 0.6, resonance: 0.3, detune: 0.1, tone: 0.6 } },
};
export const INSTRUMENT_IDS = Object.keys(INSTRUMENTS) as InstrumentId[];

const emptyLanes = (steps: number) =>
  Object.fromEntries(DRUM_VOICES.map((v) => [v, new Array(steps).fill(0)])) as Record<DrumVoice, number[]>;

export function createPattern(steps = 16): DrumPattern {
  return {
    steps,
    swing: 0,
    lanes: emptyLanes(steps),
    laneVolume: Object.fromEntries(DRUM_VOICES.map((v) => [v, v === 'fx' ? 0.6 : 0.85])) as Record<DrumVoice, number>,
  };
}

/** Converte notação "x...x..." em velocidades. x = 1, o = 0.55 */
export function stepsFrom(str: string, steps = str.length): number[] {
  const out = new Array(steps).fill(0);
  for (let i = 0; i < steps; i++) {
    const c = str[i % str.length];
    out[i] = c === 'x' ? 1 : c === 'o' ? 0.55 : 0;
  }
  return out;
}

export function createClip(kind: TrackKind, start: number, length: number, name = kind === 'drums' ? 'Padrão' : 'MIDI'): Clip {
  return { id: uid(), name, start, length, notes: [], pattern: kind === 'drums' ? createPattern(16) : undefined };
}

export function createTrack(kind: TrackKind, index: number, instrument: InstrumentId = 'piano'): Track {
  return {
    id: uid(),
    name: kind === 'drums' ? 'Drum Kit' : INSTRUMENTS[instrument].label,
    color: TRACK_COLORS[index % TRACK_COLORS.length],
    kind,
    instrument,
    synth: { ...INSTRUMENTS[instrument].defaults },
    kit: { tune: 0, decay: 1 },
    volume: 0.8,
    pan: 0,
    mute: false,
    solo: false,
    arm: false,
    clips: [],
  };
}

export function createProject(name = 'Novo projeto'): Project {
  const now = Date.now();
  return {
    id: uid(),
    version: 1,
    name,
    bpm: 120,
    beatsPerBar: 4,
    loop: { enabled: false, start: 0, end: 16 },
    masterVolume: 0.85,
    metronome: false,
    tracks: [],
    createdAt: now,
    updatedAt: now,
  };
}

const n = (pitch: number, start: number, length: number, velocity = 0.8): Note => ({ id: uid(), pitch, start, length, velocity });
const chord = (pitches: number[], start: number, length: number, v = 0.7) => pitches.map((p) => n(p, start, length, v));

export const TEMPLATES = [
  { id: 'empty', label: 'Projeto vazio', desc: 'Comece do zero com bateria e piano.', bpm: 120 },
  { id: 'trap', label: 'Trap', desc: '140 BPM · 808, hi-hats rápidos, pad sombrio.', bpm: 140 },
  { id: 'house', label: 'House', desc: '124 BPM · four-on-the-floor, baixo e acordes.', bpm: 124 },
  { id: 'lofi', label: 'Lo-fi', desc: '82 BPM · groove com swing e electric piano.', bpm: 82 },
] as const;
export type TemplateId = (typeof TEMPLATES)[number]['id'];

export function createFromTemplate(template: TemplateId, name: string): Project {
  const p = createProject(name);
  const t = TEMPLATES.find((x) => x.id === template)!;
  p.bpm = t.bpm;
  const drums = createTrack('drums', 0);
  p.tracks.push(drums);

  if (template === 'empty') {
    const piano = createTrack('instrument', 2, 'piano');
    p.tracks.push(piano);
    drums.clips.push(createClip('drums', 0, 4));
    return p;
  }

  const dc = createClip('drums', 0, 16, 'Groove');
  const pat = dc.pattern!;
  p.loop = { enabled: true, start: 0, end: 16 };

  if (template === 'trap') {
    pat.steps = 32;
    pat.lanes = {
      kick: stepsFrom('x.........x.....x.....x.........'),
      snare: stepsFrom('........x...............x.......'),
      clap: stepsFrom('........x...............x.......'),
      hat: stepsFrom('x.x.x.x.xxx.x.x.x.x.x.x.x.xoxoxo'),
      openhat: stepsFrom('..............x...............x.'),
      perc: stepsFrom('......o...........o.......o.....'),
      tom: stepsFrom('................................'),
      fx: stepsFrom('................................'),
    };
    const bass = createTrack('instrument', 1, 'bass');
    bass.name = '808 Bass';
    bass.synth = { ...bass.synth, cutoff: 0.25, sustain: 0.9, release: 0.3 };
    const bc = createClip('instrument', 0, 16, '808');
    bc.notes = [n(36, 0, 1.5, 1), n(36, 2.5, 1, 0.9), n(36, 4, 1.5, 1), n(39, 5.5, 2, 0.9), n(34, 8, 1.5, 1), n(34, 10.5, 1, 0.9), n(31, 12, 3, 1)];
    bass.clips.push(bc);
    const pad = createTrack('instrument', 5, 'pad');
    pad.volume = 0.55;
    const pc = createClip('instrument', 0, 16, 'Acordes');
    pc.notes = [...chord([60, 63, 67], 0, 8), ...chord([58, 62, 65], 8, 4), ...chord([55, 58, 62], 12, 4)];
    pad.clips.push(pc);
    p.tracks.push(bass, pad);
  } else if (template === 'house') {
    pat.lanes = {
      kick: stepsFrom('x...x...x...x...'),
      snare: stepsFrom('................'),
      clap: stepsFrom('....x.......x...'),
      hat: stepsFrom('xo.oxo.oxo.oxo.o'),
      openhat: stepsFrom('..x...x...x...x.'),
      perc: stepsFrom('...o.....o...o..'),
      tom: stepsFrom('................'),
      fx: stepsFrom('................'),
    };
    const bass = createTrack('instrument', 1, 'bass');
    const bc = createClip('instrument', 0, 16, 'Baixo');
    const roots = [45, 45, 41, 43];
    roots.forEach((r, bar) => {
      for (let k = 0; k < 4; k++) bc.notes.push(n(r, bar * 4 + k + 0.5, 0.4, 0.9));
    });
    bass.clips.push(bc);
    const keys = createTrack('instrument', 2, 'synth');
    keys.name = 'Stabs';
    keys.volume = 0.6;
    const kc = createClip('instrument', 0, 16, 'Acordes');
    const chords = [[57, 60, 64], [57, 60, 64], [53, 57, 60], [55, 59, 62]];
    chords.forEach((c, bar) => { kc.notes.push(...chord(c, bar * 4 + 0.5, 0.25), ...chord(c, bar * 4 + 2.5, 0.25)); });
    keys.clips.push(kc);
    p.tracks.push(bass, keys);
  } else {
    pat.swing = 0.35;
    pat.lanes = {
      kick: stepsFrom('x......x..x.....'),
      snare: stepsFrom('....x.......x...'),
      clap: stepsFrom('................'),
      hat: stepsFrom('x.o.x.o.x.o.x.oo'),
      openhat: stepsFrom('................'),
      perc: stepsFrom('.......o.......o'),
      tom: stepsFrom('................'),
      fx: stepsFrom('................'),
    };
    drums.kit = { tune: -0.2, decay: 0.9 };
    const ep = createTrack('instrument', 2, 'epiano');
    const ec = createClip('instrument', 0, 16, 'Acordes');
    const chords = [[62, 65, 69, 72], [60, 64, 67, 71], [57, 60, 64, 67], [59, 62, 65, 69]];
    chords.forEach((c, bar) => ec.notes.push(...chord(c, bar * 4, 3.5, 0.6)));
    ep.clips.push(ec);
    const bass = createTrack('instrument', 1, 'bass');
    bass.synth = { ...bass.synth, cutoff: 0.25 };
    const bc = createClip('instrument', 0, 16, 'Baixo');
    [38, 36, 33, 35].forEach((r, bar) => bc.notes.push(n(r, bar * 4, 1.5, 0.9), n(r, bar * 4 + 2.5, 1, 0.75)));
    bass.clips.push(bc);
    p.tracks.push(ep, bass);
  }
  drums.clips.push(dc);
  return p;
}

/** Copia profunda com novos ids (duplicar trilhas/projetos). */
export function cloneTrack(t: Track): Track {
  const c: Track = structuredClone(t);
  c.id = uid();
  c.clips = c.clips.map((cl) => ({ ...cl, id: uid(), notes: cl.notes.map((no) => ({ ...no, id: uid() })) }));
  return c;
}
export function cloneClip(c: Clip): Clip {
  const k: Clip = structuredClone(c);
  k.id = uid();
  k.notes = k.notes.map((no) => ({ ...no, id: uid() }));
  return k;
}

/** Final do projeto (em tempos), considerando o último clipe. */
export function projectEnd(p: Project) {
  let end = 0;
  for (const t of p.tracks) for (const c of t.clips) end = Math.max(end, c.start + c.length);
  return end;
}
