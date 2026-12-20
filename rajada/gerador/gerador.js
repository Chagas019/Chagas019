// Gerador das artes da Rajada (não entra no site): rótulos da lata, adesivos e fotos renderizadas da lata 3D.
// Rodado pelo Playwright (gerador/roda.cjs), que chama as funções em window e grava os arquivos em public/.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { estudio } from '../src/gl/estudio.js';
import { orvalho } from '../src/gl/orvalho.js';
import { montaLata } from '../src/gl/lata.js';

const TINTA = '#16110f', AMARELO = '#ffe14a', LARANJA = '#ff4a1c', ROSA = '#ff2e88', LIMA = '#c8f31d';
// por sabor: a tinta das letras (o fundo da lata é o metal pintado, a "pintura" do config) e o acento
export const TIPOS = {
  tradicional: { tinta: '#ffffff', acento: AMARELO, nome: 'ORIGINAL', pintura: LARANJA },
  cafe: { tinta: TINTA, acento: LARANJA, nome: 'ZERO AÇÚCAR', pintura: '#d9dbe0' },
  guarana: { tinta: '#ffffff', acento: AMARELO, nome: 'TROPICAL', pintura: ROSA },
};

const carrega = (src) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

async function fontes() {
  for (const p of [500, 700, 800, 900]) {
    const f = new FontFace('Jost', `url(./jost-latin-${p}-normal.woff)`, { weight: String(p) });
    document.fonts.add(await f.load());
  }
}
function apara(c) {
  const g = c.getContext('2d', { willReadFrequently: true }); const { data } = g.getImageData(0, 0, c.width, c.height);
  let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (data[(y * c.width + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const k = tela(x1 - x0 + 1, y1 - y0 + 1); k.getContext('2d').drawImage(c, -x0, -y0); return k;
}
function silhueta(src, cor) {
  const k = tela(src.width, src.height), g = k.getContext('2d');
  g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = cor; g.fillRect(0, 0, k.width, k.height); return k;
}
function comBorda(g, src, x, y, w, h, cor, r, passos = 32) {
  const s = silhueta(src, cor);
  for (let a = 0; a < passos; a++) { const t = a / passos * Math.PI * 2; g.drawImage(s, x + Math.cos(t) * r, y + Math.sin(t) * r, w, h); }
}
let LETREIRO;
async function letreiro() {
  const txt = await (await fetch('/src/marca/letreiro.svg')).text();
  const doc = new DOMParser().parseFromString(txt, 'image/svg+xml');
  const vb = doc.documentElement.getAttribute('viewBox').split(' ').map(Number);
  LETREIRO = { p: new Path2D(doc.querySelector('path').getAttribute('d')), w: vb[2], h: vb[3] };
}
function espacado(g, s, cx, y, esp) {
  const w = [...s].reduce((a, ch) => a + g.measureText(ch).width + esp, -esp);
  let x = cx - w / 2; g.textAlign = 'left';
  for (const ch of s) { g.fillText(ch, x, y); x += g.measureText(ch).width + esp; }
}
const circulo = (g, x, y, r, cor) => { g.fillStyle = cor; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
function texto(g, s, x, y, tam, cor, peso = 900, esp = 0) { g.fillStyle = cor; g.font = `${peso} ${tam}px Jost`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (esp) { g.textBaseline = 'top'; espacado(g, s, x, y - tam * 0.5, esp); } else g.fillText(s, x, y); }

// --- o mascote: o Raio, um raio com cara (olhos, boca e um tênis) ---
function caminhoRaio(g, w, h) {
  g.beginPath(); g.moveTo(w * 0.62, 0); g.lineTo(w * 0.08, h * 0.58); g.lineTo(w * 0.44, h * 0.58); g.lineTo(w * 0.28, h); g.lineTo(w * 0.94, h * 0.36); g.lineTo(w * 0.56, h * 0.36); g.lineTo(w * 0.8, 0); g.closePath();
}
function raio(g, w, h, cor, fio, { cara = false, pisca = false, contorno = true } = {}) {
  caminhoRaio(g, w, h); g.fillStyle = cor; g.fill();
  if (contorno) { g.lineWidth = w * 0.045; g.strokeStyle = fio; g.lineJoin = 'round'; g.stroke(); }
  if (!cara) return;
  const ex = w * 0.5, ey = h * 0.4, r = w * 0.07;
  // olhos
  circulo(g, ex - w * 0.1, ey, r, '#fff'); circulo(g, ex - w * 0.1 + r * 0.25, ey + r * 0.1, r * 0.55, TINTA);
  if (pisca) { g.strokeStyle = TINTA; g.lineWidth = w * 0.03; g.lineCap = 'round'; g.beginPath(); g.moveTo(ex + w * 0.04, ey); g.lineTo(ex + w * 0.16, ey - r * 0.3); g.stroke(); }
  else { circulo(g, ex + w * 0.1, ey, r, '#fff'); circulo(g, ex + w * 0.1 + r * 0.25, ey + r * 0.1, r * 0.55, TINTA); }
  // boca
  g.strokeStyle = TINTA; g.lineWidth = w * 0.03; g.lineCap = 'round';
  g.beginPath(); g.arc(ex, ey + h * 0.06, w * 0.09, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
}

// --- rótulo: 4096×2048, transparente onde aparece o metal pintado (a "pintura" do sabor), a frente em x = 0,5 ---
function rotulo(id) {
  const T = TIPOS[id], W = 4096, H = 2048;
  const c = tela(W, H), g = c.getContext('2d');
  // riscos de velocidade, em volta da lata toda
  g.fillStyle = T.tinta;
  const riscos = [[0.16, 0.012], [0.2, 0.006], [0.75, 0.02], [0.8, 0.008], [0.83, 0.004]];
  for (const [y, e] of riscos) g.fillRect(0, H * y, W, H * e);
  // faixa do acento no pé, com o texto vazado
  g.fillStyle = T.acento; g.fillRect(0, H * 0.88, W, H * 0.07);
  g.globalCompositeOperation = 'destination-out';
  g.font = `800 ${H * 0.034}px Jost`; g.textBaseline = 'middle'; g.textAlign = 'left';
  for (let k = 0; k < 3; k++) g.fillText('ENERGÉTICO  ·  355 ML  ·  TOMA E VAI', k * W / 3 + 120, H * 0.917);
  g.globalCompositeOperation = 'source-over';
  for (const cx of [W * 0.5, 0, W]) frente(g, cx, H, T);
  // letras miúdas atrás
  g.fillStyle = T.tinta; g.font = `700 ${H * 0.026}px Jost`; g.textAlign = 'left'; g.textBaseline = 'top';
  ['Bebida energética gaseificada.', 'Sirva gelada.', 'Marca fictícia.'].forEach((l, i) => g.fillText(l, W * 0.5 + 1050, H * 0.3 + i * H * 0.04));
  return c;
}
function frente(g, cx, H, T) {
  // o Raio num círculo de acento, acima do nome
  const r = 230, cy = H * 0.34;
  circulo(g, cx, cy, r, T.acento);
  g.save(); g.translate(cx - r * 0.62, cy - r * 0.82); raio(g, r * 1.24, r * 1.64, T.tinta === TINTA ? LARANJA : '#fff', TINTA, { cara: true }); g.restore();
  // nome inclinado, na tinta do sabor
  const lw = 1380, s = lw / LETREIRO.w, th = LETREIRO.h * s;
  g.save(); g.translate(cx - lw / 2, cy + r + 40); g.scale(s, s); g.fillStyle = T.tinta; g.fill(LETREIRO.p); g.restore();
  g.fillStyle = T.tinta; g.font = `800 ${H * 0.054}px Jost`; g.textBaseline = 'top';
  espacado(g, T.nome, cx, cy + r + 40 + th + 34, 20);
}

// --- curvas de nível da demo trocadas por metal escovado ---
function escovado() {
  const c = tela(2048, 1024), g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.12})`; g.fillRect(0, Math.random() * 1024, 2048, Math.random() * 2.2); }
  return c;
}

// --- adesivos: tintas chapadas e a borda branca de recorte ---
function adesivo(w, h, desenha, borda = 14) {
  const arte = tela(w, h), ag = arte.getContext('2d');
  desenha(ag, w, h);
  const out = tela(w + borda * 2 + 8, h + borda * 2 + 8), g = out.getContext('2d');
  comBorda(g, arte, borda + 4, borda + 4, w, h, '#fff', borda);
  g.drawImage(arte, borda + 4, borda + 4);
  return apara(out);
}
function estrela(g, w, h, cor, pontas = 14) {
  g.save(); g.translate(w / 2, h / 2); g.beginPath();
  for (let i = 0; i < pontas * 2; i++) { const a = i / (pontas * 2) * Math.PI * 2, r = (i % 2 ? 0.36 : 0.5) * w; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  g.closePath(); g.fillStyle = cor; g.fill(); g.restore();
}
function cubo(g, w, h) {
  g.save(); g.translate(w / 2, h / 2); g.rotate(0.18);
  const s = w * 0.36, r = w * 0.08;
  g.fillStyle = '#bfe4f7'; g.beginPath(); g.roundRect(-s, -s, s * 2, s * 2, r); g.fill();
  g.fillStyle = '#e9f7ff'; g.beginPath(); g.roundRect(-s * 0.78, -s * 0.8, s * 1.1, s * 0.5, r * 0.6); g.fill();
  g.fillStyle = '#8ec8e8'; g.beginPath(); g.roundRect(s * 0.2, s * 0.25, s * 0.6, s * 0.5, r * 0.6); g.fill();
  g.restore();
}
function pilula(g, w, h, fundo, l1, c1, l2, c2) {
  g.fillStyle = fundo; g.beginPath(); g.roundRect(0, 0, w, h, 30); g.fill();
  texto(g, l1, w / 2, h * 0.34, h * 0.24, c1, 800, 6); texto(g, l2, w / 2, h * 0.68, h * 0.4, c2);
}

function adesivos() {
  const A = {};
  A['hero/mascote'] = adesivo(260, 340, (g, w, h) => raio(g, w, h, AMARELO, TINTA, { cara: true }));
  A['hero/mascote-esq'] = adesivo(260, 340, (g, w, h) => { g.translate(w, 0); g.scale(-1, 1); raio(g, w, h, LIMA, TINTA, { cara: true, pisca: true }); });
  A['hero/sol'] = adesivo(320, 320, (g, w, h) => { estrela(g, w, h, AMARELO); texto(g, 'VAI!', w / 2, h / 2 + 4, 92, LARANJA); });
  A['hero/zap'] = adesivo(320, 320, (g, w, h) => { circulo(g, w / 2, h / 2, w / 2, ROSA); circulo(g, w / 2, h / 2, w * 0.42, '#d81e72'); texto(g, 'ZAP', w / 2, h / 2 + 4, 110, '#fff'); });
  A['hero/toma'] = adesivo(400, 170, (g, w, h) => pilula(g, w, h, LARANJA, 'TOMA', AMARELO, 'E VAI', '#fff'));
  A['hero/gelo'] = adesivo(320, 320, (g, w, h) => cubo(g, w, h));
  A['hero/raio'] = adesivo(240, 340, (g, w, h) => raio(g, w, h, LARANJA, TINTA));
  A['hero/lata'] = adesivo(380, 210, (g, w, h) => pilula(g, w, h, TINTA, 'GELADA', LIMA, '355 ML', '#fff'));
  // sabores (quadrados 400 × 400: o círculo pode)
  const SAB = { tradicional: [LARANJA, '#c9330c', 'ORIGINAL'], cafe: ['#e6e7ea', '#b9bcc4', 'ZERO'], guarana: [ROSA, '#c81466', 'TROPICAL'] };
  for (const [id, [c1, c2, nome]] of Object.entries(SAB)) {
    A[`sabor-${id}`] = quadro(400, adesivo(352, 352, (g, w, h) => {
      circulo(g, w / 2, h / 2, w / 2, c1); circulo(g, w / 2, h / 2, w * 0.43, c2);
      g.save(); g.translate(w * 0.34, h * 0.1); raio(g, w * 0.32, h * 0.44, id === 'cafe' ? LARANJA : AMARELO, TINTA, { cara: true }); g.restore();
      texto(g, nome, w / 2, h * 0.72, nome.length > 5 ? 52 : 76, id === 'cafe' ? TINTA : '#fff');
    }, 18));
  }
  // perguntas: o Raio reagindo, com uma etiqueta
  const etiqueta = (tag, cor, corRaio, opc, extra) => adesivo(300, 300, (g, w, h) => {
    g.save(); g.translate(w * 0.28, h * 0.02); raio(g, w * 0.44, h * 0.62, corRaio, TINTA, { cara: true, ...opc }); g.restore();
    extra?.(g, w, h);
    g.fillStyle = cor; g.beginPath(); g.roundRect(w * 0.08, h * 0.66, w * 0.84, h * 0.24, 40); g.fill();
    texto(g, tag, w / 2, h * 0.785, 40, cor === AMARELO || cor === LIMA ? TINTA : '#fff');
  });
  A['perguntas/assinatura'] = etiqueta('TODO MÊS', LARANJA, AMARELO, {}, (g, w) => { g.fillStyle = '#c98a3a'; g.fillRect(w * 0.06, w * 0.38, w * 0.26, w * 0.22); g.fillStyle = '#a86e28'; g.fillRect(w * 0.06, w * 0.38, w * 0.26, w * 0.05); });
  A['perguntas/firma'] = etiqueta('EQUIPE', TINTA, LIMA, { pisca: true }, (g, w) => { g.fillStyle = TINTA; g.beginPath(); g.roundRect(w * 0.66, w * 0.3, w * 0.26, w * 0.2, 8); g.fill(); g.fillRect(w * 0.74, w * 0.26, w * 0.1, w * 0.05); });
  A['perguntas/cafeina'] = etiqueta('CAFEÍNA', ROSA, AMARELO, {}, (g, w) => { g.save(); g.translate(w * 0.72, w * 0.04); raio(g, w * 0.18, w * 0.26, LARANJA, TINTA); g.restore(); g.save(); g.translate(w * 0.06, w * 0.2); raio(g, w * 0.14, w * 0.2, LIMA, TINTA); g.restore(); });
  A['perguntas/asas'] = etiqueta('DECOLOU', AMARELO, LARANJA, { pisca: true }, (g, w) => { g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) g.fillRect(w * (0.04 + i * 0.02), w * (0.14 + i * 0.1), w * 0.2, w * 0.035); });
  // clube
  A['clube'] = quadro(420, adesivo(380, 380, (g, w, h) => {
    circulo(g, w / 2, h / 2, w / 2, TINTA); circulo(g, w / 2, h / 2, w * 0.34, LARANJA);
    g.save(); g.translate(w * 0.38, h * 0.26); raio(g, w * 0.26, h * 0.4, AMARELO, TINTA, { cara: true }); g.restore();
    g.save(); g.translate(w / 2, h / 2); g.fillStyle = '#fff'; g.font = '800 40px Jost'; g.textAlign = 'center';
    const r = w * 0.405, s = 'CLUBE DA RAJADA', larg = [...s].map((ch) => g.measureText(ch).width + 4);
    let a = -larg.reduce((x, y) => x + y, 0) / r / 2;
    [...s].forEach((ch, i) => { g.save(); g.rotate(a + larg[i] / r / 2); g.fillText(ch, 0, -r + 14); g.restore(); a += larg[i] / r; });
    g.restore();
    texto(g, 'DESDE A 1ª LATA', w / 2, h * 0.9, 24, LIMA, 800, 3);
  }, 16));
  return A;
}
function quadro(lado, src) {
  const c = tela(lado, lado), g = c.getContext('2d'); const s = Math.min(lado / src.width, lado / src.height);
  g.drawImage(src, (lado - src.width * s) / 2, (lado - src.height * s) / 2, src.width * s, src.height * s); return c;
}

const paraWebp = (c, q = 0.9) => c.toDataURL('image/webp', q);
function reduz(c, w, h) { const k = tela(w, h); const g = k.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h); return k; }

window.artes = async () => {
  await fontes(); await letreiro();
  const out = {};
  for (const id of Object.keys(TIPOS)) { const r = rotulo(id); out[`3d/rotulo-${id}.webp`] = paraWebp(r, 0.92); out[`3d/rotulo-${id}-m.webp`] = paraWebp(reduz(r, 2048, 1024), 0.9); }
  out['3d/contornos.webp'] = paraWebp(escovado(), 0.9);
  const A = adesivos();
  for (const [n, c] of Object.entries(A)) out[n === 'clube' ? 'img/clube.webp' : `img/adesivos/${n}.webp`] = paraWebp(c, 0.92);
  out.medidas = Object.fromEntries(Object.entries(A).map(([n, c]) => [n, [c.width, c.height]]));
  return out;
};

// --- fotos da lata 3D, com os rótulos novos ---
window.fotos = async (pedidos) => {
  await fontes();
  const W = 1600, H = 1600;
  const canvas = tela(W, H); document.body.append(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setClearColor(0, 0); renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
  const cena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(16, 1, 1, 100); cam.position.set(0, 0, 9.5);
  const env = estudio(renderer);
  const l1 = new THREE.DirectionalLight(0xfff4e2, 1.5); l1.position.set(-4, 6, 8); cena.add(l1);
  const l2 = new THREE.DirectionalLight(0xffffff, 1.3); l2.position.set(7, 2, -5); cena.add(l2);
  cena.add(new THREE.HemisphereLight(0xffffff, 0x223355, 0.6));
  const gl = new GLTFLoader(); gl.setMeshoptDecoder(MeshoptDecoder);
  const tl = new THREE.TextureLoader();
  const tex = async (n, cor = true) => { const t = await tl.loadAsync(`/3d/${n}.webp?v=${Date.now()}`); if (cor) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; return t; };
  const contornos = await tex('contornos', false);
  const gotas = orvalho(renderer, { largura: 2048, quantas: 1 });
  const rot = {}; for (const id of Object.keys(TIPOS)) rot[id] = await tex(`rotulo-${id}`);
  const modelo = await gl.loadAsync('/3d/lata.json');
  const latas = [];
  const novaLata = () => { const l = montaLata({ scene: modelo.scene.clone(true) }, { env, contornos, gotas }); cena.add(l.base); latas.push(l); return l; };
  const out = {};
  for (const p of pedidos) {
    for (const l of latas) cena.remove(l.base); latas.length = 0;
    for (const item of p.latas) {
      const l = novaLata();
      l.u.tA.value = rot[item.id]; l.u.tB.value = rot[item.id]; l.u.uPA.value.set(TIPOS[item.id].pintura); l.u.uPB.value.set(TIPOS[item.id].pintura); l.u.uTroca.value = 0; l.u.uAgua.value = p.agua ?? 1;
      l.base.position.set(...(item.pos || [0, 0, 0])); l.base.rotation.set(...(item.rot || [0, 0, 0])); l.giro.rotation.y = item.giro ?? 0;
      l.base.scale.setScalar(item.escala ?? 1);
      l.base.updateMatrixWorld(true);
    }
    cam.fov = p.fov ?? 16; cam.aspect = p.w / p.h; cam.updateProjectionMatrix();
    renderer.setSize(p.w, p.h, false);
    renderer.render(cena, cam);
    out[p.nome] = canvas.toDataURL('image/png');
  }
  return out;
};
