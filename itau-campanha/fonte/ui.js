// Elementos gráficos 2D (desenhados em canvas e usados como texturas no 3D)
export const OR = '#EC7000', OR2 = '#FF8A1F', BL = '#2F5BFF', NAVY = '#06103F';
export const F = '"Inter Display", Inter, sans-serif';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const eo = x => 1 - Math.pow(1 - x, 3);
const fmt = v => v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

function icon(ctx, i, x, y) {
  ctx.save();
  ctx.strokeStyle = OR2; ctx.fillStyle = OR2; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (i === 0) { // pix (losango)
    ctx.translate(x, y); ctx.rotate(Math.PI / 4);
    rr(ctx, -17, -17, 34, 34, 6); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 5, 0, 7); ctx.fill();
  } else if (i === 1) { // pagar (código de barras)
    [-18, -10, -4, 4, 9, 17].forEach((dx, k) => { ctx.lineWidth = k % 2 ? 3 : 5; ctx.beginPath(); ctx.moveTo(x + dx, y - 16); ctx.lineTo(x + dx, y + 16); ctx.stroke(); });
  } else if (i === 2) { // investir (seta)
    ctx.beginPath(); ctx.moveTo(x - 22, y + 14); ctx.lineTo(x - 6, y - 2); ctx.lineTo(x + 4, y + 8); ctx.lineTo(x + 22, y - 12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 8, y - 13); ctx.lineTo(x + 22, y - 12); ctx.lineTo(x + 21, y + 2); ctx.stroke();
  } else { // cartões
    rr(ctx, x - 24, y - 16, 48, 32, 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 24, y - 5); ctx.lineTo(x + 24, y - 5); ctx.stroke();
  }
  ctx.restore();
}

// Tela do smartphone (app bancário fictício), animada por p (0..1)
export function drawPhoneScreen(ctx, W, H, p) {
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  rr(ctx, 0, 0, W, H, 92); ctx.clip();
  let g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0e1d66'); g.addColorStop(1, '#030923');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  let rg = ctx.createRadialGradient(W * 0.9, 120, 0, W * 0.9, 120, 560);
  rg.addColorStop(0, 'rgba(236,112,0,0.38)'); rg.addColorStop(1, 'rgba(236,112,0,0)');
  ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = 'middle';
  // status bar
  ctx.fillStyle = '#fff'; ctx.font = `600 32px ${F}`; ctx.fillText('9:41', 70, 66);
  ctx.fillStyle = '#000'; rr(ctx, W / 2 - 105, 34, 210, 62, 31); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; rr(ctx, W - 128, 52, 56, 28, 8); ctx.stroke();
  ctx.fillStyle = '#fff'; rr(ctx, W - 123, 57, 40, 18, 4); ctx.fill();
  for (let i = 0; i < 4; i++) ctx.fillRect(W - 222 + i * 15, 80 - (i + 1) * 7, 10, (i + 1) * 7);
  // saudação
  ctx.font = `500 36px ${F}`; ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.fillText('Olá, Ana', 64, 180);
  ctx.font = `700 52px ${F}`; ctx.fillStyle = '#fff'; ctx.fillText('Bom dia!', 64, 238);
  ctx.fillStyle = OR; ctx.beginPath(); ctx.arc(W - 106, 206, 46, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = `700 40px ${F}`; ctx.textAlign = 'center'; ctx.fillText('A', W - 106, 208); ctx.textAlign = 'left';
  // saldo
  const cy = 310;
  g = ctx.createLinearGradient(48, cy, W - 48, cy + 290);
  g.addColorStop(0, '#3463ff'); g.addColorStop(1, '#1532c2');
  ctx.fillStyle = g; rr(ctx, 48, cy, W - 96, 290, 40); ctx.fill();
  rg = ctx.createRadialGradient(W - 120, cy + 40, 0, W - 120, cy + 40, 300);
  rg.addColorStop(0, 'rgba(255,255,255,.18)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = rg; rr(ctx, 48, cy, W - 96, 290, 40); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.78)'; ctx.font = `500 32px ${F}`; ctx.fillText('Saldo em conta', 92, cy + 66);
  const bal = 12480.5 * eo(cl(p * 1.6));
  ctx.fillStyle = '#fff'; ctx.font = `700 72px ${F}`; ctx.fillText('R$ ' + fmt(bal), 92, cy + 150);
  ctx.font = `500 28px ${F}`; ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillText('Ver extrato  →', 92, cy + 232);
  // ações rápidas
  const labels = ['Pix', 'Pagar', 'Investir', 'Cartões'], qy = cy + 380;
  labels.forEach((l, i) => {
    const x = 48 + (W - 96) / 4 * (i + 0.5);
    const k = eo(cl(p * 3 - i * 0.25));
    ctx.globalAlpha = k;
    ctx.fillStyle = 'rgba(255,255,255,.09)'; ctx.beginPath(); ctx.arc(x, qy, 58, 0, 7); ctx.fill();
    icon(ctx, i, x, qy);
    ctx.fillStyle = '#fff'; ctx.font = `500 28px ${F}`; ctx.textAlign = 'center'; ctx.fillText(l, x, qy + 98); ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
  });
  // gráfico
  const ky = qy + 165;
  ctx.fillStyle = 'rgba(255,255,255,.065)'; rr(ctx, 48, ky, W - 96, 420, 40); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = `600 34px ${F}`; ctx.fillText('Seus investimentos', 92, ky + 66);
  ctx.fillStyle = OR2; ctx.font = `700 44px ${F}`; ctx.fillText('+12,4%', 92, ky + 126);
  ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.font = `500 26px ${F}`; ctx.fillText('nos últimos 12 meses', 262, ky + 128);
  const pts = [0.15, 0.22, 0.18, 0.32, 0.3, 0.42, 0.4, 0.55, 0.52, 0.66, 0.74, 0.88];
  const x0 = 92, x1 = W - 92, y0 = ky + 380, hh = 190;
  const prog = eo(cl(p * 1.3 - 0.1)) * (pts.length - 1);
  const P = i => [x0 + (x1 - x0) * i / (pts.length - 1), y0 - pts[i] * hh];
  ctx.beginPath(); ctx.moveTo(...P(0));
  let last = P(0);
  for (let i = 1; i <= Math.floor(prog); i++) { last = P(i); ctx.lineTo(...last); }
  const fr = prog - Math.floor(prog);
  if (Math.floor(prog) < pts.length - 1 && prog > 0) {
    const a = P(Math.floor(prog)), b = P(Math.floor(prog) + 1);
    last = [a[0] + (b[0] - a[0]) * fr, a[1] + (b[1] - a[1]) * fr]; ctx.lineTo(...last);
  }
  ctx.save();
  ctx.lineTo(last[0], y0); ctx.lineTo(x0, y0); ctx.closePath();
  g = ctx.createLinearGradient(0, y0 - hh, 0, y0);
  g.addColorStop(0, 'rgba(236,112,0,.45)'); g.addColorStop(1, 'rgba(236,112,0,0)');
  ctx.fillStyle = g; ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.moveTo(...P(0));
  for (let i = 1; i <= Math.floor(prog); i++) ctx.lineTo(...P(i));
  ctx.lineTo(...last);
  ctx.strokeStyle = OR2; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(last[0], last[1], 11, 0, 7); ctx.fill();
  ctx.strokeStyle = OR2; ctx.lineWidth = 5; ctx.stroke();
  // transações
  const tx = [['Pix recebido', 'Hoje, 09:12', '+ R$ 350,00', true], ['Mercado', 'Ontem', '- R$ 86,40', false], ['Aplicação automática', 'Seg, 08:00', 'R$ 1.000,00', false]];
  let ty = ky + 470;
  ctx.fillStyle = '#fff'; ctx.font = `600 32px ${F}`; ctx.fillText('Atividades', 64, ty); ty += 64;
  tx.forEach((r, i) => {
    const k = eo(cl(p * 2.5 - 0.6 - i * 0.2));
    ctx.globalAlpha = k;
    const yy = ty + i * 112 + (1 - k) * 30;
    ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.beginPath(); ctx.arc(100, yy + 10, 38, 0, 7); ctx.fill();
    ctx.fillStyle = r[3] ? OR2 : 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(100, yy + 10, 10, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = `600 30px ${F}`; ctx.fillText(r[0], 160, yy - 6);
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.font = `500 24px ${F}`; ctx.fillText(r[1], 160, yy + 30);
    ctx.fillStyle = r[3] ? OR2 : '#fff'; ctx.font = `600 30px ${F}`; ctx.textAlign = 'right'; ctx.fillText(r[2], W - 64, yy + 8); ctx.textAlign = 'left';
    ctx.globalAlpha = 1;
  });
  // barra inferior
  ctx.fillStyle = 'rgba(4,10,40,.92)'; ctx.fillRect(0, H - 150, W, 150);
  ['Início', 'Pix', 'Cartões', 'Mais'].forEach((l, i) => {
    const x = W / 4 * (i + 0.5);
    ctx.fillStyle = i === 0 ? OR2 : 'rgba(255,255,255,.55)';
    rr(ctx, x - 18, H - 122, 36, 36, 9); ctx.fill();
    ctx.font = `500 22px ${F}`; ctx.textAlign = 'center'; ctx.fillText(l, x, H - 58); ctx.textAlign = 'left';
  });
  ctx.fillStyle = 'rgba(255,255,255,.8)'; rr(ctx, W / 2 - 110, H - 26, 220, 9, 5); ctx.fill();
  ctx.restore();
}

// Cards de interface flutuantes (vidro)
export function glassCard(type) {
  const W = 640, H = 300, c = canvas(W, H), ctx = c.getContext('2d');
  ctx.textBaseline = 'middle';
  rr(ctx, 6, 6, W - 12, H - 12, 44);
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, 'rgba(70,110,255,.55)'); g.addColorStop(1, 'rgba(15,30,120,.55)');
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 3; ctx.stroke();
  const hl = ctx.createLinearGradient(0, 0, 0, H * 0.5);
  hl.addColorStop(0, 'rgba(255,255,255,.18)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = hl; rr(ctx, 6, 6, W - 12, H - 12, 44); ctx.fill();
  const badge = (x, y, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 46, 0, 7); ctx.fill(); };
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (type === 0) {
    badge(100, 150, OR);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(78, 152); ctx.lineTo(95, 170); ctx.lineTo(124, 132); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = `500 34px ${F}`; ctx.fillText('Pix enviado', 180, 112);
    ctx.fillStyle = '#fff'; ctx.font = `700 62px ${F}`; ctx.fillText('R$ 250,00', 180, 180);
  } else if (type === 1) {
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = `500 34px ${F}`; ctx.fillText('Investimentos', 52, 80);
    ctx.fillStyle = OR2; ctx.font = `700 64px ${F}`; ctx.fillText('+8,2%', 52, 160);
    [0.35, 0.5, 0.42, 0.66, 0.6, 0.85].forEach((v, i) => {
      ctx.fillStyle = i === 5 ? OR2 : 'rgba(255,255,255,.55)';
      rr(ctx, 330 + i * 46, 250 - v * 190, 30, v * 190, 10); ctx.fill();
    });
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.font = `500 26px ${F}`; ctx.fillText('em 12 meses', 52, 226);
  } else if (type === 2) {
    rr(ctx, 50, 95, 150, 100, 16); ctx.fillStyle = OR; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.85)'; rr(ctx, 68, 120, 34, 26, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = `500 34px ${F}`; ctx.fillText('Cartão virtual', 236, 112);
    ctx.fillStyle = '#fff'; ctx.font = `700 52px ${F}`; ctx.fillText('Pronto pra usar', 236, 178);
  } else {
    ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(120, 150, 64, 0, 7); ctx.stroke();
    ctx.strokeStyle = OR2; ctx.beginPath(); ctx.arc(120, 150, 64, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.72); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = `700 34px ${F}`; ctx.textAlign = 'center'; ctx.fillText('72%', 120, 152); ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = `500 34px ${F}`; ctx.fillText('Meta: viagem', 230, 112);
    ctx.fillStyle = '#fff'; ctx.font = `700 52px ${F}`; ctx.fillText('Quase lá', 230, 178);
  }
  return c;
}

// Face de cartão de crédito (sem marcas de terceiros)
export function creditCard(variant) {
  const W = 1024, H = 646, c = canvas(W, H), ctx = c.getContext('2d');
  let g = ctx.createLinearGradient(0, 0, W, H);
  if (variant === 0) { g.addColorStop(0, '#ff8a1f'); g.addColorStop(1, '#d94f00'); }
  else if (variant === 1) { g.addColorStop(0, '#3b6bff'); g.addColorStop(1, '#0a1a7a'); }
  else { g.addColorStop(0, '#2a2b33'); g.addColorStop(1, '#050507'); }
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // ondas sutis
  ctx.globalAlpha = 0.14; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  for (let k = 0; k < 14; k++) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) { const y = H * 0.25 + k * 34 + Math.sin(x / 140 + k * 0.4) * 40; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  if (variant === 2) { ctx.fillStyle = OR; ctx.fillRect(0, H - 40, W, 12); }
  // chip
  g = ctx.createLinearGradient(90, 230, 230, 340);
  g.addColorStop(0, '#f3d58a'); g.addColorStop(0.5, '#c79b3c'); g.addColorStop(1, '#f0cf7c');
  ctx.fillStyle = g; rr(ctx, 90, 230, 140, 106, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,10,.5)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(90, 283); ctx.lineTo(230, 283); ctx.moveTo(160, 230); ctx.lineTo(160, 336); ctx.moveTo(130, 255); ctx.lineTo(190, 255); ctx.moveTo(130, 311); ctx.lineTo(190, 311); ctx.stroke();
  // contactless
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(270, 283, 22 + k * 18, -0.7, 0.7); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.font = `600 54px ${F}`; ctx.textBaseline = 'middle';
  ctx.fillText('••••   ••••   ••••   4528', 90, 450);
  ctx.font = `500 34px ${F}`; ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillText('SEU NOME', 90, 550);
  ctx.fillText('12/31', 760, 550);
  return c;
}

// Elementos numéricos / digitais
export function chip(text, color) {
  const c = canvas(512, 160), ctx = c.getContext('2d');
  ctx.font = `700 96px ${F}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = color; ctx.shadowBlur = 24; ctx.fillStyle = color;
  ctx.fillText(text, 256, 84);
  ctx.shadowBlur = 0; ctx.fillText(text, 256, 84);
  return c;
}

export function radial(stops, size = 256) {
  const c = canvas(size, size), ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  ctx.fillStyle = g; ctx.fillRect(0, 0, size, size);
  return c;
}

export function streak() {
  const c = canvas(1024, 64), ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 1024, 0);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 64);
  ctx.globalCompositeOperation = 'destination-in';
  const v = ctx.createLinearGradient(0, 0, 0, 64);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(0.5, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, 1024, 64);
  return c;
}

// Logo oficial (arquivo fornecido) – apenas cantos arredondados, sem alterar o desenho
export function logoCanvas(img) {
  const S = img.width, c = canvas(S, S), ctx = c.getContext('2d');
  rr(ctx, 0, 0, S, S, S * 0.16); ctx.clip();
  ctx.drawImage(img, 0, 0, S, S);
  return c;
}
