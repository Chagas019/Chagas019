import path from 'node:path';
import { db, json, now } from './db.js';
import { config } from './config.js';

export const streamDir = (id) => path.join(config.storageDir, 'streams', id);
export const segDir = (id) => path.join(streamDir(id), 'seg');

export const getStream = (id) => db.get('SELECT * FROM streams WHERE id=?', id);

export async function updateStream(id, fields) {
  const keys = Object.keys(fields);
  if (!keys.length) return;
  const vals = keys.map((k) => (fields[k] !== null && typeof fields[k] === 'object' ? JSON.stringify(fields[k]) : fields[k]));
  await db.run(`UPDATE streams SET ${keys.map((k) => `${k}=?`).join(', ')}, updated_at=? WHERE id=?`, ...vals, now(), id);
}

export function streamSettings(s) {
  const st = json(s.settings, {});
  return { minScore: st.minScore ?? 60, autoClip: st.autoClip !== false, topN: st.topN ?? 15, language: st.language || config.transcriptionLanguage };
}

export async function segmentsFor(streamId) {
  return (await db.all('SELECT * FROM segments WHERE stream_id=? ORDER BY start_s', streamId))
    .map((s) => ({ ...s, path: path.join(segDir(streamId), s.file) }));
}

export async function capturedEnd(streamId) {
  return (await db.get('SELECT COALESCE(MAX(end_s),0) AS e FROM segments WHERE stream_id=?', streamId)).e;
}

// Converte o tempo da captura em horário real (considera reconexões).
export function wallTime(stream, t) {
  const runs = json(stream.meta, {}).runs || [];
  let r = null;
  for (const x of runs) if (t >= x.offset) r = x;
  if (!r) return stream.started_at ? new Date(new Date(stream.started_at).getTime() + t * 1000).toISOString() : null;
  return new Date(new Date(r.wall).getTime() + (t - r.offset) * 1000).toISOString();
}
