"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { getProduct } from "@/data/products";
import { money } from "@/lib/format";

/**
 * Transição de rolagem "do grão à xícara": grão cai no moedor → vira pó → passa pela prensa →
 * pinga na xícara → vitrine. Tudo é controlado pela rolagem (para frente e para trás).
 */

// Posições compartilhadas entre o CSS e o canvas (frações da tela).
const MILL_X = 0.5;
const MILL_TOP = 0.24; // boca do moedor
const MILL_OUT = 0.78; // saída do pó
const PRESS_TOP = 0.36;
const PRESS_BOTTOM = 0.8;

const font = { fontFamily: "Shrikhand, Georgia, serif" };

export function ScrollStory() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  if (reduce) return <StaticStory />;

  return (
    <section ref={ref} className="relative h-[620vh]" aria-label="Do grão à xícara">
      <div className="sticky top-0 h-svh overflow-hidden">
        <Background p={p} />
        <Liquid p={p} />
        <Particles p={p} />
        <SceneMill p={p} />
        <ScenePour p={p} />
        <SceneSip p={p} />
        <SceneFind p={p} />
        <Progress p={p} />
      </div>
    </section>
  );
}

function Background({ p }: { p: MotionValue<number> }) {
  const bg = useTransform(p, [0, 0.3, 0.42, 0.62, 0.72, 0.84, 0.92], ["#efe6da", "#efe6da", "#e6c3a0", "#e6c3a0", "#e9d6c1", "#efeeec", "#efeeec"]);
  return <motion.div className="absolute inset-0" style={{ backgroundColor: bg }} aria-hidden="true" />;
}

/* ——— Cena 1: MOER ——— */
function SceneMill({ p }: { p: MotionValue<number> }) {
  const millY = useTransform(p, [0.14, 0.42], ["0vh", "-78vh"]);
  const millScale = useTransform(p, [0.14, 0.42], [1, 1.25]);
  const textO = useTransform(p, [0.1, 0.18], [1, 0]);
  const textY = useTransform(p, [0.1, 0.18], ["0vh", "-8vh"]);
  const seuO = useTransform(p, [0.16, 0.22, 0.36, 0.42], [0, 1, 1, 0]);
  const seuY = useTransform(p, [0.16, 0.42], ["30vh", "-30vh"]);
  return (
    <>
      <motion.div style={{ opacity: seuO, y: seuY, ...font }} className="pointer-events-none absolute inset-x-0 top-[22%] text-center text-[38vw] leading-none text-[#8c4a2b] md:text-[26vw]" aria-hidden="true">
        Seu
      </motion.div>
      {/* moedor (recorte da foto real do moedor vendido pela loja) */}
      <motion.div style={{ y: millY, scale: millScale, x: "-50%", left: `${MILL_X * 100}%` }} className="absolute top-[22%] h-[58%] w-[min(34vh,40vw)]">
        <Image src="/img/cut-moedor.webp" alt="Moedor de café manual Fruto Grão" fill sizes="40vh" className="object-contain drop-shadow-[0_30px_30px_rgba(36,19,13,.3)]" priority={false} />
      </motion.div>
      <motion.div style={{ opacity: textO, y: textY }} className="absolute inset-0">
        <div className="mx-auto flex h-full max-w-[1240px] items-center justify-between px-5 md:px-8">
          <div className="relative z-10 max-w-[38%]">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.25em] text-torra/60">Torra própria · Produto</p>
            <h2 style={font} className="mt-2 text-[clamp(2.6rem,8vw,7rem)] leading-[0.9] text-torra">Moer</h2>
            <p className="mt-4 hidden max-w-xs text-sm leading-relaxed text-torra/70 sm:block">
              Moemos só depois do seu pedido, na espessura do seu método. Nada vai moído sem você escolher.
            </p>
            <Link href="/loja?categoria=cafes" className="btn btn-dark mt-5 !px-5 !py-2.5 text-xs">Comprar meu café</Link>
          </div>
          <h2 style={font} className="relative z-0 max-w-[40%] text-right text-[clamp(2.6rem,8vw,7rem)] leading-[0.9] text-[#b8693e]">
            na hora
          </h2>
        </div>
      </motion.div>
    </>
  );
}

/* ——— Cena 2: PREPARAR ——— */
function ScenePour({ p }: { p: MotionValue<number> }) {
  const o = useTransform(p, [0.34, 0.42, 0.62, 0.7], [0, 1, 1, 0]);
  const y = useTransform(p, [0.34, 0.44, 0.62, 0.74], ["40vh", "0vh", "0vh", "-60vh"]);
  const kettleX = useTransform(p, [0.36, 0.46], ["30vw", "0vw"]);
  const kettleR = useTransform(p, [0.42, 0.5], [0, -28]);
  return (
    <motion.div style={{ opacity: o, y }} className="absolute inset-0">
      <div className="mx-auto h-full max-w-[1240px] px-5 md:px-8">
        <div className="absolute left-5 top-[18%] z-20 md:left-8">
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.25em] text-torra/60">Passo 2</p>
          <h2 style={font} className="text-[clamp(2.2rem,6vw,5rem)] leading-none text-torra">Prepare</h2>
        </div>
        <p style={font} className="pointer-events-none absolute inset-x-0 top-[27%] z-0 text-center text-[19vw] leading-none text-[#d0895a]/90 md:text-[15vw]" aria-hidden="true">
          do seu jeito
        </p>
      </div>
      {/* prensa francesa (foto real) */}
      <div className="absolute left-1/2 top-[36%] z-10 h-[46%] w-[min(30vh,46vw)] -translate-x-1/2">
        <Image src="/img/cut-prensa.webp" alt="Prensa francesa Fruto Grão" fill sizes="35vh" className="object-contain drop-shadow-[0_30px_30px_rgba(36,19,13,.3)]" />
      </div>
      {/* garrafa térmica (foto real) inclinada, despejando */}
      <motion.div style={{ x: kettleX, rotate: kettleR }} className="absolute right-[4%] top-[2%] z-10 h-[24%] w-[min(34vh,42vw)] origin-bottom-left md:right-[14%] md:h-[34%]">
        <Image src="/img/cut-garrafa.webp" alt="" fill sizes="35vh" className="object-contain" />
      </motion.div>
      <div className="absolute bottom-[10%] left-5 z-20 max-w-[16rem] text-xs text-torra/70 md:left-8 md:text-sm">
        Coado, prensa, italiana ou espresso: você escolhe a moagem e a gente acerta a espessura.
      </div>
    </motion.div>
  );
}

/* ——— Cena 3: BEBA (superfície do café) ——— */
function Liquid({ p }: { p: MotionValue<number> }) {
  const y = useTransform(p, [0.58, 0.68, 0.8, 0.88], ["100%", "52%", "52%", "100%"]);
  return (
    <motion.div style={{ y }} className="absolute inset-x-0 bottom-0 h-full" aria-hidden="true">
      <svg className="absolute -top-10 left-0 h-12 w-[200%] animate-[wave_6s_linear_infinite]" viewBox="0 0 1200 48" preserveAspectRatio="none">
        <path d="M0 24 C 100 6 200 6 300 24 S 500 42 600 24 S 800 6 900 24 S 1100 42 1200 24 V48 H0Z" fill="#4a2414" />
      </svg>
      <div className="h-full bg-[linear-gradient(180deg,#4a2414_0%,#2a130b_60%)]" />
    </motion.div>
  );
}

function SceneSip({ p }: { p: MotionValue<number> }) {
  const o = useTransform(p, [0.64, 0.7, 0.8, 0.86], [0, 1, 1, 0]);
  const y = useTransform(p, [0.64, 0.72], ["10vh", "0vh"]);
  return (
    <motion.div style={{ opacity: o, y }} className="pointer-events-none absolute inset-0">
      <div className="mx-auto h-full max-w-[1240px] px-5 md:px-8">
        <div className="absolute left-5 top-[56%] md:left-8">
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.25em] text-creme/70">Passo 3</p>
          <p style={font} className="text-[clamp(2.2rem,6vw,4.5rem)] leading-none text-creme">Beba</p>
          <p style={font} className="mt-2 text-[clamp(3.5rem,11vw,9rem)] leading-none text-creme">Beba</p>
        </div>
        <p className="absolute bottom-[8%] right-5 max-w-[16rem] text-right text-xs text-creme/75 md:right-8 md:text-sm">
          Café puro, 100% arábica, sem aditivo nem aroma artificial. Combustível mineiro.
        </p>
      </div>
    </motion.div>
  );
}

/* ——— Cena 4: ENCONTRE SEU CAFÉ ——— */
const cards = [
  { slug: "torra-media-500g", side: "l", top: "30%" },
  { slug: "especial-frutado-intenso", side: "l", top: "58%" },
  { slug: "especial-chocolate-caramelo", side: "r", top: "26%" },
  { slug: "torra-escura-250g", side: "r", top: "56%" },
] as const;

function SceneFind({ p }: { p: MotionValue<number> }) {
  const o = useTransform(p, [0.84, 0.9], [0, 1]);
  const y = useTransform(p, [0.84, 0.92], ["12vh", "0vh"]);
  const cardsX = useTransform(p, [0.86, 0.96], [60, 0]);
  const xl = useTransform(cardsX, (x) => -x);
  const xr = cardsX;
  const center = getProduct("torra-escura-500g")!;
  return (
    <motion.div style={{ opacity: o, y }} className="absolute inset-0">
      <div className="relative mx-auto h-full max-w-[1240px] px-5 md:px-8">
        <div className="absolute inset-x-0 top-[15%] z-20 text-center">
          <h2 style={font} className="text-[clamp(2.4rem,6.5vw,5.5rem)] leading-[0.95] text-torra">
            Encontre
            <br />
            seu café
          </h2>
          <Link href="/quiz" className="btn btn-dark mt-4 !px-5 !py-2.5 text-xs">Fazer o quiz</Link>
        </div>
        <div className="absolute bottom-[8%] left-1/2 z-10 h-[46%] w-[min(26vh,44vw)] -translate-x-1/2">
          <Image src={center.cutout!} alt={center.name} fill sizes="30vh" className="object-contain drop-shadow-[0_30px_30px_rgba(36,19,13,.4)]" />
        </div>
        {cards.map((c, k) => {
          const pr = getProduct(c.slug)!;
          return (
            <motion.div
              key={c.slug}
              style={{ top: c.top, x: c.side === "l" ? xl : xr, rotate: k % 2 ? 3 : -3 }}
              className={`absolute z-20 hidden w-44 rounded-2xl bg-white/90 p-3 shadow-[0_20px_40px_-20px_rgba(36,19,13,.5)] backdrop-blur sm:block lg:w-52 ${c.side === "l" ? "left-6 md:left-14" : "right-6 md:right-14"}`}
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
        <div className="absolute inset-x-0 bottom-[3%] z-20 flex justify-center gap-3 sm:hidden">
          <Link href="/loja" className="btn btn-primary !px-5 !py-2.5 text-xs">Ver a loja</Link>
        </div>
      </div>
    </motion.div>
  );
}

function Progress({ p }: { p: MotionValue<number> }) {
  const w = useTransform(p, [0, 1], ["0%", "100%"]);
  return (
    <div className="absolute bottom-0 left-0 h-1 w-full bg-torra/10" aria-hidden="true">
      <motion.div style={{ width: w }} className="h-full bg-brasa" />
    </div>
  );
}

/* ——— Partículas: grãos, pó, água e gotas ——— */
type Pt = { x: number; y: number; vy: number; vx: number; r: number; rot: number; vr: number; kind: 0 | 1 | 2; end: number };

function Particles({ p }: { p: MotionValue<number> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const prog = useRef(0);
  useMotionValueEvent(p, "change", (v) => (prog.current = v));

  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    let W = 0, H = 0, raf = 0, last = performance.now();
    const pts: Pt[] = [];
    const resize = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      W = c.clientWidth; H = c.clientHeight;
      c.width = W * d; c.height = H * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
    const ramp = (v: number, a: number, b: number, c2: number, d: number) => (v < a || v > d ? 0 : v < b ? (v - a) / (b - a) : v > c2 ? (d - v) / (d - c2) : 1);
    const millShift = (v: number) => {
      const t = Math.min(1, Math.max(0, (v - 0.14) / 0.28));
      return -0.78 * t; // igual ao "y" do moedor em vh
    };

    const bean = (x: number, y: number, r: number, rot: number) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.4, r * 0.1, 0, 0, r * 1.3);
      g.addColorStop(0, "#7a4026"); g.addColorStop(1, "#2a130b");
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.75, r, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#1a0b05"; ctx.lineWidth = r * 0.16; ctx.beginPath();
      ctx.moveTo(0, -r * 0.85); ctx.bezierCurveTo(r * 0.35, -r * 0.3, -r * 0.35, r * 0.3, 0, r * 0.85); ctx.stroke();
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(48, now - last) / 16.67; last = now;
      const v = prog.current;
      const shift = millShift(v) * H;
      const millTop = MILL_TOP * H + shift, millOut = MILL_OUT * H + shift;
      // o corpo do moedor fica à esquerda da manivela; a prensa, à esquerda da alça
      const sc = 1 + 0.25 * Math.min(1, Math.max(0, (v - 0.14) / 0.28));
      const cx = MILL_X * W - 0.14 * Math.min(0.34 * H, 0.4 * W) * sc;
      const px = MILL_X * W - 0.1 * Math.min(0.3 * H, 0.46 * W);
      const rBean = Math.max(7, Math.min(W, H) * 0.018);

      // 1) grãos caindo no moedor
      const kb = ramp(v, -0.01, 0, 0.12, 0.2);
      if (Math.random() < 0.55 * kb * dt) pts.push({ x: cx + (Math.random() - 0.5) * W * 0.06, y: -20, vy: 4 + Math.random() * 3, vx: (Math.random() - 0.5) * 0.4, r: rBean * (0.8 + Math.random() * 0.5), rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.2, kind: 0, end: millTop + 30 });
      // 2) pó saindo do moedor
      const kg = ramp(v, 0.16, 0.22, 0.44, 0.56);
      const gx = v > 0.4 ? cx + (px - cx) * Math.min(1, (v - 0.4) / 0.06) : cx;
      for (let i = 0; i < 6 * kg * dt; i++) pts.push({ x: gx + (Math.random() - 0.5) * W * 0.03 * (1 + Math.max(0, -shift / H)), y: Math.max(millOut, -10), vy: 2 + Math.random() * 4, vx: (Math.random() - 0.5) * 0.9, r: 0.8 + Math.random() * 2.2, rot: 0, vr: 0, kind: 1, end: v > 0.4 ? PRESS_TOP * H + 40 : H + 20 });
      // 4) gotas de café da prensa até a superfície
      const kd = ramp(v, 0.56, 0.6, 0.76, 0.82);
      if (Math.random() < 0.35 * kd * dt) pts.push({ x: px + (Math.random() - 0.5) * 3, y: PRESS_BOTTOM * H + (v > 0.62 ? -(v - 0.62) * 6 * H : 0), vy: 5, vx: 0, r: 3 + Math.random() * 2, rot: 0, vr: 0, kind: 2, end: H * 0.54 });

      ctx.clearRect(0, 0, W, H);

      // 3) fio de água da garrafa até a prensa
      const kw = ramp(v, 0.46, 0.5, 0.6, 0.64);
      if (kw > 0) {
        const sx = W * (W < 768 ? 0.78 : 0.7), sy = H * 0.22, ex = px + W * 0.02, ey = PRESS_TOP * H + 30;
        ctx.save(); ctx.globalAlpha = 0.55 * kw; ctx.strokeStyle = "#f7efe6"; ctx.lineCap = "round";
        ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sx, sy);
        const wob = Math.sin(now / 120) * 4;
        ctx.bezierCurveTo(sx - W * 0.06, sy - 10, ex + wob, sy + (ey - sy) * 0.2, ex, ey); ctx.stroke();
        ctx.globalAlpha = 0.35 * kw; ctx.lineWidth = 1.5; ctx.strokeStyle = "#fff"; ctx.stroke();
        ctx.restore();
      }

      for (let i = pts.length - 1; i >= 0; i--) {
        const t = pts[i];
        t.vy += (t.kind === 0 ? 0.35 : t.kind === 2 ? 0.5 : 0.12) * dt;
        t.y += t.vy * dt; t.x += t.vx * dt; t.rot += t.vr * dt;
        if (t.y > t.end || t.y > H + 40) { pts.splice(i, 1); continue; }
        if (t.kind === 0) bean(t.x, t.y, t.r, t.rot);
        else if (t.kind === 1) { ctx.fillStyle = t.r > 2 ? "#3b1f17" : "#6b3a24"; ctx.fillRect(t.x, t.y, t.r, t.r); }
        else { ctx.fillStyle = "#3a1a0d"; ctx.beginPath(); ctx.ellipse(t.x, t.y, t.r * 0.7, t.r * 1.3, 0, 0, Math.PI * 2); ctx.fill(); }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);

  return <canvas ref={canvas} className="pointer-events-none absolute inset-0 z-[15] size-full" aria-hidden="true" />;
}

/** Versão sem animação (preferência de movimento reduzido). */
function StaticStory() {
  const steps = [
    { t: "Moer na hora", d: "Moemos só depois do seu pedido, na espessura do seu método.", img: "/img/cut-moedor.webp" },
    { t: "Prepare do seu jeito", d: "Coado, prensa, italiana ou espresso.", img: "/img/cut-prensa.webp" },
    { t: "Encontre seu café", d: "Torra escura, torra média e cinco especiais.", img: "/img/cutout-saco-preto.webp" },
  ];
  return (
    <section className="bg-[#efe6da] py-20" aria-label="Do grão à xícara">
      <div className="mx-auto grid max-w-[1240px] gap-10 px-5 md:grid-cols-3 md:px-8">
        {steps.map((s) => (
          <div key={s.t} className="text-center">
            <div className="relative mx-auto h-60 w-40"><Image src={s.img} alt="" fill sizes="160px" className="object-contain" /></div>
            <h3 style={font} className="mt-4 text-3xl text-torra">{s.t}</h3>
            <p className="mt-2 text-torra/70">{s.d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
