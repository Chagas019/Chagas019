import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/* ================= CONFIGURAÇÃO (definida no index.html) ================= */
const CFG = window.KINO_CONFIG;
const ROWS = 'ABCDEFGHIJ'.split('');   // A = mais perto da tela
const COLS = 14;

/* ================= RENDERER ================= */
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05060a);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.1;

const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 200);
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.55, 0.8));
composer.addPass(new OutputPass());

/* ================= MEDIDAS DA SALA ================= */
const SEAT_W = 0.98, ROW_D = 1.7, STEP_H = 0.62;
const STAIR_W = 1.3;                                  // escadas nas laterais
const BLOCK_W = COLS * SEAT_W;
const ROOM_W = BLOCK_W + 2 * STAIR_W + 1.2;
const colX = c => (c - (COLS - 1) / 2) * SEAT_W;
const SCREEN_Z = -6.5;
const rowZ = r => 1.2 + r * ROW_D;
const rowY = r => r * STEP_H;
const BACK_Z = rowZ(ROWS.length - 1) + 1.5;
const ROOM_H = rowY(ROWS.length - 1) + 6;
const SCREEN_W = ROOM_W - 3.2, SCREEN_H = SCREEN_W / 2.39, SCREEN_Y = SCREEN_H / 2 + 1.4;
const roomLen = BACK_Z - SCREEN_Z, midZ = (BACK_Z + SCREEN_Z) / 2;

/* ================= TEXTURAS PROCEDURAIS ================= */
function canvasTex(w, h, draw, repeat = [1, 1], color = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat);
  if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const noise = (x, w, h, base, spread) => {
  const img = x.createImageData(w, h);
  for (let i = 0; i < img.data.length; i += 4) { const n = (Math.random() - .5) * spread; img.data[i] = base[0] + n; img.data[i + 1] = base[1] + n; img.data[i + 2] = base[2] + n; img.data[i + 3] = 255; }
  x.putImageData(img, 0, 0);
};
const carpetTex = canvasTex(256, 256, (x, w, h) => noise(x, w, h, [26, 24, 30], 16), [10, 10]);
// cortina/tecido vertical das paredes (dobras)
const drapeTex = canvasTex(256, 16, (x, w, h) => {
  for (let i = 0; i < w; i++) { const v = 34 + 16 * Math.sin(i / w * Math.PI * 8) ** 2; x.fillStyle = `rgb(${v},${v - 2},${v + 4})`; x.fillRect(i, 0, 1, h); }
}, [3, 1]);
const drapeBump = canvasTex(256, 16, (x, w, h) => {
  for (let i = 0; i < w; i++) { const v = 128 + 120 * Math.sin(i / w * Math.PI * 8); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(i, 0, 1, h); }
}, [3, 1], false);
const leatherBump = canvasTex(256, 256, (x, w, h) => noise(x, w, h, [128, 128, 128], 70), [2, 2], false);
// "leque" de luz das arandelas projetado na parede
const scallopTex = canvasTex(128, 256, (x, w, h) => {
  const img = x.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) {
    const u = (i / w - .5) * 2, v = y / h;
    const spread = .08 + v * .95;
    const edge = Math.max(0, 1 - Math.abs(u) / spread);
    const a = Math.pow(edge, 1.6) * Math.pow(1 - v, 1.3) * (v < .04 ? v / .04 : 1);
    const k = (y * w + i) * 4; img.data[k] = 255; img.data[k + 1] = 214; img.data[k + 2] = 170; img.data[k + 3] = Math.min(255, a * 300);
  }
  x.putImageData(img, 0, 0);
});
const wheelchairTex = canvasTex(128, 128, (x) => {
  x.strokeStyle = '#fff'; x.lineWidth = 6; x.strokeRect(8, 8, 112, 112);
  x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 30, 9, 0, 7); x.fill();
  x.lineWidth = 8; x.beginPath(); x.moveTo(60, 42); x.lineTo(60, 72); x.lineTo(88, 72); x.lineTo(96, 96); x.stroke();
  x.lineWidth = 6; x.beginPath(); x.arc(62, 86, 22, -0.3, Math.PI * 1.25); x.stroke();
});

/* ================= LUZES ================= */
scene.add(new THREE.HemisphereLight(0x7080c0, 0x140c10, 0.32));
const fill = new THREE.DirectionalLight(0xe8ecff, .22);
fill.position.set(0, 25, SCREEN_Z); fill.target.position.set(0, 0, midZ + 3); scene.add(fill, fill.target);

/* ================= CHÃO, DEGRAUS, ESCADAS ================= */
const carpetMat = new THREE.MeshStandardMaterial({ map: carpetTex, roughness: .9, color: 0xb8b8c4 });
const edgeMat = new THREE.MeshStandardMaterial({ color: 0x2c2d33, roughness: .5, metalness: .5 });
const ledMat = new THREE.MeshBasicMaterial({ color: 0xe8eeff, toneMapped: false });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, roomLen), carpetMat);
floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, midZ); floor.receiveShadow = true; scene.add(floor);

const addBox = (w, h, d, x, y, z, mat, shadow = true) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z);
  m.receiveShadow = shadow; scene.add(m); return m;
};
const stairX = BLOCK_W / 2 + STAIR_W / 2 + .1;
ROWS.forEach((_, r) => {
  const z0 = rowZ(r) - ROW_D / 2;            // borda frontal do patamar
  const h = rowY(r);
  if (r > 0) {
    addBox(ROOM_W, h, BACK_Z - z0, 0, h / 2, z0 + (BACK_Z - z0) / 2, carpetMat);
    addBox(ROOM_W, .03, .06, 0, h, z0, edgeMat);
    addBox(BLOCK_W, .02, .02, 0, h - .05, z0 - .01, ledMat, false);   // fita de LED do patamar
    for (const s of [-1, 1]) {                                          // degrau intermediário nas escadas
      const hh = h - STEP_H / 2;
      addBox(STAIR_W, hh, ROW_D / 2, s * stairX, hh / 2, z0 - ROW_D / 4, carpetMat);
      addBox(STAIR_W, .02, .02, s * stairX, hh - .04, z0 - ROW_D / 2 - .01, ledMat, false);
      addBox(STAIR_W, .02, .02, s * stairX, h - .04, z0 - .01, ledMat, false);
    }
  }
});
// corrimãos das escadas
const railMat = new THREE.MeshStandardMaterial({ color: 0xb8b2a8, metalness: .9, roughness: .25 });
for (const s of [-1, 1]) {
  const x = s * (BLOCK_W / 2 + .12);
  const a = new THREE.Vector3(x, 1.0, rowZ(0) - ROW_D / 2), b = new THREE.Vector3(x, rowY(ROWS.length - 1) + 1.0, rowZ(ROWS.length - 1) - ROW_D / 2);
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, .035, 8), railMat));
  for (let r = 0; r < ROWS.length; r += 2) {
    const p = new THREE.Vector3().lerpVectors(a, b, r / (ROWS.length - 1));
    const post = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 1, 8), railMat); post.position.set(x, p.y - .5, p.z); scene.add(post);
  }
}

/* ================= PAREDES (dente de serra + cortina + leques de luz) ================= */
const wallMat = new THREE.MeshStandardMaterial({ map: drapeTex, bumpMap: drapeBump, bumpScale: 2, roughness: .95, color: 0x9a9aa8 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x0b0c10, roughness: 1 });
const scallopMat = new THREE.MeshBasicMaterial({ map: scallopTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
const lampMat = new THREE.MeshBasicMaterial({ color: 0xfff1dc, toneMapped: false });
const PANELS = 7, panelLen = (roomLen - 1) / PANELS;
for (const s of [-1, 1]) {
  const wx = s * ROOM_W / 2;
  addBox(.3, ROOM_H, roomLen, wx + s * .15, ROOM_H / 2, midZ, darkMat);
  for (let i = 0; i < PANELS; i++) {
    const z = SCREEN_Z + .5 + panelLen * (i + .5);
    const g = new THREE.Group(); g.position.set(wx - s * .35, 0, z); g.rotation.y = s * .22;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(.12, ROOM_H, panelLen * .98), wallMat);
    panel.position.y = ROOM_H / 2; panel.receiveShadow = true; g.add(panel);
    const floorY = rowY(Math.min(ROWS.length - 1, Math.max(0, Math.round((z - rowZ(0)) / ROW_D))));
    const lampY = Math.min(ROOM_H - .6, floorY + 6.2);
    const wash = new THREE.Mesh(new THREE.PlaneGeometry(panelLen * .9, 5.2), scallopMat);
    wash.position.set(-s * .07, lampY - 2.6, 0); wash.rotation.y = -s * Math.PI / 2; g.add(wash);
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(.09, .13, .22, 16), lampMat);
    lamp.position.set(-s * .2, lampY, 0); g.add(lamp);
    scene.add(g);
    if (i > 0) {   // ilumina a parede e a escada lateral
      const spot = new THREE.SpotLight(0xffd8b0, 55, 13, .55, .7, 1.1);
      spot.position.set(wx - s * .6, lampY, z); spot.target.position.set(wx - s * 1.9, floorY, z); scene.add(spot, spot.target);
    }
  }
}
addBox(ROOM_W, ROOM_H, .3, 0, ROOM_H / 2, BACK_Z + .15, wallMat);
addBox(ROOM_W, ROOM_H, .2, 0, ROOM_H / 2, SCREEN_Z - .15, darkMat);
const ceil = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, roomLen), darkMat);
ceil.rotation.x = Math.PI / 2; ceil.position.set(0, ROOM_H, midZ); scene.add(ceil);
for (let i = 0; i < 5; i++) for (const s of [-1, 1]) {
  const d = new THREE.Mesh(new THREE.CircleGeometry(.09, 12), lampMat); d.rotation.x = Math.PI / 2;
  d.position.set(s * ROOM_W / 4, ROOM_H - .01, rowZ(i * 2)); scene.add(d);
}

/* ================= TELA ================= */
let screenTex;
if (CFG.trailerUrl) {
  const v = document.createElement('video'); Object.assign(v, { src: CFG.trailerUrl, muted: true, loop: true, playsInline: true, crossOrigin: 'anonymous' });
  v.play().catch(() => {}); screenTex = new THREE.VideoTexture(v);
} else {
  const sc = document.createElement('canvas'); sc.width = 768; sc.height = 322; const sx = sc.getContext('2d');
  screenTex = new THREE.CanvasTexture(sc);
  const stars = Array.from({ length: 140 }, () => [Math.random() * 768, Math.random() * 200, Math.random() * 1.5 + .4]);
  screenTex.draw = t => { // cena de pôr do sol animada
    const sky = sx.createLinearGradient(0, 0, 0, 322);
    sky.addColorStop(0, '#0d1a3a'); sky.addColorStop(.55, '#d46a3a'); sky.addColorStop(.75, '#ffb46b'); sky.addColorStop(1, '#2a1410');
    sx.fillStyle = sky; sx.fillRect(0, 0, 768, 322);
    stars.forEach(([x, y, r]) => { sx.globalAlpha = Math.max(0, .9 - y / 150) * (.5 + .5 * Math.sin(t * 2 + x)); sx.fillStyle = '#fff'; sx.fillRect(x, y, r, r); });
    sx.globalAlpha = 1;
    const sunY = 230 + Math.sin(t * .2) * 8;
    const sun = sx.createRadialGradient(384, sunY, 5, 384, sunY, 120); sun.addColorStop(0, 'rgba(255,240,200,1)'); sun.addColorStop(.25, 'rgba(255,200,120,.8)'); sun.addColorStop(1, 'rgba(255,150,80,0)');
    sx.fillStyle = sun; sx.fillRect(0, 0, 768, 322);
    for (let l = 0; l < 3; l++) {
      sx.fillStyle = ['#4a2430', '#2d1620', '#150a10'][l]; sx.beginPath(); sx.moveTo(0, 322);
      for (let x = 0; x <= 768; x += 8) sx.lineTo(x, 225 + l * 25 + Math.sin(x * .01 * (l + 1) + l * 2 + t * .05 * (l + 1)) * (30 - l * 6) + Math.sin(x * .037 + l) * 8);
      sx.lineTo(768, 322); sx.fill();
    }
    screenTex.needsUpdate = true;
  };
}
screenTex.colorSpace = THREE.SRGBColorSpace;
const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN_W, SCREEN_H), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false, color: 0xbdbdbd }));
screen.position.set(0, SCREEN_Y, SCREEN_Z); scene.add(screen);
const fromScreen = new THREE.SpotLight(0xd8e0ff, 90, 45, .8, 1, 1.3);
fromScreen.position.set(0, SCREEN_Y, SCREEN_Z + .3); fromScreen.target.position.set(0, 0, rowZ(5)); scene.add(fromScreen, fromScreen.target);

/* ================= POLTRONAS ================= */
const leather = new THREE.MeshPhysicalMaterial({ color: 0x24090e, roughness: .4, bumpMap: leatherBump, bumpScale: .5, clearcoat: .4, clearcoatRoughness: .45, sheen: .5, sheenColor: new THREE.Color(0x4a2a34) });
const yellow = new THREE.MeshStandardMaterial({ color: 0xffb300, emissive: 0xff9500, emissiveIntensity: .55, roughness: .6 });
const yellowHover = new THREE.MeshStandardMaterial({ color: 0xffd34d, emissive: 0xffb000, emissiveIntensity: .9, roughness: .6 });
const armMat = new THREE.MeshPhysicalMaterial({ color: 0x16080b, roughness: .5, clearcoat: .3, bumpMap: leatherBump, bumpScale: .3 });
const ringMat = new THREE.MeshStandardMaterial({ color: 0xd8d8e0, metalness: 1, roughness: .2 });
const holeMat = new THREE.MeshBasicMaterial({ color: 0x020202 });
const G = {
  base: new RoundedBoxGeometry(.8, .4, .78, 3, .08),
  seat: new RoundedBoxGeometry(.72, .22, .66, 4, .1),
  back1: new RoundedBoxGeometry(.74, .4, .26, 4, .12),   // gomos do encosto
  back2: new RoundedBoxGeometry(.72, .36, .24, 4, .11),
  head: new RoundedBoxGeometry(.66, .3, .26, 4, .12),
  foot: new RoundedBoxGeometry(.7, .3, .12, 3, .05),
  arm: new RoundedBoxGeometry(.2, .3, .84, 3, .07),
  ring: new THREE.TorusGeometry(.065, .012, 8, 20),
  hole: new THREE.CircleGeometry(.06, 16),
};
const seats = [], pickables = [];
const rand = s => { const x = Math.sin(s) * 10000; return x - Math.floor(x); };
const seatRoot = new THREE.Group(); scene.add(seatRoot);

// braços compartilhados entre poltronas, com porta-copos duplo
ROWS.forEach((_, r) => {
  for (let c = 0; c <= COLS; c++) {
    if (r === 0 && (c === 0 || c === COLS)) continue;
    const x = colX(c) - SEAT_W / 2, y = rowY(r), z = rowZ(r);
    const arm = new THREE.Mesh(G.arm, armMat); arm.position.set(x, y + .58, z); arm.castShadow = arm.receiveShadow = true; scene.add(arm);
    for (const dz of [-.18, .2]) {
      const ring = new THREE.Mesh(G.ring, ringMat); ring.rotation.x = Math.PI / 2; ring.position.set(x, y + .735, z + dz); scene.add(ring);
      const hole = new THREE.Mesh(G.hole, holeMat); hole.rotation.x = -Math.PI / 2; hole.position.set(x, y + .732, z + dz); scene.add(hole);
    }
  }
});

function buildSeats(sess) {
  seatRoot.clear(); seats.length = 0; pickables.length = 0;
  ROWS.forEach((letter, r) => {
    for (let c = 0; c < COLS; c++) {
      if (r === 0 && (c === 0 || c === COLS - 1)) continue;   // espaço para cadeirante
      const g = new THREE.Group(); const parts = [];
      const add = (geo, x, y, z, rx = 0) => { const o = new THREE.Mesh(geo, leather); o.position.set(x, y, z); o.rotation.x = rx; o.castShadow = o.receiveShadow = true; g.add(o); parts.push(o); pickables.push(o); };
      // local: -z = para a tela
      add(G.base, 0, .2, 0);
      add(G.seat, 0, .5, -.02);
      add(G.back1, 0, .76, .34, .22);
      add(G.back2, 0, 1.12, .42, .22);
      add(G.head, 0, 1.44, .5, .22);
      add(G.foot, 0, .2, -.43);
      g.position.set(colX(c), rowY(r), rowZ(r));
      const available = rand(r * 31 + c * 7 + sess * 101 + 3) < CFG.availability;
      const seat = { id: `${letter}${c + 1}`, row: letter, num: c + 1, r, c, group: g, parts, available };
      g.traverse(o => o.userData.seat = seat);
      seats.push(seat); seatRoot.add(g);
    }
  });
  paintAll();
}
for (const c of [0, COLS - 1]) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.8, .8), new THREE.MeshBasicMaterial({ map: wheelchairTex, transparent: true, opacity: .8, toneMapped: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(colX(c), .01, rowZ(0)); scene.add(m);
}

let focusSeat = null, hovered = null, seated = false;
function paintAll() {
  seats.forEach(s => {
    const mat = !s.available ? leather
      : focusSeat ? (s === focusSeat && !seated ? yellow : leather)
      : s === hovered ? yellowHover : yellow;
    s.parts.forEach(p => p.material = mat);
  });
  document.getElementById('availCount').textContent = seats.filter(s => s.available).length;
  document.getElementById('totalCount').textContent = seats.length;
}

/* ================= CÂMERA ================= */
const overview = () => {
  const portrait = innerWidth < innerHeight;
  return {
    pos: new THREE.Vector3(0, portrait ? 21 : 17, SCREEN_Z + (portrait ? 1.5 : 0)),
    tgt: new THREE.Vector3(0, rowY(4), rowZ(portrait ? 4.8 : 5.4)),
  };
};
const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3();
let flight = null, mode = 'overview';
let yaw = 0, pitch = 0, orbit = { yaw: 0, pitch: 0 };
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function fly(posPts, tgtPts, dur, done) {
  flight = { pos: new THREE.CatmullRomCurve3(posPts, false, 'centripetal'), tgt: new THREE.CatmullRomCurve3(tgtPts, false, 'centripetal'), t: 0, dur, done };
}
const eyeOf = s => new THREE.Vector3(colX(s.c), rowY(s.r) + 1.28, rowZ(s.r) + .12);

function enterSeat(s) {
  camPos.copy(camera.position);
  focusSeat = s; hovered = null; paintAll(); mode = 'flying';
  pops.push({ s, t: 0 });
  const p = s.group.position, side = p.x >= 0 ? 1 : -1;
  fly(
    [camPos.clone(),
     new THREE.Vector3(p.x + side * 5, p.y + 7, p.z - 6),          // desce em curva, de lado
     new THREE.Vector3(p.x + side * 1.2, p.y + 2.6, p.z + 2.4),     // passa por trás da poltrona amarela
     eyeOf(s)],                                                     // senta
    [camTgt.clone(), p.clone(), new THREE.Vector3(p.x, p.y + .8, p.z), new THREE.Vector3(0, SCREEN_Y - .5, SCREEN_Z)],
    3.6,
    () => { mode = 'pov'; yaw = 0; pitch = 0; seated = true; paintAll(); }
  );
  ui.showSeat(s);
}
function leaveSeat() {
  const o = overview(); mode = 'flying'; ui.hideSeat();
  fly([camPos.clone(), camPos.clone().add(new THREE.Vector3(0, 6, 3)), o.pos], [camTgt.clone(), focusSeat.group.position.clone(), o.tgt], 2.2,
    () => { mode = 'overview'; orbit = { yaw: 0, pitch: 0 }; });
  focusSeat = null; seated = false; paintAll();
}

/* ================= INTERAÇÃO ================= */
const raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2();
function pick(e) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const hit = raycaster.intersectObjects(pickables, false)[0];
  return hit ? hit.object.userData.seat : null;
}
let drag = null;
canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; });
addEventListener('pointermove', e => {
  if (drag) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    if (drag.moved < 8) return;
    if (mode === 'pov') { yaw = THREE.MathUtils.clamp(yaw + dx * .004, -1.4, 1.4); pitch = THREE.MathUtils.clamp(pitch + dy * .003, -.5, .5); }
    else if (mode === 'overview') { orbit.yaw = THREE.MathUtils.clamp(orbit.yaw - dx * .003, -.6, .6); orbit.pitch = THREE.MathUtils.clamp(orbit.pitch + dy * .003, -.35, .5); }
    return;
  }
  if (mode !== 'overview' || e.pointerType === 'touch' || e.target !== canvas) return;
  const s = pick(e); const h = s && s.available ? s : null;
  if (h !== hovered) { hovered = h; paintAll(); }
  canvas.style.cursor = h ? 'pointer' : 'grab';
});
addEventListener('pointerup', e => {
  const wasTap = drag && drag.moved < 8; drag = null;
  if (!wasTap || mode !== 'overview' || e.target !== canvas) return;
  const s = pick(e);
  if (s && s.available) enterSeat(s);
  else if (s) ui.toast(`${s.id} já está ocupada`);
});
const pops = [];

/* ================= UI (ligação com o HTML) ================= */
const $ = id => document.getElementById(id);
const fmt = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const cart = [];
const ui = {
  showSeat(s) {
    $('hudSeat').textContent = `Fila ${s.row} · Poltrona ${s.num}`;
    $('hudInfo').textContent = `${CFG.seatType} · ${fmt(CFG.price)}`;
    $('pickBtn').textContent = cart.includes(s.id) ? 'Remover' : 'Escolher';
    document.body.classList.add('pov');
  },
  hideSeat() { document.body.classList.remove('pov'); },
  toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 1800); },
  cart() {
    $('cartList').textContent = cart.length ? cart.join(', ') : '';
    $('cartTotal').textContent = fmt(cart.length * CFG.price);
    document.body.classList.toggle('has-cart', cart.length > 0);
  },
};
$('otherBtn').onclick = () => leaveSeat();
$('pickBtn').onclick = () => {
  if (!focusSeat || mode !== 'pov') return;
  const id = focusSeat.id, i = cart.indexOf(id);
  if (i >= 0) cart.splice(i, 1);
  else { if (cart.length >= CFG.maxSeats) return ui.toast(`Máximo de ${CFG.maxSeats} ingressos`); cart.push(id); ui.toast(`Poltrona ${id} adicionada`); }
  ui.cart(); leaveSeat();
};
$('buyBtn').onclick = () => {
  $('modalTxt').innerHTML = `${CFG.movie}<br>${CFG.cinema} · ${CFG.room} · ${curSession}<br><br><b class="gold">${cart.join(', ')}</b><br>${cart.length} ingresso(s) · ${fmt(cart.length * CFG.price)}`;
  $('modal').classList.add('open');
};
$('modalClose').onclick = () => $('modal').classList.remove('open');
let curSession = CFG.sessions[1];
const renderSessions = () => $('sessions').innerHTML = CFG.sessions.map(h => `<button class="${h === curSession ? 'on' : ''}" data-h="${h}">${h}</button>`).join('');
$('sessions').onclick = e => {
  const h = e.target.dataset?.h; if (!h || mode !== 'overview') return;
  curSession = h; cart.length = 0; ui.cart(); renderSessions(); buildSeats(CFG.sessions.indexOf(h));
};

/* ================= LOOP ================= */
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); composer.setSize(w, h);
  camera.aspect = w / h; camera.fov = mode === 'pov' ? (w < h ? 70 : 55) : (w < h ? 80 : 58); camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

const clock = new THREE.Clock();
const tmp = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
function loop() {
  const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
  screenTex.draw && screenTex.draw(t);
  fromScreen.intensity = 90 + Math.sin(t * 1.3) * 12;
  if (flight) {
    flight.t += dt / flight.dur; const k = ease(Math.min(flight.t, 1));
    camPos.copy(flight.pos.getPoint(k)); camTgt.copy(flight.tgt.getPoint(k));
    camera.position.copy(camPos); camera.lookAt(camTgt);
    if (flight.t >= 1) { const d = flight.done; flight = null; d && d(); }
  } else if (mode === 'overview') {
    const o = overview(); camPos.copy(o.pos); camTgt.copy(o.tgt);
    tmp.copy(camPos).sub(camTgt).applyAxisAngle(UP, orbit.yaw);
    tmp.applyAxisAngle(new THREE.Vector3(1, 0, 0).applyAxisAngle(UP, orbit.yaw), -orbit.pitch);
    camera.position.copy(camTgt).add(tmp); camera.lookAt(camTgt);
  } else if (mode === 'pov') {
    const dir = new THREE.Vector3().subVectors(camTgt, camPos).normalize().applyAxisAngle(UP, yaw);
    const right = new THREE.Vector3().crossVectors(dir, UP).normalize();
    dir.applyAxisAngle(right, -pitch);
    camera.position.copy(camPos); camera.position.y += Math.sin(t * 1.1) * .004;
    camera.lookAt(tmp.copy(camera.position).add(dir));
  }
  for (let i = pops.length - 1; i >= 0; i--) {
    const p = pops[i]; p.t += dt * 2.2; const k = Math.min(p.t, 1);
    p.s.group.position.y = rowY(p.s.r) + Math.sin(k * Math.PI) * .4;
    if (k >= 1) { p.s.group.position.y = rowY(p.s.r); pops.splice(i, 1); }
  }
  const wantFov = (mode === 'pov' || (flight && flight.t > .6)) ? (innerWidth < innerHeight ? 70 : 55) : (innerWidth < innerHeight ? 80 : 58);
  if (Math.abs(camera.fov - wantFov) > .05) { camera.fov += (wantFov - camera.fov) * Math.min(1, dt * 3); camera.updateProjectionMatrix(); }
  ceil.visible = mode !== 'overview';
  composer.render();
  requestAnimationFrame(loop);
}

renderSessions(); buildSeats(1); resize(); ui.cart(); loop();
// usado nos testes automáticos
window.__freeSeatScreenPos = () => { const s = seats.filter(x => x.available)[3]; const v = s.group.position.clone(); v.y += .6; v.project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
