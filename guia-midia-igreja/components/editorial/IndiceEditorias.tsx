"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { categorias } from "@/data/categorias";
import { Motivo } from "@/components/art/Motivo";

const corHex: Record<string, string> = { ember: "#e98b55", sun: "#e6c83f", sky: "#2877a8", petrol: "#1f8a75", rose: "#e9a6a0", cream: "#f3f0df" };

/** Índice tipográfico das editorias, com vinheta que segue o cursor. */
export function IndiceEditorias({ contagem }: { contagem: Record<string, number> }) {
  const [ativo, setAtivo] = useState<number | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const ref = useRef<HTMLUListElement>(null);
  const reduce = useReducedMotion();

  return (
    <ul
      ref={ref}
      className="relative mt-14"
      onMouseMove={(e) => {
        const r = ref.current?.getBoundingClientRect();
        if (r) setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
      }}
      onMouseLeave={() => setAtivo(null)}
    >
      {categorias.map((c, i) => (
        <li key={c.slug} className="border-t border-cream/12 last:border-b">
          <Link
            href={`/aprenda/${c.slug}`}
            onMouseEnter={() => setAtivo(i)}
            onFocus={() => setAtivo(i)}
            className="group grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 py-5 md:grid-cols-[4rem_1fr_minmax(0,22rem)_auto] md:gap-6 md:py-6"
          >
            <span className="eyebrow text-muted">{String(i + 1).padStart(2, "0")}</span>
            <span className="display text-[clamp(2rem,5.4vw,4.6rem)] leading-[0.9] transition-[color,transform] duration-500 ease-[var(--ease-editorial)] group-hover:translate-x-2" style={{ color: ativo === i ? corHex[c.accent] : undefined }}>
              {c.nome}
            </span>
            <span className="hidden text-sm leading-snug text-muted md:block">{c.subtemas.join(" · ")}</span>
            <span className="flex items-center gap-3">
              <span className="eyebrow hidden text-muted sm:inline">{contagem[c.slug] ?? 0} artigos</span>
              <span className="flex size-10 items-center justify-center rounded-full border border-cream/30 transition-colors group-hover:border-transparent group-hover:bg-cream group-hover:text-ink">
                <ArrowUpRight className="size-4" aria-hidden />
              </span>
            </span>
          </Link>
        </li>
      ))}
      <AnimatePresence>
        {ativo !== null && !reduce && (
          <motion.div
            key="flutuante"
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 z-10 hidden w-40 lg:block"
            initial={{ opacity: 0, scale: 0.6, rotate: -12 }}
            animate={{ opacity: 1, scale: 1, rotate: 0, x: pos.x + 24, y: pos.y - 90 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ type: "spring", stiffness: 260, damping: 26, mass: 0.6 }}
          >
            <Motivo tipo={categorias[ativo].motivo} cor={corHex[categorias[ativo].accent]} />
          </motion.div>
        )}
      </AnimatePresence>
    </ul>
  );
}
