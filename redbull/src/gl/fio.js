// O fio de chá entre a lata e o copo: líquido traçado na placa, com a vazão correndo por um vetor. Onde o cursor (ou o
// dedo) toca, a vazão para; o que já passou termina de cair em gotas.
import { aCadaQuadro, naTela } from '../motion/rolagem.js';
import { clamp, dpr, REDUZIDO } from '../motion/util.js';
import { quadroGL } from './quadro-gl.js';

const N = 160;                        // amostras da vazão ao longo do fio
// pontos do fio em fração do canvas: saída na boca e chegada no chá
const BOCA = [0.612, 0.066], CHEGADA = [0.268, 0.955];

const FRAG = /* glsl */`
in vec2 uv; out vec4 cor;
uniform vec2 uTam; uniform float uT; uniform sampler2D tVazao; uniform vec2 uBoca; uniform vec2 uFim; uniform float uChega;
float h1(float n){ return fract(sin(n) * 43758.5453); }
float n1(float x){ float i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(h1(i), h1(i+1.), f); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float vazao(float s){ return texture(tVazao, vec2(clamp(s, 0., 1.), .5)).r * 1.25; }
// s = 0 na boca, 1 no chá; y em px
float eixo(float s){ float k = 1. - s; return mix(uFim.x, uBoca.x, k * k * (.72 + .28 * k)) * uTam.x + (n1(s * 2.2 - uT * .9) - .5) * 5. * s * uTam.y / 480.; }
float largura(float s){ float esc = uTam.y / 480.; return esc * (9.2 + 15. * exp(-s * 9.) + 5.2 * exp(-s * 2.4)); }
// distância ao líquido
float mapa(vec3 p){
  float s = (p.y / uTam.y - uBoca.y) / (uFim.y - uBoca.y);
  float ss = clamp(s, 0., 1.);
  float w = largura(ss);
  float corre = pow(ss, .72) * 7.5 - uT * 3.1;
  float q = vazao(ss);
  // a vazão parcial afina e quebra em gotas
  float raio = w * (smoothstep(.05, .7, q) + .9 * max(0., q - 1.));
  vec2 c = vec2(p.x - eixo(ss), p.z);
  float a = ss * 6.2 - uT * 1.5 + 1.1 * n1(corre * .6);
  float cs = cos(a), sn = sin(a); c = mat2(cs, -sn, sn, cs) * c;
  float ang = atan(c.y, c.x);
  float onda = .17 * sin(ang * 2. + corre * 1.7) + .10 * sin(ang * 3. - corre * 2.3) + .20 * (n2(vec2(ang * 1.2 + 3., corre * 1.5)) - .5);
  float r = raio * (1. + onda * (.55 + .45 * q));
  float d = length(c * vec2(1., 1.32 - .2 * ss)) - r;
  float fora = max(-s, s - 1.) * uTam.y;
  if (q < .04) d += (.04 - q) * 160.;
  return max(d * .62, fora);
}
vec3 normal(vec3 p){ float e = 1.1 * uTam.y / 480.; return normalize(vec3(mapa(p+vec3(e,0,0))-mapa(p-vec3(e,0,0)), mapa(p+vec3(0,e,0))-mapa(p-vec3(0,e,0)), mapa(p+vec3(0,0,e))-mapa(p-vec3(0,0,e)))); }
// estúdio que o líquido reflete e refrata
vec3 estudio(vec3 d){
  float esq = smoothstep(.30, .62, -d.x) * smoothstep(-.7, .2, -d.y + .3), dir = smoothstep(.52, .78, d.x) * smoothstep(-.6, .4, .4 - d.y);
  float teto = smoothstep(.35, .9, -d.y);
  float faixa = smoothstep(.10, .0, abs(d.x - .12)) * .8;
  return vec3(1.,.97,.9) * (esq * 1.5 + dir * 1.0 + teto * .9 + faixa * .55) + vec3(.03,.06,.04);
}
void main(){
  vec2 px = vec2(uv.x, 1. - uv.y) * uTam;
  float s = (px.y / uTam.y - uBoca.y) / (uFim.y - uBoca.y);
  float perto = abs(px.x - eixo(clamp(s,0.,1.)));
  float W = largura(clamp(s, 0., 1.)) * 1.7;
  vec4 saida = vec4(0.);
  if (perto < W && s > -.01 && s < 1.01) {
    float z = W; vec3 ro = vec3(px, z); bool bateu = false; float dmin = 1e3;
    for (int i = 0; i < 34; i++) { float d = mapa(ro); dmin = min(dmin, d); if (d < .22) { bateu = true; break; } ro.z -= max(d, .25); if (ro.z < -W) break; }
    float cob = bateu ? 1. : smoothstep(1.1, .0, dmin);
    if (cob > .01) {
      if (!bateu) ro.z = 0.;
      vec3 n = normal(ro); vec3 v = vec3(0., 0., 1.);
      float fres = .03 + .97 * pow(1. - clamp(dot(n, v), 0., 1.), 4.);
      vec3 rf = refract(-v, n, 1. / 1.33);
      float esp = clamp(dot(n, v), 0., 1.);                                  // miolo grosso, borda fina
      float grosso = esp * largura(clamp(s,0.,1.)) / 9. * (uTam.y > 0. ? 480. / uTam.y : 1.);
      vec3 luz = estudio(normalize(rf + vec3(n.x * .9, n.y * .5, 0.)));
      vec3 absorve = exp(-grosso * vec3(.20, .62, 1.75));
      vec3 base = vec3(.96, .50, .12) * absorve;
      vec3 c = base * (.18 + 1.35 * luz);
      // veios claros que descem com o líquido
      float corre = pow(clamp(s,0.,1.), .72) * 7.5 - uT * 3.1;
      float veio = smoothstep(.60, .92, n2(vec2((px.x - eixo(clamp(s,0.,1.))) / W * 5.5 + n.x * 2., corre * 1.9)));
      c += vec3(1., .56, .16) * veio * .55 * (.4 + esp);
      c += estudio(reflect(-v, n)) * fres * .85;
      float brilho = pow(max(0., dot(reflect(normalize(vec3(.5,.65,-.6)), n), v)), 42.);
      c += vec3(1.,.95,.86) * brilho * .9;
      // some no fundo escuro da boca e entra no chá
      float entra = smoothstep(-.005, .03, s) * (1. - smoothstep(.965, 1.0, s) * .55);
      c *= mix(.45, 1., smoothstep(0., .07, s));
      c = c / (1. + c * .18);
      saida = vec4(pow(c, vec3(.92)), 1.) * cob * entra;
    }
  }
  // anéis onde o fio bate
  vec2 f = (px - uFim * uTam - vec2(0., uTam.y * .004)) / (uTam.y / 480.) / vec2(1., .36);
  float rr = length(f);
  if (rr < 74. && px.y > uTam.y * .8) {
    float on = sin(rr * .36 - uT * 11.) * exp(-rr * .042) * smoothstep(2., 12., rr) * uChega;
    float al = max(0., on) * .34;
    vec3 ca = mix(vec3(1., .74, .40), vec3(1., .95, .85), smoothstep(.4, 1., on));
    float esc = max(0., -on) * .22;
    vec4 an = vec4(ca * al, al + esc * .6);
    saida = saida + an * (1. - saida.a);
  }
  cor = saida;
}`;

export function criaFio(canvas) {
  let q; try { q = quadroGL(canvas, FRAG); } catch (e) { console.error(e); return null; }
  if (!q) {
    const lado = (sinal) => Array.from({ length: 25 }, (_, i) => { const s = i / 24, k = 1 - s, x = CHEGADA[0] + (BOCA[0] - CHEGADA[0]) * k * k * (0.72 + 0.28 * k), w = (9.2 + 15 * Math.exp(-s * 9) + 5.2 * Math.exp(-s * 2.4)) / 300; return `${((x + sinal * w * 0.8) * 100).toFixed(2)}% ${((BOCA[1] + (CHEGADA[1] - BOCA[1]) * s) * 100).toFixed(2)}%`; });
    Object.assign(canvas.style, { clipPath: `polygon(${[...lado(-1), ...lado(1).reverse()].join(',')})`, background: 'linear-gradient(100deg, #6b3009, #b8621d 46%, #7a3a0d 58%, #4b2006)' });
    return null;
  }
  const tex = q.textura('tVazao'); const v = new Float32Array(N).fill(REDUZIDO ? 1 : 0), tmp = new Float32Array(N), by = new Uint8Array(N);
  let ativo = false, pausa = null, W = 0, H = 0, chega = 0, mola = 1;
  const eixoX = (s) => { const k = 1 - s; return CHEGADA[0] + (BOCA[0] - CHEGADA[0]) * k * k * (0.72 + 0.28 * k); };
  const dedo = (cx, cy) => {
    const r = canvas.getBoundingClientRect(); if (!r.width) return null;
    const x = (cx - r.left) / r.width, y = (cy - r.top) / r.height, s = (y - BOCA[1]) / (CHEGADA[1] - BOCA[1]);
    if (s < -0.01 || s > 1) return null;
    const meia = (0.055 + 0.07 * Math.exp(-s * 7)) * 1.25;
    return Math.abs(x - eixoX(clamp(s))) < meia ? clamp(s) : null;
  };
  addEventListener('pointermove', (e) => { if (ativo) pausa = dedo(e.clientX, e.clientY); }, { passive: true });
  addEventListener('pointerdown', (e) => { if (ativo) pausa = dedo(e.clientX, e.clientY); }, { passive: true });
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, (e) => { if (e.pointerType === 'touch') pausa = null; }, { passive: true });
  naTela(canvas, () => { ativo = true; }, () => { ativo = false; if (!REDUZIDO) v.fill(0); chega = 0; }, '0%');

  aCadaQuadro((t, dt) => {
    if (!ativo) return;
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w) return;
    const k = dpr(innerWidth < 768 ? 1.5 : 1.6); if (w !== W || h !== H) { W = w; H = h; q.tamanho(Math.round(w * k), Math.round(h * k)); }
    // a vazão desce, acelerando com a queda; com o dedo no meio, nada passa dele, só uma gota de vez em quando
    const m = pausa === null ? -1 : Math.round(pausa * (N - 1));
    const c = (t * 2.1 + 0.35 * Math.sin(t * 1.9)) % 1, gota = c < 0.07 ? 0.42 * Math.sin((c / 0.07) * Math.PI) : 0;
    for (let i = 0; i < N; i++) {
      const s = i / (N - 1), vel = 1.05 + 2.1 * s, j = i - vel * dt * (N - 1), k0 = Math.floor(j), f = j - k0;
      if (m >= 0 && i >= m && j <= m) tmp[i] = gota;
      else tmp[i] = j < 0 ? 1 : v[k0] * (1 - f) + v[Math.min(N - 1, k0 + 1)] * f;
    }
    // o chá se acumula um pouco acima do dedo
    if (m > 0) for (let i = Math.max(0, m - 8); i < m; i++) tmp[i] = Math.min(1.25, tmp[i] + 0.25 * ((i - m + 8) / 8));
    for (let i = 0; i < N; i++) v[i] = tmp[i];
    for (let i = 0; i < N; i++) { const d = m - i, ponta = m > 0 && d >= 0 && d < 7 ? Math.sqrt(1 - ((6 - d) / 6.4) ** 2) : 1; by[i] = Math.round(clamp((v[i] * ponta) / 1.25) * 255); };
    chega += ((v[N - 1] > 0.3 ? 1 : 0) - chega) * (1 - Math.exp(-5 * dt));
    tex.dados(by, N, 1);
    q.u2('uTam', canvas.width, canvas.height); q.u1('uT', REDUZIDO ? 1.7 : t % 600); q.u2('uBoca', ...BOCA); q.u2('uFim', ...CHEGADA); q.u1('uChega', chega);
    q.desenha();
  });
  return { v };
}
