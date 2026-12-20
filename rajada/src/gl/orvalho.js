// Mapa das gotas de água da lata, desenhado uma vez na placa: RG = inclinação, B = altura, A = máscara.
import * as THREE from 'three';
import { acaso } from '../motion/util.js';

const VOLTA = 207.6, ALTO = 113.5; // mm da área pintada (fonte/blender/lata.py)

export function orvalho(renderer, { largura = 2048, quantas = 1 } = {}) {
  const altura = largura / 2, r = acaso(71);
  const gotas = [];
  // manchas: onde há mais água
  const manchas = Array.from({ length: 16 }, () => [r(), r(), 0.06 + r() * 0.12]);
  const denso = (u, v) => { let d = 0.25; for (const [mu, mv, mr] of manchas) { let du = Math.abs(u - mu); du = Math.min(du, 1 - du); d += Math.exp(-((du * 2) ** 2 + (v - mv) ** 2) / (mr * mr)); } return Math.min(1, d + (v > 0.8 ? 0.35 : 0)); };
  const semeia = (n, a, b, pot = 2) => { let k = 0, t = 0; while (k < n && t++ < n * 14) { const u = r(), v = 0.015 + r() * 0.965; if (r() > denso(u, v)) continue; gotas.push([u, v, a + (b - a) * r() ** pot, 0.9 + r() * 0.35, r() * 6.28, r()]); k++; } };
  semeia(Math.round(1500 * quantas), 0.22, 0.5, 1.6);
  semeia(Math.round(420 * quantas), 0.5, 0.95, 1.8);
  semeia(Math.round(95 * quantas), 0.95, 1.65, 1.8);
  gotas.sort((x, y) => x[2] - y[2]);
  const todas = gotas.flatMap((g) => (g[0] < 0.03 ? [g, [g[0] + 1, ...g.slice(1)]] : g[0] > 0.97 ? [g, [g[0] - 1, ...g.slice(1)]] : [g]));

  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  const a = new Float32Array(todas.length * 4), b = new Float32Array(todas.length * 2);
  todas.forEach((g, i) => { a.set([g[0], g[1], g[2], g[3]], i * 4); b.set([g[4], g[5]], i * 2); });
  geo.setAttribute('aG', new THREE.InstancedBufferAttribute(a, 4));
  geo.setAttribute('aS', new THREE.InstancedBufferAttribute(b, 2));
  geo.instanceCount = todas.length;
  const mat = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, blending: THREE.NoBlending,
    vertexShader: /* glsl */`
      attribute vec4 aG; attribute vec2 aS; varying vec2 vP; varying vec2 vS;
      void main(){ vP = position.xy * 1.12; vS = aS;
        vec2 raio = vec2(aG.z / ${VOLTA.toFixed(1)}, aG.z * aG.w / ${ALTO.toFixed(1)});
        gl_Position = vec4((aG.xy + position.xy * 1.12 * raio) * 2. - 1., 0., 1.); }`,
    fragmentShader: /* glsl */`
      varying vec2 vP; varying vec2 vS;
      void main(){
        float ang = atan(vP.y, vP.x);
        float bordo = 1. + .09 * sin(ang * 2. + vS.x) + .06 * sin(ang * 3. + vS.x * 2.1) + .035 * sin(ang * 5. - vS.x);
        vec2 p = vP / bordo; p.y += .12 * (1. - p.x * p.x) * .5;
        float r = length(p);
        if (r > 1.) discard;
        float h = sqrt(max(0., 1. - r * r));
        vec2 n = p * (.35 + .65 * r);
        gl_FragColor = vec4(n * .5 + .5, h, smoothstep(1., .82, r));
      }`,
  });
  const malha = new THREE.Mesh(geo, mat); malha.frustumCulled = false;
  const cena = new THREE.Scene(); cena.add(malha);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const alvo = new THREE.WebGLRenderTarget(largura, altura, { type: THREE.UnsignedByteType, format: THREE.RGBAFormat, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping });
  const antes = renderer.getRenderTarget(), corAntes = new THREE.Color(); renderer.getClearColor(corAntes); const aAntes = renderer.getClearAlpha();
  renderer.setRenderTarget(alvo); renderer.setClearColor(new THREE.Color(0.5, 0.5, 0), 0); renderer.clear(); renderer.render(cena, cam);
  renderer.setRenderTarget(antes); renderer.setClearColor(corAntes, aAntes);
  geo.dispose(); mat.dispose();
  alvo.texture.anisotropy = 4;
  return alvo.texture;
}
