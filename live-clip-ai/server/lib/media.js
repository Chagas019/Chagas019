import fs from 'node:fs';
import path from 'node:path';
import { config } from './config.js';
import { run, clamp } from './util.js';

export const PRESETS = {
  vertical: { label: 'TikTok · Reels · Shorts (1080x1920)', width: 1080, height: 1920, format: '9:16' },
  horizontal: { label: 'YouTube (1920x1080)', width: 1920, height: 1080, format: '16:9' },
  square: { label: 'Quadrado (1080x1080)', width: 1080, height: 1080, format: '1:1' },
};
export const FORMAT_TO_PRESET = { '9:16': 'vertical', '16:9': 'horizontal', '1:1': 'square' };

// Recorta [start, end] (tempo absoluto da live) a partir dos segmentos gravados.
export async function extractFromSegments(segments, start, end, outFile) {
  const used = segments.filter((s) => s.end_s > start && s.start_s < end).sort((a, b) => a.start_s - b.start_s);
  if (!used.length) throw new Error('Nenhum segmento gravado cobre este intervalo');
  const listFile = outFile + '.txt';
  fs.writeFileSync(listFile, used.map((s) => `file '${s.path.replace(/'/g, "'\\''")}'\nduration ${(s.end_s - s.start_s).toFixed(3)}`).join('\n') + '\n');
  const ss = Math.max(0, start - used[0].start_s);
  try {
    await run(config.ffmpeg, ['-hide_banner', '-loglevel', 'error', '-nostdin', '-y', '-f', 'concat', '-safe', '0', '-i', listFile,
      '-ss', ss.toFixed(3), '-t', (end - start).toFixed(3),
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', outFile],
    { timeoutMs: 15 * 60_000 });
  } finally { fs.rmSync(listFile, { force: true }); }
}

export async function thumbnail(videoFile, atS, outFile) {
  await run(config.ffmpeg, ['-hide_banner', '-loglevel', 'error', '-nostdin', '-y', '-ss', String(Math.max(0, atS)), '-i', videoFile,
    '-frames:v', '1', '-vf', 'scale=640:-2', '-q:v', '4', outFile], { timeoutMs: 60_000 });
}

export async function videoSize(file) {
  const r = await run(config.ffprobe, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', file], { timeoutMs: 30_000 });
  const j = JSON.parse(r.stdout);
  return { width: j.streams?.[0]?.width || 0, height: j.streams?.[0]?.height || 0, duration: Number(j.format?.duration) || 0 };
}

// ---------- Edição ----------

export function defaultEdit(moment, clipSrcStart) {
  return {
    in: +(moment.start_s - clipSrcStart).toFixed(2),
    out: +(moment.end_s - clipSrcStart).toFixed(2),
    cuts: [],
    format: '9:16',
    cropX: 0.5,
    captions: { enabled: true, font: 'Inter', size: 84, color: '#FFFFFF', highlightColor: '#A855F7', outline: '#000000', position: 'bottom', uppercase: true, wordsPerLine: 3 },
    highlightWords: (JSON.parse(moment.keywords || '[]') || []).slice(0, 6),
    title: { enabled: true, text: moment.title, color: '#FFFFFF', background: '#7C3AED' },
  };
}

export function sanitizeEdit(e, duration) {
  const inS = clamp(Number(e.in) || 0, 0, duration);
  const outS = clamp(Number(e.out) || duration, inS + 1, duration);
  const cuts = (Array.isArray(e.cuts) ? e.cuts : [])
    .map((c) => ({ start: clamp(Number(c.start), inS, outS), end: clamp(Number(c.end), inS, outS) }))
    .filter((c) => c.end - c.start >= 0.2)
    .sort((a, b) => a.start - b.start);
  const color = (v, d) => (/^#[0-9a-f]{6}$/i.test(v || '') ? v : d);
  const cap = e.captions || {};
  return {
    in: +inS.toFixed(2), out: +outS.toFixed(2), cuts,
    format: ['9:16', '16:9', '1:1'].includes(e.format) ? e.format : '9:16',
    cropX: clamp(Number(e.cropX ?? 0.5), 0, 1),
    captions: {
      enabled: cap.enabled !== false,
      font: String(cap.font || 'Inter').replace(/[^\w \-]/g, '').slice(0, 60) || 'Inter',
      size: clamp(Number(cap.size) || 72, 24, 160),
      color: color(cap.color, '#FFFFFF'), highlightColor: color(cap.highlightColor, '#A855F7'), outline: color(cap.outline, '#000000'),
      position: ['bottom', 'middle', 'top'].includes(cap.position) ? cap.position : 'bottom',
      uppercase: !!cap.uppercase,
      wordsPerLine: clamp(Number(cap.wordsPerLine) || 3, 1, 8),
    },
    highlightWords: (Array.isArray(e.highlightWords) ? e.highlightWords : []).map((w) => String(w).slice(0, 40)).slice(0, 30),
    title: {
      enabled: !!e.title?.enabled,
      text: String(e.title?.text || '').slice(0, 120),
      color: color(e.title?.color, '#FFFFFF'), background: color(e.title?.background, '#7C3AED'),
    },
  };
}

// Intervalos mantidos (relativos ao arquivo do corte) = [in,out] menos os trechos removidos.
export function keptIntervals(edit) {
  const out = []; let cur = edit.in;
  for (const c of edit.cuts) {
    if (c.start > cur) out.push([cur, c.start]);
    cur = Math.max(cur, c.end);
  }
  if (edit.out > cur) out.push([cur, edit.out]);
  return out.filter(([a, b]) => b - a >= 0.1);
}

// Converte tempo do arquivo-fonte para tempo do vídeo final (ou null se cortado).
export function mapTime(t, kept) {
  let acc = 0;
  for (const [a, b] of kept) {
    if (t >= a && t <= b) return acc + (t - a);
    acc += b - a;
  }
  return null;
}

const assTime = (t) => {
  t = Math.max(0, t);
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = Math.floor(t % 60), cs = Math.floor((t % 1) * 100);
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
};
const assColor = (hex) => { const h = hex.replace('#', ''); return `&H00${h.slice(4, 6)}${h.slice(2, 4)}${h.slice(0, 2)}`.toUpperCase(); };
const assInline = (hex) => { const h = hex.replace('#', ''); return `&H${h.slice(4, 6)}${h.slice(2, 4)}${h.slice(0, 2)}&`.toUpperCase(); };
const assEsc = (s) => String(s).replace(/\\/g, '').replace(/[{}]/g, '').replace(/\n/g, ' ');
const norm = (w) => w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]/gu, '');

// Agrupa palavras (com tempos relativos ao vídeo final) em linhas de legenda.
export function captionLines(words, edit, kept) {
  const mapped = [];
  for (const w of words) {
    const s = mapTime(w.s, kept); const e = mapTime(Math.min(w.e, w.s + 2), kept);
    if (s == null) continue;
    mapped.push({ w: w.w, s, e: e ?? s + 0.3 });
  }
  const lines = []; let cur = [];
  for (const w of mapped) {
    const gap = cur.length ? w.s - cur[cur.length - 1].e : 0;
    if (cur.length >= edit.captions.wordsPerLine || gap > 0.8 || /[.!?]$/.test(cur[cur.length - 1]?.w || '')) {
      if (cur.length) lines.push(cur); cur = [];
    }
    cur.push(w);
  }
  if (cur.length) lines.push(cur);
  return lines.map((ws, i) => ({ words: ws, start: ws[0].s, end: Math.min(ws[ws.length - 1].e + 0.15, lines[i + 1]?.[0]?.s ?? Infinity) }));
}

export function buildAss(edit, words, kept, W, H, totalDur) {
  const cap = edit.captions;
  const scale = W / 1080;
  const fontSize = Math.round(cap.size * scale * (edit.format === '16:9' ? 0.75 : 1));
  const align = cap.position === 'top' ? 8 : cap.position === 'middle' ? 5 : 2;
  const marginV = Math.round(H * (cap.position === 'bottom' ? (edit.format === '9:16' ? 0.2 : 0.08) : cap.position === 'top' ? (edit.title.enabled ? 0.17 : 0.07) : 0));
  const titleMarginV = Math.round(H * (edit.format === '9:16' ? 0.085 : 0.045));
  const titleSize = Math.round((edit.format === '16:9' ? 54 : 64) * scale);
  const hl = new Set(edit.highlightWords.map(norm).filter(Boolean));
  const lines = [
    '[Script Info]', 'ScriptType: v4.00+', `PlayResX: ${W}`, `PlayResY: ${H}`, 'WrapStyle: 0', 'ScaledBorderAndShadow: yes', '',
    '[V4+ Styles]',
    'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
    `Style: Cap,${cap.font},${fontSize},${assColor(cap.color)},${assColor(cap.color)},${assColor(cap.outline)},&H80000000,-1,0,0,0,100,100,0,0,1,${Math.max(2, Math.round(fontSize / 14))},2,${align},${Math.round(60 * scale)},${Math.round(60 * scale)},${marginV},1`,
    `Style: Title,${cap.font},${titleSize},${assColor(edit.title.color)},${assColor(edit.title.color)},${assColor(edit.title.background)},${assColor(edit.title.background)},-1,0,0,0,100,100,0,0,3,${Math.round(18 * scale)},0,8,${Math.round(70 * scale)},${Math.round(70 * scale)},${titleMarginV},1`,
    '', '[Events]', 'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text',
  ];
  if (edit.title.enabled && edit.title.text) {
    lines.push(`Dialogue: 1,${assTime(0)},${assTime(totalDur)},Title,,0,0,0,,${assEsc(edit.title.text)}`);
  }
  if (cap.enabled) {
    for (const line of captionLines(words, edit, kept)) {
      // Cada palavra "acende" quando é falada (efeito karaokê) e palavras importantes ficam com a cor de destaque.
      for (let i = 0; i < line.words.length; i++) {
        const segStart = i === 0 ? line.start : line.words[i].s;
        const segEnd = i === line.words.length - 1 ? line.end : line.words[i + 1].s;
        if (segEnd - segStart < 0.02) continue;
        const text = line.words.map((w, j) => {
          let t = assEsc(cap.uppercase ? w.w.toUpperCase() : w.w);
          const important = hl.has(norm(w.w));
          if (important) t = `{\\c${assInline(cap.highlightColor)}}${t}{\\c${assInline(cap.color)}}`;
          if (j === i) t = `{\\fscx112\\fscy112}${t}{\\fscx100\\fscy100}`;
          return t;
        }).join(' ');
        lines.push(`Dialogue: 0,${assTime(segStart)},${assTime(segEnd)},Cap,,0,0,0,,${text}`);
      }
    }
  }
  return lines.join('\n') + '\n';
}

function cropFilter(srcW, srcH, W, H, cropX) {
  const target = W / H; const src = srcW / srcH;
  if (Math.abs(src - target) < 0.01) return `scale=${W}:${H}`;
  if (src > target) {
    // fonte mais larga: recorta a largura (enquadramento horizontal escolhido pelo usuário)
    const cw = Math.round(srcH * target / 2) * 2;
    const x = Math.round((srcW - cw) * cropX);
    return `crop=${cw}:${srcH}:${x}:0,scale=${W}:${H}`;
  }
  // fonte mais alta que o destino: centraliza com fundo desfocado não é necessário — usa barras
  return `scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=black`;
}

// Renderiza o corte final com FFmpeg: trechos mantidos, enquadramento, legendas (ASS) e título.
export async function renderClip({ source, srcW, srcH, edit, words, preset, outFile, preview = false, fontsDir }) {
  const p = PRESETS[preset];
  const scaleDown = preview ? 0.5 : 1;
  const W = Math.round(p.width * scaleDown / 2) * 2; const H = Math.round(p.height * scaleDown / 2) * 2;
  const e = { ...edit, format: p.format };
  const kept = keptIntervals(e);
  if (!kept.length) throw new Error('Nada para renderizar: todos os trechos foram removidos');
  const total = kept.reduce((a, [x, y]) => a + (y - x), 0);
  const assFile = outFile + '.ass';
  fs.writeFileSync(assFile, buildAss(e, words, kept, W, H, total));

  const parts = []; const labels = [];
  kept.forEach(([a, b], i) => {
    parts.push(`[0:v]trim=start=${a.toFixed(3)}:end=${b.toFixed(3)},setpts=PTS-STARTPTS[v${i}]`);
    parts.push(`[0:a]atrim=start=${a.toFixed(3)}:end=${b.toFixed(3)},asetpts=PTS-STARTPTS[a${i}]`);
    labels.push(`[v${i}][a${i}]`);
  });
  const assPath = assFile.replace(/\\/g, '/').replace(/:/g, '\\:').replace(/'/g, "\\'");
  const fd = fontsDir ? `:fontsdir='${fontsDir.replace(/:/g, '\\:')}'` : '';
  parts.push(`${labels.join('')}concat=n=${kept.length}:v=1:a=1[vc][ac]`);
  parts.push(`[vc]${cropFilter(srcW, srcH, W, H, e.cropX)},setsar=1,ass='${assPath}'${fd}[vout]`);
  try {
    await run(config.ffmpeg, ['-hide_banner', '-loglevel', 'error', '-nostdin', '-y', '-i', source,
      '-filter_complex', parts.join(';'), '-map', '[vout]', '-map', '[ac]',
      '-c:v', 'libx264', '-preset', preview ? 'ultrafast' : 'medium', '-crf', preview ? '28' : '19', '-pix_fmt', 'yuv420p', '-r', '30',
      '-c:a', 'aac', '-b:a', preview ? '96k' : '192k', '-movflags', '+faststart', outFile], { timeoutMs: 30 * 60_000 });
  } finally { fs.rmSync(assFile, { force: true }); }
  return { width: W, height: H, duration: total, bytes: fs.statSync(outFile).size };
}

export const storagePath = (...p) => path.join(config.storageDir, ...p);
