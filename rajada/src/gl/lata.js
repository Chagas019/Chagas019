// A lata: malha do Blender (lata.glb), rótulo por sabor com troca em degradê, curvas de nível na pintura e gotas que
// refratam a arte.
import * as THREE from 'three';

// troca o ambiente do metal por uma mistura de dois (a floresta de estúdio da hero e o estúdio dos sabores), com o mesmo
// PMREM
const AMBIENTE = { envB: { value: null }, uEnvMix: { value: 0 } };
const AMOSTRA = 'uniform samplerCube envB; uniform float uEnvMix;\nvec4 amostraEnv(vec3 d, float lod){ return mix(textureLod(envMap, d, lod), textureLod(envB, d, lod), uEnvMix); }\n';
export function misturaAmbiente(s) {
  s.uniforms.envB = AMBIENTE.envB; s.uniforms.uEnvMix = AMBIENTE.uEnvMix;
  s.fragmentShader = s.fragmentShader.replace('#include <envmap_physical_pars_fragment>', AMOSTRA + THREE.ShaderChunk.envmap_physical_pars_fragment.replaceAll('textureLod( envMap,', 'amostraEnv('));
}
export const ambiente = AMBIENTE;

const GLSL_CABECA = /* glsl */`
  uniform sampler2D tA; uniform sampler2D tB; uniform sampler2D tCont; uniform sampler2D tGotas;
  uniform vec3 uPA; uniform vec3 uPB; uniform float uTroca; uniform float uAgua;
  varying vec2 vRot; varying vec3 vLado; varying vec3 vEixo;
  float ruido(vec2 p){ return sin(p.x*3.1+sin(p.y*2.3)*1.4)*.5+sin(p.y*4.7+sin(p.x*1.9)*1.2)*.5; }
`;

export function materialRotulo({ contornos, gotas, env }) {
  const u = { tA: { value: null }, tB: { value: null }, tCont: { value: contornos }, tGotas: { value: gotas }, uPA: { value: new THREE.Color() }, uPB: { value: new THREE.Color() }, uTroca: { value: 0 }, uAgua: { value: 1 }, uCentro: { value: new THREE.Vector3() }, uRaio: { value: 1 }, uAltura: { value: 1 }, uBase: { value: new THREE.Matrix4() } };
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: 0.3, envMap: env, envMapIntensity: 1, clearcoat: 1, clearcoatRoughness: 0.05 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u); misturaAmbiente(s);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vRot; varying vec3 vLado; varying vec3 vEixo; uniform mat4 uBase;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vRot = vec2(uv.x, 1. - uv.y); vLado = (uBase * modelMatrix * vec4(position,1.)).xyz; vEixo = normalize(normalMatrix * vec3(0.,1.,0.));');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + GLSL_CABECA)
      .replace('#include <map_fragment>', /* glsl */`
        vec4 gota = texture2D(tGotas, vRot);
        float agua = gota.a * uAgua;
        vec2 gN = (gota.rg * 2. - 1.) * agua;
        vec2 uvR = vRot - gN * vec2(.0065, .013);
        float corte = vLado.x * .78 + vLado.y * .42 + .16 * ruido(vLado.xy * 1.3 + vRot * 2.);
        float troca = smoothstep(-.46, .46, (uTroca * 2. - 1.) * 1.95 - corte);
        vec4 rotA = texture2D(tA, uvR), rotB = texture2D(tB, uvR);
        float cont = texture2D(tCont, uvR).r;
        vec3 pint = mix(uPA, uPB, troca);
        float tinta = mix(rotA.a, rotB.a, troca);
        vec3 arte = mix(rotA.rgb * rotA.a, rotB.rgb * rotB.a, troca) / max(tinta, .001);
        pint *= 1. + .42 * cont * (1. - tinta);
        // dentro da gota: borda escura e um reforço de luz no lado de baixo
        float aro = agua * smoothstep(.45, 1., length(gN));
        pint *= 1. - .34 * aro; arte *= 1. - .30 * aro;
        diffuseColor.rgb = mix(pint, arte, tinta);
        float brilhoGota = agua * max(0., dot(gN, normalize(vec2(.42, -.9)))) ;
      `)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.31 + .12 * cont, .52, tinta);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mix(.96, .04, tinta);')
      .replace('#include <normal_fragment_maps>', /* glsl */`
        #include <normal_fragment_maps>
        vec3 ladoT = normalize(cross(normalize(vEixo), nonPerturbedNormal)); vec3 ladoB = normalize(vEixo);
        normal = normalize(normal + (ladoT * gN.x + ladoB * gN.y) * .42);
      `)
      .replace('#include <clearcoat_normal_fragment_maps>', /* glsl */`
        #include <clearcoat_normal_fragment_maps>
        clearcoatNormal = normalize(nonPerturbedNormal + (ladoT * gN.x + ladoB * gN.y) * 1.25);
      `)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * brilhoGota * .34;');
  };
  m.userData.u = u;
  return m;
}

/** monta a lata dentro de grupos: `base` (posição e inclinação) > `giro` (volta em torno do eixo) */
export function montaLata(gltf, { env, contornos, gotas }) {
  const base = new THREE.Group(), giro = new THREE.Group(); base.add(giro);
  const rot = materialRotulo({ contornos, gotas, env });
  const alum = new THREE.MeshStandardMaterial({ color: 0xd9dad9, metalness: 1, roughness: 0.24, envMap: env, envMapIntensity: 1.05 });
  const tampa = new THREE.MeshStandardMaterial({ color: 0xcfd0cf, metalness: 1, roughness: 0.3, envMap: env, envMapIntensity: 1 });
  alum.onBeforeCompile = misturaAmbiente; tampa.onBeforeCompile = misturaAmbiente;
  const modelo = gltf.scene; modelo.position.y = -0.6115;
  modelo.traverse((o) => {
    if (!o.isMesh) return;
    const n = o.name + (o.material?.name ?? '');
    o.material = /pintura/.test(n) ? rot : /tampa/.test(n) ? tampa : alum;
    o.frustumCulled = false;
  });
  giro.add(modelo);
  return { base, giro, rot, u: rot.userData.u };
}
