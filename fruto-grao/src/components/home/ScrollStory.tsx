"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionStyle, type MotionValue } from "framer-motion";
import { getProduct } from "@/data/products";
import { money } from "@/lib/format";

/**
 * Transição de rolagem "do grão à xícara": uma única tira vertical de cenas, como uma câmera
 * descendo — moedor → pó caindo → coado → gota no café → xícara com a vitrine.
 * A rolagem controla tudo (para frente e para trás), com uma pausa em cada cena.
 */

const font: CSSProperties = { fontFamily: "Shrikhand, Georgia, serif" };

// Progresso da rolagem → cena na tela (0..4). Trechos planos são as pausas.
const PAN_P = [0, 0.04, 0.44, 0.5, 0.63, 0.69, 0.82, 1];
const PAN_V = [0, 0, 2, 2, 3, 3, 4, 4];

// Cor do fundo de cada foto, usada para emendar uma cena na outra.
const BG = ["#ece9e5", "#eeece7", "#f3c3a2", "#f1e6da", "#d8d2cb"];
/** Quanto a câmera já desceu (em telas): até o coado anda 1 tela por cena; depois só mais 55%, para a jarra continuar no alto. */
const SIP_DROP = 0.55;
const camOff = (v: number) => Math.min(v, 2) + SIP_DROP * Math.max(0, Math.min(1, v - 2));

export function ScrollStory() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const pan = useTransform(p, PAN_P, PAN_V);
  const y = useTransform(pan, (v) => `${-camOff(v) * 100}svh`);

  return (
    <section ref={ref} className="relative h-[640vh]" aria-label="Do grão à xícara">
      <div className="sticky top-0 h-svh overflow-hidden" style={{ backgroundColor: BG[0] }}>
        <motion.div style={{ y }} className="absolute inset-x-0 top-0 will-change-transform">
          <ScenePour pan={pan} />
          <SceneSip pan={pan} />
        </motion.div>
        {/* cena final: a vitrine aparece por cima, com a xícara */}
        <SceneFind pan={pan} />
        <VideoPhase pan={pan} />
        <Effects pan={pan} />
        <Progress p={p} />
      </div>
    </section>
  );
}

/* ——— Peças comuns ——— */

/** Uma cena da tira: 1 tela de altura, foto e textos. No celular a foto fica numa faixa central. */
function Panel({ i, img, alt, children, behind, pos = "center", mTop = 15, shrink, fixed, mstyle, zstyle, imgClass = "" }: { i: number; img: string; alt: string; children?: ReactNode; behind?: ReactNode; pos?: string; mTop?: number; shrink?: boolean; fixed?: boolean; mstyle?: MotionStyle; zstyle?: MotionStyle; imgClass?: string }) {
  return (
    <motion.div className="absolute inset-x-0 h-svh overflow-hidden will-change-transform" style={{ top: fixed ? 0 : `${i * 100}svh`, backgroundColor: BG[i], ...mstyle }}>
      <motion.div
        className="story-band absolute inset-x-0 isolate overflow-hidden md:!top-0 md:!h-full"
        style={{ top: `${mTop}svh`, height: "64svh", backgroundColor: behind ? "#fff" : BG[i], ...zstyle }}
      >
        {/* palavras gigantes ficam ATRÁS do objeto: a foto entra em "multiply" e o fundo claro deixa o texto aparecer */}
        {behind}
        <Image src={img} alt={alt} fill sizes="100vw" priority={i === 0} className={`object-cover ${imgClass} ${behind ? "mix-blend-multiply" : ""} ${shrink ? "origin-bottom md:scale-[.72] md:[mask-image:radial-gradient(ellipse_at_center,#000_50%,transparent_72%)]" : ""}`} style={{ objectPosition: pos }} />
      </motion.div>
      {children}
    </motion.div>
  );
}

/** true no computador (largura >= 768px). */
function useDesk() {
  const [d, setD] = useState(true);
  useEffect(() => {
    const m = window.matchMedia("(min-width: 768px)");
    const f = () => setD(m.matches);
    f();
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return d;
}

/** Deslocamento extra (parallax) enquanto a cena i passa pela tela. */
function useDrift(pan: MotionValue<number>, i: number, amount = 22) {
  return useTransform(pan, [i - 1, i, i + 1], [`${amount}svh`, "0svh", `${-amount}svh`]);
}
/** Palavra gigante entrando de lado conforme a cena chega. */
function useSlide(pan: MotionValue<number>, i: number, from: number) {
  return useTransform(pan, [i - 0.9, i - 0.05, i + 0.6], [`${from}vw`, "0vw", `${-from * 0.4}vw`]);
}
function useShow(pan: MotionValue<number>, i: number) {
  return useTransform(pan, [i - 0.45, i - 0.1, i + 0.1, i + 0.45], [0, 1, 1, 0]);
}

const Kicker = ({ children, light }: { children: ReactNode; light?: boolean }) => (
  <p className={`text-[0.62rem] font-semibold uppercase tracking-[0.28em] ${light ? "text-creme/70" : "text-torra/60"}`}>{children}</p>
);

/* ——— Cenas 1 e 2: vídeo rolando quadro a quadro (moedor moendo → pó caindo → coado) ——— */

const FRAMES = 122;
const frameSrc = (k: number) => `/story/${String(k).padStart(3, "0")}.webp`;

function VideoPhase({ pan }: { pan: MotionValue<number> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const o = useTransform(pan, [1.94, 2], [1, 0]);
  const vis = useTransform(pan, (v) => (v >= 2 ? "hidden" : "visible"));
  // textos da cena 1
  const t1 = useTransform(pan, [0, 0.35, 0.55], [1, 1, 0]);
  const t1y = useTransform(pan, [0, 0.6], ["0svh", "-18svh"]);
  const w1x = useTransform(pan, [0, 0.6], ["0vw", "-12vw"]);
  // palavras da cena 2
  const w2o = useTransform(pan, [0.45, 0.75, 1.35, 1.6], [0, 1, 1, 0]);
  const w2y = useTransform(pan, [0.45, 1.6], ["22svh", "-26svh"]);
  const s1 = useTransform(pan, [0.45, 0.85], ["-40vw", "0vw"]);
  const s2 = useTransform(pan, [0.55, 0.95], ["40vw", "0vw"]);
  // textos da cena 3 entram ainda no vídeo
  const w3o = useTransform(pan, [1.55, 1.85], [0, 1]);
  const s3 = useTransform(pan, [1.5, 1.95], ["40vw", "0vw"]);

  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    const imgs: HTMLImageElement[] = [];
    let W = 0, H = 0, last = -1, raf = 0;
    const load = (k: number) => {
      if (imgs[k]) return;
      const im = new window.Image();
      im.decoding = "async";
      im.src = frameSrc(k);
      im.onload = () => { if (k === want()) last = -1; };
      imgs[k] = im;
    };
    // primeiro quadro na hora; o resto em seguida, espaçado para carregar a cena toda cedo
    load(0);
    const order: number[] = [];
    for (const step of [16, 8, 4, 2, 1]) for (let k = 0; k < FRAMES; k += step) if (!order.includes(k)) order.push(k);
    let qi = 0;
    const pump = () => { for (let n = 0; n < 6 && qi < order.length; n++) load(order[qi++]); if (qi < order.length) setTimeout(pump, 60); };
    setTimeout(pump, 200);

    const want = () => Math.max(0, Math.min(FRAMES - 1, Math.round((pan.get() / 2) * (FRAMES - 1))));
    const resize = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      W = c.clientWidth; H = c.clientHeight;
      c.width = W * d; c.height = H * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      last = -1;
    };
    resize();
    window.addEventListener("resize", resize);
    const mix = (a: number[], b: number[], t: number, al = 1) => `rgba(${a.map((x, i) => Math.round(x + (b[i] - x) * t)).join(",")},${al})`;

    const draw = () => {
      let k = want();
      if (k !== last) {
        // usa o quadro carregado mais próximo enquanto o certo não chega
        let f = imgs[k];
        for (let d = 1; (!f || !f.complete || !f.naturalWidth) && d < FRAMES; d++) f = imgs[k - d] ?? imgs[k + d];
        if (f && f.complete && f.naturalWidth) {
          const t = k / (FRAMES - 1);
          const tt = Math.max(0, (t - 0.72) / 0.28);
          const bg = mix([236, 233, 229], [243, 195, 162], tt);
          const clear = mix([236, 233, 229], [243, 195, 162], tt, 0);
          ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
          // mesmo enquadramento da foto da cena seguinte, para a troca não "pular"
          const desk = W >= 768;
          const top = desk ? 0 : 0.15 * H, bh = desk ? H : 0.64 * H;
          const s = Math.max(W / 1536, bh / 1024);
          const dw = 1536 * s, dh = 864 * s;
          const x = (W - dw) / 2, y = top + (bh - 1024 * s) / 2 + 80 * s;
          ctx.drawImage(f, 0, 8, f.naturalWidth, f.naturalHeight - 16, x, y, dw, dh); // corta a borda escura do vídeo
          // bordas suaves em cima e embaixo
          const fe = dh * (desk ? 0.08 : 0.16);
          let g = ctx.createLinearGradient(0, y, 0, y + fe); g.addColorStop(0, bg); g.addColorStop(1, clear);
          ctx.fillStyle = g; ctx.fillRect(0, y - 1, W, fe);
          g = ctx.createLinearGradient(0, y + dh, 0, y + dh - fe); g.addColorStop(0, bg); g.addColorStop(1, clear);
          ctx.fillStyle = g; ctx.fillRect(0, y + dh - fe, W, fe + 1);
          last = k;
          if (f !== imgs[k]) last = -1; // redesenha quando o quadro certo carregar
          k = -2;
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [pan]);

  return (
    <motion.div style={{ opacity: o, visibility: vis }} className="absolute inset-0 z-10 isolate overflow-hidden bg-white">
      {/* palavras gigantes ATRÁS do moedor: o vídeo entra em "multiply" por cima delas */}
      <motion.p style={{ opacity: t1, y: t1y, x: w1x, ...font }} aria-hidden="true" className="absolute right-[4%] top-[30%] text-[clamp(3rem,13vw,12rem)] leading-none text-[#b8693e] md:right-[8%]">
        na hora
      </motion.p>
      <motion.div style={{ opacity: w2o, y: w2y }} aria-hidden="true" className="absolute inset-0">
        <motion.p style={{ x: s1, ...font }} className="absolute left-[4%] top-[20%] text-[clamp(5rem,24vw,22rem)] leading-none text-[#8c4a2b]">Seu</motion.p>
        <motion.p style={{ x: s2, ...font }} className="absolute bottom-[14%] right-[4%] text-[clamp(4rem,19vw,18rem)] leading-none text-[#c47b4c]">café</motion.p>
      </motion.div>
      <motion.p style={{ opacity: w3o, x: s3, ...font }} aria-hidden="true" className="absolute inset-x-0 top-[22%] whitespace-nowrap text-center text-[clamp(4rem,17vw,17rem)] leading-none text-[#c9774a]">
        do seu jeito
      </motion.p>
      <canvas ref={canvas} className="absolute inset-0 size-full mix-blend-multiply" role="img" aria-label="Moedor moendo café, o pó caindo no coador" />
      <motion.div style={{ opacity: t1, y: t1y }} className="absolute bottom-[5%] left-5 z-10 md:bottom-auto md:left-[8%] md:top-[30%] md:max-w-[44%]">
        <Kicker>Torra própria · Do grão</Kicker>
        <h2 style={font} className="mt-2 text-[clamp(3rem,10vw,9rem)] leading-[0.85] text-torra">Moer</h2>
        <p className="mt-4 hidden max-w-xs text-sm leading-relaxed text-torra/70 md:block">
          Moemos só depois do seu pedido, na espessura do seu método. Nada vai moído sem você escolher.
        </p>
        <Link href="/loja?categoria=cafes" className="btn btn-dark mt-5 !px-5 !py-2.5 text-xs">Comprar meu café</Link>
      </motion.div>
      <motion.div style={{ opacity: w3o }} className="absolute left-5 top-[15%] z-10 md:left-[6%]">
        <Kicker>Passo 2</Kicker>
        <h2 style={font} className="mt-1 text-[clamp(2.4rem,6vw,5.5rem)] leading-none text-torra">Prepare</h2>
      </motion.div>
    </motion.div>
  );
}

/* ——— Cena 3: PREPARE (coado) ——— */
function ScenePour({ pan }: { pan: MotionValue<number> }) {
  const drift = useDrift(pan, 2, 16);
  const sx = useSlide(pan, 2, 40);
  const o = useTransform(pan, [1.97, 2, 2.15, 2.45], [0, 1, 1, 0]);
  return (
    <Panel
      i={2}
      img="/img/story-coado.webp"
      alt="Café passado no coador com chaleira"
      behind={
        <motion.p style={{ y: drift, x: sx, opacity: o, ...font }} aria-hidden="true" className="absolute inset-x-0 top-[22%] whitespace-nowrap text-center text-[clamp(4rem,17vw,17rem)] leading-none text-[#c9774a]">
          do seu jeito
        </motion.p>
      }
    >
      <motion.div style={{ opacity: o }} className="absolute left-5 top-[15%] z-10 md:left-[6%]">
        <Kicker>Passo 2</Kicker>
        <h2 style={font} className="mt-1 text-[clamp(2.4rem,6vw,5.5rem)] leading-none text-torra">Prepare</h2>
      </motion.div>
      <motion.p style={{ opacity: o }} className="absolute bottom-[9%] left-5 z-10 max-w-[17rem] text-xs leading-relaxed text-torra/80 md:left-[6%] md:text-sm">
        Coado, prensa, italiana ou espresso: você escolhe a moagem e a gente acerta a espessura.
      </motion.p>
    </Panel>
  );
}

/* ——— Cena 4: BEBA — o fio de café cai da jarra numa superfície de café que ondula (física em Effects) ——— */
function SceneSip({ pan }: { pan: MotionValue<number> }) {
  const o = useTransform(pan, [2.4, 2.8, 3.15, 3.4], [0, 1, 1, 0]);
  const sx = useTransform(pan, [2.3, 2.9], ["-30vw", "0vw"]);
  const sx2 = useTransform(pan, [2.4, 3], ["30vw", "0vw"]);
  return (
    <div className="absolute inset-x-0 h-svh" style={{ top: "300svh", background: `linear-gradient(${BG[2]}, ${BG[3]} 22%)` }}>
      <motion.div style={{ opacity: o, x: sx }} className="absolute left-5 top-[6%] md:left-[6%] md:top-[3%]">
        <Kicker>Passo 3</Kicker>
        <p style={font} className="mt-1 text-[clamp(4rem,11vw,9.5rem)] leading-[0.9] text-torra">Beba</p>
      </motion.div>
      <motion.p style={{ opacity: o, x: sx2 }} className="absolute right-5 top-[8%] max-w-[13rem] text-right text-xs leading-relaxed text-torra/80 md:right-[6%] md:top-[10%] md:max-w-[16rem] md:text-sm">
        Café puro, 100% arábica, sem aditivo nem aroma artificial. Combustível mineiro.
      </motion.p>
    </div>
  );
}

/* ——— Cena 5: ENCONTRE SEU CAFÉ (xícara + vitrine real) ——— */
const cards = [
  { slug: "torra-media-500g", side: "l", top: "30%", r: -4 },
  { slug: "especial-frutado-intenso", side: "l", top: "60%", r: 3 },
  { slug: "especial-chocolate-caramelo", side: "r", top: "26%", r: 4 },
  { slug: "torra-escura-250g", side: "r", top: "57%", r: -3 },
] as const;

function SceneFind({ pan }: { pan: MotionValue<number> }) {
  const o = useTransform(pan, [3.5, 3.95], [0, 1]);
  const ty = useTransform(pan, [3.4, 4], ["14svh", "0svh"]);
  const off = useTransform(pan, [3.5, 4], [90, 0]);
  const offL = useTransform(off, (v) => -v);
  const zoom = useTransform(pan, [3.2, 4], [1.15, 1]);
  const op = useTransform(pan, [3.22, 3.5], [0, 1]);
  const desk = useDesk();
  const vis = useTransform(pan, (v) => (v < 3.2 ? "hidden" : "visible"));
  return (
    <Panel i={4} fixed img="/img/story-xicara.webp" alt="Xícara de café" pos="center 60%" mTop={34} shrink mstyle={{ opacity: op, visibility: vis }} zstyle={{ scale: zoom, transformOrigin: desk ? "50% 47%" : "50% 19%" }}>
      <motion.div style={{ opacity: o, y: ty }} className="absolute inset-x-0 top-[14%] z-10 text-center md:top-[11%]">
        <h2 style={font} className="text-[clamp(2.6rem,5.2vw,4.8rem)] leading-[0.92] text-torra">
          Encontre
          <br />
          seu café
        </h2>
        <div className="mt-4 flex justify-center gap-2">
          <Link href="/quiz" className="btn btn-dark !px-5 !py-2.5 text-xs">Fazer o quiz</Link>
          <Link href="/loja" className="btn btn-primary !px-5 !py-2.5 text-xs">Ver a loja</Link>
        </div>
      </motion.div>
      {cards.map((c) => {
        const pr = getProduct(c.slug)!;
        return (
          <motion.div
            key={c.slug}
            style={{ top: c.top, x: c.side === "l" ? offL : off, opacity: o, rotate: c.r }}
            className={`absolute z-10 hidden w-48 animate-[bob_5s_ease-in-out_infinite] rounded-2xl bg-white/85 p-3 shadow-[0_24px_40px_-22px_rgba(36,19,13,.55)] backdrop-blur md:block lg:w-56 ${c.side === "l" ? "left-[5%]" : "right-[5%]"}`}
          >
            <Link href={`/produto/${pr.slug}`} className="flex items-center gap-3">
              <span className="relative h-20 w-14 shrink-0">
                <Image src={pr.cutout ?? pr.image} alt="" fill sizes="56px" className="object-contain" />
              </span>
              <span className="min-w-0">
                <span className="block text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-brasa-escuro">{pr.tags[0]}</span>
                <span className="block text-sm font-bold leading-tight text-torra">{pr.short}</span>
                <span className="block text-xs text-torra/60">{pr.size} · {money(pr.price)}</span>
              </span>
            </Link>
          </motion.div>
        );
      })}
    </Panel>
  );
}

/* ——— Movimento contínuo por cima das fotos: grãos, pó, água, gotas, ondas e vapor ——— */

// Posição (fração da foto) e proporção de cada foto, e como ela está enquadrada.
const IMG = [
  { w: 1536, h: 1024, py: 0.5, mTop: 13 },
  { w: 1024, h: 1536, py: 0.5, mTop: 15 },
  { w: 1536, h: 1024, py: 0.5, mTop: 15 },
  { w: 1536, h: 1024, py: 0.5, mTop: 15 },
  { w: 1536, h: 1024, py: 0.6, mTop: 34, shrink: 0.72 },
];

/** Partícula em pixels da foto i (não da tela): assim acompanha a rolagem e o zoom da câmera. */
type P = { i: number; x: number; y: number; vx: number; vy: number; r: number; life: number; k: "drip" | "splash" | "steam"; end: number; seed: number };

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** Interpolação por trechos, como o useTransform. */
const interp = (v: number, xs: number[], ys: number[]) => {
  if (v <= xs[0]) return ys[0];
  for (let k = 1; k < xs.length; k++) if (v <= xs[k]) return ys[k - 1] + (ys[k] - ys[k - 1]) * ((v - xs[k - 1]) / (xs[k] - xs[k - 1]));
  return ys[ys.length - 1];
};

function Effects({ pan }: { pan: MotionValue<number> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const v = useRef(0);
  useMotionValueEvent(pan, "change", (x) => (v.current = x));

  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    let W = 0, H = 0, raf = 0, last = performance.now(), dripT = 0, glugT = 60, simAcc = 0;
    const pts: P[] = [];
    // superfície do café (vista de lado): fila de molas ligadas — equação da onda em 1D
    const N = 180;
    const hh = new Float32Array(N), hv = new Float32Array(N);
    const surf = new Float32Array(N);
    const spl: { x: number; y: number; vx: number; vy: number; r: number }[] = [];
    const glugs: number[] = [];
    const push = (x: number, f: number, wide = 2) => {
      const c0 = Math.round((x / W) * (N - 1));
      for (let k = -wide; k <= wide; k++) { const j = c0 + k; if (j > 0 && j < N - 1) hv[j] += f * (1 - Math.abs(k) / (wide + 1)); }
    };
    let mx = -1, my = -1;
    const onMove = (e: PointerEvent) => {
      const b = c.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
      if (mx >= 0) {
        const j = Math.round((x / W) * (N - 1));
        if (j > 0 && j < N - 1 && Math.abs(y - surf[j]) < 60) push(x, Math.max(-6, Math.min(6, (y - my) * 0.5 + (x - mx) * 0.05)), 3);
      }
      mx = x; my = y;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    const resize = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      W = c.clientWidth; H = c.clientHeight;
      c.width = W * d; c.height = H * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // mesmos valores do zoom de câmera de cada cena (ver ScenePour, SceneSip e SceneFind)
    const zoom = (i: number) => {
      const p = v.current;
      if (i === 2) return { z: 1, oy: 0.5, top: (2 - camOff(p)) * H };
      return { z: interp(p, [3.2, 4], [1.15, 1]), oy: W >= 768 ? 0.47 : 0.19, top: 0 };
    };
    // opacidade de cada cena (efeito some junto com a foto)
    const alpha = (i: number) => {
      const p = v.current;
      if (i === 2) return p < 1.94 ? 0 : interp(p, [1.94, 2, 3.3, 3.6], [0, 1, 1, 0]);
      return interp(p, [3.22, 3.5], [0, 1]);
    };

    /** Pixel (px, py) da foto i → pixel na tela, com enquadramento "cover" e zoom da câmera. */
    const at = (i: number, px: number, py: number) => {
      const m = IMG[i];
      const desk = W >= 768;
      const zm = zoom(i);
      const top = zm.top + (desk ? 0 : (m.mTop / 100) * H);
      const bh = desk ? H : 0.64 * H;
      let s = Math.max(W / m.w, bh / m.h);
      const dw = m.w * s, dh = m.h * s;
      let x = (W - dw) / 2 + px * s;
      let y = top + (bh - dh) * m.py + py * s;
      if (desk && m.shrink) {
        x = W / 2 + (x - W / 2) * m.shrink;
        y = top + bh + (y - top - bh) * m.shrink;
        s *= m.shrink;
      }
      const ox = W / 2, oy = top + bh * zm.oy;
      return { x: ox + (x - ox) * zm.z, y: oy + (y - oy) * zm.z, s: s * zm.z };
    };

    const drop = (x: number, y: number, r: number, top: string, bottom: string) => {
      const g = ctx.createLinearGradient(x, y - r * 1.6, x, y + r);
      g.addColorStop(0, top); g.addColorStop(1, bottom);
      ctx.fillStyle = g; ctx.beginPath();
      ctx.moveTo(x, y - r * 1.7);
      ctx.bezierCurveTo(x + r, y - r * 0.2, x + r, y + r, x, y + r);
      ctx.bezierCurveTo(x - r, y + r, x - r, y - r * 0.2, x, y - r * 1.7);
      ctx.fill();
      ctx.fillStyle = "rgba(255,230,200,.55)"; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.15, r * 0.22, 0, Math.PI * 2); ctx.fill();
    };

    const tick = (now: number) => {
      const dt = Math.min(48, now - last) / 16.67; last = now;
      ctx.clearRect(0, 0, W, H);
      const a2 = alpha(2), a4 = alpha(4);

      // CENA COADO: fio d'água da chaleira + café pingando do coador na jarra
      if (a2 > 0) {
        ctx.save(); ctx.globalAlpha = a2; ctx.lineCap = "round";
        const s0 = at(2, 888, 87), s1 = at(2, 837, 143), s2 = at(2, 791, 287);
        for (let k = 0; k < 3; k++) {
          ctx.beginPath(); ctx.moveTo(s0.x, s0.y);
          const wob = Math.sin(now / 90 + k * 2) * 6 * s0.s;
          ctx.quadraticCurveTo(s1.x + wob, s1.y, s2.x + wob * 0.5, s2.y);
          ctx.strokeStyle = k === 0 ? "rgba(255,255,255,.5)" : "rgba(255,255,255,.3)";
          ctx.lineWidth = (k === 0 ? 9 : 4) * s0.s;
          ctx.setLineDash(k === 0 ? [] : [14 * s0.s, 22 * s0.s]); ctx.lineDashOffset = -now / (k === 1 ? 5 : 8);
          ctx.stroke();
        }
        // filete fino saindo da ponta do coador
        const t0 = at(2, 768, 560), t1 = at(2, 768, 610);
        ctx.setLineDash([]); ctx.strokeStyle = "rgba(70,30,10,.85)"; ctx.lineWidth = 4 * t0.s;
        ctx.beginPath(); ctx.moveTo(t0.x, t0.y); ctx.lineTo(t1.x + Math.sin(now / 70) * t0.s, t1.y); ctx.stroke();
        ctx.restore();
        dripT -= dt;
        if (dripT <= 0) {
          dripT = 9 + Math.random() * 8;
          pts.push({ i: 2, x: 768 + (Math.random() - 0.5) * 4, y: 612, vx: 0, vy: 2, r: 9 + Math.random() * 4, life: 0, k: "drip", end: 742, seed: 0 });
        }
      }

      // CENA BEBA: o café escorre da jarra num fio e cai numa superfície de café que ondula de verdade
      const p = v.current;
      const sipTop = (3 - camOff(p)) * H;
      const aS = a2 * interp(p, [3.12, 3.32], [1, 0]);
      if (aS > 0 && sipTop < H) {
        const desk = W >= 768, k0 = Math.min(1, W / 1440);
        const base = sipTop + H * (desk ? 0.34 : 0.3);
        const src = at(2, 768, 948);
        // física: cada ponto puxa os vizinhos (tensão) e volta ao nível (gravidade), com atrito
        // passos fixos (estável mesmo se o quadro atrasar)
        simAcc = Math.min(simAcc + dt * 2, 8);
        while (simAcc >= 1) {
          simAcc -= 1;
          for (let j = 1; j < N - 1; j++) hv[j] += 0.22 * (hh[j - 1] + hh[j + 1] - 2 * hh[j]) - 0.01 * hh[j];
          for (let j = 1; j < N - 1; j++) { hv[j] *= 0.985; hh[j] = Math.max(-30, Math.min(30, hh[j] + hv[j] * 0.5)); }
        }
        const sxp = src.x;
        // o fio empurra a superfície sem parar; de vez em quando desce um "gole" maior
        push(sxp, (0.35 + Math.random() * 0.6) * dt, 1);
        glugT -= dt;
        if (glugT <= 0) { glugT = 40 + Math.random() * 50; glugs.push(0); }
        const ts = now / 1000;
        for (let j = 0; j < N; j++) {
          const x = (j / (N - 1)) * W;
          surf[j] = base + hh[j] * 3 * k0 + (14 * Math.sin(x * 0.0045 - ts * 1.1) + 7 * Math.sin(x * 0.011 + ts * 1.7) + 3 * Math.sin(x * 0.027 - ts * 2.3)) * k0;
        }
        const sj = Math.round((sxp / W) * (N - 1));
        const sy = surf[Math.max(0, Math.min(N - 1, sj))];

        ctx.save(); ctx.globalAlpha = aS;
        // fio de café: largura pulsa ao descer (instabilidade do jato) e ele balança levemente
        if (src.y < sy) {
          const w0 = Math.max(3, 8 * src.s), len = sy - src.y;
          const L: number[] = [], R: number[] = [], Y: number[] = [];
          for (let q = 0; q <= 40; q++) {
            const yy = src.y + (len * q) / 40;
            const f = q / 40;
            const w = w0 * (0.75 - 0.25 * f + 0.22 * Math.sin(yy * 0.05 - now * 0.02) + 0.12 * Math.sin(yy * 0.13 - now * 0.035));
            const xo = Math.sin(yy * 0.012 - now * 0.006) * 2 * f;
            L.push(sxp + xo - w / 2); R.push(sxp + xo + w / 2); Y.push(yy);
          }
          const g = ctx.createLinearGradient(sxp - w0, 0, sxp + w0, 0);
          g.addColorStop(0, "#3a1606"); g.addColorStop(0.45, "#8a4316"); g.addColorStop(0.6, "#b0612a"); g.addColorStop(1, "#2a0f04");
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(L[0], Y[0]);
          for (let q = 1; q < L.length; q++) ctx.lineTo(L[q], Y[q]);
          for (let q = R.length - 1; q >= 0; q--) ctx.lineTo(R[q], Y[q]);
          ctx.fill();
          // goles descendo pelo fio
          for (let n = glugs.length - 1; n >= 0; n--) {
            glugs[n] += 0.022 * dt * (1 + glugs[n] * 1.5);
            const f = glugs[n];
            if (f >= 1) {
              glugs.splice(n, 1);
              push(sxp, 7, 3);
              for (let q = 0; q < 10; q++) {
                const ang = Math.PI * (0.2 + 0.6 * Math.random()), spd = (3 + Math.random() * 5) * k0 + 2;
                spl.push({ x: sxp, y: sy - 2, vx: Math.cos(ang) * spd, vy: -Math.sin(ang) * spd * 1.3, r: (2 + Math.random() * 4) * Math.max(0.6, k0) });
              }
              continue;
            }
            drop(sxp, src.y + len * f, w0 * 0.85, "#a0531f", "#2a0f04");
          }
        }
        // corpo do café: preenchido até o fim da tela, com brilho na crista das ondas
        const g = ctx.createLinearGradient(0, base - 30, 0, base + H * 0.5);
        g.addColorStop(0, "#7a3a14"); g.addColorStop(0.12, "#4a1e08"); g.addColorStop(0.5, "#240c03"); g.addColorStop(1, "#140602");
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, H + 10);
        for (let j = 0; j < N; j++) ctx.lineTo((j / (N - 1)) * W, surf[j]);
        ctx.lineTo(W, H + 10); ctx.closePath(); ctx.fill();
        // reflexo: brilha onde a onda está virada para a luz
        ctx.lineCap = "round";
        for (let j = 1; j < N; j++) {
          const x0 = ((j - 1) / (N - 1)) * W, x1 = (j / (N - 1)) * W;
          const slope = (surf[j] - surf[j - 1]) / (x1 - x0);
          const lit = Math.max(0, Math.min(1, 0.35 - slope * 2.2));
          ctx.strokeStyle = `rgba(255,222,186,${0.15 + lit * 0.7})`; ctx.lineWidth = 1.5 + lit * 2;
          ctx.beginPath(); ctx.moveTo(x0, surf[j - 1] + 1.5); ctx.lineTo(x1, surf[j] + 1.5); ctx.stroke();
        }
        // faixa de brilho logo abaixo da superfície
        ctx.globalAlpha = aS * 0.35; ctx.strokeStyle = "rgba(200,120,60,.6)"; ctx.lineWidth = 10 * k0 + 4;
        ctx.beginPath(); for (let j = 0; j < N; j++) ctx.lineTo((j / (N - 1)) * W, surf[j] + 14 * k0 + 6); ctx.stroke();
        ctx.globalAlpha = aS;
        // respingos: sobem, caem e batem de volta na superfície criando novas ondas
        for (let n = spl.length - 1; n >= 0; n--) {
          const t = spl[n];
          t.vy += 0.45 * dt; t.x += t.vx * dt; t.y += t.vy * dt;
          const j = Math.max(0, Math.min(N - 1, Math.round((t.x / W) * (N - 1))));
          if (t.vy > 0 && t.y > surf[j]) { push(t.x, 1.2, 1); spl.splice(n, 1); continue; }
          ctx.fillStyle = "#4a1e08"; ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "rgba(255,215,170,.7)"; ctx.beginPath(); ctx.arc(t.x - t.r * 0.3, t.y - t.r * 0.3, t.r * 0.32, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // CENA XÍCARA: vapor subindo
      if (a4 > 0 && Math.random() < 0.2 * dt)
        pts.push({ i: 4, x: 752 + (Math.random() - 0.5) * 140, y: 330, vx: (Math.random() - 0.5) * 0.3, vy: -0.9 - Math.random() * 0.6, r: 50 * (0.8 + Math.random() * 0.6), life: 0, k: "steam", end: 0, seed: Math.random() * 6 });

      for (let n = pts.length - 1; n >= 0; n--) {
        const t = pts[n];
        const al = t.i === 2 ? a2 : a4;
        t.life += dt;
        if (t.k === "steam") {
          t.x += t.vx * dt + Math.sin(t.life / 18 + t.seed) * 0.6; t.y += t.vy * dt; t.r += 0.35 * dt;
          if (t.life > 160) { pts.splice(n, 1); continue; }
          const q = at(4, t.x, t.y);
          const o = Math.sin(Math.min(1, t.life / 160) * Math.PI) * 0.17 * al;
          const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, t.r * q.s);
          g.addColorStop(0, `rgba(255,255,255,${o})`); g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, t.r * q.s, 0, Math.PI * 2); ctx.fill();
          continue;
        }
        t.vy += (t.k === "splash" ? 0.55 : 0.6) * dt;
        t.x += t.vx * dt; t.y += t.vy * dt;
        if (t.y > t.end) {
          pts.splice(n, 1); continue;
        }
        if (al <= 0) continue;
        const q = at(t.i, t.x, t.y);
        ctx.globalAlpha = al;
        if (t.k === "splash") {
          ctx.fillStyle = "#5a2a0e"; ctx.beginPath(); ctx.arc(q.x, q.y, t.r * q.s, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "rgba(255,210,160,.6)"; ctx.beginPath(); ctx.arc(q.x - t.r * q.s * 0.3, q.y - t.r * q.s * 0.3, t.r * q.s * 0.3, 0, Math.PI * 2); ctx.fill();
        } else {
          drop(q.x, q.y, t.r * q.s, "#6a3412", "#2a1206");
        }
        ctx.globalAlpha = 1;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); window.removeEventListener("pointermove", onMove); };
  }, []);

  return <canvas ref={canvas} className="pointer-events-none absolute inset-0 z-20 size-full" aria-hidden="true" />;
}

function Progress({ p }: { p: MotionValue<number> }) {
  const w = useTransform(p, [0, 1], ["0%", "100%"]);
  return (
    <div className="absolute bottom-0 left-0 z-40 h-1 w-full bg-torra/10" aria-hidden="true">
      <motion.div style={{ width: w }} className="h-full bg-brasa" />
    </div>
  );
}
