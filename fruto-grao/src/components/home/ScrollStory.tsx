"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { getProduct } from "@/data/products";
import { money } from "@/lib/format";

/**
 * Transição de rolagem "do grão à xícara": uma única tira vertical de cenas, como uma câmera
 * descendo — moedor → pó caindo → coado → gota no café → xícara com a vitrine.
 * A rolagem controla tudo (para frente e para trás), com uma pausa em cada cena.
 */

const font: CSSProperties = { fontFamily: "Shrikhand, Georgia, serif" };

// Progresso da rolagem → cena na tela (0..4). Trechos planos são as pausas.
const PAN_P = [0, 0.06, 0.2, 0.26, 0.4, 0.48, 0.62, 0.68, 0.82, 1];
const PAN_V = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];

// Cor do fundo de cada foto, usada para emendar uma cena na outra.
const BG = ["#ece9e5", "#eeece7", "#f3c3a2", "#1a0904", "#d8d2cb"];

export function ScrollStory() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const pan = useTransform(p, PAN_P, PAN_V);
  const y = useTransform(pan, (v) => `${-v * 100}svh`);

  if (reduce) return <StaticStory />;

  return (
    <section ref={ref} className="relative h-[640vh]" aria-label="Do grão à xícara">
      <div className="sticky top-0 h-svh overflow-hidden" style={{ backgroundColor: BG[0] }}>
        <motion.div style={{ y }} className="absolute inset-x-0 top-0 will-change-transform">
          <SceneGrind pan={pan} />
          <SceneGround pan={pan} />
          <ScenePour pan={pan} />
          <SceneSip pan={pan} />
          <SceneFind pan={pan} />
          {/* emendas suaves entre as fotos */}
          <Seam at={1} from={BG[0]} to={BG[1]} h={10} />
          <Seam at={2} from={BG[1]} to={BG[2]} h={34} />
          <Seam at={3} from={BG[2]} to={BG[3]} h={30} />
          <Seam at={4} from={BG[3]} to={BG[4]} h={36} />
        </motion.div>
        <Progress p={p} />
      </div>
    </section>
  );
}

/* ——— Peças comuns ——— */

/** Uma cena da tira: 1 tela de altura, foto e textos. No celular a foto fica numa faixa central. */
function Panel({ i, img, alt, children, behind, pos = "center", mTop = 15, shrink }: { i: number; img: string; alt: string; children?: ReactNode; behind?: ReactNode; pos?: string; mTop?: number; shrink?: boolean }) {
  return (
    <div className="absolute inset-x-0 h-svh overflow-hidden" style={{ top: `${i * 100}svh`, backgroundColor: BG[i] }}>
      <div
        className="story-band absolute inset-x-0 isolate overflow-hidden md:!top-0 md:!h-full"
        style={{ top: `${mTop}svh`, height: "64svh", backgroundColor: behind ? "#fff" : BG[i] }}
      >
        {/* palavras gigantes ficam ATRÁS do objeto: a foto entra em "multiply" e o fundo claro deixa o texto aparecer */}
        {behind}
        <Image src={img} alt={alt} fill sizes="100vw" priority={i === 0} className={`object-cover ${behind ? "mix-blend-multiply" : ""} ${shrink ? "origin-bottom md:scale-[.72] md:[mask-image:radial-gradient(ellipse_at_center,#000_50%,transparent_72%)]" : ""}`} style={{ objectPosition: pos }} />
      </div>
      {children}
    </div>
  );
}

function Seam({ at, from, to, h }: { at: number; from: string; to: string; h: number }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 z-30"
      style={{ top: `calc(${at * 100}svh - ${h / 2}svh)`, height: `${h}svh`, background: `linear-gradient(180deg, ${from}00 0%, ${from} 30%, ${to} 70%, ${to}00 100%)` }}
    />
  );
}

/** Deslocamento extra (parallax) enquanto a cena i passa pela tela. */
function useDrift(pan: MotionValue<number>, i: number, amount = 22) {
  return useTransform(pan, [i - 1, i, i + 1], [`${amount}svh`, "0svh", `${-amount}svh`]);
}
function useShow(pan: MotionValue<number>, i: number) {
  return useTransform(pan, [i - 0.45, i - 0.1, i + 0.1, i + 0.45], [0, 1, 1, 0]);
}

const Kicker = ({ children, light }: { children: ReactNode; light?: boolean }) => (
  <p className={`text-[0.62rem] font-semibold uppercase tracking-[0.28em] ${light ? "text-creme/70" : "text-torra/60"}`}>{children}</p>
);

/* ——— Cena 1: MOER (grãos caindo no moedor) ——— */
function SceneGrind({ pan }: { pan: MotionValue<number> }) {
  const drift = useDrift(pan, 0, 18);
  const o = useShow(pan, 0);
  return (
    <Panel
      i={0}
      img="/img/story-moedor.webp"
      alt="Moedor de café com grãos caindo"
      mTop={13}
      behind={
        <>
        <FallingBeans />
        <motion.p style={{ y: drift, ...font }} aria-hidden="true" className="absolute right-[4%] top-[30%] text-[clamp(3rem,13vw,12rem)] leading-none text-[#b8693e] md:right-[8%]">
          na hora
        </motion.p>
        </>
      }
    >
      
      <motion.div style={{ opacity: o }} className="absolute bottom-[5%] left-5 z-10 md:bottom-auto md:left-[8%] md:top-[30%] md:max-w-[44%]">
        <Kicker>Torra própria · Do grão</Kicker>
        <h2 style={font} className="mt-2 text-[clamp(3rem,10vw,9rem)] leading-[0.85] text-torra">Moer</h2>
        <p className="mt-4 hidden max-w-xs text-sm leading-relaxed text-torra/70 md:block">
          Moemos só depois do seu pedido, na espessura do seu método. Nada vai moído sem você escolher.
        </p>
        <Link href="/loja?categoria=cafes" className="btn btn-dark mt-5 !px-5 !py-2.5 text-xs">Comprar meu café</Link>
      </motion.div>
    </Panel>
  );
}

/** Grãos caindo sem parar na boca do moedor (só CSS, leve). */
function FallingBeans() {
  const beans = [
    { x: -2.2, d: 0, s: 1 },
    { x: 1.4, d: 0.35, s: 0.85 },
    { x: -0.4, d: 0.7, s: 1.1 },
    { x: 2.6, d: 1.05, s: 0.9 },
    { x: -2.9, d: 1.4, s: 0.8 },
    { x: 0.8, d: 1.75, s: 1 },
  ];
  return (
    <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 h-[26%] w-0">
      {beans.map((b, k) => (
        <span
          key={k}
          className="absolute top-0 block h-[2.1vmin] w-[1.6vmin] animate-[beanfall_2.1s_cubic-bezier(.45,0,.9,.6)_infinite] rounded-[50%] bg-[radial-gradient(ellipse_at_35%_30%,#8a4a2a,#2a130b_75%)] opacity-0 shadow-[inset_0_0_0_0.15vmin_rgba(0,0,0,.15)]"
          style={{ left: `${b.x}vmin`, animationDelay: `${b.d}s`, scale: String(b.s) }}
        />
      ))}
    </div>
  );
}

/* ——— Cena 2: o pó caindo ——— */
function SceneGround({ pan }: { pan: MotionValue<number> }) {
  const d1 = useDrift(pan, 1, 30);
  const d2 = useDrift(pan, 1, 14);
  return (
    <Panel
      i={1}
      img="/img/story-po.webp"
      alt="Pó de café saindo do moedor"
      behind={
        <>
          <motion.p style={{ y: d1, ...font }} aria-hidden="true" className="absolute left-[4%] top-[18%] text-[clamp(5rem,26vw,24rem)] leading-none text-[#8c4a2b]">
            Seu
          </motion.p>
          <motion.p style={{ y: d2, ...font }} aria-hidden="true" className="absolute bottom-[12%] right-[4%] text-[clamp(4rem,20vw,19rem)] leading-none text-[#c47b4c]">
            café
          </motion.p>
        </>
      }
    />
  );
}

/* ——— Cena 3: PREPARE (coado) ——— */
function ScenePour({ pan }: { pan: MotionValue<number> }) {
  const drift = useDrift(pan, 2, 16);
  const o = useShow(pan, 2);
  return (
    <Panel
      i={2}
      img="/img/story-coado.webp"
      alt="Café passado no coador com chaleira"
      behind={
        <motion.p style={{ y: drift, ...font }} aria-hidden="true" className="absolute inset-x-0 top-[22%] whitespace-nowrap text-center text-[clamp(4rem,17vw,17rem)] leading-none text-[#c9774a]">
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
  const o = useShow(pan, 3);
  return (
    <Panel i={3} img="/img/story-gota.webp" alt="Gota de café caindo na superfície do café">
      <motion.div style={{ opacity: o, y: drift }} className="absolute left-5 top-[52%] z-10 md:left-[6%] md:top-[50%]">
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
  return (
    <Panel i={4} img="/img/story-xicara.webp" alt="Xícara de café" pos="center 60%" mTop={34} shrink>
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
            className={`absolute z-10 hidden w-48 rounded-2xl bg-white/85 p-3 shadow-[0_24px_40px_-22px_rgba(36,19,13,.55)] backdrop-blur md:block lg:w-56 ${c.side === "l" ? "left-[5%]" : "right-[5%]"}`}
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

function Progress({ p }: { p: MotionValue<number> }) {
  const w = useTransform(p, [0, 1], ["0%", "100%"]);
  return (
    <div className="absolute bottom-0 left-0 z-40 h-1 w-full bg-torra/10" aria-hidden="true">
      <motion.div style={{ width: w }} className="h-full bg-brasa" />
    </div>
  );
}

/** Versão sem animação (preferência de movimento reduzido). */
function StaticStory() {
  const steps = [
    { t: "Moer na hora", d: "Moemos só depois do seu pedido, na espessura do seu método.", img: "/img/story-moedor.webp" },
    { t: "Prepare do seu jeito", d: "Coado, prensa, italiana ou espresso.", img: "/img/story-coado.webp" },
    { t: "Encontre seu café", d: "Torra escura, torra média e cinco especiais.", img: "/img/story-xicara.webp" },
  ];
  return (
    <section className="bg-kraft py-20" aria-label="Do grão à xícara">
      <div className="mx-auto grid max-w-[1240px] gap-10 px-5 md:grid-cols-3 md:px-8">
        {steps.map((s) => (
          <div key={s.t} className="text-center">
            <div className="relative mx-auto aspect-[3/2] w-full overflow-hidden rounded-2xl"><Image src={s.img} alt="" fill sizes="400px" className="object-cover" /></div>
            <h3 style={font} className="mt-4 text-3xl text-torra">{s.t}</h3>
            <p className="mt-2 text-torra/70">{s.d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
