import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/* ================= CONFIGURAÇÃO ================= */
const PRICE = 42.00;
const MAX_SEATS = 8;
const ROWS = 'ABCDEFGHI'.split('');   // A = mais perto da tela
const COLS = 12;
const AISLE_AFTER = [2, 9];           // corredores (índice da coluna onde começa o bloco)
const SESSIONS = ['14:20', '17:10', '20:00', '22:40'];
const OCCUPANCY = 0.3;

/* ================= RENDERER ================= */
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07070b);
scene.fog = new THREE.FogExp2(0x07070b, 0.018);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.12;

const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 200);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.enablePan = false;
controls.minDistance = 8; controls.maxDistance = 30;
controls.minPolarAngle = 0.05; controls.maxPolarAngle = 1.2;

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.55, 0.6, 0.82);
composer.addPass(bloom);
composer.addPass(new OutputPass());

/* ================= GEOMETRIA DA SALA ================= */
const SEAT_W = 1.05, ROW_D = 1.75, STEP_H = 0.55, AISLE_W = 1.1;
const colX = c => {
  let x = c * SEAT_W; AISLE_AFTER.forEach(a => { if (c >= a) x += AISLE_W; });
  const total = (COLS - 1) * SEAT_W + AISLE_AFTER.length * AISLE_W;
  return x - total / 2;
};
const rowZ = r => 5 + r * ROW_D;
const rowY = r => r * STEP_H;
const ROOM_W = 19, SCREEN_Z = -5, SCREEN_W = 16, SCREEN_H = SCREEN_W / 2.39, SCREEN_Y = 5.2;
const BACK_Z = rowZ(ROWS.length - 1) + 2.4, ROOM_H = 11;
const roomLen = BACK_Z - SCREEN_Z;

/* texturas procedurais */
function noiseTex(base, spread, size = 256, repeat = 8) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'); const img = x.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - .5) * spread;
    img.data[i] = base[0] + n; img.data[i + 1] = base[1] + n; img.data[i + 2] = base[2] + n; img.data[i + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const carpet = noiseTex([22, 20, 26], 18, 256, 14);
const fabric = noiseTex([30, 26, 32], 10, 128, 6);
const leatherBump = noiseTex([128, 128, 128], 60, 256, 3); leatherBump.colorSpace = THREE.NoColorSpace;

/* luz-ambiente bem baixa: sala escura de cinema */
scene.add(new THREE.HemisphereLight(0x6a78b0, 0x1a1014, 0.5));

const fill = new THREE.DirectionalLight(0xffd2a8, .55); fill.position.set(-4, 14, rowZ(8)); fill.target.position.set(0, 0, rowZ(3));
scene.add(fill, fill.target);

/* chão + degraus (stadium) */
const floorMat = new THREE.MeshStandardMaterial({ map: carpet, roughness: 1 });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, roomLen + 2), floorMat);
floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, SCREEN_Z + roomLen / 2); floor.receiveShadow = true; scene.add(floor);
const stepMat = new THREE.MeshStandardMaterial({ map: carpet, roughness: 1 });
const nosingMat = new THREE.MeshStandardMaterial({ color: 0x2a2a30, metalness: .6, roughness: .4 });
const stepLED = new THREE.MeshBasicMaterial({ color: 0x6f8dff });
ROWS.forEach((_, r) => {
  if (r === 0) return;
  const h = rowY(r), z0 = rowZ(r) - ROW_D / 2;
  const step = new THREE.Mesh(new THREE.BoxGeometry(ROOM_W - .2, h, BACK_Z - z0), stepMat);
  step.position.set(0, h / 2, z0 + (BACK_Z - z0) / 2); step.receiveShadow = true; scene.add(step);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(ROOM_W - .2, .04, .08), nosingMat);
  nose.position.set(0, h, z0); scene.add(nose);
  AISLE_AFTER.forEach(a => {
    const x = (colX(a - 1) + colX(a)) / 2;
    const s = new THREE.Mesh(new THREE.BoxGeometry(.7, .025, .03), stepLED);
    s.position.set(x, h - .06, z0 + .02); scene.add(s);
  });
});

/* paredes com painéis estofados e arandelas */
const wallMat = new THREE.MeshStandardMaterial({ map: fabric, color: 0x3a3236, roughness: .95 });
const panelMat = new THREE.MeshStandardMaterial({ map: fabric, color: 0x4a3c40, roughness: .9 });
const coneTex = (() => {
  const c = document.createElement('canvas'); c.width = 4; c.height = 128; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(255,200,140,0.55)'); g.addColorStop(1, 'rgba(255,200,140,0)');
  x.fillStyle = g; x.fillRect(0, 0, 4, 128); return new THREE.CanvasTexture(c);
})();
const beamMat = new THREE.MeshBasicMaterial({ map: coneTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
const sconceMat = new THREE.MeshBasicMaterial({ color: 0xffe2b8, toneMapped: false });
const SCONCES = 6; const beams = [];
for (const side of [-1, 1]) {
  const wx = side * ROOM_W / 2;
  const wall = new THREE.Mesh(new THREE.BoxGeometry(.3, ROOM_H, roomLen + 2), wallMat);
  wall.position.set(wx + side * .15, ROOM_H / 2, SCREEN_Z + roomLen / 2); wall.receiveShadow = true; scene.add(wall);
  for (let i = 0; i < SCONCES; i++) {
    const z = SCREEN_Z + 4 + i * (roomLen - 5) / (SCONCES - 1);
    const panel = new THREE.Mesh(new RoundedBoxGeometry(.18, 6.5, (roomLen - 5) / (SCONCES - 1) - .25, 3, .08), panelMat);
    panel.position.set(wx - side * .09, 4.6, z); panel.receiveShadow = true; scene.add(panel);
    const lampY = 8.4;
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(.12, .2, .25, 20), sconceMat);
    lamp.position.set(wx - side * .3, lampY, z); scene.add(lamp);
    // feixe de luz visível na parede (efeito do vídeo)
    const beam = new THREE.Mesh(new THREE.ConeGeometry(1.1, 4.5, 24, 1, true), beamMat); beams.push(beam);
    beam.position.set(wx - side * .45, lampY - 2.25, z); scene.add(beam);
    const spot = new THREE.SpotLight(0xffc489, 26, 11, .5, .7, 1.4);
    spot.position.set(wx - side * .5, lampY, z); spot.target.position.set(wx - side * .6, 0, z);
    scene.add(spot, spot.target);
  }
  // LED azul no rodapé ao longo da sala
  const led = new THREE.Mesh(new THREE.BoxGeometry(.04, .05, roomLen), new THREE.MeshBasicMaterial({ color: 0x3d6bff, toneMapped: false }));
  led.position.set(wx - side * .05, .9, SCREEN_Z + roomLen / 2); scene.add(led);
}
const back = new THREE.Mesh(new THREE.BoxGeometry(ROOM_W, ROOM_H, .3), wallMat);
back.position.set(0, ROOM_H / 2, BACK_Z + .15); scene.add(back);
const ceil = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, roomLen + 2), new THREE.MeshStandardMaterial({ color: 0x0a0a0e, roughness: 1 }));
ceil.visible = false; ceil.rotation.x = Math.PI / 2; ceil.position.set(0, ROOM_H, SCREEN_Z + roomLen / 2); scene.add(ceil);
// cortina preta atrás da tela
const front = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, ROOM_H), new THREE.MeshStandardMaterial({ color: 0x050507, roughness: 1 }));
front.position.set(0, ROOM_H / 2, SCREEN_Z - .05); scene.add(front);

/* tela com filme animado */
const scr = document.createElement('canvas'); scr.width = 768; scr.height = 322;
const sx = scr.getContext('2d');
const scrTex = new THREE.CanvasTexture(scr); scrTex.colorSpace = THREE.SRGBColorSpace;
const stars = Array.from({ length: 160 }, () => [Math.random() * 768, Math.random() * 322, Math.random() * 1.6 + .3]);
function drawScreen(t) {
  const g = sx.createRadialGradient(384, 200, 20, 384, 160, 520);
  g.addColorStop(0, '#1d2b55'); g.addColorStop(.6, '#0a0f24'); g.addColorStop(1, '#03040a');
  sx.fillStyle = g; sx.fillRect(0, 0, 768, 322);
  stars.forEach(([x, y, r]) => { sx.fillStyle = `rgba(255,255,255,${.4 + .6 * Math.abs(Math.sin(t + x))})`; sx.fillRect((x + t * 6 * r) % 768, y, r, r); });
  const px = 384 + Math.sin(t * .15) * 120, py = 175;
  const pg = sx.createRadialGradient(px - 30, py - 30, 10, px, py, 90);
  pg.addColorStop(0, '#ffe8c2'); pg.addColorStop(.7, '#c57a3c'); pg.addColorStop(1, '#3a1c0c');
  sx.beginPath(); sx.arc(px, py, 85, 0, Math.PI * 2); sx.fillStyle = pg; sx.fill();
  sx.strokeStyle = 'rgba(255,230,200,.55)'; sx.lineWidth = 4;
  sx.beginPath(); sx.ellipse(px, py, 170, 26, -.18, Math.PI * 1.05, Math.PI * 1.95 + Math.PI); sx.stroke();
  scrTex.needsUpdate = true;
}
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN_W, SCREEN_H), new THREE.MeshBasicMaterial({ map: scrTex, toneMapped: false, color: 0xc8c8c8 }));
screen.position.set(0, SCREEN_Y, SCREEN_Z); scene.add(screen);
const fromScreen = new THREE.SpotLight(0x9fb4ff, 140, 40, .75, 1, 1.4);
fromScreen.position.set(0, SCREEN_Y, SCREEN_Z + .3); fromScreen.target.position.set(0, 0, rowZ(5));
scene.add(fromScreen, fromScreen.target);

/* ================= POLTRONAS RECLINÁVEIS ================= */
const COLORS = {
  free: new THREE.Color(0x6e1a26), hover: new THREE.Color(0xa52a3c),
  busy: new THREE.Color(0x26272e), sel: new THREE.Color(0xffb400),
};
const G = {
  base: new RoundedBoxGeometry(.86, .42, .82, 3, .06),
  seat: new RoundedBoxGeometry(.74, .2, .72, 4, .09),
  back: new RoundedBoxGeometry(.78, 1.0, .26, 4, .11),
  head: new RoundedBoxGeometry(.66, .3, .22, 4, .1),
  foot: new RoundedBoxGeometry(.72, .32, .14, 3, .06),
  arm: new RoundedBoxGeometry(.14, .34, .88, 3, .06),
  cup: new THREE.CylinderGeometry(.06, .06, .04, 16),
};
const armMat = new THREE.MeshStandardMaterial({ color: 0x15151a, roughness: .45, metalness: .35 });
const cupMat = new THREE.MeshBasicMaterial({ color: 0x020202 });
const seats = [], pickables = [];
const rand = s => { const x = Math.sin(s) * 10000; return x - Math.floor(x); };

function newLeather() {
  return new THREE.MeshPhysicalMaterial({
    color: COLORS.free.clone(), roughness: .48, bumpMap: leatherBump, bumpScale: .6,
    clearcoat: .35, clearcoatRoughness: .5, sheen: .4, sheenColor: new THREE.Color(0x553333),
    emissive: 0x000000,
  });
}

function buildSeats(sess) {
  seats.forEach(s => scene.remove(s.group)); seats.length = 0; pickables.length = 0;
  ROWS.forEach((letter, r) => {
    for (let c = 0; c < COLS; c++) {
      const mat = newLeather();
      const g = new THREE.Group();
      const add = (geo, m, x, y, z, rx = 0, pick = true) => {
        const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.x = rx;
        o.castShadow = o.receiveShadow = true; g.add(o); if (pick) pickables.push(o); return o;
      };
      // local: +z = para frente (em direção à tela)
      add(G.base, mat, 0, .21, 0);
      add(G.seat, mat, 0, .5, .03);
      add(G.back, mat, 0, .98, -.36, -.2);
      add(G.head, mat, 0, 1.55, -.5, -.2);
      add(G.foot, mat, 0, .22, .46);
      for (const side of [-1, 1]) {
        add(G.arm, armMat, side * .46, .6, 0, 0, false);
        add(G.cup, cupMat, side * .46, .78, .28, 0, false);
      }
      g.position.set(colX(c), rowY(r), rowZ(r));
      g.rotation.y = Math.PI; // de frente para a tela (-z)
      const seat = { id: `${letter}${c + 1}`, r, c, group: g, mat, state: rand(r * 31 + c * 7 + sess * 101) < OCCUPANCY ? 'busy' : 'free' };
      g.traverse(o => o.userData.seat = seat);
      seats.push(seat); scene.add(g); paint(seat);
    }
  });
}
function paint(seat, hover = false) {
  const st = seat.state;
  seat.mat.color.copy(st === 'sel' ? COLORS.sel : st === 'busy' ? COLORS.busy : hover ? COLORS.hover : COLORS.free);
  seat.mat.emissive.set(st === 'sel' ? 0xff9a00 : hover ? 0x2a0508 : 0x000000);
  seat.mat.emissiveIntensity = st === 'sel' ? .55 : 1;
  seat.mat.roughness = st === 'busy' ? .8 : .48;
}

/* ================= INTERAÇÃO ================= */
const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2();
const tip = document.getElementById('tip');
let hovered = null, mode = 'overview';
const selected = () => seats.filter(s => s.state === 'sel');

function pick(e) {
  const rect = canvas.getBoundingClientRect();
  pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObjects(pickables, false)[0];
  return hit ? hit.object.userData.seat : null;
}
canvas.addEventListener('pointermove', e => {
  if (mode !== 'overview' || e.pointerType === 'touch') return;
  const s = pick(e);
  if (hovered && hovered !== s) paint(hovered);
  hovered = s;
  if (s) {
    if (s.state === 'free') paint(s, true);
    Object.assign(tip.style, { display: 'block', left: e.clientX + 12 + 'px', top: e.clientY - 30 + 'px' });
    tip.textContent = s.state === 'busy' ? `${s.id} · ocupado` : s.id;
    canvas.style.cursor = s.state === 'busy' ? 'not-allowed' : 'pointer';
  } else { tip.style.display = 'none'; canvas.style.cursor = 'grab'; }
});
let downAt = null;
canvas.addEventListener('pointerdown', e => downAt = [e.clientX, e.clientY]);
canvas.addEventListener('pointerup', e => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6 || mode !== 'overview') return;
  const s = pick(e);
  if (!s || s.state === 'busy') return;
  if (s.state === 'sel') { s.state = 'free'; paint(s); updateUI(); return; }
  if (selected().length >= MAX_SEATS) { alert(`Máximo de ${MAX_SEATS} ingressos por compra.`); return; }
  s.state = 'sel'; paint(s); pops.push({ s, t: 0 }); updateUI();
  setTimeout(() => flyToSeat(s), 450);   // igual ao vídeo: escolheu, mergulha até a poltrona
});
const pops = [];

/* ================= CÂMERA ================= */
const OVER_POS = new THREE.Vector3(0, 23, rowZ(ROWS.length - 1) + 5);
const OVER_TGT = new THREE.Vector3(0, 0, rowZ(3.6));
let tween = null;
// movimento em curva (sobe e mergulha), como no vídeo
function animateCam(toPos, toTgt, dur, done, arc = 0) {
  const from = camera.position.clone();
  const mid = from.clone().lerp(toPos, .5); mid.y += arc;
  tween = { curve: new THREE.QuadraticBezierCurve3(from, mid, toPos), fromTgt: controls.target.clone(), toTgt, t: 0, dur, done };
}
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function eyeOf(s) { return new THREE.Vector3(colX(s.c), rowY(s.r) + 1.32, rowZ(s.r) + .05); }
function flyToSeat(s) {
  mode = 'pov'; controls.enabled = false; tip.style.display = 'none';
  document.body.classList.add('pov');
  document.getElementById('povTag').textContent = `Poltrona ${s.id} · sua visão da tela`;
  document.getElementById('povBtn').textContent = '↩ Voltar à sala';
  document.getElementById('povBtn').disabled = false;
  animateCam(eyeOf(s), new THREE.Vector3(0, SCREEN_Y - .3, SCREEN_Z), 2.4, null, 2);
}
function backToOverview() {
  mode = 'overview'; document.body.classList.remove('pov');
  document.getElementById('povBtn').textContent = '👁 Ver a tela daqui';
  animateCam(OVER_POS.clone(), OVER_TGT.clone(), 1.8, () => { controls.enabled = true; }, 3);
  updateUI();
}

/* ================= UI ================= */
const fmt = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
function updateUI() {
  const sel = selected().sort((a, b) => a.r - b.r || a.c - b.c);
  document.getElementById('chips').innerHTML = sel.length
    ? sel.map(s => `<span class="chip">${s.id}</span>`).join('')
    : '<span class="empty">Toque numa poltrona para escolher</span>';
  document.getElementById('total').textContent = fmt(sel.length * PRICE);
  document.getElementById('buyBtn').disabled = !sel.length;
  document.getElementById('povBtn').disabled = mode === 'overview' && !sel.length;
}
document.getElementById('povBtn').onclick = () => {
  if (mode === 'pov') backToOverview();
  else { const sel = selected(); if (sel.length) flyToSeat(sel[sel.length - 1]); }
};
document.getElementById('buyBtn').onclick = () => {
  const sel = selected();
  document.getElementById('modalTxt').innerHTML =
    `${document.getElementById('movieTitle').textContent}<br>Sessão ${SESSIONS[curSession]} · ${document.getElementById('movieInfo').textContent}<br><br>` +
    `<b style="color:var(--gold)">${sel.map(s => s.id).join(', ')}</b><br>${sel.length} ingresso(s) · ${fmt(sel.length * PRICE)}`;
  document.getElementById('modal').classList.add('open');
};
document.getElementById('modalClose').onclick = () => document.getElementById('modal').classList.remove('open');

let curSession = 2;
const sessEl = document.getElementById('sessions');
const renderSessions = () => sessEl.innerHTML = SESSIONS.map((h, i) => `<button class="${i === curSession ? 'on' : ''}" data-i="${i}">${h}</button>`).join('');
sessEl.onclick = e => {
  const i = e.target.dataset?.i; if (i === undefined) return;
  curSession = +i; renderSessions(); buildSeats(curSession); updateUI();
};

/* ================= LOOP ================= */
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); composer.setSize(w, h);
  camera.aspect = w / h; camera.fov = w < h ? 70 : 48; camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

const clock = new THREE.Clock();
function loop() {
  const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
  drawScreen(t);
  fromScreen.intensity = 130 + Math.sin(t * 1.7) * 15 + Math.sin(t * 5.3) * 6;
  if (tween) {
    tween.t += dt / tween.dur; const k = ease(Math.min(tween.t, 1));
    camera.position.copy(tween.curve.getPoint(k));
    controls.target.lerpVectors(tween.fromTgt, tween.toTgt, k);
    camera.lookAt(controls.target);
    if (tween.t >= 1) { const d = tween.done; tween = null; d && d(); }
  } else if (mode === 'overview') controls.update();
  else { // leve "respiração" da câmera sentada
    camera.position.y += Math.sin(t * 1.2) * .0006;
  }
  for (let i = pops.length - 1; i >= 0; i--) {
    const p = pops[i]; p.t += dt * 2.5; const k = Math.min(p.t, 1);
    p.s.group.position.y = rowY(p.s.r) + Math.sin(k * Math.PI) * .45;
    if (k >= 1) { p.s.group.position.y = rowY(p.s.r); pops.splice(i, 1); }
  }
  beams.forEach(b => b.visible = mode === 'pov' || !!tween);
  composer.render();
  requestAnimationFrame(loop);
}

renderSessions(); buildSeats(curSession); resize();
camera.position.copy(OVER_POS); controls.target.copy(OVER_TGT); controls.update();
updateUI(); loop();
// posição de tela de uma poltrona livre (usado nos testes automáticos)
window.__freeSeatScreenPos = () => { const s = seats.filter(x => x.state === 'free')[40]; const v = s.group.position.clone(); v.y += .6; v.project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
