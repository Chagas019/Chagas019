/** Modelo de dados do projeto. Posições e durações são medidas em tempos (beats = semínimas). */

export type InstrumentId = 'piano' | 'epiano' | 'synth' | 'bass' | 'pad' | 'lead' | 'strings' | 'pluck';
export type DrumVoice = 'kick' | 'snare' | 'clap' | 'hat' | 'openhat' | 'perc' | 'tom' | 'fx';
export type TrackKind = 'instrument' | 'drums';

export interface Note {
  id: string;
  pitch: number; // MIDI 0-127
  start: number; // tempos, relativo ao início do clipe
  length: number; // tempos
  velocity: number; // 0-1
}

export interface DrumPattern {
  steps: number; // passos de 1/16 (16 = 1 compasso 4/4)
  swing: number; // 0-0.6
  lanes: Record<DrumVoice, number[]>; // velocidade por passo, 0 = desligado
  laneVolume: Record<DrumVoice, number>; // 0-1
}

export interface Clip {
  id: string;
  name: string;
  start: number; // tempos, absoluto
  length: number; // tempos
  notes: Note[]; // trilhas de instrumento
  pattern?: DrumPattern; // trilhas de bateria
}

export interface SynthParams {
  attack: number; // s
  decay: number; // s
  sustain: number; // 0-1
  release: number; // s
  cutoff: number; // 0-1 (mapeado em escala log)
  resonance: number; // 0-1
  detune: number; // 0-1
  tone: number; // 0-1 brilho/caráter específico do instrumento
}

export interface DrumKitParams {
  tune: number; // -1..1
  decay: number; // 0.3..2 multiplicador
}

export interface Track {
  id: string;
  name: string;
  color: string;
  kind: TrackKind;
  instrument: InstrumentId; // ignorado em trilhas de bateria
  synth: SynthParams;
  kit: DrumKitParams;
  volume: number; // 0-1 (fader)
  pan: number; // -1..1
  mute: boolean;
  solo: boolean;
  arm: boolean;
  clips: Clip[];
}

export interface Project {
  id: string;
  version: 1;
  name: string;
  bpm: number;
  beatsPerBar: number; // numerador do compasso (denominador fixo em 4)
  loop: { enabled: boolean; start: number; end: number };
  masterVolume: number; // 0-1
  metronome: boolean;
  tracks: Track[];
  createdAt: number;
  updatedAt: number;
}

export const DRUM_VOICES: DrumVoice[] = ['kick', 'snare', 'clap', 'hat', 'openhat', 'perc', 'tom', 'fx'];
export const DRUM_LABELS: Record<DrumVoice, string> = {
  kick: 'Kick', snare: 'Snare', clap: 'Clap', hat: 'Hi-hat',
  openhat: 'Open hat', perc: 'Percussão', tom: 'Tom', fx: 'FX',
};
