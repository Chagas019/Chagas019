// Inicia API e worker como processos separados (o worker continua mesmo se a API reiniciar).
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const procs = {};
let shuttingDown = false;

function launch(name, file) {
  const p = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', path.join(here, file)], { stdio: 'inherit', env: process.env });
  procs[name] = p;
  p.on('exit', (code, sig) => {
    console.log(`[start] ${name} saiu (${code ?? sig})`);
    if (!shuttingDown) setTimeout(() => launch(name, file), 2000);
  });
}
// LIVECLIP_ROLE=api roda só a API (ex.: na Vercel, onde o worker é um processo contínuo separado).
const role = process.env.LIVECLIP_ROLE || 'all';
if (role !== 'worker') launch('api', 'index.js');
if (role !== 'api') launch('worker', 'worker.js');
for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    shuttingDown = true;
    Object.values(procs).forEach((c) => c.kill(sig));
    setTimeout(() => process.exit(0), 12000).unref();
    Promise.all(Object.values(procs).map((c) => new Promise((r) => (c.exitCode !== null ? r() : c.on('exit', r))))).then(() => process.exit(0));
  });
}
