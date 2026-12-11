import type { Project } from '../core/types';
import { uid } from '../core/factory';

export const FILE_EXT = '.beatlab.json';

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export const safeName = (s: string) => s.replace(/[^\p{L}\p{N}\- _]+/gu, '').trim().replace(/\s+/g, '-') || 'projeto';

export function exportProjectFile(p: Project) {
  const data = JSON.stringify({ app: 'beatlab-studio', format: 1, project: p }, null, 1);
  downloadBlob(new Blob([data], { type: 'application/json' }), `${safeName(p.name)}${FILE_EXT}`);
}

/** Valida e importa um projeto exportado. Gera novo id para não sobrescrever o original. */
export function parseProjectFile(text: string): Project {
  let data: unknown;
  try { data = JSON.parse(text); } catch { throw new Error('Arquivo inválido: não é um projeto BEATLAB.'); }
  const p = (data as { project?: Project })?.project ?? (data as Project);
  if (!p || typeof p !== 'object' || !Array.isArray(p.tracks) || typeof p.bpm !== 'number') {
    throw new Error('Arquivo inválido: estrutura de projeto não reconhecida.');
  }
  const now = Date.now();
  return {
    ...p,
    id: uid(),
    version: 1,
    name: p.name || 'Projeto importado',
    beatsPerBar: p.beatsPerBar || 4,
    loop: p.loop ?? { enabled: false, start: 0, end: 16 },
    masterVolume: p.masterVolume ?? 0.85,
    metronome: !!p.metronome,
    createdAt: now,
    updatedAt: now,
  };
}
