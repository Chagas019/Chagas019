import { spawn } from 'node:child_process';
import crypto from 'node:crypto';

export const id = (prefix = '') => prefix + crypto.randomBytes(9).toString('base64url');
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Executa um binário e devolve stdout/stderr. Sem shell (evita injeção).
export function run(cmd, args, { timeoutMs = 0, input, encoding = 'utf8', maxBuffer = 64 * 1024 * 1024 } = {}) {
  return new Promise((resolve, reject) => {
    let child;
    try { child = spawn(cmd, args, { stdio: ['pipe', 'pipe', 'pipe'] }); } catch (e) { reject(e); return; }
    const out = []; const err = []; let size = 0; let timer;
    child.stdout.on('data', (d) => { size += d.length; if (size <= maxBuffer) out.push(d); });
    child.stderr.on('data', (d) => { if (err.length < 400) err.push(d); });
    child.on('error', (e) => { clearTimeout(timer); reject(e); });
    child.on('close', (code, signal) => {
      clearTimeout(timer);
      const stdout = Buffer.concat(out); const stderr = Buffer.concat(err).toString('utf8');
      const res = { code, signal, stdout: encoding ? stdout.toString(encoding) : stdout, stderr };
      if (code === 0) resolve(res);
      else { const e = new Error(`${cmd} saiu com código ${code}${signal ? ' (' + signal + ')' : ''}: ${stderr.slice(-800)}`); e.result = res; reject(e); }
    });
    if (timeoutMs) timer = setTimeout(() => child.kill('SIGKILL'), timeoutMs);
    if (input) child.stdin.end(input); else child.stdin.end();
  });
}

export function hms(sec) {
  sec = Math.max(0, Math.floor(sec));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return (h ? String(h).padStart(2, '0') + ':' : '') + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}
