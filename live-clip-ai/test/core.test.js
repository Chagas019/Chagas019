import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'liveclip-'));
process.env.DATA_DIR = tmp;
const { audioFeatures, detectAudioEvents, SAMPLE_RATE, wavFromPcm, extractPcm } = await import('../server/lib/audio.js');
const { keptIntervals, mapTime, sanitizeEdit, buildAss, captionLines, renderClip } = await import('../server/lib/media.js');
const { normalizeMoment, heuristicMoments } = await import('../server/lib/analyze.js');
const { detectKind } = await import('../server/lib/sources.js');
const { hashPassword, verifyPassword } = await import('../server/lib/auth.js');

function tone(seconds, loudAt = []) {
  const pcm = new Int16Array(seconds * SAMPLE_RATE);
  for (let i = 0; i < pcm.length; i++) {
    const t = i / SAMPLE_RATE;
    const loud = loudAt.some(([a, b]) => t >= a && t < b);
    pcm[i] = loud ? (Math.random() * 2 - 1) * 26000 : Math.sin(2 * Math.PI * 220 * t) * 1200;
  }
  return pcm;
}

test('detecta evento de ruído forte (aplauso) contra a linha de base da live', () => {
  const f = audioFeatures(tone(60, [[30, 36]]), 100);
  assert.equal(f.length, 120);
  assert.equal(f[0].t, 100);
  const ev = detectAudioEvents(f);
  assert.equal(ev.length, 1);
  assert.ok(ev[0].start >= 129 && ev[0].start <= 131);
  assert.equal(ev[0].type, 'aplauso_ou_comemoracao');
  assert.ok(ev[0].excessDb > 15);
});

test('áudio constante não gera eventos', () => {
  assert.equal(detectAudioEvents(audioFeatures(tone(30))).length, 0);
});

test('heurística marca os cortes como detecção por áudio, sem inventar conteúdo', () => {
  const ev = detectAudioEvents(audioFeatures(tone(60, [[30, 36]])));
  const ms = heuristicMoments({ windowStart: 0, windowEnd: 60, audioEvents: ev, transcriptSegments: [{ start: 28, end: 33, text: 'kkkkk que isso' }], fmt: (s) => `${s}s` });
  assert.equal(ms.length, 1);
  assert.equal(ms[0].category, 'engracado');
  assert.match(ms[0].reason, /Detectado por áudio/);
  assert.ok(ms[0].signals.includes('risada'));
});

test('normalizeMoment limita aos limites da janela e descarta trechos curtos', () => {
  const m = normalizeMoment({ start: -10, end: 40, score: 140, category: 'x', title: 'T' }, 0, 30);
  assert.deepEqual([m.start, m.end, m.score, m.category], [0, 30, 100, 'viral']);
  assert.equal(normalizeMoment({ start: 5, end: 9, score: 80 }, 0, 30), null);
});

test('intervalos mantidos e mapeamento de tempo com trechos removidos', () => {
  const e = sanitizeEdit({ in: 2, out: 20, cuts: [{ start: 5, end: 8 }, { start: 12, end: 13 }] }, 30);
  assert.deepEqual(keptIntervals(e), [[2, 5], [8, 12], [13, 20]]);
  const k = keptIntervals(e);
  assert.equal(mapTime(2, k), 0);
  assert.equal(mapTime(6, k), null);
  assert.equal(mapTime(9, k), 4);
  assert.equal(mapTime(14, k), 8);
});

test('sanitizeEdit rejeita valores inválidos', () => {
  const e = sanitizeEdit({ in: -5, out: 999, format: '4:3', cropX: 3, captions: { color: 'red', font: 'Inter;evil' }, title: { enabled: true, text: 'a'.repeat(500) } }, 40);
  assert.equal(e.in, 0); assert.equal(e.out, 40); assert.equal(e.format, '9:16'); assert.equal(e.cropX, 1);
  assert.equal(e.captions.color, '#FFFFFF'); assert.equal(e.captions.font, 'Interevil'); assert.equal(e.title.text.length, 120);
});

test('legendas ASS: palavras agrupadas, destaque e título', () => {
  const edit = sanitizeEdit({ in: 0, out: 10, captions: { wordsPerLine: 2, uppercase: true }, highlightWords: ['incrível'], title: { enabled: true, text: 'Meu título' } }, 10);
  const words = [{ w: 'isso', s: 1, e: 1.3 }, { w: 'é', s: 1.4, e: 1.5 }, { w: 'incrível!', s: 1.6, e: 2.2 }, { w: 'demais', s: 4, e: 4.5 }];
  const kept = keptIntervals(edit);
  assert.equal(captionLines(words, edit, kept).length, 3);
  const ass = buildAss(edit, words, kept, 1080, 1920, 10);
  assert.match(ass, /PlayResX: 1080/);
  assert.match(ass, /Title,,0,0,0,,Meu título/);
  assert.match(ass, /\{\\c&HF755A8&\}INCRÍVEL!/);
});

test('detecção do tipo de link', () => {
  assert.equal(detectKind('https://www.youtube.com/watch?v=abc'), 'youtube');
  assert.equal(detectKind('https://youtu.be/abc'), 'youtube');
  assert.equal(detectKind('https://www.twitch.tv/canal'), 'twitch');
  assert.equal(detectKind('https://cdn.exemplo.com/live.m3u8'), 'url');
  assert.equal(detectKind('srt://1.2.3.4:9000'), 'url');
  assert.equal(detectKind('file:///etc/passwd'), null);
  assert.equal(detectKind('não é link'), null);
});

test('senha com scrypt', () => {
  const h = hashPassword('segredo123');
  assert.ok(verifyPassword('segredo123', h));
  assert.ok(!verifyPassword('outra', h));
});

test('renderiza MP4 vertical real com FFmpeg (cortes, legendas e título)', { timeout: 120_000 }, async () => {
  const src = path.join(tmp, 'src.mp4');
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc2=size=640x360:rate=30', '-f', 'lavfi', '-i', 'sine=frequency=300',
    '-t', '12', '-c:v', 'libx264', '-preset', 'ultrafast', '-c:a', 'aac', '-shortest', src]);
  const pcm = await extractPcm(src);
  assert.ok(pcm.length > 11 * SAMPLE_RATE);
  assert.ok(wavFromPcm(pcm).length === pcm.length * 2 + 44);
  const edit = sanitizeEdit({ in: 1, out: 11, cuts: [{ start: 4, end: 6 }], format: '9:16', title: { enabled: true, text: 'Teste' } }, 12);
  const out = path.join(tmp, 'out.mp4');
  const r = await renderClip({ source: src, srcW: 640, srcH: 360, edit, words: [{ w: 'olá', s: 2, e: 2.5 }], preset: 'vertical', outFile: out, preview: true });
  assert.equal(r.width, 540); assert.equal(r.height, 960);
  const probe = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=width,height', '-of', 'json', out]).toString());
  assert.ok(Math.abs(Number(probe.format.duration) - 8) < 0.3, `duração ${probe.format.duration}`);
  assert.equal(probe.streams.find((s) => s.width).height, 960);
});
