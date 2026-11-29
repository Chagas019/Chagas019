// Armazenamento dos vídeos: disco local (padrão) ou Vercel Blob (quando BLOB_READ_WRITE_TOKEN existe).
// Cada arquivo é guardado como uma "referência": caminho relativo (local) ou URL https (Blob).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pipeline } from 'node:stream/promises';
import { Readable } from 'node:stream';
import { config } from './config.js';

export const usingBlob = !!process.env.BLOB_READ_WRITE_TOKEN;
let blob = null;
const getBlob = async () => (blob ||= await import('@vercel/blob'));

// Guarda um arquivo produzido em disco e devolve a referência para o banco.
export async function store(localPath, key, contentType) {
  if (!usingBlob) return path.relative(config.storageDir, localPath);
  const { put } = await getBlob();
  // sufixo aleatório: os endereços públicos do Blob não podem ser adivinhados
  const name = `${path.dirname(key)}/${crypto.randomBytes(12).toString('hex')}-${path.basename(key)}`;
  const r = await put(name, fs.createReadStream(localPath), { access: 'public', contentType, addRandomSuffix: false, multipart: fs.statSync(localPath).size > 8e6 });
  return r.url;
}

export const isRemote = (ref) => /^https:\/\//.test(ref || '');

// Caminho local de uma referência, baixando do Blob se necessário.
export async function local(ref, cachePath) {
  if (!isRemote(ref)) return path.join(config.storageDir, ref);
  if (fs.existsSync(cachePath) && fs.statSync(cachePath).size > 0) return cachePath;
  fs.mkdirSync(path.dirname(cachePath), { recursive: true });
  const res = await fetch(ref);
  if (!res.ok) throw new Error(`Falha ao baixar arquivo armazenado (${res.status})`);
  await pipeline(Readable.fromWeb(res.body), fs.createWriteStream(cachePath));
  return cachePath;
}

export async function removeRefs(refs) {
  const remote = refs.filter(isRemote);
  if (remote.length) { try { const { del } = await getBlob(); await del(remote); } catch (e) { console.error('[files] remover:', e.message); } }
  for (const r of refs.filter((x) => x && !isRemote(x))) fs.rmSync(path.join(config.storageDir, r), { force: true });
}
