export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export const midiToFreq = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
export const noteName = (m: number) => `${NOTE_NAMES[((m % 12) + 12) % 12]}${Math.floor(m / 12) - 1}`;
export const isBlackKey = (m: number) => [1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12);

export const SCALES: Record<string, { label: string; steps: number[] }> = {
  chromatic: { label: 'Cromática', steps: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
  major: { label: 'Maior', steps: [0, 2, 4, 5, 7, 9, 11] },
  minor: { label: 'Menor natural', steps: [0, 2, 3, 5, 7, 8, 10] },
  harmonicMinor: { label: 'Menor harmônica', steps: [0, 2, 3, 5, 7, 8, 11] },
  dorian: { label: 'Dórico', steps: [0, 2, 3, 5, 7, 9, 10] },
  phrygian: { label: 'Frígio', steps: [0, 1, 3, 5, 7, 8, 10] },
  mixolydian: { label: 'Mixolídio', steps: [0, 2, 4, 5, 7, 9, 10] },
  pentMajor: { label: 'Pentatônica maior', steps: [0, 2, 4, 7, 9] },
  pentMinor: { label: 'Pentatônica menor', steps: [0, 3, 5, 7, 10] },
  blues: { label: 'Blues', steps: [0, 3, 5, 6, 7, 10] },
};

export const inScale = (pitch: number, root: number, scale: string) =>
  (SCALES[scale] ?? SCALES.chromatic).steps.includes((((pitch - root) % 12) + 12) % 12);

/** Arredonda para a grade. `grid` em tempos. */
export const snap = (beat: number, grid: number) => (grid > 0 ? Math.round(beat / grid) * grid : beat);
export const snapFloor = (beat: number, grid: number) => (grid > 0 ? Math.floor(beat / grid + 1e-9) * grid : beat);

/** "compasso.tempo.dezesseis" a partir de tempos. */
export function formatPosition(beat: number, beatsPerBar: number) {
  const b = Math.max(0, beat);
  const bar = Math.floor(b / beatsPerBar) + 1;
  const beatIn = Math.floor(b % beatsPerBar) + 1;
  const six = Math.floor((b % 1) * 4) + 1;
  return `${String(bar).padStart(3, '0')}.${beatIn}.${six}`;
}

export function formatTime(seconds: number) {
  const s = Math.max(0, seconds);
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  const ms = Math.floor((s % 1) * 1000);
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${String(ms).padStart(3, '0')}`;
}

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
