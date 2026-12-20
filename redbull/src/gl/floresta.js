// Cenário da hero: uma floresta montada em estúdio (samambaias, musgo, araucárias e um facho de luz no meio, onde a lata
// fica), gerada como foto (fonte/estudio/). A foto ganha volume pelo mapa de profundidade (fonte/floresta/prepara.py): a
// câmera anda com o cursor e avança com a rolagem, e o que está perto se mexe mais. Por cima, em shader: a névoa do set,
// que corre baixa sobre o musgo e nasce espessa na entrada, o orvalho que cintila quando a luz muda, o pó boiando no
// facho e um véu mais escuro no alto, onde fica o letreiro branco. Na saída a câmera entra no set, a névoa fecha e o
// título some nela.
import * as THREE from 'three';
import { aCadaQuadro, tela } from '../motion/rolagem.js';
import { amortece, clamp, dpr, estreito, faixa, suave, REDUZIDO } from '../motion/util.js';

const FOTO = { largo: [2560, 1440], estreito: [1087, 1800] };   // public/img/hero/floresta(-m).webp
const MARGEM = { largo: 1.07, estreito: 1.05 };   // zoom de folga: a paralaxe nunca mostra a borda da foto
const FUGA = [0.5, 0.42];          // o fundo do set, onde cai o facho de luz (na foto): para onde a câmera avança
const DESVIO = [0.02, 0.013];      // quanto o perto anda com o cursor (fração da tela)
const AVANCO = 0.16, EMPURRA = 0.05;   // na saída: o perto cresce 16%, tudo 5%
const NEVOA = '#9fbdb9';           // a névoa do set (fonte/estudio/saida/info.json), um pouco mais funda
const VEU = 0.4;                   // quanto o alto escurece (o letreiro branco fica legível em cima do facho)

const VERT = 'out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const frag = (fino) => /* glsl */`
precision highp float;
layout(location = 0) out highp vec4 pcSaida;
#define gl_FragColor pcSaida
#define ITER ${fino ? 3 : 5}
uniform sampler2D tFoto; uniform sampler2D tProf;
uniform vec2 uTela, uVis, uC, uFoco, uDesvio, uCursor, uGrade;
uniform float uAp, uZoom, uAvanco, uT, uSai, uNevoa, uK, uVeu;
uniform vec3 uCorNevoa;
in vec2 vUv;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec2 h22(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ return .5 * n2(p) + .27 * n2(p * 2.03 + 3.1) + .15 * n2(p * 4.07 - 1.7)${fino ? '' : ' + .08 * n2(p * 8.1 + 5.3)'}; }
// a foto e a profundidade (0 longe, 1 perto), com y para baixo
vec3 foto(vec2 q){ return texture(tFoto, vec2(q.x, 1. - q.y)).rgb; }
float prof(vec2 q){ return texture(tProf, vec2(q.x, 1. - q.y)).r; }
// do pixel para a foto: em repouso o pixel s vê q = uC + (s - .5) * uVis / uZoom; com a câmera andando, um ponto de
// profundidade d aparece em uFoco + (repouso - uFoco) * (1 + uAvanco * d) + uDesvio * d. Inverte por iteração.
vec2 paraFoto(vec2 s, out float d){
  vec2 q = uC + (s - .5) * uVis / uZoom; d = 0.;
  for (int i = 0; i < ITER; i++) {
    d = prof(clamp(q, .001, .999));
    vec2 r = uFoco + (s - uFoco - uDesvio * d) / (1. + uAvanco * d);
    q = uC + (r - .5) * uVis / uZoom;
  }
  return clamp(q, .001, .999);
}
void main(){
  vec2 s = vec2(vUv.x, 1. - vUv.y), px = s * uTela, ss = s * vec2(uTela.x / uTela.y, 1.);
  float d; vec2 q = paraFoto(s, d);
  vec3 c0 = foto(q), c = c0;
  float longe = 1. - d, T = uT;
  // névoa: bancos que correm devagar entre os troncos (só no fundo) e uma faixa rente ao chão do meio da mata
  vec2 g = vec2(q.x * uAp, q.y);
  float n1 = fbm(g * vec2(2.1, 3.3) + vec2(T * .016, T * .003));
  float nb = fbm(g * vec2(4.3, 5.8) - vec2(T * .028, -T * .005) + n1 * .9);
  float banco = smoothstep(.42, .86, n1 * .55 + nb * .5);
  float neb = smoothstep(.3, .95, longe) * (.04 + .14 * banco) + exp(-pow((q.y - .78) / .08, 2.)) * smoothstep(.15, .6, longe) * .22 * banco;
  neb += uNevoa * (.6 + .4 * longe) * (.82 + .18 * banco);
  float fecha = uSai * (.12 + .38 * longe) * (.75 + .25 * banco);
  c = mix(c, uCorNevoa * (.85 + .3 * banco), clamp(neb, 0., .97));
  c = mix(c, uCorNevoa * .8, clamp(fecha, 0., .9));
  // véu no alto: o letreiro branco fica legível mesmo em cima do facho de luz; e as bordas um pouco mais escuras, como numa
  // foto de set (os rótulos miúdos dos cantos ficam em cima delas)
  c *= 1. - uVeu * (1. - smoothstep(.02, .64, s.y)) * (.75 + .25 * smoothstep(.2, .6, longe));
  c *= 1. - .3 * smoothstep(.42, .78, length((s - vec2(.5, .42)) * vec2(uTela.x / uTela.y * .62, 1.)));
  // geada que cintila: só onde a foto é clara e sem cor (gelo) e perto; cada cristal acende quando a luz passa por ele
  float l0 = dot(c0, vec3(.2126, .7152, .0722)), mx = max(c0.r, max(c0.g, c0.b)), sat = (mx - min(c0.r, min(c0.g, c0.b))) / (mx + 1e-3);
  float gelo = smoothstep(.025, .11, l0) * (1. - smoothstep(.3, .62, sat)) * smoothstep(.3, .75, d);
  vec2 gc = q * uGrade, id = floor(gc), o = h22(id);
  float h = h2(id + 7.3), dc = length(fract(gc) - (.2 + .6 * o));
  float fase = h * 6.283 + T * (.5 + 1.3 * h) + dot(uCursor - s, vec2(6.5, 4.5)) * (h - .5) * 9.;
  float pisca = pow(.5 + .5 * sin(fase), 28.) * step(.9, h);
  float perto = 1. + 1.4 * exp(-pow(length((uCursor - s) * vec2(uTela.x / uTela.y, 1.)) / .32, 2.));
  c += vec3(.8, .9, 1.) * pisca * smoothstep(.42, .05, dc) * gelo * 2.2 * perto * (1. - uNevoa);
  // cristais de gelo no ar, em três camadas (perto, meio, longe), descendo devagar; os de perto, grandes e borrados
  vec3 ar = vec3(0.);
  for (int i = 0; i < 3; i++) {
    float fi = float(i), z = 1. - fi * .3, esc = 7. + fi * 7.;
    vec2 fs = uFoco * vec2(uTela.x / uTela.y, 1.);
    vec2 u = ((ss - fs) / (1. + uAvanco * z * .9) + fs - uDesvio * vec2(uTela.x / uTela.y, 1.) * z * 1.6) * esc;
    u += vec2(T * (.05 - fi * .012) + sin(T * .11 + fi * 2.) * .4, -T * (.2 - fi * .05));
    vec2 ic = floor(u), oc = h22(ic + fi * 19.);
    vec2 pos = .2 + .6 * oc + .1 * vec2(sin(T * (.35 + oc.x) + oc.y * 9.), cos(T * (.42 + oc.y) + oc.x * 7.));
    float r = length(fract(u) - pos) / esc * uTela.y;
    float raio = mix(6., 1., fi / 2.) * uK;
    float disco = smoothstep(raio, raio * mix(.15, .5, fi / 2.), r) * step(.74, h2(ic + 3.1 + fi));
    float brilho = .3 + .7 * pow(.5 + .5 * sin(T * (1.1 + 2. * oc.x) + oc.y * 30.), 5.);
    ar += disco * brilho * mix(.22, .5, fi / 2.);
  }
  c += vec3(.78, .88, 1.) * ar * (1. - .7 * uNevoa);
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb += (h2(px + fract(T)) - .5) / 255.;   // ruído contra as faixas no escuro (depois do sRGB)
}`;

export async function criaFloresta(canvas, { titulo, rotulos = [] }) {
  const fino = estreito(), lay = fino ? 'estreito' : 'largo', AP = FOTO[lay][0] / FOTO[lay][1];
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setClearColor(0x141c2e, 1);
  const tl = new THREE.TextureLoader();
  const carrega = (n, srgb) => tl.loadAsync(n).then((t) => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; });
  const suf = fino ? '-m' : '';
  const [foto, prof] = await Promise.all([carrega(`./img/hero/floresta${suf}.webp`, true), carrega(`./img/hero/floresta-prof${suf}.webp`, false)]);
  const cena = new THREE.Scene(), cam = new THREE.Camera();
  const U = {
    tFoto: { value: foto }, tProf: { value: prof }, uTela: { value: new THREE.Vector2() }, uVis: { value: new THREE.Vector2(1, 1) }, uC: { value: new THREE.Vector2(0.5, 0.5) },
    uFoco: { value: new THREE.Vector2(0.5, 0.45) }, uDesvio: { value: new THREE.Vector2() }, uCursor: { value: new THREE.Vector2(0.5, 0.5) }, uGrade: { value: new THREE.Vector2(800, 450) },
    uAp: { value: AP }, uZoom: { value: MARGEM[lay] }, uAvanco: { value: 0 }, uT: { value: 0 }, uSai: { value: 0 }, uNevoa: { value: REDUZIDO ? 0 : 1 }, uK: { value: 1 }, uVeu: { value: VEU },
    uCorNevoa: { value: new THREE.Color(NEVOA) },   // Color com o sRGB do CSS: o three guarda linear
  };
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: frag(fino), uniforms: U, depthTest: false, depthWrite: false }));
  quad.frustumCulled = false; cena.add(quad);

  // enquadramento: a foto cobre a tela com uma folga; em tela larga demais corta em cima (o chão fica), em pé corta dos lados
  let W = 0, H = 0, k = 1, centroY = 0.5;
  function enquadra() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return false;
    if (w === W && h === H) return true;
    // a foto tem 2560 px: no computador, mais que 1,25 de densidade não acrescenta nada e pesa na placa de vídeo
    W = w; H = h; k = dpr(fino ? 1.6 : 1.25); renderer.setPixelRatio(k); renderer.setSize(W, H, false);
    const a = W / H, vis = a > AP ? [1, AP / a] : [a / AP, 1], Z = MARGEM[lay];
    const meia = vis[1] / Z / 2; centroY = clamp(0.56, meia, 1 - meia);
    U.uVis.value.set(vis[0], vis[1]); U.uC.value.set(0.5, centroY); U.uTela.value.set(W * k, H * k); U.uK.value = k;
    // o fundo da mata, na tela
    const fx = fino ? 0.5 : FUGA[0];
    U.uFoco.value.set(0.5 + (fx - 0.5) * Z / vis[0], 0.5 + (FUGA[1] - centroY) * Z / vis[1]);
    // uma célula de geada a cada ~2,6 px da tela (quadrada na foto)
    const cx = (W * k) / (vis[0] / Z) / 2.6; U.uGrade.value.set(cx, cx / AP);
    return true;
  }

  let comecou = REDUZIDO, nevoa = REDUZIDO ? 0 : 1, t0 = null;
  const cur = { x: 0.5, y: 0.5 }, des = { x: 0, y: 0 };
  aCadaQuadro((tempo, dt) => {
    if (tela.y > tela.h * 1.02 || !enquadra()) return;
    const p = clamp(tela.y / tela.h), T = REDUZIDO ? 6 : tempo;
    // entrada: a mata aparece no meio da névoa, que abre em 2,6 s
    if (comecou && !REDUZIDO) { t0 ??= tempo; nevoa = 1 - suave(clamp((tempo - t0) / 2.6)); }
    U.uNevoa.value = nevoa;
    // câmera: segue o cursor de leve e respira; no toque só respira
    const mx = REDUZIDO || !tela.temMouse ? 0 : tela.px - 0.5, my = REDUZIDO || !tela.temMouse ? 0 : tela.py - 0.5;
    cur.x = amortece(cur.x, tela.temMouse ? tela.px : 0.5, 3, dt); cur.y = amortece(cur.y, tela.temMouse ? tela.py : 0.5, 3, dt);
    des.x = amortece(des.x, -mx * DESVIO[0], 2.4, dt); des.y = amortece(des.y, -my * DESVIO[1], 2.4, dt);
    const respira = REDUZIDO ? 0 : 1;
    U.uDesvio.value.set(des.x + Math.sin(T * 0.19) * 0.004 * respira, des.y + Math.sin(T * 0.23 + 1) * 0.003 * respira - p * 0.012);
    U.uCursor.value.set(cur.x, cur.y);
    // saída: a câmera avança para o fundo da mata, a névoa fecha e o vidro congela
    const sai = REDUZIDO ? 0 : p;
    U.uAvanco.value = AVANCO * suave(sai) + 0.05 * nevoa;   // na entrada a câmera vem um pouco à frente e recua
    U.uZoom.value = MARGEM[lay] * (1 + EMPURRA * suave(sai));
    U.uSai.value = suave(faixa(sai, 0.05, 0.85));
    U.uT.value = T % 1000;
    // o título some na névoa: apaga, desfoca e sobe um pouco, com os adesivos colados nele
    if (titulo.dataset.pronto) {
      const s = REDUZIDO ? 0 : suave(faixa(p, 0.03, 0.4));
      titulo.style.opacity = s > 0.001 ? (1 - s).toFixed(3) : '';
      titulo.style.filter = s > 0.001 && !fino ? `blur(${(s * 14).toFixed(1)}px)` : '';
      titulo.style.translate = s > 0.001 ? `0 ${(-s * 0.05 * H).toFixed(1)}px` : '';
      for (const r of rotulos) r.style.opacity = s > 0.001 ? (1 - s).toFixed(3) : '';   // os rótulos dos cantos apagam junto
    }
    renderer.render(cena, cam);
  });
  return {
    entra() { if (comecou && !REDUZIDO) return; comecou = true; setTimeout(() => { titulo.dataset.pronto = '1'; }, REDUZIDO ? 0 : 1900); },
    renderer, U,
  };
}
