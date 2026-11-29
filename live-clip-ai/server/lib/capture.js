import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { config } from './config.js';
import { db, json, now, enqueue } from './db.js';
import { getStream, updateStream, segDir, streamDir, capturedEnd } from './streams.js';
import { resolveMediaUrl, inspectPlatform, probe } from './sources.js';

// Capturas ativas neste processo worker: streamId -> estado
export const active = new Map();

function log(id, msg) { console.log(`[captura ${id}] ${msg}`); }

async function buildInputArgs(stream) {
  const net = ['-rw_timeout', '30000000'];
  const httpOpts = ['-reconnect', '1', '-reconnect_streamed', '1', '-reconnect_on_network_error', '1', '-reconnect_delay_max', '10'];
  if (stream.kind === 'youtube' || stream.kind === 'twitch') {
    const info = await inspectPlatform(stream.source_url);
    if (info.liveStatus === 'is_upcoming') { const e = new Error('A live ainda não começou. Tentando novamente em 1 minuto.'); e.waiting = true; throw e; }
    const urls = await resolveMediaUrl(stream.source_url);
    const meta = json(stream.meta, {});
    updateStream(stream.id, { title: stream.title || info.title, meta: { ...meta, platform: info } });
    const args = [];
    for (const u of urls) args.push(...httpOpts, ...net, '-i', u);
    const pr = await probe(urls[0]).catch(() => null);
    return { args, inputs: urls.length, hasAudio: urls.length > 1 || pr?.hasAudio !== false, realtime: false };
  }
  if (stream.kind === 'url') {
    const pr = await probe(stream.source_url);
    if (!pr.hasVideo) throw new Error('A fonte não contém vídeo.');
    const isHttp = /^https?:/i.test(stream.source_url);
    return { args: [...(isHttp ? httpOpts : []), ...net, '-i', stream.source_url], inputs: 1, hasAudio: pr.hasAudio };
  }
  if (stream.kind === 'file') {
    const pr = await probe(stream.source_url);
    if (!pr.hasVideo) throw new Error('O arquivo enviado não contém vídeo.');
    return { args: ['-i', stream.source_url], inputs: 1, hasAudio: pr.hasAudio };
  }
  if (stream.kind === 'rtmp') {
    // FFmpeg em modo servidor: aguarda o OBS publicar nesta porta/chave.
    return { args: ['-listen', '1', '-timeout', '-1', '-i', `rtmp://0.0.0.0:${stream.rtmp_port}/live/${stream.rtmp_key}`], inputs: 1, hasAudio: true, waiting: true };
  }
  throw new Error(`Tipo de fonte desconhecido: ${stream.kind}`);
}

export async function startCapture(stream) {
  if (active.has(stream.id)) return;
  const state = { id: stream.id, proc: null, csv: null, seen: 0, starting: true, stopping: false };
  active.set(stream.id, state);
  try {
    fs.mkdirSync(segDir(stream.id), { recursive: true });
    const tries = failureCount.get(stream.id) || 0;
    updateStream(stream.id, { status: stream.kind === 'rtmp' ? 'waiting' : 'connecting', note: stream.kind === 'rtmp' ? 'Aguardando o OBS conectar via RTMP' : tries ? `Reconectando (tentativa ${tries + 1})…` : 'Conectando à fonte…' });
    const input = await buildInputArgs(getStream(stream.id));
    const fresh = getStream(stream.id);
    if (fresh.desired !== 'run') { active.delete(stream.id); return; }

    const runNo = fresh.run_count + 1;
    const offset = capturedEnd(stream.id);
    const meta = json(fresh.meta, {});
    meta.runs = [...(meta.runs || []), { run: runNo, offset, wall: now() }];
    updateStream(stream.id, { run_count: runNo, meta });

    const dir = segDir(stream.id);
    const csv = path.join(dir, `r${runNo}.csv`);
    // No RTMP o nível 'warning' permite detectar publicações com chave errada (o FFmpeg avisa e aceitaria).
    const args = ['-hide_banner', '-loglevel', stream.kind === 'rtmp' ? 'warning' : 'error', '-nostdin', '-y', ...input.args];
    let audioMap = input.inputs > 1 ? '1:a:0' : '0:a:0';
    if (!input.hasAudio) { args.push('-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo'); audioMap = `${input.inputs}:a:0`; }
    args.push(
      '-map', '0:v:0', '-map', audioMap + (input.hasAudio ? '?' : ''),
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', '-g', '60', '-sc_threshold', '0',
      '-vf', `scale=-2:'min(${config.maxCaptureHeight},ih)'`,
      '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', '-ac', '2',
      ...(input.hasAudio ? [] : ['-shortest']),
      '-f', 'segment', '-segment_time', String(config.segmentSeconds), '-reset_timestamps', '1',
      '-segment_list', csv, '-segment_list_type', 'csv', '-segment_format', 'mp4',
      path.join(dir, `r${runNo}_%05d.mp4`),
      '-map', '0:v:0', '-vf', 'fps=1/4,scale=640:-2', '-q:v', '5', '-f', 'image2', '-update', '1', path.join(streamDir(stream.id), 'preview.jpg'),
    );
    log(stream.id, `iniciando run ${runNo} (offset ${offset.toFixed(1)}s)`);
    const proc = spawn(config.ffmpeg, args, { stdio: ['ignore', 'ignore', 'pipe'] });
    Object.assign(state, { proc, csv, runNo, offset, starting: false, stderr: '' });
    const m = json(getStream(stream.id).meta, {}); m.pid = proc.pid; updateStream(stream.id, { meta: m });
    proc.stderr.on('data', (d) => {
      const txt = d.toString();
      state.stderr = (state.stderr + txt).slice(-4000);
      if (stream.kind === 'rtmp' && /Unexpected stream/.test(txt) && !state.rejected) {
        state.rejected = true; // chave de transmissão inválida: derruba a conexão e volta a aguardar
        proc.kill('SIGKILL');
      }
    });
    proc.on('error', (e) => { state.stderr += String(e); });
    proc.on('close', (code) => onExit(stream.id, code));
    if (!input.waiting) updateStream(stream.id, { note: 'Conectado. Gravando os primeiros segundos…' });
  } catch (e) {
    active.delete(stream.id);
    if (e.waiting) {
      updateStream(stream.id, { status: 'waiting', note: e.message });
      retryAt.set(stream.id, Date.now() + 60_000);
      return;
    }
    failCapture(stream.id, e.message || String(e), (failureCount.get(stream.id) || 0) + 1);
  }
}

// Controle de novas tentativas por transmissão
export const retryAt = new Map();
const failureCount = new Map();

function failCapture(id, message, failures) {
  failureCount.set(id, failures);
  const s = getStream(id);
  if (!s || s.desired !== 'run') return;
  if (failures <= 5 && s.kind !== 'file') {
    const delay = 5000 * failures;
    retryAt.set(id, Date.now() + delay);
    updateStream(id, { status: 'connecting', note: `Falha na conexão (tentativa ${failures}/5). Nova tentativa em ${delay / 1000}s.`, error: message.slice(0, 1000) });
  } else {
    updateStream(id, { status: 'error', desired: 'stop', error: message.slice(0, 1000), note: 'Não foi possível capturar a fonte.', ended_at: now() });
    enqueue('finalize', id, {}, 2000);
  }
}

function onExit(id, code) {
  const state = active.get(id);
  ingest(id);
  active.delete(id);
  const s = getStream(id);
  if (!s) return;
  log(id, `ffmpeg terminou (código ${code})`);
  if (state?.shutdown) return; // worker reiniciando: a captura será retomada
  if (state?.rejected && s.desired === 'run') {
    for (const f of fs.readdirSync(segDir(id))) if (f.startsWith(`r${state.runNo}_`) && !db.prepare('SELECT 1 FROM segments WHERE stream_id=? AND file=?').get(id, f)) fs.rmSync(path.join(segDir(id), f), { force: true });
    updateStream(id, { status: s.started_at ? 'connecting' : 'waiting', note: 'Conexão RTMP recusada: chave de transmissão inválida. Aguardando o OBS com a chave correta.' });
    return;
  }
  if (s.desired === 'stop' || state?.stopping) {
    updateStream(id, { status: 'stopped', note: 'Monitoramento encerrado pelo usuário.', ended_at: now() });
    enqueue('finalize', id, {}, 1000);
  } else if (code === 0) {
    updateStream(id, { status: 'ended', desired: 'stop', note: 'A transmissão terminou.', ended_at: now() });
    enqueue('finalize', id, {}, 1000);
  } else {
    failCapture(id, (state?.stderr || `ffmpeg saiu com código ${code}`).trim().split('\n').slice(-3).join(' '), (failureCount.get(id) || 0) + 1);
  }
}

// Lê a lista de segmentos concluídos e registra os novos no banco.
export function ingest(id) {
  const state = active.get(id);
  if (!state?.csv || !fs.existsSync(state.csv)) return 0;
  const rows = fs.readFileSync(state.csv, 'utf8').trim().split('\n').filter(Boolean);
  let added = 0;
  for (const row of rows.slice(state.seen)) {
    const [file, a, b] = row.split(',');
    const start = state.offset + Number(a); const end = state.offset + Number(b);
    if (!(end > start)) continue;
    const r = db.prepare('INSERT OR IGNORE INTO segments(stream_id, run, file, start_s, end_s, status, created_at) VALUES(?,?,?,?,?,?,?)')
      .run(id, state.runNo, file, start, end, 'captured', now());
    if (r.changes) { enqueue('segment', String(r.lastInsertRowid)); added++; }
  }
  state.seen = rows.length;
  if (added) {
    failureCount.set(id, 0);
    const s = getStream(id);
    updateStream(id, {
      status: 'live', captured_s: capturedEnd(id), preview_at: now(),
      started_at: s.started_at || new Date(Date.now() - capturedEnd(id) * 1000).toISOString(),
      note: 'Capturando e analisando em tempo real.', error: null,
    });
  }
  return added;
}

export function stopCapture(id) {
  const st = active.get(id);
  if (st?.proc && !st.stopping) { st.stopping = true; st.proc.kill('SIGINT'); setTimeout(() => { try { st.proc.kill('SIGKILL'); } catch {} }, 15000); }
}

// Encerramento do worker: interrompe o FFmpeg sem marcar a live como encerrada.
export function shutdownAll() {
  const procs = [];
  for (const st of active.values()) if (st.proc) { st.shutdown = true; st.proc.kill('SIGINT'); procs.push(st.proc); }
  return procs;
}
