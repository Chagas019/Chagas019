import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

for (const w of [400, 500, 600, 700]) await document.fonts.load(`${w} 100px Outfit`);
const $ = id => document.getElementById(id);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const rm = (t, a, b) => cl((t - a) / (b - a));
const mix = (a, b, k) => a + (b - a) * k;
const eo = x => 1 - Math.pow(1 - x, 3);
const eo4 = x => 1 - Math.pow(1 - x, 4);
const eoX = x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const eis = x => -(Math.cos(Math.PI * x) - 1) / 2;
const back = (x, s = 1.4) => x >= 1 ? 1 : 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
const layerFx = (el, op, blur, tr = '') => { el.style.display = op > 0.001 ? '' : 'none'; el.style.opacity = op; el.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none'; el.style.transform = tr; };

// ---------- texto letra a letra ----------
function splitChars(el) {
  const out = [];
  const walk = (node, acc) => [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const f = document.createDocumentFragment();
      [...n.textContent].forEach(c => { const s = document.createElement('span'); s.className = 'ch' + (acc ? ' acc' : ''); s.textContent = c; f.appendChild(s); out.push(s); });
      n.replaceWith(f);
    } else if (n.classList && n.classList.contains('acc')) { const p = n; walk(p, true); p.replaceWith(...p.childNodes); }
    else walk(n, acc);
  });
  walk(el, false);
  return out;
}
// revelação suave da esquerda p/ direita (como a referência)
function reveal(chars, t, a, b, st = 0.035, dur = 0.42) {
  chars.forEach((s, i) => {
    const ki = eo(rm(t, a + i * st, a + i * st + dur));
    const ko = eio(rm(t, b, b + 0.32));
    s.style.opacity = (ki * (1 - ko)).toFixed(3);
    s.style.transform = `translateX(${((1 - ki) * -18).toFixed(1)}px)`;
    s.style.filter = (1 - ki) * 10 + ko * 14 > 0.05 ? `blur(${((1 - ki) * 10 + ko * 14).toFixed(1)}px)` : 'none';
  });
}
const C2 = splitChars($('h2')), C3a = splitChars($('h3a')), C3b = splitChars($('h3b')), C3c = splitChars($('h3c')), CA = splitChars($('agora'));
const subW = [...$('sub').children];

// ---------- tela do app (canvas) ----------
const OR = '#EC7000';
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
const F = 'Outfit, sans-serif';
const fmt = v => 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
function icon(x, k, cx, cy, s, col) {
  x.save(); x.strokeStyle = col; x.fillStyle = col; x.lineWidth = s * 0.11; x.lineCap = 'round'; x.lineJoin = 'round';
  const u = s / 2;
  if (k === 'pix') { x.translate(cx, cy); x.rotate(Math.PI / 4); rr(x, -u * .62, -u * .62, u * 1.24, u * 1.24, u * .25); x.stroke(); }
  else if (k === 'bar') { [-.6, -.3, -.05, .25, .5].forEach((d, i) => { x.lineWidth = s * (i % 2 ? .07 : .12); x.beginPath(); x.moveTo(cx + d * u, cy - u * .6); x.lineTo(cx + d * u, cy + u * .6); x.stroke(); }); }
  else if (k === 'card') { rr(x, cx - u * .75, cy - u * .5, u * 1.5, u, u * .18); x.stroke(); x.beginPath(); x.moveTo(cx - u * .75, cy - u * .12); x.lineTo(cx + u * .75, cy - u * .12); x.stroke(); }
  else if (k === 'up') { x.beginPath(); x.moveTo(cx - u * .7, cy + u * .45); x.lineTo(cx - u * .15, cy - u * .1); x.lineTo(cx + u * .15, cy + u * .2); x.lineTo(cx + u * .7, cy - u * .4); x.stroke(); x.beginPath(); x.moveTo(cx + u * .3, cy - u * .42); x.lineTo(cx + u * .7, cy - u * .4); x.lineTo(cx + u * .68, cy); x.stroke(); }
  x.restore();
}
function drawApp(x, W, H, st) {
  x.clearRect(0, 0, W, H);
  x.save(); rr(x, 0, 0, W, H, 110); x.clip();
  x.fillStyle = '#f5f4f2'; x.fillRect(0, 0, W, H);
  let g = x.createLinearGradient(0, 0, W * .6, 700); g.addColorStop(0, '#ff8f2a'); g.addColorStop(1, '#ec6f00');
  x.fillStyle = g; x.fillRect(0, 0, W, 690);
  x.textBaseline = 'middle'; x.fillStyle = '#fff';
  x.font = `600 40px ${F}`; x.fillText('9:41', 92, 78);
  x.fillStyle = '#000'; rr(x, W / 2 - 130, 40, 260, 76, 38); x.fill();
  x.fillStyle = '#fff'; for (let i = 0; i < 4; i++) x.fillRect(W - 250 + i * 18, 92 - (i + 1) * 8, 11, (i + 1) * 8);
  x.strokeStyle = '#fff'; x.lineWidth = 3; rr(x, W - 160, 64, 62, 30, 9); x.stroke(); rr(x, W - 155, 69, 44, 20, 5); x.fill();
  // topo
  x.fillStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.arc(118, 210, 52, 0, 7); x.fill();
  x.fillStyle = '#fff'; x.font = `600 40px ${F}`; x.textAlign = 'center'; x.fillText('A', 118, 212); x.textAlign = 'left';
  [W - 250, W - 160, W - 70].forEach((cx, i) => { x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 4; x.beginPath(); x.arc(cx - 10, 210, 26, 0, 7); x.stroke(); });
  x.fillStyle = '#fff'; x.font = `500 44px ${F}`; x.fillText('Olá, Ana', 66, 330);
  x.fillStyle = 'rgba(255,255,255,.82)'; x.font = `500 32px ${F}`; x.fillText('Saldo em conta', 66, 440);
  x.fillStyle = '#fff'; x.font = `700 84px ${F}`; x.fillText(fmt(st.bal), 66, 525);
  x.fillStyle = 'rgba(255,255,255,.8)'; x.font = `500 28px ${F}`; x.fillText('Ver extrato  ›', 66, 610);
  // ações
  [['pix', 'Pix'], ['bar', 'Pagar'], ['card', 'Cartões'], ['up', 'Investir']].forEach(([k, l], i) => {
    const cx = 130 + i * 213, cy = 800;
    x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.06)'; x.shadowBlur = 20; x.beginPath(); x.arc(cx, cy, 72, 0, 7); x.fill(); x.shadowBlur = 0;
    icon(x, k, cx, cy, 58, OR);
    x.fillStyle = '#3a3a40'; x.font = `500 30px ${F}`; x.textAlign = 'center'; x.fillText(l, cx, cy + 118); x.textAlign = 'left';
  });
  // blocos
  const tile = (y, h) => { x.fillStyle = '#fff'; rr(x, 46, y, W - 92, h, 40); x.fill(); };
  tile(1000, 230);
  x.fillStyle = '#8a8a92'; x.font = `500 30px ${F}`; x.fillText('Cartão de crédito', 96, 1062);
  x.fillStyle = '#2a2a30'; x.font = `700 54px ${F}`; x.fillText('R$ 812,30', 96, 1132);
  x.fillStyle = '#8a8a92'; x.font = `500 26px ${F}`; x.fillText('Fatura atual · vence dia 10', 96, 1192);
  tile(1260, 230);
  x.fillStyle = '#8a8a92'; x.font = `500 30px ${F}`; x.fillText('Meta: viagem', 96, 1322);
  x.fillStyle = '#2a2a30'; x.font = `700 54px ${F}`; x.fillText(Math.round(st.meta) + '%', 96, 1392);
  x.fillStyle = '#eeece9'; rr(x, 96, 1440, W - 192, 18, 9); x.fill();
  g = x.createLinearGradient(96, 0, W - 96, 0); g.addColorStop(0, '#ec7000'); g.addColorStop(1, '#ffa040');
  x.fillStyle = g; rr(x, 96, 1440, (W - 192) * st.meta / 100, 18, 9); x.fill();
  tile(1520, 230);
  x.fillStyle = '#8a8a92'; x.font = `500 30px ${F}`; x.fillText('Guardado no mês', 96, 1582);
  x.fillStyle = '#2a2a30'; x.font = `700 54px ${F}`; x.fillText(fmt(st.saved), 96, 1652);
  x.fillStyle = 'rgba(255,255,255,.96)'; x.fillRect(0, H - 150, W, 150);
  x.fillStyle = 'rgba(0,0,0,.85)'; rr(x, W / 2 - 140, H - 36, 280, 11, 6); x.fill();
  x.restore();
}
function appState(t) {
  return {
    bal: 2450 - 187.4 * eo(rm(t, 5.5, 6.0)) + 50 * eo(rm(t, 10.6, 11.1)) + 120 * eo(rm(t, 11.2, 11.7)) + 187.4 * eo(rm(t, 10.6, 11.1)) * 0,
    meta: mix(72, 100, eo(rm(t, 8.1, 8.9))),
    saved: 120 * eo(rm(t, 11.2, 11.7)) + 50 * eo(rm(t, 10.6, 11.1)) + 180,
  };
}

// ---------- mão (S2): tela mapeada por homografia ----------
const HJ = await (await fetch('hand.json')).json();
const HS = 1150 / HJ.W;
const hs = $('hs'), hsx = hs.getContext('2d');
function homography(w, h, q) { // q: [[x,y]x4] tl,tr,br,bl  → matrix3d
  const src = [[0, 0], [w, 0], [w, h], [0, h]], A = [], B = [];
  for (let i = 0; i < 4; i++) { const [x, y] = src[i], [u, v] = q[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); B.push(v); }
  for (let i = 0; i < 8; i++) { let p = i; for (let j = i + 1; j < 8; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j;
    [A[i], A[p]] = [A[p], A[i]]; [B[i], B[p]] = [B[p], B[i]];
    for (let j = i + 1; j < 8; j++) { const f = A[j][i] / A[i][i]; for (let k = i; k < 8; k++) A[j][k] -= f * A[i][k]; B[j] -= f * B[i]; } }
  const X = new Array(8); for (let i = 7; i >= 0; i--) { let s = B[i]; for (let k = i + 1; k < 8; k++) s -= A[i][k] * X[k]; X[i] = s / A[i][i]; }
  const [a, b, c, d, e, f, g, hh] = X;
  return `matrix3d(${a},${d},0,${g},${b},${e},0,${hh},0,0,1,0,${c},${f},0,1)`;
}
{ // expande levemente o quadrilátero (fica por baixo da moldura)
  const pts = ['tl', 'tr', 'br', 'bl'].map(k => HJ[k].map(v => v * HS));
  const cx = pts.reduce((s, p) => s + p[0], 0) / 4, cy = pts.reduce((s, p) => s + p[1], 0) / 4;
  const q = pts.map(([x, y]) => [cx + (x - cx) * 1.035, cy + (y - cy) * 1.022]);
  hs.style.transform = homography(900, 1950, q);
}

// ---------- feed de cards ----------
const SVG = {
  luz: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9.5"/>',
  wifi: '<path d="M3 9a13 13 0 0 1 18 0M6.5 12.5a8 8 0 0 1 11 0M10 16a3 3 0 0 1 4 0"/><circle cx="12" cy="19" r=".6"/>',
  save: '<path d="M12 5v14M5 12h14"/>',
};
const FEED = [
  { t: 5.45, ic: 'luz', a: 'Conta de luz paga', b: 'Débito automático', m: '- R$ 187,40' },
  { t: 7.95, ic: 'ok', a: 'Meta batida', b: 'Reserva de emergência', m: '100%' },
  { t: 10.55, ic: 'save', a: 'R$ 50,00 guardados', b: 'Cofrinho automático', m: '' },
  { t: 11.15, ic: 'save', a: 'R$ 120,00 guardados', b: 'Sobra do mês', m: '' },
];
FEED.forEach(f => {
  const d = document.createElement('div'); d.className = 'item';
  d.innerHTML = `<div class="ic"><svg viewBox="0 0 24 24">${SVG[f.ic]}</svg></div><div class="tx"><div class="a">${f.a}</div><div class="b">${f.b}</div></div>${f.m ? `<div class="m">${f.m}</div>` : ''}`;
  $('feed').appendChild(d); f.el = d;
});
function feed(t) {
  FEED.forEach((f, i) => {
    const ki = eo4(rm(t, f.t, f.t + 0.55));
    let pushed = 0; FEED.forEach((g, j) => { if (j > i) pushed += eo4(rm(t, g.t, g.t + 0.5)); });
    const y = 440 + pushed * 108;
    f.el.style.top = y + 'px';
    f.el.style.opacity = (cl(ki * 1.4) * (1 - pushed * 0.12)).toFixed(3);
    f.el.style.transform = `translateY(${(1 - ki) * -26}px) scale(${mix(0.96, 1, ki)})`;
    f.el.style.filter = ki < 1 ? `blur(${((1 - ki) * 8).toFixed(1)}px)` : 'none';
  });
}

// ---------- grão ----------
{ const g = $('grain'), x = g.getContext('2d'), d = x.createImageData(g.width, g.height); let s = 9;
  for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = s / 2147483647 * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); }

// ---------- 3D ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(1920, 1080, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture;
scene.environmentIntensity = 0.9;
const cam = new THREE.PerspectiveCamera(25, 1920 / 1080, 0.1, 200); cam.position.set(0, 0, 30);
const PX = 1 / 81.2; // unidades por pixel no plano z=0
const P = (px, py) => [(px - 960) * PX, (540 - py) * PX];
const sun = new THREE.DirectionalLight('#ffffff', 1.6); sun.position.set(-6, 12, 14); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 10, bottom: -10, near: 1, far: 50 }); sun.shadow.radius = 10; sun.shadow.bias = -0.0004;
scene.add(sun, new THREE.HemisphereLight('#ffffff', '#efe9e1', 1.0));
const rim = new THREE.DirectionalLight('#ffe2c4', 1.2); rim.position.set(10, 4, -6); scene.add(rim);
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function rrShape(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; }

// celular realista
const phone = new THREE.Group(); scene.add(phone);
const PW = 3.0, PH = 6.25;
const bodyG = new THREE.ExtrudeGeometry(rrShape(PW, PH, 0.5), { depth: 0.22, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 8, curveSegments: 48 }); bodyG.center();
const frameM = new THREE.MeshPhysicalMaterial({ color: '#3b3c42', metalness: 1, roughness: 0.32, clearcoat: 0.6 });
const body = new THREE.Mesh(bodyG, frameM); body.castShadow = true; phone.add(body);
const glassG = new THREE.ShapeGeometry(rrShape(PW + 0.06, PH + 0.06, 0.53), 48);
const glass = new THREE.Mesh(glassG, new THREE.MeshPhysicalMaterial({ color: '#050507', roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02 }));
glass.position.z = 0.182; phone.add(glass);
const scrC = cv(900, 1950), scrX = scrC.getContext('2d'); const scrT = new THREE.CanvasTexture(scrC); scrT.colorSpace = THREE.SRGBColorSpace; scrT.anisotropy = 16;
const scrG = new THREE.ShapeGeometry(rrShape(PW - 0.2, PH - 0.2, 0.42), 48);
{ const uv = scrG.attributes.uv, pos = scrG.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / (PW - 0.2) + 0.5, pos.getY(i) / (PH - 0.2) + 0.5); }
const scr = new THREE.Mesh(scrG, new THREE.MeshBasicMaterial({ map: scrT, toneMapped: false })); scr.position.z = 0.186; phone.add(scr);
// reflexo do vidro
const glare = new THREE.Mesh(scrG, new THREE.MeshPhysicalMaterial({ color: '#000', transparent: true, opacity: 0.2, roughness: 0.04, metalness: 1, depthWrite: false })); glare.position.z = 0.19; phone.add(glare);
// moeda
function coinTex() { const c = cv(512, 512), x = c.getContext('2d');
  let g = x.createRadialGradient(190, 170, 10, 256, 256, 300); g.addColorStop(0, '#ffb15a'); g.addColorStop(.55, '#f07c06'); g.addColorStop(1, '#c45400');
  x.fillStyle = g; x.fillRect(0, 0, 512, 512); x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = 9; x.beginPath(); x.arc(256, 256, 206, 0, 7); x.stroke();
  x.fillStyle = 'rgba(255,255,255,.95)'; x.font = '700 200px Outfit'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('R$', 256, 268);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const CR = 1.45, ct = coinTex();
const coinG = new THREE.CylinderGeometry(CR, CR, 0.32, 128); coinG.rotateX(Math.PI / 2);
const coin = new THREE.Mesh(coinG, [new THREE.MeshPhysicalMaterial({ color: '#e27000', metalness: .8, roughness: .3, clearcoat: 1 }),
  new THREE.MeshPhysicalMaterial({ map: ct, metalness: .35, roughness: .32, clearcoat: 1 }), new THREE.MeshPhysicalMaterial({ map: ct, metalness: .35, roughness: .32, clearcoat: 1 })]);
coin.castShadow = true; scene.add(coin);
// bloco do logo
const logoImg = $('abreL'); await logoImg.decode();
const lt = new THREE.CanvasTexture((() => { const c = cv(600, 600); c.getContext('2d').drawImage(logoImg, 0, 0, 600, 600); return c; })()); lt.colorSpace = THREE.SRGBColorSpace; lt.anisotropy = 8;
const blueM = new THREE.MeshPhysicalMaterial({ color: '#01207b', roughness: .3, clearcoat: 1, clearcoatRoughness: .06 });
const box = new THREE.Mesh(new RoundedBoxGeometry(3.4, 3.4, 1.3, 8, 0.42), [blueM, blueM, blueM, blueM, new THREE.MeshPhysicalMaterial({ map: lt, roughness: .3, clearcoat: 1, clearcoatRoughness: .06 }), blueM]);
box.castShadow = true; scene.add(box);
const shadowCatch = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.ShadowMaterial({ opacity: 0.1 })); shadowCatch.position.z = -1.2; shadowCatch.receiveShadow = true; scene.add(shadowCatch);

// ---------- timeline ----------
const L1 = $('L1'), L2 = $('L2'), L3 = $('L3'), L6 = $('L6'), L7 = $('L7'), GL = $('gl'), hbv = $('hbv');
window.renderAt = function (t) {
  const push = 1 + 0.025 * eis(rm(t, 1.5, 20));
  $('stage').style.transform = '';
  // CENA 1 — laranja + "Você corre" passando
  {
    const out = eio(rm(t, 1.55, 1.85));
    L1.style.display = t < 1.86 ? '' : 'none';
    if (t < 1.86) {
      const p = rm(t, 0, 1.85), x = 1500 - 2600 * (0.5 * p + 0.5 * eis(p));
      $('s1t').style.transform = `translateX(${x}px)`;
      const v = 2600 * (0.5 + 0.5 * Math.PI / 2 * Math.sin(Math.PI * p)) / 1.85;
      hbv.setAttribute('stdDeviation', `${(v / 230 + out * 40).toFixed(1)} ${(out * 6).toFixed(1)}`);
      $('s1t').style.filter = 'url(#hb)';
      L1.style.opacity = 1 - out; L1.style.transform = `scale(${1 + out * 0.08})`;
    }
  }
  // CENA 2 — "o mês inteiro." + mão
  {
    const ein = eo(rm(t, 1.55, 1.95)), ex = eio(rm(t, 4.35, 4.75));
    layerFx(L2, ein * (1 - ex), (1 - ein) * 14 + ex * 22, `scale(${(1 + 0.03 * rm(t, 1.6, 4.7)) * (1 + ex * 0.06)})`);
    if (t > 1.5 && t < 4.8) {
      reveal(C2, t, 1.75, 99, 0.045, 0.5);
      const up = eo4(rm(t, 1.7, 2.75));
      $('hand').style.transform = `translateY(${(1 - up) * 1150 + 6 * Math.sin(t * 1.7)}px) rotate(${(1 - up) * 6 + 0.8 * Math.sin(t * 1.2)}deg)`;
      drawApp(hsx, 900, 1950, appState(t));
      [['tf1', 2.3, 1], ['tf2', 2.5, -1]].forEach(([id, a, d]) => { const k = back(rm(t, a, a + 0.6)); const e = $(id); e.style.opacity = cl(k); e.style.transform = `translateY(${10 * Math.sin(t * 1.6 + d)}px) scale(${Math.max(0, k)}) rotate(${d * 6}deg)`; });
    }
  }
  // CENAS 3–5 — celular 3D + manchete + feed
  const in3 = eo(rm(t, 4.5, 4.95)), out3 = eio(rm(t, 12.55, 12.95));
  layerFx(L3, in3 * (1 - out3), (1 - in3) * 12 + out3 * 18);
  if (t > 4.4 && t < 13.0) {
    reveal(C3a, t, 4.75, 7.3); reveal(C3b, t, 7.6, 10.05); reveal(C3c, t, 10.25, 99);
    feed(t);
  }
  // CENA 6 — "Agora"
  {
    const ein = rm(t, 12.95, 13.2), ex = eio(rm(t, 16.35, 16.7));
    layerFx(L6, (t > 12.95 ? 1 : 0) * (1 - ex), ex * 18, `scale(${1 + 0.03 * rm(t, 13, 16.7)})`);
    if (t > 12.9 && t < 16.8) {
      reveal(CA, t, 13.1, 99, 0.12, 0.5);
      subW.forEach((w, i) => { const a = 13.9 + i * 0.2 + (i === 6 ? 0.35 : 0); const k = eo(rm(t, a, a + 0.35)); w.style.opacity = k; w.style.display = 'inline-block'; w.style.transform = `translateY(${(1 - k) * 10}px)`; w.style.filter = k < 1 ? `blur(${(1 - k) * 6}px)` : 'none'; });
    }
  }
  // CENA 7 — "Abre o [logo]"
  {
    const k = eo(rm(t, 16.6, 17.2));
    layerFx(L7, t > 16.55 ? cl(k * 1.3) : 0, (1 - k) * 16, `scale(${mix(0.97, 1, k) * (1 + 0.02 * rm(t, 17, 20))})`);
  }
  // 3D
  const show3 = (t > 4.4 && t < 13.0) || t > 13.0;
  GL.style.display = show3 ? '' : 'none';
  if (show3) {
    const ph = t < 13.0;
    phone.visible = ph;
    if (ph) {
      const [x, y] = P(470, 560);
      const enter = eo4(rm(t, 4.45, 5.3));
      phone.position.set(x - (1 - enter) * 3, y + 0.12 * Math.sin(t * 1.1) - (1 - enter) * 1.5, 0);
      phone.rotation.set(-0.06 + 0.03 * Math.sin(t * 0.7), 0.42 + 0.06 * Math.sin(t * 0.45) + (1 - enter) * 0.6, 0.05 + 0.015 * Math.sin(t * 0.6));
      phone.scale.setScalar(1.28);
      drawApp(scrX, 900, 1950, appState(t)); scrT.needsUpdate = true;
      GL.style.opacity = in3 * (1 - out3); GL.style.filter = (1 - in3) * 12 + out3 * 18 > 0.05 ? `blur(${((1 - in3) * 12 + out3 * 18).toFixed(1)}px)` : 'none';
    } else { GL.style.opacity = 1; GL.style.filter = 'none'; }
    // moeda no canto inferior esquerdo
    coin.visible = t > 13.0;
    if (coin.visible) {
      const kr = eo(rm(t, 13.15, 14.3));
      const [x0, y0] = P(-260, 990), [x1, y1] = P(150, 990);
      const x = mix(x0, x1, kr);
      const settle = Math.exp(-5 * Math.max(0, t - 14.3)) * Math.sin(Math.max(0, t - 14.3) * 12);
      coin.position.set(x, y1 + 0.06 * Math.sin(t * 1.3) * rm(t, 14.3, 15), 1);
      coin.rotation.set(0.12, 0.55 + 0.1 * settle, -(x - x0) / CR + 0.12 * settle);
    }
    box.visible = t > 18.3;
    if (box.visible) {
      const k = rm(t, 18.35, 19.15), kb = back(k, 1.3);
      const [bx, by] = P(1000, 1010);
      box.position.set(bx, mix(by - 5, by, kb), 0.5);
      box.rotation.set(mix(0.5, 0.18, eo(k)), mix(-0.6, -0.32, eo(k)) + 0.03 * Math.sin(t), mix(0.15, 0.03, eo(k)));
    }
    renderer.render(scene, cam);
  }
  $('grain').style.transform = `translate(${-Math.floor((t * 977) % 170)}px, ${-Math.floor((t * 613) % 170)}px)`;
  $('stage').style.transform = '';
  L2.style.transformOrigin = L3.style.transformOrigin = '50% 50%';
  void push;
};
window.renderAt(0);
window.READY = true;
