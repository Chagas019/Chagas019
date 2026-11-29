import fs from 'node:fs';
import path from 'node:path';
import { db, json, now, enqueue } from './db.js';
import { config } from './config.js';
import { getStream, updateStream, segmentsFor, segDir, streamSettings, capturedEnd } from './streams.js';
import { extractPcm, audioFeatures, wavFromPcm, detectAudioEvents } from './audio.js';
import { transcribeWav, transcriptionEnabled } from './transcribe.js';
import { analyzeWindow, heuristicMoments, aiEnabled } from './analyze.js';
import { extractFromSegments, thumbnail, videoSize, defaultEdit, sanitizeEdit, renderClip, storagePath, PRESETS } from './media.js';
import { id as newId, hms } from './util.js';

export class Retry extends Error { constructor(msg, delayMs = 3000) { super(msg); this.delayMs = delayMs; } }

const getSeg = (id) => db.prepare('SELECT * FROM segments WHERE id=?').get(Number(id));

// 1) Áudio + transcrição de cada segmento gravado
export async function processSegment(job) {
  const seg = getSeg(job.ref);
  if (!seg) return;
  const stream = getStream(seg.stream_id);
  const file = path.join(segDir(seg.stream_id), seg.file);
  const pcm = await extractPcm(file);
  const features = audioFeatures(pcm, seg.start_s);
  let transcript = null; let error = null;
  const silent = features.every((f) => f.db < -60);
  if (transcriptionEnabled() && !silent) {
    try {
      transcript = await transcribeWav(wavFromPcm(pcm), seg.start_s, streamSettings(stream).language);
    } catch (e) {
      if (e.retryable && job.attempts < 5) throw new Retry(e.message, 5000 * job.attempts);
      error = e.message;
      updateStream(stream.id, { note: `Transcrição indisponível neste trecho: ${e.message.slice(0, 160)}` });
    }
  }
  db.prepare("UPDATE segments SET status='transcribed', features=?, transcript=?, has_audio=?, error=? WHERE id=?")
    .run(JSON.stringify(features), transcript ? JSON.stringify(transcript) : null, silent ? 0 : 1, error, seg.id);
  enqueue('analyze', String(seg.id));
}

function insertMoment(stream, m, method) {
  // Evita duplicatas: se houver sobreposição grande com um momento existente, mantém o de maior nota.
  const existing = db.prepare('SELECT * FROM moments WHERE stream_id=? AND end_s > ? AND start_s < ?').all(stream.id, m.start, m.end);
  for (const e of existing) {
    const overlap = Math.min(e.end_s, m.end) - Math.max(e.start_s, m.start);
    if (overlap / Math.min(e.end_s - e.start_s, m.end - m.start) > 0.5) {
      if (m.score > e.score && e.status === 'detected') {
        db.prepare('UPDATE moments SET start_s=?, end_s=?, score=?, category=?, title=?, description=?, reason=?, signals=?, keywords=?, method=?, updated_at=? WHERE id=?')
          .run(m.start, m.end, m.score, m.category, m.title, m.description, m.reason, JSON.stringify(m.signals), JSON.stringify(m.keywords), method, now(), e.id);
        return e.id;
      }
      return null;
    }
  }
  const mid = newId('m_');
  db.prepare(`INSERT INTO moments(id, stream_id, user_id, start_s, end_s, score, category, title, description, reason, signals, keywords, method, status, created_at, updated_at)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(mid, stream.id, stream.user_id, m.start, m.end, m.score, m.category, m.title, m.description, m.reason,
    JSON.stringify(m.signals), JSON.stringify(m.keywords), method, 'detected', now(), now());
  return mid;
}

// 2) Análise de uma janela (segmento anterior + atual) para achar os melhores momentos
export async function analyzeSegment(job) {
  const seg = getSeg(job.ref);
  if (!seg) return;
  const stream = getStream(seg.stream_id);
  const prev = db.prepare('SELECT * FROM segments WHERE stream_id=? AND start_s < ? ORDER BY start_s DESC LIMIT 1').get(seg.stream_id, seg.start_s);
  if (prev && prev.status === 'captured' && job.attempts < 30) throw new Retry('aguardando segmento anterior', 2000);

  const win = [prev, seg].filter(Boolean).filter((s) => s.features);
  const windowStart = win[0].start_s; const windowEnd = seg.end_s;
  const features = win.flatMap((s) => json(s.features, []));
  const baseline = db.prepare('SELECT features FROM segments WHERE stream_id=? AND features IS NOT NULL AND start_s <= ? ORDER BY start_s DESC LIMIT 40')
    .all(seg.stream_id, seg.start_s).flatMap((r) => json(r.features, []));
  const audioEvents = detectAudioEvents(features, baseline);
  const transcriptSegments = win.flatMap((s) => json(s.transcript, null)?.segments || []);

  let moments = []; let method = 'heuristica';
  if (aiEnabled() && (transcriptSegments.length || audioEvents.length)) {
    try {
      const r = await analyzeWindow({ windowStart, windowEnd, transcriptSegments, audioEvents, previousTopic: stream.topic, streamTitle: stream.title });
      moments = r.moments; method = 'ia';
      const fields = { topic: r.topic };
      if (r.topicChanged && stream.topic) fields.note = `Mudança de assunto detectada: ${r.topic}`;
      updateStream(stream.id, fields);
    } catch (e) {
      const status = e.status || 0;
      if ((status === 429 || status >= 500 || e.name === 'APIConnectionError') && job.attempts < 6) throw new Retry(`IA: ${e.message}`, 8000 * job.attempts);
      updateStream(stream.id, { note: `IA indisponível neste trecho (${String(e.message).slice(0, 140)}). Usando detecção por áudio.` });
      moments = heuristicMoments({ windowStart, windowEnd, audioEvents, transcriptSegments, fmt: hms });
    }
  } else {
    moments = heuristicMoments({ windowStart, windowEnd, audioEvents, transcriptSegments, fmt: hms });
  }

  const settings = streamSettings(stream);
  for (const m of moments) {
    const mid = insertMoment(stream, m, method);
    if (mid && settings.autoClip && m.score >= settings.minScore) enqueue('clip', mid, {}, 1000);
  }
  db.prepare("UPDATE segments SET status='analyzed' WHERE id=?").run(seg.id);
  const analyzed = db.prepare("SELECT COALESCE(SUM(end_s-start_s),0) AS t FROM segments WHERE stream_id=? AND status='analyzed'").get(stream.id).t;
  updateStream(stream.id, { analyzed_s: analyzed });
}

// 3) Gera o arquivo do corte (com margem para ajuste no editor) e a thumbnail
export async function generateClip(job) {
  const m = db.prepare('SELECT * FROM moments WHERE id=?').get(job.ref);
  if (!m || ['ready', 'approved'].includes(m.status) && m.clip_path) return;
  const stream = getStream(m.stream_id);
  const pad = config.clipPadSeconds;
  const end = capturedEnd(m.stream_id);
  const stillLive = ['live', 'connecting', 'waiting'].includes(stream.status);
  if (m.end_s + pad > end && stillLive && job.attempts < 40) throw new Retry('aguardando mais vídeo', 8000);
  db.prepare("UPDATE moments SET status='processing', updated_at=? WHERE id=?").run(now(), m.id);
  const segs = segmentsFor(m.stream_id);
  const srcStart = Math.max(segs[0]?.start_s ?? 0, m.start_s - pad);
  const srcEnd = Math.min(end, m.end_s + pad);
  const dir = storagePath('clips', m.id);
  fs.mkdirSync(dir, { recursive: true });
  const source = path.join(dir, 'source.mp4');
  await extractFromSegments(segs, srcStart, srcEnd, source);
  const thumb = path.join(dir, 'thumb.jpg');
  await thumbnail(source, (m.start_s + m.end_s) / 2 - srcStart, thumb);
  const size = await videoSize(source);
  const edit = m.edit ? json(m.edit, null) : defaultEdit(m, srcStart);
  db.prepare(`UPDATE moments SET status='ready', clip_path=?, thumb_path=?, clip_src_start=?, clip_src_end=?, width=?, height=?, edit=?, error=NULL, updated_at=? WHERE id=?`)
    .run(path.relative(config.storageDir, source), path.relative(config.storageDir, thumb), srcStart, srcStart + size.duration, size.width, size.height,
      JSON.stringify(sanitizeEdit(edit, size.duration)), now(), m.id);
}

export function wordsForMoment(m) {
  const segs = db.prepare('SELECT transcript FROM segments WHERE stream_id=? AND end_s > ? AND start_s < ? ORDER BY start_s').all(m.stream_id, m.clip_src_start, m.clip_src_end);
  return segs.flatMap((s) => json(s.transcript, null)?.words || [])
    .filter((w) => w.s >= m.clip_src_start && w.s < m.clip_src_end)
    .map((w) => ({ w: w.w, s: +(w.s - m.clip_src_start).toFixed(2), e: +(w.e - m.clip_src_start).toFixed(2) }));
}

// 4) Renderização final (ou prévia) do vídeo editado
export async function renderExport(job) {
  const ex = db.prepare('SELECT * FROM exports WHERE id=?').get(job.ref);
  if (!ex) return;
  const m = db.prepare('SELECT * FROM moments WHERE id=?').get(ex.moment_id);
  if (!m?.clip_path) throw new Error('O corte ainda não tem vídeo gerado');
  db.prepare("UPDATE exports SET status='rendering' WHERE id=?").run(ex.id);
  const dir = storagePath('exports', ex.moment_id);
  fs.mkdirSync(dir, { recursive: true });
  const out = path.join(dir, `${ex.id}.mp4`);
  try {
    const r = await renderClip({
      source: path.join(config.storageDir, m.clip_path), srcW: m.width, srcH: m.height,
      edit: json(ex.edit, {}), words: wordsForMoment(m), preset: ex.preset, outFile: out, preview: !!ex.is_preview,
    });
    db.prepare("UPDATE exports SET status='ready', path=?, bytes=?, width=?, height=?, finished_at=? WHERE id=?")
      .run(path.relative(config.storageDir, out), r.bytes, r.width, r.height, now(), ex.id);
  } catch (e) {
    db.prepare("UPDATE exports SET status='error', error=?, finished_at=? WHERE id=?").run(String(e.message).slice(0, 1000), now(), ex.id);
    throw e;
  }
}

// 5) Fim da live: escolhe os N melhores momentos e garante que todos tenham corte gerado
export async function finalizeStream(job) {
  const stream = getStream(job.ref);
  if (!stream) return;
  const pending = db.prepare(`SELECT COUNT(*) AS n FROM jobs j JOIN segments s ON s.id = CAST(j.ref AS INTEGER)
    WHERE j.type IN ('segment','analyze') AND j.status IN ('queued','running') AND s.stream_id=?`).get(stream.id).n;
  if (pending > 0) throw new Retry('aguardando análise terminar', 5000);
  const { topN } = streamSettings(stream);
  const top = db.prepare("SELECT id, status FROM moments WHERE stream_id=? AND status != 'rejected' ORDER BY score DESC, start_s LIMIT ?").all(stream.id, topN);
  db.prepare('UPDATE moments SET is_top=0 WHERE stream_id=?').run(stream.id);
  for (const t of top) {
    db.prepare('UPDATE moments SET is_top=1 WHERE id=?').run(t.id);
    if (t.status === 'detected' || t.status === 'error') enqueue('clip', t.id);
  }
  const total = db.prepare('SELECT COUNT(*) AS n FROM moments WHERE stream_id=?').get(stream.id).n;
  if (capturedEnd(stream.id) === 0) { updateStream(stream.id, { finalized: 1, note: 'Nenhum vídeo foi capturado desta fonte.' }); return; }
  updateStream(stream.id, { finalized: 1, note: total ? `Análise concluída: ${top.length} melhores momentos selecionados de ${total} detectados.` : 'Análise concluída: nenhum momento forte o suficiente foi encontrado.' });
}

export const handlers = { segment: processSegment, analyze: analyzeSegment, clip: generateClip, export: renderExport, finalize: finalizeStream };
export { PRESETS };
