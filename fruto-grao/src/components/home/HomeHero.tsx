"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { getProduct } from "@/data/products";
import { money } from "@/lib/format";

/** Slides do hero: embalagens reais da marca, cada uma ligada a um produto real. */
const slides = [
  { word: "CAFÉ", cutout: "/img/cutout-saco-preto.webp", slug: "torra-escura-500g", line: "Intenso, direto ao ponto" },
  { word: "CAFÉ", cutout: "/img/cutout-saco-marrom.webp", slug: "torra-media-500g", line: "O equilíbrio da serra" },
  { word: "CAFÉ", cutout: "/img/cutout-saco-dourado.webp", slug: "especial-chocolate-caramelo", line: "Microlotes da casa" },
];

export function HomeHero() {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setI((v) => (v + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [reduce, i]);
  const s = slides[i];
  const p = getProduct(s.slug)!;

  return (
    <section className="crumpled relative overflow-hidden pb-16 pt-36 md:pt-40" aria-labelledby="hero-title">
      {/* círculos concêntricos */}
      <svg className="pointer-events-none absolute -left-40 -top-40 size-[620px] text-torra/10" viewBox="0 0 600 600" aria-hidden="true">
        {[60, 110, 160, 210, 260, 300].map((r) => (
          <circle key={r} cx="300" cy="300" r={r} fill="none" stroke="currentColor" strokeWidth="1.2" />
        ))}
      </svg>

      <div className="relative mx-auto grid max-w-[1240px] items-center gap-6 px-5 md:px-8 lg:grid-cols-[0.9fr_1.4fr]">
        {/* Coluna esquerda */}
        <div className="relative z-10 order-2 lg:order-1">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-torra/60">Combustível mineiro.</p>
          <h1 id="hero-title" className="mt-3 text-[clamp(2rem,4.2vw,3.4rem)] font-extrabold uppercase leading-[0.95] tracking-tight text-torra">
            Café capa de revista. <span className="text-brasa-escuro">Café puro.</span>
          </h1>
          <div className="mt-5 hidden text-right lg:block" aria-hidden="true">
            {["font-black", "font-black", "font-light", "font-extralight", "font-thin"].map((w, k) => (
              <span key={k} className={`block text-[3.3rem] leading-[0.86] tracking-tight text-torra ${w} ${k > 1 ? "opacity-80" : ""}`}>CAFÉ</span>
            ))}
          </div>
          <p className="mt-6 max-w-sm text-torra/70">
            Torra própria. Moído na hora. 100% arábica. Torrado em Orizânia-MG, na beira da BR-116, e enviado para todo o Brasil.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/loja?categoria=cafes" className="btn btn-dark">Comprar meu café</Link>
            <Link href="/loja?categoria=kits" className="btn btn-ghost">Ver os kits</Link>
          </div>
        </div>

        {/* Coluna direita: palavra gigante + embalagem real */}
        <div className="relative order-1 h-[440px] sm:h-[540px] lg:order-2 lg:h-[620px]">
          <div className="absolute inset-0 flex flex-col items-center justify-center select-none" aria-hidden="true">
            {[0, 1, 2].map((k) => (
              <span key={k} className="block text-[31vw] sm:text-[clamp(6rem,19vw,15.5rem)] font-black leading-[0.8] tracking-[-0.04em] text-torra">
                {s.word}
              </span>
            ))}
          </div>
          <AnimatePresence mode="popLayout">
            <motion.div
              key={s.cutout}
              initial={reduce ? false : { y: 80, opacity: 0, rotate: -8 }}
              animate={{ y: 0, opacity: 1, rotate: -6 }}
              exit={reduce ? undefined : { y: -60, opacity: 0, rotate: 4 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 bottom-6 top-4 mx-auto w-[56%] max-w-[330px]"
            >
              <Image src={s.cutout} alt={`Embalagem do ${p.name}`} fill priority sizes="(max-width: 768px) 60vw, 330px" className="object-contain drop-shadow-[0_40px_40px_rgba(36,19,13,.45)]" />
            </motion.div>
          </AnimatePresence>
          {/* grãos espalhados (foto) */}
          <Image src="/img/graos.webp" alt="" width={600} height={485} className="absolute -bottom-2 left-[4%] w-40 rotate-12 sm:w-56" aria-hidden="true" />
          <Image src="/img/graos.webp" alt="" width={600} height={485} className="absolute right-[2%] top-[8%] w-24 -rotate-[30deg] sm:w-32" aria-hidden="true" />
          <Image src="/img/graos-desfocados.webp" alt="" width={310} height={300} className="absolute right-[10%] bottom-[6%] w-24 rotate-45 opacity-90 sm:w-36" aria-hidden="true" />

          {/* etiqueta do produto do slide */}
          <Link
            href={`/produto/${p.slug}`}
            className="absolute bottom-4 right-0 z-10 rounded-2xl bg-white/80 px-4 py-3 text-left shadow-lg backdrop-blur transition-transform hover:-translate-y-1 sm:right-4"
          >
            <span className="block text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-torra/55">{s.line}</span>
            <span className="block font-bold text-torra">{p.short} · {p.size}</span>
            <span className="block text-sm font-semibold text-brasa-escuro">{money(p.price)} no Pix ou no cartão</span>
          </Link>
        </div>
      </div>

      {/* pontos do slider */}
      <div className="relative mt-6 flex justify-center gap-2.5" role="tablist" aria-label="Escolher destaque">
        {slides.map((x, k) => (
          <button
            key={x.cutout}
            role="tab"
            aria-selected={k === i}
            aria-label={getProduct(x.slug)!.short}
            onClick={() => setI(k)}
            className={`h-2.5 rounded-full transition-all duration-500 ${k === i ? "w-8 bg-torra" : "w-2.5 bg-torra/25 hover:bg-torra/50"}`}
          />
        ))}
      </div>
    </section>
  );
}
