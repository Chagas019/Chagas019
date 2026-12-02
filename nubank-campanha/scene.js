// Nubank — "Seu mundo. Suas possibilidades." — 20s, 1080x1920, deterministic renderer.
// Every frame is a pure function of time t: window.seek(t) updates the scene and renders it.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';

const W = 1080, H = 1920;
const LOGO = await (await fetch('logo-paths.json')).json(); // official Nubank logo vector paths
await Promise.all([400, 500, 600, 700].map(w => document.fonts.load(`${w} 40px Inter`)));

// ---------- helpers ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (t, a, b) => clamp((t - a) / (b - a));
const mix = (a, b, k) => a + (b - a) * k;
const E = {
  out: x => 1 - Math.pow(1 - x, 3),
  in: x => x * x * x,
  inOut: x => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  outExpo: x => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  inExpo: x => (x <= 0 ? 0 : Math.pow(2, 10 * x - 10)),
  outBack: x => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
};
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const C = (hex, k = 1) => new THREE.Color(hex).multiplyScalar(k);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function rr(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
function faceGeo(w, h, r) {
  const g = new THREE.ShapeGeometry(rr(w, h, r), 16), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
  return g;
}
function slab(w, h, r, depth, bevel) {
  const g = new THREE.ExtrudeGeometry(rr(w - 2 * bevel, h - 2 * bevel, Math.max(.002, r - bevel)),
    { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 16 });
  g.translate(0, 0, -depth / 2); return g;
}
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'); draw && draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return { t, c, ctx };
}
function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function drawLogo(ctx, x, y, h, color) {
  const s = h / 145.56737; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = color;
  LOGO.forEach(d => ctx.fill(new Path2D(d))); ctx.restore(); return 263.84207 * s;
}

// ---------- renderer / scene ----------
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, .04, 200);
scene.add(camera);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
scene.environmentIntensity = .75;

// lights
const amb = new THREE.AmbientLight(0xffffff, .12); scene.add(amb);
const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(3, 5, 4); scene.add(key);
const rim = new THREE.PointLight(0xb070ff, 45, 25, 2); rim.position.set(-3, 1.5, -2); scene.add(rim);
const fill = new THREE.PointLight(0x7a2cff, 30, 25, 2); fill.position.set(2.5, -3, 3); scene.add(fill);
const sweep = new THREE.PointLight(0xffffff, 0, 8, 2); scene.add(sweep);

// background gradient plane, parented to camera
const bgMat = new THREE.ShaderMaterial({
  uniforms: { uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uC: { value: new THREE.Color() }, uGlow: { value: 0 }, uCenter: { value: new THREE.Vector2(.5, .5) }, uI: { value: 1 }, uT: { value: 0 } },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform vec3 uA,uB,uC;uniform float uGlow,uI,uT;uniform vec2 uCenter;varying vec2 vUv;
  void main(){vec3 col=mix(uB,uA,smoothstep(0.,1.,vUv.y));
    vec2 d=(vUv-uCenter)*vec2(.5625,1.);float r=length(d);
    col+=uC*uGlow*(exp(-r*r*10.)*.9+exp(-r*r*2.5)*.35);
    // soft light shafts
    float a=atan(d.y,d.x);float shaft=pow(.5+.5*sin(a*5.+uT*.15),8.)*exp(-r*2.2);
    col+=uC*uGlow*shaft*.25;
    gl_FragColor=vec4(col*uI,1.);}`,
  depthWrite: false, depthTest: false,
});
const bg = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), bgMat);
bg.position.z = -60; bg.scale.set(27, 46, 1); bg.renderOrder = -10; bg.frustumCulled = false; camera.add(bg);
function setBg(a, b, c, glow, cx = .5, cy = .5, I = 1) {
  bgMat.uniforms.uA.value.set(a); bgMat.uniforms.uB.value.set(b); bgMat.uniforms.uC.value.set(c);
  bgMat.uniforms.uGlow.value = glow; bgMat.uniforms.uCenter.value.set(cx, cy); bgMat.uniforms.uI.value = I;
}

// ---------- particles (bokeh dust) ----------
const pointVS = `attribute float aSeed;attribute vec3 aColor;attribute float aSize;
uniform float uTime,uProg;varying vec3 vC;varying float vA;
void main(){vec3 p=position;
 p.x+=sin(uTime*.3+aSeed*6.28)*.35; p.y+=cos(uTime*.25+aSeed*12.)*.45+uTime*.06*fract(aSeed*7.); p.z+=sin(uTime*.2+aSeed*3.)*.3;
 vec4 mv=modelViewMatrix*vec4(p,1.);float dist=-mv.z;
 gl_PointSize=clamp(aSize*(420./dist),1.,64.);
 vA=smoothstep(.15,1.2,dist)*(1.-smoothstep(28.,50.,dist))*(.25+.75*smoothstep(50.,4.,gl_PointSize));
 vC=aColor;gl_Position=projectionMatrix*mv;}`;
const pointFS = `uniform float uOp;varying vec3 vC;varying float vA;
void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.0,d);a=pow(a,1.5);gl_FragColor=vec4(vC,a*uOp*vA);}`;
function makePoints(n, seed, spread, vs = pointVS) {
  const r = rng(seed), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), sd = new Float32Array(n), sz = new Float32Array(n);
  const pal = [[0xb98cff, 1.6], [0xd9c2ff, 1.4], [0xffffff, 1.5], [0x8a2be2, 1.8], [0x5ef2ff, 1.8], [0xff5fd2, 1.7]];
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (r() - .5) * spread[0]; pos[i * 3 + 1] = (r() - .5) * spread[1]; pos[i * 3 + 2] = mix(spread[2], spread[3], r());
    const q = r(); const p = q < .45 ? pal[0] : q < .65 ? pal[1] : q < .78 ? pal[2] : q < .94 ? pal[3] : q < .97 ? pal[4] : pal[5];
    const c = C(p[0], p[1]); col.set([c.r, c.g, c.b], i * 3); sd[i] = r(); sz[i] = mix(.012, .06, Math.pow(r(), 2.2));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aSeed', new THREE.BufferAttribute(sd, 1)); g.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { uTime: { value: 0 }, uOp: { value: 1 }, uProg: { value: 0 } }, vertexShader: vs, fragmentShader: pointFS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; return pts;
}
const dust = makePoints(2200, 7, [14, 24, -26, 9]); scene.add(dust);
// burst particles (radial explosion)
const burstVS = `attribute float aSeed;attribute vec3 aColor;attribute float aSize;
uniform float uTime,uProg;varying vec3 vC;varying float vA;
void main(){vec3 dir=normalize(position);float sp=mix(1.2,5.5,fract(aSeed*13.7));
 vec3 p=dir*sp*uProg; vec4 mv=modelViewMatrix*vec4(p,1.);float dist=-mv.z;
 gl_PointSize=clamp(aSize*(420./dist),1.,90.);vA=1.;vC=aColor;gl_Position=projectionMatrix*mv;}`;
const burst = makePoints(900, 21, [2, 2, -1, 1], burstVS); scene.add(burst);

// glow sprites
const glowTex = canvasTex(256, 256, (x) => {
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, 'rgba(255,255,255,.55)'); g.addColorStop(.45, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
}).t;
function glowSprite(color, k) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: C(color, k), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); scene.add(s); return s; }
const glowA = glowSprite(0x9b3cff, 2.2);
const flash = glowSprite(0xe9d6ff, 3.0);

// ---------- materials ----------
const M = {
  purple: new THREE.MeshPhysicalMaterial({ color: 0x820ad1, roughness: .2, metalness: .15, clearcoat: 1, clearcoatRoughness: .06, iridescence: .45, iridescenceIOR: 1.35, iridescenceThicknessRange: [200, 600] }),
  lilacMetal: new THREE.MeshPhysicalMaterial({ color: 0xd6c3f5, metalness: 1, roughness: .2, clearcoat: .6 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xa461ff, roughness: .08, metalness: 0, clearcoat: 1, transparent: true, opacity: .55, emissive: 0x4a0b8f, emissiveIntensity: .4 }),
  neon: new THREE.MeshBasicMaterial({ color: C(0xc58bff, 2.2) }),
  neonCyan: new THREE.MeshBasicMaterial({ color: C(0x7ff3ff, 1.8) }),
  white: new THREE.MeshPhysicalMaterial({ color: 0xf6efff, roughness: .25, clearcoat: 1, emissive: 0x6d2bc4, emissiveIntensity: .15 }),
  black: new THREE.MeshPhysicalMaterial({ color: 0x07060b, roughness: .12, clearcoat: 1 }),
  edge: new THREE.MeshPhysicalMaterial({ color: 0xff6a4a, metalness: .6, roughness: .3, emissive: 0x7a1a10, emissiveIntensity: .4 }),
};

// ---------- S1: sphere ----------
const s1 = new THREE.Group(); scene.add(s1);
const sphere = new THREE.Mesh(new THREE.SphereGeometry(.62, 128, 96), M.purple); s1.add(sphere);
const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.0, .0045, 12, 220), M.neon); s1.add(orbit);
const orbit2 = new THREE.Mesh(new THREE.TorusGeometry(1.22, .0025, 12, 220), M.neonCyan); s1.add(orbit2);
const sats = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.SphereGeometry(.03 + i * .008, 24, 16), M.neon); s1.add(m); return m; });

// ---------- phone ----------
const PH = { w: .78, h: 1.62, d: .075, b: .014 }, SC = { w: .72, h: 1.56 };
const phone = new THREE.Group(); scene.add(phone);
phone.add(new THREE.Mesh(slab(PH.w, PH.h, .12, PH.d, PH.b), [M.black, M.lilacMetal]));
const zf = PH.d / 2 + PH.b;
const back = new THREE.Mesh(faceGeo(PH.w - .03, PH.h - .03, .105), M.lilacMetal); back.position.z = -zf - .0008; back.rotation.y = Math.PI; phone.add(back);
const ui = canvasTex(900, 1950);
const screenMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: ui.t, emissiveIntensity: .82, roughness: .08, metalness: 0 });
const screen = new THREE.Mesh(faceGeo(SC.w, SC.h, .095), screenMat); screen.position.z = zf + .0008; phone.add(screen);
const island = new THREE.Mesh(faceGeo(.21, .058, .029), new THREE.MeshBasicMaterial({ color: 0x020203 })); island.position.set(0, SC.h / 2 - .055, zf + .0016); phone.add(island);
[[.38, .09], [.22, .13], [.03, .13]].forEach(([y, h], i) => { const b = new THREE.Mesh(new RoundedBoxGeometry(.012, h, .03, 2, .005), M.lilacMetal); b.position.set(i ? -PH.w / 2 - .004 : PH.w / 2 + .004, y, 0); phone.add(b); });

function icon(ctx, kind, x, y, s, color) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = s * .09; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const k = s / 2;
  if (kind === 'pix') { ctx.rotate(Math.PI / 4); ctx.strokeRect(-k * .55, -k * .55, k * 1.1, k * 1.1); ctx.fillRect(-k * .18, -k * .18, k * .36, k * .36); }
  else if (kind === 'bar') { for (let i = -3; i <= 3; i++) ctx.fillRect(i * k * .17 - k * .04, -k * .5, i % 2 ? k * .06 : k * .1, k); }
  else if (kind === 'send') { ctx.beginPath(); ctx.moveTo(-k * .6, 0); ctx.lineTo(k * .6, 0); ctx.moveTo(k * .2, -k * .4); ctx.lineTo(k * .6, 0); ctx.lineTo(k * .2, k * .4); ctx.stroke(); }
  else if (kind === 'dep') { ctx.beginPath(); ctx.moveTo(0, -k * .6); ctx.lineTo(0, k * .4); ctx.moveTo(-k * .4, 0); ctx.lineTo(0, k * .4); ctx.lineTo(k * .4, 0); ctx.moveTo(-k * .6, k * .7); ctx.lineTo(k * .6, k * .7); ctx.stroke(); }
  else if (kind === 'chart') { [.4, .75, 1.1].forEach((h, i) => ctx.fillRect(-k * .6 + i * k * .45, k * .55 - k * h, k * .3, k * h)); }
  else if (kind === 'card') { rrect(ctx, -k * .7, -k * .45, k * 1.4, k * .9, k * .15); ctx.stroke(); ctx.fillRect(-k * .7, -k * .15, k * 1.4, k * .18); }
  else if (kind === 'bell') { ctx.beginPath(); ctx.moveTo(-k * .5, k * .35); ctx.quadraticCurveTo(-k * .45, -k * .6, 0, -k * .6); ctx.quadraticCurveTo(k * .45, -k * .6, k * .5, k * .35); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, k * .55, k * .12, 0, 7); ctx.fill(); }
  else if (kind === 'shield') { ctx.beginPath(); ctx.moveTo(0, -k * .65); ctx.lineTo(k * .55, -k * .4); ctx.quadraticCurveTo(k * .5, k * .4, 0, k * .7); ctx.quadraticCurveTo(-k * .5, k * .4, -k * .55, -k * .4); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-k * .22, 0); ctx.lineTo(-k * .02, k * .2); ctx.lineTo(k * .25, -k * .18); ctx.stroke(); }
  else if (kind === 'coin') { ctx.beginPath(); ctx.arc(0, 0, k * .6, 0, 7); ctx.stroke(); ctx.font = `700 ${k * .75}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('%', 0, k * .04); }
  ctx.restore();
}
const brl = v => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function drawUI(bal, prog) {
  const x = ui.ctx, w = 900, h = 1950; const P = '#820ad1';
  x.fillStyle = '#f7f4fb'; x.fillRect(0, 0, w, h);
  x.fillStyle = P; x.fillRect(0, 0, w, 470);
  x.fillStyle = '#fff'; x.font = '600 34px Inter'; x.fillText('9:41', 70, 92);
  x.fillRect(740, 72, 54, 26); x.globalAlpha = .7; x.fillRect(682, 76, 40, 22); x.globalAlpha = 1;
  x.fillStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.arc(118, 200, 52, 0, 7); x.fill();
  x.fillStyle = '#fff'; x.font = '600 34px Inter'; x.textAlign = 'center'; x.fillText('AL', 118, 212); x.textAlign = 'left';
  ['bell', 'shield'].forEach((k, i) => icon(x, k, 800 - i * 90, 200, 56, '#fff'));
  x.font = '600 50px Inter'; x.fillText('Olá, Ana', 70, 380);
  // account
  x.fillStyle = '#1b1324'; x.font = '600 42px Inter'; x.fillText('Conta', 70, 560);
  x.font = '700 76px Inter'; x.fillText(brl(bal), 70, 660);
  x.strokeStyle = '#999'; x.lineWidth = 5; x.beginPath(); x.moveTo(818, 532); x.lineTo(836, 550); x.lineTo(818, 568); x.stroke();
  // actions
  [['pix', 'Pix'], ['bar', 'Pagar'], ['send', 'Transferir'], ['dep', 'Depositar']].forEach(([k, l], i) => {
    const cx = 150 + i * 200; x.fillStyle = '#ece6f4'; x.beginPath(); x.arc(cx, 810, 74, 0, 7); x.fill();
    icon(x, k, cx, 810, 62, '#1b1324'); x.fillStyle = '#1b1324'; x.font = '500 32px Inter'; x.textAlign = 'center'; x.fillText(l, cx, 940); x.textAlign = 'left';
  });
  x.fillStyle = '#ece6f4'; rrect(x, 60, 1000, 780, 110, 26); x.fill();
  icon(x, 'card', 120, 1055, 54, '#1b1324'); x.fillStyle = '#1b1324'; x.font = '600 36px Inter'; x.fillText('Meus cartões', 175, 1068);
  // credit card section
  x.fillStyle = '#e4ddee'; x.fillRect(0, 1180, w, 6);
  x.fillStyle = '#1b1324'; x.font = '600 42px Inter'; x.fillText('Cartão de crédito', 70, 1290);
  x.fillStyle = '#6b6476'; x.font = '400 34px Inter'; x.fillText('Fatura atual', 70, 1350);
  x.fillStyle = '#1b1324'; x.font = '700 62px Inter'; x.fillText(brl(1094.8), 70, 1435);
  x.fillStyle = '#6b6476'; x.font = '400 32px Inter'; x.fillText('Limite disponível: R$ 7.300,00', 70, 1495);
  // investments sparkline
  x.fillStyle = '#e4ddee'; x.fillRect(0, 1560, w, 6);
  x.fillStyle = '#1b1324'; x.font = '600 40px Inter'; x.fillText('Investimentos', 70, 1650);
  x.fillStyle = '#18a058'; x.font = '600 34px Inter'; x.fillText('+12,4% no ano', 560, 1650);
  const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push([70 + u * 760, 1880 - (u * 150 + Math.sin(u * 9) * 22 + Math.sin(u * 23) * 8)]); }
  const n = Math.max(2, Math.round(pts.length * prog));
  const g = x.createLinearGradient(0, 1700, 0, 1900); g.addColorStop(0, 'rgba(130,10,209,.35)'); g.addColorStop(1, 'rgba(130,10,209,0)');
  x.beginPath(); x.moveTo(pts[0][0], 1900); pts.slice(0, n).forEach(p => x.lineTo(p[0], p[1])); x.lineTo(pts[n - 1][0], 1900); x.fillStyle = g; x.fill();
  x.beginPath(); pts.slice(0, n).forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.strokeStyle = P; x.lineWidth = 7; x.stroke();
  ui.t.needsUpdate = true;
}
drawUI(4850.28, 1);

// ---------- card ----------
const CD = { w: 1.712, h: 1.08 };
const cardFront = canvasTex(1024, 646, (x, w, h) => {
  let g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#a238ee'); g.addColorStop(.55, '#820ad1'); g.addColorStop(1, '#5a0aa0');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  g = x.createRadialGradient(180, 60, 10, 180, 60, 700); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  drawLogo(x, 74, 66, 92, '#ffffff');
  g = x.createLinearGradient(0, 250, 0, 350); g.addColorStop(0, '#e9e4d8'); g.addColorStop(1, '#a8a092');
  x.fillStyle = g; rrect(x, 86, 252, 128, 98, 16); x.fill();
  x.strokeStyle = 'rgba(80,70,60,.55)'; x.lineWidth = 3; x.beginPath(); x.moveTo(86, 301); x.lineTo(214, 301); x.moveTo(150, 252); x.lineTo(150, 350); x.moveTo(120, 276); x.lineTo(180, 276); x.moveTo(120, 326); x.lineTo(180, 326); x.stroke();
  x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 6; x.lineCap = 'round';
  [18, 32, 46].forEach(r => { x.beginPath(); x.arc(240, 301, r, -.7, .7); x.stroke(); });
  x.fillStyle = '#fff'; x.font = '500 36px Inter'; x.fillText('ANA LIMA', 86, 560);
  x.font = '400 30px Inter'; x.textAlign = 'right'; x.fillText('crédito', 950, 560);
});
const cardBack = canvasTex(1024, 646, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#6a0fb8'); g.addColorStop(1, '#3e0773'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, 90, w, 110);
  x.fillStyle = 'rgba(255,255,255,.85)'; rrect(x, 70, 260, 600, 80, 10); x.fill();
  x.fillStyle = '#fff'; x.font = '400 28px Inter'; x.fillText('nubank.com.br', 70, 560);
  drawLogo(x, 830, 500, 70, 'rgba(255,255,255,.9)');
});
const faceMat = map => new THREE.MeshPhysicalMaterial({ map, roughness: .32, metalness: .2, clearcoat: 1, clearcoatRoughness: .12 });
function makeCard() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(slab(CD.w, CD.h, .075, .012, .004), [M.purple, M.edge]));
  const f = new THREE.Mesh(faceGeo(CD.w - .004, CD.h - .004, .072), faceMat(cardFront.t)); f.position.z = .0105; g.add(f);
  const b = new THREE.Mesh(faceGeo(CD.w - .004, CD.h - .004, .072), faceMat(cardBack.t)); b.position.z = -.0105; b.rotation.y = Math.PI; g.add(b);
  scene.add(g); return g;
}
const card = makeCard();

// ---------- glass UI chips ----------
const CHIPS = [['pix', 'Pix recebido', '+ R$ 250,00'], ['chart', 'Rendimento', '+12,4% no ano'], ['card', 'Cartão virtual', 'Criado agora'],
  ['bell', 'Fatura paga', 'Tudo em dia'], ['shield', 'Segurança', 'Proteção ativa'], ['coin', 'Caixinha', 'Meta 80%']];
const chipTex = CHIPS.map(([k, a, b]) => canvasTex(600, 200, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(225,200,255,.16)');
  x.fillStyle = g; rrect(x, 4, 4, w - 8, h - 8, 54); x.fill();
  x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 3; x.stroke();
  x.fillStyle = '#820ad1'; x.beginPath(); x.arc(100, 100, 56, 0, 7); x.fill();
  icon(x, k, 100, 100, 54, '#fff');
  x.fillStyle = '#fff'; x.font = '600 42px Inter'; x.fillText(a, 186, 92);
  x.fillStyle = '#f1e6ff'; x.font = '500 34px Inter'; x.fillText(b, 186, 142);
}).t);
function makeChip(i) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.6, .2), new THREE.MeshBasicMaterial({ map: chipTex[i % 6], transparent: true, depthWrite: false, side: THREE.DoubleSide, color: C(0xffffff, .95) }));
  scene.add(m); return m;
}
const chips = CHIPS.map((_, i) => makeChip(i));

// ---------- tunnel / floating geometry ----------
const GEO = {
  torus: new THREE.TorusGeometry(.17, .045, 24, 72), cube: new RoundedBoxGeometry(.26, .26, .26, 4, .05),
  ico: new THREE.IcosahedronGeometry(.17, 0), coin: new THREE.CylinderGeometry(.15, .15, .03, 48), orb: new THREE.SphereGeometry(.045, 20, 14),
  bar: new RoundedBoxGeometry(.07, 1, .07, 2, .02),
};
function makeItem(type, r) {
  const g = new THREE.Group();
  if (type === 0) g.add(new THREE.Mesh(GEO.torus, M.purple));
  else if (type === 1) g.add(new THREE.Mesh(GEO.cube, M.glass));
  else if (type === 2) { g.add(new THREE.Mesh(GEO.ico, M.lilacMetal)); const w = new THREE.Mesh(new THREE.IcosahedronGeometry(.2, 0), new THREE.MeshBasicMaterial({ color: C(0xc58bff, 2), wireframe: true })); g.add(w); }
  else if (type === 3) { [.25, .42, .6, .36].forEach((h, i) => { const b = new THREE.Mesh(GEO.bar, i === 2 ? M.neon : M.white); b.scale.y = h; b.position.set(i * .1 - .15, h / 2 - .3, 0); g.add(b); }); }
  else if (type === 4) { const c = new THREE.Mesh(GEO.coin, M.lilacMetal); c.rotation.x = Math.PI / 2; g.add(c); }
  else if (type === 5) g.add(new THREE.Mesh(GEO.orb, r() < .5 ? M.neon : M.neonCyan));
  scene.add(g); return g;
}
const tunnel = new THREE.Group(); scene.add(tunnel);
const tItems = []; { const r = rng(42); for (let i = 0; i < 56; i++) {
  const type = i % 9 === 8 ? 6 : Math.floor(r() * 6); const a = r() * Math.PI * 2, rad = mix(1.05, 2.5, r());
  const obj = type === 6 ? makeChip(i) : makeItem(type, r); scene.remove(obj); tunnel.add(obj);
  obj.position.set(Math.cos(a) * rad * .72, Math.sin(a) * rad * 1.25 - .2, mix(-5, 11.5, r())); const s = mix(.8, 1.35, r()); obj.scale.setScalar(s);
  tItems.push({ obj, type, spin: V(r() - .5, r() - .5, r() - .5).multiplyScalar(2.2), ph: r() * 6 });
} }
// data streaks
{ const r = rng(5); for (let i = 0; i < 18; i++) { const a = r() * 6.28, rad = mix(1.6, 3.2, r()); const m = new THREE.Mesh(new THREE.BoxGeometry(.006, .006, mix(1.5, 4, r())), r() < .7 ? M.neon : M.neonCyan); m.position.set(Math.cos(a) * rad * .8, Math.sin(a) * rad * 1.3, mix(-4, 10, r())); tunnel.add(m); } }
// line chart tubes
[[-1.3, .9, 6], [1.2, -1.1, 2]].forEach(([x0, y0, z0], j) => {
  const pts = []; for (let i = 0; i < 9; i++) pts.push(V(x0 + i * .16 - .64, y0 + Math.sin(i * 1.3 + j) * .12 + i * .04, z0));
  tunnel.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, .012, 8), M.neon));
});
// rings around the card / composition
const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.15, .014, 16, 220), M.lilacMetal); scene.add(ringA);
const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.4, .004, 12, 260), M.neon); scene.add(ringB);
const shock = new THREE.Mesh(new THREE.TorusGeometry(1, .02, 12, 220), new THREE.MeshBasicMaterial({ color: C(0xe2c6ff, 3), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(shock);
// S2 3D bits that fly out of the phone
const bits = [0, 1, 4, 2].map(tp => makeItem(tp, rng(9)));

// ---------- logo (official paths, extruded) ----------
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 263.84207 145.56737">${LOGO.map(d => `<path d="${d}"/>`).join('')}</svg>`;
const shapes = new SVGLoader().parse(svg).paths.flatMap(p => SVGLoader.createShapes(p));
const lg = new THREE.ExtrudeGeometry(shapes, { depth: 16, bevelEnabled: true, bevelThickness: 3, bevelSize: 1.4, bevelOffset: -1.4, bevelSegments: 6, curveSegments: 40 });
lg.center();
const logoFace = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .22, metalness: 0, clearcoat: 1, clearcoatRoughness: .05, emissive: 0xffffff, emissiveIntensity: .06, transparent: true });
const logoSide = new THREE.MeshPhysicalMaterial({ color: 0xc9a6ff, roughness: .25, metalness: .7, clearcoat: 1, emissive: 0x5a12a8, emissiveIntensity: .15, transparent: true });
const logo = new THREE.Mesh(lg, [logoFace, logoSide]); const LS = 1.25 / 263.84; scene.add(logo);

// ---------- post ----------
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt); composer.setPixelRatio(1); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), .8, .55, .8); composer.addPass(bloom);
composer.addPass(new OutputPass());
const fin = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: .42 }, uAb: { value: .004 }, uGrain: { value: .03 } },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `uniform sampler2D tDiffuse;uniform float uTime,uVig,uAb,uGrain;varying vec2 vUv;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec2 c=vUv-.5;vec2 o=c*uAb*length(c)*4.;
   vec3 col=vec3(texture2D(tDiffuse,vUv+o).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-o).b);
   col*=1.-uVig*smoothstep(.3,.95,length(c*vec2(1.3,1.)));
   col+=(h(floor(vUv*vec2(1080.,1920.))+fract(uTime*7.31)*91.)-.5)*uGrain;
   gl_FragColor=vec4(col,1.);}`,
}); composer.addPass(fin);

// ---------- typography ----------
function setWords(id, html) {
  const el = document.getElementById(id);
  el.innerHTML = html.split(' ').map(w => { const br = w.endsWith('<br>'); if (br) w = w.slice(0, -4); const m = w.match(/^\*(.+)\*$/); return `<span class="w${m ? ' hl' : ''}">${m ? m[1] : w}</span>${br ? '<br>' : ''}`; }).join(' ');
  el._w = [...el.querySelectorAll('.w')]; return el;
}
const T = {
  t1: setWords('t1', 'O mundo está *mudando.*'), t2: setWords('t2', 'E a sua vida financeira *também.*'),
  t3a: setWords('t3a', 'Mais *controle.*'), t3b: setWords('t3b', 'Mais *liberdade.*'), t3c: setWords('t3c', 'Mais *possibilidades.*'),
  t4: setWords('t4', 'Tudo conectado ao seu *ritmo.*'), t5k: setWords('t5k', 'NUBANK'), t5: setWords('t5', 'Seu mundo.<br> Suas *possibilidades.*'),
};
function kin(el, t, tin, tout, o = {}) {
  const { stag = .07, dur = .75, dy = 70 } = o;
  el._w.forEach((w, i) => {
    const a = E.out(lin(t, tin + i * stag, tin + i * stag + dur)), b = E.in(lin(t, tout + i * .03, tout + i * .03 + .4));
    w.style.opacity = (a * (1 - b)).toFixed(3);
    w.style.transform = `translateY(${((1 - a) * dy - b * 46).toFixed(1)}px) scale(${(1 + (1 - a) * .06).toFixed(3)})`;
    const bl = (1 - a) * 16 + b * 12; w.style.filter = bl > .05 ? `blur(${bl.toFixed(1)}px)` : 'none';
  });
}
const fx = document.getElementById('fx'), line = document.getElementById('line');

// ---------- timeline ----------
const allObjs = [s1, phone, card, tunnel, ringA, ringB, shock, logo, burst, glowA, flash, ...chips, ...bits];
const billboard = o => o.quaternion.copy(camera.quaternion);
const lookCam = (pos, target, roll = 0) => { camera.position.copy(pos); camera.up.set(0, 1, 0); camera.lookAt(target); if (roll) camera.rotateZ(roll); };

function scene1(t) {
  setBg(0x0b0014, 0x020004, 0x5a14a8, E.out(lin(t, .2, 2.4)) * .55, .5, .5, 1);
  dust.material.uniforms.uOp.value = E.out(lin(t, .4, 2.2));
  glowA.visible = true; glowA.position.set(0, 0, -1.2); glowA.scale.setScalar(mix(.2, 3.6, E.out(lin(t, .1, 2.2)))); glowA.material.opacity = lin(t, .05, .8) * .45;
  s1.visible = true; const s = E.outBack(lin(t, .8, 2.0)); s1.scale.setScalar(Math.max(.0001, s));
  sphere.rotation.set(.35, t * .6, 0);
  orbit.rotation.set(1.25 + Math.sin(t * .5) * .05, .25, t * .4); orbit.scale.setScalar(mix(.6, 1, E.out(lin(t, 1.1, 2.4))));
  orbit2.rotation.set(1.1, -.35, -t * .25); orbit2.scale.setScalar(mix(.5, 1, E.out(lin(t, 1.3, 2.7))));
  sats.forEach((m, i) => { const a = t * (.9 + i * .35) + i * 2.1, R = i === 2 ? 1.22 : 1.0; const p = V(Math.cos(a) * R, Math.sin(a) * R, 0).applyEuler(i === 2 ? orbit2.rotation : orbit.rotation); m.position.copy(p).multiplyScalar(i === 2 ? orbit2.scale.x : orbit.scale.x); });
  let z = mix(7.4, 5.4, E.inOut(lin(t, 0, 3.3))); z = mix(z, .82, E.inExpo(lin(t, 3.2, 4.0)));
  lookCam(V(Math.sin(t * .4) * .12, .06, z), V(0, -.05, 0), Math.sin(t * .5) * .03);
  rim.position.set(-2.5, 1.5, -1.5); rim.intensity = 60; fill.position.set(2.5, -2, 2.5); fill.intensity = 28; key.intensity = 1.6;
  bloom.strength = 1.0; bloom.threshold = .78;
  kin(T.t1, t, 1.15, 3.35);
}
function scene2(T0) {
  const t = T0 - 4;
  setBg(0xcab8f2, 0x4d1694, 0xffffff, .38, .5, .62, 1);
  dust.material.uniforms.uOp.value = .35;
  phone.visible = true;
  const kin2 = E.outExpo(lin(t, 0, 1.0)), turn = E.inOut(lin(t, 0, 3.4)), push = E.inExpo(lin(t, 3.15, 4.0));
  phone.position.set(0, mix(-.7, 0, kin2) + Math.sin(t * 1.6) * .018, 0); phone.scale.setScalar(mix(.88, 1, kin2));
  phone.rotation.set(mix(mix(.16, -.04, turn), 0, push), mix(mix(.62, -.3, turn), 0, push), mix(mix(-.1, .045, turn), 0, push));
  const a = mix(-.32, .26, turn), d = mix(4.35, 3.75, turn);
  const cp = V(Math.sin(a) * d, .32, Math.cos(a) * d).lerp(V(0, .05, .9), push);
  lookCam(cp, V(0, -.34, 0).lerp(V(0, .05, 0), push));
  drawUI(4850.28 * E.out(lin(t, .35, 1.9)), E.inOut(lin(t, 1.0, 2.6)));
  const targets = [V(-.56, .66, .55), V(.6, .4, .45), V(-.62, -.1, .62), V(.57, -.46, .52), V(-.38, 1.02, .28), V(.48, .95, .32)];
  const fade = 1 - lin(t, 3.1, 3.6); phone.updateMatrixWorld(true);
  chips.forEach((c, i) => {
    const ts = .95 + i * .17, k = E.outExpo(lin(t, ts, ts + 1.2));
    c.visible = k > 0;
    const from = phone.localToWorld(V((i % 2 ? .16 : -.16), .5 - i * .17, .07));
    c.position.copy(from.lerp(targets[i], k)); c.position.y += Math.sin(t * 1.7 + i) * .025;
    c.scale.setScalar(mix(.25, .92, k)); billboard(c); c.material.opacity = k * fade;
  });
  const bt = [V(-.75, -.75, .35), V(.78, .1, .2), V(.72, -1.0, .5), V(-.8, .25, .15)];
  bits.forEach((b, i) => {
    const ts = 1.3 + i * .2, k = E.outExpo(lin(t, ts, ts + 1.3)); b.visible = k > 0;
    b.position.copy(V(0, 0, .05).lerp(bt[i], k)); b.scale.setScalar(mix(.2, .85, k) * (1 - push));
    b.rotation.set(t * 1.1 + i, t * .8 + i * 2, 0);
  });
  rim.position.set(-2.5, 2, -1.5); rim.intensity = 50; fill.position.set(2.5, -1, 3); fill.intensity = 22; key.intensity = 2.6;
  bloom.strength = .5; bloom.threshold = .88; screenMat.emissiveIntensity = .82;
  kin(T.t2, T0, 4.75, 7.35);
}
function scene3(T0) {
  const t = T0 - 8;
  setBg(0x1e033d, 0x05000b, 0x7b22e0, .55, .5, .56, 1);
  dust.material.uniforms.uOp.value = 1;
  tunnel.visible = true; card.visible = true; ringA.visible = ringB.visible = true;
  tItems.forEach(({ obj, type, spin, ph }) => { if (type === 6) billboard(obj); else obj.rotation.set(spin.x * t + ph, spin.y * t + ph, spin.z * t); });
  const ci = E.outExpo(lin(t, .1, 1.3));
  card.position.set(0, .12, 0); card.scale.setScalar(.88 * mix(.4, 1, ci));
  card.rotation.set(.22 + Math.sin(t * .9) * .1, -2.2 + 1.9 * Math.tanh(t * .9) * 2.2 + Math.sin(t*.8)*.25, .12 + Math.sin(t * .7) * .05);
  ringA.position.copy(card.position); ringA.rotation.set(1.2 + Math.sin(t * .6) * .15, t * .45, .3); ringA.scale.setScalar(mix(.3, .85, ci));
  ringB.position.copy(card.position); ringB.rotation.set(.5, -.6 + t * .2, t * .35); ringB.scale.setScalar(mix(.3, .85, E.outExpo(lin(t, .3, 1.6))));
  const z = mix(13, 3.45, E.out(lin(t, 0, 3.7)));
  lookCam(V(Math.sin(t * .8) * .3, .12 + Math.cos(t * .6) * .1, z), V(0, -.28, 0), Math.sin(t * 1.1) * .07);
  glowA.visible = true; glowA.position.set(0, .1, -2.5); glowA.scale.setScalar(4); glowA.material.opacity = .35;
  rim.position.set(-2, 2, -1); rim.intensity = 70; fill.position.set(2, -1.5, 2.5); fill.intensity = 40; key.intensity = 2.2;
  bloom.strength = 1.0; bloom.threshold = .8;
  kin(T.t3a, T0, 8.55, 11.45); kin(T.t3b, T0, 9.25, 11.5); kin(T.t3c, T0, 9.95, 11.55);
}
function scene4(T0) {
  const t = T0 - 12, k = E.outExpo(lin(t, 0, 1.5)), b = lin(t, 1.8, 3.0), hit = t >= 1.8;
  const beat = hit ? Math.exp(-((T0 % .5)) * 9) : 0;
  setBg(0x4a0f96, 0x0e0120, 0xb67aff, .5 + (hit ? (1 - b) * .6 : 0) + beat * .2, .5, .55, 1);
  dust.material.uniforms.uOp.value = 1;
  phone.visible = card.visible = ringA.visible = ringB.visible = true;
  const bob = Math.sin(t * 1.4) * .02;
  phone.position.copy(V(-2.8, .25, -.6).lerp(V(-.3, .1 + bob, 0), k)); phone.scale.setScalar(.95);
  phone.rotation.set(-.05, mix(1.3, .34, k) + Math.sin(t * .7) * .04, mix(.3, .02, k));
  card.position.copy(V(2.8, -.9, .7).lerp(V(.36, -.44 - bob, .55), k)); card.scale.setScalar(.6);
  card.rotation.set(mix(-1, -.16, k), mix(-3.6, -.5, k) + Math.sin(t * .9) * .05, mix(.9, .15, k));
  chips.forEach((c, i) => {
    c.visible = true; const ang = i / 6 * Math.PI * 2 + t * .38 + (1 - k) * 2, R = mix(3.2, 1.08, k);
    c.position.set(Math.cos(ang) * R, (i % 2 ? .58 : -.38) + Math.sin(ang * 2 + t) * .12, Math.sin(ang) * R * .55 + .25);
    c.scale.setScalar(.78); billboard(c); c.material.opacity = k * (.35 + .65 * (Math.sin(ang) * .5 + .5));
  });
  ringA.position.set(0, -.05, 0); ringA.rotation.set(1.35, .15, t * .5); ringA.scale.setScalar(mix(.4, 1.25, k) * (1 + beat * .02));
  ringB.position.set(0, -.05, 0); ringB.rotation.set(1.2, -.25, -t * .3); ringB.scale.setScalar(mix(.4, 1.3, k));
  glowA.visible = true; glowA.position.set(0, 0, -1.4); glowA.scale.setScalar(4.5 + beat * .6); glowA.material.opacity = .6 + beat * .2;
  if (hit && b < 1) {
    shock.visible = true; shock.position.set(0, 0, .2); shock.rotation.set(0, 0, 0); shock.scale.setScalar(mix(.3, 6, E.outExpo(b))); shock.material.opacity = (1 - b) * (1 - b);
    flash.visible = true; flash.position.set(0, 0, .6); flash.scale.setScalar(mix(.6, 4.5, E.outExpo(b))); flash.material.opacity = .4 * Math.pow(1 - b, 3);
    burst.visible = true; burst.position.set(0, 0, .3); burst.material.uniforms.uProg.value = E.outExpo(b); burst.material.uniforms.uOp.value = Math.pow(1 - b, .8);
  }
  const shake = hit ? Math.exp(-(t - 1.8) * 6) * .05 : 0;
  const a = mix(.3, -.14, E.inOut(lin(t, 0, 4))), d = mix(4.7, 4.15, E.inOut(lin(t, 0, 4)));
  lookCam(V(Math.sin(a) * d + Math.sin(t * 50) * shake, .3 + Math.cos(t * 43) * shake, Math.cos(a) * d), V(0, -.36, 0), Math.sin(t * .6) * .03);
  rim.position.set(-2, 2, -1); rim.intensity = 70; fill.position.set(2.5, -1, 3); fill.intensity = 35; key.intensity = 2.4;
  bloom.strength = .6 + (hit ? (1 - b) * .4 : 0); bloom.threshold = .88; screenMat.emissiveIntensity = .62;
  kin(T.t4, T0, 13.85, 15.45, { stag: .06 });
}
function scene5(T0) {
  const t = T0 - 16, k = E.outExpo(lin(t, .25, 1.8));
  setBg(0x14012a, 0x050009, 0x7a1fd0, E.out(lin(t, .1, 1.6)) * .95, .5, .6, 1);
  dust.material.uniforms.uOp.value = .5 * E.out(lin(t, 0, 1));
  glowA.visible = true; glowA.position.set(0, .38, -1.2); glowA.scale.setScalar(mix(1, 3.4, k)); glowA.material.opacity = .3 * k;
  logo.visible = true;
  const idle = t > 1.8 ? Math.sin((t - 1.8) * 1.3) * .05 : 0;
  logo.position.set(0, .4, mix(-2.4, 0, k)); logo.rotation.set(mix(.4, 0, k), mix(-1.0, 0, k) + idle, 0);
  logo.scale.set(LS * mix(.75, 1, k), -LS * mix(.75, 1, k), LS * mix(.75, 1, k));
  logoFace.opacity = logoSide.opacity = clamp(k * 1.4);
  sweep.position.set(mix(-2.4, 2.4, E.inOut(lin(t, 1.2, 2.8))), .7, .9); sweep.intensity = 14 * Math.sin(Math.PI * lin(t, 1.2, 2.8));
  lookCam(V(0, 0, mix(5.5, 5.05, E.out(lin(t, 0, 4)))), V(0, 0, 0));
  rim.position.set(-2, 1.5, -1); rim.intensity = 55; fill.position.set(2, -1, 2.5); fill.intensity = 25; key.intensity = 2.0;
  bloom.strength = .22; bloom.threshold = .95;
  kin(T.t5k, T0, 17.2, 99, { stag: .0, dy: 30 }); kin(T.t5, T0, 17.55, 99, { stag: .09 });
  line.style.width = (E.inOut(lin(T0, 18.2, 19.2)) * 520).toFixed(1) + 'px';
}
function overlay(t) {
  const segs = [ // [rise start, peak, fall end, color, peak opacity]
    [3.5, 4.0, 4.55, '#820ad1', 1], [7.55, 8.0, 8.45, '#f3ecff', 1], [11.72, 12.0, 12.35, '#d9b8ff', .9],
    [13.74, 13.8, 14.15, '#efe2ff', .3], [15.45, 16.0, 16.6, '#06000c', 1]];
  let op = 0, col = '#000';
  for (const [a, p, b, c, m] of segs) { if (t >= a && t <= b) { const v = t < p ? E.in(lin(t, a, p)) : 1 - E.out(lin(t, p, b)); if (v * m > op) { op = v * m; col = c; } } }
  if (t < .25) { op = Math.max(op, 1 - lin(t, 0, .25)); col = '#000'; }
  fx.style.background = col; fx.style.opacity = op.toFixed(3);
}
window.seek = (t) => {
  allObjs.forEach(o => (o.visible = false));
  [T.t1, T.t2, T.t3a, T.t3b, T.t3c, T.t4, T.t5k, T.t5].forEach(el => el._w.forEach(w => (w.style.opacity = 0)));
  line.style.width = '0px'; sweep.intensity = 0;
  dust.material.uniforms.uTime.value = t; fin.uniforms.uTime.value = t; bgMat.uniforms.uT.value = t;
  if (t < 4) scene1(t); else if (t < 8) scene2(t); else if (t < 12) scene3(t); else if (t < 16) scene4(t); else scene5(t);
  overlay(t);
  [...chips, ...tItems.filter(i => i.type === 6).map(i => i.obj)].forEach(billboard);
  camera.updateMatrixWorld(true);
  composer.render();
};
window.seek(0);
window.ready = true;
