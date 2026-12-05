/* Mobile Camera Lab — interações. JS puro; tudo funciona com mouse, toque e teclado. */
(function () {
  'use strict';

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const MOBILE = matchMedia('(max-width: 900px)');
  let W = innerWidth, H = innerHeight;
  const DPR = () => Math.min(window.devicePixelRatio || 1, 2);

  const tickers = [], resizers = [];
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
      const wc = innerWidth !== W;
      W = innerWidth; H = innerHeight;
      resizers.forEach(f => f(wc));
    }, 120);
  });
  const visible = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < H; };
  function canvasFit(canvas, maxDpr) {
    const d = Math.min(DPR(), maxDpr || 2);
    const r = canvas.getBoundingClientRect();
    const w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    return { w: w, h: h, d: d };
  }
  function lazy(el, fn, margin) {
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: margin || '300px 0px' });
    io.observe(el);
  }

  /* ---------- fotos reais (CC0, Unsplash via Wikimedia Commons) ---------- */
  const PHOTOS = {};
  function photo(name) {
    if (!PHOTOS[name]) PHOTOS[name] = new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = 'img/fotos/' + name + '.jpg'; });
    return PHOTOS[name];
  }
  function cover(ctx, img, w, h, fx, fy) {
    const s = Math.max(w / img.naturalWidth, h / img.naturalHeight), dw = img.naturalWidth * s, dh = img.naturalHeight * s;
    ctx.drawImage(img, (w - dw) * (fx == null ? 0.5 : fx), (h - dh) * (fy == null ? 0.5 : fy), dw, dh);
  }
  function paintPhoto(c, name, fx, fy) {
    return photo(name).then(img => { const d = canvasFit(c, 2); cover(c.getContext('2d'), img, d.w, d.h, fx, fy); return img; });
  }
  function mkc(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // recorta um sujeito com borda suave (elipse em coordenadas relativas)
  function subjectMask(src, cx, cy, rx, ry) {
    const w = src.width, h = src.height, c = mkc(w, h), x = c.getContext('2d');
    x.drawImage(src, 0, 0);
    x.globalCompositeOperation = 'destination-in';
    x.save(); x.translate(cx * w, cy * h); x.scale(rx * w, ry * h);
    const g = x.createRadialGradient(0, 0, 0.55, 0, 0, 1);
    g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, TAU); x.fill(); x.restore();
    return c;
  }

  /* ---------- palavra gigante que ocupa exatamente a largura ---------- */
  function fitAll() {
    $$('[data-fit]').forEach(el => {
      const box = el.parentElement.getBoundingClientRect().width;
      el.style.fontSize = '100px';
      el.style.display = 'inline-block';
      const w = el.getBoundingClientRect().width || 1;
      el.style.display = '';
      el.style.fontSize = (100 * box / w * 0.985).toFixed(2) + 'px';
    });
  }

  /* ---------- navegação ---------- */
  function initNav() {
    const nav = $('.nav'), burger = $('.burger'), menu = $('#menu');
    tickers.push(() => nav.classList.toggle('is-scrolled', scrollY > 10));
    const setMenu = open => {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
      menu.hidden = !open;
      document.body.style.overflow = open ? 'hidden' : '';
    };
    burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
    addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });
    $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      const t = id.length > 1 && $(id);
      if (!t) return;
      e.preventDefault();
      setMenu(false);
      const y = id === '#topo' ? 0 : t.getBoundingClientRect().top + scrollY - 70;
      window.scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' });
      try { history.replaceState(null, '', id); } catch (err) { /* moldura sem histórico */ }
    }));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.15 });
    $$('[data-reveal]').forEach(el => io.observe(el));
  }

  /* ---------- hero: o celular é o produto — gire, toque e fotografe ---------- */
  function initHero() {
    const hero = $('.hero'), phone = $('.phone'), body = $('.phone__body'), word = $('.hero__word .fit');
    const stage = $('.hero__stage'), shots = $('.shots'), flash = $('.flash');
    const base = { y: 0, x: 0, z: 0 };
    let ry = base.y, rx = base.x, try_ = base.y, trx = base.x, dragging = false, sx = 0, sy = 0, moved = 0, startRy = 0, startRx = 0;

    if (FINE && !RM) hero.addEventListener('pointermove', e => {
      if (dragging) return;
      const r = hero.getBoundingClientRect();
      try_ = base.y + ((e.clientX - r.left) / r.width - 0.5) * 16;
      trx = base.x - ((e.clientY - r.top) / r.height - 0.5) * 8;
    });
    hero.addEventListener('pointerleave', () => { if (!dragging) { try_ = base.y; trx = base.x; } });

    phone.addEventListener('pointerdown', e => {
      dragging = true; moved = 0; sx = e.clientX; sy = e.clientY; startRy = try_; startRx = trx;
      phone.classList.add('dragging');
      phone.setPointerCapture(e.pointerId);
    });
    phone.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      moved = Math.max(moved, Math.hypot(dx, dy));
      try_ = clamp(startRy + dx * 0.25, -28, 28);
      trx = clamp(startRx - dy * 0.12, -14, 14);
    });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      phone.classList.remove('dragging');
      if (moved < 8) shoot();
      setTimeout(() => { if (!dragging) { try_ = base.y; trx = base.x; } }, 1400);
    };
    phone.addEventListener('pointerup', end);
    phone.addEventListener('pointercancel', () => { dragging = false; phone.classList.remove('dragging'); });
    phone.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); shoot(); } });

    // fotos
    const SCENES = [['retrato-sorriso', 0.3, 'Luz de estúdio'], ['retrato-oculos', 0.3, 'Contraluz'], ['retrato-jardim', 0.4, 'Luz natural'], ['retrato-plantas', 0.35, 'Retrato no campo'], ['retrato-estudio', 0.3, 'Fundo neutro'], ['retrato-pb', 0.3, 'Preto e branco']];
    let n = 0;
    const cards = [];
    function shoot() {
      flash.classList.remove('go'); void flash.offsetWidth; if (!RM) flash.classList.add('go');
      phone.classList.add('flashing');
      setTimeout(() => phone.classList.remove('flashing'), 260);
      const sc = SCENES[n % SCENES.length];
      const card = document.createElement('figure');
      card.className = 'shot';
      const c = document.createElement('canvas');
      c.width = 300; c.height = 300;
      photo(sc[0]).then(img => cover(c.getContext('2d'), img, 300, 300, 0.5, sc[1]));
      const cap = document.createElement('small');
      cap.textContent = sc[2] + ' · foto ' + (n + 1);
      card.append(c, cap);
      shots.appendChild(card);
      cards.push(card);
      const mob = MOBILE.matches;
      const side = n % 2 ? 1 : -1;
      const slot = Math.floor(n / 2) % 2;
      const x = side * (mob ? 78 + slot * 12 : 120 + slot * 55);
      const y = mob ? 6 + slot * 14 : 4 + slot * 22;
      const rot = side * (5 + Math.random() * 7);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        card.classList.add('in');
        card.style.transform = 'translate(calc(-50% + ' + x + '%), ' + y + '%) scale(1) rotate(' + rot.toFixed(1) + 'deg)';
      }));
      n++;
      if (cards.length > 4) { const old = cards.shift(); old.style.opacity = '0'; setTimeout(() => old.remove(), 500); }
      shots.setAttribute('aria-label', n + (n === 1 ? ' foto tirada' : ' fotos tiradas'));
    }

    // cores
    $$('.swatches button').forEach(b => b.addEventListener('click', () => {
      $$('.swatches button').forEach(o => o.setAttribute('aria-checked', String(o === b)));
      phone.dataset.color = b.dataset.c;
      try_ = base.y + 40; setTimeout(() => { try_ = base.y; }, 500);
    }));

    tickers.push(dt => {
      const r = hero.getBoundingClientRect();
      if (r.bottom < 0) return;
      const k = Math.min(1, dt * (dragging ? 20 : 6));
      ry = lerp(ry, try_, k); rx = lerp(rx, trx, k);
      body.style.transform = 'rotateY(' + ry.toFixed(2) + 'deg) rotateX(' + rx.toFixed(2) + 'deg) rotateZ(' + (ry * 0.15).toFixed(2) + 'deg)';
      if (RM) return;
      const p = clamp(-r.top / r.height, 0, 1);
      word.style.transform = 'translate3d(0,' + (p * 18).toFixed(2) + '%,0)';
      stage.style.translate = '0 ' + (-p * 12).toFixed(2) + '%';
    });
  }

  /* ---------- declaração: palavras acendem com a rolagem ---------- */
  function initStatement() {
    const el = $('[data-words]');
    const words = [];
    Array.from(el.childNodes).forEach(n => {
      if (n.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(t => {
        if (!t) return;
        if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
        const s = document.createElement('span'); s.className = 'w'; s.textContent = t;
        frag.appendChild(s); words.push(s);
      });
      n.replaceWith(frag);
    });
    let lit = -1;
    tickers.push(() => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > H + 100) return;
      const p = RM ? 1 : clamp((H * 0.85 - r.top) / (r.height + H * 0.2), 0, 1);
      const k = Math.round(p * words.length * 1.1);
      if (k !== lit) { words.forEach((w, i) => w.classList.toggle('on', i < k)); lit = k; }
    });
    const img = $('.split__img canvas');
    lazy(img, () => paintPhoto(img, 'retrato-folhas', 0.5, 0.3));
    resizers.push(wc => { if (wc) paintPhoto(img, 'retrato-folhas', 0.5, 0.3); });
  }

  /* ---------- trilhas (acordeão) ---------- */
  function initPaths() {
    const items = $$('.path');
    items.forEach(li => {
      const btn = $('.path__row', li), body = $('.path__body', li);
      btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') === 'true';
        items.forEach(o => { $('.path__row', o).setAttribute('aria-expanded', 'false'); $('.path__body', o).hidden = true; });
        if (!open) { btn.setAttribute('aria-expanded', 'true'); body.hidden = false; }
      });
    });
  }

  /* ---------- laboratório ---------- */
  function initLab() {
    const sec = $('.lab'), tiles = $('.tiles');
    const paint = () => $$('canvas[data-photo]', sec).forEach(c => paintPhoto(c, c.dataset.photo, 0.5, +(c.dataset.fy || 0.4)));
    lazy(sec, paint);
    resizers.push(wc => { if (wc) paint(); });
    $$('.lab__nav button').forEach(b => b.addEventListener('click', () => {
      const t = $('.tile', tiles).getBoundingClientRect().width + 20;
      tiles.scrollBy({ left: +b.dataset.dir * t, behavior: RM ? 'auto' : 'smooth' });
    }));
    tiles.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); tiles.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * 300, behavior: 'smooth' }); }
    });

    // composição: toque troca a grade
    const gbox = $('[data-grid]'), gs = $$('.grid g', gbox), gname = $('[data-gname]');
    const GN = ['terços', 'espiral áurea', 'diagonais'];
    let gi = 0;
    const setG = i => { gi = i; gs.forEach((g, j) => g.classList.toggle('on', j === i)); gname.textContent = 'Toque: ' + GN[i]; };
    setG(0);
    gbox.addEventListener('click', () => setG((gi + 1) % gs.length));

    // revelação: toque alterna RAW/editada
    const raw = $('[data-raw]');
    raw.addEventListener('click', () => { raw.classList.toggle('edited'); $('.tag', raw).textContent = raw.classList.contains('edited') ? 'Editada · toque' : 'RAW · toque'; });

    // profundidade: arraste muda ƒ e o quanto o fundo desfoca (foto real)
    const bk = $('[data-bokeh]'), bc = $('canvas', bk), tag = $('[data-fstop]');
    const F = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16];
    let fi = -1, down = false, bsrc = null, bsub = null;
    const blurCache = {};
    function drawBokeh() {
      if (!bsrc || fi < 0) return;
      const ctx = bc.getContext('2d'), w = bc.width, h = bc.height;
      const px = lerp(16, 0, fi / (F.length - 1)) * (w / 400);
      if (!blurCache[fi]) {
        const c = mkc(w, h), x = c.getContext('2d');
        if (px > 0.5) x.filter = 'blur(' + px.toFixed(1) + 'px)';
        x.drawImage(bsrc, -px * 2, -px * 2, w + px * 4, h + px * 4);
        blurCache[fi] = c;
      }
      ctx.drawImage(blurCache[fi], 0, 0);
      ctx.drawImage(bsub, 0, 0);
    }
    const setF = rx => {
      const i = Math.round(clamp(rx, 0, 1) * (F.length - 1));
      if (i === fi) return;
      fi = i;
      tag.textContent = 'ƒ/' + F[i] + ' · arraste';
      drawBokeh();
    };
    lazy(bk, () => photo('retrato-quadra').then(img => {
      const d = canvasFit(bc, 2);
      bsrc = mkc(d.w, d.h); cover(bsrc.getContext('2d'), img, d.w, d.h, 0.5, 0.4);
      bsub = subjectMask(bsrc, 0.5, 0.56, 0.3, 0.62);
      const k = fi < 0 ? 0 : fi; fi = -1; setF(k / (F.length - 1));
    }));
    const fx = e => { const r = bk.getBoundingClientRect(); return (e.clientX - r.left) / r.width; };
    bk.addEventListener('pointerdown', e => { down = true; setF(fx(e)); });
    bk.addEventListener('pointermove', e => { if (down || e.pointerType === 'mouse') setF(fx(e)); });
    addEventListener('pointerup', () => { down = false; });

    // luz e sombra: arraste a luz sobre um retrato real
    const c = $('.lightlab'), ctx = c.getContext('2d'), media = c.parentElement;
    let dims = null, lx = 0.25, ly = 0.25, tlx = 0.25, tly = 0.25, active = false, ldown = false, dark = null, lit = null, tmp = null, limg = null;
    photo('retrato-sombra').then(img => { limg = img; dims = null; });
    const pos = e => { const r = media.getBoundingClientRect(); tlx = clamp((e.clientX - r.left) / r.width, 0, 1); tly = clamp((e.clientY - r.top) / r.height, 0, 1); };
    media.addEventListener('pointerdown', e => { ldown = true; active = true; media.setPointerCapture(e.pointerId); pos(e); });
    media.addEventListener('pointermove', e => { if (ldown || e.pointerType === 'mouse') { active = true; pos(e); } });
    media.addEventListener('pointerup', () => { ldown = false; });
    media.addEventListener('pointerleave', () => { if (!ldown) active = false; });
    resizers.push(() => { dims = null; });
    tickers.push((dt, now) => {
      if (!limg || !visible(c)) return;
      if (!dims) {
        dims = canvasFit(c, 2);
        const w = dims.w, h = dims.h;
        dark = mkc(w, h); let x = dark.getContext('2d'); x.filter = 'brightness(0.28) saturate(0.8)'; cover(x, limg, w, h, 0.5, 0.35);
        lit = mkc(w, h); x = lit.getContext('2d'); x.filter = 'brightness(1.35) contrast(1.05) saturate(1.1)'; cover(x, limg, w, h, 0.5, 0.35);
        tmp = mkc(w, h);
      }
      if (!active && !RM) { tlx = 0.5 + Math.cos(now / 1800) * 0.3; tly = 0.35 + Math.sin(now / 1800) * 0.2; }
      lx = lerp(lx, tlx, Math.min(1, dt * 8)); ly = lerp(ly, tly, Math.min(1, dt * 8));
      const w = dims.w, h = dims.h, Lx = lx * w, Ly = ly * h, R = Math.max(w, h) * 0.55;
      const t = tmp.getContext('2d');
      t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, w, h); t.drawImage(lit, 0, 0);
      t.globalCompositeOperation = 'destination-in';
      const g = t.createRadialGradient(Lx, Ly, 0, Lx, Ly, R);
      g.addColorStop(0, '#000'); g.addColorStop(0.35, 'rgba(0,0,0,0.75)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      t.fillStyle = g; t.fillRect(0, 0, w, h);
      ctx.drawImage(dark, 0, 0); ctx.drawImage(tmp, 0, 0);
      const s2 = ctx.createRadialGradient(Lx, Ly, 0, Lx, Ly, R * 0.12);
      s2.addColorStop(0, 'rgba(255,248,225,0.9)'); s2.addColorStop(1, 'rgba(255,240,200,0)');
      ctx.fillStyle = s2; ctx.fillRect(Lx - R * 0.12, Ly - R * 0.12, R * 0.24, R * 0.24);
    });
  }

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

    let IW = 960, IH = 600, bg, fg, cache = new Map(), simImg = null;
    photo('rua-noite').then(img => { simImg = img; request(); });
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
      bg = mk(IW, IH); cover(bg.getContext('2d'), simImg, IW, IH, 0.5, 0.5);
      fg = subjectMask(bg, 0.45, 0.64, 0.3, 0.58);
      cache = new Map();
    }
    function cached(key, fn) { if (!cache.has(key)) cache.set(key, fn()); return cache.get(key); }

    const ev = () => Math.log2(ISO[st.iso] / 400) + Math.log2(SH[st.shutter] / (1 / 30)) - 2 * Math.log2(FS[st.aperture] / 2.8);

    let queued = false;
    function request() { if (!queued) { queued = true; requestAnimationFrame(render); } }

    function render() {
      queued = false;
      if (!simImg) return;
      if (!bg) build();
      const f = FS[st.aperture], k = 2.8 / f;
      const bgBlur = st.focus === 'fg' ? 7 * k : 0;
      const fgBlur = st.focus === 'bg' ? 9 * k : 0;
      const t = SH[st.shutter];

      const B = cached('bg' + bgBlur.toFixed(1), () => blur(bg, bgBlur));
      const F = cached('fg' + fgBlur.toFixed(1), () => blur(fg, fgBlur));
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.drawImage(B, 0, 0);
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
      const gain = Math.pow(2, ev());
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
        : t >= 0.5 ? 'Longa exposição: com tripé a cena fica nítida; o que se move vira rastro. Compense fechando o diafragma ou baixando o ISO.'
        : f <= 2 ? 'Abertura ampla: entra muita luz e o fundo desfoca. Toque no fundo para inverter o foco.'
        : f >= 8 ? 'Abertura fechada: mais nitidez em profundidade, porém menos luz no sensor.'
        : t <= 1 / 500 ? 'Velocidade alta: o movimento congela — ótimo para pessoas andando na rua.'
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
      if (x == null) { x = st.focus === 'fg' ? 0.43 : 0.84; y = st.focus === 'fg' ? 0.5 : 0.3; }
      focusEl.style.left = (x * 100) + '%';
      focusEl.style.top = (y * 100) + '%';
      focusEl.classList.remove('pulse'); void focusEl.offsetWidth; focusEl.classList.add('pulse');
    }
    vf.addEventListener('click', e => {
      if (!fg) return;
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

  /* ---------- antes / depois ---------- */
  function initCompare() {
    const frame = $('.compare__frame'), range = $('.compare__range');
    const before = $('.compare__img--before'), after = $('.compare__img--after');
    let painted = false;
    function paint() {
      const r = frame.getBoundingClientRect(), d = Math.min(DPR(), 2);
      const w = Math.round(r.width * d), h = Math.round(r.height * d);
      photo('retrato-folha').then(img => { [before, after].forEach(c => { c.width = w; c.height = h; cover(c.getContext('2d'), img, w, h, 0.5, 0.4); }); painted = true; });
    }
    lazy(frame, paint);
    resizers.push(wc => { if (painted && wc) paint(); });
    const set = v => { range.value = v; frame.style.setProperty('--pos', v + '%'); };
    range.addEventListener('input', () => set(range.value));
    let drag = false, sx = 0, sy = 0, decided = false;
    const fromX = e => { const r = frame.getBoundingClientRect(); set(clamp(((e.clientX - r.left) / r.width) * 100, 0, 100).toFixed(1)); };
    frame.addEventListener('pointerdown', e => { drag = true; decided = e.pointerType === 'mouse'; sx = e.clientX; sy = e.clientY; if (decided) fromX(e); });
    frame.addEventListener('pointermove', e => {
      if (!drag) return;
      if (!decided) {
        if (Math.abs(e.clientX - sx) > 6 && Math.abs(e.clientX - sx) > Math.abs(e.clientY - sy)) { decided = true; frame.setPointerCapture(e.pointerId); }
        else return;
      }
      fromX(e);
    });
    frame.addEventListener('click', e => fromX(e));
    frame.addEventListener('pointerup', () => { drag = false; });
    frame.addEventListener('pointercancel', () => { drag = false; });
    frame.tabIndex = 0;
    frame.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); set(clamp(+range.value + (e.key === 'ArrowRight' ? 5 : -5), 0, 100)); }
    });
  }

  /* ---------- iPhone / Android ---------- */
  function initDevice() {
    const DATA = {
      ios: { name: 'IPHONE', modes: ['Cinema', 'Vídeo', 'Foto', 'Retrato', 'Pano'], feats: [
        ['ProRAW', 'Ative em Ajustes › Câmera › Formatos. Mais informação para recuperar sombras e realces na edição.', 'Foto', 'raw'],
        ['Estilos fotográficos', 'Defina tom e calor antes do clique: um “filme” próprio aplicado à pele e ao céu.', 'Foto', 'style'],
        ['Modo Noite', 'Liga sozinho no escuro. Apoie o iPhone e estenda a exposição até 30 segundos.', 'Foto', 'night'],
        ['Retrato', 'Mude a abertura virtual e o ponto de foco depois da foto, no app Fotos.', 'Retrato', 'portrait'],
        ['Trava AE/AF', 'Toque e segure no visor para travar foco e exposição; deslize o sol para ajustar o brilho.', 'Foto', 'lock']] },
      android: { name: 'ANDROID', modes: ['Noite', 'Retrato', 'Foto', 'Vídeo', 'Pro'], feats: [
        ['Modo Pro', 'ISO, velocidade, foco manual e balanço de branco no visor, como numa câmera dedicada.', 'Pro', 'pro'],
        ['RAW em DNG', 'Ative o RAW no modo Pro e edite com liberdade no Lightroom ou no Snapseed.', 'Pro', 'raw'],
        ['Modo Noturno', 'Empilha várias exposições em uma: menos ruído e mais detalhe nas sombras.', 'Noite', 'night'],
        ['Retrato e bokeh', 'Ajuste a intensidade do desfoque antes de fotografar.', 'Retrato', 'portrait'],
        ['Zoom e lentes', 'Prefira a lente certa ao zoom digital: ultra-angular, principal ou teleobjetiva.', 'Foto', 'zoom']] }
    };
    const FX = { raw: 'saturate(0.8) contrast(0.92)', style: 'saturate(1.3) sepia(0.2) hue-rotate(-12deg)', night: 'brightness(1.6) contrast(1.08)', portrait: 'blur(2.5px) brightness(0.9)', lock: 'brightness(0.8) contrast(1.1)', pro: 'contrast(1.1) saturate(1.1)', zoom: 'none' };
    const sec = $('.device'), mock = $('.mock'), view = $('.mock__view'), modes = $('.mock__modes');
    const list = $('.feats'), seg = $('.seg'), word = $('[data-word]'), panel = $('#dev-panel');
    let plat = 'ios', cur = 0, auto = true, timer = 0;
    function setFeat(i) {
      cur = i;
      const f = DATA[plat].feats[i];
      $$('.feat', list).forEach((li, j) => { li.classList.toggle('on', j === i); $('button', li).setAttribute('aria-expanded', String(j === i)); });
      $$('span', modes).forEach(s => s.classList.toggle('on', s.textContent === f[2]));
      modes.style.transform = 'translateX(' + ((2 - DATA[plat].modes.indexOf(f[2])) * 46) + 'px)';
      view.style.filter = FX[f[3]];
      view.style.transform = f[3] === 'zoom' ? 'scale(1.7)' : '';
      mock.classList.toggle('pro', f[3] === 'pro');
      mock.classList.add('snap'); setTimeout(() => mock.classList.remove('snap'), 160);
    }
    function setPlat(p) {
      plat = p;
      const D = DATA[p];
      mock.classList.toggle('android', p === 'android');
      $$('[data-platform]', seg).forEach(b => { const on = b.dataset.platform === p; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
      panel.setAttribute('aria-labelledby', 'tab-' + p);
      modes.innerHTML = D.modes.map(m => '<span>' + m + '</span>').join('');
      list.innerHTML = D.feats.map(f => '<li class="feat"><button type="button" aria-expanded="false"><h3>' + f[0] + '</h3><p>' + f[1] + '</p></button></li>').join('');
      $$('.feat button', list).forEach((b, i) => b.addEventListener('click', () => { auto = false; setFeat(i); }));
      word.classList.add('out');
      setTimeout(() => { word.textContent = D.name; fitAll(); word.classList.remove('out'); }, 260);
      setFeat(0);
    }
    $$('[data-platform]', seg).forEach(b => b.addEventListener('click', () => { auto = false; setPlat(b.dataset.platform); }));
    seg.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const n = plat === 'ios' ? 'android' : 'ios';
      setPlat(n); $('[data-platform=' + n + ']', seg).focus();
    });
    setPlat('ios');
    new IntersectionObserver(es => {
      const on = es[0].isIntersecting;
      if (on && !view.dataset.done) { view.dataset.done = '1'; paintPhoto(view, 'rua-carros', 0.5, 0.45); }
      clearInterval(timer);
      if (on && !RM) timer = setInterval(() => { if (auto) setFeat((cur + 1) % DATA[plat].feats.length); }, 3800);
    }, { threshold: 0.3 }).observe(sec);
  }

  /* ---------- evolução: marque etapas e suba de nível ---------- */
  function initJourney() {
    const steps = $$('.step'), bar = $('.bar i'), level = $('.level');
    const LV = [[0, 'Olhar curioso'], [150, 'Caçador de luz'], [370, 'Compositor'], [700, 'Manual total'], [1200, 'Mestre da noite'], [2000, 'Voz autoral']];
    const total = steps.reduce((s, el) => s + +el.dataset.xp, 0);
    const out = { xp: $('[data-out=xp]'), lvl: $('[data-out=lvl]'), name: $('[data-out=lvlname]') };
    let shown = 0, target = 0, lastLv = 0;
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem('mcl-steps') || '[]'); } catch (e) { saved = []; }
    function update() {
      target = 0;
      const done = [];
      steps.forEach((s, i) => { if (s.classList.contains('done')) { target += +s.dataset.xp; done.push(i); } });
      bar.style.width = (target / total * 100) + '%';
      try { localStorage.setItem('mcl-steps', JSON.stringify(done)); } catch (e) { /* sem armazenamento */ }
    }
    steps.forEach((s, i) => {
      const b = $('.chip', s);
      const set = on => { s.classList.toggle('done', on); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Feito ✓ +' + s.dataset.xp + ' XP' : 'Marcar como feito'; };
      set(saved.includes(i));
      b.addEventListener('click', () => { set(!s.classList.contains('done')); update(); });
    });
    update();
    tickers.push(dt => {
      if (Math.abs(target - shown) < 0.5) { if (shown !== target) shown = target; else return; }
      else shown = lerp(shown, target, Math.min(1, dt * 6));
      out.xp.textContent = Math.round(shown);
      let lv = 0;
      LV.forEach((l, i) => { if (shown >= l[0]) lv = i; });
      if (lv !== lastLv) {
        lastLv = lv;
        out.lvl.textContent = lv + 1; out.name.textContent = LV[lv][1];
        level.classList.remove('bump'); void level.offsetWidth; level.classList.add('bump');
      }
    });
  }

  /* ---------- CTA ---------- */
  function initCTA() {
    const form = $('.cta__form'), msg = $('.cta__msg'), input = $('#cta-email');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const v = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { msg.textContent = 'Digite um e-mail válido para começar.'; input.focus(); return; }
      msg.textContent = 'Pronto! Seu acesso gratuito está reservado para ' + v + '.';
      form.reset();
    });
  }

  function sizeScreen() {
    const sc = $('.phone__screen');
    if (sc) sc.style.fontSize = (sc.parentElement.getBoundingClientRect().width * 0.471 / 100).toFixed(3) + 'px';
  }
  function start() {
    fitAll();
    sizeScreen(); resizers.push(sizeScreen);
    if (document.fonts) document.fonts.ready.then(fitAll);
    resizers.push(fitAll);
    const safe = fn => { try { fn(); } catch (e) { console.error(e); } };
    [initNav, initHero, initStatement, initPaths, initLab, initSim, initCompare, initDevice, initJourney, initCTA].forEach(safe);
    requestAnimationFrame(loop);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
