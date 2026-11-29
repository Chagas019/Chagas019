// Acesso ao YouTube a partir do servidor. Servidores em nuvem são bloqueados pelo YouTube
// ("Sign in to confirm you're not a bot"); para passar, o dono da plataforma informa
// cookies de uma conta do YouTube e/ou um proxy residencial. Guardado no banco (tabela kv).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { kvGet, kvSet } from './db.js';

const KEY = 'youtube:access';
let cache = null; let cacheAt = 0;

export async function getYtAccess(fresh = false) {
  if (!fresh && cache && Date.now() - cacheAt < 15_000) return cache;
  const row = await kvGet(KEY);
  cache = { cookies: row?.value?.cookies || '', proxy: row?.value?.proxy || process.env.YTDLP_PROXY || '', updatedAt: row?.updated_at || null };
  cacheAt = Date.now();
  return cache;
}

export async function setYtAccess({ cookies, proxy }) {
  const cur = await getYtAccess(true);
  const next = {
    cookies: cookies === undefined ? cur.cookies : String(cookies).trim(),
    proxy: proxy === undefined ? (cur.proxy === process.env.YTDLP_PROXY ? '' : cur.proxy) : String(proxy).trim(),
  };
  await kvSet(KEY, next);
  cache = null;
  return getYtAccess(true);
}

export function validProxy(p) {
  if (!p) return true;
  try { const u = new URL(p); return ['http:', 'https:', 'socks5:', 'socks5h:'].includes(u.protocol) && !!u.hostname; } catch { return false; }
}
export function validCookies(c) {
  if (!c) return true;
  return /youtube\.com/.test(c) && c.split('\n').some((l) => l.split('\t').length >= 7);
}

// Argumentos extras do yt-dlp (cookies em arquivo temporário privado, proxy).
export async function ytdlpAccessArgs() {
  const a = await getYtAccess();
  const args = [];
  if (a.cookies) {
    const file = path.join(os.tmpdir(), 'liveclip-yt-cookies.txt');
    fs.writeFileSync(file, a.cookies.endsWith('\n') ? a.cookies : a.cookies + '\n', { mode: 0o600 });
    args.push('--cookies', file);
  }
  if (a.proxy) args.push('--proxy', a.proxy);
  return args;
}

// O endereço de mídia do YouTube fica preso ao IP que o pediu: o FFmpeg precisa usar o mesmo proxy.
export async function ffmpegProxyArgs(url) {
  const a = await getYtAccess();
  if (!a.proxy || !/^http:\/\//i.test(a.proxy) || !/^https?:/i.test(url)) return [];
  return ['-http_proxy', a.proxy];
}

export const ytUnlocked = async () => { const a = await getYtAccess(); return !!(a.cookies || a.proxy); };
