import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { db, json, now, enqueue } from './db.js';
import { config } from './config.js';
import { getStream, updateStream, segmentsFor, segDir, streamSettings, capturedEnd } from './streams.js';
import { extractPcm, audioFeatures, wavFromPcm, detectAudioEvents } from './audio.js';
import { transcribeWav, transcriptionEnabled } from './transcribe.js';
import { analyzeWindow, heuristicMoments, aiEnabled } from './analyze.js';
import { extractFromSegments, thumbnail, videoSize, defaultEdit, sanitizeEdit, renderClip, storagePath, PRESETS } from './media.js';
import { store, local, removeRefs, isRemote } from './files.js';
import { id as newId, hms, run } from './util.js';

export class Retry extends Error { constructor(msg, delayMs = 3000) { super(msg); this.delayMs = delayMs; } }

const getSeg = (id) => db.get('SELECT * FROM segments WHERE id=?', Number(id));
const cacheDir = path.join(os.tmpdir(), 'liveclip-cache');

// 1) Áudio + transcrição de cada segmento gravado
export async function processSegment(job) {
  const seg = await getSeg(job.ref);
  if (!seg) return;
  const stream = await getStream(seg.stream_id);
  const file = path.join(segDir(seg.stream_id), seg.file);
  if (!fs.existsSync(file)) throw new Error('Arquivo do trecho não está mais disponível neste servidor');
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
      await updateStream(stream.id, { note: `Transcrição indisponível neste trecho: ${e.message.slice(0, 160)}` });
    }
  }
  await db.run("UPDATE segments SET status='transcribed', features=?, transcript=?, has_audio=?, error=? WHERE id=?",
    JSON.stringify(features), transcript ? JSON.stringify(transcript) : null, silent ? 0 : 1, error, seg.id);
  await enqueue('analyze', String(seg.id));
}

async function insertMoment(stream, m, method) {
  // Evita duplicatas: se houver sobreposição grande com um momento existente, mantém o de maior nota.
  const existing = await db.all('SELECT * FROM moments WHERE stream_id=? AND end_s > ? AND start_s < ?', stream.id, m.start, m.end);
  for (const e of existing) {
    const overlap = Math.min(e.end_s, m.end) - Math.max(e.start_s, m.start);
    if (overlap / Math.min(e.end_s - e.start_s, m.end - m.start) > 0.5) {
      if (m.score > e.score && e.status === 'detected') {
        await db.run('UPDATE moments SET start_s=?, end_s=?, score=?, category=?, title=?, description=?, reason=?, signals=?, keywords=?, method=?, updated_at=? WHERE id=?',
          m.start, m.end, m.score, m.category, m.title, m.description, m.reason, JSON.stringify(m.signals), JSON.stringify(m.keywords), method, now(), e.id);
        return e.id;
      }
      return null;
    }
  }
  const mid = newId('m_');
  await db.run(`INSERT INTO moments(id, stream_id, user_id, start_s, end_s, score, category, title, description, reason, signals, keywords, method, status, created_at, updated_at)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, mid, stream.id, stream.user_id, m.start, m.end, m.score, m.category, m.title, m.description, m.reason,
    JSON.stringify(m.signals), JSON.stringify(m.keywords), method, 'detected', now(), now());
  return mid;
}

// Quadros do trecho para a IA "ver" o que acontece (útil sobretudo sem transcrição).
async function windowFrames(segs, times) {
  const out = [];
  for (const t of times) {
    const s = segs.find((x) => t >= x.start_s && t < x.end_s);
    if (!s) continue;
    const file = path.join(segDir(s.stream_id), s.file);
    if (!fs.existsSync(file)) continue;
    try {
      const r = await run(config.ffmpeg, ['-hide_banner', '-loglevel', 'error', '-nostdin', '-ss', String(Math.max(0, t - s.start_s)), '-i', file,
        '-frames:v', '1', '-vf', 'scale=512:-2', '-q:v', '6', '-f', 'image2', '-c:v', 'mjpeg', '-'], { encoding: null, timeoutMs: 30_000 });
      if (r.stdout.length) out.push(r.stdout.toString('base64'));
    } catch { /* quadro opcional */ }
  }
  return out;
}

// 2) Análise de uma janela (segmento anterior + atual) para achar os melhores momentos
export async function analyzeSegment(job) {
  const seg = await getSeg(job.ref);
  if (!seg) return;
  const stream = await getStream(seg.stream_id);
  const prev = await db.get('SELECT * FROM segments WHERE stream_id=? AND start_s < ? ORDER BY start_s DESC LIMIT 1', seg.stream_id, seg.start_s);
  if (prev && prev.status === 'captured' && job.attempts < 30) throw new Retry('aguardando segmento anterior', 2000);

  const win = [prev, seg].filter(Boolean).filter((s) => s.features);
  const windowStart = win[0].start_s; const windowEnd = seg.end_s;
  const features = win.flatMap((s) => json(s.features, []));
  const baseline = (await db.all('SELECT features FROM segments WHERE stream_id=? AND features IS NOT NULL AND start_s <= ? ORDER BY start_s DESC LIMIT 40',
    seg.stream_id, seg.start_s)).flatMap((r) => json(r.features, []));
  const audioEvents = detectAudioEvents(features, baseline);
  const transcriptSegments = win.flatMap((s) => json(s.transcript, null)?.segments || []);

  let moments = []; let method = 'heuristica';
  if (aiEnabled() && (transcriptSegments.length || audioEvents.length)) {
    try {
      const times = audioEvents.length ? audioEvents.slice(0, 3).map((e) => e.peakT) : [windowStart + (windowEnd - windowStart) * 0.5];
      const images = await windowFrames(win, times);
      const r = await analyzeWindow({ windowStart, windowEnd, transcriptSegments, audioEvents, previousTopic: stream.topic, streamTitle: stream.title, images });
      moments = r.moments; method = 'ia';
      const fields = { topic: r.topic };
      if (r.topicChanged && stream.topic) fields.note = `Mudança de assunto detectada: ${r.topic}`;
      await updateStream(stream.id, fields);
    } catch (e) {
      const status = e.status || 0;
      if ((status === 429 || status >= 500 || e.name === 'APIConnectionError') && job.attempts < 6) throw new Retry(`IA: ${e.message}`, 8000 * job.attempts);
      await updateStream(stream.id, { note: `IA indisponível neste trecho (${String(e.message).slice(0, 140)}). Usando detecção por áudio.` });
      moments = heuristicMoments({ windowStart, windowEnd, audioEvents, transcriptSegments, fmt: hms });
    }
  } else {
    moments = heuristicMoments({ windowStart, windowEnd, audioEvents, transcriptSegments, fmt: hms });
  }

  const settings = streamSettings(stream);
  for (const m of moments) {
    const mid = await insertMoment(stream, m, method);
    if (mid && settings.autoClip && m.score >= settings.minScore) await enqueue('clip', mid, {}, 1000);
  }
  await db.run("UPDATE segments SET status='analyzed' WHERE id=?", seg.id);
  const analyzed = (await db.get("SELECT COALESCE(SUM(end_s-start_s),0) AS t FROM segments WHERE stream_id=? AND status='analyzed'", stream.id)).t;
  await updateStream(stream.id, { analyzed_s: analyzed });
}

// 3) Gera o arquivo do corte (com margem para ajuste no editor) e a thumbnail
export async function generateClip(job) {
  const m = await db.get('SELECT * FROM moments WHERE id=?', job.ref);
  if (!m || (['ready', 'approved'].includes(m.status) && m.clip_path)) return;
  const stream = await getStream(m.stream_id);
  const pad = config.clipPadSeconds;
  const end = await capturedEnd(m.stream_id);
  const stillLive = ['live', 'connecting', 'waiting'].includes(stream.status);
  if (m.end_s + pad > end && stillLive && job.attempts < 40) throw new Retry('aguardando mais vídeo', 8000);
  await db.run("UPDATE moments SET status='processing', updated_at=? WHERE id=?", now(), m.id);
  const segs = (await segmentsFor(m.stream_id)).filter((s) => fs.existsSync(s.path));
  const srcStart = Math.max(segs[0]?.start_s ?? 0, m.start_s - pad);
  const srcEnd = Math.min(end, m.end_s + pad);
  if (!segs.some((s) => s.end_s > srcStart && s.start_s < srcEnd)) throw new Error('O vídeo deste trecho não está mais disponível no servidor de captura');
  const dir = storagePath('clips', m.id);
  fs.mkdirSync(dir, { recursive: true });
  const source = path.join(dir, 'source.mp4');
  await extractFromSegments(segs, srcStart, srcEnd, source);
  const thumb = path.join(dir, 'thumb.jpg');
  await thumbnail(source, (m.start_s + m.end_s) / 2 - srcStart, thumb);
  const size = await videoSize(source);
  const edit = m.edit ? json(m.edit, null) : defaultEdit(m, srcStart);
  const clipRef = await store(source, `clips/${m.id}/source.mp4`, 'video/mp4');
  const thumbRef = await store(thumb, `clips/${m.id}/thumb.jpg`, 'image/jpeg');
  await db.run(`UPDATE moments SET status='ready', clip_path=?, thumb_path=?, clip_src_start=?, clip_src_end=?, width=?, height=?, edit=?, error=NULL, updated_at=? WHERE id=?`,
    clipRef, thumbRef, srcStart, srcStart + size.duration, size.width, size.height, JSON.stringify(sanitizeEdit(edit, size.duration)), now(), m.id);
}

export async function wordsForMoment(m) {
  const segs = await db.all('SELECT transcript FROM segments WHERE stream_id=? AND end_s > ? AND start_s < ? ORDER BY start_s', m.stream_id, m.clip_src_start, m.clip_src_end);
  return segs.flatMap((s) => json(s.transcript, null)?.words || [])
    .filter((w) => w.s >= m.clip_src_start && w.s < m.clip_src_end)
    .map((w) => ({ w: w.w, s: +(w.s - m.clip_src_start).toFixed(2), e: +(w.e - m.clip_src_start).toFixed(2) }));
}

// 4) Renderização final (ou prévia) do vídeo editado
export async function renderExport(job) {
  const ex = await db.get('SELECT * FROM exports WHERE id=?', job.ref);
  if (!ex) return;
  const m = await db.get('SELECT * FROM moments WHERE id=?', ex.moment_id);
  if (!m?.clip_path) throw new Error('O corte ainda não tem vídeo gerado');
  await db.run("UPDATE exports SET status='rendering' WHERE id=?", ex.id);
  const dir = storagePath('exports', ex.moment_id);
  fs.mkdirSync(dir, { recursive: true });
  const out = path.join(dir, `${ex.id}.mp4`);
  try {
    const source = await local(m.clip_path, path.join(cacheDir, m.id, 'source.mp4'));
    const r = await renderClip({
      source, srcW: m.width, srcH: m.height,
      edit: json(ex.edit, {}), words: await wordsForMoment(m), preset: ex.preset, outFile: out, preview: !!ex.is_preview,
    });
    const ref = await store(out, `exports/${ex.moment_id}/${ex.id}.mp4`, 'video/mp4');
    await db.run("UPDATE exports SET status='ready', path=?, bytes=?, width=?, height=?, finished_at=? WHERE id=?", ref, r.bytes, r.width, r.height, now(), ex.id);
  } catch (e) {
    await db.run("UPDATE exports SET status='error', error=?, finished_at=? WHERE id=?", String(e.message).slice(0, 1000), now(), ex.id);
    throw e;
  }
}

// 0) Captura pela aba do navegador: cada trecho gravado (WebM) vira um segmento MP4 padronizado.
export async function ingestChunk(job) {
  const { ref: streamId } = job; const { source, index, offsetMs } = job.payload;
  const stream = await getStream(streamId);
  if (!stream) { await removeRefs([source]); return; }
  const dir = segDir(streamId); fs.mkdirSync(dir, { recursive: true });
  const input = isRemote(source) ? await local(source, path.join(cacheDir, 'chunks', `${streamId}-${index}.webm`)) : path.join(config.storageDir, source);
  const out = path.join(dir, `b_${String(index).padStart(5, '0')}.mp4`);
  let hasAudio = true;
  try { const r = await run(config.ffprobe, ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', input], { timeoutMs: 30_000 }); hasAudio = !!r.stdout.trim(); } catch { hasAudio = false; }
  const args = ['-hide_banner', '-loglevel', 'error', '-nostdin', '-y', '-fflags', '+genpts', '-i', input];
  if (!hasAudio) args.push('-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-shortest');
  args.push('-map', '0:v:0', '-map', hasAudio ? '0:a:0' : '1:a:0', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', '-g', '60',
    '-vf', `scale=-2:'min(${config.maxCaptureHeight},ih)',fps=30`, '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', out);
  await run(config.ffmpeg, args, { timeoutMs: 5 * 60_000 });
  const { duration } = await videoSize(out);
  if (!(duration > 0.5)) throw new Error('Trecho recebido sem vídeo utilizável');
  const start = Number(offsetMs) / 1000;
  const r = await db.run('INSERT INTO segments(stream_id, run, file, start_s, end_s, status, has_audio, created_at) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(stream_id, file) DO NOTHING RETURNING id',
    streamId, 0, path.basename(out), start, start + duration, 'captured', hasAudio ? 1 : 0, now());
  if (r.rows[0]) await enqueue('segment', String(r.rows[0].id));
  const end = await capturedEnd(streamId);
  const live = stream.desired === 'run';
  await updateStream(streamId, {
    ...(live ? { status: 'live', note: hasAudio ? 'Recebendo a aba e analisando em tempo real.' : 'A aba está chegando SEM som: no Chrome, marque "Compartilhar áudio da guia".' } : {}),
    captured_s: end, preview_at: now(), started_at: stream.started_at || now(), error: null,
  });
  await removeRefs([source]);
  if (!isRemote(source)) fs.rmSync(input, { force: true }); else fs.rmSync(input, { force: true });
}

// 5) Fim da live: escolhe os N melhores momentos e garante que todos tenham corte gerado
export async function finalizeStream(job) {
  const stream = await getStream(job.ref);
  if (!stream) return;
  const pending = (await db.get(`SELECT COUNT(*) AS n FROM jobs j JOIN segments s ON CAST(s.id AS TEXT) = j.ref
    WHERE j.type IN ('segment','analyze') AND j.status IN ('queued','running') AND s.stream_id=?`, stream.id)).n
    + (await db.get("SELECT COUNT(*) AS n FROM jobs WHERE type='chunk' AND ref=? AND status IN ('queued','running')", stream.id)).n;
  if (pending > 0) throw new Retry('aguardando análise terminar', 5000);
  const { topN } = streamSettings(stream);
  const top = await db.all("SELECT id, status FROM moments WHERE stream_id=? AND status != 'rejected' ORDER BY score DESC, start_s LIMIT ?", stream.id, topN);
  await db.run('UPDATE moments SET is_top=0 WHERE stream_id=?', stream.id);
  for (const t of top) {
    await db.run('UPDATE moments SET is_top=1 WHERE id=?', t.id);
    if (t.status === 'detected' || t.status === 'error') await enqueue('clip', t.id);
  }
  const total = (await db.get('SELECT COUNT(*) AS n FROM moments WHERE stream_id=?', stream.id)).n;
  if ((await capturedEnd(stream.id)) === 0) { await updateStream(stream.id, { finalized: 1, note: 'Nenhum vídeo foi capturado desta fonte.' }); return; }
  await updateStream(stream.id, { finalized: 1, note: total ? `Análise concluída: ${top.length} melhores momentos selecionados de ${total} detectados.` : 'Análise concluída: nenhum momento forte o suficiente foi encontrado.' });
}

export const handlers = { chunk: ingestChunk, segment: processSegment, analyze: analyzeSegment, clip: generateClip, export: renderExport, finalize: finalizeStream };
export { PRESETS };
