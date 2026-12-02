import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import * as UI from './ui.js';

const W = 1080, H = 1920;
for (const w of ['700','600','500']) await document.fonts.load(`${w} 80px "Inter Display"`);
// ---------- utilidades de tempo ----------
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const rm = (t, a, b) => cl((t - a) / (b - a));
const mix = (a, b, k) => a + (b - a) * k;
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const eo = x => 1 - Math.pow(1 - x, 3);
const eo5 = x => 1 - Math.pow(1 - x, 5);
const ei = x => x * x * x;
const back = x => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const win = (t, a, b, fi = .3, fo = .3) => rm(t, a, a + fi) * (1 - rm(t, b - fo, b));
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const R = rng(20261202);
const rr = (a, b) => a + (b - a) * R();

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').prepend(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, W / H, 0.1, 500);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;

const tex = (c, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// ---------- fundo (gradiente + brilho) ----------
const bgMat = new THREE.ShaderMaterial({
  uniforms: { uTop: { value: new THREE.Color() }, uBot: { value: new THREE.Color() }, uGlow: { value: new THREE.Color('#ec7000') },
    uGlowPos: { value: new THREE.Vector2(.5, .5) }, uGlowAmt: { value: 0 }, uGlowSize: { value: .45 }, uTime: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.9999,1.0); }`,
  fragmentShader: `uniform vec3 uTop,uBot,uGlow; uniform vec2 uGlowPos; uniform float uGlowAmt,uGlowSize,uTime; varying vec2 vUv;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){ vec3 c=mix(uBot,uTop,smoothstep(0.0,1.0,vUv.y));
      vec2 d=(vUv-uGlowPos)*vec2(0.5625,1.0); float g=exp(-dot(d,d)/(uGlowSize*uGlowSize*0.18));
      c+=uGlow*g*uGlowAmt; c+= (h(vUv*1717.0+uTime)-0.5)/255.0; gl_FragColor=vec4(c,1.0);}`,
  depthWrite: false, depthTest: false
});
const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat);
bg.frustumCulled = false; bg.renderOrder = -1000; scene.add(bg);

// ---------- luzes ----------
const amb = new THREE.AmbientLight('#3a4a8a', 0.25); scene.add(amb);
const key = new THREE.DirectionalLight('#dfe6ff', 2.2); key.position.set(-6, 9, 8);
key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); key.shadow.bias = -0.0004; key.shadow.radius = 6;
scene.add(key);
const rim = new THREE.PointLight('#ff7a10', 60, 40, 1.6); rim.position.set(5, 3, -5); scene.add(rim);
const fill = new THREE.PointLight('#2f5bff', 45, 40, 1.6); fill.position.set(-7, -2, 4); scene.add(fill);
const core = new THREE.PointLight('#ff8a1f', 0, 30, 1.5); scene.add(core);

// ---------- partículas (com bokeh / profundidade de campo) ----------
const N = 2600;
const pPos = new Float32Array(N * 3), pSeed = new Float32Array(N), pCol = new Float32Array(N * 3);
const cA = new THREE.Color('#ff8a1f'), cB = new THREE.Color('#ffffff'), cC = new THREE.Color('#5a7dff');
for (let i = 0; i < N; i++) {
  pPos[i * 3] = rr(-13, 13); pPos[i * 3 + 1] = rr(-16, 16); pPos[i * 3 + 2] = rr(-75, 14);
  pSeed[i] = R();
  const r = R(), c = r < .55 ? cA : r < .8 ? cB : cC;
  pCol[i * 3] = c.r; pCol[i * 3 + 1] = c.g; pCol[i * 3 + 2] = c.b;
}
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
pGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeed, 1));
pGeo.setAttribute('aCol', new THREE.BufferAttribute(pCol, 3));
const pMat = new THREE.ShaderMaterial({
  uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uFocus: { value: 14 }, uSize: { value: 1 }, uPull: { value: 0 } },
  vertexShader: `attribute float aSeed; attribute vec3 aCol; uniform float uTime,uFocus,uSize,uOpacity,uPull; varying vec3 vCol; varying float vA; varying float vBlur;
    void main(){ vec3 p=position; float s=aSeed;
      p.x+=sin(uTime*(0.25+s*0.3)+s*40.0)*0.7; p.z+=cos(uTime*(0.2+s*0.2)+s*17.0)*0.7;
      p.y=mod(p.y+uTime*(0.12+s*0.35)+16.0,32.0)-16.0;
      p.xy*=1.0-uPull*0.85;
      vec4 mv=modelViewMatrix*vec4(p,1.0); float z=-mv.z;
      float dof=abs(z-uFocus)/max(uFocus,1.0);
      vBlur=clamp(dof*1.6,0.0,1.0);
      float sz=(0.035+s*0.05)*uSize*(1.0+vBlur*5.0);
      gl_PointSize=clamp(sz*1100.0/max(z,0.1),1.0,180.0);
      vA=uOpacity*(0.35+0.65*s)/(1.0+vBlur*6.0)*smoothstep(0.2,1.5,z);
      vCol=aCol; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vCol; varying float vA; varying float vBlur;
    void main(){ float d=length(gl_PointCoord-0.5)*2.0; float hard=1.0-smoothstep(0.55,1.0,d); float soft=1.0-smoothstep(0.0,1.0,d);
      float ring=smoothstep(0.7,0.95,d)*(1.0-smoothstep(0.95,1.0,d))*0.6;
      float a=mix(soft*soft, hard*0.55+ring, vBlur)*vA; if(a<0.002) discard; gl_FragColor=vec4(vCol*a*1.6,a);} `,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
});
const particles = new THREE.Points(pGeo, pMat); particles.frustumCulled = false; scene.add(particles);

// ---------- texturas auxiliares ----------
const glowTex = tex(UI.radial([[0, 'rgba(255,255,255,1)'], [0.15, 'rgba(255,200,140,.9)'], [0.4, 'rgba(255,120,20,.35)'], [1, 'rgba(255,90,0,0)']]));
const softTex = tex(UI.radial([[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']]));
const darkTex = tex(UI.radial([[0, 'rgba(0,0,0,.9)'], [0.6, 'rgba(0,0,0,.4)'], [1, 'rgba(0,0,0,0)']]));
const streakTex = tex(UI.streak());
const sprite = (map, color, blending = THREE.AdditiveBlending) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, blending, transparent: true, depthWrite: false, depthTest: true }));
  return s;
};

// ================= CENA 1 — núcleo de luz =================
const g1 = new THREE.Group(); scene.add(g1);
const coreGlow = sprite(glowTex, '#ff7a10'); g1.add(coreGlow);
const coreHot = sprite(softTex, '#fff3e0'); g1.add(coreHot);
const flareH = sprite(streakTex, '#ff9a3a'); g1.add(flareH);
const flareH2 = sprite(streakTex, '#7f9bff'); g1.add(flareH2);

// ================= CENA 2 — smartphone =================
const g2 = new THREE.Group(); scene.add(g2);
function rrShape(w, h, r, hole) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  if (hole) s.holes.push(hole);
  return s;
}
function rrPath(w, h, r) { const p = new THREE.Path(), x = -w / 2, y = -h / 2;
  p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.quadraticCurveTo(x + w, y, x + w, y + r); p.lineTo(x + w, y + h - r); p.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  p.lineTo(x + r, y + h); p.quadraticCurveTo(x, y + h, x, y + h - r); p.lineTo(x, y + r); p.quadraticCurveTo(x, y, x + r, y); return p; }

const phone = new THREE.Group(); g2.add(phone);
const bodyGeo = new THREE.ExtrudeGeometry(rrShape(3.0, 6.2, 0.5), { depth: 0.24, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 5, curveSegments: 24 });
bodyGeo.center();
const bodyMat = new THREE.MeshPhysicalMaterial({ color: '#1c2550', metalness: 0.9, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.08 });
const body = new THREE.Mesh(bodyGeo, bodyMat); body.castShadow = true; phone.add(body);
const scrCanvas = UI.canvas(840, 1800), scrCtx = scrCanvas.getContext('2d');
const scrTex = tex(scrCanvas);
const scrMat = new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ffffff', emissiveMap: scrTex, emissiveIntensity: 0.92, roughness: 0.06, metalness: 0.0, transparent: true, alphaMap: null });
const scrAlpha = UI.canvas(280, 600); { const c = scrAlpha.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, 280, 600); c.fillStyle = '#fff'; UI.rr(c, 0, 0, 280, 600, 31); c.fill(); }
scrMat.alphaMap = tex(scrAlpha, false);
const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 6.0), scrMat); screen.position.z = 0.181; phone.add(screen);
// módulo de câmera traseiro
const bump = new THREE.Mesh(new RoundedBoxGeometry(1.25, 1.25, 0.12, 4, 0.08), new THREE.MeshPhysicalMaterial({ color: '#141a38', metalness: 0.8, roughness: 0.18, clearcoat: 1 }));
bump.position.set(-0.68, 2.25, -0.2); phone.add(bump);
const lensMat = new THREE.MeshPhysicalMaterial({ color: '#05060c', metalness: 0.2, roughness: 0.02, clearcoat: 1 });
[[-0.98, 2.55], [-0.38, 2.55], [-0.98, 1.95]].forEach(([x, y]) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.12, 32), lensMat); l.rotation.x = Math.PI / 2; l.position.set(x, y, -0.29); phone.add(l); });
const btnMat = new THREE.MeshStandardMaterial({ color: '#2a3366', metalness: 0.9, roughness: 0.3 });
[[1.55, 1.6, 0.7], [-1.55, 1.9, 0.45], [-1.55, 1.2, 0.45]].forEach(([x, y, h]) => { const b = new THREE.Mesh(new RoundedBoxGeometry(0.06, h, 0.12, 2, 0.02), btnMat); b.position.set(x, y, 0); phone.add(b); });

// anéis orbitais
const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff8a1f').multiplyScalar(2.2), transparent: true });
const ring1 = new THREE.Mesh(new THREE.TorusGeometry(4.3, 0.014, 8, 256), ringMat); g2.add(ring1);
const ringMat2 = new THREE.MeshBasicMaterial({ color: new THREE.Color('#5a7dff').multiplyScalar(2.0), transparent: true });
const ring2 = new THREE.Mesh(new THREE.TorusGeometry(5.1, 0.01, 8, 256), ringMat2); g2.add(ring2);
const ringDots = [];
for (let i = 0; i < 3; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb060').multiplyScalar(3) })); g2.add(d); ringDots.push(d); }
// piso: poça de luz + sombra suave
const pool = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshBasicMaterial({ map: softTex, color: '#2440c8', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
pool.rotation.x = -Math.PI / 2; pool.position.y = -4.4; g2.add(pool);
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 2.4), new THREE.MeshBasicMaterial({ map: darkTex, transparent: true, depthWrite: false }));
shadow.rotation.x = -Math.PI / 2; shadow.position.y = -4.38; g2.add(shadow);
// cards de interface
const glassCards = [0, 1, 2, 3].map(i => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.56, 1.2), new THREE.MeshBasicMaterial({ map: tex(UI.glassCard(i)), transparent: true, depthWrite: false, side: THREE.DoubleSide, color: new THREE.Color(0.92, 0.92, 0.92) }));
  m.renderOrder = 10; g2.add(m); return m;
});
const glassPos = [[-2.75, 2.35, 1.3], [2.85, 1.05, 1.0], [-2.9, -1.25, 1.5], [2.7, -2.55, 0.8]];

// ================= CENA 3 — movimento =================
const g3 = new THREE.Group(); scene.add(g3);
const els = [];
function addEl(obj, o) { g3.add(obj); els.push(Object.assign({ obj, a0: R() * Math.PI * 2, r: rr(2.5, 6.5), y: rr(-5, 5), spd: rr(0.25, 0.6) * (R() < .5 ? -1 : 1), rx: rr(-1, 1), ry: rr(-1.5, 1.5), ph: R() * 6.28, s: 1, node: true }, o)); }
const CW = 3.4, CH = 2.14;
const cardGeo = new THREE.ExtrudeGeometry(rrShape(CW, CH, 0.2), { depth: 0.025, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2, curveSegments: 16 });
cardGeo.center();
for (let v = 0; v < 3; v++) {
  const t = tex(UI.creditCard(v)); t.repeat.set(1 / CW, 1 / CH); t.offset.set(0.5, 0.5);
  const face = new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.3, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05 });
  const edge = new THREE.MeshStandardMaterial({ color: v === 0 ? '#ffb070' : '#c8d2ff', metalness: 1, roughness: 0.2 });
  const m = new THREE.Mesh(cardGeo, [face, edge]); m.castShadow = true; m.receiveShadow = true;
  addEl(m, { r: [2.6, 3.4, 3.0][v], y: [1.6, -0.6, -2.8][v], a0: v * 2.1, spd: 0.45, s: 1.0, card: true });
}
const mOrange = new THREE.MeshPhysicalMaterial({ color: '#ff6a00', metalness: 0.35, roughness: 0.22, clearcoat: 1, emissive: '#ff4a00', emissiveIntensity: 0.25 });
const mBlue = new THREE.MeshPhysicalMaterial({ color: '#2a52ff', metalness: 0.4, roughness: 0.2, clearcoat: 1, emissive: '#0b1fa0', emissiveIntensity: 0.3 });
const mChrome = new THREE.MeshStandardMaterial({ color: '#e8ecff', metalness: 1, roughness: 0.12 });
const mNavy = new THREE.MeshPhysicalMaterial({ color: '#0a1550', metalness: 0.6, roughness: 0.25, clearcoat: 1 });
for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(rr(0.22, 0.55), 48, 32), [mOrange, mBlue, mChrome][i % 3]); m.castShadow = true; addEl(m, {}); }
for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(rr(0.45, 0.7), 0.13, 24, 64), [mChrome, mOrange][i % 2]); m.castShadow = true; addEl(m, {}); }
for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new RoundedBoxGeometry(0.85, 0.85, 0.85, 4, 0.18), [mBlue, mNavy, mOrange][i % 3]); m.castShadow = true; addEl(m, { s: rr(0.6, 1.1) }); }
const frameSmallGeo = new THREE.ExtrudeGeometry(rrShape(1.4, 1.4, 0.36, rrPath(1.0, 1.0, 0.22)), { depth: 0.14, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3 }); frameSmallGeo.center();
for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(frameSmallGeo, [mOrange, mBlue][i % 2]); addEl(m, {}); }
for (let i = 0; i < 3; i++) { const m = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(rr(0.6, 0.9), 0)), new THREE.LineBasicMaterial({ color: new THREE.Color('#ffffff').multiplyScalar(1.4), transparent: true })); addEl(m, { node: false }); }
const chipTexts = [['R$ 1.250', '#ffffff'], ['+12,4%', '#ff8a1f'], ['Pix', '#ffffff'], ['24h', '#7f9bff'], ['0101', '#ff8a1f'], ['+R$ 350', '#ffffff'], ['%', '#ff8a1f'], ['360°', '#7f9bff']];
chipTexts.forEach(([s, c]) => { const sp = sprite(tex(UI.chip(s, c)), '#ffffff', THREE.NormalBlending); sp.scale.set(1.9, 0.6, 1); sp.renderOrder = 5; addEl(sp, { sprite: true, r: rr(3.5, 7) }); });
// rede de conexões
const nodes = els.filter(e => e.node);
const pairs = []; const nn = nodes.length;
for (let i = 0; i < nn; i++) { pairs.push([i, (i + 1) % nn]); if (i % 2 === 0) pairs.push([i, (i + 5) % nn]); }
const lineGeo = new LineSegmentsGeometry(); const linePos = new Float32Array(pairs.length * 6); lineGeo.setPositions(linePos);
const lineMat = new LineMaterial({ color: 0xff8a1f, linewidth: 2.6, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
lineMat.resolution.set(W, H);
const lines = new LineSegments2(lineGeo, lineMat); lines.frustumCulled = false; g3.add(lines);
const pairDelay = pairs.map(() => R() * 0.7);

// ================= CENA 4 — estrutura =================
const g4 = new THREE.Group(); scene.add(g4);
const NF = 26, SP = 2.4;
const fGeo = new THREE.ExtrudeGeometry(rrShape(6.4, 6.4, 1.6, rrPath(5.2, 5.2, 1.15)), { depth: 0.36, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 4, curveSegments: 24 });
fGeo.center();
const fBlue = new THREE.MeshPhysicalMaterial({ color: '#1f45ff', metalness: 0.45, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06, emissive: '#0a1a90', emissiveIntensity: 0.15 });
const fOr = new THREE.MeshPhysicalMaterial({ color: '#ff6a00', metalness: 0.35, roughness: 0.22, clearcoat: 1, emissive: '#ff5000', emissiveIntensity: 0.25 });
const fNavy = new THREE.MeshPhysicalMaterial({ color: '#0b1660', metalness: 0.7, roughness: 0.25, clearcoat: 1 });
const frames = [];
for (let i = 0; i < NF; i++) {
  const mat = i % 4 === 2 ? fOr : (i % 4 === 0 ? fBlue : (i % 2 ? fNavy : fBlue));
  const m = new THREE.Mesh(fGeo, mat); g4.add(m);
  const dir = new THREE.Vector3(rr(-1, 1), rr(-1, 1), rr(-0.3, 0.6)).normalize();
  frames.push({ m, z: -i * SP, from: dir.multiplyScalar(rr(14, 22)), rf: new THREE.Euler(rr(-2, 2), rr(-2, 2), rr(-2, 2)), ta: 10.5 + i * 0.05 });
}
const endGlow = sprite(glowTex, '#ff7a10'); endGlow.position.set(0, 0, -NF * SP - 6); g4.add(endGlow);
const endHot = sprite(softTex, '#fff2dc'); endHot.position.copy(endGlow.position); g4.add(endHot);
const tl1 = new THREE.PointLight('#ff7a10', 0, 40, 1.4); tl1.position.set(0, 0, -20); g4.add(tl1);
const tl2 = new THREE.PointLight('#ff7a10', 0, 50, 1.4); tl2.position.set(0, 0, -45); g4.add(tl2);
const tl3 = new THREE.PointLight('#5a7dff', 0, 40, 1.4); tl3.position.set(0, 0, 6); g4.add(tl3);
// feixes volumétricos
const beamMat = new THREE.ShaderMaterial({
  uniforms: { uOpacity: { value: 0 }, uColor: { value: new THREE.Color('#ff8a2a') } },
  vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform float uOpacity; uniform vec3 uColor; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
    void main(){ float f=abs(dot(normalize(vN+1e-5),normalize(vV+1e-5))); float a=pow(f,2.5)*pow(vUv.y,1.6)*uOpacity; gl_FragColor=vec4(uColor*a,a);} `,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
});
const beams = [];
for (let i = 0; i < 7; i++) {
  const h = 80, g = new THREE.CylinderGeometry(0.4, rr(3, 6), h, 48, 1, true);
  g.translate(0, -h / 2, 0); g.rotateX(-Math.PI / 2);
  const b = new THREE.Mesh(g, beamMat); b.position.copy(endGlow.position);
  b.userData = { ax: rr(-0.09, 0.09), ay: rr(-0.09, 0.09), ph: R() * 6.28 };
  g4.add(b); beams.push(b);
}

// ================= CENA 5 — assinatura =================
const g5 = new THREE.Group(); scene.add(g5);
const logoImg = new Image(); logoImg.src = './logo.jpg';
await logoImg.decode();
const logoTex = tex(UI.logoCanvas(logoImg));
const LS = 2.5;
const logo = new THREE.Mesh(new THREE.PlaneGeometry(LS, LS), new THREE.MeshBasicMaterial({ map: logoTex, transparent: true, depthWrite: false }));
logo.position.set(0, 0.85, 0); g5.add(logo);
const sheenMat = new THREE.ShaderMaterial({
  uniforms: { uMap: { value: logoTex }, uP: { value: -1 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
  fragmentShader: `uniform sampler2D uMap; uniform float uP; varying vec2 vUv; void main(){ float m=texture2D(uMap,vUv).a; float d=(vUv.x+vUv.y)*0.5-uP; float b=exp(-d*d/0.004)*0.45; gl_FragColor=vec4(vec3(b*m),b*m);} `,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
});
const sheen = new THREE.Mesh(new THREE.PlaneGeometry(LS, LS), sheenMat); sheen.position.z = 0.002; logo.add(sheen);
const logoGlow = sprite(softTex, '#ff7410', THREE.NormalBlending); logoGlow.position.set(0, 0.85, -1.2); g5.add(logoGlow);
const logoShadow = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ map: darkTex, transparent: true, depthWrite: false, opacity: 0.6 }));
logoShadow.position.set(0.05, 0.6, -0.3); g5.add(logoShadow);
const waveGeo = new THREE.ShapeGeometry(rrShape(LS + 0.1, LS + 0.1, 0.42, rrPath(LS + 0.02, LS + 0.02, 0.38)), 24);
const waves = [0, 1].map(() => { const w = new THREE.Mesh(waveGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff8a1f').multiplyScalar(2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); w.position.set(0, 0.85, -0.05); g5.add(w); return w; });

// ---------- pós-processamento ----------
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.setPixelRatio(1); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c=texture2D(tDiffuse,vUv); vec3 x=c.rgb;
    if(!(x.r==x.r)||!(x.g==x.g)||!(x.b==x.b)||x.r>1e4||x.g>1e4||x.b>1e4) x=vec3(0.0); gl_FragColor=vec4(clamp(x,0.0,12.0),1.0);} ` }));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.8, 0.55, 0.82);
composer.addPass(bloom);
composer.addPass(new OutputPass());
const fin = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uCA: { value: 0.004 }, uVig: { value: 0.45 }, uGrain: { value: 0.035 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime,uCA,uVig,uGrain; varying vec2 vUv;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){ vec2 c=vUv-0.5; float d=length(c*vec2(0.5625,1.0)); vec2 off=c*uCA*(0.5+d*2.0);
      vec3 col=vec3(texture2D(tDiffuse,vUv+off).r, texture2D(tDiffuse,vUv).g, texture2D(tDiffuse,vUv-off).b);
      col*=mix(1.0,1.0-uVig,smoothstep(0.18,0.62,d));
      float g=h(vUv*vec2(1080.0,1920.0)+fract(uTime*7.13)*100.0)-0.5; col+=g*uGrain*(0.6+0.4*(1.0-dot(col,vec3(0.33))));
      gl_FragColor=vec4(col,1.0);} `
});
composer.addPass(fin);

// ---------- textos ----------
const TX = [
  { id: 't1', a: 0.85, b: 2.75 }, { id: 't2', a: 4.05, b: 6.8 },
  { id: 't3a', a: 7.45, b: 10.15 }, { id: 't3b', a: 8.5, b: 10.15 },
  { id: 't4', a: 11.15, b: 14.05 }, { id: 't5', a: 15.65, b: 99 }
];
TX.forEach(o => {
  const el = document.getElementById(o.id);
  const words = [];
  const walk = (node, em) => { [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) n.textContent.split(/(\s+)/).filter(Boolean).forEach(w => words.push({ w, em }));
    else walk(n, true);
  }); };
  walk(el, false);
  el.innerHTML = '';
  o.spans = words.map(({ w, em }) => { const s = document.createElement(em ? 'em' : 'span'); s.className = 'w'; s.textContent = w; el.appendChild(s); return s; });
  o.el = el;
});
function updateText(t) {
  TX.forEach(o => {
    let j = 0;
    o.spans.forEach(s => {
      if (!s.textContent.trim()) { s.style.opacity = 0; return; }
      const a = o.a + j * 0.075; j++;
      const ki = eo5(rm(t, a, a + 0.6));
      const ko = eio(rm(t, o.b, o.b + 0.32));
      s.style.opacity = (ki * (1 - ko)).toFixed(3);
      s.style.transform = `translateY(${((1 - ki) * 46 - ko * 26).toFixed(1)}px) scale(${(1 + (1 - ki) * 0.06).toFixed(3)})`;
      s.style.filter = `blur(${((1 - ki) * 16 + ko * 12).toFixed(1)}px)`;
    });
  });
}
const flashEl = document.getElementById('flash'), blackEl = document.getElementById('black');
const pulse = (t, c, up, down, amp) => t < c ? amp * eo(rm(t, c - up, c)) : amp * (1 - eo(rm(t, c, c + down)));

// ---------- cores de fundo por cena ----------
const C = s => new THREE.Color(s);
const BGS = [
  [0, C('#010208'), C('#000003')], [3, C('#071038'), C('#01020c')], [7, C('#0a1650'), C('#020628')],
  [10.5, C('#020718'), C('#000002')], [14.5, C('#08187a'), C('#010520')]
];
const tmpA = new THREE.Color(), tmpB = new THREE.Color();
function bgAt(t) {
  let i = 0; while (i < BGS.length - 1 && t >= BGS[i + 1][0]) i++;
  const cur = BGS[i], nxt = BGS[Math.min(i + 1, BGS.length - 1)];
  const k = i < BGS.length - 1 ? eio(rm(t, nxt[0] - 0.4, nxt[0] + 0.1)) : 0;
  tmpA.copy(cur[1]).lerp(nxt[1], k); tmpB.copy(cur[2]).lerp(nxt[2], k);
  bgMat.uniforms.uTop.value.copy(tmpA); bgMat.uniforms.uBot.value.copy(tmpB);
}

// ---------- render de um instante t ----------
const v3 = new THREE.Vector3(), look = new THREE.Vector3();
window.renderAt = function (t) {
  const s1 = t < 3.05, s2 = t >= 2.95 && t < 7.6, s3 = t >= 6.85 && t < 10.55, s4 = t >= 10.5 && t < 14.52, s5 = t >= 14.5;
  g1.visible = s1; g2.visible = s2; g3.visible = s3; g4.visible = s4; g5.visible = s5;
  bgAt(t); bgMat.uniforms.uTime.value = t;
  pMat.uniforms.uTime.value = t; fin.uniforms.uTime.value = t;
  renderer.toneMapping = s5 ? THREE.NoToneMapping : THREE.NeutralToneMapping;
  let roll = 0, bloomS = 0.7, bloomT = 0.82, fov = 35;
  core.intensity = 0; rim.intensity = 60; fill.intensity = 45; key.intensity = 2.2;
  let glowAmt = 0; bgMat.uniforms.uGlowPos.value.set(0.5, 0.5); bgMat.uniforms.uGlowSize.value = 0.45; bgMat.uniforms.uGlow.value.set('#ec7000');
  pMat.uniforms.uPull.value = 0;

  // ---- CENA 1 ----
  if (s1) {
    const k = eio(rm(t, 0.0, 2.6));
    camera.position.set(Math.sin(t * 0.4) * 0.3, Math.cos(t * 0.3) * 0.2, 16 - 3.2 * k);
    look.set(0, 0, 0);
    const grow = eo(rm(t, 0.25, 2.4)), burst = ei(rm(t, 2.55, 3.02));
    const breathe = 1 + 0.06 * Math.sin(t * 7.0) + 0.03 * Math.sin(t * 13.0);
    const s = (0.15 + 3.2 * grow) * breathe + burst * 16;
    coreGlow.scale.set(s, s, 1); coreGlow.material.opacity = 0.2 + 0.8 * grow;
    const hs = (0.08 + 0.7 * grow) * breathe + burst * 5; coreHot.scale.set(hs, hs, 1); coreHot.material.opacity = grow;
    flareH.scale.set(1 + 12 * grow + burst * 20, 0.16 + 0.06 * grow, 1); flareH.material.opacity = 0.7 * grow;
    flareH2.scale.set(2 + 8 * grow, 0.06, 1); flareH2.position.y = 0.0; flareH2.material.opacity = 0.35 * grow;
    core.intensity = 80 * grow; rim.intensity = 0; fill.intensity = 0; key.intensity = 0.3;
    pMat.uniforms.uOpacity.value = 0.15 + 0.85 * eo(rm(t, 0.3, 2.2));
    pMat.uniforms.uFocus.value = 13;
    glowAmt = 0.25 * grow + burst;
    bloomS = 1.1 + burst * 1.5; bloomT = 0.55;
  }
  // ---- CENA 2 ----
  if (s2) {
    const k = eio(rm(t, 3.0, 7.0));
    const ang = mix(-0.55, 0.32, k), Rr = mix(14.5, 12.2, k);
    camera.position.set(Math.sin(ang) * Rr, mix(1.9, 0.45, k), Math.cos(ang) * Rr);
    look.set(0, mix(0.1, -0.2, k), 0); roll = 0.04 * Math.sin(t * 0.7);
    const ap = eo5(rm(t, 2.95, 4.5)), ex = eio(rm(t, 6.75, 7.45));
    const sc = mix(0.55, 1, ap) * (1 - ex * 0.85);
    phone.scale.setScalar(sc);
    phone.position.set(0, 0.12 * Math.sin(t * 1.6) + ex * 0.3, mix(-5, 0, ap) - ex * 2);
    phone.rotation.set(0.1 + 0.05 * Math.sin(t * 0.9) - ex * 0.5, mix(-2.7, -0.32, ap) + 0.14 * Math.sin((t - 3) * 0.9) + ex * 4.5, 0.04 * Math.sin(t * 0.8));
    UI.drawPhoneScreen(scrCtx, 840, 1800, rm(t, 3.5, 6.4)); scrTex.needsUpdate = true;
    ring1.rotation.set(1.25 + 0.1 * Math.sin(t * .5), 0.2, t * 0.35); ring2.rotation.set(1.05, -0.35, -t * 0.25);
    const rk = eo(rm(t, 3.5, 4.6)) * (1 - ex);
    ring1.scale.setScalar(mix(0.6, 1, rk) + ex * 0.6); ring2.scale.setScalar(mix(0.5, 1, rk) + ex * 0.7);
    ringMat.opacity = rk; ringMat2.opacity = rk * 0.8;
    ringDots.forEach((d, i) => { const a = t * (0.9 + i * 0.3) + i * 2.1, r = i === 1 ? 5.1 : 4.3; v3.set(Math.cos(a) * r, Math.sin(a) * r, 0); v3.applyEuler(i === 1 ? ring2.rotation : ring1.rotation).multiplyScalar(i === 1 ? ring2.scale.x : ring1.scale.x); d.position.copy(v3); d.visible = rk > 0.05; });
    pool.material.opacity = 0.55 * ap * (1 - ex); shadow.material.opacity = 0.85 * ap * (1 - ex);
    shadow.scale.setScalar(sc * (1 - 0.05 * Math.sin(t * 1.6)));
    glassCards.forEach((m, i) => {
      const a = 4.15 + i * 0.32, ki = back(rm(t, a, a + 0.6)), ko = eio(rm(t, 6.6 + i * 0.05, 7.05 + i * 0.05));
      const p = glassPos[i];
      m.position.set(p[0] * (1 + ko * 0.6), p[1] + 0.15 * Math.sin(t * 1.3 + i), p[2] + ko * 2);
      m.quaternion.copy(camera.quaternion); m.rotateY(-0.25 * Math.sign(p[0]) * (1 - ki * 0.5)); m.rotateZ(0.03 * Math.sin(t + i));
      m.scale.setScalar(Math.max(0.001, ki * (1 - ko)));
      m.material.opacity = cl(ki) * (1 - ko);
    });
    rim.position.set(5, 3, -4); rim.intensity = 90; fill.intensity = 50; key.intensity = 2.4;
    pMat.uniforms.uOpacity.value = 0.6; pMat.uniforms.uFocus.value = Rr;
    glowAmt = 0.18; bgMat.uniforms.uGlow.value.set('#2f5bff'); bgMat.uniforms.uGlowPos.value.set(0.5, 0.55);
    bloomS = 0.75; bloomT = 0.8;
  }
  // ---- CENA 3 ----
  if (s3) {
    const kc = eo(rm(t, 7.0, 8.3));
    const ang = 0.32 + (t - 7) * 0.42 + 0.25 * eio(rm(t, 7, 10.5));
    const Rr = mix(12.2, 16.5, kc) - 2.5 * ei(rm(t, 9.8, 10.5));
    camera.position.set(Math.sin(ang) * Rr, mix(0.45, 2.6, eio(rm(t, 7, 10.5))), Math.cos(ang) * Rr);
    look.set(0, 0, 0); roll = 0.08 * Math.sin((t - 7) * 0.9);
    const burst = eo5(rm(t, 6.95, 8.0)), col = ei(rm(t, 9.95, 10.5));
    els.forEach((e, i) => {
      const a = e.a0 + (t - 7) * e.spd;
      const r = e.r * burst * (1 - col);
      e.obj.position.set(Math.cos(a) * r, (e.y + Math.sin(t * 0.8 + e.ph) * 0.35) * burst * (1 - col), Math.sin(a) * r);
      const sc = e.s * (0.25 + 0.75 * burst) * (1 - col * 0.95);
      if (e.sprite) { e.obj.scale.set(1.9 * sc, 0.6 * sc, 1); e.obj.material.opacity = eo(rm(t, 7.2 + i * 0.03, 7.8 + i * 0.03)) * (1 - col); }
      else e.obj.scale.setScalar(sc);
      if (e.card) { e.obj.rotation.set(0.35 * Math.sin(t * 0.7 + e.ph), -a + Math.PI / 2 + 0.6 * Math.sin(t * 0.5 + e.ph), 0.25 * Math.sin(t * 0.6 + e.ph)); }
      else if (!e.sprite) { e.obj.rotation.set(e.rx * t + e.ph, e.ry * t, e.rx * 0.5 * t); }
      if (e.obj.material && e.obj.isLineSegments) e.obj.material.opacity = burst * (1 - col) * 0.6;
    });
    // linhas crescendo entre nós
    pairs.forEach(([i, j], n) => {
      const A = nodes[i].obj.position, B = nodes[j].obj.position;
      const g = eo(rm(t, 8.3 + pairDelay[n], 8.9 + pairDelay[n]));
      linePos.set([A.x, A.y, A.z, mix(A.x, B.x, g), mix(A.y, B.y, g), mix(A.z, B.z, g)], n * 6);
    });
    lineGeo.setPositions(linePos);
    lineMat.opacity = 0.85 * rm(t, 8.3, 8.6) * (1 - col);
    rim.position.set(6, 4, -3); rim.intensity = 110; fill.intensity = 70; key.intensity = 2.6;
    core.position.set(0, 0, 0); core.intensity = 40 * (1 - col);
    pMat.uniforms.uOpacity.value = 0.75; pMat.uniforms.uFocus.value = Rr; pMat.uniforms.uPull.value = col;
    glowAmt = 0.22 + col * 0.8; bgMat.uniforms.uGlowPos.value.set(0.5, 0.5);
    bloomS = 0.8 + col * 1.2; bloomT = 0.78;
  }
  // ---- CENA 4 ----
  if (s4) {
    const camZ = (() => { const k = Math.pow(rm(t, 12.35, 14.5), 2.3); return mix(Math.cos(0.12) * 22 - 6, -NF * SP + 8, k); })();
    if (t < 12.35) {
      const k = eio(rm(t, 10.5, 12.35));
      const a = mix(0.95, 0.12, k), Rr = mix(36, 22, k);
      camera.position.set(Math.sin(a) * Rr, mix(-8, 0.6, k), Math.cos(a) * Rr - 6);
      look.set(0, 0, -14); roll = mix(-0.25, 0, k);
    } else {
      const xy = 1 - eo(rm(t, 12.35, 13.3));
      camera.position.set(Math.sin(0.12) * 22 * xy, 0.6 * xy, camZ);
      look.set(0, 0, mix(-14, camZ - 25, eo(rm(t, 12.35, 13.0)))); roll = (t - 12.35) * 0.55;
    }
    fov = 35 + 14 * ei(rm(t, 13.2, 14.5));
    frames.forEach((f, i) => {
      const k = eo5(rm(t, f.ta, f.ta + 0.95));
      f.m.position.set(f.from.x * (1 - k), f.from.y * (1 - k), f.z + f.from.z * (1 - k));
      f.m.rotation.set(f.rf.x * (1 - k), f.rf.y * (1 - k), f.rf.z * (1 - k) + i * 0.09 + (t - 10.5) * 0.22 * (i % 2 ? 1 : -0.6));
      f.m.scale.setScalar(Math.max(0.001, mix(0.3, 1, k)));
    });
    const kl = eo(rm(t, 10.8, 12.5));
    const gs = 12 + 8 * kl + 45 * ei(rm(t, 14.05, 14.5));
    endGlow.scale.set(gs, gs, 1); endGlow.material.opacity = 0.35 + 0.45 * kl;
    endHot.scale.set(gs * 0.2, gs * 0.2, 1); endHot.material.opacity = 0.8 * kl;
    tl1.intensity = 45 * kl; tl2.intensity = 70 * kl; tl3.intensity = 30;
    beamMat.uniforms.uOpacity.value = 0.09 * kl;
    beams.forEach(b => { b.rotation.set(b.userData.ax + 0.03 * Math.sin(t + b.userData.ph), b.userData.ay + 0.03 * Math.cos(t * 0.8 + b.userData.ph), 0); });
    rim.position.set(8, 6, 4); rim.intensity = 70; fill.position.set(-8, -3, 6); fill.intensity = 60; key.intensity = 1.8;
    pMat.uniforms.uOpacity.value = 0.85; pMat.uniforms.uFocus.value = 10; pMat.uniforms.uSize.value = 1.2;
    glowAmt = 0.1; bloomS = 0.6 + 1.0 * ei(rm(t, 14.0, 14.5)); bloomT = 0.85;
  } else pMat.uniforms.uSize.value = 1;
  // ---- CENA 5 ----
  if (s5) {
    const k = eio(rm(t, 14.5, 18));
    camera.position.set(0.25 * (1 - k), 0.85 + 0.15 * (1 - k), mix(12.4, 10.9, k));
    look.set(0, 0.85, 0); roll = 0;
    const kl = eo5(rm(t, 14.55, 15.9));
    logo.rotation.set(mix(-0.35, 0, kl), mix(0.75, 0, kl), mix(0.08, 0, kl));
    logo.scale.setScalar(mix(0.78, 1, kl)); logo.position.z = mix(-1.5, 0, kl);
    logo.material.opacity = eo(rm(t, 14.55, 15.05));
    sheenMat.uniforms.uP.value = mix(-0.3, 1.3, eio(rm(t, 15.9, 16.9)));
    logoShadow.material.opacity = 0.6 * logo.material.opacity;
    const gk = eo(rm(t, 14.6, 16)) * (0.95 + 0.05 * Math.sin(t * 3));
    logoGlow.scale.set(4.5 + 2.5 * gk, 4.5 + 2.5 * gk, 1); logoGlow.material.opacity = 0.6 * gk;
    waves.forEach((w, i) => { const wk = rm(t, 15.15 + i * 0.35, 16.6 + i * 0.35); w.scale.setScalar(1 + 0.9 * eo(wk)); w.material.opacity = (wk > 0 && wk < 1) ? Math.pow(1 - wk, 2) * 0.8 : 0; });
    pMat.uniforms.uOpacity.value = 0.45; pMat.uniforms.uFocus.value = 11;
    glowAmt = 0.16 * gk; bgMat.uniforms.uGlowPos.value.set(0.5, 0.6); bgMat.uniforms.uGlowSize.value = 0.32;
    bloomS = 0.6; bloomT = 0.92;
  }

  camera.fov = fov; camera.updateProjectionMatrix();
  camera.up.set(0, 1, 0); camera.lookAt(look); camera.rotateZ(roll);
  bgMat.uniforms.uGlowAmt.value = glowAmt;
  // flashes nas transições (sincronizados com os impactos da trilha)
  const fl = Math.max(pulse(t, 3.0, 0.4, 0.55, 0.95), pulse(t, 7.0, 0.25, 0.4, 0.35), pulse(t, 10.5, 0.2, 0.55, 0.9), pulse(t, 14.5, 0.35, 0.75, 1.0));
  flashEl.style.opacity = fl.toFixed(3);
  blackEl.style.opacity = (1 - eo(rm(t, 0, 0.5))).toFixed(3);
  bloom.strength = bloomS; bloom.threshold = bloomT; bloom.radius = 0.6;
  fin.uniforms.uCA.value = 0.003 + 0.01 * fl;
  updateText(t);
  composer.render();
};

await document.fonts.load('700 80px "Inter Display"');
await document.fonts.load('600 40px "Inter Display"');
await document.fonts.load('500 40px "Inter Display"');
window.renderAt(0);
window.READY = true;
