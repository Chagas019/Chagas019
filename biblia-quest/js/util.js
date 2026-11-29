/* BÍBLIA QUEST — utilidades, sons e efeitos visuais */
window.BQ = window.BQ || {};

BQ.util = {
  rng(seed) { // mulberry32: aleatório reproduzível (códigos de desafio)
    let a = seed >>> 0;
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  },
  shuffle(arr, r = Math.random) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  /* escolhe n itens priorizando os que o jogador ainda não viu */
  escolher(lista, n, vistos = [], r = Math.random) {
    const novos = BQ.util.shuffle(lista.filter(x => !vistos.includes(x.id)), r);
    const velhos = BQ.util.shuffle(lista.filter(x => vistos.includes(x.id)), r);
    return novos.concat(velhos).slice(0, n);
  },
  esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
  fmt(n) { return Number(n || 0).toLocaleString('pt-BR'); },
  $(sel, el = document) { return el.querySelector(sel); },
  $$(sel, el = document) { return Array.from(el.querySelectorAll(sel)); },
  el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; },
  dataRel(ts) {
    const s = Math.floor((Date.now() - ts) / 1000);
    if (s < 60) return 'agora'; if (s < 3600) return Math.floor(s / 60) + ' min atrás';
    if (s < 86400) return Math.floor(s / 3600) + ' h atrás';
    return new Date(ts).toLocaleDateString('pt-BR');
  }
};

/* ---------- Sons (sintetizados com Web Audio, sem arquivos) ---------- */
BQ.som = (function () {
  let ctx = null;
  const ac = () => { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); } if (ctx.state === 'suspended') ctx.resume(); return ctx; };
  function tom(freq, dur, tipo = 'sine', vol = 0.15, atraso = 0, desliza) {
    if (!BQ.store || !BQ.store.som) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime + atraso;
    const o = c.createOscillator(), g = c.createGain();
    o.type = tipo; o.frequency.setValueAtTime(freq, t);
    if (desliza) o.frequency.exponentialRampToValueAtTime(desliza, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
  }
  return {
    clique() { tom(660, 0.06, 'triangle', 0.08); },
    certo() { tom(523, 0.12, 'triangle', 0.14); tom(659, 0.12, 'triangle', 0.14, 0.08); tom(784, 0.22, 'triangle', 0.14, 0.16); },
    errado() { tom(220, 0.28, 'sawtooth', 0.08, 0, 110); },
    tique() { tom(1200, 0.03, 'square', 0.03); },
    combo(n) { const b = 600 + Math.min(n, 10) * 40; tom(b, 0.08, 'square', 0.06); tom(b * 1.5, 0.12, 'square', 0.06, 0.06); },
    vitoria() { [523, 659, 784, 1047].forEach((f, i) => tom(f, 0.3, 'triangle', 0.14, i * 0.12)); tom(1319, 0.6, 'sine', 0.1, 0.5); },
    derrota() { [392, 330, 262].forEach((f, i) => tom(f, 0.35, 'triangle', 0.1, i * 0.18)); },
    moeda() { tom(988, 0.08, 'square', 0.06); tom(1319, 0.2, 'square', 0.06, 0.07); },
    nivel() { [392, 523, 659, 784, 1047].forEach((f, i) => tom(f, 0.25, 'triangle', 0.12, i * 0.09)); }
  };
})();

/* ---------- Efeitos visuais ---------- */
BQ.fx = (function () {
  let canvas, c2, parts = [], rodando = false;
  function setup() {
    canvas = document.getElementById('fx-canvas'); c2 = canvas.getContext('2d');
    const r = () => { canvas.width = innerWidth * devicePixelRatio; canvas.height = innerHeight * devicePixelRatio; };
    r(); addEventListener('resize', r);
  }
  function loop() {
    c2.clearRect(0, 0, canvas.width, canvas.height);
    const dpr = devicePixelRatio;
    parts = parts.filter(p => p.vida > 0);
    parts.forEach(p => {
      p.vx *= 0.99; p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.vida--;
      c2.save(); c2.globalAlpha = Math.min(1, p.vida / 40); c2.translate(p.x * dpr, p.y * dpr); c2.rotate(p.rot);
      c2.fillStyle = p.cor;
      if (p.forma === 'estrela') { c2.beginPath(); for (let i = 0; i < 5; i++) { c2.lineTo(Math.cos((18 + i * 72) * Math.PI / 180) * p.s * dpr, -Math.sin((18 + i * 72) * Math.PI / 180) * p.s * dpr); c2.lineTo(Math.cos((54 + i * 72) * Math.PI / 180) * p.s * dpr * 0.45, -Math.sin((54 + i * 72) * Math.PI / 180) * p.s * dpr * 0.45); } c2.closePath(); c2.fill(); }
      else c2.fillRect(-p.s * dpr / 2, -p.s * dpr / 4, p.s * dpr, p.s * dpr / 2);
      c2.restore();
    });
    if (parts.length) requestAnimationFrame(loop); else { rodando = false; c2.clearRect(0, 0, canvas.width, canvas.height); }
  }
  function soltar(novas) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    parts.push(...novas); if (!rodando) { rodando = true; requestAnimationFrame(loop); }
  }
  const cores = ['#f5c24c', '#ffe08a', '#ffffff', '#c9962b', '#7dd3fc', '#f9a8d4'];
  return {
    setup,
    confete(qtd = 140) {
      const w = innerWidth;
      soltar(Array.from({ length: qtd }, () => ({ x: w / 2 + (Math.random() - .5) * w * .3, y: innerHeight * .35, vx: (Math.random() - .5) * 16, vy: -Math.random() * 14 - 4, g: 0.35, s: 6 + Math.random() * 8, rot: Math.random() * 6, vr: (Math.random() - .5) * .3, vida: 120 + Math.random() * 60, cor: cores[Math.floor(Math.random() * cores.length)], forma: Math.random() < .3 ? 'estrela' : 'ret' })));
    },
    faisca(x, y, qtd = 18) {
      soltar(Array.from({ length: qtd }, () => { const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 5; return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.12, s: 5 + Math.random() * 5, rot: 0, vr: .2, vida: 40 + Math.random() * 20, cor: cores[Math.floor(Math.random() * 3)], forma: 'estrela' }; }));
    },
    tremer(el) { el = el || document.getElementById('stage'); if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); },
    flutuar(texto, x, y, cls = '') {
      const f = document.createElement('div'); f.className = 'float-score ' + cls; f.textContent = texto;
      f.style.left = x + 'px'; f.style.top = y + 'px'; document.body.appendChild(f);
      setTimeout(() => f.remove(), 1100);
    },
    centro(el) { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
  };
})();

/* Fundo de estrelas animado */
BQ.ceu = function () {
  const cv = document.getElementById('sky'); if (!cv) return;
  const c = cv.getContext('2d'); let st = [];
  const r = () => { cv.width = innerWidth; cv.height = innerHeight; st = Array.from({ length: Math.round(innerWidth * innerHeight / 9000) }, () => ({ x: Math.random() * cv.width, y: Math.random() * cv.height, r: Math.random() * 1.4 + .2, f: Math.random() * Math.PI * 2, v: .005 + Math.random() * .02 })); };
  r(); addEventListener('resize', r);
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  (function draw() {
    c.clearRect(0, 0, cv.width, cv.height);
    st.forEach(s => { s.f += s.v; c.globalAlpha = .35 + Math.sin(s.f) * .35; c.fillStyle = s.r > 1.2 ? '#ffe7a3' : '#cfe0ff'; c.beginPath(); c.arc(s.x, s.y, s.r, 0, 7); c.fill(); });
    if (!reduz) requestAnimationFrame(draw);
  })();
};
