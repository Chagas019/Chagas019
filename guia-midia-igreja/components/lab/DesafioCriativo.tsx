"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Shuffle } from "lucide-react";
import { desafios, type Desafio } from "@/data/laboratorio";
import { usePersistedState } from "@/lib/storage";
import { cx } from "@/lib/format";

const AREAS = ["Todas", "Fotografia", "Design", "Audiovisual", "Escrita"] as const;
const cor: Record<Desafio["area"], string> = { Fotografia: "#e6c83f", Design: "#e9a6a0", Audiovisual: "#e98b55", Escrita: "#2877a8" };

export function DesafioCriativo() {
  const [area, setArea] = useState<(typeof AREAS)[number]>("Todas");
  const [feitos, setFeitos] = usePersistedState<string[]>("guia:desafios", []);
  const [atual, setAtual] = useState<Desafio | null>(null);
  const pool = desafios.filter((x) => area === "Todas" || x.area === area);

  const sortear = () => {
    const pendentes = pool.filter((x) => !feitos.includes(x.id) && x.id !== atual?.id);
    const base = pendentes.length ? pendentes : pool.filter((x) => x.id !== atual?.id);
    setAtual(base[Math.floor(Math.random() * base.length)] ?? pool[0]);
  };
  useEffect(() => {
    setAtual(desafios[0]);
  }, []);
  const alternar = (id: string) => setFeitos(feitos.includes(id) ? feitos.filter((f) => f !== id) : [...feitos, id]);

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Área">
          {AREAS.map((a) => (
            <button key={a} onClick={() => setArea(a)} aria-pressed={area === a} className={cx("tag", area === a ? "border-sun bg-sun text-ink" : "border-cream/25 hover:border-cream")}>
              {a}
            </button>
          ))}
        </div>
        <div className="relative mt-6 min-h-[22rem]" aria-live="polite">
          <AnimatePresence mode="wait">
            {atual && (
              <motion.div key={atual.id} initial={{ rotate: -3, y: 30, opacity: 0 }} animate={{ rotate: -1, y: 0, opacity: 1 }} exit={{ rotate: 4, y: -20, opacity: 0 }} transition={{ type: "spring", stiffness: 200, damping: 22 }} className="rounded-[var(--radius-card)] p-8 text-ink md:p-12" style={{ background: cor[atual.area] }}>
                <p className="eyebrow">
                  {atual.area} · {atual.nivel}
                </p>
                <h2 className="display mt-4 text-[clamp(2.4rem,5vw,4.2rem)] leading-[0.9]">{atual.titulo}</h2>
                <p className="mt-6 max-w-lg font-serif text-xl leading-snug">{atual.instrucao}</p>
                <button onClick={() => alternar(atual.id)} aria-pressed={feitos.includes(atual.id)} className={cx("mt-8 inline-flex items-center gap-2 rounded-full border-[1.5px] border-ink px-5 py-2.5 font-medium", feitos.includes(atual.id) ? "bg-ink text-cream" : "hover:bg-ink hover:text-cream")}>
                  <Check className="size-4" aria-hidden /> {feitos.includes(atual.id) ? "Feito!" : "Marcar como feito"}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <button onClick={sortear} className="mt-6 inline-flex items-center gap-2 rounded-full bg-cream px-5 py-3 font-medium text-ink hover:bg-sun">
          <Shuffle className="size-4" aria-hidden /> Sortear outro desafio
        </button>
      </div>
      <div className="lg:col-span-5">
        <p className="eyebrow mb-3 text-muted">
          Todos os desafios · {feitos.length}/{desafios.length} feitos
        </p>
        <ul className="divide-y divide-cream/10 border-y border-cream/10">
          {pool.map((x) => (
            <li key={x.id} className="flex items-center gap-3 py-3">
              <button onClick={() => alternar(x.id)} aria-label={`${feitos.includes(x.id) ? "Desmarcar" : "Marcar"} “${x.titulo}”`} aria-pressed={feitos.includes(x.id)} className={cx("flex size-6 shrink-0 items-center justify-center rounded-md border-[1.5px] border-cream/50", feitos.includes(x.id) && "border-sun bg-sun text-ink")}>
                {feitos.includes(x.id) && <Check className="size-4" />}
              </button>
              <button onClick={() => setAtual(x)} className={cx("flex-1 text-left hover:text-sun", feitos.includes(x.id) && "text-muted line-through")}>
                {x.titulo}
              </button>
              <span className="eyebrow text-[0.6rem]" style={{ color: cor[x.area] }}>
                {x.area}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
