import { config } from './config.js';
import { run } from './util.js';

export const SAMPLE_RATE = 16000;
export const FRAME_S = 0.5; // resolução das métricas de áudio

// Extrai áudio mono 16 kHz PCM s16le de um arquivo.
export async function extractPcm(file, { start, duration } = {}) {
  const args = ['-hide_banner', '-loglevel', 'error', '-nostdin'];
  if (start != null) args.push('-ss', String(start));
  args.push('-i', file);
  if (duration != null) args.push('-t', String(duration));
  args.push('-vn', '-ac', '1', '-ar', String(SAMPLE_RATE), '-f', 's16le', '-');
  const r = await run(config.ffmpeg, args, { encoding: null, timeoutMs: 120_000 });
  const buf = r.stdout;
  return new Int16Array(buf.buffer, buf.byteOffset, Math.floor(buf.length / 2));
}

export function wavFromPcm(pcm) {
  const dataLen = pcm.length * 2;
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + dataLen, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(SAMPLE_RATE, 24);
  h.writeUInt32LE(SAMPLE_RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(dataLen, 40);
  return Buffer.concat([h, Buffer.from(pcm.buffer, pcm.byteOffset, dataLen)]);
}

// FFT radix-2 in-place (re, im).
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len; const wr = Math.cos(ang); const wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const ar = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci;
        const ai = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
        re[i + k + len / 2] = re[i + k] - ar; im[i + k + len / 2] = im[i + k] - ai;
        re[i + k] += ar; im[i + k] += ai;
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
      }
    }
  }
}

// Métricas por janela de 0,5 s:
//  db   — intensidade (RMS em dBFS)
//  flat — planicidade espectral (0..1): alta em ruído largo como aplausos/gritos de torcida
//  zcr  — taxa de cruzamento por zero (ajuda a separar voz de ruído)
export function audioFeatures(pcm, offsetS = 0) {
  const frame = Math.round(SAMPLE_RATE * FRAME_S);
  const N = 1024;
  const out = [];
  for (let start = 0; start + frame <= pcm.length; start += frame) {
    let sum = 0, zc = 0;
    for (let i = start; i < start + frame; i++) {
      const v = pcm[i] / 32768; sum += v * v;
      if (i > start && (pcm[i] >= 0) !== (pcm[i - 1] >= 0)) zc++;
    }
    const rms = Math.sqrt(sum / frame);
    const db = rms > 0 ? Math.max(-90, 20 * Math.log10(rms)) : -90;
    // planicidade espectral em uma janela central de 1024 amostras (100 Hz – 7 kHz)
    const c = start + Math.floor((frame - N) / 2);
    const re = new Float64Array(N); const im = new Float64Array(N);
    for (let i = 0; i < N; i++) re[i] = (pcm[c + i] / 32768) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1)));
    fft(re, im);
    let logSum = 0, linSum = 0, cnt = 0;
    const lo = Math.floor((100 / SAMPLE_RATE) * N), hi = Math.floor((7000 / SAMPLE_RATE) * N);
    for (let k = lo; k < hi; k++) { const p = re[k] * re[k] + im[k] * im[k] + 1e-12; logSum += Math.log(p); linSum += p; cnt++; }
    const flat = Math.exp(logSum / cnt) / (linSum / cnt);
    out.push({ t: +(offsetS + start / SAMPLE_RATE).toFixed(2), db: +db.toFixed(1), flat: +flat.toFixed(3), zcr: +(zc / frame).toFixed(3) });
  }
  return out;
}

const median = (arr) => { if (!arr.length) return -60; const s = [...arr].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };

// Detecta eventos sonoros relevantes comparando com a linha de base da própria live.
// Retorna eventos REAIS medidos no áudio; não interpreta conteúdo.
export function detectAudioEvents(features, baselineFeatures = features) {
  const voiced = baselineFeatures.filter((f) => f.db > -60).map((f) => f.db);
  const base = median(voiced.length ? voiced : baselineFeatures.map((f) => f.db));
  const smooth = features.map((f, i) => {
    const w = features.slice(Math.max(0, i - 2), i + 3);
    return { ...f, sdb: w.reduce((a, b) => a + b.db, 0) / w.length, sflat: w.reduce((a, b) => a + b.flat, 0) / w.length };
  });
  const events = [];
  let cur = null;
  for (const f of smooth) {
    const excess = f.sdb - base;
    if (excess >= 6) {
      if (!cur) cur = { start: f.t, end: f.t + FRAME_S, peakDb: f.sdb, peakT: f.t, excessMax: excess, flatSum: 0, n: 0 };
      cur.end = f.t + FRAME_S; cur.n++; cur.flatSum += f.sflat;
      if (f.sdb > cur.peakDb) { cur.peakDb = f.sdb; cur.peakT = f.t; cur.excessMax = excess; }
    } else if (cur) { events.push(cur); cur = null; }
  }
  if (cur) events.push(cur);
  return events
    .map((e) => {
      const dur = e.end - e.start; const flat = e.flatSum / e.n;
      const type = flat > 0.25 && dur >= 2 ? 'aplauso_ou_comemoracao' : dur >= 3 ? 'intensidade_sustentada' : 'pico_sonoro';
      return { start: +e.start.toFixed(1), end: +e.end.toFixed(1), peakT: e.peakT, excessDb: +e.excessMax.toFixed(1), duration: +dur.toFixed(1), flatness: +flat.toFixed(2), type, baselineDb: +base.toFixed(1) };
    })
    .filter((e) => e.duration >= 1);
}
