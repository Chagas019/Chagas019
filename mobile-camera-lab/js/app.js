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

  /* ---------- laboratório: missões com fotos reais e câmera manual ---------- */
  const ISO = [50, 100, 200, 400, 800, 1600, 3200, 6400];
  const SH = [1 / 4000, 1 / 2000, 1 / 1000, 1 / 500, 1 / 250, 1 / 125, 1 / 60, 1 / 30, 1 / 15, 1 / 8, 1 / 4, 1 / 2, 1];
  const SHL = ['1/4000', '1/2000', '1/1000', '1/500', '1/250', '1/125', '1/60', '1/30', '1/15', '1/8', '1/4', '1/2', '1"'];
  const FS = [1.4, 1.8, 2, 2.8, 4, 5.6, 8, 11, 16];
  const WB = []; for (let k = 2500; k <= 9000; k += 100) WB.push(k);
  const camE = (iso, t, f) => Math.log2(iso / 100) + Math.log2(t) - 2 * Math.log2(f);
  const idx = (arr, v) => { let b = 0; arr.forEach((x, i) => { if (Math.abs(x - v) < Math.abs(arr[b] - v)) b = i; }); return b; };

  // Cada missão: cena (foto real, luz, temperatura), ajustes iniciais "errados" e critérios.
  const MISSIONS = [
    { photo: 'retrato-quadra', title: 'Fundo que derrete', skill: 'Abertura', level: 'Iniciante', fy: 0.4,
      brief: 'Retrato na sombra de uma quadra. O alambrado atrás dela distrai. Deixe a pessoa nítida e o fundo bem desfocado, sem errar a exposição.',
      tip: 'Abra o diafragma (ƒ menor, como ƒ/1.8). Entra mais luz: compense com obturador mais rápido ou ISO menor. Toque no rosto para focar.',
      light: 5600, ref: [100, 1 / 250, 2.8], mask: [0.5, 0.55, 0.3, 0.62], start: { iso: 400, shutter: 1 / 250, aperture: 8, wb: 5600, focus: 'bg' },
      goals: ['focus', 'fWide', 'expo', 'clip'] },
    { photo: 'rua-noite', title: 'Noite, na mão', skill: 'Exposição', level: 'Intermediário', fy: 0.5, noTripod: true,
      brief: 'Rua à noite, sem tripé. A foto precisa ficar clara, sem tremer e sem ruído exagerado. A luz dos postes é amarelada.',
      tip: 'Na mão, não passe de 1/60. Abra o diafragma ao máximo e suba o ISO só o necessário. Para a cor, baixe o WB para perto de 3400K.',
      light: 3400, ref: [1600, 1 / 60, 2], mask: [0.45, 0.64, 0.3, 0.58], start: { iso: 200, shutter: 1 / 30, aperture: 4, wb: 5600, focus: 'fg' },
      goals: ['expo', 'shake', 'noise3200', 'wb', 'focus'] },
    { photo: 'por-do-sol', title: 'Contraluz sem estourar', skill: 'Realces', level: 'Intermediário', fy: 0.5,
      brief: 'Pôr do sol com a pessoa contra a luz. O céu é o que importa: não deixe o sol e as nuvens estourarem. A silhueta pode ficar escura.',
      tip: 'Ligue a Zebra: ela marca o que estourou. Escureça a foto (obturador mais rápido ou ISO menor) até as listras quase sumirem.',
      light: 5600, ref: [100, 1 / 1000, 8], mask: [0.52, 0.62, 0.14, 0.4], start: { iso: 200, shutter: 1 / 500, aperture: 8, wb: 5600, focus: 'fg' },
      goals: ['under', 'clipSky'] },
    { photo: 'rua-carros', title: 'Rua inteira nítida', skill: 'Profundidade', level: 'Intermediário', fy: 0.45, moving: true,
      brief: 'Retrato de rua: a pessoa, os carros e a fachada precisam aparecer nítidos. Tem gente passando, então nada de rastro de movimento.',
      tip: 'Feche o diafragma (ƒ/8 ou mais) para tudo ficar em foco. Isso escurece: compense com ISO, mas mantenha o obturador em 1/125 ou mais rápido.',
      light: 5600, ref: [200, 1 / 250, 8], mask: [0.5, 0.6, 0.2, 0.55], start: { iso: 100, shutter: 1 / 1000, aperture: 2.8, wb: 5600, focus: 'fg' },
      goals: ['fDeep', 'motion', 'expo', 'noise800'] },
    { photo: 'retrato-sorriso', title: 'Pele natural', skill: 'Balanço de branco', level: 'Iniciante', fy: 0.3,
      brief: 'Retrato em ambiente interno com lâmpada quente. Do jeito que está, a pele fica laranja. Acerte a cor e a exposição.',
      tip: 'Baixe o WB até a parede ficar amarela clara e a pele natural, perto de 3000K. Mantenha o obturador em 1/60 ou mais rápido.',
      light: 3000, ref: [400, 1 / 125, 2.8], mask: [0.5, 0.55, 0.26, 0.6], start: { iso: 400, shutter: 1 / 125, aperture: 2.8, wb: 6500, focus: 'fg' },
      goals: ['wb', 'expo', 'shake', 'focus'] },
    { photo: 'retrato-sombra', title: 'Luz dramática', skill: 'Low key', level: 'Avançado', fy: 0.35,
      brief: 'Retrato com luz dura. O clima vem das sombras pretas. Exponha para o rosto iluminado: sombras pretas, sem estourar a pele e sem ruído.',
      tip: 'Subexponha de leve (entre −1.2 e −0.2 no fotômetro). O fotômetro “quer” clarear as sombras, mas aqui elas são a foto. ISO baixo.',
      light: 5000, ref: [200, 1 / 125, 4], mask: [0.5, 0.5, 0.28, 0.6], start: { iso: 800, shutter: 1 / 125, aperture: 4, wb: 5000, focus: 'fg' },
      goals: ['lowkey', 'clip', 'noise800', 'focus'] }
  ];

  // Critérios: [texto, teste(st, ctx) → true/false, correção quando falha]
  const GOALS = {
    focus: ['Foco no rosto', (s) => s.focus === 'fg', () => 'O foco ficou no fundo. Toque no rosto antes de fotografar.'],
    fWide: ['Fundo desfocado (ƒ/2 ou menor)', (s) => FS[s.aperture] <= 2, (s) => 'Em ƒ/' + FS[s.aperture] + ' o fundo ainda aparece. Abra para ƒ/2 ou ƒ/1.8.'],
    fDeep: ['Tudo nítido (ƒ/8 ou mais)', (s) => FS[s.aperture] >= 8, (s) => 'Em ƒ/' + FS[s.aperture] + ' o fundo desfoca. Feche para ƒ/8.'],
    expo: ['Exposição correta (±0,5)', (s, r) => Math.abs(r.dEV) <= 0.5, (s, r) => r.dEV < 0 ? 'Ficou escura em ' + fmtEV(r.dEV) + '. Clareie com ISO, obturador ou abertura.' : 'Ficou clara demais em ' + fmtEV(r.dEV) + '.'],
    under: ['Céu preservado (entre −1,5 e 0)', (s, r) => r.dEV <= 0.05 && r.dEV >= -1.5, (s, r) => r.dEV > 0 ? 'Exposta para a sombra: o céu lavou. Escureça ' + fmtEV(-r.dEV) + ' ou mais.' : 'Escura demais (' + fmtEV(r.dEV) + '): perdeu a cor do céu.'],
    lowkey: ['Subexposição leve (−1,2 a −0,2)', (s, r) => r.dEV <= -0.2 && r.dEV >= -1.2, (s, r) => r.dEV > -0.2 ? 'As sombras ficaram cinzas (' + fmtEV(r.dEV) + '). Escureça um pouco.' : 'Escura demais (' + fmtEV(r.dEV) + '): o rosto sumiu.'],
    clip: ['Sem realces estourados', (s, r) => r.clip < 0.012, (s, r) => (r.clip * 100).toFixed(1) + '% da imagem estourou. Ligue a Zebra e escureça.'],
    clipSky: ['Sol e nuvens com detalhe', (s, r) => r.clip < 0.02, (s, r) => (r.clip * 100).toFixed(1) + '% estourou, quase tudo no céu. Escureça até a Zebra sumir das nuvens.'],
    shake: ['Sem tremido (1/60 ou mais rápido)', (s) => s.tripod || SH[s.shutter] <= 1 / 60 + 1e-9, (s) => 'Em ' + SHL[s.shutter] + ' a mão treme. Use 1/60 ou mais rápido.'],
    motion: ['Pessoas sem rastro (1/125 ou mais rápido)', (s) => SH[s.shutter] <= 1 / 125 + 1e-9, (s) => 'Em ' + SHL[s.shutter] + ' quem passa vira borrão. Use 1/125 ou mais rápido.'],
    noise3200: ['Ruído aceitável (ISO até 3200)', (s) => ISO[s.iso] <= 3200, (s) => 'ISO ' + ISO[s.iso] + ' deixa a foto granulada. Abra o diafragma e baixe o ISO.'],
    noise800: ['Ruído baixo (ISO até 800)', (s) => ISO[s.iso] <= 800, (s) => 'ISO ' + ISO[s.iso] + ' traz ruído. Compense com abertura ou obturador.'],
    wb: ['Cor natural (WB certo)', (s, r, m) => Math.abs(WB[s.wb] - m.light) <= 400, (s, r, m) => WB[s.wb] > m.light ? 'A cor puxou para o laranja (' + WB[s.wb] + 'K). Baixe o WB.' : 'Ficou azulada (' + WB[s.wb] + 'K). Suba o WB.']
  };
  function fmtEV(v) { return (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(1) + ' EV'; }

  let loadMission = () => {};
  function initLab() {
    const list = $('.missions'), tiles = list;
    let done = {};
    try { done = JSON.parse(localStorage.getItem('mcl-missions') || '{}'); } catch (e) { done = {}; }
    list.innerHTML = MISSIONS.map((m, i) => '<li class="tile mcard" data-m="' + i + '"><button type="button" class="mcard__btn" aria-label="Começar missão ' + (i + 1) + ': ' + m.title + '">' +
      '<span class="tile__img"><img src="img/fotos/' + m.photo + '.jpg" alt="" loading="lazy" decoding="async" style="object-position:50% ' + (m.fy * 100) + '%"><span class="tag">' + m.skill + '</span><span class="mcard__score" hidden></span></span>' +
      '<span class="mcard__meta"><span>Missão ' + String(i + 1).padStart(2, '0') + '</span><span>' + m.level + '</span></span>' +
      '<span class="mcard__title">' + m.title + '</span><span class="mcard__brief">' + m.brief + '</span></button></li>').join('');
    function paintDone() {
      $$('.mcard', list).forEach((li, i) => {
        const sc = $('.mcard__score', li), v = done[i];
        sc.hidden = v == null;
        if (v != null) { sc.textContent = v + '/100'; li.classList.toggle('passed', v >= 100); }
      });
    }
    paintDone();
    window.addEventListener('mcl:mission', e => { const { i, score } = e.detail; done[i] = Math.max(done[i] || 0, score); try { localStorage.setItem('mcl-missions', JSON.stringify(done)); } catch (err) { /* sem armazenamento */ } paintDone(); });
    $$('.mcard__btn', list).forEach((b, i) => b.addEventListener('click', () => {
      loadMission(i);
      const t = $('#simulador');
      window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 70, behavior: RM ? 'auto' : 'smooth' });
    }));
    $$('.lab__nav button').forEach(b => b.addEventListener('click', () => {
      const t = $('.tile', tiles).getBoundingClientRect().width + 20;
      tiles.scrollBy({ left: +b.dataset.dir * t, behavior: RM ? 'auto' : 'smooth' });
    }));
  }

  function initSim() {
    const cam = $('[data-cam]'), cv = $('.cam__canvas'), ctx = cv.getContext('2d', { willReadFrequently: true });
    const view = $('.cam__view'), focusEl = $('.cam__focus'), flashEl = $('.cam__flash');
    const hc = $('.histo__canvas'), hctx = hc.getContext('2d');
    const dial = $('.dial'), track = $('.dial__track');
    const resultBox = $('.result'), thumb = $('.cam__thumb img');
    const out = {}; $$('[data-out]', $('#simulador')).forEach(el => { out[el.dataset.out] = el; });
    const vals = {}; $$('[data-v]').forEach(el => { vals[el.dataset.v] = el; });
    const LISTS = { iso: ISO, shutter: SH, aperture: FS, wb: WB };
    const LABEL = { iso: i => ISO[i], shutter: i => SHL[i], aperture: i => 'ƒ' + FS[i], wb: i => WB[i] + 'K' };
    const NAMES = { iso: 'ISO', shutter: 'Obturador', aperture: 'Abertura', wb: 'Balanço de branco' };
    const st = { iso: 3, shutter: 7, aperture: 3, wb: 31, tripod: false, zebra: false, grid: true, focus: 'fg', param: 'iso' };
    let M = MISSIONS[0], mi = 0, img = null, IW = 900, IH = 600, base = null, subj = null, cache = new Map(), noiseTex = null, last = { dEV: 0, clip: 0 };
    const hasFilter = (() => { const t = document.createElement('canvas').getContext('2d'); t.filter = 'blur(2px)'; return t.filter === 'blur(2px)'; })();

    // conversões sRGB <-> linear por tabela (rápido)
    const toLin = new Float32Array(256);
    for (let i = 0; i < 256; i++) { const c = i / 255; toLin[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
    const toSRGB = new Uint8ClampedArray(4097);
    for (let i = 0; i <= 4096; i++) { const l = i / 4096; toSRGB[i] = Math.round(255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055)); }
    // ombro de filme: realces chegam ao branco suavemente em vez de cortar seco
    const shoulder = v => v < 0.85 ? v : v > 6 ? 1 : 0.85 + 0.15 * (1 - Math.exp(-(v - 0.85) / 0.15));

    function blurOf(src, px) {
      if (px < 0.4) return src;
      const c = mkc(src.width, src.height), x = c.getContext('2d');
      if (hasFilter) { x.filter = 'blur(' + px.toFixed(1) + 'px)'; x.drawImage(src, -px, -px, src.width + px * 2, src.height + px * 2); return c; }
      const s = 1 / (1 + px / 2), t = mkc(Math.max(1, src.width * s | 0), Math.max(1, src.height * s | 0));
      t.getContext('2d').drawImage(src, 0, 0, t.width, t.height);
      x.imageSmoothingQuality = 'high'; x.drawImage(t, 0, 0, c.width, c.height);
      return c;
    }
    function streak(src, len, angle) {
      if (len < 0.8) return src;
      const c = mkc(src.width, src.height), x = c.getContext('2d'), n = Math.min(14, Math.ceil(len / 1.5) + 2);
      const dx = Math.cos(angle) * len, dy = Math.sin(angle) * len;
      for (let i = 0; i < n; i++) { const k = i / (n - 1) - 0.5; x.globalAlpha = 1 / (i + 1); x.drawImage(src, dx * k, dy * k); }
      return c;
    }
    const cached = (k, fn) => { if (!cache.has(k)) cache.set(k, fn()); return cache.get(k); };

    function build() {
      const r = view.getBoundingClientRect();
      IW = Math.round(Math.min(1000, r.width * Math.min(DPR(), 1.5))); IH = Math.round(IW * r.height / Math.max(1, r.width));
      cv.width = IW; cv.height = IH;
      base = mkc(IW, IH); cover(base.getContext('2d'), img, IW, IH, 0.5, M.fy);
      subj = subjectMask(base, M.mask[0], M.mask[1] + (0.5 - M.fy) * 0, M.mask[2], M.mask[3]);
      cache = new Map();
      // textura de ruído gaussiano fixa (grão do sensor), deslocada a cada quadro
      noiseTex = new Float32Array(IW * IH);
      for (let i = 0; i < noiseTex.length; i++) noiseTex[i] = (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;
    }

    const dEV = () => camE(ISO[st.iso], SH[st.shutter], FS[st.aperture]) - camE(M.ref[0], M.ref[1], M.ref[2]);
    let queued = false;
    const request = () => { if (!queued) { queued = true; requestAnimationFrame(render); } };

    function render() {
      queued = false;
      if (!img) return;
      if (!base) build();
      const f = FS[st.aperture], t = SH[st.shutter], u = IW / 900;
      const dof = 13 * u * (1.4 / f) * (1.4 / f) * 2 + (f >= 8 ? 0 : 0.3);
      const bgB = st.focus === 'fg' ? dof : 0, fgB = st.focus === 'bg' ? dof * 0.8 + 1.2 * u : 0;
      const mv = M.moving && t > 1 / 125 ? Math.log2(t * 125) * 7 * u : 0;
      const B = cached('b' + bgB.toFixed(1) + '-' + mv.toFixed(1), () => streak(blurOf(base, bgB), mv, 0));
      const F = cached('f' + fgB.toFixed(1), () => blurOf(subj, fgB));
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(B, 0, 0); ctx.drawImage(F, 0, 0);
      // tremido da mão: obturador lento sem apoio
      if (!st.tripod && t > 1 / 60) {
        const len = Math.min(26, Math.log2(t * 60) * 5.5 + 2) * u;
        const snap = mkc(IW, IH); snap.getContext('2d').drawImage(cv, 0, 0);
        ctx.drawImage(streak(snap, len, -0.5), 0, 0);
      }
      const im = ctx.getImageData(0, 0, IW, IH), d = im.data;
      const e = dEV(), gain = Math.pow(2, e);
      const k = Math.log2(WB[st.wb] / M.light);
      const gr = gain * Math.pow(2, 0.5 * k), gg = gain * Math.pow(2, 0.06 * k), gb = gain * Math.pow(2, -0.72 * k);
      const iso = ISO[st.iso], sig = iso <= 100 ? 0.6 : 1.4 * Math.sqrt(iso / 100) * (1 + Math.max(0, -e) * 0.35);
      const off = (Math.random() * noiseTex.length) | 0, N = noiseTex, NL = N.length;
      const hist = new Uint32Array(64);
      let clip = 0;
      const cx = IW / 2, cy = IH / 2, rr = 1 / (cx * cx + cy * cy);
      for (let i = 0, px = 0; i < d.length; i += 4, px++) {
        const x = px % IW, y = (px / IW) | 0;
        const vig = 1 - 0.22 * ((x - cx) * (x - cx) + (y - cy) * (y - cy)) * rr;
        let r = shoulder(toLin[d[i]] * gr * vig), g = shoulder(toLin[d[i + 1]] * gg * vig), b = shoulder(toLin[d[i + 2]] * gb * vig);
        let R = toSRGB[(r * 4096) | 0], G = toSRGB[(g * 4096) | 0], Bc = toSRGB[(b * 4096) | 0];
        const l = 0.2126 * R + 0.7152 * G + 0.0722 * Bc;
        // ruído: mais forte nas sombras, como num sensor pequeno
        const s = sig * (1.25 - l / 340);
        const n = N[(px + off) % NL] * s, nc = N[(px * 7 + off) % NL] * s * 0.45;
        R += n + nc; G += n; Bc += n - nc;
        R = R < 0 ? 0 : R > 255 ? 255 : R; G = G < 0 ? 0 : G > 255 ? 255 : G; Bc = Bc < 0 ? 0 : Bc > 255 ? 255 : Bc;
        const L = 0.2126 * R + 0.7152 * G + 0.0722 * Bc;
        hist[(L / 4.01) | 0]++;
        if (R > 247 || G > 247 || Bc > 247) {
          clip++;
          if (st.zebra && (((x + y) >> 2) & 3) === 0) { R = 20; G = 20; Bc = 20; }
        }
        d[i] = R; d[i + 1] = G; d[i + 2] = Bc;
      }
      ctx.putImageData(im, 0, 0);
      last = { dEV: e, clip: clip / (IW * IH) };
      drawHist(hist);
      updateUI();
    }

    function drawHist(hist) {
      const dd = canvasFit(hc, 2), w = dd.w, h = dd.h;
      hctx.clearRect(0, 0, w, h);
      let max = 1;
      for (let i = 1; i < 63; i++) max = Math.max(max, hist[i]);
      const bw = w / 64;
      hctx.fillStyle = 'rgba(17,18,20,0.75)';
      for (let i = 0; i < 64; i++) { const v = Math.min(1, hist[i] / max); hctx.fillRect(i * bw, h - v * h, bw + 0.5, v * h); }
      if (hist[63] > max * 0.08) { hctx.fillStyle = '#ff3b30'; hctx.fillRect(w - bw * 1.5, 0, bw * 1.5, h); }
      if (hist[0] > max * 0.3) { hctx.fillStyle = '#1f46f5'; hctx.fillRect(0, 0, bw * 1.5, h); }
    }

    function updateUI() {
      const e = last.dEV;
      Object.keys(vals).forEach(p => { vals[p].textContent = LABEL[p](st[p]); });
      out.ev.textContent = (e >= 0 ? '+' : '−') + Math.abs(e).toFixed(1);
      out.evbar.style.left = (50 + clamp(e, -3, 3) / 3 * 50) + '%';
      out.evtext.textContent = Math.abs(e) < 0.3 ? 'Exposição no ponto' : e < 0 ? 'Subexposta ' + fmtEV(e) : 'Superexposta ' + fmtEV(e);
      out.tripodhud.textContent = st.tripod ? 'TRIPÉ' : SH[st.shutter] > 1 / 60 ? 'RISCO DE TREMER' : '';
      $$('[data-toggle]', cam).forEach(b => b.setAttribute('aria-pressed', String(!!st[b.dataset.toggle])));
      cam.classList.toggle('grid-on', st.grid);
    }

    /* ----- disco de ajuste (como o modo Pro do celular) ----- */
    const stepOf = p => p === 'wb' ? 11 : 48;
    let STEP = 48;
    let pos = 0, dragging = false;
    function buildDial() {
      const p = st.param, L = LISTS[p];
      STEP = stepOf(p);
      track.innerHTML = L.map((v, i) => {
        const major = p !== 'wb' || i % 5 === 0;
        return '<span class="' + (major ? 'mj' : '') + '"><i></i>' + (major ? '<b>' + LABEL[p](i) + '</b>' : '') + '</span>';
      }).join('');
      track.style.setProperty('--step', STEP + 'px');
      pos = st[p];
      placeDial(false);
      dial.setAttribute('aria-label', NAMES[p]);
      $$('[data-p]', cam).forEach(b => b.setAttribute('aria-selected', String(b.dataset.p === p)));
    }
    function placeDial(anim) {
      track.style.transition = anim ? 'transform 0.25s var(--ease)' : 'none';
      track.style.transform = 'translateX(' + (dial.clientWidth / 2 - STEP / 2 - pos * STEP) + 'px)';
      const p = st.param;
      dial.setAttribute('aria-valuemin', 0); dial.setAttribute('aria-valuemax', LISTS[p].length - 1);
      dial.setAttribute('aria-valuenow', st[p]); dial.setAttribute('aria-valuetext', String(LABEL[p](st[p])));
      $$('span', track).forEach((s, i) => s.classList.toggle('on', i === st[p]));
    }
    function setVal(i, anim) {
      const p = st.param, n = clamp(Math.round(i), 0, LISTS[p].length - 1);
      if (n !== st[p]) { st[p] = n; request(); hideResult(); }
      if (anim !== null) { pos = n; placeDial(anim); }
    }
    let sx = 0, sp = 0;
    dial.addEventListener('pointerdown', e => { dragging = true; sx = e.clientX; sp = pos; dial.setPointerCapture(e.pointerId); });
    dial.addEventListener('pointermove', e => {
      if (!dragging) return;
      pos = clamp(sp - (e.clientX - sx) / STEP, 0, LISTS[st.param].length - 1);
      track.style.transition = 'none';
      track.style.transform = 'translateX(' + (dial.clientWidth / 2 - STEP / 2 - pos * STEP) + 'px)';
      setVal(pos, null);
      $$('span', track).forEach((s, i) => s.classList.toggle('on', i === st[st.param]));
    });
    const endDrag = () => { if (!dragging) return; dragging = false; setVal(pos, true); };
    dial.addEventListener('pointerup', endDrag); dial.addEventListener('pointercancel', endDrag);
    dial.addEventListener('wheel', e => { e.preventDefault(); setVal(st[st.param] + Math.sign(e.deltaY || e.deltaX), true); }, { passive: false });
    dial.addEventListener('keydown', e => {
      const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (k) { e.preventDefault(); setVal(st[st.param] + k, true); }
    });
    $$('[data-p]', cam).forEach(b => b.addEventListener('click', () => { st.param = b.dataset.p; buildDial(); }));
    $$('[data-toggle]', cam).forEach(b => b.addEventListener('click', () => {
      if (b.disabled) return;
      st[b.dataset.toggle] = !st[b.dataset.toggle];
      if (b.dataset.toggle === 'grid') updateUI(); else { request(); hideResult(); }
    }));

    /* ----- foco por toque ----- */
    view.addEventListener('click', e => {
      if (!subj) return;
      const r = view.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      const a = subj.getContext('2d').getImageData(clamp(x * IW | 0, 0, IW - 1), clamp(y * IH | 0, 0, IH - 1), 1, 1).data[3];
      st.focus = a > 90 ? 'fg' : 'bg';
      placeFocus(x, y);
      out.focushint.textContent = st.focus === 'fg' ? 'Foco no rosto' : 'Foco no fundo';
      request(); hideResult();
    });
    function placeFocus(x, y) {
      focusEl.style.left = x * 100 + '%'; focusEl.style.top = y * 100 + '%';
      focusEl.classList.remove('pulse'); void focusEl.offsetWidth; focusEl.classList.add('pulse');
    }

    /* ----- fotografar e avaliar ----- */
    function hideResult() { if (!resultBox.hidden) { resultBox.hidden = true; renderGoals(null); } }
    function renderGoals(res) {
      out.goals.innerHTML = M.goals.map((g, i) => {
        const G = GOALS[g], ok = res ? res[i] : null;
        const cls = ok == null ? '' : ok ? 'ok' : 'no';
        const fix = ok === false ? '<small>' + G[2](st, last, M) + '</small>' : '';
        return '<li class="' + cls + '"><i aria-hidden="true"></i><span>' + G[0] + fix + '</span>' + (ok == null ? '' : '<em class="sr-only">' + (ok ? 'cumprido' : 'não cumprido') + '</em>') + '</li>';
      }).join('');
    }
    $('.cam__shutter').addEventListener('click', () => {
      if (!img) return;
      render();
      flashEl.classList.remove('go'); void flashEl.offsetWidth; if (!RM) flashEl.classList.add('go');
      const res = M.goals.map(g => !!GOALS[g][1](st, last, M));
      const pass = res.filter(Boolean).length, score = Math.round(pass / res.length * 100);
      renderGoals(res);
      out.score.textContent = score;
      out.verdict.textContent = score === 100 ? 'Foto aprovada. Você decidiu como um fotógrafo.' : score >= 50 ? 'Quase lá. Corrija o que está marcado e fotografe de novo.' : 'Ainda não. Leia as correções, ajuste e tente outra vez.';
      resultBox.hidden = false;
      resultBox.classList.toggle('win', score === 100);
      $('[data-act=next]', resultBox).textContent = mi < MISSIONS.length - 1 ? 'Próxima missão' : 'Recomeçar';
      thumb.src = cv.toDataURL('image/jpeg', 0.7); thumb.hidden = false;
      window.dispatchEvent(new CustomEvent('mcl:mission', { detail: { i: mi, score } }));
      if (MOBILE.matches) resultBox.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'nearest' });
    });
    $('[data-act=retry]', resultBox).addEventListener('click', () => { hideResult(); view.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); });
    $('[data-act=next]', resultBox).addEventListener('click', () => { loadMission((mi + 1) % MISSIONS.length); view.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); });
    $('.cam__thumb').addEventListener('click', () => { if (!thumb.hidden) window.open(thumb.src, '_blank', 'noopener'); });

    loadMission = function (i) {
      mi = i; M = MISSIONS[i];
      const s0 = M.start;
      Object.assign(st, { iso: idx(ISO, s0.iso), shutter: idx(SH, s0.shutter), aperture: idx(FS, s0.aperture), wb: idx(WB, s0.wb), focus: s0.focus, tripod: false, zebra: false });
      const tb = $('[data-toggle=tripod]', cam);
      tb.disabled = !!M.noTripod; tb.title = M.noTripod ? 'Missão sem tripé' : '';
      out.kicker.textContent = 'Missão ' + (i + 1) + ' de ' + MISSIONS.length + ' · ' + M.skill + ' · ' + M.level;
      out.mtitle.textContent = M.title; out.brief.textContent = M.brief; out.tip.textContent = M.tip;
      $('.mission__tip').open = false;
      out.focushint.textContent = 'Toque para focar';
      cv.setAttribute('aria-label', 'Visor da câmera: ' + M.brief);
      resultBox.hidden = true; renderGoals(null);
      placeFocus(st.focus === 'fg' ? M.mask[0] : 0.86, st.focus === 'fg' ? M.mask[1] - M.mask[3] * 0.35 : 0.22);
      img = null; base = null;
      photo(M.photo).then(im => { if (MISSIONS[mi] === M) { img = im; request(); } });
      buildDial();
    };
    resizers.push(() => { base = null; request(); buildDial(); });
    loadMission(0);
  }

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
