/**
 * Passeio contínuo da home: uma câmera que atravessa o apartamento em 3D.
 *
 * Cada foto vira geometria: um mapa de relevo dá a distância de cada ponto, e uma segunda camada
 * ("fundo") guarda o que existe atrás dos móveis. Varanda, living, corredor, suíte e planta foram
 * calibrados no mesmo espaço, em metros: a câmera anda de verdade entre eles, uma parede passa na
 * frente dela, e o teto sai em placas. O desfoque de movimento usa a velocidade de cada ponto.
 *
 * Eixos: x para a direita, y para cima, a câmera olha para -z. Ângulos em radianos.
 */
interface Camera { p: V3; giro: number; incl: number; rol: number; f: number; h: number }
type V3 = [x: number, y: number, z: number];
type M4 = Float32Array;

/** max: maior valor de 1/distância guardado no mapa de relevo. */
interface Cena { nome: string; relevo: string; max: number; cam: Camera }

const cam = (p: V3, f: number, h: number, giro = 0, incl = 0, rol = 0): Camera => ({ p, giro, incl, rol, f, h });
const GIRO = -1.3; // o quanto a suíte está virada em relação ao living
const EIXO: V3 = [Math.cos(GIRO / 2), 0, -Math.sin(GIRO / 2)]; // direção da parede entre os dois
const FRENTE: V3 = [-Math.sin(GIRO / 2), 0, -Math.cos(GIRO / 2)];
const PAREDE = { p: [0.773, 0, -1.286] as V3, larg: 2.4, esp: 0.16 };
/** Distância entre as duas câmeras, para a parede ficar igualmente fora do quadro nas duas pontas. */
const VAO = 2 * (PAREDE.p[0] * EIXO[0] + PAREDE.p[2] * EIXO[2]) + PAREDE.larg;
const LIVING = cam([0, 1.5, 0], 0.925, 0.395);
const SUITE = cam([EIXO[0] * VAO, 1.5, EIXO[2] * VAO], 0.866, 0.35, GIRO);
const CORREDOR = cam([(EIXO[0] * VAO) / 2, 1.5, (EIXO[2] * VAO) / 2], 0.832, 0.443, GIRO / 2);
const VARANDA = cam([0.276, 1.287, 4.983], 0.6965, 0.4644, 0.119);
const PLANTA = cam([-1.416, 5.117, 5.248], 0.986, 0.5, -0.046, -0.303, 0.084);
const RUA = cam([0, 0, 0], 1.072, 0.5);

const CENAS: Cena[] = [
  { nome: 'fachada', relevo: 'fachada', max: 0.0504, cam: RUA },
  { nome: 'varanda', relevo: 'varanda', max: 0.4873, cam: VARANDA },
  { nome: 'living-dia', relevo: 'living-dia', max: 0.2448, cam: LIVING },
  { nome: 'suite-dia', relevo: 'suite-dia', max: 0.281, cam: SUITE },
  { nome: 'suite-noite', relevo: 'suite-dia', max: 0.281, cam: SUITE },
  { nome: 'corredor', relevo: 'corredor', max: 0.448, cam: CORREDOR },
  { nome: 'living-noite', relevo: 'living-dia', max: 0.2448, cam: LIVING },
  { nome: 'planta', relevo: 'planta', max: 0.155, cam: PLANTA },
];
const [FACHADA_, VARANDA_, LIVING_, SUITE_, SUITE_N, CORREDOR_, LIVING_N, PLANTA_] = CENAS.keys();
const USA = [[FACHADA_, VARANDA_, LIVING_], [LIVING_, SUITE_], [SUITE_, SUITE_N], [SUITE_N, CORREDOR_, LIVING_N], [LIVING_N, LIVING_, VARANDA_, PLANTA_]];
const COLS = 640, LINS = 360, BORDA = 0.06;
/** Centro do recorte em telas estreitas, por parada. */
const FOCO = [0.7, 0.46, 0.5, 0.5, 0.42, 0.55];
const DURACAO = [3.6, 2.8, 2.6, 3.1, 4.4];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const lim = (t: number) => Math.min(1, Math.max(0, t));
const macio = (t: number) => t * t * (3 - 2 * t);
const faixa = (a: number, b: number, t: number) => macio(lim((t - a) / (b - a)));
const suave = (t: number) => macio(t);
const mix3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const soma = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const entre = (a: Camera, b: Camera, t: number, giro = t, incl = t): Camera => ({
  p: mix3(a.p, b.p, t), giro: mix(a.giro, b.giro, giro), incl: mix(a.incl, b.incl, incl), rol: mix(a.rol, b.rol, incl), f: mix(a.f, b.f, t), h: mix(a.h, b.h, t),
});

/* ---------- matrizes ---------- */
const vezes = (a: M4, b: M4): M4 => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let l = 0; l < 4; l++) for (let k = 0; k < 4; k++) o[c * 4 + l] += a[k * 4 + l] * b[c * 4 + k];
  return o;
};
/** Da câmera para o mundo. */
const pose = (c: Camera): M4 => {
  const [cy, sy, cx, sx, cz, sz] = [Math.cos(c.giro), Math.sin(c.giro), Math.cos(c.incl), Math.sin(c.incl), Math.cos(c.rol), Math.sin(c.rol)];
  const Y = new Float32Array([cy, 0, -sy, 0, 0, 1, 0, 0, sy, 0, cy, 0, 0, 0, 0, 1]);
  const X = new Float32Array([1, 0, 0, 0, 0, cx, sx, 0, 0, -sx, cx, 0, 0, 0, 0, 1]);
  const Z = new Float32Array([cz, sz, 0, 0, -sz, cz, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const m = vezes(vezes(Y, X), Z);
  m[12] = c.p[0]; m[13] = c.p[1]; m[14] = c.p[2];
  return m;
};
/** Inversa de uma pose (rotação + translação). */
const contrario = (m: M4): M4 => {
  const o = new Float32Array(16);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) o[j * 4 + i] = m[i * 4 + j];
    o[12 + i] = -(m[i * 4] * m[12] + m[i * 4 + 1] * m[13] + m[i * 4 + 2] * m[14]);
  }
  o[15] = 1;
  return o;
};
interface Vista { cx: number; cy: number; w: number; h: number } // recorte do quadro, em frações da foto
const PERTO = 0.04, LONGE = 900;
const lente = (c: Camera, v: Vista): M4 => {
  const o = new Float32Array(16);
  o[0] = (2 * c.f) / v.w; o[5] = (2 * c.f * 16) / 9 / v.h;
  o[8] = -(2 * (0.5 - v.cx)) / v.w; o[9] = -(2 * (v.cy - c.h)) / v.h;
  o[10] = -(LONGE + PERTO) / (LONGE - PERTO); o[11] = -1; o[14] = (-2 * LONGE * PERTO) / (LONGE - PERTO);
  return o;
};
/** Inversa da lente, para voltar da tela ao espaço. */
const deslente = (l: M4): M4 => {
  const o = new Float32Array(16);
  o[0] = 1 / l[0]; o[5] = 1 / l[5]; o[12] = l[8] / l[0]; o[13] = l[9] / l[5]; o[14] = -1; o[11] = 1 / l[14]; o[15] = l[10] / l[14];
  return o;
};

/* ---------- teto em placas ---------- */
const TETO = 3.3;
const PLACAS = [
  { x: [-30, 0.4], z: [-7.5, 9], cx: -2.4, cz: -4, ordem: 0.08, vira: [-0.1, 0.16] },
  { x: [0.4, 30], z: [-7.5, 9], cx: 2, cz: -4, ordem: 0, vira: [-0.14, -0.2] },
  { x: [-30, -1], z: [-12.5, -7.5], cx: -3.6, cz: -10, ordem: 0.2, vira: [0.06, 0.2] },
  { x: [-1, 30], z: [-12.5, -7.5], cx: 1.4, cz: -10, ordem: 0.26, vira: [0.08, -0.15] },
  { x: [-30, 30], z: [-60, -12.5], cx: 0, cz: -16, ordem: 0.4, vira: [0.12, 0.05] },
];
/** Posição da placa: sobe, desloca e gira em torno do próprio centro. */
const erguer = (p: (typeof PLACAS)[0], t: number): M4 => {
  const a = lim((t - p.ordem) / 0.6), s = a * a * (2 - a);
  const m = pose({ p: [p.cx + s * p.vira[1] * 5, TETO + s * 8, p.cz + s * 0.8], giro: s * p.vira[1] * 0.4, incl: s * p.vira[0] * 1.6, rol: s * p.vira[1], f: 1, h: 0 });
  const o = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -p.cx, -TETO, -p.cz, 1]);
  return vezes(m, o);
};
const PARADO = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

/* ---------- shaders ---------- */
const V_CENA = `#version 300 es
precision highp float; precision highp int;
uniform highp sampler2D relevo; uniform mat4 mundo, vp, placa; uniform vec2 lente; uniform float maximo; uniform int camada;
out vec2 foto; out vec2 malha; out vec3 lugar;
void main(){
  ivec2 g = ivec2(gl_VertexID % ${COLS}, gl_VertexID / ${COLS});
  vec4 t = texelFetch(relevo, g + ivec2(0, camada*${LINS}), 0)*255.;
  float d = 1./max((floor(t.r+.5)*16. + floor(t.g/17.+.5))/4095.*maximo, 1e-4);
  vec2 uv = (vec2(g)+.5)/vec2(${COLS}.,${LINS}.);
  foto = (uv-.5)*${1 + 2 * BORDA}+.5; malha = vec2(g);
  vec4 p = mundo*vec4((foto.x-.5)/lente.x*d, -(foto.y-lente.y)*.5625/lente.x*d, -d, 1.);
  lugar = p.xyz;
  gl_Position = vp*(placa*p);
}`;
const F_CENA = `#version 300 es
precision highp float; precision highp int;
in vec2 foto; in vec2 malha; in vec3 lugar; out vec4 cor;
uniform highp sampler2D relevo; uniform sampler2D dia, luzes;
uniform float solto, noite, pena; uniform int camada, passo; uniform vec2 faixaX; uniform vec4 fora, caixa; uniform int modo; uniform vec3 tom;
float ler(ivec2 g){ vec4 t = texelFetch(relevo, clamp(g, ivec2(0), ivec2(${COLS - 1},${LINS - 1})) + ivec2(0, camada*${LINS}), 0)*255.; return floor(t.r+.5)*16. + floor(t.g/17.+.5) + 1.; }
void main(){
  if(gl_FragCoord.x<faixaX.x || gl_FragCoord.x>faixaX.y) discard;
  if(fora.w!=0. && dot(lugar, fora.xyz) < fora.w) discard;
  float borda = 1.;
  if(solto>0.){
    // entre um objeto e o que está atrás não existe superfície: deixa ver o fundo
    ivec2 g = ivec2(floor(malha/float(passo)))*passo;
    float a = ler(g), b = ler(g+ivec2(passo,0)), c = ler(g+ivec2(0,passo)), d = ler(g+ivec2(passo));
    if(max(max(a,b),max(c,d)) > min(min(a,b),min(c,d))*1.13+3.) discard;
    // contorno suave do objeto, guardado no terceiro canal
    vec2 o = floor(malha), f = malha-o; ivec2 i = ivec2(o);
    #define C(x,y) texelFetch(relevo, min(i+ivec2(x,y), ivec2(${COLS - 1},${LINS - 1})), 0).b
    borda = smoothstep(.3, .7, mix(mix(C(0,0),C(1,0),f.x), mix(C(0,1),C(1,1),f.x), f.y));
    if(borda<.02) discard;
  }
  // o teto é recortado em placas: a sala fica abaixo do corte, cada placa é desenhada à parte
  if(modo==1 && lugar.y>${TETO.toFixed(2)}) discard;
  if(modo==4 && lugar.y>2.3) discard;
  if(modo==3 && lugar.y<.25) discard; // a porta sobe com o teto; o piso fica
  if(modo==2 && (lugar.y<=${TETO.toFixed(2)} || lugar.x<caixa.x || lugar.x>=caixa.y || lugar.z<caixa.z || lugar.z>=caixa.w)) discard;
  vec2 uv = (foto-.5)/${1 + 2 * BORDA}+.5;
  vec3 a = texture(dia, uv).rgb;
  if(noite>0.){
    // escurece o dia e acende por partes: sanca, depois frisos e abajures
    vec3 b = texture(luzes, uv).rgb;
    float ordem = mix(.16, .34+.34*foto.x, smoothstep(.16,.34,foto.y));
    vec3 k = vec3(.3,.59,.11);
    vec3 sombra = b*min(1., (dot(a,k)*.62+.01)/(dot(b,k)+.01));
    a = mix(mix(a, sombra, smoothstep(0.,.42,noite)), b, smoothstep(ordem, ordem+.26, noite));
  }
  vec2 q = max(-foto, foto-1.);
  float alfa = 1.-pena*smoothstep(0., ${BORDA * 0.8}, max(q.x,q.y));
  cor = vec4(a*tom, 1.)*alfa*borda;
}`;
const V_MURO = `#version 300 es
in vec3 p; in vec3 q; uniform mat4 vp, placa; out vec3 t; void main(){ t = q; gl_Position = vp*(placa*vec4(p,1.)); }`;
const F_MURO = `#version 300 es
precision highp float; in vec3 t; out vec4 cor; uniform sampler2D foto; uniform vec3 tom; uniform vec2 porta; uniform float larg;
void main(){
  vec3 c;
  bool vao = porta.y>porta.x;
  if(t.z>1.5){ c = vec3(.93,.9,.855)*t.x; }
  else if(t.z>.5){ c = vec3(.17,.105,.07)*(.75+.25*t.x); }
  else {
    if(vao && t.x>porta.x && t.x<porta.y) discard;
    c = texture(foto, vec2(t.x/larg, t.y)).rgb;
    float b = min(t.x, larg-t.x); if(vao) b = min(b, min(abs(t.x-porta.x), abs(t.x-porta.y)));
    c = mix(vec3(.21,.13,.085), c, smoothstep(.085,.09,b));
    c = mix(vec3(.72,.55,.3), c, smoothstep(.004,.007,abs(b-.09)));
    c *= .86+.14*smoothstep(.09,.4,b);
  }
  cor = vec4(c*tom, 1.);
}`;
const V_TELA = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;
const F_TELA = `#version 300 es
precision highp float; in vec2 v; out vec4 cor;
uniform sampler2D A, B; uniform highp sampler2D zA, zB; uniform mat4 rA, rB; uniform float fusao, chiado; uniform int amostras;
float ruido(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
vec4 borrar(sampler2D t, highp sampler2D z, mat4 r, float j){
  if(amostras<2) return texture(t, v);
  vec4 q = r*vec4(vec3(v, texture(z, v).r)*2.-1., 1.);
  vec2 d = q.w>0. ? q.xy/q.w*.5+.5-v : vec2(0.);
  d *= min(1., .09/max(length(d),1e-5));
  vec4 s = vec4(0.);
  for(int i=0;i<16;i++){ if(i>=amostras) break; s += texture(t, v + d*((float(i)+j)/float(amostras)-.5)); }
  return s/float(amostras);
}
void main(){
  float j = ruido(gl_FragCoord.xy);
  vec4 c = vec4(0.);
  if(fusao<1.) c = borrar(A, zA, rA, j);
  if(fusao>0.){ vec4 b = borrar(B, zB, rB, j); c.rgb = mix(c.rgb, b.rgb + c.rgb*(1.-b.a), fusao); if(fusao>=1.) c.rgb = b.rgb + vec3(.850,.792,.722)*(1.-b.a); }
  cor = vec4(c.rgb + (ruido(gl_FragCoord.xy+chiado)-.5)*.012, 1.);
}`;

/* ---------- roteiro ---------- */
interface Peca { cena: number; noite?: number; luz?: number; teto?: number; x?: [de: number, ate: number]; fora?: boolean; atras?: boolean; tom?: V3; sobe?: number }
interface Lado { cam: Camera; pecas: Peca[]; muro?: { porta?: [number, number]; tom: V3 } }
interface Quadro { a?: Lado; b?: Lado; fusao: number }

const ALVO: V3 = [3.1, 1.0, -30]; // a varanda do 9º andar, vista da rua
const PORTA: [number, number] = [0.72, 1.68];
/** O que está do lado de fora da porta da varanda (n·p > d). */
const SOLEIRA = [-0.2208, 0, 0.9753, -0.4];

function quadro(seg: number, e: number): Quadro {
  switch (seg) {
    case 0: {
      // da rua, em voo, até a varanda; pela porta aberta, até o living
      const u = lim(e / 0.46);
      const perto = 1 - Math.exp(-u * u * 2.35);
      const rua: Camera = { ...RUA, p: [ALVO[0] * faixa(0, 0.8, u) + 1.6 * Math.sin(Math.PI * u), ALVO[1] * perto + 1.4 * Math.sin(Math.PI * u), ALVO[2] * perto] };
      const q = lim((e - 0.27) / 0.73);
      const dentro = { ...entre(VARANDA, LIVING, 1 - Math.pow(1 - q, 1.5)), f: mix(VARANDA.f, LIVING.f, faixa(0, 0.55, q)) };
      if (e < 0.46) return { a: { cam: rua, pecas: [{ cena: FACHADA_ }] }, b: e > 0.27 ? { cam: dentro, pecas: [{ cena: VARANDA_ }] } : undefined, fusao: faixa(0.29, 0.45, e) };
      return {
        a: { cam: dentro, pecas: [{ cena: VARANDA_ }] },
        b: { cam: dentro, pecas: [{ cena: LIVING_ }, { cena: VARANDA_, fora: true }] },
        fusao: faixa(0.47, 0.72, e),
      };
    }
    case 1: case 3: {
      // anda ao longo da parede; ela passa na frente e revela o outro ambiente
      const volta = seg === 3;
      const t = volta ? 1 - e : e;
      const c = entre(LIVING, SUITE, t);
      c.p = soma(c.p, FRENTE, 0.12 * Math.sin(Math.PI * t));
      const noite: V3 = [0.74, 0.62, 0.52];
      return {
        b: {
          cam: c,
          pecas: [
            { cena: volta ? LIVING_N : LIVING_, x: [-1, 0] },
            ...(volta ? [{ cena: CORREDOR_, x: PORTA, tom: [0.7, 0.71, 0.78] as V3 }] : []),
            { cena: volta ? SUITE_N : SUITE_, x: [PAREDE.larg, 99] },
          ],
          muro: volta ? { porta: PORTA, tom: noite } : { tom: [0.98, 0.95, 0.92] },
        },
        fusao: 1,
      };
    }
    case 2: {
      const c = entre(SUITE, SUITE, 0);
      c.p = soma(c.p, [-Math.sin(GIRO), 0, -Math.cos(GIRO)], 0.45 * Math.sin(Math.PI * e));
      return { b: { cam: c, pecas: [{ cena: SUITE_, noite: SUITE_N, luz: e }] }, fusao: 1 };
    }
    default: {
      // recua pela porta enquanto amanhece, o teto se abre e a câmera sobe
      const atras = cam([0, 1.55, 1.9], 1.2, 0.41, 0.01);
      const r = faixa(0, 0.45, e), s = faixa(0.3, 1, e);
      const c = entre(entre(LIVING, atras, r), PLANTA, s);
      const luzFora = mix3([0.4, 0.42, 0.52], [1, 0.97, 0.93], faixa(0.02, 0.32, e)), teto = lim((e - 0.28) / 0.36);
      return {
        a: { cam: c, pecas: [{ cena: PLANTA_ }] },
        b: e < 0.86 ? { cam: c, pecas: [{ cena: VARANDA_, atras: true, tom: luzFora, teto }, { cena: LIVING_, noite: LIVING_N, luz: 1 - faixa(0.02, 0.32, e), teto }, { cena: VARANDA_, fora: true, tom: luzFora, sobe: 9 * Math.pow(lim((e - 0.33) / 0.3), 2) }] } : undefined,
        fusao: 1 - faixa(0.5, 0.8, e),
      };
    }
  }
}

export interface Passeio {
  irPara(parada: number): void;
  ativo(sim: boolean): void;
}

export function criarPasseio(tela: HTMLCanvasElement, base: string, leve: boolean, aoChegar: (parada: number) => void): Passeio | null {
  const gl = tela.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' })!;
  if (!gl) return null;

  const programa = (v: string, f: string) => {
    const p = gl.createProgram()!;
    for (const [tipo, fonte] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) {
      const s = gl.createShader(tipo)!;
      gl.shaderSource(s, fonte);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    const u: Record<string, WebGLUniformLocation> = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i)!.name; u[n] = gl.getUniformLocation(p, n)!; }
    return { p, u };
  };
  const PC = programa(V_CENA, F_CENA), PM = programa(V_MURO, F_MURO), PT = programa(V_TELA, F_TELA);
  if (!PC || !PM || !PT) return null;

  // malha: só índices; a posição sai do mapa de relevo
  let passo = leve ? 2 : 1, nitidez = leve ? 1.75 : 1.5, lentos = 0;
  const ind: number[] = [];
  const malhar = (k: number) => {
    for (let y = 0; y + k < LINS; y += k) for (let x = 0; x + k < COLS; x += k) {
      const a = y * COLS + x, b = a + k, c = a + k * COLS, d = c + k;
      ind.push(a, c, b, b, c, d);
    }
    return ind.length;
  };
  const nFina = leve ? 0 : malhar(1), nMedia = malhar(2) - nFina, nPlaca = malhar(4) - nMedia - nFina; // as placas do teto usam uma malha mais leve
  const vaoMalha = gl.createVertexArray();
  gl.bindVertexArray(vaoMalha);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(ind), gl.STATIC_DRAW);

  // parede entre living e suíte, com as faces dos batentes
  const lado = (s: number, y: number, z: number): V3 => soma(soma([PAREDE.p[0], y, PAREDE.p[2]], EIXO, s), FRENTE, z);
  const muro: number[] = [];
  const face = (c: [V3, V3][]) => { for (const i of [0, 1, 2, 2, 1, 3]) muro.push(...c[i][0], ...c[i][1]); };
  const [Y0, Y1] = [0.9, 2.1], extra = 1.2;
  face([[lado(0, Y0 - extra, 0), [0, 2, 0]], [lado(PAREDE.larg, Y0 - extra, 0), [PAREDE.larg, 2, 0]], [lado(0, Y1 + extra, 0), [0, -1, 0]], [lado(PAREDE.larg, Y1 + extra, 0), [PAREDE.larg, -1, 0]]]);
  const batente = (s: number) => face([[lado(s, -1, 0), [1, 0, 1]], [lado(s, -1, PAREDE.esp), [0, 0, 1]], [lado(s, 4, 0), [1, 1, 1]], [lado(s, 4, PAREDE.esp), [0, 1, 1]]]);
  batente(0); batente(PAREDE.larg); batente(PORTA[0]); batente(PORTA[1]);
  for (const t of PLACAS) {
    const [x0, x1, y0, y1, z0, z1] = [Math.max(-6.2, t.x[0]), Math.min(4, t.x[1]), 3.95, 4.35, Math.max(-20, t.z[0]), Math.min(0.5, t.z[1])];
    const q = (a: V3, b: V3, c: V3, d: V3, luz: number) => face([a, b, c, d].map((v) => [v, [luz, 0, 2]] as [V3, V3]));
    q([x0, y0, z0], [x1, y0, z0], [x0, y0, z1], [x1, y0, z1], 0.84);
    q([x0, y1, z0], [x1, y1, z0], [x0, y1, z1], [x1, y1, z1], 1.04);
    q([x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1], 0.95);
    q([x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], 0.8);
    q([x0, y0, z0], [x0, y0, z1], [x0, y1, z0], [x0, y1, z1], 0.88);
    q([x1, y0, z0], [x1, y0, z1], [x1, y1, z0], [x1, y1, z1], 0.76);
  }
  const vaoMuro = gl.createVertexArray();
  gl.bindVertexArray(vaoMuro);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(muro), gl.STATIC_DRAW);
  for (const [n, o] of [['p', 0], ['q', 12]] as const) { const l = gl.getAttribLocation(PM.p, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 24, o); }

  const vaoTela = gl.createVertexArray();
  gl.bindVertexArray(vaoTela);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const lp = gl.getAttribLocation(PT.p, 'p');
  gl.enableVertexAttribArray(lp);
  gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);

  /* imagens */
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const textura = async (arquivo: string, dado = false) => {
    const foto = new Image();
    foto.src = `${base}3d/${arquivo}.webp`;
    await foto.decode();
    const img = await createImageBitmap(foto, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    const t = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE7);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
    img.close();
    if (!dado) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, dado ? gl.NEAREST : gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, dado ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, dado ? gl.CLAMP_TO_EDGE : gl.MIRRORED_REPEAT);
    if (aniso && !dado) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return t;
  };
  const relevos: Record<string, Promise<WebGLTexture>> = {};
  const cenas: ({ frente: WebGLTexture; fundo: WebGLTexture; relevo: WebGLTexture } | null)[] = CENAS.map(() => null);
  let texMuro: WebGLTexture | null = null;
  const tag = leve ? 'p' : 'g';
  const carregar = async (i: number) => {
    const c = CENAS[i];
    const [frente, fundo, relevo] = await Promise.all([textura(`${c.nome}-${tag}`), textura(`${c.nome}-fundo-${tag}`), (relevos[c.relevo] ??= textura(`${c.relevo}-relevo`, true))]);
    cenas[i] = { frente, fundo, relevo };
  };
  // em ordem: a próxima cena chega antes de ser necessária
  (async () => {
    for (let i = 0; i < CENAS.length; i++) {
      await carregar(i).catch(() => undefined);
      if (i === 0) acordar();
      if (i === LIVING_) texMuro = await textura('parede').catch(() => null);
    }
  })();

  /* alvos intermediários: cor + profundidade */
  const novoAlvo = () => {
    const fb = gl.createFramebuffer()!, cor = gl.createTexture()!, z = gl.createTexture()!;
    for (const t of [cor, z]) {
      gl.bindTexture(gl.TEXTURE_2D, t);
      const filtro = t === cor ? gl.LINEAR : gl.NEAREST;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filtro);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filtro);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    return { fb, cor, z };
  };
  gl.activeTexture(gl.TEXTURE7);
  const alvos = [novoAlvo(), novoAlvo()];
  const dimensionar = () => {
    const r = tela.getBoundingClientRect();
    const d = Math.min(devicePixelRatio || 1, nitidez);
    const w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d));
    if (tela.width === w && tela.height === h && tela.dataset.alvo) return;
    tela.width = w; tela.height = h; tela.dataset.alvo = '1';
    gl.activeTexture(gl.TEXTURE7);
    for (const a of alvos) {
      gl.bindTexture(gl.TEXTURE_2D, a.cor);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindTexture(gl.TEXTURE_2D, a.z);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, w, h, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, a.fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, a.cor, 0);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, a.z, 0);
    }
  };
  new ResizeObserver(() => { dimensionar(); acordar(); }).observe(tela);

  let seg = 0, tau = 0, alvo = 0, chegou = 0, vel = 0;
  let ligado = true, rodando = 0, antes = 0, relogio = 0;
  const mouse = { x: 0, y: 0, ax: 0, ay: 0 };
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mouse.ax = e.clientX / innerWidth - 0.5;
    mouse.ay = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  const pronto = (s: number) => USA[s].every((i) => cenas[i]) && (s !== 1 && s !== 3 || !!texMuro);

  function recorte(e: number): Vista {
    const razao = tela.width / tela.height, foto = 16 / 9, zoom = 1.06;
    let w = razao < foto ? razao / foto : 1, h = razao < foto ? 1 : foto / razao;
    w /= zoom; h /= zoom;
    if (seg === 4) {
      // recua até a planta caber inteira, em qualquer formato de tela
      const g = Math.pow(Math.max(1, 0.95 / w, 1.2 / h), faixa(0.35, 1, e));
      w *= g; h *= g;
    }
    let foco = mix(FOCO[seg], FOCO[seg + 1], macio(e));
    if (seg === 0) foco = e < 0.46 ? mix(FOCO[0], 0.55, faixa(0, 0.3, e)) : mix(0.55, FOCO[1], faixa(0.46, 1, e));
    const cx = w > 0.88 ? 0.5 : Math.min(1 - w / 2, Math.max(w / 2, foco));
    return { cx, cy: h > 1 ? 0.5 - (h - 1) * 0.1 : 0.5, w, h };
  }

  /** Oscilação lenta e resposta ao ponteiro: a câmera anda de lado, e os móveis se deslocam entre si. */
  function respirar(c: Camera, forca: number): Camera {
    const dx = (Math.sin(relogio * 0.33) * 0.08 + mouse.x * 0.18) * forca, dy = (Math.sin(relogio * 0.24 + 1) * 0.035 - mouse.y * 0.1) * forca;
    const m = pose(c);
    return { ...c, p: [c.p[0] + m[0] * dx + m[4] * dy, c.p[1] + m[1] * dx + m[5] * dy, c.p[2] + m[2] * dx + m[6] * dy], giro: c.giro + (dx * 0.105) / Math.max(1, forca), incl: c.incl - (dy * 0.1) / Math.max(1, forca) };
  }

  const matriz = (c: Camera, v: Vista) => vezes(lente(c, v), contrario(pose(c)));

  function desenhar(l: Lado, c: Camera, vp: M4, onde: (typeof alvos)[0]) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, onde.fb);
    gl.viewport(0, 0, tela.width, tela.height);
    const planta = l.pecas[0].cena === PLANTA_;
    gl.clearColor(planta ? 0.85 : 0, planta ? 0.792 : 0, planta ? 0.722 : 0, planta ? 1 : 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    /** Onde a borda `s` da parede cai na tela, em pixels. */
    const borda = (s: number) => {
      const p = lado(s, 1.5, 0), w = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
      const x = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12];
      if (w < 0.06) return s < PAREDE.larg / 2 ? -1e6 : 1e6;
      return (x / w * 0.5 + 0.5) * tela.width;
    };
    gl.useProgram(PC!.p);
    gl.bindVertexArray(vaoMalha);
    const u = PC!.u;
    gl.uniformMatrix4fv(u.vp, false, vp);
    gl.uniform1i(u.relevo, 0); gl.uniform1i(u.dia, 1); gl.uniform1i(u.luzes, 2); gl.uniform1i(u.passo, passo);
    for (const p of l.pecas) {
      const t = cenas[p.cena], n = p.noite !== undefined ? cenas[p.noite] : t, o = CENAS[p.cena].cam;
      if (!t || !n) continue;
      const x: [number, number] = p.x ? [p.x[0] < 0 ? -1e6 : borda(p.x[0]), p.x[1] > 9 ? 1e6 : borda(p.x[1])] : [-1e6, 1e6];
      if (x[1] <= 0 || x[0] >= tela.width || x[1] <= x[0]) continue;
      gl.uniformMatrix4fv(u.mundo, false, pose(o));
      gl.uniform2f(u.lente, o.f, o.h);
      gl.uniform1f(u.maximo, CENAS[p.cena].max);
      gl.uniform2f(u.faixaX, x[0], x[1]);
      gl.uniform4fv(u.fora, p.fora ? SOLEIRA : p.atras ? [0.2208, 0, -0.9753, 0.9] : [0, 0, 0, 0]);
      gl.uniform3fv(u.tom, p.tom ?? [1, 1, 1]);
      gl.uniform1f(u.noite, p.luz ?? 0);
      gl.uniform1f(u.pena, l.muro || p.cena === FACHADA_ ? 0 : 1);
      const longe = Math.hypot(c.p[0] - o.p[0], c.p[1] - o.p[1], c.p[2] - o.p[2]) / (p.cena === FACHADA_ ? 6 : 1) > 0.3;
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.relevo);
      for (const camada of longe && !p.atras ? [1, 0] : [0]) {
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, camada ? t.fundo : t.frente);
        gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, camada ? n.fundo : n.frente);
        gl.uniform1i(u.camada, camada);
        gl.uniform1f(u.solto, longe && !camada ? 1 : 0);
        const subida = PARADO.slice();
        subida[13] = p.sobe ?? 0;
        gl.uniformMatrix4fv(u.placa, false, subida);
        gl.uniform1i(u.modo, p.teto ? (p.atras ? 4 : 1) : p.sobe ? 3 : 0);
        gl.drawElements(gl.TRIANGLES, passo > 1 ? nMedia : nFina, gl.UNSIGNED_INT, passo > 1 ? nFina * 4 : 0);
        if (p.teto && !camada && !p.atras) {
          gl.uniform1i(u.modo, 2);
          gl.uniform1f(u.solto, 0);
          for (const t of PLACAS) {
            gl.uniform4f(u.caixa, t.x[0], t.x[1], t.z[0], t.z[1]);
            gl.uniformMatrix4fv(u.placa, false, erguer(t, p.teto));
            gl.drawElements(gl.TRIANGLES, nPlaca, gl.UNSIGNED_INT, (nFina + nMedia) * 4);
          }
        }
      }
      if (p.teto && !p.atras) {
        // a espessura da laje
        gl.useProgram(PM!.p);
        gl.bindVertexArray(vaoMuro);
        gl.uniformMatrix4fv(PM!.u.vp, false, vp);
        gl.uniform3f(PM!.u.tom, 1, 1, 1);
        PLACAS.forEach((t, i) => { gl.uniformMatrix4fv(PM!.u.placa, false, erguer(t, p.teto!)); gl.drawArrays(gl.TRIANGLES, 30 + i * 36, 36); });
        gl.useProgram(PC!.p);
        gl.bindVertexArray(vaoMalha);
      }
      if (p.atras) gl.clear(gl.DEPTH_BUFFER_BIT); // só preenche o que a próxima peça não cobre
    }
    if (l.muro && texMuro) {
      gl.useProgram(PM!.p);
      gl.bindVertexArray(vaoMuro);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texMuro);
      gl.uniform1i(PM!.u.foto, 0);
      gl.uniformMatrix4fv(PM!.u.vp, false, vp);
      gl.uniformMatrix4fv(PM!.u.placa, false, PARADO);
      gl.uniform3fv(PM!.u.tom, l.muro.tom);
      gl.uniform1f(PM!.u.larg, PAREDE.larg);
      gl.uniform2fv(PM!.u.porta, l.muro.porta ?? [0, 0]);
      gl.drawArrays(gl.TRIANGLES, 0, l.muro.porta ? 30 : 18);
    }
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
  }

  function pintar(dt: number) {
    const e = suave(tau), q = quadro(seg, e);
    if (!USA[seg].every((i) => cenas[i]) && !(seg === 0 && tau === 0 && cenas[0])) return;
    // exposição: quanto do trajeto cabe em cerca de 1/50 s
    const fracao = dt > 0 ? vel * Math.min(1, 0.02 / dt) : 0;
    const e0 = suave(lim(tau - fracao)), q0 = quadro(seg, e0);
    const movendo = Math.abs(fracao) > 1e-5;
    mouse.x += (mouse.ax - mouse.x) * Math.min(1, dt * 2.5);
    mouse.y += (mouse.ay - mouse.y) * Math.min(1, dt * 2.5);
    const v = recorte(e), v0 = recorte(e0);
    const lados = [q.a, q.b], lados0 = [q0.a, q0.b], volta: M4[] = [];
    lados.forEach((l, i) => {
      if (!l || (i === 0 ? q.fusao >= 1 : q.fusao <= 0)) { volta[i] = new Float32Array(16); return; }
      const forca = l.pecas[0].cena === FACHADA_ ? 7 * (1 - faixa(0, 0.3, e)) : 1;
      const c = respirar(l.cam, forca), lc = lente(c, v);
      desenhar(l, c, matriz(c, v), alvos[i]);
      volta[i] = vezes(matriz(respirar((lados0[i] ?? l).cam, forca), v0), vezes(pose(c), deslente(lc)));
    });

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, tela.width, tela.height);
    gl.useProgram(PT!.p);
    gl.bindVertexArray(vaoTela);
    [alvos[0].cor, alvos[1].cor, alvos[0].z, alvos[1].z].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
    const u = PT!.u;
    gl.uniform1i(u.A, 0); gl.uniform1i(u.B, 1); gl.uniform1i(u.zA, 2); gl.uniform1i(u.zB, 3);
    gl.uniformMatrix4fv(u.rA, false, volta[0]); gl.uniformMatrix4fv(u.rB, false, volta[1]);
    gl.uniform1f(u.fusao, q.fusao);
    gl.uniform1f(u.chiado, (relogio * 60) % 97);
    gl.uniform1i(u.amostras, movendo ? (leve ? 8 : 12) : 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    for (let i = 0; i < 4; i++) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, null); }
    tela.dataset.pronto = '';
  }

  function andar(agora: number) {
    rodando = 0;
    if (!ligado) return;
    const dt = Math.min(0.05, (agora - antes) / 1000 || 0.016);
    // aparelho lento: primeiro alivia a malha, depois a resolução
    if (vel) lentos = dt > 0.03 ? lentos + 1 : Math.max(0, lentos - 1);
    if (lentos > 20) { lentos = 0; if (passo < 2) passo = 2; else if (nitidez > 0.8) { nitidez = Math.max(0.75, Math.min(nitidez, devicePixelRatio || 1) * 0.75); dimensionar(); } }
    antes = agora;
    relogio += dt;
    const pos = seg + tau;
    vel = 0;
    if (Math.abs(pos - alvo) > 1e-6) {
      const sentido = alvo > pos ? 1 : -1;
      // na junção entre dois voos, escolhe o trecho certo para o sentido
      if (sentido > 0 && tau >= 1 && seg < 4) { seg++; tau = 0; }
      if (sentido < 0 && tau <= 0 && seg > 0) { seg--; tau = 1; }
      if (pronto(seg)) {
        const longe = Math.max(1, Math.abs(alvo - (seg + tau)));
        const v = (dt / DURACAO[seg]) * Math.min(3, longe);
        const novo = lim(tau + sentido * v);
        vel = novo - tau;
        tau = novo;
      }
    }
    const perto = Math.round(seg + suave(tau));
    if (perto !== chegou) { chegou = perto; aoChegar(perto); }
    pintar(dt);
    acordar();
  }
  function acordar() { if (!rodando && ligado) rodando = requestAnimationFrame(andar); }
  tela.addEventListener('webglcontextlost', () => { ligado = false; delete tela.dataset.pronto; });

  if (import.meta.env.DEV || location.hash === '#quadros') // usado para conferir quadro a quadro
    (window as any).__quadro = (p: number, v = 0) => { ligado = false; seg = Math.min(4, Math.floor(p)); tau = p - seg; vel = v; dimensionar(); if (!pronto(seg)) return false; pintar(0.0166); gl.finish(); return true; };

  return {
    irPara(p) { alvo = Math.min(5, Math.max(0, p)); acordar(); },
    ativo(sim) { ligado = sim; if (sim) { antes = performance.now(); acordar(); } },
  };
}
