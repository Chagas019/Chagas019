// Worker de processamento em segundo plano.
// Roda independente do navegador: captura as lives, transcreve, analisa e gera os cortes.
import fs from 'node:fs';
import path from 'node:path';
import { db, claimJob, finishJob, retryJob, failJob, requeueStale, kvSet, now, json } from './lib/db.js';
import { config } from './lib/config.js';
import { active, startCapture, ingest, stopCapture, shutdownAll, retryAt } from './lib/capture.js';
import { handlers, Retry } from './lib/pipeline.js';
import { segDir, capturedEnd } from './lib/streams.js';

const JOB_TYPES = Object.keys(handlers);
const running = new Set();
let stopping = false;
// Em hospedagens com disco temporário (Vercel), trechos antigos já analisados são apagados após este tempo.
const RETAIN_S = Number(process.env.SEGMENT_RETAIN_SECONDS || 0);

function killStale(stream) {
  const meta = json(stream.meta, {});
  if (!meta.pid || (meta.host && meta.host !== (process.env.HOSTNAME || null))) return;
  try { process.kill(meta.pid, 0); process.kill(meta.pid, 'SIGKILL'); console.log(`[worker] FFmpeg órfão ${meta.pid} finalizado`); } catch { /* não existe */ }
}

async function reconcile() {
  const streams = await db.all("SELECT * FROM streams WHERE desired='run' AND kind != 'browser' AND status NOT IN ('ended','stopped','error')");
  for (const s of streams) {
    if (active.has(s.id)) continue;
    if ((retryAt.get(s.id) || 0) > Date.now()) continue;
    startCapture(s).catch((e) => console.error('[worker] captura:', e.message));
  }
  for (const id of [...active.keys()]) {
    await ingest(id);
    const s = await db.get('SELECT desired FROM streams WHERE id=?', id);
    if (!s || s.desired === 'stop') stopCapture(id);
  }
}

async function cleanup() {
  if (!RETAIN_S) return;
  const streams = await db.all("SELECT id, status FROM streams WHERE status IN ('live','connecting','waiting','ended','stopped','error')");
  for (const s of streams) {
    const end = await capturedEnd(s.id);
    const old = await db.all("SELECT id, file FROM segments WHERE stream_id=? AND end_s < ? AND status IN ('analyzed','error')", s.id, end - RETAIN_S);
    for (const seg of old) fs.rmSync(path.join(segDir(s.id), seg.file), { force: true });
  }
}

async function runJob(job) {
  running.add(job.id);
  try {
    await handlers[job.type](job);
    await finishJob(job.id);
  } catch (e) {
    if (e instanceof Retry) { await retryJob(job.id, e.delayMs, e.message); }
    else {
      console.error(`[worker] job ${job.type}#${job.id} falhou:`, e.message);
      if (job.attempts < 3 && job.type !== 'export') await retryJob(job.id, 10_000 * job.attempts, e.message);
      else {
        await failJob(job.id, e.message);
        if (job.type === 'clip') await db.run("UPDATE moments SET status='error', error=?, updated_at=? WHERE id=?", String(e.message).slice(0, 500), now(), job.ref);
        if (job.type === 'segment' || job.type === 'analyze') await db.run("UPDATE segments SET status='error', error=? WHERE id=?", String(e.message).slice(0, 500), Number(job.ref));
      }
    }
  } finally { running.delete(job.id); }
}

async function pump() {
  while (!stopping && running.size < config.workerConcurrency) {
    const job = await claimJob(JOB_TYPES);
    if (!job) break;
    runJob(job).catch((e) => console.error('[worker]', e));
  }
}

const heartbeat = () => kvSet('worker', { pid: process.pid, at: now(), captures: active.size, jobsRunning: running.size, concurrency: config.workerConcurrency })
  .catch((e) => console.error('[worker] heartbeat:', e.message));

export async function startWorker() {
  await requeueStale();
  for (const s of await db.all("SELECT * FROM streams WHERE desired='run'")) killStale(s);
  console.log(`[worker] iniciado (pid ${process.pid}, concorrência ${config.workerConcurrency})`);
  await heartbeat();
  let busy = false;
  setInterval(async () => {
    if (busy) return; busy = true;
    try { await reconcile(); await pump(); } catch (e) { console.error('[worker]', e.message); } finally { busy = false; }
  }, 1500);
  setInterval(heartbeat, 5000);
  setInterval(() => cleanup().catch((e) => console.error('[worker] limpeza:', e.message)), 60_000);
  const shutdown = async () => {
    if (stopping) return; stopping = true;
    console.log('[worker] encerrando…');
    const procs = shutdownAll();
    await Promise.race([Promise.all(procs.map((p) => new Promise((r) => p.on('close', r)))), new Promise((r) => setTimeout(r, 10000))]);
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

if (import.meta.url === `file://${process.argv[1]}`) startWorker();
