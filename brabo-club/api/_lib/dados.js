// Dados e regras compartilhados pelas funções da API do Brabo Club.
// Tudo fica num Blob privado da Vercel: config/precos.json e uma reserva por arquivo em reservas/.
import crypto from 'node:crypto';

export const TZ = 'America/Sao_Paulo';
export const DIAS_AFRENTE = 14;

export const SERVICOS_PADRAO = [
  { id: 'corte',       nome: 'Corte',             desc: 'Máquina e tesoura, com lavagem', min: 40,  preco: 40 },
  { id: 'barba',       nome: 'Barba',             desc: 'Modelagem e acabamento',         min: 30,  preco: 30 },
  { id: 'combo',       nome: 'Corte + barba',     desc: 'O combo completo',               min: 60,  preco: 60 },
  { id: 'navalha',     nome: 'Barba na navalha',  desc: 'Com toalha quente',              min: 40,  preco: 40 },
  { id: 'pezinho',     nome: 'Pezinho',           desc: 'Acabamento do contorno',         min: 15,  preco: 15 },
  { id: 'sobrancelha', nome: 'Sobrancelha',       desc: 'Na navalha ou na pinça',         min: 15,  preco: 15 },
  { id: 'pigmentacao', nome: 'Pigmentação',       desc: 'Barba ou cabelo',                min: 30,  preco: 30 },
  { id: 'platinado',   nome: 'Platinado / luzes', desc: 'Descoloração completa',          min: 120, preco: 120 }
];
export const BASE_IDS = ['corte', 'barba', 'combo', 'navalha'];

const HORAS_A = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];
const HORAS_B = ['10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];
// Vitinho: das 06:30 às 23:00, de 30 em 30 minutos
const HORAS_V = Array.from({ length: 34 }, (_, i) => { const m = 390 + i * 30; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); });
export const BARBEIROS = {
  vitinho: { nome: 'Vitinho', dias: [1, 2, 3, 4, 5, 6], horas: HORAS_V, ate: '2026-12-30' }, // agenda aberta até 30/12
  mycon:   { nome: 'Maicon',   dias: [1, 2, 3, 4, 5, 6], horas: HORAS_V },
  rian:    { nome: 'Rian',    dias: [3, 4, 5, 6, 0], horas: HORAS_A }
};

const PRECOS_PATH = 'config/precos.json';
const RESERVA_RE = /^(vitinho|mycon|rian)_(\d{4}-\d{2}-\d{2})_(\d{4})$/;

// ---- datas no fuso de Campinas ----
export function agoraSP() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(new Date()).map(x => [x.type, x.value]));
  return { data: `${p.year}-${p.month}-${p.day}`, hora: `${p.hour}:${p.minute}` };
}
export function somaDias(iso, n) {
  const [y, m, d] = iso.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}
export function diaSemana(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

// ---- respostas ----
export function json(body, status = 200, cache = 'no-store') {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cache }
  });
}

// ---- acesso: o dono usa ADMIN_KEY; cada barbeiro tem a sua chave (BARBEIRO_VITINHO_KEY, ...) ----
function igual(chave, veio) {
  if (!chave || !veio) return false;
  const a = crypto.createHash('sha256').update(chave).digest();
  const b = crypto.createHash('sha256').update(veio).digest();
  return crypto.timingSafeEqual(a, b);
}
// Devolve { papel: 'dono' } ou { papel: 'barbeiro', barbeiro: 'vitinho' }, ou null se a chave não vale
// Barbeiros cujo painel abre sem chave, pelo link /<nome> (escolha do dono)
export const SEM_CHAVE = ['vitinho'];

export function quem(request) {
  const veio = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const aberto = /^aberto:([a-z]+)$/.exec(veio);
  if (aberto && SEM_CHAVE.includes(aberto[1]) && BARBEIROS[aberto[1]]) {
    return { papel: 'barbeiro', barbeiro: aberto[1], nome: BARBEIROS[aberto[1]].nome, semChave: true };
  }
  if (igual(process.env.ADMIN_KEY || '', veio)) return { papel: 'dono' };
  for (const id of Object.keys(BARBEIROS)) {
    if (igual(process.env[`BARBEIRO_${id.toUpperCase()}_KEY`] || '', veio)) return { papel: 'barbeiro', barbeiro: id, nome: BARBEIROS[id].nome };
  }
  return null;
}
export function autorizado(request) { const q = quem(request); return !!q && q.papel === 'dono'; }

// ---- banco (Supabase): o servidor fala com funções protegidas por um segredo ----
async function rpc(fn, args) {
  const url = process.env.SUPABASE_URL, chave = process.env.SUPABASE_KEY, segredo = process.env.BRABO_DB_SECRET;
  if (!url || !chave || !segredo) throw new Error('Banco não configurado.');
  const r = await fetch(`${url}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { apikey: chave, Authorization: `Bearer ${chave}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ s: segredo, ...args }),
    signal: AbortSignal.timeout(8000)
  });
  if (!r.ok) throw new Error(`banco ${fn} ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return r.json();
}
async function lerJSON(caminho) { return rpc('doc_get', { p: caminho }); }

// Cada serviço tem um preço por barbeiro (precos.vitinho, precos.mycon, precos.rian).
// "preco" é o menor deles, usado no site como "a partir de".
const BARB_IDS = Object.keys(BARBEIROS);
function completar(s, x) {
  const base = x && Number.isFinite(Number(x.preco)) ? Number(x.preco) : s.preco;
  const precos = {};
  for (const b of BARB_IDS) {
    const v = x && x.precos ? Number(x.precos[b]) : NaN;
    precos[b] = Number.isFinite(v) ? v : base;
  }
  return {
    id: s.id,
    nome: x ? x.nome : s.nome,
    desc: x ? x.desc : s.desc,
    min: x ? x.min : s.min,
    precos,
    preco: Math.min(...Object.values(precos))
  };
}

export async function lerPrecos() {
  const salvo = await lerJSON(PRECOS_PATH).catch(() => null);
  const lista = (salvo && Array.isArray(salvo.servicos)) ? salvo.servicos : [];
  return SERVICOS_PADRAO.map(s => completar(s, lista.find(v => v && v.id === s.id)));
}

export function precoDe(servico, barbeiro) {
  return servico.precos && Number.isFinite(servico.precos[barbeiro]) ? servico.precos[barbeiro] : servico.preco;
}

export function validarPrecos(entrada) {
  if (!Array.isArray(entrada)) return { erro: 'Envie a lista de serviços.' };
  const out = [];
  for (const s of SERVICOS_PADRAO) {
    const x = entrada.find(v => v && v.id === s.id);
    if (!x) return { erro: `Falta o serviço ${s.nome}.` };
    const nome = String(x.nome || '').trim().slice(0, 40);
    const desc = String(x.desc || '').trim().slice(0, 90);
    const min = Math.round(Number(x.min));
    if (nome.length < 2) return { erro: `Dê um nome para ${s.nome}.` };
    if (!Number.isFinite(min) || min < 5 || min > 480) return { erro: `Tempo inválido em ${nome} (5 a 480 minutos).` };
    const precos = {};
    for (const b of BARB_IDS) {
      const bruto = x.precos ? x.precos[b] : x.preco;
      const v = Math.round(Number(bruto) * 100) / 100;
      if (bruto === '' || bruto == null || !Number.isFinite(v) || v < 0 || v > 5000) return { erro: `Preço inválido em ${nome} para ${BARBEIROS[b].nome}.` };
      precos[b] = v;
    }
    out.push({ id: s.id, nome, desc, min, precos, preco: Math.min(...Object.values(precos)) });
  }
  return { servicos: out };
}

// O barbeiro muda a coluna de preço dele, o nome e a descrição; tempo e os preços dos outros ficam como estão
export function validarPrecosBarbeiro(entrada, atuais, barbeiro) {
  if (!Array.isArray(entrada)) return { erro: 'Envie a lista de serviços.' };
  const out = [];
  for (const s of atuais) {
    const x = entrada.find(v => v && v.id === s.id);
    const bruto = x && x.precos ? x.precos[barbeiro] : undefined;
    const v = Math.round(Number(bruto) * 100) / 100;
    if (bruto === '' || bruto == null || !Number.isFinite(v) || v < 0 || v > 5000) return { erro: `Preço inválido em ${s.nome}.` };
    const precos = { ...s.precos, [barbeiro]: v };
    // O barbeiro também pode mudar o nome e a descrição do serviço
    const nome = x && x.nome != null ? String(x.nome).trim().slice(0, 40) : s.nome;
    const desc = x && x.desc != null ? String(x.desc).trim().slice(0, 90) : s.desc;
    if (nome.length < 2) return { erro: `Dê um nome para ${s.nome}.` };
    out.push({ id: s.id, nome, desc, min: s.min, precos, preco: Math.min(...Object.values(precos)) });
  }
  return { servicos: out };
}

export async function salvarPrecos(servicos) {
  await rpc('doc_put', { p: PRECOS_PATH, d: { servicos, atualizado: new Date().toISOString() }, sobrescrever: true });
}

async function listarReservas(comDados = false) {
  const out = [];
  for (const b of await rpc('doc_list', { prefixo: 'reservas/', com_dados: comDados })) {
    const id = b.caminho.replace(/^reservas\//, '').replace(/\.json$/, '');
    const m = RESERVA_RE.exec(id);
    if (m) out.push({ id, data: m[2], dados: b.dados });
  }
  return out;
}

export async function idsOcupados() {
  const hoje = agoraSP().data;
  return (await listarReservas()).filter(r => r.data >= hoje).map(r => r.id);
}

export async function reservasFuturas() {
  const hoje = agoraSP().data;
  return (await listarReservas(true))
    .filter(r => r.data >= hoje && r.dados)
    .map(r => { const { chaveHash, ...resto } = r.dados; return { id: r.id, ...resto }; })
    .sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));
}

// Grava a reserva só se o arquivo ainda não existir: dois clientes não ficam com o mesmo horário
export async function criarReserva(id, dados) {
  return (await rpc('doc_put', { p: `reservas/${id}.json`, d: dados, sobrescrever: false })) ? 'ok' : 'ocupado';
}

// ---- o cliente vê e desmarca só as reservas que ele mesmo fez (código guardado no aparelho dele) ----
export function novoCodigo() { return crypto.randomBytes(18).toString('base64url'); }
export function hashCodigo(c) { return crypto.createHash('sha256').update(String(c)).digest('hex'); }
function codigoConfere(reserva, codigo) {
  if (!reserva || !reserva.chaveHash || !codigo) return false;
  const a = Buffer.from(reserva.chaveHash, 'hex'), b = Buffer.from(hashCodigo(codigo), 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
export async function reservaDoCliente(id, codigo) {
  if (!RESERVA_RE.test(String(id))) return null;
  const d = await lerJSON(`reservas/${id}.json`).catch(() => null);
  if (!codigoConfere(d, codigo)) return null;
  const { chaveHash, ...resto } = d;
  return { id, ...resto };
}

// Reservas copiadas na troca de armazenamento ficaram sem nome e telefone ("antiga").
// Quando o cliente volta ao site, o aparelho dele manda o código da reserva e o nome e o WhatsApp
// que ele usou; a reserva recupera esses dados e o código passa a valer para desmarcar.
export async function recuperarAntiga(id, codigo, cliente) {
  if (!RESERVA_RE.test(String(id)) || !codigo || typeof codigo !== 'string' || codigo.length < 16) return false;
  const d = await lerJSON(`reservas/${id}.json`);
  if (!d || !d.antiga || d.chaveHash) return false;
  const nome = String((cliente && cliente.nome) || '').trim().replace(/\s+/g, ' ').slice(0, 60);
  const telefone = String((cliente && cliente.telefone) || '').trim().slice(0, 20);
  const dig = telefone.replace(/\D/g, '');
  const { antiga, ...resto } = d;
  const novo = { ...resto, chaveHash: hashCodigo(codigo) };
  if (nome.length >= 2) novo.nome = nome;
  if (dig.length >= 10 && dig.length <= 13) novo.telefone = telefone;
  await rpc('doc_put', { p: `reservas/${id}.json`, d: novo, sobrescrever: true });
  return true;
}

// ---- volta automática dos dados antigos ----
// Os dados de antes (nome, WhatsApp, serviço e preços) ficaram no armazenamento da Vercel, que está suspenso.
// No máximo a cada 6 horas, quando alguém abre um painel, o site tenta ler de lá; no dia em que a Vercel
// liberar, tudo é copiado para cá e as reservas voltam a aparecer completas, sem ninguém fazer nada.
async function lerBlob(caminho) {
  const token = process.env.BLOB_READ_WRITE_TOKEN, loja = token.split('_')[3];
  const r = await fetch(`https://${loja}.private.blob.vercel-storage.com/${caminho}?cache=0`, {
    headers: { authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(5000)
  });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`armazenamento antigo respondeu ${r.status}`);
  return r.json();
}
export async function trazerDadosAntigos() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return;
  const marca = await lerJSON('config/volta-antigos.json').catch(() => null);
  if (marca && (marca.feito || Date.now() - Date.parse(marca.tentativa) < 6 * 3600e3)) return;
  const antigas = (await listarReservas(true)).filter(r => r.dados && r.dados.antiga);
  await rpc('doc_put', { p: 'config/volta-antigos.json', d: { tentativa: new Date().toISOString(), feito: false }, sobrescrever: true });
  // um teste só: se a Vercel ainda bloqueia, para aqui e tenta de novo daqui a 6 horas
  const primeiro = antigas[0] ? `reservas/${antigas[0].id}.json` : PRECOS_PATH;
  try { await lerBlob(primeiro); } catch (e) { console.warn("dados antigos ainda bloqueados", e && e.message); return; }
  const precosAntigos = await lerBlob(PRECOS_PATH).catch(() => null);
  if (precosAntigos && !(await lerJSON(PRECOS_PATH).catch(() => null))) await rpc('doc_put', { p: PRECOS_PATH, d: precosAntigos, sobrescrever: false });
  for (let i = 0; i < antigas.length; i += 10) {
    await Promise.all(antigas.slice(i, i + 10).map(async r => {
      const d = await lerBlob(`reservas/${r.id}.json`).catch(() => null);
      if (d) await rpc('doc_put', { p: `reservas/${r.id}.json`, d, sobrescrever: true });
    }));
  }
  await rpc('doc_put', { p: 'config/volta-antigos.json', d: { tentativa: new Date().toISOString(), feito: true }, sobrescrever: true });
}

export async function apagarReserva(id) {
  if (!RESERVA_RE.test(id)) return false;
  return rpc('doc_del', { p: `reservas/${id}.json` });
}

// ---- validação do pedido de agendamento ----
export function validarPedido(p, precos) {
  if (!p || typeof p !== 'object') return { erro: 'Pedido inválido.' };
  if (p.site) return { erro: 'Pedido inválido.' }; // campo-isca contra robôs
  const b = Object.hasOwn(BARBEIROS, String(p.barbeiro)) ? BARBEIROS[p.barbeiro] : null;
  if (!b) return { erro: 'Escolha um barbeiro.' };
  const data = String(p.data || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return { erro: 'Escolha o dia.' };
  const agora = agoraSP();
  const limite = b.ate && b.ate > somaDias(agora.data, DIAS_AFRENTE - 1) ? b.ate : somaDias(agora.data, DIAS_AFRENTE - 1);
  if (data < agora.data || data > limite) return { erro: 'Esse dia não está na agenda.' };
  if (!b.dias.includes(diaSemana(data))) return { erro: `${b.nome} não atende nesse dia.` };
  const hora = String(p.hora || '');
  if (!b.horas.includes(hora)) return { erro: 'Escolha um horário da lista.' };
  if (data === agora.data && hora <= agora.hora) return { erro: 'Esse horário já passou.' };
  if (!BASE_IDS.includes(p.servico)) return { erro: 'Escolha o serviço.' };
  const extras = Array.isArray(p.extras) ? [...new Set(p.extras.map(String))] : [];
  if (extras.some(id => BASE_IDS.includes(id) || !precos.find(s => s.id === id))) return { erro: 'Adicional inválido.' };
  const nome = String(p.nome || '').trim().replace(/\s+/g, ' ').slice(0, 60);
  if (nome.length < 2) return { erro: 'Digite seu nome.' };
  const telefone = String(p.telefone || '').trim().slice(0, 20);
  const dig = telefone.replace(/\D/g, '');
  if (dig.length < 10 || dig.length > 13) return { erro: 'Digite um WhatsApp com DDD.' };
  const preco = id => precoDe(precos.find(s => s.id === id), p.barbeiro);
  const total = extras.reduce((a, id) => a + preco(id), preco(p.servico));
  const hhmm = hora.replace(':', '');
  return {
    id: `${p.barbeiro}_${data}_${hhmm}`,
    reserva: { barbeiro: p.barbeiro, servico: p.servico, extras, total, data, hora, nome, telefone, criado: new Date().toISOString() }
  };
}
