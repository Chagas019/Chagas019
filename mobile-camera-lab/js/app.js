/* MOBILE CAMERA LAB — motor de interação.
   Vanilla JS, um único loop de animação (rAF) e cada módulo só trabalha quando está visível. */
(function () {
  'use strict';

  const S = window.MCLScenes;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const easeInCubic = t => t * t * t;
  const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
  const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const MOBILE = matchMedia('(max-width: 900px)');
  let W = innerWidth, H = innerHeight;
  const DPR = () => Math.min(window.devicePixelRatio || 1, 1.75);

  const mouse = { x: W / 2, y: H / 2, nx: 0, ny: 0 };
  addEventListener('pointermove', e => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    mouse.nx = (e.clientX / W) * 2 - 1; mouse.ny = (e.clientY / H) * 2 - 1;
  }, { passive: true });

  /* ---------- loop único ---------- */
  const tickers = [];
  const resizers = [];
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    for (let i = 0; i < tickers.length; i++) tickers[i](dt, now);
    requestAnimationFrame(loop);
  }
  let rt;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      const wChanged = innerWidth !== W;
      W = innerWidth; H = innerHeight;
      resizers.forEach(f => f(wChanged));
    }, 120);
  });

  const visible = el => { const r = el.getBoundingClientRect(); return r.bottom > -50 && r.top < H + 50; };
  const pinProgress = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - H), 0, 1); };

  function canvasFit(canvas, maxDpr) {
    const d = Math.min(DPR(), maxDpr || 2);
    const r = canvas.getBoundingClientRect();
    const w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    return { w: w, h: h, d: d, cw: r.width, ch: r.height };
  }

  /* =========================================================
     LENTE — desenhada em canvas: anel metálico, diafragma e reflexos
     ========================================================= */
  function drawLens(ctx, o) {
    const cx = o.cx, cy = o.cy, R = o.R, gR = R * 0.84;
    const detail = o.detail !== false && R < Math.hypot(o.w, o.h);
    if (detail) {
      ctx.save();
      let g = '#1a1d24';
      if (ctx.createConicGradient) {
        g = ctx.createConicGradient(o.rot, cx, cy);
        [['#3b414e', 0], ['#0c0e13', 0.13], ['#646e80', 0.26], ['#12151b', 0.4], ['#2c323d', 0.55], ['#0a0c10', 0.7], ['#4c5466', 0.85], ['#3b414e', 1]].forEach(s => g.addColorStop(s[1], s[0]));
      }
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.2, 0, TAU); ctx.arc(cx, cy, R, 0, TAU, true); ctx.fill();
      // serrilhado do anel de foco
      ctx.strokeStyle = 'rgba(255,255,255,0.13)';
      ctx.lineWidth = Math.max(1, R * 0.006);
      ctx.beginPath();
      for (let i = 0; i < 140; i++) {
        const a = o.rot * 1.6 + (i * TAU) / 140;
        const c = Math.cos(a), s = Math.sin(a);
        ctx.moveTo(cx + c * R * 1.14, cy + s * R * 1.14);
        ctx.lineTo(cx + c * R * 1.195, cy + s * R * 1.195);
      }
      ctx.stroke();
      // gravação no anel
      const txt = 'MOBILE CAMERA LAB  ·  26MM  ƒ/1.6  ·  ASPH  ·  ∞  ·  OIS  ·  ';
      const fs = Math.max(7, R * 0.042);
      ctx.font = '500 ' + fs + 'px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(214,226,255,0.55)';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const rr = R * 1.07, step = (fs * 0.72) / rr;
      let a0 = -Math.PI / 2 - o.rot * 0.6;
      for (let i = 0; i < txt.length && i * step < TAU - step; i++) {
        const a = a0 + i * step;
        ctx.save();
        ctx.translate(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
        ctx.rotate(a + Math.PI / 2);
        ctx.fillText(txt[i], 0, 0);
        ctx.restore();
      }
      // cano interno
      g = ctx.createRadialGradient(cx, cy, gR, cx, cy, R);
      g.addColorStop(0, '#010203'); g.addColorStop(0.6, '#0b0e14'); g.addColorStop(1, '#1b2029');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.arc(cx, cy, gR, 0, TAU, true); ctx.fill();
      ctx.restore();
    }

    // vidro + imagem
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, gR, 0, TAU); ctx.clip();
    ctx.fillStyle = '#000';
    ctx.fillRect(cx - gR, cy - gR, gR * 2, gR * 2);
    if (o.photo) {
      const p = o.photo, s = Math.max(o.w / p.width, o.h / p.height) * (o.zoom || 1.12);
      const dw = p.width * s, dh = p.height * s;
      ctx.drawImage(p, (o.w - dw) / 2 - o.tx * 24, (o.h - dh) / 2 - o.ty * 16, dw, dh);
      if (o.photoAlpha < 1) { ctx.fillStyle = 'rgba(2,4,10,' + (1 - o.photoAlpha) + ')'; ctx.fillRect(cx - gR, cy - gR, gR * 2, gR * 2); }
    }
    // diafragma de 7 lâminas
    if (o.aperture < 0.995) {
      const N = 7, hole = gR * (0.1 + 0.9 * o.aperture), rot = (1 - o.aperture) * 1.2 + o.rot * 0.25;
      const pts = [];
      for (let i = 0; i < N; i++) { const a = rot + (i * TAU) / N; pts.push([cx + Math.cos(a) * hole, cy + Math.sin(a) * hole]); }
      ctx.beginPath();
      ctx.arc(cx, cy, gR + 2, 0, TAU);
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < N; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      const bg = ctx.createRadialGradient(cx, cy, hole, cx, cy, gR);
      bg.addColorStop(0, '#11151d'); bg.addColorStop(1, '#040507');
      ctx.fillStyle = bg;
      ctx.fill('evenodd');
      ctx.strokeStyle = 'rgba(140,165,215,0.22)';
      ctx.lineWidth = Math.max(1, gR * 0.006);
      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        const p = pts[i], q = pts[(i + N - 1) % N];
        const dx = p[0] - q[0], dy = p[1] - q[1], l = Math.hypot(dx, dy) || 1;
        ctx.moveTo(p[0], p[1]);
        ctx.lineTo(p[0] + (dx / l) * gR * 2, p[1] + (dy / l) * gR * 2);
      }
      ctx.stroke();
    }
    // revestimento e reflexos
    const ref = o.reflect == null ? 1 : o.reflect;
    if (ref > 0.01) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = ref;
      const hx = cx - gR * 0.38 - o.tx * gR * 0.25, hy = cy - gR * 0.4 - o.ty * gR * 0.25;
      let g = ctx.createRadialGradient(hx, hy, 0, hx, hy, gR * 0.75);
      g.addColorStop(0, 'rgba(150,180,255,0.22)'); g.addColorStop(1, 'rgba(150,180,255,0)');
      ctx.fillStyle = g; ctx.fillRect(cx - gR, cy - gR, gR * 2, gR * 2);
      ctx.lineWidth = gR * 0.05;
      ctx.strokeStyle = 'rgba(150,90,255,0.16)';
      ctx.beginPath(); ctx.arc(cx + o.tx * 6, cy + o.ty * 6, gR * 0.74, 3.6 + o.tx * 0.3, 4.9 + o.tx * 0.3); ctx.stroke();
      ctx.strokeStyle = 'rgba(60,255,190,0.08)';
      ctx.beginPath(); ctx.arc(cx, cy, gR * 0.56, 0.4 - o.ty * 0.3, 1.5 - o.ty * 0.3); ctx.stroke();
      ctx.lineWidth = Math.max(1, gR * 0.012);
      ctx.strokeStyle = 'rgba(95,178,255,0.45)';
      ctx.beginPath(); ctx.arc(cx, cy, gR * 0.985, 0, TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.beginPath(); ctx.ellipse(hx + gR * 0.08, hy + gR * 0.04, gR * 0.11, gR * 0.045, -0.7, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  /* =========================================================
     01 HERO — mergulho na lente
     ========================================================= */
  function initHero() {
    const hero = $('.hero'), stage = $('.hero__stage'), canvas = $('.hero__lens');
    const ctx = canvas.getContext('2d');
    const title = $('.hero__title');
    const ghost = title.cloneNode(true);
    ghost.classList.add('hero__title--ghost');
    ghost.removeAttribute('aria-label');
    ghost.setAttribute('aria-hidden', 'true');
    canvas.after(ghost);
    const lines = [$$('.hl', title), $$('.hl', ghost)];
    const copy = $('.hero__copy'), veil = $('.hero__veil'), cue = $('.hero__scroll');

    let photo = null, photoKey = '';
    function buildPhoto() {
      const portrait = H > W * 1.1;
      const key = portrait ? 'p' : 'l';
      if (key === photoKey) return;
      photoKey = key;
      photo = portrait ? S.render('landscape', 900, 1500, { seed: 11, sunX: 0.5, horizon: 0.56 }) : S.render('landscape', 1700, 1000, { seed: 11 });
    }
    buildPhoto();

    const parts = [];
    const nParts = RM ? 0 : (MOBILE.matches ? 55 : 130);
    for (let i = 0; i < nParts; i++) parts.push({ a: Math.random() * TAU, d: 1 + Math.random() * 4, s: 0.25 + Math.random() * 0.6, l: 0.05 + Math.random() * 0.25 });

    let dims = canvasFit(canvas, 1.75);
    let p = 0, tx = 0, ty = 0, t0 = performance.now();
    let go = { x: ghost.offsetLeft, y: ghost.offsetTop };

    resizers.push(wChanged => { dims = canvasFit(canvas, 1.75); if (wChanged) buildPhoto(); go = { x: ghost.offsetLeft, y: ghost.offsetTop }; if (RM) draw(0, performance.now()); });

    const FSTOPS = [1.4, 1.8, 2, 2.8, 4, 5.6, 8, 11, 16];
    function draw(dt, now) {
      const w = dims.cw, h = dims.ch, d = dims.d;
      const target = RM ? 0 : pinProgress(hero);
      p = RM ? 0 : lerp(p, target, Math.min(1, dt * 7));
      const intro = RM ? 1 : clamp((now - t0) / 1700, 0, 1);
      tx = lerp(tx, mouse.nx, Math.min(1, dt * 3));
      ty = lerp(ty, mouse.ny, Math.min(1, dt * 3));
      const mob = MOBILE.matches;
      const lx = mob ? w * 0.5 : w * 0.69, ly = mob ? h * 0.47 : h * 0.52;
      const r0 = mob ? Math.min(w * 0.31, h * 0.2) : Math.min(w * 0.19, h * 0.26);
      const k = smooth(0.1, 0.86, p);
      const cx = lerp(lx + tx * 14, w / 2, easeInOut(k)), cy = lerp(ly + ty * 10, h / 2, easeInOut(k));
      const Rmax = Math.hypot(w, h) / 2 / 0.84 * 1.04;
      const R = lerp(r0 * (0.92 + 0.08 * easeOutCubic(intro)), Rmax, easeInCubic(k));
      const introAp = easeOutCubic(smooth(0.15, 1, intro)) * 0.38;
      const ap = clamp(lerp(introAp + Math.sin(now / 1400) * 0.015, 1, smooth(0.04, 0.5, p)), 0, 1);
      const rot = p * 2.2 + now * 0.00004 + (1 - easeOutCubic(intro)) * -1.2;

      ctx.setTransform(d, 0, 0, d, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // partículas de luz convergindo para a lente
      const fade = (1 - smooth(0.05, 0.4, p)) * intro;
      if (parts.length && fade > 0.01) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        for (const q of parts) {
          q.d -= q.s * dt * (0.6 + 1 / q.d);
          q.a += dt * 0.18 / q.d;
          if (q.d < 0.86) { q.d = 2.6 + Math.random() * 2.4; q.a = Math.random() * TAU; }
          const c = Math.cos(q.a), s = Math.sin(q.a);
          const x1 = cx + c * q.d * R, y1 = cy + s * q.d * R;
          const x2 = cx + c * (q.d + q.l) * R, y2 = cy + s * (q.d + q.l) * R;
          const al = Math.min(1, (q.d - 0.86) * 1.5) * Math.min(1, (5 - q.d) * 0.5) * 0.7 * fade;
          ctx.strokeStyle = 'rgba(150,195,255,' + al.toFixed(3) + ')';
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        }
        ctx.globalCompositeOperation = 'source-over';
      }

      drawLens(ctx, { cx: cx, cy: cy, R: R, w: w, h: h, aperture: ap, rot: rot, photo: photo, photoAlpha: lerp(0.5, 1, smooth(0.15, 0.7, p)), tx: tx, ty: ty, zoom: lerp(1.25, 1.08, k), reflect: 1 - smooth(0.4, 0.8, p) });

      // HUD de foco
      const hud = (1 - smooth(0, 0.18, p)) * smooth(0.45, 1, intro);
      if (hud > 0.01) {
        ctx.globalAlpha = hud;
        const b = R * (mob ? 1.28 : 1.32), L = R * 0.16;
        ctx.strokeStyle = 'rgba(95,178,255,0.85)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(sg => {
          const x = cx + sg[0] * b, y = cy + sg[1] * b;
          ctx.moveTo(x, y - sg[1] * -L); ctx.lineTo(x, y); ctx.lineTo(x - sg[0] * L, y);
        });
        ctx.stroke();
        if (!mob) {
          const f = FSTOPS[Math.round((1 - ap) * 8)];
          ctx.font = '500 11px "JetBrains Mono", monospace';
          ctx.fillStyle = 'rgba(220,230,255,0.75)';
          ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
          ctx.fillText('AF-C  ●  FOCO TRAVADO', cx + b, cy - b - 10);
          ctx.textAlign = 'left'; ctx.textBaseline = 'top';
          const iso = 100 + Math.round(Math.abs(tx) * 3) * 100;
          ctx.fillText('ISO ' + iso + '  ·  1/250  ·  ƒ/' + f + '  ·  ' + (ty >= 0 ? '+' : '−') + Math.abs(ty * 0.7).toFixed(1) + ' EV', cx - b, cy + b + 10);
          // régua de distância de foco
          const sx = cx + b + 26;
          ctx.fillStyle = 'rgba(220,230,255,0.35)';
          for (let i = 0; i <= 20; i++) ctx.fillRect(sx, cy - b + (i * 2 * b) / 20, i % 5 ? 4 : 9, 1);
          ctx.fillStyle = '#5fb2ff';
          ctx.fillRect(sx - 6, cy + ty * b * 0.8 - 1, 18, 2);
        }
        ctx.globalAlpha = 1;
      }

      // tipografia se abre ao redor da lente
      const sp = smooth(0.02, 0.42, p);
      const off = [-0.32, 0.3, -0.22];
      for (const set of lines) set.forEach((el, i) => { el.style.transform = sp ? 'translate3d(' + (off[i] * sp * 100).toFixed(2) + 'vw,0,0)' : ''; });
      const op = (1 - sp * 1.25).toFixed(3);
      title.style.opacity = op; ghost.style.opacity = op;
      const fs = (100 + sp * 25).toFixed(1) + '%';
      if (title.style.fontStretch !== fs) { title.style.fontStretch = fs; ghost.style.fontStretch = fs; }
      ghost.style.clipPath = 'circle(' + (R * 0.84).toFixed(1) + 'px at ' + (cx - go.x).toFixed(1) + 'px ' + (cy - go.y).toFixed(1) + 'px)';
      copy.style.opacity = RM ? '' : (1 - smooth(0, 0.16, p)).toFixed(3);
      copy.style.pointerEvents = p > 0.15 ? 'none' : '';
      if (cue) cue.style.opacity = (1 - smooth(0, 0.08, p)).toFixed(3);
      veil.style.opacity = (smooth(0.86, 1, p) * 0.92).toFixed(3);
    }

    if (RM) { draw(0, performance.now()); return; }
    tickers.push((dt, now) => { if (visible(stage) || pinProgress(hero) < 1) draw(dt, now); });
  }

  /* =========================================================
     02 MANIFESTO — palavras acendem com a rolagem
     ========================================================= */
  function initManifesto() {
    const el = $('[data-words]');
    const words = [];
    (function split(node) {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(t => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
            const s = document.createElement('span');
            s.className = 'w'; s.textContent = t;
            frag.appendChild(s); words.push(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) split(n);
      });
    })(el);
    const track = $('.marquee__track'), sec = $('.manifesto');
    let lit = -1;
    tickers.push(() => {
      if (!visible(sec)) return;
      const r = el.getBoundingClientRect();
      const p = RM ? 1 : clamp((H * 0.82 - r.top) / (r.height + H * 0.25), 0, 1);
      const n = Math.round(p * words.length * 1.08);
      if (n !== lit) { words.forEach((w, i) => w.classList.toggle('on', i < n)); lit = n; }
      if (!RM) {
        const half = track.scrollWidth / 2;
        const x = ((window.scrollY - sec.offsetTop) * 0.35) % half;
        track.style.transform = 'translate3d(' + (-(x < 0 ? x + half : x)).toFixed(1) + 'px,0,0)';
      }
    });
  }

  /* =========================================================
     03 LABORATÓRIO — trilho horizontal fixado
     ========================================================= */
  function initLab() {
    const sec = $('.lab'), track = $('.lab__track'), count = $('.lab__count b');
    const tools = $$('.tool', track);
    let dist = 0, x = 0;
    function layout() {
      if (MOBILE.matches) { sec.style.height = ''; track.style.transform = ''; dist = 0; return; }
      dist = Math.max(0, track.scrollWidth - W);
      sec.style.height = (dist + H) + 'px';
    }
    layout();
    resizers.push(layout);
    document.fonts && document.fonts.ready.then(layout);

    let painted = false;
    const paintAll = () => {
      $$('canvas[data-scene]', sec).forEach(c => S.paint(c, c.dataset.scene, { seed: +c.dataset.seed }));
      painted = true;
    };
    new IntersectionObserver((es) => { if (es[0].isIntersecting && !painted) paintAll(); }, { rootMargin: '100% 0px' }).observe(sec);
    resizers.push(() => { if (painted) paintAll(); });

    tickers.push(dt => {
      if (!dist || !visible(sec)) return;
      const p = pinProgress(sec);
      x = RM ? p * dist : lerp(x, p * dist, Math.min(1, dt * 9));
      track.style.transform = 'translate3d(' + (-x).toFixed(1) + 'px,0,0)';
      const i = clamp(Math.round((x / (dist || 1)) * (tools.length - 1)), 0, tools.length - 1);
      const t = String(i + 1).padStart(2, '0');
      if (count.textContent !== t) count.textContent = t;
    });

    // composição: alterna grades
    const gs = $$('.tool__grid g');
    let gi = 0;
    if (gs.length) { gs[0].classList.add('on'); setInterval(() => { gs[gi].classList.remove('on'); gi = (gi + 1) % gs.length; gs[gi].classList.add('on'); }, 2200); }

    // profundidade: ƒ segue o ponteiro, bokeh cresce/encolhe
    const bk = $('canvas[data-scene=bokeh]'), fl = $('.tool__fstop');
    if (bk) {
      const media = bk.parentElement;
      const F = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16];
      let pend = null;
      const setF = (rx) => {
        const i = Math.round(clamp(rx, 0, 1) * (F.length - 1));
        fl.textContent = 'ƒ/' + F[i];
        if (pend) return;
        pend = requestAnimationFrame(() => {
          pend = null;
          const ctx = bk.getContext('2d');
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          const c = S.render('bokeh', bk.width / 2, bk.height / 2, { seed: 5, size: lerp(1.5, 0.18, i / (F.length - 1)) });
          ctx.drawImage(c, 0, 0, bk.width, bk.height);
        });
      };
      media.addEventListener('pointermove', e => { const r = media.getBoundingClientRect(); setF((e.clientX - r.left) / r.width); });
      media.addEventListener('pointerleave', () => setF(0));
    }
  }

  /* ---------- laboratório de luz (esfera) ---------- */
  function initLightLab() {
    const c = $('.lightlab');
    if (!c) return;
    const ctx = c.getContext('2d');
    let dims = canvasFit(c, 2), lx = 0.25, ly = 0.25, tlx = 0.25, tly = 0.25, hover = false;
    resizers.push(() => { dims = canvasFit(c, 2); });
    const media = c.parentElement;
    media.addEventListener('pointermove', e => { const r = media.getBoundingClientRect(); tlx = (e.clientX - r.left) / r.width; tly = (e.clientY - r.top) / r.height; hover = true; });
    media.addEventListener('pointerleave', () => { hover = false; });
    tickers.push((dt, now) => {
      if (!visible(c)) return;
      if (!hover && !RM) { tlx = 0.5 + Math.cos(now / 1800) * 0.36; tly = 0.32 + Math.sin(now / 1800) * 0.2; }
      lx = lerp(lx, tlx, Math.min(1, dt * 6)); ly = lerp(ly, tly, Math.min(1, dt * 6));
      const w = dims.w, h = dims.h;
      const sx = w * 0.5, sy = h * 0.56, R = Math.min(w, h) * 0.2;
      const Lx = lx * w, Ly = ly * h;
      // parede e chão
      let g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#07090f'); g.addColorStop(0.72, '#0d1220'); g.addColorStop(0.721, '#111829'); g.addColorStop(1, '#05070c');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      g = ctx.createRadialGradient(Lx, Ly, 0, Lx, Ly, Math.max(w, h) * 0.8);
      g.addColorStop(0, 'rgba(95,140,255,0.28)'); g.addColorStop(1, 'rgba(95,140,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      // sombra
      const dx = sx - Lx, dy = sy - Ly, dl = Math.hypot(dx, dy) || 1;
      const floor = sy + R;
      const shX = sx + (dx / dl) * R * 1.3 * clamp(dl / (R * 3), 0.2, 1.6);
      const hard = clamp(1 - dl / (w * 0.9), 0.1, 1);
      ctx.save();
      ctx.translate(shX, floor);
      ctx.scale(1, 0.22);
      g = ctx.createRadialGradient(0, 0, R * 0.2 * hard, 0, 0, R * (1.4 + (1 - hard)));
      g.addColorStop(0, 'rgba(0,0,0,0.85)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R * 2.6, 0, TAU); ctx.fill();
      ctx.restore();
      // esfera
      const hx = sx - (dx / dl) * R * 0.55, hy = sy - (dy / dl) * R * 0.55;
      g = ctx.createRadialGradient(hx, hy, R * 0.02, sx, sy, R);
      g.addColorStop(0, '#f4f7ff'); g.addColorStop(0.18, '#9fc0ff'); g.addColorStop(0.55, '#2b54c8'); g.addColorStop(0.9, '#060c22'); g.addColorStop(1, '#0b1636');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, R, 0, TAU); ctx.fill();
      // luz de recorte
      ctx.strokeStyle = 'rgba(95,178,255,0.35)'; ctx.lineWidth = R * 0.03;
      const ra = Math.atan2(dy, dx);
      ctx.beginPath(); ctx.arc(sx, sy, R * 0.985, ra - 0.8, ra + 0.8); ctx.stroke();
      // fonte de luz
      ctx.globalCompositeOperation = 'lighter';
      g = ctx.createRadialGradient(Lx, Ly, 0, Lx, Ly, R * 0.7);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.1, 'rgba(190,215,255,0.8)'); g.addColorStop(1, 'rgba(95,140,255,0)');
      ctx.fillStyle = g; ctx.fillRect(Lx - R, Ly - R, R * 2, R * 2);
      ctx.globalCompositeOperation = 'source-over';
    });
  }

  /* =========================================================
     04 TRILHAS — acordeão + prévia que segue o cursor
     ========================================================= */
  function initPaths() {
    const items = $$('.path');
    const prev = $('.paths__preview'), pc = $('canvas', prev);
    const cache = new Map();
    items.forEach((li, idx) => {
      const btn = $('.path__row', li), body = $('.path__body', li);
      btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') === 'true';
        items.forEach(o => { $('.path__row', o).setAttribute('aria-expanded', 'false'); $('.path__body', o).hidden = true; });
        if (!open) {
          btn.setAttribute('aria-expanded', 'true');
          body.hidden = false;
          body.classList.remove('is-anim'); void body.offsetWidth; body.classList.add('is-anim');
        }
      });
      if (!FINE) return;
      btn.addEventListener('pointerenter', () => {
        if (!cache.has(idx)) cache.set(idx, S.render(li.dataset.scene, 600, 800, { seed: +li.dataset.seed, sunX: 0.5 }));
        pc.width = 600; pc.height = 800;
        pc.getContext('2d').drawImage(cache.get(idx), 0, 0);
        prev.classList.add('on');
      });
      btn.addEventListener('pointerleave', () => prev.classList.remove('on'));
    });
    if (!FINE) return;
    let px = mouse.x, py = mouse.y, rot = 0;
    tickers.push(dt => {
      if (!prev.classList.contains('on') && prev.style.opacity === '0') return;
      const k = Math.min(1, dt * 8);
      const nx = lerp(px, mouse.x, k), ny = lerp(py, mouse.y, k);
      rot = lerp(rot, clamp((mouse.x - px) * 0.25, -12, 12), k);
      px = nx; py = ny;
      prev.style.translate = (px + 40) + 'px ' + (py - 200) + 'px';
      prev.style.rotate = rot.toFixed(2) + 'deg';
    });
  }

  /* =========================================================
     05 SIMULADOR DE CÂMERA
     ========================================================= */
  function initSim() {
    const cv = $('.viewfinder__canvas');
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    const vf = $('.viewfinder'), focusEl = $('.viewfinder__focus');
    const hc = $('.histo__canvas'), hctx = hc.getContext('2d');
    const ISO = [50, 100, 200, 400, 800, 1600, 3200, 6400];
    const SH = [1 / 4000, 1 / 2000, 1 / 1000, 1 / 500, 1 / 250, 1 / 125, 1 / 60, 1 / 30, 1 / 15, 1 / 8, 1 / 4, 1 / 2, 1, 2, 4];
    const SHL = ['1/4000', '1/2000', '1/1000', '1/500', '1/250', '1/125', '1/60', '1/30', '1/15', '1/8', '1/4', '1/2', '1"', '2"', '4"'];
    const FS = [1.4, 1.8, 2, 2.8, 4, 5.6, 8, 11, 16];
    const st = { iso: 3, shutter: 7, aperture: 3, wb: 0, tripod: false, zebra: false, grid: 0, focus: 'fg' };
    const GRIDS = ['terços', 'áurea', 'nenhuma'];
    const out = {};
    $$('[data-out]').forEach(el => { out[el.dataset.out] = el; });
    const inputs = {};
    $$('[data-ctrl]').forEach(el => { inputs[el.dataset.ctrl] = el; });

    let IW = 960, IH = 600, bg, fg, cache = new Map();
    const hasFilter = (() => { const t = document.createElement('canvas').getContext('2d'); t.filter = 'blur(2px)'; return t.filter === 'blur(2px)'; })();
    function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
    function blur(src, px) {
      if (px < 0.6) return src;
      const c = mk(src.width, src.height), x = c.getContext('2d');
      if (hasFilter) { x.filter = 'blur(' + px.toFixed(1) + 'px)'; x.drawImage(src, 0, 0); return c; }
      const s = 1 / (1 + px / 2.2), t = mk(Math.max(1, src.width * s | 0), Math.max(1, src.height * s | 0));
      const tx = t.getContext('2d'); tx.imageSmoothingQuality = 'high';
      tx.drawImage(src, 0, 0, t.width, t.height);
      x.imageSmoothingQuality = 'high';
      x.drawImage(t, 0, 0, c.width, c.height);
      return c;
    }
    function build() {
      const r = vf.getBoundingClientRect();
      const ar = r.width / Math.max(1, r.height);
      IW = MOBILE.matches ? 720 : 960; IH = Math.round(IW / ar);
      cv.width = IW; cv.height = IH;
      bg = S.render('city', IW, IH, { seed: 31, trails: -1, vignette: false, ground: 0.7 });
      fg = S.render('foreground', IW, IH);
      cache = new Map();
    }
    function cached(key, fn) { if (!cache.has(key)) cache.set(key, fn()); return cache.get(key); }

    const ev = () => Math.log2(ISO[st.iso] / 400) + Math.log2(SH[st.shutter] / (1 / 30)) - 2 * Math.log2(FS[st.aperture] / 2.8);

    let queued = false;
    function request() { if (!queued) { queued = true; requestAnimationFrame(render); } }

    function render() {
      queued = false;
      if (!bg) build();
      const f = FS[st.aperture], k = 2.8 / f;
      const bgBlur = st.focus === 'fg' ? 7 * k : 0;
      const fgBlur = st.focus === 'bg' ? 9 * k : 0;
      const t = SH[st.shutter];
      const len = Math.max(0.006, 0.9 * Math.sqrt(clamp(t / 2, 0, 1)));

      const B = cached('bg' + bgBlur.toFixed(1), () => blur(bg, bgBlur));
      const F = cached('fg' + fgBlur.toFixed(1), () => blur(fg, fgBlur));
      const T = cached('tr' + st.shutter + '-' + (bgBlur * 0.5).toFixed(1), () => {
        const c = mk(IW, IH);
        S.drawTrails(c.getContext('2d'), IW, IH, len, IH * 0.7, 31);
        return blur(c, bgBlur * 0.5);
      });

      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.drawImage(B, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(T, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(F, 0, 0);

      // tremido de mão: exposições longas sem tripé
      if (!st.tripod && t > 1 / 30) {
        const shake = clamp(Math.log2(t * 30) / 5, 0, 1);
        const snap = mk(IW, IH); snap.getContext('2d').drawImage(cv, 0, 0);
        for (let i = 1; i <= 3; i++) {
          ctx.globalAlpha = 0.42 / i;
          ctx.drawImage(snap, shake * 7 * i, -shake * 4 * i);
          ctx.drawImage(snap, -shake * 5 * i, shake * 3 * i);
        }
        ctx.globalAlpha = 1;
      }

      // revelação: exposição, temperatura, ruído, alerta de realces e histograma
      const img = ctx.getImageData(0, 0, IW, IH), d = img.data;
      const gain = 1.9 * Math.pow(2, ev());
      const wb = st.wb / 100;
      const rg = gain * (1 + 0.2 * wb), gg = gain * (1 + 0.03 * wb), bgn = gain * (1 - 0.22 * wb);
      const iso = ISO[st.iso];
      const noise = iso > 200 ? Math.log2(iso / 200) * 7 : 0;
      const hist = new Uint32Array(64);
      for (let i = 0, px = 0; i < d.length; i += 4, px++) {
        let r = d[i] * rg, g = d[i + 1] * gg, b = d[i + 2] * bgn;
        if (noise) {
          const n = (Math.random() - 0.5) * noise * 2;
          r += n + (Math.random() - 0.5) * noise; g += n; b += n + (Math.random() - 0.5) * noise;
        }
        r = r > 255 ? 255 : r < 0 ? 0 : r;
        g = g > 255 ? 255 : g < 0 ? 0 : g;
        b = b > 255 ? 255 : b < 0 ? 0 : b;
        const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        hist[(l / 4.01) | 0]++;
        if (st.zebra && l > 247) {
          const x = px % IW, y = (px / IW) | 0;
          if (((x + y) >> 3) & 1) { r = 255; g = 40; b = 90; }
        }
        d[i] = r; d[i + 1] = g; d[i + 2] = b;
      }
      ctx.putImageData(img, 0, 0);
      drawHist(hist);
      updateUI();
    }

    function drawHist(hist) {
      const dd = canvasFit(hc, 2), w = dd.w, h = dd.h;
      hctx.clearRect(0, 0, w, h);
      let max = 1;
      for (let i = 1; i < 63; i++) max = Math.max(max, hist[i]);
      const bw = w / 64;
      for (let i = 0; i < 64; i++) {
        const v = Math.min(1, hist[i] / max);
        const clip = (i === 0 || i === 63) && hist[i] > max * 0.15;
        hctx.fillStyle = clip ? '#ff3b6a' : 'rgba(95,178,255,' + (0.35 + 0.65 * (i / 64)) + ')';
        hctx.fillRect(i * bw, h - v * h, bw - 1, v * h);
      }
    }

    function updateUI() {
      const e = ev();
      out.iso.textContent = ISO[st.iso];
      out.shutter.textContent = SHL[st.shutter];
      out.aperture.textContent = 'ƒ/' + FS[st.aperture];
      out.wb.textContent = Math.round(5200 + st.wb * 18) + 'K';
      out.triad.textContent = 'ISO ' + ISO[st.iso] + ' · ' + SHL[st.shutter] + ' · ƒ/' + FS[st.aperture];
      out.ev.textContent = (e >= 0 ? '+' : '−') + Math.abs(e).toFixed(1) + ' EV';
      out.focus.textContent = 'FOCO: ' + (st.focus === 'fg' ? 'PRIMEIRO PLANO' : 'FUNDO');
      $('.meter__needle').style.left = (50 + (clamp(e, -3, 3) / 3) * 50) + '%';
      const a = Math.abs(e);
      out.status.textContent = a < 0.4 ? 'Exposição correta.' : e < -1.5 ? 'Muito escura — subexposta.' : e < 0 ? 'Um pouco escura.' : e > 1.5 ? 'Estourada — superexposta.' : 'Um pouco clara.';
      const t = SH[st.shutter], f = FS[st.aperture], iso = ISO[st.iso];
      out.tip.textContent = (!st.tripod && t >= 1 / 15) ? 'Velocidade lenta sem apoio: a foto tremeu. Ative o tripé ou use 1/60 ou mais rápido.'
        : iso >= 1600 ? 'ISO alto clareia a cena, mas traz ruído. Se der, abra o diafragma ou use tripé.'
        : t >= 0.5 ? 'Longa exposição: os carros viraram rastros de luz. É assim que se fotografa a cidade à noite.'
        : f <= 2 ? 'Abertura ampla: entra muita luz e o fundo desfoca. Toque no fundo para inverter o foco.'
        : f >= 8 ? 'Abertura fechada: mais nitidez em profundidade, porém menos luz no sensor.'
        : t <= 1 / 500 ? 'Velocidade alta: o movimento congela — os faróis viram pontos.'
        : 'Dica: abertura maior (ƒ menor) deixa entrar mais luz e desfoca o fundo.';
      Object.keys(inputs).forEach(k => {
        const el = inputs[k];
        el.value = st[k];
        el.style.setProperty('--fill', ((st[k] - el.min) / (el.max - el.min)) * 100 + '%');
      });
      el$('tripod').setAttribute('aria-pressed', String(st.tripod));
      el$('zebra').setAttribute('aria-pressed', String(st.zebra));
      $('[data-cycle=grid] b').textContent = GRIDS[st.grid];
      $$('.viewfinder__grid g').forEach(g => g.classList.toggle('on', g.dataset.grid === ['thirds', 'golden', ''][st.grid]));
    }
    const el$ = n => $('[data-toggle=' + n + ']');

    Object.keys(inputs).forEach(k => inputs[k].addEventListener('input', () => { st[k] = +inputs[k].value; request(); }));
    $$('[data-toggle]').forEach(b => b.addEventListener('click', () => { st[b.dataset.toggle] = !st[b.dataset.toggle]; request(); }));
    $('[data-cycle=grid]').addEventListener('click', () => { st.grid = (st.grid + 1) % 3; updateUI(); });
    $$('[data-preset]').forEach(b => b.addEventListener('click', () => {
      const p = b.dataset.preset;
      if (p === 'trails') Object.assign(st, { iso: 1, shutter: 13, aperture: 7, tripod: true, focus: 'bg' });
      if (p === 'portrait') Object.assign(st, { iso: 3, shutter: 5, aperture: 0, tripod: false, focus: 'fg' });
      if (p === 'freeze') Object.assign(st, { iso: 6, shutter: 3, aperture: 2, focus: 'bg' });
      if (p === 'auto') {
        let best = st.iso, bv = 99;
        for (let i = 0; i < ISO.length; i++) { st.iso = i; const v = Math.abs(ev()); if (v < bv) { bv = v; best = i; } }
        st.iso = best;
        if (bv > 0.6) {
          let bs = st.shutter; bv = 99;
          const maxS = st.tripod ? SH.length - 1 : 7;
          for (let i = 0; i <= maxS; i++) { st.shutter = i; const v = Math.abs(ev()); if (v < bv) { bv = v; bs = i; } }
          st.shutter = bs;
        }
      }
      setFocusMark();
      request();
    }));

    function setFocusMark(x, y) {
      if (x == null) { x = st.focus === 'fg' ? 0.22 : 0.68; y = st.focus === 'fg' ? 0.45 : 0.42; }
      focusEl.style.left = (x * 100) + '%';
      focusEl.style.top = (y * 100) + '%';
      focusEl.classList.remove('pulse'); void focusEl.offsetWidth; focusEl.classList.add('pulse');
    }
    vf.addEventListener('click', e => {
      const r = vf.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      const px = fg.getContext('2d').getImageData(clamp(x * IW | 0, 0, IW - 1), clamp(y * IH | 0, 0, IH - 1), 1, 1).data;
      st.focus = px[3] > 40 ? 'fg' : 'bg';
      setFocusMark(x, y);
      request();
    });

    resizers.push(() => { const r = vf.getBoundingClientRect(); if (Math.abs(r.width / r.height - IW / IH) > 0.02) { bg = null; request(); } });
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { request(); o.disconnect(); } }, { rootMargin: '60% 0px' }).observe(vf);
    updateUI();
  }

  /* ---------- antes / depois ---------- */
  function initCompare() {
    const frame = $('.compare__frame'), range = $('.compare__range');
    const before = $('.compare__img--before'), after = $('.compare__img--after');
    let painted = false;
    function paint() {
      const r = frame.getBoundingClientRect(), d = Math.min(DPR(), 2);
      const w = Math.round(r.width * d), h = Math.round(r.height * d);
      const src = S.render('landscape', w, h, { seed: 77, sunX: 0.38 });
      [before, after].forEach(c => { c.width = w; c.height = h; c.getContext('2d').drawImage(src, 0, 0); });
      painted = true;
    }
    new IntersectionObserver((es) => { if (es[0].isIntersecting && !painted) paint(); }, { rootMargin: '50% 0px' }).observe(frame);
    resizers.push(wc => { if (painted && wc) paint(); });
    const set = v => { range.value = v; frame.style.setProperty('--pos', v + '%'); };
    range.addEventListener('input', () => set(range.value));
    range.style.pointerEvents = 'none';
    let drag = false;
    const fromX = e => { const r = frame.getBoundingClientRect(); set(clamp(((e.clientX - r.left) / r.width) * 100, 0, 100).toFixed(1)); };
    frame.addEventListener('pointerdown', e => { drag = true; frame.setPointerCapture(e.pointerId); fromX(e); });
    frame.addEventListener('pointermove', e => { if (drag) fromX(e); });
    frame.addEventListener('pointerup', () => { drag = false; });
    frame.addEventListener('pointercancel', () => { drag = false; });
  }

  /* =========================================================
     06 iPHONE / ANDROID
     ========================================================= */
  function initDevice() {
    const DATA = {
      ios: {
        name: 'iPhone',
        modes: ['Cinema', 'Vídeo', 'Foto', 'Retrato', 'Pano'],
        feats: [
          ['ProRAW e resolução máxima', 'Ative em Ajustes › Câmera › Formatos. Mais informação para recuperar sombras e realces na edição.', 'Foto', 'raw'],
          ['Estilos fotográficos', 'Defina tom e calor antes do clique — um “filme” próprio, aplicado com inteligência à pele e ao céu.', 'Foto', 'style'],
          ['Modo Noite', 'Liga sozinho no escuro. Apoie o iPhone e estenda o tempo de exposição até 30 segundos.', 'Foto', 'night'],
          ['Retrato e profundidade', 'Mude a abertura virtual e o ponto de foco depois da foto, direto no app Fotos.', 'Retrato', 'portrait'],
          ['Trava AE/AF', 'Toque e segure no visor para travar foco e exposição; deslize o sol para compensar o brilho.', 'Foto', 'lock']
        ]
      },
      android: {
        name: 'Android',
        modes: ['Noite', 'Retrato', 'Foto', 'Vídeo', 'Pro'],
        feats: [
          ['Modo Pro manual', 'ISO, velocidade, foco manual e balanço de branco no visor — o controle de uma câmera dedicada.', 'Pro', 'pro'],
          ['RAW em DNG', 'Ative o RAW nas configurações do modo Pro e edite com liberdade no Lightroom ou no Snapseed.', 'Pro', 'raw'],
          ['Modo Noturno', 'Empilha várias exposições em uma: menos ruído e mais detalhe nas sombras.', 'Noite', 'night'],
          ['Retrato e bokeh', 'Ajuste a intensidade do desfoque e o formato do bokeh antes de fotografar.', 'Retrato', 'portrait'],
          ['Zoom e troca de lentes', 'Prefira a lente certa ao zoom digital: ultra-angular, principal ou teleobjetiva.', 'Foto', 'zoom']
        ]
      }
    };
    const FX = { raw: 'saturate(0.8) contrast(0.92)', style: 'saturate(1.25) sepia(0.18) hue-rotate(-12deg)', night: 'brightness(1.6) contrast(1.08) saturate(1.1)', portrait: 'blur(2.5px) brightness(0.9)', lock: 'brightness(0.8) contrast(1.1)', pro: 'contrast(1.1) saturate(1.1)', zoom: 'none' };
    const sec = $('.device'), phone = $('.phone'), view = $('.phone__view'), modes = $('.phone__modes');
    const list = $('.feats'), seg = $('.seg'), giant = $('.device__giant span'), shutter = $('.phone__shutter');
    const panel = $('#dev-panel');
    let plat = 'ios', cur = 0, auto = true, timer;

    function setFeat(i) {
      cur = i;
      const f = DATA[plat].feats[i];
      $$('.feat', list).forEach((li, j) => { li.classList.toggle('on', j === i); $('button', li).setAttribute('aria-expanded', String(j === i)); });
      $$('span', modes).forEach(s => s.classList.toggle('on', s.textContent === f[2]));
      const mi = DATA[plat].modes.indexOf(f[2]);
      modes.style.transform = 'translateX(' + ((2 - mi) * 46) + 'px)';
      view.style.filter = FX[f[3]];
      view.style.transform = f[3] === 'zoom' ? 'scale(1.7)' : '';
      phone.classList.toggle('is-pro', f[3] === 'pro');
      shutter.classList.add('snap'); setTimeout(() => shutter.classList.remove('snap'), 180);
    }
    function setPlat(p) {
      plat = p;
      const D = DATA[p];
      seg.dataset.p = p; phone.dataset.p = p;
      $$('[data-platform]', seg).forEach(b => b.setAttribute('aria-selected', String(b.dataset.platform === p)));
      panel.setAttribute('aria-labelledby', 'tab-' + p);
      modes.innerHTML = D.modes.map(m => '<span>' + m + '</span>').join('');
      list.innerHTML = D.feats.map((f, i) => '<li class="feat"><button type="button" aria-expanded="false"><span class="mono">0' + (i + 1) + '</span><h3>' + f[0] + '</h3><p>' + f[1] + '</p></button></li>').join('');
      list.classList.remove('swap'); void list.offsetWidth; list.classList.add('swap');
      $$('.feat button', list).forEach((b, i) => b.addEventListener('click', () => { auto = false; setFeat(i); }));
      giant.classList.add('out');
      setTimeout(() => { giant.textContent = D.name; giant.classList.remove('out'); }, 300);
      setFeat(0);
    }
    $$('[data-platform]', seg).forEach(b => b.addEventListener('click', () => setPlat(b.dataset.platform)));
    seg.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const n = plat === 'ios' ? 'android' : 'ios';
      setPlat(n); $('[data-platform=' + n + ']', seg).focus();
    });
    setPlat('ios');

    new IntersectionObserver(es => {
      const on = es[0].isIntersecting;
      if (on) S.paint(view, 'city', { seed: 23, trails: 0.5 });
      clearInterval(timer);
      if (on && !RM) timer = setInterval(() => { if (auto) setFeat((cur + 1) % DATA[plat].feats.length); }, 4200);
    }, { threshold: 0.25 }).observe(sec);

    if (FINE && !RM) {
      const frame = $('.phone__frame');
      let rx = 6, ry = -14;
      tickers.push(dt => {
        if (!visible(sec)) return;
        const r = sec.getBoundingClientRect();
        const tx = ((mouse.x / W) - 0.5) * 24 - 10, ty = 6 - ((mouse.y - r.top) / r.height - 0.5) * 14;
        ry = lerp(ry, tx, Math.min(1, dt * 4)); rx = lerp(rx, ty, Math.min(1, dt * 4));
        frame.style.transform = 'rotateY(' + ry.toFixed(2) + 'deg) rotateX(' + rx.toFixed(2) + 'deg)';
      });
    }
  }

  /* =========================================================
     07 EVOLUÇÃO — XP, nível e conquistas
     ========================================================= */
  function initJourney() {
    const steps = $$('.step'), ol = $('.journey__steps'), badges = $('.badges');
    const LV = [[0, 'Olhar curioso'], [150, 'Caçador de luz'], [370, 'Compositor'], [700, 'Manual total'], [1200, 'Mestre da noite'], [2000, 'Voz autoral']];
    const total = steps.reduce((s, el) => s + +el.dataset.xp, 0);
    steps.forEach(s => { const b = document.createElement('span'); b.className = 'badge'; b.textContent = s.dataset.badge; b.title = $('h3', s).textContent; badges.appendChild(b); });
    const bs = $$('.badge', badges);
    const fill = $('.level__fill'), level = $('.level');
    const out = { xp: $('[data-out=xp]'), lvl: $('[data-out=lvl]'), name: $('[data-out=lvlname]') };
    let shown = 0, target = 0, lastLvl = 1;
    const sec = $('.journey');
    tickers.push(dt => {
      if (!visible(sec) && shown === target) return;
      target = 0;
      steps.forEach((s, i) => {
        const on = RM || s.getBoundingClientRect().top < H * 0.62;
        s.classList.toggle('on', on); bs[i].classList.toggle('on', on);
        if (on) target += +s.dataset.xp;
      });
      const r = ol.getBoundingClientRect();
      ol.style.setProperty('--prog', clamp((H * 0.62 - r.top) / r.height, 0, 1).toFixed(4));
      shown = Math.abs(target - shown) < 1 ? target : lerp(shown, target, Math.min(1, dt * 5));
      out.xp.textContent = Math.round(shown);
      let lv = 0;
      LV.forEach((l, i) => { if (shown >= l[0]) lv = i; });
      if (lv + 1 !== lastLvl) {
        lastLvl = lv + 1;
        out.lvl.textContent = lastLvl; out.name.textContent = LV[lv][1];
        level.classList.remove('bump'); void level.offsetWidth; level.classList.add('bump');
      }
      fill.style.strokeDashoffset = (326.7 * (1 - shown / total)).toFixed(1);
    });
  }

  /* =========================================================
     08 CTA — a lente abre quando você se aproxima do botão
     ========================================================= */
  function initCTA() {
    const sec = $('.cta'), c = $('.cta__lens'), ctx = c.getContext('2d');
    const form = $('.cta__form'), msg = $('.cta__msg'), input = $('#cta-email');
    let dims = canvasFit(c, 1.5), photo = null, ap = 0.3, tap = 0.3, tx = 0, ty = 0;
    resizers.push(() => { dims = canvasFit(c, 1.5); photo = null; });
    form.addEventListener('pointerenter', () => { tap = 0.95; });
    form.addEventListener('pointerleave', () => { tap = 0.3; });
    form.addEventListener('focusin', () => { tap = 0.95; });
    form.addEventListener('focusout', () => { tap = 0.3; });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const v = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { msg.textContent = 'Digite um e-mail válido para começar.'; input.focus(); return; }
      msg.textContent = 'Tudo certo! Seu acesso gratuito está reservado para ' + v + '.';
      form.reset(); tap = 1;
    });
    tickers.push((dt, now) => {
      if (!visible(sec)) return;
      if (!photo) photo = S.render('astro', 1200, 900, { seed: 41 });
      ap = lerp(ap, tap, Math.min(1, dt * 3));
      tx = lerp(tx, mouse.nx, Math.min(1, dt * 2)); ty = lerp(ty, mouse.ny, Math.min(1, dt * 2));
      const w = dims.cw, h = dims.ch, d = dims.d;
      const r = sec.getBoundingClientRect();
      const p = clamp((H - r.top) / (H + r.height), 0, 1);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.6);
      g.addColorStop(0, 'rgba(47,107,255,0.22)'); g.addColorStop(1, 'rgba(47,107,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      const R = Math.min(w, h) * (MOBILE.matches ? 0.32 : 0.33);
      drawLens(ctx, { cx: w / 2 + tx * 10, cy: h * 0.45 + ty * 8, R: R, w: w, h: h, aperture: ap, rot: p * 3 + now * 0.00003, photo: photo, photoAlpha: 0.95, tx: tx, ty: ty, zoom: 1.1 });
      ctx.fillStyle = 'rgba(5,6,10,0.12)';
      ctx.fillRect(0, 0, w, h);
    });
  }

  /* =========================================================
     Navegação, cursor, botões magnéticos, progresso e revelações
     ========================================================= */
  function initChrome() {
    const nav = $('[data-nav]'), burger = $('.nav__burger'), menu = $('#menu');
    let lastY = scrollY;
    const secs = $$('[data-section]');
    const rail = { num: $('.rail__num'), label: $('.rail__label'), bar: $('.rail__bar i') }, top = $('.topbar span');
    let curSec = '';
    tickers.push(() => {
      const y = scrollY, max = document.documentElement.scrollHeight - H;
      nav.classList.toggle('is-scrolled', y > 40);
      if (!menu.classList.contains('is-open')) nav.classList.toggle('is-hidden', y > lastY + 2 && y > H * 0.6);
      if (y < lastY - 2) nav.classList.remove('is-hidden');
      lastY = y;
      const pr = clamp(y / Math.max(1, max), 0, 1);
      top.style.transform = 'scaleX(' + pr.toFixed(4) + ')';
      rail.bar.style.transform = 'scaleY(' + pr.toFixed(4) + ')';
      let s = secs[0];
      for (const el of secs) if (el.getBoundingClientRect().top < H * 0.5) s = el;
      if (s.dataset.section !== curSec) { curSec = s.dataset.section; rail.num.textContent = curSec; rail.label.textContent = s.dataset.label; }
    });

    function setMenu(open) {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('is-open')); }
      else { menu.classList.remove('is-open'); setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 400); }
    }
    burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
    $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false); burger.focus(); } });

    // rolagem suave para âncoras (respeita movimento reduzido)
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      const t = id.length > 1 && $(id);
      if (!t) return;
      e.preventDefault();
      let y = t.getBoundingClientRect().top + scrollY;
      if (id === '#inicio') y = 0;
      window.scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' });
      history.replaceState(null, '', id);
    }));

    // revelações
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.15 });
    $$('[data-reveal]').forEach(el => io.observe(el));

    if (!FINE || RM) return;
    // cursor de câmera
    document.documentElement.classList.add('has-cursor');
    const cur = $('.cursor'), label = $('.cursor__label');
    let cx = mouse.x, cy = mouse.y;
    tickers.push(dt => {
      const k = Math.min(1, dt * 18);
      cx = lerp(cx, mouse.x, k); cy = lerp(cy, mouse.y, k);
      cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
    });
    document.addEventListener('pointerover', e => {
      const t = e.target.closest('[data-cursor]');
      const l = e.target.closest('a, button, input, [role=tab]');
      cur.classList.toggle('is-label', !!t);
      cur.classList.toggle('is-link', !t && !!l);
      if (t) label.textContent = t.dataset.cursor;
    });
    document.addEventListener('pointerleave', () => { cur.style.opacity = '0'; });
    document.addEventListener('pointerenter', () => { cur.style.opacity = ''; });

    // botões magnéticos
    $$('[data-magnetic]').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.32).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', () => { b.style.transition = 'transform .6s cubic-bezier(.16,1,.3,1), background .4s, color .4s, box-shadow .4s'; b.style.transform = ''; setTimeout(() => { b.style.transition = ''; }, 600); });
    });
  }

  /* ---------- partida ---------- */
  function start() {
    document.body.classList.add('is-loading');
    initChrome();
    initHero();
    initManifesto();
    initLab();
    initLightLab();
    initPaths();
    initSim();
    initCompare();
    initDevice();
    initJourney();
    initCTA();
    requestAnimationFrame(loop);
    const go = () => { document.body.classList.remove('is-loading'); document.body.classList.add('is-ready'); };
    if (RM) go(); else setTimeout(go, 250);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
