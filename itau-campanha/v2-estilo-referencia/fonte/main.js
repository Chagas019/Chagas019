import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

await document.fonts.ready;
for (const w of [500, 600, 700, 800]) await document.fonts.load(`${w} 100px Outfit`);

const $ = id => document.getElementById(id);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const rm = (t, a, b) => cl((t - a) / (b - a));
const mix = (a, b, k) => a + (b - a) * k;
const eo = x => 1 - Math.pow(1 - x, 3);
const eoX = x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const eis = x => -(Math.cos(Math.PI * x) - 1) / 2;
const ei = x => x * x * x;
const back = (x, s = 1.6) => x >= 1 ? 1 : 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
const set = (el, o) => { el.style.opacity = o.op ?? 1; el.style.transform = o.tr ?? 'none'; el.style.filter = o.f ?? 'none'; };

// ---------- divisão em palavras ----------
function split(el) {
  const out = [];
  const walk = (node, acc) => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).filter(Boolean).forEach(w => {
          if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
          const s = document.createElement('span'); s.className = 'w' + (acc ? ' acc' : ''); s.textContent = w; frag.appendChild(s); out.push(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeName === 'SPAN' && n.classList.contains('acc')) { n.classList.remove('acc'); walk(n, true); }
      else if (n.nodeName !== 'BR') walk(n, acc);
    });
  };
  walk(el, false);
  return out;
}
const H = { h2: split($('h2')), h3a: split($('h3a')), h3b: split($('h3b')), h3c: split($('h3c')) };
function words(ws, t, a, b, st = 0.07) {
  ws.forEach((s, i) => {
    const ki = eoX(rm(t, a + i * st, a + i * st + 0.7));
    const ko = eio(rm(t, b + i * 0.03, b + i * 0.03 + 0.3));
    set(s, { op: ki * (1 - ko), tr: `translateY(${(1 - ki) * 110 - ko * 60}px) rotate(${(1 - ki) * 4}deg)`, f: `blur(${(1 - ki) * 18 + ko * 16}px)` });
  });
}

// ---------- celulares ----------
const tpl = $('phoneT');
const mkPhone = host => { host.appendChild(tpl.content.cloneNode(true)); return host.querySelector('.phone'); };
const ph2 = mkPhone($('p2wrap')), ph3 = mkPhone($('p3wrap'));
const bal3 = ph3.querySelector('.bal'), bar3 = ph3.querySelector('.bar b'), meta3 = ph3.querySelectorAll('.tile .v')[1];
const fmt = v => 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');

// ---------- "Agora" + subtítulo ----------
const agora = [...$('agora').children];
const subTxt = [['é a vez do seu dinheiro ', false], ['correr por você.', true]];
const subChars = [];
subTxt.forEach(([s, acc]) => [...s].forEach(c => { const e = document.createElement('span'); e.textContent = c; if (acc) { e.style.color = '#EC7000'; e.style.fontWeight = 700; } $('sub').appendChild(e); subChars.push(e); }));

// ---------- grão ----------
const gc = $('grain'), gx = gc.getContext('2d');
const id = gx.createImageData(gc.width, gc.height);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < id.data.length; i += 4) { const v = rnd() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
gx.putImageData(id, 0, 0); gc.style.transformOrigin = '0 0';

// ---------- 3D: moeda + bloco do logo ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('gl'), antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(1080, 1920, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.8;
const cam = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.1, 100);
cam.position.set(0, 2.2, 20); cam.lookAt(0, -0.3, 0);
const sun = new THREE.DirectionalLight('#fff', 2.0); sun.position.set(-4, 10, 6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 }); sun.shadow.radius = 8; sun.shadow.bias = -0.0005;
scene.add(sun, new THREE.HemisphereLight('#ffffff', '#e9e2d8', 0.9));
const FLOOR = -3.6;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.18 }));
floor.rotation.x = -Math.PI / 2; floor.position.y = FLOOR; floor.receiveShadow = true; scene.add(floor);

const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function coinFace() {
  const c = cv(512, 512), x = c.getContext('2d');
  let g = x.createRadialGradient(200, 180, 20, 256, 256, 280); g.addColorStop(0, '#ffb35c'); g.addColorStop(0.6, '#f07a00'); g.addColorStop(1, '#c75500');
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 10; x.beginPath(); x.arc(256, 256, 205, 0, 7); x.stroke();
  x.fillStyle = '#fff'; x.font = '800 210px Outfit'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('R$', 256, 270);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const CR = 0.85;
const coinGeo = new THREE.CylinderGeometry(CR, CR, 0.2, 96, 1); coinGeo.rotateX(Math.PI / 2);
const faceTex = coinFace();
const coinMats = [new THREE.MeshPhysicalMaterial({ color: '#e86f00', metalness: 0.75, roughness: 0.28, clearcoat: 1 }),
  new THREE.MeshPhysicalMaterial({ map: faceTex, metalness: 0.45, roughness: 0.3, clearcoat: 1, clearcoatRoughness: .1 }),
  new THREE.MeshPhysicalMaterial({ map: faceTex, metalness: 0.45, roughness: 0.3, clearcoat: 1 })];
const coin = new THREE.Mesh(coinGeo, coinMats); coin.castShadow = true; scene.add(coin);

const logoImg = $('abreL'); await logoImg.decode();
const lt = new THREE.CanvasTexture((() => { const c = cv(600, 600); c.getContext('2d').drawImage(logoImg, 0, 0, 600, 600); return c; })());
lt.colorSpace = THREE.SRGBColorSpace; lt.anisotropy = 8;
const blue = new THREE.MeshPhysicalMaterial({ color: '#01207b', metalness: 0.1, roughness: 0.35, clearcoat: 1, clearcoatRoughness: .08 });
const front = new THREE.MeshPhysicalMaterial({ map: lt, metalness: 0.0, roughness: 0.35, clearcoat: 1, clearcoatRoughness: .08 });
const block = new THREE.Mesh(new RoundedBoxGeometry(2.0, 2.0, 0.8, 6, 0.24), [blue, blue, blue, blue, front, blue]);
block.castShadow = true; scene.add(block);

// ---------- linha do tempo ----------
const S = { s1: $('s1'), s2: $('s2'), s3: $('s3'), s6: $('s6'), s7: $('s7') };
const hbv = $('hbv'), vbv = $('vbv');
window.renderAt = function (t) {
  // --- CENA 1: laranja + texto gigante correndo ---
  {
    const vis = t < 2.62; S.s1.style.display = vis ? '' : 'none';
    if (vis) {
      const p = t / 2.6, x = 980 - 3350 * (0.55 * p + 0.45 * eis(p));
      const v = Math.abs(3350 * (0.55 + 0.45 * Math.PI / 2 * Math.sin(Math.PI * p)) / 2.6);
      const whip = ei(rm(t, 2.3, 2.6));
      $('s1t').style.transform = `translateX(${x}px)`;
      S.s1.style.transform = `translateX(${-1080 * whip}px)`;
      hbv.setAttribute('stdDeviation', `${(v / 160 + whip * 60).toFixed(1)} 0`);
      S.s1.style.filter = 'url(#hb)';
      S.s1.style.opacity = 1;
    }
  }
  // --- CENA 2: "o mês inteiro." + celular subindo ---
  {
    const vis = t > 2.28 && t < 5.25; S.s2.style.display = vis ? '' : 'none';
    if (vis) {
      const ein = eoX(rm(t, 2.3, 2.75)), ex = ei(rm(t, 4.85, 5.2));
      const blurIn = (1 - ein) * 40;
      S.s2.style.transform = `translateX(${(1 - ein) * 1080}px) scale(${1 + 0.05 * rm(t, 2.5, 5) + ex * 0.45})`;
      S.s2.style.filter = `blur(${(blurIn * 0.3 + ex * 26).toFixed(1)}px)`;
      S.s2.style.opacity = 1 - ex;
      words(H.h2, t, 2.55, 99, 0.12);
      const up = eoX(rm(t, 2.65, 3.55));
      $('p2wrap').style.transform = `translateY(${(1 - up) * 1100 + 8 * Math.sin(t * 2)}px) rotate(${mix(-9, -3, up) + 0.6 * Math.sin(t * 1.4)}deg)`;
      [['ft1', 3.0, 1], ['ft2', 3.2, -1]].forEach(([i, a, d]) => { const k = back(rm(t, a, a + 0.55)); $(i).style.opacity = cl(k); $(i).style.transform = `scale(${k}) translateY(${14 * Math.sin(t * 1.8 + d)}px) rotate(${d * (8 + 4 * Math.sin(t))}deg)`; });
    }
  }
  // --- CENAS 3–5: celular inclinado + manchetes + cards ---
  {
    const vis = t > 4.9 && t < 12.45; S.s3.style.display = vis ? '' : 'none';
    if (vis) {
      const ein = eoX(rm(t, 4.95, 5.5)), ex = ei(rm(t, 12.05, 12.4));
      S.s3.style.transform = `scale(${mix(0.86, 1, ein)}) translateY(${-1920 * ex}px)`;
      S.s3.style.filter = ex > 0 ? 'url(#vb)' : `blur(${((1 - ein) * 24).toFixed(1)}px)`;
      vbv.setAttribute('stdDeviation', `0 ${(ex * 70).toFixed(1)}`);
      S.s3.style.opacity = cl(ein * 1.5);
      words(H.h3a, t, 5.15, 7.25); words(H.h3b, t, 7.45, 9.65); words(H.h3c, t, 9.85, 11.95);
      const ry = 24 + 4 * Math.sin(t * 0.9), dr = rm(t, 4.95, 12.4);
      $('p3wrap').style.transform = `translate3d(${mix(-40, 30, dr)}px, ${(1 - ein) * 260 + 12 * Math.sin(t * 1.3)}px, 0) rotateY(${ry}deg) rotateX(${6 + 2 * Math.sin(t * .7)}deg) rotateZ(${-5 + 1.2 * Math.sin(t * .8)}deg) scale(.9)`;
      ph3.style.filter = `drop-shadow(${-40}px 60px 50px rgba(40,30,10,.22))`;
      // dados do app mudam com a história
      const v = 2450 + 382.6 * eo(rm(t, 10.3, 11.6)) - 287.3 * eo(rm(t, 5.7, 6.4)) + 287.3 * eo(rm(t, 9.9, 10.2));
      bal3.textContent = fmt(v);
      const mp = mix(72, 100, eo(rm(t, 7.9, 8.8))); bar3.style.width = mp + '%'; meta3.textContent = Math.round(mp) + '%';
      const card = (idn, a, b) => {
        const ki = back(rm(t, a, a + 0.6), 1.2), ko = eio(rm(t, b, b + 0.3));
        set($(idn), { op: cl(rm(t, a, a + 0.25)) * (1 - ko), tr: `translateX(${(1 - ki) * 160 - ko * 120}px) scale(${mix(0.9, 1, cl(ki))})`, f: `blur(${(1 - cl(rm(t, a, a + 0.35))) * 12 + ko * 14}px)` });
      };
      card('c1', 5.65, 7.2); card('c2', 6.0, 7.25);
      card('m1', 7.9, 9.6); card('m2', 8.2, 9.63); card('m3', 8.5, 9.66);
      card('j1', 10.25, 11.9); card('j2', 10.55, 11.93); card('j3', 10.85, 11.96);
    }
  }
  // --- CENA 6: "Agora" ---
  {
    const vis = t > 12.0 && t < 15.75; S.s6.style.display = vis ? '' : 'none';
    if (vis) {
      const ein = eoX(rm(t, 12.05, 12.45));
      S.s6.style.transform = `translateY(${(1 - ein) * 1920}px)`;
      const ex = eio(rm(t, 15.25, 15.6));
      agora.forEach((s, i) => {
        const a = 12.45 + i * 0.075, k = back(rm(t, a, a + 0.65), 1.8), kf = rm(t, a, a + 0.3);
        set(s, { op: cl(kf) * (1 - ex), tr: `translateY(${(1 - k) * 260 - ex * 120}px) scale(${mix(0.5, 1, cl(k))})`, f: `blur(${(1 - kf) * 20 + ex * 20}px)` });
      });
      const nc = subChars.length;
      subChars.forEach((c, i) => { const a = 13.2 + i * (1.2 / nc); const k = rm(t, a, a + 0.12); c.style.opacity = k * (1 - ex); });
      $('sub').style.filter = `blur(${ex * 14}px)`; $('sub').style.transform = `translateY(${-ex * 60}px)`;
      $('agora').style.transform = `scale(${1 + 0.04 * rm(t, 12.5, 15.3)})`;
    }
  }
  // --- CENA 7: "Abre o [logo]" ---
  {
    const vis = t > 15.4; S.s7.style.display = vis ? '' : 'none';
    if (vis) {
      const k = eoX(rm(t, 15.5, 16.2));
      set($('abreT'), { op: cl(k * 1.4), tr: `translateY(${(1 - k) * 90}px)`, f: `blur(${(1 - k) * 16}px)` });
      const kl = back(rm(t, 15.75, 16.4), 2);
      set($('abreL'), { op: cl(rm(t, 15.75, 15.95)), tr: `scale(${mix(0.4, 1, kl)}) rotate(${(1 - cl(kl)) * -12}deg)` });
      S.s7.style.transform = `scale(${1 + 0.03 * rm(t, 15.5, 19)})`;
    }
  }
  // --- 3D ---
  {
    const show = t > 12.9;
    $('gl').style.display = show ? '' : 'none';
    if (show) {
      // moeda rolando da esquerda
      const kr = eo(rm(t, 13.0, 14.3));
      const hop = Math.max(0, Math.sin(Math.PI * rm(t, 16.62, 17.05))) * 0.9;
      const x = mix(-6.5, -2.1, kr) + (t > 16.6 ? 0.25 * eo(rm(t, 16.62, 17.05)) : 0);
      coin.position.set(x, FLOOR + CR + hop, 1.2);
      const settle = Math.exp(-6 * Math.max(0, t - 14.3)) * Math.sin(Math.max(0, t - 14.3) * 14);
      coin.rotation.set(0, 0.5 + 0.12 * settle, -(x + 6.5) / CR + 0.15 * settle);
      // bloco do logo caindo
      const td = t - 16.0;
      let by = 9, rx = 0.6, rz = -0.5;
      if (td > 0) {
        const fallT = 0.55;
        if (td < fallT) { const k = td / fallT; by = mix(9, 0, k * k); rx = mix(0.6, 0, k); rz = mix(-0.5, 0, k); }
        else { const u = td - fallT; by = Math.abs(Math.sin(u * 9)) * Math.exp(-u * 6) * 1.6; rx = 0.08 * Math.exp(-u * 5) * Math.sin(u * 12); rz = 0.06 * Math.exp(-u * 5) * Math.sin(u * 10); }
      }
      const sq = td > 0.55 ? 1 - 0.12 * Math.exp(-(td - 0.55) * 12) * Math.cos((td - 0.55) * 18) : 1;
      block.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      block.position.set(1.65, FLOOR + 1.0 * sq + by, 0.3);
      block.rotation.set(rx - 0.12, -0.35 + 0.1 * Math.sin(t * 0.6) * rm(t, 17, 19), rz);
      block.visible = t > 15.95;
      renderer.render(scene, cam);
    }
  }
  // grão
  gc.style.transform = `translate(${-Math.floor((t * 977) % 180)}px, ${-Math.floor((t * 613) % 180)}px)`;
};
window.renderAt(0);
window.READY = true;
