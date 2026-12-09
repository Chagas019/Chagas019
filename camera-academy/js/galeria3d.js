// Galeria de treino em 3D: um corredor curvo (anel) com as fotos de paisagem nas duas paredes.
// O visitante rola ou arrasta para caminhar; clicar numa foto aproxima a câmera, e clicar de novo
// abre o treino. Renderização com three.js (WebGL); sem WebGL, a galeria mostra a lista.
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
export const SMALL_Q = '(max-width: 819px), (orientation: portrait) and (max-width: 1100px), (orientation: landscape) and (max-height: 500px)';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const wm = (src, w) => src.replace(/\/\d+px-/, `/${w}px-`);

const R = 18, RIN = 12.2, H = 6.2, PY = 1.95, NOUT = 36, NIN = 24, STEP = (2 * Math.PI) / NOUT;
const GLIDE = 0.95, TAU = 0.36;
const ARROW_L = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
const ARROW_R = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

const mask = (txt, cls = '') => `<span class="zm ${cls}"><span class="zl">${txt}</span></span>`;

export function zestNav(done, total) {
  return `<header class="znav">
    <a class="zlogo" href="#/">Camera Academy</a>
    <nav class="zlinks" aria-label="Principal"><a href="#/">Início</a><a href="#/escola">Escola</a><a href="#/treino" data-g="galeria">Galeria</a><a href="#/treino?lista=1" data-g="lista">Lista</a><a href="#/lab">Camera Lab</a></nav>
    <div class="zright"><a class="zback" href="#/escola">← Escola</a><span class="zcount" title="Treinos concluídos">${done}/${total} FEITOS</span>
      <a class="zico" href="#/perfil" aria-label="Perfil"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg></a></div>
  </header>`;
}

export function listCard(p, done) {
  return `<a class="zcard" href="#/treino/${p.id}" data-id="${p.id}"><span class="zcard-img"><img src="${esc(wm(p.src, 500))}" alt="${esc(p.alt)}" loading="lazy" decoding="async" referrerpolicy="no-referrer"></span>
    <b>${esc(p.title)}</b><i>${esc(p.place)}</i><small>${esc(p.focus)}${done ? ' · ✓ FEITO' : ''}</small></a>`;
}

export function galleryShell(items, doneSet) {
  return `${zestNav(doneSet.size, items.length)}
  <main class="g3d" id="g3d" aria-label="Galeria de treino em 3D"><div class="g3d-host" aria-hidden="true"></div><div class="g3d-veil"></div></main>
  <div class="gui" id="gui">
    <div class="garrows"><button type="button" class="garrow" data-step="-1" aria-label="Foto anterior">${ARROW_L}</button><button type="button" class="garrow" data-step="1" aria-label="Próxima foto">${ARROW_R}</button></div>
    <p class="ghint"><span id="gh1">${mask('Role ou arraste para caminhar')}</span><span id="gh2">${mask('Clique numa foto para olhar de perto')}</span></p>
    <div class="gtoggle" role="group" aria-label="Modo de visualização"><button type="button" data-view="galeria" aria-pressed="true">Galeria</button><button type="button" data-view="lista" aria-pressed="false">Lista</button></div>
    <div class="gcap">
      <p class="gkick">${mask('Você está caminhando entre')}</p>
      <div class="grow"><h1 class="ghead">${mask('Paisagens reais')}</h1><button type="button" class="genter" data-view="lista">${mask('Ver todos os treinos →')}</button></div>
    </div>
  </div>
  <button type="button" class="gpill" id="gpill" tabindex="-1">Abrir o treino</button>
  <section class="glist" id="glist" hidden aria-label="Todos os treinos">
    <h2>Galeria de treino — todas as fotos</h2>
    <p class="glead">Fotos reais do Wikimedia Commons, com licença livre. Em cada uma: grades de composição, recorte nas proporções do celular e das redes, missões com resposta comentada e treino de edição. ${doneSet.size}/${items.length} treinos feitos.</p>
    <div class="zcards">${items.map((p) => listCard(p, doneSet.has(p.id))).join('')}</div>
  </section>`;
}

// Monta a cena. opts: { onOpen(p, rect), focusId, startList }
export async function mountGallery(root, items, opts = {}) {
  const small = matchMedia(SMALL_Q);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s) => root.querySelector(s);
  const gui = $('#gui'), list = $('#glist'), pill = $('#gpill'), host = $('.g3d-host'), veil = $('.g3d-veil'), main = $('#g3d');
  const off = [];
  const on = (el, ev, fn, o) => { el.addEventListener(ev, fn, o); off.push(() => el.removeEventListener(ev, fn, o)); };

  // ---- lista (também é a alternativa acessível e o fallback sem WebGL)
  const setView = (v) => {
    const isList = v === 'lista';
    root.querySelectorAll('[data-view]').forEach((b) => b.hasAttribute('aria-pressed') && b.setAttribute('aria-pressed', String(b.dataset.view === v)));
    root.querySelectorAll('.znav [data-g]').forEach((a) => a.classList.toggle('on', a.dataset.g === v));
    if (isList) { list.hidden = false; requestAnimationFrame(() => list.classList.add('in')); gui.classList.add('away'); document.body.classList.add('zpaper'); }
    else { list.classList.remove('in'); gui.classList.remove('away'); document.body.classList.remove('zpaper'); setTimeout(() => { if (!list.classList.contains('in')) list.hidden = true; }, reduce ? 0 : 300); }
    state.view = v;
  };
  const state = { view: 'galeria' };
  root.querySelectorAll('[data-view]').forEach((b) => on(b, 'click', () => setView(b.dataset.view)));
  root.querySelectorAll('.znav [data-g]').forEach((a) => on(a, 'click', (e) => { e.preventDefault(); setView(a.dataset.g); }));

  let THREE;
  try {
    THREE = await import(THREE_URL);
    const t = document.createElement('canvas');
    if (!(t.getContext('webgl2') || t.getContext('webgl'))) throw new Error('sem WebGL');
  } catch (e) {
    console.warn('Galeria 3D indisponível:', e);
    root.classList.add('g3d-off');
    setView('lista');
    return { destroy: () => off.forEach((f) => f()) };
  }
  if (!root.isConnected) return { destroy() {} };

  // ---- renderer, cena e câmera
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#FFF9EC');
  scene.fog = new THREE.Fog('#FFF9EC', 10, 46);
  const cam = new THREE.PerspectiveCamera(56, 1, 0.05, 100);
  scene.add(new THREE.HemisphereLight(0xfffdf6, 0xe9cfa6, 1.55), new THREE.AmbientLight(0xfff6e6, 0.55));
  const disposables = [];
  const keep = (x) => (disposables.push(x), x);

  const gradTex = (stops, w = 4, h = 256) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), lg = g.createLinearGradient(0, 0, 0, h);
    stops.forEach(([o, col]) => lg.addColorStop(o, col)); g.fillStyle = lg; g.fillRect(0, 0, w, h);
    const t = keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const radialTex = (stops, size = 256, r0 = 0) => {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d'), rg = g.createRadialGradient(size / 2, size / 2, r0, size / 2, size / 2, size / 2);
    stops.forEach(([o, col]) => rg.addColorStop(o, col)); g.fillStyle = rg; g.fillRect(0, 0, size, size);
    const t = keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const basic = (o) => keep(new THREE.MeshBasicMaterial(o));
  const geo = (g) => keep(g);

  // paredes, chão e teto (texto com degradês; materiais sem iluminação)
  const outer = new THREE.Mesh(geo(new THREE.CylinderGeometry(R, R, H, 160, 1, true)), basic({ map: gradTex([[0, '#F5EBD8'], [0.2, '#FBF3E3'], [0.6, '#FBF3E3'], [0.86, '#F8EDD9'], [1, '#EFDFC4']]), side: THREE.BackSide }));
  outer.position.y = H / 2; scene.add(outer);
  const inner = new THREE.Mesh(geo(new THREE.CylinderGeometry(RIN, RIN, H, 120, 1, true)), basic({ map: gradTex([[0, '#F7EEDD'], [0.3, '#FFFAF0'], [0.8, '#FDF5E6'], [1, '#F1E1C6']]), side: THREE.FrontSide }));
  inner.position.y = H / 2; scene.add(inner);
  const floorTex = radialTex([[0, '#EDD6B0'], [0.55, '#F3E1C3'], [1, '#EFDAB8']], 1024, 512 * (RIN / R));
  const floor = new THREE.Mesh(geo(new THREE.CircleGeometry(R, 160)), basic({ map: floorTex }));
  floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const ceil = new THREE.Mesh(geo(new THREE.CircleGeometry(R, 160)), basic({ color: '#FAF1E0', side: THREE.BackSide }));
  ceil.rotation.x = -Math.PI / 2; ceil.position.y = H; scene.add(ceil);

  const haloTex = radialTex([[0, 'rgba(255,255,255,.95)'], [0.35, 'rgba(255,255,255,.95)'], [1, 'rgba(255,255,255,0)']]);
  const shadowTex = radialTex([[0, 'rgba(120,90,50,.28)'], [0.25, 'rgba(120,90,50,.28)'], [1, 'rgba(120,90,50,0)']]);
  const haloMat = basic({ map: haloTex, transparent: true, depthWrite: false });
  const shadowMat = basic({ map: shadowTex, transparent: true, depthWrite: false });
  const frameMat = basic({ color: '#D3AA72' });

  // fotos: uma textura por foto, compartilhada entre as cópias nas paredes
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const loadTex = (p) => new Promise((res) => {
    const img = new Image(); img.crossOrigin = 'anonymous'; img.referrerPolicy = 'no-referrer'; img.decoding = 'async';
    const t = keep(new THREE.Texture(img)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso;
    img.onload = () => { t.needsUpdate = true; res(t); }; img.onerror = () => res(t);
    img.src = wm(p.src, 960);
  });
  const dims = (p) => { const a = p.w / p.h; let pw = 1.83 * a, ph = 1.83; if (pw > 2.3) { pw = 2.3; ph = 2.3 / a; } return [pw, ph]; };
  const LW = 1.5, LH = LW * 260 / 1024;
  const labelTex = (p, i) => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 260;
    const g = c.getContext('2d'); g.fillStyle = '#3A3550';
    const fit = (txt, font, size, x, y, alpha = 1) => { let s = size; do { g.font = font.replace('$', s); s -= 2; } while (g.measureText(txt).width > 980 && s > 18); g.globalAlpha = alpha; g.fillText(txt, x, y); g.globalAlpha = 1; };
    fit(p.place, '500 $px Newsreader, Georgia, serif', 58, 30, 82);
    fit(p.title, 'italic 400 $px Newsreader, Georgia, serif', 54, 30, 150);
    fit(`${p.focus.toUpperCase()} · TREINO ${i + 1}${opts.doneSet?.has(p.id) ? ' · FEITO' : ''}`, '400 $px "DM Mono", ui-monospace, monospace', 30, 30, 215, 0.7);
    const t = keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; return t;
  };

  const ready = Promise.all([document.fonts?.ready, ...items.map(loadTex)]);
  const texs = await Promise.race([ready, new Promise((r) => setTimeout(() => r(null), 4000))]).then((v) => v ? v.slice(1) : null);
  const photoTex = texs || items.map(() => null);
  const labels = items.map(labelTex);
  const n = items.length;
  const planes = [];
  const addPrint = (idx, ang, isOuter) => {
    const p = items[idx], [pw, ph] = dims(p), grp = new THREE.Group();
    const rr = isOuter ? R - 0.02 : RIN + 0.02;
    grp.position.set(rr * Math.cos(ang), 0, rr * Math.sin(ang));
    grp.lookAt(isOuter ? new THREE.Vector3(0, 0, 0) : grp.position.clone().multiplyScalar(2));
    const plane = (w, h, mat, x, y, z) => { const m = new THREE.Mesh(geo(new THREE.PlaneGeometry(w, h)), mat); m.position.set(x, y, z); grp.add(m); return m; };
    plane(2.1 * pw, 1.75 * ph, haloMat, 0, PY + 0.05, 0.005);
    plane(1.25 * pw, 1.18 * ph, shadowMat, 0.05, PY - 0.06, 0.01);
    const fr = new THREE.Mesh(geo(new THREE.BoxGeometry(pw + 0.07, ph + 0.07, 0.06)), frameMat); fr.position.set(0, PY, 0.045); grp.add(fr);
    const ph1 = plane(pw, ph, photoTex[idx] ? basic({ map: photoTex[idx] }) : basic({ color: '#E8D9BF' }), 0, PY, 0.077);
    ph1.userData = { idx, ang, isOuter, pw, ph };
    planes.push(ph1);
    plane(LW, LH, basic({ map: labels[idx], transparent: true, depthWrite: false }), -pw / 2 + LW / 2, PY - ph / 2 - 0.42, 0.02);
    scene.add(grp);
  };
  for (let s = 0; s < NOUT; s++) addPrint(s % n, s * STEP, true);
  for (let k = 0; k < NIN; k++) addPrint((k + 4) % n, (k + 0.5) * (2 * Math.PI) / NIN, false);
  if (!texs) ready.then((v) => v.slice(1).forEach((t, i) => planes.filter((pl) => pl.userData.idx === i).forEach((pl) => { pl.material.map = t; pl.material.color.set('#ffffff'); pl.material.needsUpdate = true; })));

  // ---- poses da câmera
  const D = () => (small.matches && innerHeight > innerWidth ? 0.14 + 0.9 * STEP : 0.14);
  const portrait = () => small.matches && innerHeight > innerWidth;
  const walkPose = (th) => portrait() ? { th, r: 15.4, yaw: -0.42, y: 1.9, pitch: -0.1 } : { th, r: 15.6, yaw: -0.3, y: 1.92, pitch: -0.12 };
  const focusPose = (ang, isOuter) => {
    const d = portrait() ? 5.2 : 4.26, dy = portrait() ? 1.05 : 0.52;
    return { th: ang, r: isOuter ? R - d : RIN + d, yaw: isOuter ? Math.PI / 2 : -Math.PI / 2, y: PY - dy, pitch: 0 };
  };
  const applyPose = (p) => {
    const tx = Math.sin(p.th), tz = -Math.cos(p.th), nx = Math.cos(p.th), nz = Math.sin(p.th);
    cam.position.set(p.r * Math.cos(p.th), p.y, p.r * Math.sin(p.th));
    const dx = Math.cos(p.yaw) * tx + Math.sin(p.yaw) * nx, dz = Math.cos(p.yaw) * tz + Math.sin(p.yaw) * nz;
    cam.lookAt(cam.position.x + dx, p.y + p.pitch, cam.position.z + dz);
  };

  const ss = (() => { try { return JSON.parse(sessionStorage.getItem('g3d') || '{}'); } catch { return {}; } })();
  let target = typeof ss.th === 'number' ? ss.th : D();
  let th = target;
  let mode = 'walk', glide = null, focused = null;
  let cur = walkPose(th);
  const quart = (t) => 1 - (1 - t) ** 4, quad = (t) => 1 - (1 - t) ** 2, cubic = (t) => 1 - (1 - t) ** 3, expo = (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));
  const startGlide = (to, dur, then, ease) => { glide = { from: { ...cur }, to, t0: performance.now(), dur: reduce ? 0 : dur * 1000, then, ease }; mode = 'glide'; };
  const hint = (focus) => {
    $('#gh1 .zl').textContent = focus ? 'Clique na foto para abrir o treino' : 'Role ou arraste para caminhar';
    $('#gh2 .zl').textContent = focus ? 'Esc ou clique fora para voltar' : 'Clique numa foto para olhar de perto';
  };
  const focusOn = (pl) => {
    const { ang, isOuter } = pl.userData;
    const a = ang + 2 * Math.PI * Math.round((cur.th - ang) / (2 * Math.PI));
    focused = pl; hint(true);
    startGlide(focusPose(a, isOuter), GLIDE, () => { mode = 'focus'; showPillSmall(); });
  };
  const stepBack = () => {
    if (mode === 'walk') return;
    focused = null; hidePill(); hint(false);
    target = th = cur.th + D();
    startGlide(walkPose(th), GLIDE, () => { mode = 'walk'; });
  };

  // ---- entrada
  const intro = () => {
    cur = { ...walkPose(th + 0.16), r: walkPose(th).r - 0.35 };
    if (opts.focusId) {
      const idx = items.findIndex((x) => x.id === opts.focusId);
      const cands = planes.filter((pl) => pl.userData.idx === idx && pl.userData.isOuter);
      if (cands.length) {
        const near = cands.reduce((a, b) => (Math.abs(Math.atan2(Math.sin(b.userData.ang - th), Math.cos(b.userData.ang - th))) < Math.abs(Math.atan2(Math.sin(a.userData.ang - th), Math.cos(a.userData.ang - th))) ? b : a));
        th = target = near.userData.ang + D(); cur = walkPose(th);
        focusOn(near);
      }
    } else startGlide(walkPose(th), 1.4, () => { mode = 'walk'; }, expo);
    veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduce ? 0 : 900, easing: 'ease-out', fill: 'forwards' });
    if (!opts.skipText) {
      [...root.querySelectorAll('.gui .zl')].forEach((el, i) => el.animate([{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }], { duration: reduce ? 0 : 1000, delay: reduce ? 0 : 250 + i * 60, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
      [...root.querySelectorAll('.znav > *')].forEach((el, i) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: reduce ? 0 : 1000, delay: reduce ? 0 : 250 + (i + 5) * 60, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
    }
  };

  // ---- interação
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const hit = (x, y) => { const r = renderer.domElement.getBoundingClientRect(); ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, cam); return ray.intersectObjects(planes, false)[0]?.object || null; };
  const rectOf = (pl) => {
    const { pw, ph } = pl.userData, v = new THREE.Vector3(), r = renderer.domElement.getBoundingClientRect();
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      v.set((sx * pw) / 2, (sy * ph) / 2, 0).applyMatrix4(pl.matrixWorld).project(cam);
      const X = r.left + ((v.x + 1) / 2) * r.width, Y = r.top + ((1 - v.y) / 2) * r.height;
      x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y);
    }
    return { left: x0, top: y0, width: x1 - x0, height: y1 - y0 };
  };
  const open = (pl) => { save(); opts.onOpen?.(items[pl.userData.idx], rectOf(pl)); };
  const hidePill = () => { pill.classList.remove('on'); };
  const showPillSmall = () => {
    if (!small.matches || !focused) return;
    const r = rectOf(focused); pill.style.left = `${r.left + r.width / 2}px`; pill.style.top = `${r.top + r.height * 0.55}px`; pill.classList.add('on', 'tap');
  };
  on(pill, 'click', () => focused && open(focused));

  let down = null;
  on(main, 'pointerdown', (e) => { if (state.view !== 'galeria') return; down = { x: e.clientX, y: e.clientY, th0: target, drag: false, back: false }; main.setPointerCapture(e.pointerId); });
  on(main, 'pointermove', (e) => {
    if (down) {
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!down.drag && Math.hypot(dx, dy) > 6) { down.drag = true; main.classList.add('dragging'); hidePill(); if (mode !== 'walk') { down.back = true; stepBack(); } }
      if (down.drag && !down.back) target = down.th0 + (Math.abs(dx) > Math.abs(dy) ? dx : dy) * (small.matches ? 0.0042 : 0.0022);
      return;
    }
    if (e.pointerType !== 'mouse') return;
    const h = hit(e.clientX, e.clientY);
    main.classList.toggle('over', !!h);
    if (mode === 'focus' && h && h === focused) { pill.style.left = `${e.clientX}px`; pill.style.top = `${e.clientY}px`; pill.classList.add('on'); pill.classList.remove('tap'); }
    else if (!small.matches) hidePill();
  });
  const up = (e) => {
    if (!down) return; const wasDrag = down.drag; down = null; main.classList.remove('dragging');
    if (wasDrag || e.type === 'pointercancel') return;
    const h = hit(e.clientX, e.clientY);
    if (mode === 'focus') { if (h === focused) open(h); else if (h) focusOn(h); else stepBack(); }
    else if (mode === 'walk' && h) focusOn(h);
  };
  on(main, 'pointerup', up); on(main, 'pointercancel', up);
  on(main, 'wheel', (e) => {
    if (state.view !== 'galeria') return; e.preventDefault();
    if (mode === 'focus' || (mode === 'glide' && focused)) { stepBack(); return; }
    target += -e.deltaY * (e.deltaMode === 1 ? 33 : 1) * 0.0016;
  }, { passive: false });
  const stepTo = (d) => { if (mode !== 'walk') { stepBack(); return; } target = (Math.round((target - D()) / STEP) - d) * STEP + D(); };
  root.querySelectorAll('[data-step]').forEach((b) => on(b, 'click', () => stepTo(+b.dataset.step)));
  on(window, 'keydown', (e) => {
    if (e.target.closest?.('input, textarea, select')) return;
    if (e.key === 'Escape') { if (state.view === 'lista') setView('galeria'); else stepBack(); return; }
    if (state.view !== 'galeria') return;
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (d) { e.preventDefault(); stepTo(d); }
  });

  // ---- layout e laço de renderização
  const lay = () => {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h); cam.aspect = w / h; cam.fov = w >= h ? 56 : 70; cam.updateProjectionMatrix();
    const head = $('.ghead .zl'), link = $('.genter'), cap = $('.gcap');
    if (!small.matches && head && link) link.style.left = `${head.getBoundingClientRect().right - cap.getBoundingClientRect().left + 4 * Math.min(innerWidth / 1440, innerHeight / 900)}px`;
    else if (link) link.style.left = '';
  };
  on(window, 'resize', lay); lay();
  document.fonts?.ready.then(lay);
  const save = () => { try { sessionStorage.setItem('g3d', JSON.stringify({ th: mode === 'walk' ? th : cur.th + D() })); } catch {} };

  let raf = 0, last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (mode === 'glide') {
      const t = glide.dur ? Math.min(1, (now - glide.t0) / glide.dur) : 1, a = glide.from, b = glide.to;
      const e1 = glide.ease || quart, e2 = glide.ease || quad, e3 = glide.ease || cubic;
      cur = { th: a.th + (b.th - a.th) * e1(t), yaw: a.yaw + (b.yaw - a.yaw) * e2(t), r: a.r + (b.r - a.r) * e3(t), y: a.y + (b.y - a.y) * e3(t), pitch: a.pitch + (b.pitch - a.pitch) * e3(t) };
      if (t >= 1) { const f = glide.then; glide = null; mode = 'walk'; f?.(); if (mode === 'walk') { th = cur.th; } }
    } else if (mode === 'walk') {
      th = reduce ? target : th + (target - th) * (1 - Math.exp(-dt / TAU));
      cur = walkPose(th);
    }
    applyPose(cur);
    renderer.render(scene, cam);
    raf = requestAnimationFrame(frame);
  };
  intro();
  raf = requestAnimationFrame(frame);
  if (opts.startList) setView('lista');

  return {
    destroy() {
      save(); cancelAnimationFrame(raf); off.forEach((f) => f());
      document.body.classList.remove('zpaper');
      disposables.forEach((d) => d.dispose?.());
      renderer.dispose(); renderer.forceContextLoss?.(); renderer.domElement.remove();
    },
  };
}
