// Camera Lab — simuladores (didáticos) e calculadoras (cálculo técnico real).

const STOPS_ISO = [50, 100, 200, 400, 800, 1600, 3200, 6400];
const STOPS_T = [1 / 4000, 1 / 2000, 1 / 1000, 1 / 500, 1 / 250, 1 / 125, 1 / 60, 1 / 30, 1 / 15, 1 / 8, 1 / 4, 1 / 2, 1];
const STOPS_N = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16];
export const fmtT = (t) => (t >= 1 ? `${t} s` : `1/${Math.round(1 / t)} s`);

// Cena desenhada em código: céu, sol, montanhas, árvore distante, pessoa no plano médio
// e uma bola em movimento (para mostrar o borrão do obturador).
function drawScene(ctx, w, h, opt) {
  const { exposure = 0, noise = 0, motion = 0, blurBg = 0, blurFg = 0 } = opt;
  ctx.save();
  const layer = (blur, fn) => { ctx.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none'; fn(); ctx.filter = 'none'; };
  layer(blurBg, () => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#2b6fd6'); g.addColorStop(0.6, '#f0b27a'); g.addColorStop(1, '#3b2a2a');
    ctx.fillStyle = g; ctx.fillRect(-20, -20, w + 40, h + 40);
    ctx.fillStyle = '#ffe7a8'; ctx.beginPath(); ctx.arc(w * 0.78, h * 0.3, h * 0.07, 0, 7); ctx.fill();
    ctx.fillStyle = '#4b3c5e'; ctx.beginPath(); ctx.moveTo(0, h * 0.62);
    for (let x = 0; x <= w; x += w / 8) ctx.lineTo(x, h * (0.5 + 0.08 * Math.sin(x / 60)));
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
    ctx.fillStyle = '#1f3b2c'; ctx.fillRect(w * 0.12, h * 0.45, w * 0.02, h * 0.2);
    ctx.beginPath(); ctx.arc(w * 0.13, h * 0.44, h * 0.08, 0, 7); ctx.fill();
  });
  ctx.fillStyle = '#2d2620'; ctx.fillRect(0, h * 0.78, w, h * 0.22);
  layer(blurFg, () => {
    ctx.fillStyle = '#e9c3a0'; ctx.beginPath(); ctx.arc(w * 0.42, h * 0.44, h * 0.07, 0, 7); ctx.fill();
    ctx.fillStyle = '#1677FF'; ctx.fillRect(w * 0.37, h * 0.52, w * 0.1, h * 0.28);
  });
  // Bola em movimento: o borrão cresce com o tempo de exposição.
  const bx = w * 0.66, by = h * 0.7, r = h * 0.045;
  const len = Math.min(w * 0.3, motion);
  for (let i = 0; i <= 12; i++) {
    ctx.globalAlpha = len > 2 ? 0.16 : 1; ctx.fillStyle = '#ff5a3c';
    ctx.beginPath(); ctx.arc(bx + (len * i) / 12, by, r, 0, 7); ctx.fill();
    if (len <= 2) break;
  }
  ctx.globalAlpha = 1; ctx.restore();
  // Exposição e ruído aplicados por pixel.
  const img = ctx.getImageData(0, 0, w, h); const d = img.data; const k = Math.pow(2, exposure);
  for (let i = 0; i < d.length; i += 4) {
    const n = noise ? (Math.random() - 0.5) * noise : 0;
    const c = noise ? (Math.random() - 0.5) * noise * 0.6 : 0;
    d[i] = Math.min(255, d[i] * k + n + c); d[i + 1] = Math.min(255, d[i + 1] * k + n); d[i + 2] = Math.min(255, d[i + 2] * k + n - c);
  }
  ctx.putImageData(img, 0, 0);
}

function canvas(el) {
  const c = el.querySelector('canvas'); const r = c.getBoundingClientRect();
  c.width = Math.max(320, Math.round(r.width)); c.height = Math.round(c.width * 0.56);
  return c;
}

const slider = (id, label, max, val) => `<label class="ctl"><span>${label} <b id="${id}-v"></b></span><input type="range" id="${id}" min="0" max="${max}" step="1" value="${val}"></label>`;

export const TOOLS = [
  { id: 'triangulo', title: 'Simulador do triângulo da exposição', kind: 'sim', free: true, desc: 'Altere ISO, velocidade e abertura e veja exposição, ruído, movimento e desfoque mudarem juntos.' },
  { id: 'iso', title: 'Simulador de ISO', kind: 'sim', free: true, desc: 'Veja como o ruído cresce com o ISO.' },
  { id: 'velocidade', title: 'Simulador de velocidade', kind: 'sim', free: true, desc: 'Congele ou borre o movimento.' },
  { id: 'abertura', title: 'Simulador de abertura', kind: 'sim', free: true, desc: 'Abertura, luz e desfoque de fundo.' },
  { id: 'dof', title: 'Calculadora de profundidade de campo', kind: 'calc', free: false, desc: 'Fórmulas ópticas reais com distância hiperfocal.' },
  { id: 'exposicao', title: 'Calculadora de exposição (EV)', kind: 'calc', free: true, desc: 'Calcula o EV e combinações equivalentes.' },
  { id: 'paletas', title: 'Gerador de paletas fotográficas', kind: 'tool', free: true, desc: 'Paletas por harmonia de cor para planejar ensaios.' },
  { id: 'composicao', title: 'Guia de composição', kind: 'tool', free: true, desc: 'Sobreposições de terços, proporção áurea, diagonais e centro.' },
  { id: 'glossario', title: 'Glossário fotográfico', kind: 'tool', free: true, desc: 'Termos essenciais explicados.' },
  { id: 'desafios', title: 'Gerador de desafios', kind: 'tool', free: true, desc: 'Combinações aleatórias de tema, técnica e restrição.' },
];

export function mountTool(id, el, { glossary }) {
  const tag = (k) => `<p class="tag ${k}">${k === 'sim' ? 'Simulação didática — representa o efeito, não reproduz um sensor real.' : k === 'calc' ? 'Cálculo técnico real — fórmulas ópticas padrão.' : 'Ferramenta editorial.'}</p>`;
  const t = TOOLS.find((x) => x.id === id);
  if (id === 'triangulo' || id === 'iso' || id === 'velocidade' || id === 'abertura') {
    const show = { iso: id !== 'velocidade' && id !== 'abertura', t: id !== 'iso' && id !== 'abertura', n: id !== 'iso' && id !== 'velocidade' };
    el.innerHTML = `${tag('sim')}<div class="sim"><canvas aria-label="Cena simulada"></canvas><div class="ctls">
      ${show.iso ? slider('s-iso', 'ISO', STOPS_ISO.length - 1, 1) : ''}
      ${show.t ? slider('s-t', 'Velocidade', STOPS_T.length - 1, 5) : ''}
      ${show.n ? slider('s-n', 'Abertura', STOPS_N.length - 1, 3) : ''}
      <p class="readout" id="s-ev"></p></div></div>`;
    const c = canvas(el); const ctx = c.getContext('2d', { willReadFrequently: true });
    const get = (s, arr, def) => arr[+(el.querySelector('#' + s)?.value ?? def)];
    const render = () => {
      const iso = show.iso ? get('s-iso', STOPS_ISO) : 100;
      const tt = show.t ? get('s-t', STOPS_T) : 1 / 125;
      const n = show.n ? get('s-n', STOPS_N) : 4;
      // Exposição relativa à referência ISO 100, 1/125, f/4 (em pontos).
      let ev = Math.log2(iso / 100) + Math.log2(tt * 125) + Math.log2(16 / (n * n));
      if (!show.t && !show.n) ev = 0; // simulador de ISO isolado: brilho compensado para mostrar só o ruído
      if (id === 'velocidade') ev = 0; // aqui só o movimento
      if (id === 'abertura') ev = Math.log2(16 / (n * n)) * 0.5;
      const noise = show.iso ? Math.max(0, Math.log2(iso / 50)) * 14 : 0;
      const motion = show.t ? tt * 1200 : 0;
      const blurBg = show.n ? Math.max(0, 9 - n) * 0.9 : 0;
      drawScene(ctx, c.width, c.height, { exposure: Math.max(-4, Math.min(4, ev)) * 0.7, noise, motion, blurBg });
      if (show.iso) el.querySelector('#s-iso-v').textContent = iso;
      if (show.t) el.querySelector('#s-t-v').textContent = fmtT(tt);
      if (show.n) el.querySelector('#s-n-v').textContent = 'f/' + n;
      const msg = id === 'triangulo' ? (Math.abs(ev) < 0.5 ? 'Exposição equilibrada' : ev > 0 ? `Superexposta em ${ev.toFixed(1)} pontos` : `Subexposta em ${(-ev).toFixed(1)} pontos`) + ' (referência: ISO 100 · 1/125 s · f/4).' : id === 'iso' ? 'Brilho compensado para você comparar apenas o ruído.' : id === 'velocidade' ? 'Brilho compensado para você comparar apenas o movimento da bola.' : 'Aberturas maiores (f/ menor) desfocam mais o fundo e deixam entrar mais luz.';
      el.querySelector('#s-ev').textContent = msg;
    };
    el.querySelectorAll('input').forEach((i) => i.addEventListener('input', render)); render();
    return;
  }
  if (id === 'dof') {
    el.innerHTML = `${tag('calc')}<form class="calc" onsubmit="return false">
      <label>Distância focal real (mm)<input id="d-f" type="number" step="0.1" value="6.9"></label>
      <label>Abertura (f/)<input id="d-n" type="number" step="0.1" value="1.8"></label>
      <label>Distância do assunto (m)<input id="d-s" type="number" step="0.1" value="1.5"></label>
      <label>Círculo de confusão (mm)<input id="d-c" type="number" step="0.001" value="0.005"></label>
      </form><div class="readout" id="d-out"></div>
      <p class="muted small">Use a distância focal <b>real</b> da lente (não a equivalente 35 mm). O círculo de confusão depende do tamanho do sensor: ~0,030 mm em full frame; valores de 0,004–0,006 mm são comuns para sensores principais de celular. Os valores iniciais são apenas exemplo.</p>`;
    const out = el.querySelector('#d-out');
    const calc = () => {
      const f = +el.querySelector('#d-f').value, N = +el.querySelector('#d-n').value, s = +el.querySelector('#d-s').value * 1000, c = +el.querySelector('#d-c').value;
      if (!(f > 0 && N > 0 && s > f && c > 0)) { out.textContent = 'Preencha valores positivos (distância maior que a distância focal).'; return; }
      const H = (f * f) / (N * c) + f;
      const near = (s * (H - f)) / (H + s - 2 * f);
      const far = s >= H ? Infinity : (s * (H - f)) / (H - s);
      const m = (x) => (x === Infinity ? '∞' : (x / 1000).toFixed(2) + ' m');
      out.innerHTML = `Hiperfocal: <b>${m(H)}</b><br>Nítido de <b>${m(near)}</b> até <b>${m(far)}</b><br>Profundidade total: <b>${far === Infinity ? '∞' : m(far - near)}</b>`;
    };
    el.querySelectorAll('input').forEach((i) => i.addEventListener('input', calc)); calc(); return;
  }
  if (id === 'exposicao') {
    el.innerHTML = `${tag('calc')}<form class="calc" onsubmit="return false">
      <label>Abertura (f/)<input id="e-n" type="number" step="0.1" value="1.8"></label>
      <label>Velocidade (1/x s)<input id="e-t" type="number" step="1" value="120"></label>
      <label>ISO<input id="e-i" type="number" step="1" value="100"></label></form>
      <div class="readout" id="e-out"></div>`;
    const out = el.querySelector('#e-out');
    const calc = () => {
      const N = +el.querySelector('#e-n').value, t = 1 / +el.querySelector('#e-t').value, iso = +el.querySelector('#e-i').value;
      if (!(N > 0 && t > 0 && iso > 0)) { out.textContent = 'Preencha valores positivos.'; return; }
      const ev100 = Math.log2((N * N) / t) - Math.log2(iso / 100);
      const rows = [100, 400, 1600].map((I) => { const tt = (N * N) / Math.pow(2, ev100 + Math.log2(I / 100)); return `ISO ${I} · f/${N} · ${fmtT(+tt.toPrecision(2))}`; });
      out.innerHTML = `EV (normalizado a ISO 100): <b>${ev100.toFixed(2)}</b><br>Combinações equivalentes mantendo f/${N}:<br>${rows.join('<br>')}`;
    };
    el.querySelectorAll('input').forEach((i) => i.addEventListener('input', calc)); calc(); return;
  }
  if (id === 'paletas') {
    el.innerHTML = `${tag('tool')}<div class="calc"><label>Cor base<input id="p-c" type="color" value="#1677ff"></label>
      <label>Harmonia<select id="p-h"><option value="comp">Complementar</option><option value="ana">Análoga</option><option value="tri">Triádica</option><option value="mono">Monocromática</option></select></label></div>
      <div class="palette" id="p-out"></div>`;
    const hexToHsl = (hex) => { const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s * 100, l * 100]; };
    const hsl = (h, s, l) => `hsl(${Math.round((h + 360) % 360)} ${Math.round(s)}% ${Math.round(l)}%)`;
    const render = () => {
      const [h, s, l] = hexToHsl(el.querySelector('#p-c').value); const kind = el.querySelector('#p-h').value;
      const sets = { comp: [[h, s, l], [h, s * 0.5, 18], [h + 180, s, l], [h + 180, s * 0.4, 85], [h, 10, 50]], ana: [[h - 30, s, l], [h, s, l], [h + 30, s, l], [h, s * 0.3, 90], [h, s * 0.5, 15]], tri: [[h, s, l], [h + 120, s, l], [h + 240, s, l], [h, 10, 92], [h, 15, 12]], mono: [[h, s, 15], [h, s, 32], [h, s, l], [h, s, 70], [h, s, 90]] };
      el.querySelector('#p-out').innerHTML = sets[kind].map(([a, b, c]) => `<button class="sw" style="background:${hsl(a, b, c)}" data-c="${hsl(a, b, c)}" aria-label="Copiar ${hsl(a, b, c)}"><span>${hsl(a, b, c)}</span></button>`).join('');
      el.querySelectorAll('.sw').forEach((b) => b.addEventListener('click', () => navigator.clipboard?.writeText(b.dataset.c)));
    };
    el.querySelectorAll('input,select').forEach((i) => i.addEventListener('input', render)); render(); return;
  }
  if (id === 'composicao') {
    el.innerHTML = `${tag('tool')}<div class="calc"><label>Sobreposição<select id="g-k"><option value="tercos">Regra dos terços</option><option value="aurea">Proporção áurea (phi)</option><option value="diag">Diagonais</option><option value="centro">Centro e simetria</option></select></label></div>
      <div class="sim"><canvas aria-label="Guia de composição"></canvas></div><p class="muted small" id="g-t"></p>`;
    const c = canvas(el); const ctx = c.getContext('2d', { willReadFrequently: true });
    const txt = { tercos: 'Assunto em uma interseção e horizonte em uma linha.', aurea: 'Linhas em 38,2% e 61,8% — variação mais próxima do centro que os terços.', diag: 'Diagonais conduzem o olhar e dão dinamismo.', centro: 'Centralização para simetria, retratos frontais e arquitetura.' };
    const render = () => {
      const k = el.querySelector('#g-k').value; const w = c.width, h = c.height;
      drawScene(ctx, w, h, {});
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.5; ctx.beginPath();
      const lines = k === 'tercos' ? [1 / 3, 2 / 3] : k === 'aurea' ? [0.382, 0.618] : k === 'centro' ? [0.5] : [];
      lines.forEach((p) => { ctx.moveTo(w * p, 0); ctx.lineTo(w * p, h); ctx.moveTo(0, h * p); ctx.lineTo(w, h * p); });
      if (k === 'diag') { ctx.moveTo(0, 0); ctx.lineTo(w, h); ctx.moveTo(w, 0); ctx.lineTo(0, h); }
      ctx.stroke(); el.querySelector('#g-t').textContent = txt[k];
    };
    el.querySelector('#g-k').addEventListener('input', render); render(); return;
  }
  if (id === 'glossario') {
    el.innerHTML = `${tag('tool')}<input class="input" id="gl-q" placeholder="Filtrar termos…" aria-label="Filtrar glossário"><dl class="gloss" id="gl-l"></dl>`;
    const render = () => {
      const q = el.querySelector('#gl-q').value.toLowerCase();
      const items = glossary.filter(([a, b]) => (a + b).toLowerCase().includes(q));
      el.querySelector('#gl-l').innerHTML = items.length ? items.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('') : '<p class="empty">Nenhum termo encontrado.</p>';
    };
    el.querySelector('#gl-q').addEventListener('input', render); render(); return;
  }
  if (id === 'desafios') {
    const temas = ['sua rua', 'a cozinha', 'mãos', 'uma janela', 'sapatos', 'o céu', 'uma planta', 'um objeto vermelho', 'transporte', 'texturas'];
    const tecnicas = ['regra dos terços', 'contraluz', 'linhas-guia', 'espaço negativo', 'perspectiva de baixo', 'reflexo', 'sombras duras', 'moldura natural'];
    const restr = ['use só a ultra-angular', 'sem zoom', 'em preto e branco', 'em 15 minutos', 'apenas 5 cliques', 'com a câmera frontal', 'somente luz natural', 'formato quadrado'];
    el.innerHTML = `${tag('tool')}<div class="readout big" id="dg-o"></div><button class="btn" id="dg-b">Gerar novo desafio</button>`;
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const gen = () => { el.querySelector('#dg-o').innerHTML = `Fotografe <b>${pick(temas)}</b> usando <b>${pick(tecnicas)}</b> — ${pick(restr)}.`; };
    el.querySelector('#dg-b').addEventListener('click', gen); gen(); return;
  }
  el.innerHTML = `<p class="empty">Ferramenta não encontrada: ${t ? t.title : id}</p>`;
}
