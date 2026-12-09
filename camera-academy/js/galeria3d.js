// Galeria de treino: prateleira curva de "fitas". Cada foto vira uma lombada numa prateleira em arco
// que se afasta em profundidade; a fita do centro gira 90° e mostra a capa (a foto). Clicar na capa
// abre uma folha de detalhes que cresce a partir dela; de lá, o aluno entra no treino completo.
// Tudo em CSS 3D + um laço requestAnimationFrame + Web Animations API (sem bibliotecas).
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const wm = (src, w) => src.replace(/\/\d+px-/, `/${w}px-`);
const pad = (n) => String(n).padStart(2, '0');
const N = 12, COPIES = 3, P = 1400;
const SPINE = [['#E7DFCC', '#141414'], ['#1F3FB0', '#F3F0EA'], ['#D8C7A2', '#1F3FB0'], ['#C8452D', '#F3F0EA'], ['#EDE6D6', '#C8452D'], ['#26262A', '#ECE8E0']];
const ARROW_L = '<svg viewBox="0 0 25 12" aria-hidden="true"><path d="M6 1L1 6l5 5M1 6h23"/></svg>';
const ARROW_R = '<svg viewBox="0 0 25 12" aria-hidden="true"><path d="M19 1l5 5-5 5M24 6H1"/></svg>';
const CIRCLES = [[150, 330, 0], [340, 600, 120], [250, 120, 220], [90, 760, 300], [400, 250, 360], [260, 860, 420], [230, 470, 180]];

// Mantidos para a página do treino e para a lista.
export function zestNav(done, total, focusId) {
  return `<header class="vh-top vh-pagehead"><a class="vh-brand lbl" href="#/treino${focusId ? `?foco=${focusId}` : ''}">← Galeria de treino</a>
    <nav class="vh-nav" aria-label="Treino"><a class="lbl" href="#/escola">Escola</a><a class="lbl" href="#/treino?lista=1">Lista</a><span class="lbl zcount">${done}/${total} feitos</span></nav></header>`;
}
export function listCard(p, done) {
  return `<a class="zcard" href="#/treino/${p.id}" data-id="${p.id}"><span class="zcard-img"><img src="${esc(wm(p.src, 500))}" alt="${esc(p.alt)}" loading="lazy" decoding="async" referrerpolicy="no-referrer"></span>
    <b>${esc(p.title)}</b><i>${esc(p.place)}</i><small>${esc(p.focus)}${done ? ' · ✓ FEITO' : ''}</small></a>`;
}

const spineHTML = (p, i) => {
  const [bg, fg] = SPINE[i % SPINE.length];
  return `<div class="sp" style="--bg:${bg};--fg:${fg}"><span class="sp-img" style="background-image:url('${esc(wm(p.src, 330))}')"></span>
    <span class="sp-t">${esc(p.title)}</span><span class="sp-b">TREINO</span><span class="sp-n">N°${pad(i + 1)}</span></div>`;
};
const coverHTML = (p, i) => `<div class="cv"><span class="cv-top">Camera Academy · Galeria de treino</span><span class="cv-t">${esc(p.title)}</span>
  <span class="cv-img"><img src="${esc(wm(p.src, 500))}" alt="" decoding="async" referrerpolicy="no-referrer" draggable="false"></span>
  <span class="cv-pl">${esc(p.place)}</span><span class="cv-ft"><b>N°${pad(i + 1)}</b><b class="cv-badge">FOTO REAL</b></span></div>`;

export function galleryShell(items, doneSet) {
  const tapes = [];
  for (let c = 0; c < COPIES; c++) items.forEach((p, i) => tapes.push(`<div class="tape" data-v="${c * N + i}" aria-hidden="true">${spineHTML(p, i)}${coverHTML(p, i)}</div>`));
  const ticks = items.map((_, i) => `<i class="tk maj" style="left:${(i / (N - 1)) * 100}%"></i><span class="ty${i % 2 ? ' odd' : ''}" style="left:${(i / (N - 1)) * 100}%">${pad(i + 1)}</span>${i < N - 1 ? [1, 2, 3].map((k) => `<i class="tk" style="left:${((i + k / 4) / (N - 1)) * 100}%"></i>`).join('') : ''}`).join('');
  return `<div class="vh-grain" aria-hidden="true"></div>
  <header class="vh-top">
    <a class="vh-brand lbl" href="#/escola">Camera Academy <i></i> Galeria de treino</a>
    <nav class="vh-nav" aria-label="Galeria"><a class="lbl" href="#/escola">Escola</a><a class="lbl" href="#/treino?lista=1" data-list>Lista</a><a class="lbl" href="#/perfil">Perfil</a>
      <button type="button" class="vh-burger" aria-label="Menu" aria-expanded="false"><i></i><i></i></button></nav>
    <div class="vh-menu" hidden><a href="#/">Início</a><a href="#/escola">Escola</a><a href="#/treino?lista=1" data-list>Lista de treinos</a><a href="#/lab">Camera Lab</a><a href="#/perfil">Perfil</a></div>
  </header>
  <p class="vh-kanji l" aria-hidden="true">風景</p><p class="vh-kanji r" aria-hidden="true">の練習</p>
  <div class="vh-floor" aria-hidden="true"></div>
  <div class="vh-probe" aria-hidden="true"></div>
  <section class="vh-shelf" aria-label="Prateleira de treinos: arraste, role ou use as setas"><div class="vh-stage">${tapes.join('')}</div></section>
  <button type="button" class="vh-play" aria-label="Abrir os detalhes"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1l9 5-9 5z"/></svg></button>
  <div class="vh-cap" aria-live="polite">
    <span class="mk mk-t"><span></span></span><span class="mk mk-s lbl"><span></span></span><i class="vh-rule"></i><span class="mk mk-y"><span></span></span>
  </div>
  <button type="button" class="vh-arrow prev" aria-label="Treino anterior">${ARROW_L}</button><button type="button" class="vh-arrow next" aria-label="Próximo treino">${ARROW_R}</button>
  <div class="vh-tl" aria-hidden="true"><i class="vh-line"></i>${ticks}<i class="vh-dot"></i><button type="button" class="vh-hit" tabindex="-1"></button></div>
  <footer class="vh-foot"><span class="lbl">© Camera Academy<span class="sm-hide"> · fotos do Wikimedia Commons (licenças livres)</span></span><span class="lbl vh-done">${doneSet.size}/${items.length} feitos</span></footer>
  <div class="vh-cursor" aria-hidden="true"><i class="ring"></i><i class="dot"></i><b>ABRIR<br>TREINO</b></div>
  <section class="vh-detail" hidden aria-modal="true" role="dialog" aria-label="Detalhes do treino">
    <button type="button" class="vh-close box lbl">Fechar</button>
    <span class="vh-dbrand lbl">Camera Academy <i></i> Galeria de treino</span>
    <div class="vh-dgrid">
      <div class="vh-dtext">
        <span class="mk"><span class="lbl d-sub"></span></span>
        <span class="mk"><h2 class="d-title"></h2></span>
        <span class="mk"><span class="d-meta"></span></span>
        <span class="mk"><p class="d-syn"></p></span>
        <span class="mk"><p class="d-cred"></p></span>
        <span class="mk"><a class="vh-watch lbl" href="#">Abrir o treino <i>→</i></a></span>
      </div>
      <div class="vh-poster"><svg class="d-svg" preserveAspectRatio="xMidYMid meet" role="img"><defs>
        <filter id="vhInk" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".011" numOctaves="3" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="120" xChannelSelector="R" yChannelSelector="G"/></filter>
        <mask id="vhMask"><g filter="url(#vhInk)">${CIRCLES.map(() => '<circle fill="#fff" r="0"/>').join('')}</g></mask></defs>
        <image class="d-img" preserveAspectRatio="xMidYMid slice" mask="url(#vhMask)"/></svg></div>
    </div>
  </section>
  <section class="glist" id="glist" hidden aria-label="Todos os treinos">
    <button type="button" class="vh-close box lbl" data-closelist>Voltar à prateleira</button>
    <h2>Galeria de treino — todas as fotos</h2>
    <p class="glead">Fotos reais do Wikimedia Commons, com licença livre. Em cada uma: grades de composição, recorte nas proporções do celular e das redes, missões com resposta comentada e treino de edição. ${doneSet.size}/${items.length} treinos feitos.</p>
    <div class="zcards">${items.map((p) => listCard(p, doneSet.has(p.id))).join('')}</div>
  </section>`;
}

export async function mountGallery(root, items, opts = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (s) => root.querySelector(s);
  const off = [];
  const on = (el, ev, fn, o) => { el.addEventListener(ev, fn, o); off.push(() => el.removeEventListener(ev, fn, o)); };
  const shelf = $('.vh-shelf'), stage = $('.vh-stage'), probe = $('.vh-probe'), play = $('.vh-play'), cursor = $('.vh-cursor');
  const detail = $('.vh-detail'), list = $('#glist'), dot = $('.vh-dot');
  const tapes = [...root.querySelectorAll('.tape')].map((el) => ({ el, v: +el.dataset.v, sp: el.querySelector('.sp'), cv: el.querySelector('.cv'), lift: 0 }));
  const TOTAL = tapes.length;
  if (fine) root.classList.add('vh-fine');

  // ---- medidas
  let H, ws, d, gap, U, XS = [], W, cy;
  const measure = () => {
    H = probe.getBoundingClientRect().height; W = innerWidth;
    ws = (H * 142) / 840; d = (H * 474) / 900; gap = H * 0.035; U = H * (innerWidth < 768 ? 1.05 : 1.3);
    root.style.setProperty('--ws', `${ws}px`); root.style.setProperty('--d', `${d}px`); root.style.setProperty('--Hpx', `${H}px`);
    XS = []; let acc = 0; for (let u = 0; u <= 3 * U + 2; u += 2) { XS.push(acc); acc += 2 / (1 + (u / U) ** 1.6); }
    const r = shelf.getBoundingClientRect(); cy = r.top + r.height / 2;
  };
  const xsc = (u) => Math.sign(u) * XS[Math.min(XS.length - 1, Math.round(Math.abs(u) / 2))];
  const scl = (u) => 1 / (1 + (Math.abs(u) / U) ** 1.6);
  const rel = (v, s) => { let r = (((v - s) % TOTAL) + TOTAL) % TOTAL; if (r >= TOTAL / 2) r -= TOTAL; return r; };
  const B = (r) => (Math.abs(r) < 1 ? (r + Math.sin(Math.PI * r) / Math.PI) / 2 : Math.sign(r) * 0.5);
  const F = (r) => r * (ws + gap) + (d - ws + 1.4 * gap) * B(r);
  const smooth = (x) => x * x * (3 - 2 * x);
  measure(); on(window, 'resize', measure);

  // ---- estado
  const startIdx = Math.max(0, items.findIndex((x) => x.id === opts.focusId));
  let T = N + (opts.focusId ? startIdx : 5), s = T, active = -1, dragging = null, wheelTimer = 0, moved = false;
  let tiltX = 0, tiltY = 0, mx = innerWidth / 2, my = innerHeight / 2, cxs = mx, cys = my, year = T % N, open = false, hover = null;
  const idxOf = (x) => ((Math.round(x) % N) + N) % N;

  // ---- legenda (máscaras deslizantes)
  const swap = (mk, html, dir) => {
    const box = $(mk); const olds = [...box.children]; const n = document.createElement('span'); n.innerHTML = html; box.appendChild(n);
    if (reduce || dir === 0) { olds.forEach((o) => o.remove()); return; }
    const o = { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' };
    n.animate([{ transform: `translateY(${dir * 105}%)` }, { transform: 'translateY(0)' }], o);
    olds.forEach((x) => { x.animate([{ transform: getComputedStyle(x).transform === 'none' ? 'translateY(0)' : getComputedStyle(x).transform }, { transform: `translateY(${-dir * 105}%)` }], o).finished.then(() => x.remove(), () => x.remove()); });
  };
  const setCaption = (i, dir) => {
    const p = items[i];
    swap('.mk-t', esc(p.title), dir); swap('.mk-s', `${esc(p.place)} / ${esc(p.focus)}`, dir);
    swap('.mk-y', `TREINO ${pad(i + 1)} — ${opts.doneSet?.has(p.id) ? 'FEITO ✓' : `${p.missions.length} MISSÕES`}`, dir);
  };

  // ---- folha de detalhes
  const dsvg = $('.d-svg'), dimg = $('.d-img'), circles = [...root.querySelectorAll('.d-svg circle')];
  let anims = [], cur = 0;
  const coverRect = () => { const t = tapes.reduce((a, b) => (Math.abs(rel(b.v, s)) < Math.abs(rel(a.v, s)) ? b : a)); return t.cv.getBoundingClientRect(); };
  const openDetail = () => {
    if (open) return; open = true; T = Math.round(T); cur = idxOf(T);
    const p = items[cur];
    $('.d-sub').textContent = `${p.place} / ${p.focus}`; $('.d-title').textContent = p.title;
    $('.d-meta').textContent = `TREINO ${pad(cur + 1)} / ${p.missions.length} MISSÕES / ${p.edit.length} PASSOS DE EDIÇÃO`;
    $('.d-syn').textContent = p.intro;
    $('.d-cred').textContent = `Foto de ${p.author} · ${p.license} · Wikimedia Commons`;
    $('.vh-watch').setAttribute('href', `#/treino/${p.id}`);
    const PW = 474, PH = Math.round((474 * p.h) / p.w);
    dsvg.setAttribute('viewBox', `0 0 ${PW} ${PH}`); dsvg.setAttribute('aria-label', p.alt);
    dimg.setAttribute('href', wm(p.src, 1280)); dimg.setAttribute('width', PW); dimg.setAttribute('height', PH);
    const R = (720 * Math.max(PW, PH)) / 900;
    circles.forEach((c, k) => { c.setAttribute('cx', (CIRCLES[k][0] * PW) / 474); c.setAttribute('cy', (CIRCLES[k][1] * PH) / 900); c.setAttribute('r', 0); });
    const r = coverRect(); detail.hidden = false; detail.scrollTop = 0;
    anims.forEach((a) => a.cancel()); anims = [];
    const from = `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 3px)`;
    anims.push(detail.animate([{ clipPath: from }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: reduce ? 1 : 1050, easing: 'cubic-bezier(.76,0,.18,1)', fill: 'both' }));
    [...detail.querySelectorAll('.vh-dtext .mk > *')].forEach((el, i) => anims.push(el.animate([{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }], { duration: reduce ? 1 : 900, delay: reduce ? 0 : 620 + i * 75, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' })));
    const t0 = performance.now() + (reduce ? -5000 : 520);
    const grow = (now) => {
      if (!open) return; let done = true;
      circles.forEach((c, k) => { const t = Math.min(1, Math.max(0, (now - t0 - CIRCLES[k][2]) / 1250)); if (t < 1) done = false; c.setAttribute('r', (R * (1 - (1 - t) ** 3)).toFixed(1)); });
      if (!done) requestAnimationFrame(grow);
    };
    requestAnimationFrame(grow);
    $('.vh-close').focus({ preventScroll: true });
  };
  const closeDetail = () => {
    if (!open) return; open = false;
    const r = coverRect();
    const a = detail.animate([{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 3px)` }], { duration: reduce ? 1 : 850, easing: 'cubic-bezier(.76,0,.18,1)', fill: 'both' });
    a.finished.then(() => { if (!open) { detail.hidden = true; anims.forEach((x) => x.cancel()); anims = []; a.cancel(); } }, () => {});
    play.focus({ preventScroll: true });
  };
  on($('.vh-close'), 'click', closeDetail);
  on(play, 'click', openDetail);
  on($('.vh-watch'), 'click', (e) => {
    e.preventDefault(); const p = items[cur];
    opts.onOpen?.(p, $('.vh-poster svg').getBoundingClientRect());
  });

  // ---- lista
  const menu = $('.vh-menu'), burger = $('.vh-burger');
  const setList = (v) => {
    menu.hidden = true; burger.setAttribute('aria-expanded', 'false');
    if (v) { list.hidden = false; requestAnimationFrame(() => list.classList.add('in')); }
    else { list.classList.remove('in'); setTimeout(() => { if (!list.classList.contains('in')) list.hidden = true; }, reduce ? 0 : 300); }
  };
  root.querySelectorAll('[data-list]').forEach((a) => on(a, 'click', (e) => { e.preventDefault(); setList(true); }));
  on($('[data-closelist]'), 'click', () => setList(false));
  on(burger, 'click', () => { menu.hidden = !menu.hidden; burger.setAttribute('aria-expanded', String(!menu.hidden)); });
  if (opts.startList) setList(true);

  // ---- entrada pelo teclado e pelos botões
  const step = (k) => { if (open) return; T = Math.round(T) + k; };
  on($('.vh-arrow.prev'), 'click', () => step(-1));
  on($('.vh-arrow.next'), 'click', () => step(1));
  on(window, 'keydown', (e) => {
    if (e.target.closest?.('input, textarea, select')) return;
    if (e.key === 'Escape') { if (open) closeDetail(); else if (!list.hidden) setList(false); return; }
    if (open || !list.hidden) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'Enter' && (e.target === document.body || e.target.closest?.('.vh-shelf, .zroot') === root || e.target === play)) { if (e.target.tagName !== 'A' && e.target.tagName !== 'BUTTON') openDetail(); }
  });

  // arrastar e clicar
  on(shelf, 'pointerdown', (e) => { if (open) return; dragging = { x: e.clientX, T0: T, id: e.pointerId }; moved = false; });
  on(window, 'pointermove', (e) => {
    mx = e.clientX; my = e.clientY;
    if (!dragging) return;
    const dx = e.clientX - dragging.x;
    if (!moved && Math.abs(dx) > 5) { moved = true; try { shelf.setPointerCapture(dragging.id); } catch {} }
    if (moved) T = dragging.T0 - dx / (ws + gap);
  });
  const release = () => { if (!dragging) return; dragging = null; if (moved) T = Math.round(T); };
  on(window, 'pointerup', release); on(window, 'pointercancel', release);
  // As faces 3D não recebem o clique de forma confiável: escolhemos a fita pela posição na tela.
  const pick = (x, y) => {
    let best = null, bz = -Infinity;
    for (const t of tapes) {
      if (t.hid) continue;
      const face = Math.abs(rel(t.v, s)) < 0.5 ? t.cv : t.sp, r = face.getBoundingClientRect();
      const z = +t.el.style.zIndex || 0;
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom && z > bz) { best = t; bz = z; }
    }
    return best;
  };
  on(shelf, 'click', (e) => {
    if (moved) { moved = false; return; }
    const t = pick(e.clientX, e.clientY); if (!t) return;
    const r = rel(t.v, s);
    if (Math.abs(r) < 0.5 && Math.abs(T - s) < 0.3) openDetail(); else T = Math.round(T + r);
  });
  let hoverAt = 0;
  on(shelf, 'pointermove', (e) => { const n = performance.now(); if (n - hoverAt < 60) return; hoverAt = n; hover = e.pointerType === 'mouse' ? pick(e.clientX, e.clientY) : null; });
  on(shelf, 'pointerleave', () => { hover = null; });
  on(window, 'wheel', (e) => {
    if (open || !list.hidden) return; e.preventDefault();
    const dl = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    T += ((dl * (e.deltaMode === 1 ? 33 : 1)) / (ws + gap)) * 0.5;
    clearTimeout(wheelTimer); wheelTimer = setTimeout(() => { T = Math.round(T); }, 160);
  }, { passive: false });
  on($('.vh-hit'), 'click', (e) => {
    const r = e.currentTarget.getBoundingClientRect(); const want = Math.round(((e.clientX - r.left) / r.width) * (N - 1));
    const curI = idxOf(T); let dlt = want - curI; if (dlt > N / 2) dlt -= N; if (dlt < -N / 2) dlt += N; T = Math.round(T) + dlt;
  });

  // ---- laço
  let last = performance.now(), raf = 0;
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const k = dragging && moved ? 18 : 5.2;
    s = reduce ? T : s + (T - s) * (1 - Math.exp(-k * dt));
    if (s > 4 * N || s < -4 * N) { const sh = Math.trunc(s / N) * N; s -= sh; T -= sh; if (dragging) dragging.T0 -= sh; }
    const ai = idxOf(s);
    if (ai !== active) { const dir = active < 0 ? 0 : Math.sign(T - s) || 1; active = ai; setCaption(ai, dir); }

    // cursor e inclinação da capa
    const settled = Math.abs(T - s) < 0.3;
    const onCover = !open && settled && Math.abs(mx - W / 2) < 0.55 * d && Math.abs(my - cy) < 0.55 * H;
    const ty = onCover ? ((mx - W / 2) / (0.55 * d)) * 8 : ((mx - W / 2) / W) * 4, tx = onCover ? (-(my - cy) / (H / 2)) * 5 : 0;
    const ke = reduce ? 1 : 1 - Math.exp(-7 * dt);
    tiltY += (ty - tiltY) * ke; tiltX += (tx - tiltX) * ke;
    if (fine) {
      const kc = 1 - Math.exp(-16 * dt); cxs += (mx - cxs) * kc; cys += (my - cys) * kc;
      cursor.style.transform = `translate(${cxs}px, ${cys}px)`;
      const overBtn = !!document.elementFromPoint(mx, my)?.closest?.('button, a, .vh-tl');
      cursor.classList.toggle('open', onCover && !overBtn);
      cursor.classList.toggle('spine', !onCover && !!hover && !overBtn);
      cursor.classList.toggle('btn', overBtn);
      shelf.style.cursor = onCover ? 'pointer' : '';
    }

    for (const t of tapes) {
      const r = rel(t.v, s), o = smooth(Math.max(0, 1 - Math.abs(r))), u = F(r);
      if (Math.abs(u) > U * 1.95) { if (!t.hid) { t.el.style.visibility = 'hidden'; t.hid = true; } continue; }
      if (t.hid) { t.el.style.visibility = ''; t.hid = false; }
      const want = hover === t && Math.abs(r) > 0.5 ? 1 : 0;
      t.lift += (want - t.lift) * (reduce ? 1 : 1 - Math.exp(-12 * dt));
      const sc = scl(u), kk = 1 / sc;
      const z = P * (1 - kk) + o * H * 0.1, x = xsc(u) * kk;
      const y = (H * 0.5 * (1 - sc) * 0.42 + o * H * 0.012 - t.lift * H * 0.05) * kk;
      const ry = Math.sign(u) * Math.min(1, Math.abs(u) / U) * 26 * (1 - o) - 90 * o + tiltY * o, rx = tiltX * o;
      t.el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,${z.toFixed(2)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      t.el.style.zIndex = Math.round(3000 + z);
      t.sp.style.setProperty('--shade', Math.min(0.6, o * 0.55 + (1 - sc) * 0.32).toFixed(3));
      t.cv.style.setProperty('--shade', ((1 - o) * 0.82).toFixed(3));
    }

    // botão play e linha do tempo
    const ps = open ? 0 : smooth(Math.max(0, 1 - Math.abs(T - s) * 3));
    play.style.transform = `translate(${W / 2 - d / 2 - 6}px, ${cy + 0.36 * H}px) translate(-50%, -50%) scale(${ps.toFixed(3)})`;
    play.style.visibility = ps < 0.02 ? 'hidden' : '';
    const f0 = Math.floor(s), fr = s - f0, a = idxOf(f0), b = idxOf(f0 + 1);
    let yw = b < a ? (fr < 0.5 ? a : b) : a + (b - a) * fr;
    year = Math.abs(yw - year) > 6 || reduce ? yw : year + (yw - year) * (1 - Math.exp(-14 * dt));
    dot.style.left = `${(year / (N - 1)) * 100}%`;
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  return {
    destroy() { cancelAnimationFrame(raf); clearTimeout(wheelTimer); off.forEach((f) => f()); anims.forEach((a) => a.cancel()); },
  };
}
