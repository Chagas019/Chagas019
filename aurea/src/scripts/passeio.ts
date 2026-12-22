/**
 * Passeio contínuo da home: uma câmera que voa da fachada para dentro do apartamento.
 *
 * Cada voo compõe duas fotos em WebGL. A foto da frente (A) tem uma abertura (porta, varanda)
 * por onde se vê a de trás (B). A frente cresce mais rápido que o fundo, então a passagem
 * tem paralaxe de verdade, e o desfoque é calculado ao longo do trajeto.
 *
 * Coordenadas: 0..1 sobre a foto, y para baixo.
 */
type Afim = [ox: number, oy: number, k: number]; // uv = o + quadro * k
type Ret = [x0: number, y0: number, x1: number, y1: number];
interface Quadro {
  a: number; b: number; ma: Afim; mb: Afim;
  furo?: Ret; aberto?: number; pena?: number;
  luz?: number; teto?: number; foco: number; trecho: number;
}

const FOTOS = ['fachada', 'varanda', 'living-dia', 'corredor', 'suite-dia', 'suite-noite', 'living-noite', 'planta'];
/** Centro do recorte em telas estreitas, por parada. */
const FOCO = [0.7, 0.42, 0.5, 0.5, 0.4, 0.55];
const DURACAO = [2.6, 2.4, 1.7, 1.5, 2.4];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const lim = (t: number) => Math.min(1, Math.max(0, t));
const faixa = (a: number, b: number, t: number) => lim((t - a) / (b - a));
const suave = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const macio = (t: number) => t * t * (3 - 2 * t);
/** O ponto `c` da foto aparece no ponto `d` do quadro, ampliado `s` vezes. */
const afim = (cx: number, cy: number, dx: number, dy: number, s: number): Afim => [cx - dx / s, cy - dy / s, 1 / s];
const NEUTRO: Afim = [0, 0, 1];

function quadro(seg: number, e: number): Quadro {
  const foco = mix(FOCO[seg], FOCO[seg + 1] ?? FOCO[seg], macio(e));
  switch (seg) {
    case 0: {
      if (e < 0.52) {
        // da rua até uma varanda da torre
        const u = e / 0.52;
        const s = Math.exp(u * Math.log(17));
        const cx = 0.605, cy = 0.484, dx = mix(cx, 0.555, u), dy = mix(cy, 0.47, u);
        const g = mix(1, 1.45, u);
        const sb = mix(0.62, 1, u);
        return {
          a: 0, b: 1, ma: afim(cx, cy, dx, dy, s), mb: afim(0.555, 0.47, 0.555, 0.47, sb),
          furo: [cx - 0.06 * g, cy - 0.027 * g, cx + 0.06 * g, cy + 0.027 * g],
          aberto: macio(faixa(0.42, 0.8, u)), pena: 0.012,
          foco: mix(FOCO[0], 0.555, macio(faixa(0, 0.5, u))), trecho: 0,
        };
      }
      // da varanda para o living, pela porta aberta
      const u = (e - 0.52) / 0.48;
      const s = Math.exp(u * Math.log(5.5));
      const k = Math.pow(2, 1 - u);
      return {
        a: 1, b: 2, ma: afim(0.555, 0.47, 0.555, 0.47, s),
        mb: [(k - 1) * (0.443 - 2 * 0.533), (k - 1) * (0.35 - 2 * 0.405), k],
        furo: [0.381, 0.15, 0.757, 0.755], aberto: macio(faixa(0.02, 0.3, u)), pena: mix(0.006, 0.02, u),
        foco: mix(0.555, FOCO[1], macio(u)), trecho: 1,
      };
    }
    case 1: {
      if (e < 0.5) {
        // giro para a direita, até a galeria
        const u = e / 0.5;
        return { a: 2, b: 3, ma: [u, 0, 1], mb: [u - 1, 0, 1], furo: [1, -9, 9, 9], aberto: 1, pena: 0.004, foco: mix(FOCO[1], 0.5, u), trecho: 0 };
      }
      // galeria adentro, até a suíte
      const u = (e - 0.5) / 0.5;
      const cx = 0.493, cy = 0.385;
      const sb = mix(0.44, 1, macio(u));
      return {
        a: 3, b: 4, ma: afim(cx, cy, cx, cy, Math.exp(u * Math.log(12))),
        mb: afim(0.47, 0.5, mix(cx, 0.47, u), mix(cy + 0.02, 0.5, u), sb),
        furo: [0.4235, 0.185, 0.5625, 0.602], aberto: macio(faixa(0.12, 0.42, u)), pena: mix(0.004, 0.012, u),
        foco: mix(0.493, FOCO[2], macio(u)), trecho: 1,
      };
    }
    case 2:
      // as luzes acendem
      return { a: 4, b: 5, ma: NEUTRO, mb: NEUTRO, luz: e, foco, trecho: 0 };
    case 3:
      // volta para o living, agora à noite
      return { a: 5, b: 6, ma: [-e, 0, 1], mb: [1 - e, 0, 1], furo: [-9, -9, 0, 9], aberto: 1, pena: 0.004, foco, trecho: 0 };
    default: {
      // a câmera sobe e o teto se abre: o sofá fica no mesmo lugar nas duas fotos
      const s = mix(1, 0.56, e), dx = mix(0.393, 0.492, e), dy = mix(0.645, 0.576, e);
      return { a: 6, b: 7, ma: afim(0.393, 0.645, dx, dy, s), mb: afim(0.492, 0.576, dx, dy, s / 0.56), teto: mix(-0.35, 1.3, faixa(0.05, 0.72, e)), foco, trecho: 0 };
    }
  }
}

const VERT = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 v; out vec4 cor;
uniform sampler2D A, B;
uniform vec4 vista;            // origem.xy, tamanho.xy do recorte no quadro
uniform vec3 a0, a1, b0, b1;   // enquadramento no início e no fim da exposição
uniform vec4 furo; uniform float aberto, pena, luz, teto, chiado;
uniform int amostras;
float lum(vec3 c){ return dot(c, vec3(.3,.59,.11)); }
float ruido(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 f = vista.xy + v*vista.zw;
  float j = ruido(gl_FragCoord.xy);
  vec3 soma = vec3(0.);
  for(int i=0;i<16;i++){
    if(i>=amostras) break;
    float s = amostras==1 ? 1. : (float(i)+j)/float(amostras);
    vec3 ma = mix(a0,a1,s), mb = mix(b0,b1,s);
    vec2 ua = ma.xy+f*ma.z, ub = mb.xy+f*mb.z;
    float fora = 0.;
    if(teto>-1.){ fora = smoothstep(-.07, .03, max(max(-ub.x, ub.x-1.), max(-ub.y, ub.y-1.))); ua = clamp(ua,.002,.998); ub = clamp(ub,.002,.998); } // o fundo liso continua além da foto
    vec3 ca = texture(A,ua).rgb, cb = mix(texture(B,ub).rgb, vec3(.850,.792,.722), fora);
    float alfa = 1.;
    if(aberto>0.){
      vec2 d = min(ua-furo.xy, furo.zw-ua);
      alfa -= smoothstep(-pena, pena, min(d.x,d.y))*aberto;
    }
    if(luz>=0.){
      float ordem = clamp(.5-(lum(cb)-lum(ca))*1.6, 0., 1.);
      alfa = 1.-smoothstep(ordem-.3, ordem+.3, luz*1.6-.3);
    }
    if(teto>-1.) alfa *= smoothstep(teto-.3, teto, min(f.y, 1.));
    soma += mix(cb,ca,alfa);
  }
  soma /= float(amostras);
  soma += (ruido(gl_FragCoord.xy+chiado)-.5)*.012;
  cor = vec4(soma,1.);
}`;

export interface Passeio {
  irPara(parada: number): void;
  ativo(sim: boolean): void;
}

export function criarPasseio(tela: HTMLCanvasElement, url: (nome: string) => string, aoChegar: (parada: number) => void): Passeio | null {
  const gl = tela.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;

  const prog = gl.createProgram()!;
  for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const s = gl.createShader(tipo)!;
    gl.shaderSource(s, fonte);
    gl.compileShader(s);
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(gl.getAttribLocation(prog, 'p'));
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  const U = Object.fromEntries(
    ['A', 'B', 'vista', 'a0', 'a1', 'b0', 'b1', 'furo', 'aberto', 'pena', 'luz', 'teto', 'chiado', 'amostras'].map((n) => [n, u(n)]),
  );
  gl.uniform1i(U.A, 0);
  gl.uniform1i(U.B, 1);

  const texturas: (WebGLTexture | null)[] = FOTOS.map(() => null);
  const carregar = async (i: number) => {
    const img = new Image();
    img.src = url(FOTOS[i]);
    await img.decode();
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    texturas[i] = t;
  };
  // em ordem: a próxima cena chega antes de ser necessária
  (async () => {
    for (let i = 0; i < FOTOS.length; i++) {
      await carregar(i).catch(() => undefined);
      if (i === 0) acordar();
    }
  })();

  let seg = 0, tau = 0, alvo = 0, chegou = 0, vel = 0;
  let ligado = true, rodando = 0, antes = 0, relogio = 0;
  const mouse = { x: 0, y: 0, ax: 0, ay: 0 };
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mouse.ax = e.clientX / innerWidth - 0.5;
    mouse.ay = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  const tamanho = () => {
    const r = tela.getBoundingClientRect();
    const d = Math.min(devicePixelRatio || 1, innerWidth < 800 ? 1.75 : 1.5);
    const w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d));
    if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; gl.viewport(0, 0, w, h); }
  };
  new ResizeObserver(() => { tamanho(); acordar(); }).observe(tela);

  const par = (s: number) => (s === 0 ? [0, 1, 2] : s === 1 ? [2, 3, 4] : s === 2 ? [4, 5] : s === 3 ? [5, 6] : [6, 7]);
  const pronto = (s: number) => par(s).every((i) => texturas[i]);

  function pintar(dt: number) {
    const e = suave(tau);
    const q = quadro(seg, e);
    if (!texturas[q.a] || (!texturas[q.b] && e > 0)) return;
    // exposição: quanto do trajeto cabe em cerca de 1/45 s
    const passo = dt > 0 ? vel * Math.min(1, 0.022 / dt) : 0;
    let q0 = quadro(seg, suave(lim(tau - passo)));
    if (q0.trecho !== q.trecho) q0 = q;
    const movendo = Math.abs(passo) > 1e-5;

    // respiração lenta e resposta discreta ao ponteiro
    mouse.x += (mouse.ax - mouse.x) * Math.min(1, dt * 2.5);
    mouse.y += (mouse.ay - mouse.y) * Math.min(1, dt * 2.5);
    const zoom = 1.045 + 0.025 * Math.sin(relogio * 0.22 - Math.PI / 2);
    const razao = tela.width / tela.height, foto = 16 / 9;
    let w = razao < foto ? razao / foto : 1, h = razao < foto ? 1 : foto / razao;
    w /= zoom; h /= zoom;
    if (seg === 4) {
      // recua até a planta caber inteira, em qualquer formato de tela
      const recuo = Math.max(1, 0.95 / w, 1.24 / h);
      const g = Math.pow(recuo, macio(faixa(0.35, 1, e)));
      w *= g; h *= g;
    }
    const vagar = razao < 0.9 ? Math.sin(relogio * 0.16) * 0.045 : 0; // no celular, a câmera passeia de lado
    const folga = (1 - w) / 2;
    const x = lim(q.foco - w / 2 + vagar + mouse.x * 0.016);
    const ox = w > 0.9 ? folga + mouse.x * 0.018 : Math.min(1 - w, x);
    const oy = (1 - h) * (h > 1 ? 0.6 : 0.5) + mouse.y * 0.014;

    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, texturas[q.a]);
    gl!.activeTexture(gl!.TEXTURE1);
    gl!.bindTexture(gl!.TEXTURE_2D, texturas[q.b] ?? texturas[q.a]);
    gl!.uniform4f(U.vista, ox, oy, w, h);
    gl!.uniform3fv(U.a0, q0.ma); gl!.uniform3fv(U.a1, q.ma);
    gl!.uniform3fv(U.b0, q0.mb); gl!.uniform3fv(U.b1, q.mb);
    gl!.uniform4fv(U.furo, q.furo ?? [0, 0, 0, 0]);
    gl!.uniform1f(U.aberto, q.furo ? q.aberto ?? 0 : 0);
    gl!.uniform1f(U.pena, q.pena ?? 0.01);
    gl!.uniform1f(U.luz, q.luz ?? -1);
    gl!.uniform1f(U.teto, q.teto ?? -2);
    gl!.uniform1f(U.chiado, (relogio * 60) % 97);
    gl!.uniform1i(U.amostras, movendo ? 14 : 1);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    tela.dataset.pronto = '';
  }

  function andar(agora: number) {
    rodando = 0;
    if (!ligado) return;
    const dt = Math.min(0.05, (agora - antes) / 1000 || 0.016);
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

  return {
    irPara(p) { alvo = Math.min(5, Math.max(0, p)); acordar(); },
    ativo(sim) { ligado = sim; if (sim) { antes = performance.now(); acordar(); } },
  };
}
