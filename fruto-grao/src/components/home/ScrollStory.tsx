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
const BG = ["#ece9e5", "#eeece7", "#f3c3a2", "#1a0904", "#d8d2cb"];

export function ScrollStory() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const pan = useTransform(p, PAN_P, PAN_V);
  const y = useTransform(pan, (v) => `${-Math.min(v, 2) * 100}svh`);

  return (
    <section ref={ref} className="relative h-[640vh]" aria-label="Do grão à xícara">
      <div className="sticky top-0 h-svh overflow-hidden" style={{ backgroundColor: BG[0] }}>
        <motion.div style={{ y }} className="absolute inset-x-0 top-0 will-change-transform">
          <ScenePour pan={pan} />
        </motion.div>
        {/* cenas finais: a câmera mergulha no café e depois se afasta até a xícara */}
        <SceneSip pan={pan} />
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
function Panel({ i, img, alt, children, behind, pos = "center", mTop = 15, shrink, fixed, mstyle, zstyle, imgClass = "", media }: { i: number; img: string; alt: string; children?: ReactNode; behind?: ReactNode; pos?: string; mTop?: number; shrink?: boolean; fixed?: boolean; mstyle?: MotionStyle; zstyle?: MotionStyle; imgClass?: string; media?: ReactNode }) {
  return (
    <motion.div className="absolute inset-x-0 h-svh overflow-hidden will-change-transform" style={{ top: fixed ? 0 : `${i * 100}svh`, backgroundColor: BG[i], ...mstyle }}>
      <motion.div
        className="story-band absolute inset-x-0 isolate overflow-hidden md:!top-0 md:!h-full"
        style={{ top: `${mTop}svh`, height: "64svh", backgroundColor: behind ? "#fff" : BG[i], ...zstyle }}
      >
        {/* palavras gigantes ficam ATRÁS do objeto: a foto entra em "multiply" e o fundo claro deixa o texto aparecer */}
        {behind}
        {media ?? <Image src={img} alt={alt} fill sizes="100vw" priority={i === 0} className={`object-cover ${imgClass} ${behind ? "mix-blend-multiply" : ""} ${shrink ? "origin-bottom md:scale-[.72] md:[mask-image:radial-gradient(ellipse_at_center,#000_50%,transparent_72%)]" : ""}`} style={{ objectPosition: pos }} />}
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
  const o = useTransform(pan, [1.97, 2, 2.1, 2.3], [0, 1, 1, 0]);
  const zoom = useTransform(pan, [2.08, 2.75], [1, 3.4]);
  const fade = useTransform(pan, [2.5, 2.72], [1, 0]);
  return (
    <Panel
      i={2}
      mstyle={{ opacity: fade }}
      zstyle={{ scale: zoom, transformOrigin: "50% 74%" }}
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

/* ——— Cena 4: BEBA (gota no café) ——— */
function SceneSip({ pan }: { pan: MotionValue<number> }) {
  const drift = useDrift(pan, 3, 12);
  const sx = useSlide(pan, 3, -30);
  const o = useShow(pan, 3);
  const zoom = useTransform(pan, [2.4, 3, 3.6], [2.4, 1, 0.92]);
  const op = useTransform(pan, [2.42, 2.66, 3.3, 3.55], [0, 1, 1, 0]);
  const vis = useTransform(pan, (v) => (v < 2.4 || v > 3.65 ? "hidden" : "visible"));
  return (
    <Panel i={3} fixed img="/img/story-cafe-calmo.webp" alt="Superfície do café com gotas caindo" mstyle={{ opacity: op, visibility: vis }} zstyle={{ scale: zoom, transformOrigin: "50% 48%" }} media={<Ripple src="/img/story-cafe-calmo.webp" active={vis} />}>
      <motion.div style={{ opacity: o, y: drift, x: sx }} className="absolute left-5 top-[52%] z-10 md:left-[6%] md:top-[50%]">
        <Kicker light>Passo 3</Kicker>
        <p style={font} className="text-[clamp(2.2rem,5vw,4.5rem)] leading-none text-creme">Beba</p>
        <p style={font} className="mt-1 text-[clamp(4rem,12vw,10rem)] leading-none text-creme">Beba</p>
      </motion.div>
      <motion.p style={{ opacity: o }} className="absolute bottom-[8%] right-5 z-10 max-w-[16rem] text-right text-xs text-creme/80 md:right-[6%] md:text-sm">
        Café puro, 100% arábica, sem aditivo nem aroma artificial. Combustível mineiro.
      </motion.p>
    </Panel>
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
  const zoom = useTransform(pan, [3.25, 4], [3.2, 1]);
  const op = useTransform(pan, [3.28, 3.5], [0, 1]);
  const desk = useDesk();
  const vis = useTransform(pan, (v) => (v < 3.25 ? "hidden" : "visible"));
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
type P = { i: number; x: number; y: number; vx: number; vy: number; r: number; life: number; k: "drip" | "drop" | "splash" | "steam"; end: number; seed: number };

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
    let W = 0, H = 0, raf = 0, last = performance.now(), dropT = 0, dripT = 0;
    const pts: P[] = [];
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
      if (i === 2) return { z: interp(p, [2.08, 2.75], [1, 3.4]), oy: 0.74, top: (2 - Math.min(p, 2)) * H };
      if (i === 3) return { z: interp(p, [2.4, 3, 3.6], [2.4, 1, 0.92]), oy: 0.48, top: 0 };
      return { z: interp(p, [3.25, 4], [3.2, 1]), oy: W >= 768 ? 0.47 : 0.19, top: 0 };
    };
    // opacidade de cada cena (efeito some junto com a foto)
    const alpha = (i: number) => {
      const p = v.current;
      if (i === 2) return p < 1.94 ? 0 : interp(p, [1.94, 2, 2.5, 2.72], [0, 1, 1, 0]);
      if (i === 3) return interp(p, [2.42, 2.66, 3.3, 3.55], [0, 1, 1, 0]);
      return interp(p, [3.28, 3.5], [0, 1]);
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
      const a2 = alpha(2), a3 = alpha(3), a4 = alpha(4);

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

      // CENA GOTA: gotas caindo sem parar; ao bater, avisam a simulação de ondas (Ripple)
      if (a3 > 0) {
        dropT -= dt;
        if (dropT <= 0) {
          dropT = 38 + Math.random() * 18;
          pts.push({ i: 3, x: 760 + (Math.random() - 0.5) * 10, y: -80, vx: 0, vy: 6, r: 30 + Math.random() * 8, life: 0, k: "drop", end: 470, seed: 0 });
        }
      }

      // CENA XÍCARA: vapor subindo
      if (a4 > 0 && Math.random() < 0.2 * dt)
        pts.push({ i: 4, x: 752 + (Math.random() - 0.5) * 140, y: 330, vx: (Math.random() - 0.5) * 0.3, vy: -0.9 - Math.random() * 0.6, r: 50 * (0.8 + Math.random() * 0.6), life: 0, k: "steam", end: 0, seed: Math.random() * 6 });

      for (let n = pts.length - 1; n >= 0; n--) {
        const t = pts[n];
        const al = t.i === 2 ? a2 : t.i === 3 ? a3 : a4;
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
          if (t.k === "drop") {
            window.dispatchEvent(new CustomEvent("story-ripple", { detail: { x: t.x, y: t.end, r: 26, f: 1.6 } }));
            for (let k = 0; k < 9; k++) {
              const ang = Math.PI * (0.15 + 0.7 * Math.random());
              const sp = 7 + Math.random() * 9;
              pts.push({ i: 3, x: t.x, y: t.end - 4, vx: Math.cos(ang) * sp * (Math.random() < 0.5 ? -1 : 1), vy: -Math.sin(ang) * sp * 1.4, r: 5 + Math.random() * 7, life: 0, k: "splash", end: t.end + 10, seed: 0 });
            }
          }
          if (t.k === "splash" && t.i === 3) window.dispatchEvent(new CustomEvent("story-ripple", { detail: { x: t.x, y: t.end, r: 8, f: 0.5 } }));
          pts.splice(n, 1); continue;
        }
        if (al <= 0) continue;
        const q = at(t.i, t.x, t.y);
        ctx.globalAlpha = al;
        if (t.k === "splash") {
          ctx.fillStyle = "#5a2a0e"; ctx.beginPath(); ctx.arc(q.x, q.y, t.r * q.s, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "rgba(255,210,160,.6)"; ctx.beginPath(); ctx.arc(q.x - t.r * q.s * 0.3, q.y - t.r * q.s * 0.3, t.r * q.s * 0.3, 0, Math.PI * 2); ctx.fill();
        } else if (t.k === "drop") {
          drop(q.x, q.y, t.r * q.s, "#8a4a1c", "#1d0a02");
        } else {
          drop(q.x, q.y, t.r * q.s, "#6a3412", "#2a1206");
        }
        ctx.globalAlpha = 1;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);

  return <canvas ref={canvas} className="pointer-events-none absolute inset-0 z-20 size-full" aria-hidden="true" />;
}

/* ——— Física do líquido: simulação de ondas de verdade (equação da onda numa grade) ——— */

const RIPPLE_VS = "attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}";
const RIPPLE_FS = `precision mediump float;varying vec2 v;uniform sampler2D uImg,uH;uniform vec2 uScl,uOff,uPx;
void main(){
  vec3 t=texture2D(uH,v).rgb-.5;
  vec2 g=t.rg;
  vec2 iuv=uOff+(v+g*vec2(.05,.035))*uScl;
  vec3 c=texture2D(uImg,iuv).rgb;
  vec3 n=normalize(vec3(-g.x*9.,-g.y*9.,1.));
  vec3 L=normalize(vec3(-.35,-.75,.55));
  vec3 H=normalize(L+vec3(0.,0.,1.));
  float sp=pow(max(dot(n,H),0.),70.)*1.5;
  float rim=clamp(-g.y*2.2,0.,1.);
  c*=1.+g.y*1.6;
  c+=sp*vec3(1.,.82,.62)+rim*vec3(.55,.33,.18)*.5;
  gl_FragColor=vec4(c,1.);
}`;

/** Superfície de café que reage: gotas (evento "story-ripple") e o dedo/mouse criam ondas que se propagam, refletem a luz e somem. */
function Ripple({ src, active }: { src: string; active: MotionValue<"hidden" | "visible"> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ok, setOk] = useState(true);
  useEffect(() => {
    const c = ref.current!;
    const gl = c.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    if (!gl) { setOk(false); return; }
    const sh = (type: number, txt: string) => { const o = gl.createShader(type)!; gl.shaderSource(o, txt); gl.compileShader(o); return o; };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, RIPPLE_VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, RIPPLE_FS));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { setOk(false); return; }
    gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const la = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
    const tex = (unit: number) => {
      const t = gl.createTexture()!; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };
    const tImg = tex(0), tH = tex(1);
    gl.uniform1i(gl.getUniformLocation(pr, "uImg"), 0); gl.uniform1i(gl.getUniformLocation(pr, "uH"), 1);
    const uScl = gl.getUniformLocation(pr, "uScl"), uOff = gl.getUniformLocation(pr, "uOff");
    let iw = 1536, ih = 1024, loaded = false;
    const img = new window.Image();
    img.onload = () => { iw = img.naturalWidth; ih = img.naturalHeight; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tImg); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); loaded = true; fit(); };
    img.src = src;

    // grade da simulação: mais "esticada" na vertical para as ondas saírem achatadas, como vistas de lado
    let NX = 0, NY = 0, cur = new Float32Array(1), prev = new Float32Array(1), px = new Uint8Array(4);
    let W = 1, H = 1, sx = 1, sy = 1, ox = 0, oy = 0;
    const fit = () => {
      const d = Math.min(window.devicePixelRatio || 1, 1.5);
      W = c.clientWidth || 1; H = c.clientHeight || 1;
      c.width = Math.round(W * d); c.height = Math.round(H * d);
      gl.viewport(0, 0, c.width, c.height);
      const s = Math.max(W / iw, H / ih);
      sx = W / (iw * s); sy = H / (ih * s); ox = (1 - sx) / 2; oy = (1 - sy) / 2;
      gl.uniform2f(uScl, sx, sy); gl.uniform2f(uOff, ox, oy);
      const nx = W < 768 ? 150 : 230, ny = Math.min(900, Math.round(nx * (H / W) * 2.6));
      if (nx !== NX || ny !== NY) { NX = nx; NY = ny; cur = new Float32Array(NX * NY); prev = new Float32Array(NX * NY); px = new Uint8Array(NX * NY * 4); }
    };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(c);

    /** Empurra a superfície no ponto (u, v) da tela, raio em fração da largura. */
    const poke = (u: number, v: number, rad: number, f: number) => {
      // círculo na grade = elipse achatada na tela (perspectiva)
      const cx = u * NX, cy = v * NY, r2 = Math.max(1.5, rad * NX), ry = r2;
      for (let y = Math.max(1, Math.floor(cy - ry)); y < Math.min(NY - 1, cy + ry); y++)
        for (let x = Math.max(1, Math.floor(cx - r2)); x < Math.min(NX - 1, cx + r2); x++) {
          const dx = (x - cx) / r2, dy = (y - cy) / ry, q = dx * dx + dy * dy;
          if (q < 1) cur[y * NX + x] -= f * (0.5 + 0.5 * Math.cos(Math.PI * Math.sqrt(q)));
        }
    };
    const onDrop = (e: Event) => {
      const d = (e as CustomEvent<{ x: number; y: number; r: number; f: number }>).detail;
      poke((d.x / iw - ox) / sx, (d.y / ih - oy) / sy, d.r / iw / sx, d.f);
    };
    let lx = -1, ly = -1;
    const onMove = (e: PointerEvent) => {
      if (active.get() !== "visible") return;
      const b = c.getBoundingClientRect();
      const u = (e.clientX - b.left) / b.width, v = (e.clientY - b.top) / b.height;
      if (u < 0 || u > 1 || v < 0 || v > 1) { lx = -1; return; }
      const sp = lx < 0 ? 0 : Math.hypot(u - lx, v - ly);
      lx = u; ly = v;
      poke(u, v, 0.012, Math.min(1.4, 0.25 + sp * 40));
    };
    const onDown = (e: PointerEvent) => { lx = -1; onMove(e); const b = c.getBoundingClientRect(); const u = (e.clientX - b.left) / b.width, v = (e.clientY - b.top) / b.height; if (u >= 0 && u <= 1 && v >= 0 && v <= 1) poke(u, v, 0.03, 2); };
    window.addEventListener("story-ripple", onDrop);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });

    let raf = 0, amb = 0;
    const step = () => {
      for (let y = 1; y < NY - 1; y++) {
        const row = y * NX;
        for (let x = 1; x < NX - 1; x++) {
          const k = row + x;
          prev[k] = ((cur[k - 1] + cur[k + 1] + cur[k - NX] + cur[k + NX]) * 0.5 - prev[k]) * 0.986;
        }
      }
      const t = prev; prev = cur; cur = t;
    };
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (active.get() !== "visible" || !loaded) return;
      // brisa: pequenas perturbações aleatórias para a superfície nunca ficar parada
      if (--amb <= 0) { amb = 14 + Math.random() * 30; poke(Math.random(), 0.15 + Math.random() * 0.8, 0.006 + Math.random() * 0.01, 0.12 + Math.random() * 0.2); }
      step(); step();
      for (let y = 0; y < NY; y++)
        for (let x = 0; x < NX; x++) {
          const k = y * NX + x;
          const gx = (cur[x < NX - 1 ? k + 1 : k] - cur[x > 0 ? k - 1 : k]);
          const gy = (cur[y < NY - 1 ? k + NX : k] - cur[y > 0 ? k - NX : k]);
          const o = k * 4;
          px[o] = Math.max(0, Math.min(255, 128 + gx * 90));
          px[o + 1] = Math.max(0, Math.min(255, 128 + gy * 90));
          px[o + 2] = Math.max(0, Math.min(255, 128 + cur[k] * 60));
          px[o + 3] = 255;
        }
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tH);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, NX, NY, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      window.removeEventListener("story-ripple", onDrop);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [src, active]);
  if (!ok) return <Image src={src} alt="" fill sizes="100vw" className="object-cover" />;
  return <canvas ref={ref} className="absolute inset-0 size-full" aria-hidden="true" />;
}

function Progress({ p }: { p: MotionValue<number> }) {
  const w = useTransform(p, [0, 1], ["0%", "100%"]);
  return (
    <div className="absolute bottom-0 left-0 z-40 h-1 w-full bg-torra/10" aria-hidden="true">
      <motion.div style={{ width: w }} className="h-full bg-brasa" />
    </div>
  );
}
