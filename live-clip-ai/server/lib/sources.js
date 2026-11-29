import { config } from './config.js';
import { run } from './util.js';
import { ytdlpAccessArgs } from './ytaccess.js';

export function detectKind(url) {
  try {
    const u = new URL(url);
    const h = u.hostname.replace(/^www\.|^m\./, '');
    if (['youtube.com', 'youtu.be', 'music.youtube.com'].includes(h)) return 'youtube';
    if (h === 'twitch.tv' || h.endsWith('.twitch.tv')) return 'twitch';
    if (['http:', 'https:', 'rtmp:', 'rtmps:', 'srt:', 'rtsp:'].includes(u.protocol)) return 'url';
  } catch { /* inválido */ }
  return null;
}

// YouTube exige um interpretador JavaScript; usamos o próprio Node.js do servidor.
const YTDLP_BASE = ['--no-warnings', '--js-runtimes', 'node'];
const BLOCKED_AVAILABILITY = new Set(['private', 'premium_only', 'subscriber_only', 'needs_auth']);

// Consulta metadados públicos (título, se está ao vivo) sem baixar nada.
export async function inspectPlatform(url) {
  const r = await run(config.ytdlp, ['-J', '--no-playlist', ...YTDLP_BASE, ...(await ytdlpAccessArgs()), '--skip-download', url], { timeoutMs: 60_000 });
  const info = JSON.parse(r.stdout);
  if (info.availability && BLOCKED_AVAILABILITY.has(info.availability)) {
    throw new Error(`Esta transmissão não é pública (${info.availability}). Conteúdo privado ou restrito não é capturado.`);
  }
  return {
    title: info.title || info.fulltitle || 'Transmissão',
    isLive: !!info.is_live,
    liveStatus: info.live_status || null,
    channel: info.channel || info.uploader || null,
    thumbnail: info.thumbnail || null,
    duration: info.duration || null,
    webpage: info.webpage_url || url,
    id: info.id,
  };
}

// Resolve o endereço da mídia (manifesto HLS) para o FFmpeg ler.
export async function resolveMediaUrl(url) {
  const r = await run(config.ytdlp, ['-g', '--no-playlist', ...YTDLP_BASE, ...(await ytdlpAccessArgs()), '-f', `best[height<=${config.maxCaptureHeight}]/best`, url], { timeoutMs: 60_000 });
  const lines = r.stdout.trim().split('\n').filter(Boolean);
  if (!lines.length) throw new Error('yt-dlp não retornou endereço de mídia');
  // Se vierem vídeo e áudio separados, usamos ambos
  return lines.slice(0, 2);
}

export async function probe(input, timeoutMs = 30_000, extra = []) {
  const net = /^(https?|rtmps?|srt|rtsp):/i.test(input) ? ['-rw_timeout', '15000000', ...extra] : [];
  const r = await run(config.ffprobe, ['-v', 'error', ...net, '-show_entries', 'format=duration,format_name:stream=codec_type,width,height,codec_name',
    '-of', 'json', input], { timeoutMs });
  const j = JSON.parse(r.stdout);
  const v = (j.streams || []).find((s) => s.codec_type === 'video');
  const a = (j.streams || []).find((s) => s.codec_type === 'audio');
  return { hasVideo: !!v, hasAudio: !!a, width: v?.width, height: v?.height, duration: Number(j.format?.duration) || null, format: j.format?.format_name };
}
