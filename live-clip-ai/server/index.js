import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pipeline as pump } from 'node:stream/promises';
import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import multipart from '@fastify/multipart';
import fastifyStatic from '@fastify/static';
import { config } from './lib/config.js';
import { db, json, now, enqueue, kvGet } from './lib/db.js';
import { hashPassword, verifyPassword, createSession, userFromToken, destroySession } from './lib/auth.js';
import { integrationStatus } from './lib/integrations.js';
import { detectKind } from './lib/sources.js';
import { getStream, streamDir, wallTime, segmentsFor } from './lib/streams.js';
import { PRESETS, FORMAT_TO_PRESET, sanitizeEdit } from './lib/media.js';
import { wordsForMoment } from './lib/pipeline.js';
import { id as newId } from './lib/util.js';

const app = Fastify({ logger: { level: 'warn' }, bodyLimit: 2 * 1024 * 1024, trustProxy: true });
await app.register(cookie);
await app.register(multipart, { limits: { fileSize: config.maxUploadMb * 1024 * 1024, files: 1 } });
await app.register(fastifyStatic, { root: config.storageDir, serve: false });

const COOKIE = 'lc_session';
const httpError = (code, message) => Object.assign(new Error(message), { statusCode: code });

app.setErrorHandler((err, req, reply) => {
  const code = err.statusCode || 500;
  if (code >= 500) req.log.error(err);
  reply.code(code).send({ error: code >= 500 && !err.expose ? (err.message || 'Erro interno') : err.message });
});

// ---------- Autenticação ----------
app.decorateRequest('user', null);
app.addHook('onRequest', async (req) => {
  req.user = userFromToken(req.cookies[COOKIE]);
});
const auth = async (req) => { if (!req.user) throw httpError(401, 'Faça login para continuar'); };

function setSession(reply, userId) {
  const { token, expires } = createSession(userId);
  reply.setCookie(COOKIE, token, { path: '/', httpOnly: true, sameSite: 'lax', secure: config.secureCookies, expires: new Date(expires) });
}

app.get('/api/health', async () => ({ ok: true, time: now() }));
app.get('/api/auth/config', async () => ({ allowSignup: config.allowSignup, hasUsers: db.prepare('SELECT COUNT(*) n FROM users').get().n > 0 }));

app.post('/api/auth/register', async (req, reply) => {
  const { name, email, password } = req.body || {};
  const hasUsers = db.prepare('SELECT COUNT(*) n FROM users').get().n > 0;
  if (!config.allowSignup && hasUsers) throw httpError(403, 'Cadastro desativado neste servidor');
  if (!name || !email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw httpError(400, 'Informe nome e e-mail válidos');
  if (!password || password.length < 8) throw httpError(400, 'A senha precisa ter pelo menos 8 caracteres');
  if (db.prepare('SELECT 1 FROM users WHERE email=?').get(email.toLowerCase())) throw httpError(409, 'Este e-mail já está cadastrado');
  const uid = newId('u_');
  db.prepare('INSERT INTO users(id,email,name,password_hash,created_at) VALUES(?,?,?,?,?)').run(uid, email.toLowerCase(), String(name).slice(0, 80), hashPassword(password), now());
  setSession(reply, uid);
  return { id: uid, name, email: email.toLowerCase() };
});

app.post('/api/auth/login', async (req, reply) => {
  const { email, password } = req.body || {};
  const u = db.prepare('SELECT * FROM users WHERE email=?').get(String(email || '').toLowerCase());
  if (!u || !verifyPassword(String(password || ''), u.password_hash)) throw httpError(401, 'E-mail ou senha incorretos');
  setSession(reply, u.id);
  return { id: u.id, name: u.name, email: u.email };
});
app.post('/api/auth/logout', async (req, reply) => { destroySession(req.cookies[COOKIE]); reply.clearCookie(COOKIE, { path: '/' }); return { ok: true }; });
app.get('/api/auth/me', { preHandler: auth }, async (req) => req.user);

app.get('/api/integrations', { preHandler: auth }, async (req) => {
  const st = await integrationStatus(req.query.refresh === '1');
  return { ...st, presets: PRESETS };
});

// ---------- Serialização ----------
function workerStatus() {
  const hb = kvGet('worker');
  const alive = !!hb && Date.now() - new Date(hb.value.at).getTime() < 20_000;
  return { alive, ...(hb?.value || {}) };
}

function serializeStream(s) {
  const meta = json(s.meta, {});
  const counts = db.prepare('SELECT COUNT(*) n, SUM(score>=0) m FROM moments WHERE stream_id=?').get(s.id);
  const ready = db.prepare("SELECT COUNT(*) n FROM moments WHERE stream_id=? AND status IN ('ready','approved')").get(s.id).n;
  return {
    id: s.id, kind: s.kind, title: s.title, sourceUrl: s.kind === 'file' ? null : s.source_url, status: s.status, desired: s.desired,
    error: s.error, note: s.note, settings: json(s.settings, {}), startedAt: s.started_at, endedAt: s.ended_at, createdAt: s.created_at,
    capturedS: s.captured_s, analyzedS: s.analyzed_s, topic: s.topic, finalized: !!s.finalized, momentsCount: counts.n, clipsReady: ready,
    previewAt: s.preview_at, platform: meta.platform ? { title: meta.platform.title, channel: meta.platform.channel, isLive: meta.platform.isLive, id: meta.platform.id, webpage: meta.platform.webpage } : null,
    fileName: meta.fileName || null,
    rtmp: s.kind === 'rtmp' ? { url: `rtmp://${config.rtmpPublicHost}:${s.rtmp_port}/live`, key: s.rtmp_key } : null,
  };
}

function serializeMoment(m, stream) {
  const st = stream || getStream(m.stream_id);
  return {
    id: m.id, streamId: m.stream_id, streamTitle: st?.title, startS: m.start_s, endS: m.end_s, duration: +(m.end_s - m.start_s).toFixed(1),
    score: m.score, category: m.category, title: m.title, description: m.description, reason: m.reason,
    signals: json(m.signals, []), keywords: json(m.keywords, []), method: m.method, isTop: !!m.is_top, status: m.status, error: m.error,
    hasClip: !!m.clip_path, clipSrcStart: m.clip_src_start, clipSrcEnd: m.clip_src_end, width: m.width, height: m.height,
    wallStart: st ? wallTime(st, m.start_s) : null, edit: json(m.edit, null), createdAt: m.created_at,
  };
}

function ownStream(req) {
  const s = getStream(req.params.id);
  if (!s || s.user_id !== req.user.id) throw httpError(404, 'Transmissão não encontrada');
  return s;
}
function ownMoment(req) {
  const m = db.prepare('SELECT * FROM moments WHERE id=?').get(req.params.id);
  if (!m || m.user_id !== req.user.id) throw httpError(404, 'Corte não encontrado');
  return m;
}

// ---------- Dashboard ----------
app.get('/api/dashboard', { preHandler: auth }, async (req) => {
  const uid = req.user.id;
  const one = (sql, ...a) => db.prepare(sql).get(uid, ...a);
  const activeStreams = db.prepare("SELECT * FROM streams WHERE user_id=? AND status IN ('live','connecting','waiting','pending') ORDER BY created_at DESC").all(uid);
  const stats = {
    activeStreams: activeStreams.length,
    totalStreams: one('SELECT COUNT(*) n FROM streams WHERE user_id=?').n,
    capturedS: one('SELECT COALESCE(SUM(captured_s),0) t FROM streams WHERE user_id=?').t,
    analyzedS: one('SELECT COALESCE(SUM(analyzed_s),0) t FROM streams WHERE user_id=?').t,
    moments: one('SELECT COUNT(*) n FROM moments WHERE user_id=?').n,
    pendingReview: one("SELECT COUNT(*) n FROM moments WHERE user_id=? AND status='ready'").n,
    approved: one("SELECT COUNT(*) n FROM moments WHERE user_id=? AND status='approved'").n,
    exported: one("SELECT COUNT(DISTINCT moment_id) n FROM exports WHERE user_id=? AND status='ready' AND is_preview=0").n,
    exportFiles: one("SELECT COUNT(*) n FROM exports WHERE user_id=? AND status='ready' AND is_preview=0").n,
  };
  const byCategory = db.prepare('SELECT category, COUNT(*) n FROM moments WHERE user_id=? GROUP BY category').all(uid);
  const scoreBuckets = db.prepare('SELECT MIN(score/10,9) b, COUNT(*) n FROM moments WHERE user_id=? GROUP BY b').all(uid);
  const since = new Date(Date.now() - 13 * 864e5).toISOString().slice(0, 10);
  const daysMoments = db.prepare('SELECT substr(created_at,1,10) d, COUNT(*) n FROM moments WHERE user_id=? AND created_at >= ? GROUP BY d').all(uid, since);
  const daysCaptured = db.prepare(`SELECT substr(s.created_at,1,10) d, SUM(s.end_s - s.start_s) t FROM segments s JOIN streams st ON st.id=s.stream_id
    WHERE st.user_id=? AND s.created_at >= ? GROUP BY d`).all(uid, since);
  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10);
    days.push({ day: d, moments: daysMoments.find((x) => x.d === d)?.n || 0, capturedMin: +((daysCaptured.find((x) => x.d === d)?.t || 0) / 60).toFixed(1) });
  }
  const topMoments = db.prepare("SELECT * FROM moments WHERE user_id=? AND status IN ('ready','approved') ORDER BY score DESC, created_at DESC LIMIT 6").all(uid).map((m) => serializeMoment(m));
  return { worker: workerStatus(), stats, byCategory, scoreBuckets, days, activeStreams: activeStreams.map(serializeStream), topMoments };
});

// ---------- Transmissões ----------
function allocateRtmp() {
  const used = new Set(db.prepare("SELECT rtmp_port p FROM streams WHERE kind='rtmp' AND status NOT IN ('ended','stopped','error')").all().map((r) => r.p));
  for (let p = config.rtmpPortStart; p <= config.rtmpPortEnd; p++) if (!used.has(p)) return p;
  throw httpError(503, 'Todas as portas RTMP estão em uso');
}

function parseSettings(b = {}) {
  return {
    minScore: Math.min(95, Math.max(30, Number(b.minScore) || 60)),
    autoClip: b.autoClip !== false && b.autoClip !== 'false',
    topN: Math.min(50, Math.max(1, Number(b.topN) || 15)),
    language: /^[a-z]{2}$/.test(b.language || '') ? b.language : config.transcriptionLanguage,
  };
}

function insertStream(uid, fields) {
  const sid = newId('s_');
  db.prepare(`INSERT INTO streams(id,user_id,kind,source_url,title,status,desired,rights_confirmed,settings,meta,rtmp_port,rtmp_key,created_at,updated_at)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(sid, uid, fields.kind, fields.sourceUrl || null, fields.title, 'pending', 'run', 1,
    JSON.stringify(fields.settings), JSON.stringify(fields.meta || {}), fields.rtmpPort || null, fields.rtmpKey || null, now(), now());
  return getStream(sid);
}

app.post('/api/streams', { preHandler: auth }, async (req) => {
  const b = req.body || {};
  if (!b.rightsConfirmed) throw httpError(400, 'Confirme que você é o titular da transmissão ou tem autorização para processá-la.');
  const integ = await integrationStatus();
  let kind = b.kind;
  if (kind !== 'rtmp') {
    if (!b.url) throw httpError(400, 'Informe o link da transmissão');
    const detected = detectKind(String(b.url).trim());
    if (!detected) throw httpError(400, 'Link inválido. Use YouTube, Twitch, HLS (.m3u8), MP4, RTMP, SRT ou RTSP.');
    kind = detected;
  }
  if (!integ.ok[kind]) {
    const it = integ.items.find((i) => i.id === kind);
    throw httpError(412, `Integração "${it?.name || kind}" não está ativa: ${it?.fix || ''}`);
  }
  const settings = parseSettings(b.settings);
  const title = String(b.title || '').trim().slice(0, 140);
  if (kind === 'rtmp') {
    const s = insertStream(req.user.id, { kind, title: title || 'Transmissão própria (RTMP)', settings, rtmpPort: allocateRtmp(), rtmpKey: crypto.randomBytes(12).toString('hex') });
    return serializeStream(s);
  }
  const s = insertStream(req.user.id, { kind, sourceUrl: String(b.url).trim(), title: title || (kind === 'youtube' ? 'Live do YouTube' : kind === 'twitch' ? 'Live da Twitch' : 'Fonte de vídeo'), settings });
  return serializeStream(s);
});

app.post('/api/streams/upload', { preHandler: auth }, async (req) => {
  const integ = await integrationStatus();
  if (!integ.ok.file) throw httpError(412, 'FFmpeg não está disponível no servidor');
  const part = await req.file();
  if (!part) throw httpError(400, 'Envie um arquivo de vídeo');
  const fields = Object.fromEntries(Object.entries(part.fields).filter(([, v]) => v && v.value !== undefined).map(([k, v]) => [k, v.value]));
  if (fields.rightsConfirmed !== 'true') throw httpError(400, 'Confirme que você tem direito de processar este vídeo.');
  const ext = (path.extname(part.filename || '').toLowerCase().match(/^\.(mp4|mov|mkv|webm|flv|ts|m4v|avi)$/) || [''])[0];
  if (!ext) throw httpError(400, 'Formato não suportado. Use MP4, MOV, MKV, WEBM, FLV, TS ou AVI.');
  const dir = path.join(config.storageDir, 'uploads');
  fs.mkdirSync(dir, { recursive: true });
  const dest = path.join(dir, newId('f_') + ext);
  await pump(part.file, fs.createWriteStream(dest));
  if (part.file.truncated) { fs.rmSync(dest, { force: true }); throw httpError(413, `Arquivo maior que ${config.maxUploadMb} MB`); }
  const s = insertStream(req.user.id, {
    kind: 'file', sourceUrl: dest, title: String(fields.title || part.filename || 'Gravação').slice(0, 140),
    settings: parseSettings({ minScore: fields.minScore, topN: fields.topN, autoClip: fields.autoClip, language: fields.language }),
    meta: { fileName: part.filename },
  });
  return serializeStream(s);
});

app.get('/api/streams', { preHandler: auth }, async (req) => {
  return db.prepare('SELECT * FROM streams WHERE user_id=? ORDER BY created_at DESC').all(req.user.id).map(serializeStream);
});

app.get('/api/streams/:id', { preHandler: auth }, async (req) => {
  const s = ownStream(req);
  const segs = db.prepare('SELECT id, start_s, end_s, status, features, transcript, error FROM segments WHERE stream_id=? ORDER BY start_s DESC LIMIT 12').all(s.id);
  const segCounts = db.prepare('SELECT status, COUNT(*) n FROM segments WHERE stream_id=? GROUP BY status').all(s.id);
  const queue = db.prepare(`SELECT j.type, COUNT(*) n FROM jobs j LEFT JOIN segments sg ON j.type IN ('segment','analyze') AND sg.id = CAST(j.ref AS INTEGER)
    LEFT JOIN moments m ON j.type='clip' AND m.id=j.ref
    WHERE j.status IN ('queued','running') AND (sg.stream_id=? OR m.stream_id=? OR (j.type='finalize' AND j.ref=?)) GROUP BY j.type`).all(s.id, s.id, s.id);
  // Nível de áudio real dos últimos minutos (1 ponto por segundo)
  const level = [];
  for (const sg of [...segs].reverse()) {
    const f = json(sg.features, []);
    for (let i = 0; i < f.length; i += 2) level.push({ t: f[i].t, db: Math.max(f[i].db, f[i + 1]?.db ?? -90) });
  }
  const transcript = [...segs].reverse().flatMap((sg) => json(sg.transcript, null)?.segments || []).slice(-12);
  const moments = db.prepare('SELECT * FROM moments WHERE stream_id=? ORDER BY start_s DESC').all(s.id).map((m) => serializeMoment(m, s));
  return { stream: serializeStream(s), worker: workerStatus(), segCounts, queue, level: level.slice(-300), transcript, moments, integrations: (await integrationStatus()).ok };
});

app.get('/api/streams/:id/preview.jpg', { preHandler: auth }, async (req, reply) => {
  const s = ownStream(req);
  const f = path.join(streamDir(s.id), 'preview.jpg');
  if (!fs.existsSync(f)) throw httpError(404, 'Prévia ainda não disponível');
  reply.header('Cache-Control', 'no-store');
  return reply.sendFile(path.relative(config.storageDir, f));
});

app.post('/api/streams/:id/stop', { preHandler: auth }, async (req) => {
  const s = ownStream(req);
  db.prepare("UPDATE streams SET desired='stop', updated_at=? WHERE id=?").run(now(), s.id);
  if (['pending', 'connecting', 'waiting', 'error'].includes(s.status)) {
    db.prepare("UPDATE streams SET status='stopped', ended_at=?, note='Monitoramento encerrado pelo usuário.' WHERE id=? AND status != 'live'").run(now(), s.id);
    enqueue('finalize', s.id, {}, 3000);
  }
  return serializeStream(getStream(s.id));
});

app.post('/api/streams/:id/export-top', { preHandler: auth }, async (req) => {
  const s = ownStream(req);
  const preset = PRESETS[req.body?.preset] ? req.body.preset : 'vertical';
  const top = db.prepare("SELECT * FROM moments WHERE stream_id=? AND is_top=1 AND clip_path IS NOT NULL AND status != 'rejected'").all(s.id);
  const ids = top.map((m) => createExport(m, preset, false, json(m.edit, {})));
  return { queued: ids.length };
});

app.delete('/api/streams/:id', { preHandler: auth }, async (req) => {
  const s = ownStream(req);
  if (['live', 'connecting', 'waiting', 'pending'].includes(s.status)) throw httpError(409, 'Pare o monitoramento antes de excluir');
  const moments = db.prepare('SELECT id FROM moments WHERE stream_id=?').all(s.id);
  for (const m of moments) {
    fs.rmSync(path.join(config.storageDir, 'clips', m.id), { recursive: true, force: true });
    fs.rmSync(path.join(config.storageDir, 'exports', m.id), { recursive: true, force: true });
  }
  fs.rmSync(streamDir(s.id), { recursive: true, force: true });
  if (s.kind === 'file' && s.source_url?.startsWith(config.storageDir)) fs.rmSync(s.source_url, { force: true });
  db.prepare('DELETE FROM streams WHERE id=?').run(s.id);
  return { ok: true };
});

// ---------- Cortes ----------
app.get('/api/moments', { preHandler: auth }, async (req) => {
  const { stream, sort = 'viral', status, top } = req.query;
  const where = ['m.user_id = ?']; const args = [req.user.id];
  if (stream) { where.push('m.stream_id = ?'); args.push(stream); }
  if (status) { where.push('m.status = ?'); args.push(status); } else where.push("m.status != 'rejected'");
  if (top === '1') where.push('m.is_top = 1');
  if (['emocionante', 'engracado', 'impactante'].includes(sort)) { where.push('m.category = ?'); args.push(sort); }
  const order = sort === 'recent' ? 'm.created_at DESC' : 'm.score DESC, m.created_at DESC';
  const rows = db.prepare(`SELECT m.* FROM moments m WHERE ${where.join(' AND ')} ORDER BY ${order} LIMIT 300`).all(...args);
  const cache = new Map();
  return rows.map((m) => { if (!cache.has(m.stream_id)) cache.set(m.stream_id, getStream(m.stream_id)); return serializeMoment(m, cache.get(m.stream_id)); });
});

app.get('/api/moments/:id', { preHandler: auth }, async (req) => {
  const m = ownMoment(req);
  const exports = db.prepare('SELECT * FROM exports WHERE moment_id=? ORDER BY created_at DESC LIMIT 20').all(m.id).map(serializeExport);
  return { moment: serializeMoment(m), words: m.clip_path ? wordsForMoment(m) : [], exports };
});

app.patch('/api/moments/:id', { preHandler: auth }, async (req) => {
  const m = ownMoment(req);
  const b = req.body || {};
  if (b.edit) {
    if (!m.clip_path) throw httpError(409, 'O vídeo do corte ainda está sendo gerado');
    const edit = sanitizeEdit(b.edit, m.clip_src_end - m.clip_src_start);
    db.prepare('UPDATE moments SET edit=?, updated_at=? WHERE id=?').run(JSON.stringify(edit), now(), m.id);
  }
  if (b.status && ['approved', 'rejected', 'ready'].includes(b.status)) {
    if (b.status !== 'rejected' && !m.clip_path) throw httpError(409, 'O vídeo do corte ainda não foi gerado');
    db.prepare('UPDATE moments SET status=?, updated_at=? WHERE id=?').run(b.status, now(), m.id);
  }
  if (typeof b.title === 'string' && b.title.trim()) db.prepare('UPDATE moments SET title=?, updated_at=? WHERE id=?').run(b.title.trim().slice(0, 90), now(), m.id);
  return serializeMoment(db.prepare('SELECT * FROM moments WHERE id=?').get(m.id));
});

app.post('/api/moments/:id/clip', { preHandler: auth }, async (req) => {
  const m = ownMoment(req);
  if (m.clip_path) return serializeMoment(m);
  const pending = db.prepare("SELECT 1 FROM jobs WHERE type='clip' AND ref=? AND status IN ('queued','running')").get(m.id);
  if (!pending) enqueue('clip', m.id);
  db.prepare("UPDATE moments SET status='processing', error=NULL, updated_at=? WHERE id=?").run(now(), m.id);
  return serializeMoment(db.prepare('SELECT * FROM moments WHERE id=?').get(m.id));
});

function serializeExport(e) {
  return { id: e.id, preset: e.preset, label: PRESETS[e.preset]?.label, width: e.width, height: e.height, isPreview: !!e.is_preview, status: e.status, bytes: e.bytes, error: e.error, createdAt: e.created_at, finishedAt: e.finished_at };
}

function createExport(m, preset, preview, edit) {
  const eid = newId('e_');
  const p = PRESETS[preset];
  db.prepare('INSERT INTO exports(id,moment_id,user_id,preset,width,height,is_preview,status,edit,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)')
    .run(eid, m.id, m.user_id, preset, p.width, p.height, preview ? 1 : 0, 'queued', JSON.stringify(edit), now());
  enqueue('export', eid);
  return eid;
}

app.post('/api/moments/:id/render', { preHandler: auth }, async (req) => {
  const m = ownMoment(req);
  if (!m.clip_path) throw httpError(409, 'O vídeo do corte ainda não foi gerado');
  const b = req.body || {};
  const edit = sanitizeEdit(b.edit || json(m.edit, {}), m.clip_src_end - m.clip_src_start);
  const preset = PRESETS[b.preset] ? b.preset : FORMAT_TO_PRESET[edit.format] || 'vertical';
  if (b.edit) db.prepare('UPDATE moments SET edit=?, updated_at=? WHERE id=?').run(JSON.stringify(edit), now(), m.id);
  const eid = createExport(m, preset, !!b.preview, edit);
  return serializeExport(db.prepare('SELECT * FROM exports WHERE id=?').get(eid));
});

app.get('/api/exports/:id', { preHandler: auth }, async (req) => {
  const e = db.prepare('SELECT * FROM exports WHERE id=? AND user_id=?').get(req.params.id, req.user.id);
  if (!e) throw httpError(404, 'Exportação não encontrada');
  return serializeExport(e);
});

app.get('/api/exports/:id/file', { preHandler: auth }, async (req, reply) => {
  const e = db.prepare('SELECT * FROM exports WHERE id=? AND user_id=?').get(req.params.id, req.user.id);
  if (!e || e.status !== 'ready') throw httpError(404, 'Arquivo não disponível');
  if (req.query.download === '1') {
    const m = db.prepare('SELECT title FROM moments WHERE id=?').get(e.moment_id);
    const name = `${(m?.title || 'corte').normalize('NFD').replace(/[^\w\- ]/g, '').trim().replace(/\s+/g, '-').slice(0, 60) || 'corte'}-${e.width}x${e.height}.mp4`;
    reply.header('Content-Disposition', `attachment; filename="${name}"`);
  }
  return reply.sendFile(e.path);
});

app.get('/api/moments/:id/source.mp4', { preHandler: auth }, async (req, reply) => {
  const m = ownMoment(req);
  if (!m.clip_path) throw httpError(404, 'Vídeo ainda não gerado');
  return reply.sendFile(m.clip_path);
});
app.get('/api/moments/:id/thumb.jpg', { preHandler: auth }, async (req, reply) => {
  const m = ownMoment(req);
  if (!m.thumb_path) throw httpError(404, 'Thumbnail ainda não gerada');
  reply.header('Cache-Control', 'private, max-age=3600');
  return reply.sendFile(m.thumb_path);
});

// ---------- Frontend (build do React) ----------
if (fs.existsSync(config.webDist)) {
  await app.register(fastifyStatic, { root: config.webDist, prefix: '/', decorateReply: false });
  app.setNotFoundHandler((req, reply) => {
    if (req.url.startsWith('/api/')) return reply.code(404).send({ error: 'Rota não encontrada' });
    return reply.type('text/html').send(fs.readFileSync(path.join(config.webDist, 'index.html')));
  });
}

await app.listen({ port: config.port, host: config.host });
console.log(`[api] LIVE CLIP AI em http://localhost:${config.port}`);
