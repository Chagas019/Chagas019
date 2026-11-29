// Worker de processamento em segundo plano.
// Roda independente do navegador: captura as lives, transcreve, analisa e gera os cortes.
import { db, claimJob, finishJob, retryJob, failJob, requeueStale, kvSet, now, json } from './lib/db.js';
import { config } from './lib/config.js';
import { active, startCapture, ingest, stopCapture, shutdownAll, retryAt } from './lib/capture.js';
import { handlers, Retry } from './lib/pipeline.js';
import { updateStream } from './lib/streams.js';

const JOB_TYPES = Object.keys(handlers);
const running = new Set();
let stopping = false;

function killStale(stream) {
  const pid = json(stream.meta, {}).pid;
  if (!pid) return;
  try { process.kill(pid, 0); process.kill(pid, 'SIGKILL'); console.log(`[worker] FFmpeg órfão ${pid} finalizado`); } catch { /* não existe */ }
}

function reconcile() {
  const streams = db.prepare("SELECT * FROM streams WHERE desired='run' AND status NOT IN ('ended','stopped','error')").all();
  for (const s of streams) {
    if (active.has(s.id)) continue;
    if ((retryAt.get(s.id) || 0) > Date.now()) continue;
    startCapture(s);
  }
  for (const id of active.keys()) {
    ingest(id);
    const s = db.prepare('SELECT desired FROM streams WHERE id=?').get(id);
    if (!s || s.desired === 'stop') stopCapture(id);
  }
}

async function runJob(job) {
  running.add(job.id);
  try {
    await handlers[job.type](job);
    finishJob(job.id);
  } catch (e) {
    if (e instanceof Retry) { retryJob(job.id, e.delayMs, e.message); }
    else {
      console.error(`[worker] job ${job.type}#${job.id} falhou:`, e.message);
      if (job.attempts < 3 && job.type !== 'export') retryJob(job.id, 10_000 * job.attempts, e.message);
      else {
        failJob(job.id, e.message);
        if (job.type === 'clip') db.prepare("UPDATE moments SET status='error', error=?, updated_at=? WHERE id=?").run(String(e.message).slice(0, 500), now(), job.ref);
        if (job.type === 'segment' || job.type === 'analyze') db.prepare("UPDATE segments SET status='error', error=? WHERE id=?").run(String(e.message).slice(0, 500), Number(job.ref));
      }
    }
  } finally { running.delete(job.id); }
}

function pump() {
  while (!stopping && running.size < config.workerConcurrency) {
    const job = claimJob(JOB_TYPES);
    if (!job) break;
    runJob(job);
  }
}

function heartbeat() {
  kvSet('worker', { pid: process.pid, at: now(), captures: active.size, jobsRunning: running.size, concurrency: config.workerConcurrency });
}

export function startWorker() {
  requeueStale();
  for (const s of db.prepare("SELECT * FROM streams WHERE desired='run'").all()) killStale(s);
  console.log(`[worker] iniciado (pid ${process.pid}, concorrência ${config.workerConcurrency})`);
  heartbeat();
  setInterval(() => { try { reconcile(); pump(); } catch (e) { console.error('[worker]', e); } }, 1500);
  setInterval(heartbeat, 5000);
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
