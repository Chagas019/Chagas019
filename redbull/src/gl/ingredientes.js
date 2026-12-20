// O que flutua em volta da lata em cada sabor. Medidas em "alturas de lata", a partir do centro dela.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { acaso, clamp, faixa, suave, saiExpo } from '../motion/util.js';

// [tipo, x, y, z, tamanho]. Nos sabores a lata fica grande à direita: os itens ficam em cima e à direita dela, no vão
// entre os adesivos e a lata, e embaixo, longe do título e da ficha.
// Red Bull: no Original e no Sugarfree só gelo em volta da lata; no Tropical, rodelas de fruta e gelo.
const ROTEIRO = {
  tradicional: [
    ['gelo', 0.42, 0.62, 0.10, 0.12], ['gelo', 0.62, 0.36, -0.2, 0.102], ['gelo', 0.36, 0.5, 0.22, 0.066], ['gelo', 0.60, 0.58, -0.25, 0.09],
    ['gelo', -0.40, 0.56, 0.26, 0.12], ['gelo', -0.22, 0.72, -0.2, 0.09],
    ['gelo', -0.44, 0.10, 0.34, 0.12], ['gelo', -0.56, -0.14, -0.12, 0.054], ['gelo', -0.36, -0.36, 0.1, 0.096],
    ['gelo', 0.58, -0.04, -0.3, 0.084], ['gelo', 0.52, -0.38, 0.08, 0.102],
    ['gelo', 0.30, -0.62, 0.2, 0.12], ['gelo', 0.62, -0.62, -0.08, 0.06], ['gelo', -0.12, -0.66, -0.14, 0.078], ['gelo', 0.06, -0.76, 0.12, 0.102],
  ],
  cafe: [
    ['gelo', 0.36, 0.62, 0.02, 0.06], ['gelo', 0.50, 0.48, 0.3, 0.096], ['gelo', 0.62, 0.30, 0.14, 0.12], ['gelo', 0.34, 0.42, 0.36, 0.078], ['gelo', 0.64, 0.64, -0.2, 0.048],
    ['gelo', -0.42, 0.60, -0.2, 0.054], ['gelo', -0.24, 0.70, 0.1, 0.051], ['gelo', -0.36, 0.42, 0.2, 0.06],
    ['gelo', -0.44, 0.12, 0.34, 0.099], ['gelo', -0.52, -0.08, 0.12, 0.054], ['gelo', -0.40, -0.30, -0.2, 0.102], ['gelo', -0.32, -0.06, 0.4, 0.09],
    ['gelo', 0.56, -0.12, 0.1, 0.054], ['gelo', 0.62, -0.40, -0.06, 0.06], ['gelo', 0.46, -0.28, 0.2, 0.066],
    ['gelo', 0.22, -0.66, 0.2, 0.06], ['gelo', -0.10, -0.70, 0.1, 0.054], ['gelo', 0.52, -0.70, 0.0, 0.045], ['gelo', 0.05, -0.60, 0.3, 0.09],
  ],
  guarana: [
    ['rodela', 0.40, 0.60, 0.06, 0.15], ['gelo', 0.62, 0.42, -0.22, 0.12], ['rodela', 0.34, 0.44, 0.3, 0.19], ['gelo', 0.64, 0.66, -0.1, 0.054],
    ['rodela', -0.34, 0.4, 0.2, 0.12], ['gelo', -0.24, 0.70, -0.1, 0.054],
    ['rodela', -0.44, 0.10, 0.3, 0.24], ['gelo', -0.54, -0.12, 0.02, 0.06], ['gelo', -0.38, -0.34, 0.2, 0.06],
    ['gelo', 0.56, -0.08, -0.3, 0.054], ['rodela', 0.50, -0.36, 0.16, 0.14], ['gelo', 0.64, -0.56, 0.1, 0.12],
    ['gelo', 0.34, -0.64, -0.06, 0.06], ['gelo', 0.08, -0.72, 0.2, 0.072], ['rodela', -0.14, -0.66, 0.0, 0.085], ['gelo', 0.22, -0.52, 0.34, 0.066],
  ],
};
const TAMANHO = 1.12;   // tudo um pouco maior que a medida do roteiro

function geoFolha(prop, curva, torce) {
  const g = new THREE.PlaneGeometry(prop, 1, 14, 22), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / prop, y = p.getY(i);
    const z = Math.abs(x) * 0.22 * prop - curva * (y * y) * 0.9 + 0.03 * Math.sin(y * 9 + x * 4) * (0.4 + Math.abs(x));
    const a = y * torce; const X = p.getX(i);
    p.setXYZ(i, X * Math.cos(a) - z * Math.sin(a), y * (1 - curva * 0.16), X * Math.sin(a) + z * Math.cos(a));
  }
  g.computeVertexNormals(); return g;
}

function geoRodela() {
  // disco com borda arredondada: faces com o desenho da fruta, aro com a casca
  const perfil = [], R = 0.5, e = 0.105, N = 8;
  perfil.push(new THREE.Vector2(0.0001, -e));
  for (let i = 0; i <= N; i++) { const a = -Math.PI / 2 + (Math.PI * i) / N; perfil.push(new THREE.Vector2(R - e * 0.62 + Math.cos(a) * e * 0.62, Math.sin(a) * e)); }
  perfil.push(new THREE.Vector2(0.0001, e));
  const g = new THREE.LatheGeometry(perfil, 64), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) * 0.985, 0.5 + p.getZ(i) * 0.985);
  g.computeVertexNormals(); g.rotateX(Math.PI / 2); return g;
}

function geoGelo(semente) {
  const r = acaso(semente), g = new RoundedBoxGeometry(1, 0.94, 0.97, 5, 0.17), p = g.attributes.position;
  const f = [r() * 6, r() * 6, r() * 6];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + 0.035 * Math.sin(x * 5 + f[0]) * Math.sin(y * 4 + f[1]) + 0.03 * Math.sin(z * 6 + f[2] + x * 3);
    p.setXYZ(i, x * k, y * k * (1 - 0.04 * Math.sin(x * 3 + f[0])), z * k);
  }
  g.computeVertexNormals(); return g;
}

function materialGelo(env, lado) {
  const m = new THREE.MeshPhysicalMaterial({ color: 0x060a09, roughness: 0.05, metalness: 0, envMap: env, envMapIntensity: 1.5, transparent: true, depthWrite: false, side: lado, clearcoat: 1, clearcoatRoughness: 0.03 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vG;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal = normalize(normal + .10 * vec3(sin(vG.y*11.+vG.x*6.), sin(vG.z*9.+vG.y*5.), sin(vG.x*8.)));`)
      .replace('#include <opaque_fragment>', `
        vec3 V = normalize(vViewPosition);
        float fres = pow(1. - abs(dot(V, normal)), 2.2);
        vec3 dirR = transformDirectionByInverseViewMatrix(refract(-V, normal, .76), viewMatrix);
        vec3 fundo = textureLod(envMap, envMapRotation * dirR, roughnessToMip(.08)).rgb;
        float bolha = smoothstep(.42, .05, length(vG * vec3(1.,1.15,1.))) * (.5 + .5 * sin(vG.x*17.+sin(vG.y*15.)*2.2)*sin(vG.z*16.+vG.y*6.));
        outgoingLight += fundo * vec3(.86,.96,1.) * .42 + vec3(.85,.95,1.) * (.16 * fres + .16 * bolha);
        float luz = dot(outgoingLight, vec3(.333));
        diffuseColor.a = clamp(.05 + .34 * fres + .20 * bolha + luz * .62, 0., .95);
        #include <opaque_fragment>`);
  };
  return m;
}

export function criaIngredientes({ env, texturas, modelos }) {
  const grupo = new THREE.Group(), r = acaso(2026);
  const folhaMat = (mapa, normal) => new THREE.MeshPhysicalMaterial({ map: mapa, normalMap: normal, normalScale: new THREE.Vector2(0.7, 0.7), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.42, envMap: env, envMapIntensity: 0.75, clearcoat: 0.35, clearcoatRoughness: 0.3 });
  const mats = {
    folha: folhaMat(texturas.folha, texturas.folhaN),
    folhaG: folhaMat(texturas.folhaG, texturas.folhaGN),
    rodela: new THREE.MeshPhysicalMaterial({ map: texturas.rodela, normalMap: texturas.rodelaN, normalScale: new THREE.Vector2(0.5, 0.5), emissiveMap: texturas.rodela, emissive: 0xffffff, emissiveIntensity: 0.3, roughness: 0.3, envMap: env, envMapIntensity: 0.7, clearcoat: 0.6, clearcoatRoughness: 0.18 }),
    geloF: materialGelo(env, THREE.FrontSide), geloV: materialGelo(env, THREE.BackSide),
  };
  const geos = { folha: [geoFolha(0.434, 0.34, 0.7), geoFolha(0.434, 0.2, -0.9), geoFolha(0.434, 0.5, 0.35)], folhaG: [geoFolha(0.575, 0.3, 0.6), geoFolha(0.575, 0.18, -0.7)], rodela: [geoRodela()], gelo: [geoGelo(3), geoGelo(8)] };
  const prot = {};
  for (const n of ['grao', 'casca', 'guarana']) {
    let malha; modelos[n].scene.traverse((o) => { if (o.isMesh) malha = o; });
    malha.updateWorldMatrix(true, false);
    const g = malha.geometry.clone().applyMatrix4(malha.matrixWorld); g.computeBoundingBox();
    const c = g.boundingBox.getCenter(new THREE.Vector3()), t = g.boundingBox.getSize(new THREE.Vector3()); const k = 1 / Math.max(t.x, t.y, t.z);
    g.translate(-c.x, -c.y, -c.z); g.scale(k, k, k);
    const b = malha.material;
    prot[n] = { g, m: new THREE.MeshStandardMaterial({ map: b.map, normalMap: b.normalMap, roughnessMap: b.roughnessMap, roughness: n === 'guarana' ? 0.8 : 1, metalness: 0, envMap: env, envMapIntensity: n === 'grao' ? 1.25 : 0.95 }) };
    if (b.map) b.map.anisotropy = 4;
  }
  const cria = (tipo) => {
    if (prot[tipo]) return new THREE.Mesh(prot[tipo].g, prot[tipo].m);
    const g = geos[tipo][Math.floor(r() * geos[tipo].length)];
    if (tipo === 'gelo') { const n = new THREE.Group(); const v = new THREE.Mesh(g, mats.geloV), f = new THREE.Mesh(g, mats.geloF); v.renderOrder = 1; f.renderOrder = 2; n.add(v, f); return n; }
    return new THREE.Mesh(g, mats[tipo]);
  };
  const conjuntos = {};
  for (const [sabor, lista] of Object.entries(ROTEIRO)) {
    const g = new THREE.Group(); g.visible = false; grupo.add(g);
    conjuntos[sabor] = { g, itens: lista.map(([tipo, x, y, z, t], i) => {
      const o = cria(tipo); g.add(o);
      o.rotation.set(r() * 6.28, r() * 6.28, r() * 6.28);
      if (tipo === 'rodela') o.rotation.set((r() - 0.5) * 1.5, (r() - 0.5) * 1.7, r() * 6);
      if (tipo === 'folha' || tipo === 'folhaG') o.rotation.set((r() - 0.5) * 1.6, (r() - 0.5) * 1.6, r() * 6.28);
      const eixo = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize();
      return { o, p: new THREE.Vector3(x, y, z), t, q: o.quaternion.clone(), eixo, vel: (0.1 + r() * 0.22) * (r() < 0.5 ? -1 : 1), fase: r() * 6.28, atraso: r() * 0.3, giro: 0, gVel: 0, ex: 0, ey: 0, ux: 0, uy: 0, chato: /rodela|folha/.test(tipo) };
    }) };
  }

  const v = new THREE.Vector3(), q = new THREE.Quaternion();
  /**
   * quadro de um conjunto
   * entrada 0..1 (rolagem do hero), orbita (rad) em volta da lata, presenca 0..1 (troca de sabor)
   */
  function anima(nome, { tempo, dt, centro, alt, estica, entrada, orbita, presenca, saida, camera, ponteiro }) {
    const c = conjuntos[nome]; const some = entrada <= 0.001 || presenca <= 0.001; c.g.visible = !some; if (some) return;
    const cs = Math.cos(orbita), sn = Math.sin(orbita);
    for (const it of c.itens) {
      const e = saiExpo(faixa(entrada, it.atraso * 0.9, 0.72 + it.atraso));
      const s = suave(clamp(presenca * 1.5 - it.atraso * 1.1));
      let x = it.p.x * estica[0], y = it.p.y * estica[1], z = it.p.z;
      // sai de dentro da lata e se espalha
      const k = 0.18 + 0.82 * e; x *= k; y = y * k - (1 - e) * (0.55 + it.atraso);
      y += Math.sin(tempo * 0.9 + it.fase) * 0.012 + saida * (0.25 + it.atraso) * (0.4 + z);
      const X = x * cs + z * sn, Z = z * cs - x * sn;
      // empurrão do cursor, com mola
      if (ponteiro.ativo) {
        v.copy(it.o.position).project(camera);
        const dx = v.x - ponteiro.x, dy = (v.y - ponteiro.y) / ponteiro.prop, d = Math.hypot(dx, dy), raio = 0.13;
        if (d < raio) { const f = (1 - d / raio) ** 2; it.ux += (dx / (d + 0.001)) * f * 1.9 * dt; it.uy += (dy / (d + 0.001)) * f * 1.9 * dt; it.gVel += f * 11 * dt * (1 + ponteiro.vel * 6); }
      }
      it.ux += -it.ex * 14 * dt; it.uy += -it.ey * 14 * dt; it.ux *= 1 - 3.2 * dt; it.uy *= 1 - 3.2 * dt; it.ex += it.ux * dt; it.ey += it.uy * dt;
      it.gVel *= 1 - 1.5 * dt; it.giro += (it.vel + it.gVel) * dt;
      it.o.position.set(centro.x + (X + it.ex) * alt, centro.y + (y + it.ey) * alt, Z * alt);
      q.setFromAxisAngle(it.eixo, it.chato ? Math.sin(it.giro) * 0.75 + it.giro * 0.35 : it.giro + (1 - e) * 5);
      it.o.quaternion.copy(it.q).premultiply(q);
      it.o.scale.setScalar(it.t * TAMANHO * alt * (0.25 + 0.75 * e) * s * Math.min(1, e * 4));
    }
  }
  return { grupo, anima, conjuntos };
}
