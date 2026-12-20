// Rodapé: o fundo é a mata escura com geada (fonte/floresta/, a primeira versão do pedido da floresta), o letreiro vem em
// branco e as gotas de chá em 3D ficam por cima dele, tudo num canvas só, do tamanho do rodapé. As gotas refratam as
// letras e a mata, seguem o cursor e voltam para a forma redonda; a mata tem paralaxe pela profundidade (o cursor anda a
// câmera), névoa correndo e geada que cintila quando a luz muda.
import { aCadaQuadro, naTela, tela } from '../motion/rolagem.js';
import { amortece, clamp, dpr, estreito, REDUZIDO } from '../motion/util.js';
import { quadroGL } from './quadro-gl.js';

// [x, y, raio] em fração da largura do letreiro, a partir do canto dele; cada gota é um núcleo e duas partes soltas.
// Ficam no alto do B e do último l de "Red Bull", acima do corte do pé da página.
const GOTAS = [[0.585, 0.06, 0.05], [0.905, 0.12, 0.048], [0.6, 0.17, 0.0125], [0.92, 0.23, 0.014]];
const NB = GOTAS.length * 3 + 1;
const FOTO = { largo: 2560 / 1440, estreito: 1087 / 1800 };   // public/img/rodape/floresta(-m).webp
const ZOOM = { largo: 1.24, estreito: 1.12 };                 // a foto presa em cima: o chão claro de geada fica embaixo do corte
const DESVIO = [0.016, 0.01];                                 // quanto o perto anda com o cursor (fração do rodapé)

const FRAG = /* glsl */`
in vec2 uv; out vec4 cor;
uniform vec2 uTam; uniform vec2 uLetraO; uniform vec2 uLetraT; uniform float uEsc; uniform sampler2D tLetra; uniform vec4 uB[${NB}]; uniform float uT;
uniform sampler2D tFoto; uniform sampler2D tProf; uniform vec2 uVis; uniform vec2 uC; uniform float uZoom; uniform vec2 uDesvio; uniform vec2 uRato; uniform float uAp;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec2 h22(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ return .5 * n2(p) + .3 * n2(p * 2.03 + 3.1) + .2 * n2(p * 4.07 - 1.7); }
float suaveMin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * h * k / 6.; }
float mapa(vec3 p){ float d = 1e5; for (int i = 0; i < ${NB}; i++) { vec4 b = uB[i]; if (b.z < .5) continue; d = suaveMin(d, length(p - vec3(b.xy, 0.)) - b.z, 24. * uEsc + b.z * .42); } return d; }
float plano(vec2 p){ return mapa(vec3(p, 0.)); }
vec3 normal(vec3 p){ float e = 1.2 * uEsc; return normalize(vec3(mapa(p+vec3(e,0,0))-mapa(p-vec3(e,0,0)), mapa(p+vec3(0,e,0))-mapa(p-vec3(0,e,0)), mapa(p+vec3(0,0,e))-mapa(p-vec3(0,0,e)))); }
// o letreiro branco, em cor já multiplicada pelo alfa
vec4 letra(vec2 px){ vec2 q = (px - uLetraO) / uLetraT; if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) return vec4(0.); return texture(tLetra, q); }
// a mata: a foto cobre o rodapé com folga; cada pixel acha por iteração o ponto da foto que cai nele com a câmera andando
// (o perto anda mais). Névoa correndo no fundo, geada que cintila perto e um véu que escurece para baixo, onde o letreiro
// branco fica em cima do chão de geada
vec3 mata(vec2 px, bool brilho){
  vec2 s = px / uTam, q = uC + (s - .5) * uVis / uZoom; float d = 0.;
  for (int i = 0; i < 3; i++) { d = texture(tProf, clamp(q, .001, .999)).r; q = uC + (s - uDesvio * d - .5) * uVis / uZoom; }
  q = clamp(q, .001, .999);
  vec3 c0 = texture(tFoto, q).rgb, c = c0;
  float n = fbm(vec2(q.x * 3.4, q.y * 4.2) + vec2(uT * .018, uT * .004));
  c = mix(c, vec3(.33, .4, .47), smoothstep(.42, .88, n) * .2 * smoothstep(.15, .85, 1. - d));
  if (brilho) {
    float l0 = dot(c0, vec3(.2126, .7152, .0722)), mx = max(c0.r, max(c0.g, c0.b)), sat = (mx - min(c0.r, min(c0.g, c0.b))) / (mx + 1e-3);
    float gelo = smoothstep(.36, .6, l0) * (1. - smoothstep(.25, .55, sat)) * smoothstep(.3, .75, d);
    vec2 gc = q * vec2(1., 1. / uAp) * (uTam.x / (uVis.x / uZoom) / 2.6), id = floor(gc), o = h22(id);   // um cristal a cada ~2,6 px
    float h = h2(id + 7.3), dc = length(fract(gc) - (.2 + .6 * o));
    float fase = h * 6.283 + uT * (.5 + 1.3 * h) + dot(uRato - s, vec2(6.5, 4.5)) * (h - .5) * 9.;
    c += vec3(.8, .9, 1.) * pow(.5 + .5 * sin(fase), 28.) * step(.9, h) * smoothstep(.42, .05, dc) * gelo * 1.6;
  }
  return c * (.86 - .34 * smoothstep(.42, 1., s.y));
}
vec3 ceu(vec3 d){
  // o que a gota reflete: a clareira fria no alto à esquerda e um recorte de luz à direita
  vec2 j = (d.xy - vec2(-.60, -.50)) / vec2(.20, .24);
  float jan = 1. - smoothstep(.82, 1.06, pow(pow(abs(j.x), 3.2) + pow(abs(j.y), 3.2), 1. / 3.2));
  float dir = smoothstep(.60, .84, d.x) * (1. - smoothstep(.30, .62, abs(d.y - .05)));
  return vec3(.86, .93, 1.) * (jan * .95 + dir * .3 + .06 * smoothstep(.2, -.8, d.y));
}
void main(){
  vec2 px = vec2(uv.x, 1. - uv.y) * uTam;
  vec4 l = letra(px);
  vec3 c = mata(px, true) * (1. - l.a) + l.rgb;
  float d0 = plano(px);
  // luz âmbar que a gota joga na mata e nas letras
  float ds = plano(px - vec2(10., 16.) * uEsc);
  c += vec3(.82, .46, .14) * .2 * smoothstep(26. * uEsc, -30. * uEsc, ds) * (1. - smoothstep(-2. * uEsc, 2. * uEsc, -d0));
  if (d0 < 2. * uEsc) {
    float z = 0., R = 120. * uEsc; vec3 ro = vec3(px, R); bool bateu = false;
    for (int i = 0; i < 40; i++) { float d = mapa(ro); if (d < .25 * uEsc) { bateu = true; break; } ro.z -= d * .92; if (ro.z < -4.) break; }
    if (bateu) {
      vec3 n = normal(ro); vec3 v = vec3(0, 0, 1); z = max(ro.z, 0.);
      float nv = clamp(dot(n, v), 0., 1.);
      float fres = .04 + .96 * pow(1. - nv, 3.6);
      // atravessa a gota: entra pela frente, sai por trás e cai na mata (um canal por desvio nas letras: o arco-íris da borda)
      float gr = 2. * z;
      vec2 base = -n.xy * z * 1.42 - n.xy * (1. - nv) * 26. * uEsc;
      vec4 lr = letra(px + base * .965), lg = letra(px + base), lb = letra(px + base * 1.04);
      vec3 atras = vec3(lr.r, lg.g, lb.b) * .9 + mata(px + base, false) * (1. - vec3(lr.a, lg.a, lb.a));
      vec3 absorve = exp(-(gr / (uEsc * 120.)) * vec3(.46, 1.18, 2.9) - vec3(.10, .34, .80));
      vec3 cg = atras * absorve * 1.25;
      // na mata escura quase não vem luz de trás: o corpo do chá acende âmbar, mais no meio (onde o vidro é mais fundo)
      cg += vec3(.62, .3, .07) * (.16 + .2 * smoothstep(.2, .95, nv)) * (1. - .6 * lg.a);
      // fundo da gota acende do lado oposto à luz
      float caus = pow(clamp(dot(normalize(vec3(n.xy, .35)), normalize(vec3(.55, .72, .42))), 0., 1.), 3.2);
      cg += vec3(1., .55, .13) * caus * .42 * (1. - .75 * lg.a);
      cg *= mix(.42, 1., smoothstep(.0, .46, nv));
      vec3 r = reflect(-v, n);
      cg += ceu(r) * (.3 + fres);
      float sp = pow(max(0., dot(r, normalize(vec3(.46, .58, .66)))), 60.); cg += vec3(1., .78, .5) * sp * .5;
      cg += vec3(.86, .93, .9) * fres * .14;
      c = mix(c, cg, smoothstep(1.2 * uEsc, -1.2 * uEsc, d0));
    }
  }
  cor = vec4(c + (h2(px + fract(uT)) - .5) / 255., 1.);
}`;

// a foto decodifica fora da thread principal (createImageBitmap): ela chega quando o rodapé está a uma tela e pouco, às
// vezes no meio de uma rolagem
const bitmap = (src) => fetch(src).then((r) => r.blob()).then((b) => createImageBitmap(b, { premultiplyAlpha: 'none', imageOrientation: 'none' }));

export async function criaGotas(rodape) {
  const canvas = rodape.querySelector('.rodape__fundo'), nome = rodape.querySelector('.rodape__nome'), svg = nome.querySelector('svg');
  let q; try { q = quadroGL(canvas, FRAG); } catch (e) { console.error(e); return null; }
  if (!q) return null;
  const fino = estreito(), lay = fino ? 'estreito' : 'largo', AP = FOTO[lay], suf = fino ? '-m' : '';
  // a textura do letreiro tem o tamanho do canvas (um pixel para um): sem mipmap, que na borda da caixa escolhia o nível borrado
  const tex = q.textura('tLetra', { premult: true }), texFoto = q.textura('tFoto'), texProf = q.textura('tProf');
  let fotos;
  try { fotos = await Promise.all([bitmap(`./img/rodape/floresta${suf}.webp`), bitmap(`./img/rodape/floresta-prof${suf}.webp`)]); } catch (e) { console.error(e); return null; }
  texFoto.imagem(fotos[0]); texProf.imagem(fotos[1]);
  for (const f of fotos) f.close();   // já estão na placa de vídeo: a cópia decodificada sai da memória
  const caminho = new Path2D(svg.querySelector('path').getAttribute('d')), vb = svg.viewBox.baseVal;
  let W = 0, H = 0, k = 1, LO = [0, 0], LT = [1, 1], ativo = false, feita = '', desenho = null;
  const vis = [1, 1], centro = [0.5, 0.5], des = { x: 0, y: 0 }, cur = { x: 0.5, y: 0.5 };
  const bolas = []; const unif = new Float32Array(NB * 4);
  const rato = { x: -1e4, y: -1e4, vx: 0, vy: 0, dentro: 0, px: 0, py: 0 };

  // o letreiro em branco, do mesmo desenho do SVG do rodapé
  function desenha(w, h, esc) {
    const chave = `${w}x${h}`; if (chave === feita) return; feita = chave;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.setTransform(esc, 0, 0, esc, 0, 0); g.fillStyle = '#fff'; g.fill(caminho, 'evenodd');
    tex.imagem(c); desenho = c;
  }

  function monta() {
    const r = canvas.getBoundingClientRect(), s = svg.getBoundingClientRect(); if (!r.width) return;
    k = dpr(1.5); W = r.width; H = r.height; q.tamanho(Math.round(W * k), Math.round(H * k));
    const u = s.width / vb.width;
    LO = [s.left - r.left, s.top - r.top]; LT = [s.width, s.height];
    desenha(Math.round(LT[0] * k), Math.round(LT[1] * k), u * k);
    // a foto cobre o rodapé com folga, presa quase no alto
    const a = W / H; vis[0] = a > AP ? 1 : a / AP; vis[1] = a > AP ? AP / a : 1;
    const Z = ZOOM[lay]; centro[0] = 0.5; centro[1] = vis[1] / Z / 2 + 0.02;
    bolas.length = 0;
    for (const [x, y, raio] of GOTAS) {
      const hx = LO[0] + x * s.width, hy = LO[1] + y * s.width, R = raio * s.width;
      bolas.push({ hx, hy, x: hx, y: hy, vx: 0, vy: 0, r: R, solto: 0.16, mola: 70 }, { hx, hy, x: hx, y: hy, vx: 0, vy: 0, r: R * 0.74, solto: 1, mola: 17 }, { hx, hy, x: hx, y: hy, vx: 0, vy: 0, r: R * 0.56, solto: 1.5, mola: 11 });
    }
  }
  monta(); nome.classList.add('vivo'); rodape.classList.add('vivo'); addEventListener('resize', monta);
  const leva = (e) => { const r = canvas.getBoundingClientRect(); rato.x = e.clientX - r.left; rato.y = e.clientY - r.top; };
  addEventListener('pointermove', (e) => { if (ativo) leva(e); }, { passive: true });
  addEventListener('pointerdown', (e) => { if (ativo) { leva(e); rato.px = rato.x; rato.py = rato.y; } }, { passive: true });
  naTela(rodape, () => { ativo = true; monta(); }, () => { ativo = false; }, '0%');

  aCadaQuadro((t, dt) => {
    if (!ativo || !W) return;
    const mvx = clamp((rato.x - rato.px) / Math.max(dt, 0.008), -1600, 1600), mvy = clamp((rato.y - rato.py) / Math.max(dt, 0.008), -1600, 1600);
    rato.vx += (mvx - rato.vx) * 0.35; rato.vy += (mvy - rato.vy) * 0.35; rato.px = rato.x; rato.py = rato.y;
    let perto = 1e9;
    const passos = 2, h = dt / passos;
    for (let s = 0; s < passos; s++) for (const b of bolas) {
      const dx2 = rato.x - b.x, dy2 = rato.y - b.y, d = Math.hypot(dx2, dy2), alcanceRato = b.r * 1.35 + 62 * (W / 1290);
      if (d < alcanceRato) { const f = (1 - d / alcanceRato) * b.solto; b.vx += (rato.vx * 5.2 + dx2 * 34) * f * h; b.vy += (rato.vy * 5.2 + dy2 * 34) * f * h; }
      const resp = REDUZIDO ? 0 : Math.sin(t * 0.8 + b.hx) * 1.2 * (b.solto > 0.5 ? 1 : 0);
      b.vx += (b.hx + resp - b.x) * b.mola * h; b.vy += (b.hy + resp * 1.4 - b.y) * b.mola * h;
      const at = Math.exp(-(b.solto > 0.5 ? 4.1 : 7.5) * h); b.vx *= at; b.vy *= at; b.x += b.vx * h; b.y += b.vy * h;
    }
    bolas.forEach((b, i) => { perto = Math.min(perto, Math.hypot(rato.x - b.x, rato.y - b.y) - b.r); unif.set([b.x * k, b.y * k, b.r * k, 0], i * 4); });
    const alvo = clamp(1 - perto / (54 * W / 1290)); rato.dentro += (alvo - rato.dentro) * (1 - Math.exp(-9 * dt));
    unif.set([rato.x * k, rato.y * k, rato.dentro * 25 * (W / 1290) * k, 0], bolas.length * 4);
    // a câmera da mata segue o cursor de leve (no toque e com movimento reduzido, fica parada)
    const mx = REDUZIDO || !tela.temMouse ? 0 : tela.px - 0.5, my = REDUZIDO || !tela.temMouse ? 0 : tela.py - 0.5;
    des.x = amortece(des.x, -mx * DESVIO[0], 2.4, dt); des.y = amortece(des.y, -my * DESVIO[1], 2.4, dt);
    cur.x = amortece(cur.x, tela.temMouse ? rato.x / W : 0.5, 3, dt); cur.y = amortece(cur.y, tela.temMouse ? rato.y / H : 0.5, 3, dt);
    q.u2('uTam', canvas.width, canvas.height); q.u2('uLetraO', LO[0] * k, LO[1] * k); q.u2('uLetraT', LT[0] * k, LT[1] * k);
    q.u1('uEsc', k * Math.max(0.42, W / 1290)); q.u1('uT', REDUZIDO ? 6 : t % 600); q.u4v('uB', unif);
    q.u2('uVis', vis[0], vis[1]); q.u2('uC', centro[0], centro[1]); q.u1('uZoom', ZOOM[lay]); q.u2('uDesvio', des.x, des.y); q.u2('uRato', cur.x, cur.y); q.u1('uAp', AP);
    q.desenha();
  });
  return { bolas, rato, get textura() { return desenho; } };
}
