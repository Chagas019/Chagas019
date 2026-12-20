// Gerador das artes da Red Bull (não entra no site): rótulos da lata, adesivos e fotos renderizadas da lata 3D.
// Rodado pelo Playwright (gerador/roda.cjs), que chama as funções em window e grava os arquivos em public/.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { estudio } from '../src/gl/estudio.js';
import { orvalho } from '../src/gl/orvalho.js';
import { montaLata } from '../src/gl/lata.js';

const AZUL = '#1b2a78', VERMELHO = '#d6103a', SOL = '#f7c600';
export const TIPOS = {
  tradicional: { cor: '#1b2a78', escuro: '#0e1747', nome: 'ENERGY DRINK', texto: VERMELHO },
  cafe: { cor: '#2f86d6', escuro: '#164d86', nome: 'SUGARFREE', texto: VERMELHO },
  guarana: { cor: '#f2b705', escuro: '#b37f00', nome: 'TROPICAL EDITION', texto: VERMELHO },
};

const carrega = (src) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

async function fontes() {
  for (const p of [500, 700, 800, 900]) {
    const f = new FontFace('Jost', `url(./jost-latin-${p}-normal.woff)`, { weight: String(p) });
    document.fonts.add(await f.load());
  }
}

// --- o logo enviado, sem o fundo branco ---
let LOGO;
async function logo() {
  const img = await carrega('./logo.jpg');
  const c = tela(img.width, img.height), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const m = Math.min(p[i], p[i + 1], p[i + 2]);
    if (m > 232) p[i + 3] = 0; else if (m > 190) p[i + 3] = Math.round(255 * (232 - m) / 42);
  }
  g.putImageData(d, 0, 0);
  const corta = (x, y, w, h, semAmarelo = false) => {
    const k = tela(w, h), kg = k.getContext('2d', { willReadFrequently: true });
    kg.drawImage(c, x, y, w, h, 0, 0, w, h);
    if (semAmarelo) {
      const dd = kg.getImageData(0, 0, w, h), q = dd.data;
      for (let i = 0; i < q.length; i += 4) if (q[i] > 180 && q[i + 1] > 130 && q[i + 2] < 120) q[i + 3] = 0;
      kg.putImageData(dd, 0, 0);
    }
    return apara(k);
  };
  LOGO = {
    touros: corta(140, 210, 640, 240),
    touroD: corta(140, 250, 320, 200, true),  // o da esquerda, que olha para a direita
    touroE: corta(450, 250, 330, 200, true),
    sol: corta(340, 210, 230, 200),
  };
}
// corta a borda transparente
function apara(c) {
  const g = c.getContext('2d', { willReadFrequently: true }); const { data } = g.getImageData(0, 0, c.width, c.height);
  let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (data[(y * c.width + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const k = tela(x1 - x0 + 1, y1 - y0 + 1); k.getContext('2d').drawImage(c, -x0, -y0); return k;
}
// silhueta de uma cor (para bordas de adesivo e tintas chapadas)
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
function desenhaLetreiro(g, x, y, largura, cor) {
  const s = largura / LETREIRO.w; g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = cor; g.fill(LETREIRO.p); g.restore();
  return LETREIRO.h * s;
}
function espacado(g, s, cx, y, esp) {
  const w = [...s].reduce((a, ch) => a + g.measureText(ch).width + esp, -esp);
  let x = cx - w / 2; g.textAlign = 'left';
  for (const ch of s) { g.fillText(ch, x, y); x += g.measureText(ch).width + esp; }
}

// --- rótulo: 4096×2048, transparente onde aparece o metal (a "pintura" do config, prata), a frente em x = 0,5 ---
function rotulo(id) {
  const T = TIPOS[id], W = 4096, H = 2048;
  const c = tela(W, H), g = c.getContext('2d');
  // o azul (ou a cor do sabor) em tudo e, depois, as faixas de metal recortadas em diagonal
  g.fillStyle = T.cor; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'destination-out';
  const faixa = (cx) => {
    g.beginPath();
    g.moveTo(cx + 380, -10); g.lineTo(cx + 980, -10); g.lineTo(cx - 120, H * 0.86); g.lineTo(cx - 720, H * 0.86); g.closePath(); g.fill();
  };
  for (const cx of [W * 0.5, 0, W]) faixa(cx);
  // a faixa fina do pé e o texto vazado nela
  g.fillRect(0, H * 0.86, W, H * 0.028);
  g.fillRect(0, H * 0.955, W, H * 0.045);
  g.font = `700 ${H * 0.028}px Jost`; g.textBaseline = 'middle';
  for (let k = 0; k < 3; k++) g.fillText('With taurine.   Vitalizes body and mind.', k * W / 3 + 160, H * 0.918);
  g.globalCompositeOperation = 'source-over';
  // frente e costas
  for (const cx of [W * 0.5, 0, W]) logoLata(g, cx, H, T);
  // letras miúdas
  g.fillStyle = '#fff'; g.font = `500 ${H * 0.024}px Jost`; g.textAlign = 'left'; g.textBaseline = 'top';
  g.fillText('Serve chilled.', W * 0.5 - 560, H * 0.08); g.fillText('Carbonated.', W * 0.5 - 560, H * 0.08 + H * 0.03);
  g.fillText('Conceito, não oficial.', W * 0.5 + 1200, H * 0.1);
  return c;
}
function logoLata(g, cx, H, T) {
  const lw = 980;
  const y0 = H * 0.3;
  // "Red Bull" em vermelho, com um fio escuro para separar do metal
  const th = LETREIRO.h * lw / LETREIRO.w;
  g.save(); g.translate(cx - lw / 2, y0); g.scale(lw / LETREIRO.w, lw / LETREIRO.w);
  g.lineJoin = 'round'; g.lineWidth = 46; g.strokeStyle = 'rgba(10,14,40,.35)'; g.stroke(LETREIRO.p);
  g.fillStyle = T.texto; g.fill(LETREIRO.p); g.restore();
  // touros e sol
  const bw = 900, bh = bw * LOGO.touros.height / LOGO.touros.width, bx = cx - bw / 2, by = y0 + th + 40;
  g.drawImage(LOGO.touros, bx, by, bw, bh);
  // ENERGY DRINK
  g.fillStyle = T.texto; g.font = `700 ${H * 0.058}px Jost`; g.textBaseline = 'top';
  espacado(g, T.nome, cx, by + bh + 36, 22);
}

// --- curvas de nível da demo trocadas por metal escovado (a lata da Red Bull é lisa) ---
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
const circulo = (g, x, y, r, cor) => { g.fillStyle = cor; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
function texto(g, s, x, y, tam, cor, peso = 900, esp = 0) { g.fillStyle = cor; g.font = `${peso} ${tam}px Jost`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (esp) espacado(g, s, x, y - tam * 0.5, esp); else g.fillText(s, x, y); }

function asa(g, w, h, cor, contorno) {
  // asa de penas: arcos sobrepostos, do ombro para a ponta
  g.save(); g.translate(w * 0.12, h * 0.75);
  for (let i = 0; i < 5; i++) {
    const L = w * (0.42 + i * 0.1), A = h * (0.16 + i * 0.02), ang = -0.35 - i * 0.16;
    g.save(); g.rotate(ang); g.fillStyle = i % 2 ? contorno : cor;
    g.beginPath(); g.ellipse(L / 2, 0, L / 2, A / 2, 0, 0, Math.PI * 2); g.fill(); g.restore();
  }
  g.restore();
}
function raio(g, w, h, cor, fio) {
  g.beginPath(); g.moveTo(w * 0.6, 0); g.lineTo(w * 0.12, h * 0.56); g.lineTo(w * 0.46, h * 0.56); g.lineTo(w * 0.3, h); g.lineTo(w * 0.9, h * 0.38); g.lineTo(w * 0.54, h * 0.38); g.lineTo(w * 0.78, 0); g.closePath();
  g.fillStyle = cor; g.fill(); g.lineWidth = w * 0.04; g.strokeStyle = fio; g.lineJoin = 'round'; g.stroke();
}
function cubo(g, w, h) {
  g.save(); g.translate(w / 2, h / 2); g.rotate(0.18);
  const s = w * 0.36, r = w * 0.08;
  g.fillStyle = '#bfe4f7'; g.beginPath(); g.roundRect(-s, -s, s * 2, s * 2, r); g.fill();
  g.fillStyle = '#e9f7ff'; g.beginPath(); g.roundRect(-s * 0.78, -s * 0.8, s * 1.1, s * 0.5, r * 0.6); g.fill();
  g.fillStyle = '#8ec8e8'; g.beginPath(); g.roundRect(s * 0.2, s * 0.25, s * 0.6, s * 0.5, r * 0.6); g.fill();
  g.restore();
}
function solRaios(g, w, h) {
  g.save(); g.translate(w / 2, h / 2);
  g.fillStyle = SOL;
  for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(-w * 0.05, -h * 0.3); g.lineTo(0, -h * 0.5); g.lineTo(w * 0.05, -h * 0.3); g.fill(); }
  g.restore(); circulo(g, w / 2, h / 2, w * 0.32, SOL);
}

function adesivos() {
  const A = {};
  // hero
  A['hero/touro'] = adesivo(340, 340 * LOGO.touroD.height / LOGO.touroD.width, (g, w, h) => g.drawImage(silhueta(LOGO.touroD, VERMELHO), 0, 0, w, h));
  A['hero/touro-esq'] = adesivo(340, 340 * LOGO.touroE.height / LOGO.touroE.width, (g, w, h) => g.drawImage(silhueta(LOGO.touroE, VERMELHO), 0, 0, w, h));
  A['hero/sol'] = adesivo(320, 320, (g, w, h) => { solRaios(g, w, h); texto(g, 'ASAS', w / 2, h / 2 + 6, 70, VERMELHO); });
  A['hero/cafeina'] = adesivo(320, 320, (g, w, h) => { circulo(g, w / 2, h / 2, w / 2, VERMELHO); circulo(g, w / 2, h / 2, w * 0.42, '#b00c2f'); texto(g, '80', w / 2, h * 0.44, 132, '#fff'); texto(g, 'MG', w / 2, h * 0.72, 44, SOL, 800, 6); });
  A['hero/asa'] = adesivo(400, 170, (g, w, h) => { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(0, 0, w, h, 30); g.fill(); g.fillStyle = VERMELHO; g.beginPath(); g.roundRect(10, 10, w - 20, h - 20, 24); g.fill(); texto(g, 'TE DÁ', w / 2, h * 0.33, 46, SOL, 800, 8); texto(g, 'ASAS', w / 2, h * 0.68, 78, '#fff'); });
  A['hero/gelo'] = adesivo(320, 320, (g, w, h) => cubo(g, w, h));
  A['hero/raio'] = adesivo(240, 340, (g, w, h) => raio(g, w, h, SOL, VERMELHO));
  A['hero/lata'] = adesivo(360, 200, (g, w, h) => { g.fillStyle = AZUL; g.beginPath(); g.roundRect(0, 0, w, h, 34); g.fill(); texto(g, '250 ML', w / 2, h * 0.42, 84, '#fff'); texto(g, 'GELADA', w / 2, h * 0.78, 34, SOL, 800, 8); });
  // sabores (quadrados 400 × 400: o círculo pode)
  for (const [id, T] of Object.entries(TIPOS)) {
    A[`sabor-${id}`] = quadro(400, adesivo(352, 352, (g, w, h) => {
      circulo(g, w / 2, h / 2, w / 2, T.cor); circulo(g, w / 2, h / 2, w * 0.43, T.escuro);
      const bw = w * 0.74, bh = bw * LOGO.touros.height / LOGO.touros.width;
      g.drawImage(LOGO.touros, (w - bw) / 2, h * 0.16, bw, bh);
      const nome = id === 'tradicional' ? 'ORIGINAL' : id === 'cafe' ? 'SUGAR\nFREE' : 'TROPICAL';
      const linhas = nome.split('\n');
      linhas.forEach((l, i) => texto(g, l, w / 2, h * (linhas.length > 1 ? 0.62 + i * 0.15 : 0.68), linhas.length > 1 ? 60 : 52, '#fff'));
    }, 18));
  }
  // perguntas: o touro reagindo, com uma etiqueta
  const etiqueta = (src, flip, tag, cor, extra) => adesivo(300, 300, (g, w, h) => {
    const s = silhueta(src, VERMELHO), bw = w * 0.92, bh = bw * src.height / src.width;
    g.save(); if (flip) { g.translate(w, 0); g.scale(-1, 1); } g.drawImage(s, (w - bw) / 2, h * 0.12, bw, bh); g.restore();
    extra?.(g, w, h);
    g.fillStyle = cor; g.beginPath(); g.roundRect(w * 0.1, h * 0.66, w * 0.8, h * 0.24, 40); g.fill();
    texto(g, tag, w / 2, h * 0.785, 40, cor === SOL ? VERMELHO : '#fff');
  });
  A['perguntas/assinatura'] = etiqueta(LOGO.touroD, false, 'TODO MÊS', AZUL, (g, w) => circulo(g, w * 0.86, w * 0.16, w * 0.1, SOL));
  A['perguntas/firma'] = etiqueta(LOGO.touroE, false, 'EQUIPE', SOL, (g, w) => { g.fillStyle = '#111'; g.fillRect(w * 0.08, w * 0.08, w * 0.22, w * 0.07); });
  A['perguntas/cafeina'] = etiqueta(LOGO.touroD, false, '80 MG', VERMELHO === '#d6103a' ? '#111a4a' : AZUL, (g, w) => raio(g, w * 0.3, w * 0.4, SOL, VERMELHO));
  A['perguntas/asas'] = etiqueta(LOGO.touroE, false, 'DECOLOU', VERMELHO, (g, w) => { g.save(); g.translate(w * 0.62, 0); solRaios(g, w * 0.34, w * 0.34); g.restore(); });
  // clube
  A['clube'] = quadro(420, adesivo(380, 380, (g, w, h) => {
    circulo(g, w / 2, h / 2, w / 2, AZUL); circulo(g, w / 2, h / 2, w * 0.34, SOL);
    const bw = w * 0.72, bh = bw * LOGO.touros.height / LOGO.touros.width;
    g.drawImage(silhueta(LOGO.touros, VERMELHO), (w - bw) / 2, h * 0.38, bw, bh);
    g.save(); g.translate(w / 2, h / 2); g.fillStyle = '#fff'; g.font = '800 40px Jost'; g.textAlign = 'center';
    const r = w * 0.405, s = 'CLUBE DAS ASAS', larg = [...s].map((ch) => g.measureText(ch).width + 4);
    let a = -larg.reduce((x, y) => x + y, 0) / r / 2;
    [...s].forEach((ch, i) => { g.save(); g.rotate(a + larg[i] / r / 2); g.fillText(ch, 0, -r + 14); g.restore(); a += larg[i] / r; });
    g.restore();
    texto(g, 'DESDE A 1ª LATA', w / 2, h * 0.9, 24, '#fff', 800, 3);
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
  await fontes(); await logo(); await letreiro();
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
  const modelo = await gl.loadAsync('/3d/lata.glb');
  const latas = [];
  const novaLata = () => { const l = montaLata({ scene: modelo.scene.clone(true) }, { env, contornos, gotas }); cena.add(l.base); latas.push(l); return l; };
  const out = {};
  for (const p of pedidos) {
    for (const l of latas) cena.remove(l.base); latas.length = 0;
    for (const item of p.latas) {
      const l = novaLata();
      l.u.tA.value = rot[item.id]; l.u.tB.value = rot[item.id]; l.u.uPA.value.set('#c4c8cf'); l.u.uPB.value.set('#c4c8cf'); l.u.uTroca.value = 0; l.u.uAgua.value = p.agua ?? 1;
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
