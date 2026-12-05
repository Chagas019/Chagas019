"use client";
import { useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Printer } from "lucide-react";
import { APARELHOS, AMBIENTES, OBJETIVOS, recomendar, type Aparelho, type Ambiente, type Objetivo } from "@/lib/camera";
import { usePersistedState } from "@/lib/storage";
import { Opcoes } from "./Opcoes";
import { Rosacea } from "@/components/art/Organicos";

export function ConfiguradorCamera() {
  const [cfg, setCfg] = usePersistedState<{ ap: Aparelho; amb: Ambiente; obj: Objetivo }>("guia:camera", { ap: "android-intermediario", amb: "igreja-pouca-luz", obj: "liturgia" });
  const r = useMemo(() => recomendar(cfg.ap, cfg.amb, cfg.obj), [cfg]);
  const chave = `${cfg.ap}-${cfg.amb}-${cfg.obj}`;

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <form className="space-y-8 lg:col-span-5" onSubmit={(e) => e.preventDefault()} aria-label="Escolhas do configurador">
        <Opcoes legenda="1 · Seu celular" nome="ap" opcoes={APARELHOS} valor={cfg.ap} onChange={(ap) => setCfg({ ...cfg, ap })} />
        <Opcoes legenda="2 · Onde você vai fotografar" nome="amb" opcoes={AMBIENTES} valor={cfg.amb} onChange={(amb) => setCfg({ ...cfg, amb })} />
        <Opcoes legenda="3 · O que você quer registrar" nome="obj" opcoes={OBJETIVOS} valor={cfg.obj} onChange={(obj) => setCfg({ ...cfg, obj })} />
      </form>

      <div className="lg:col-span-7">
        <div className="on-paper relative overflow-hidden rounded-[var(--radius-card)] bg-paper p-6 text-paper-ink md:p-10 lg:sticky lg:top-28" aria-live="polite">
          <Rosacea className="pointer-events-none absolute -right-16 -top-16 w-48 opacity-90 no-print" />
          <AnimatePresence mode="wait">
            <motion.div key={chave} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
              <p className="eyebrow text-paper-muted">Recomendação</p>
              <h2 className="display mt-2 max-w-md text-[clamp(1.6rem,2.8vw,2.4rem)] leading-[0.95]">{r.modo}</h2>
              <dl className="mt-8 divide-y divide-paper-ink/15 border-y border-paper-ink/15">
                {r.ajustes.map((a) => (
                  <div key={a.rotulo} className="grid gap-1 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6">
                    <dt className="eyebrow pt-1 text-paper-muted">{a.rotulo}</dt>
                    <dd>
                      <p className="text-lg font-semibold leading-snug">{a.valor}</p>
                      <p className="mt-1 text-[0.95rem] leading-snug text-paper-muted">{a.porque}</p>
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="mt-8 grid gap-8 md:grid-cols-2">
                <div>
                  <p className="eyebrow mb-3 text-wine">Evite</p>
                  <ul className="space-y-2 text-[0.95rem] leading-snug">
                    {r.evite.map((e) => (
                      <li key={e} className="flex gap-2">
                        <span aria-hidden className="text-wine">✕</span> {e}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="eyebrow mb-3 text-petrol">Cuidado pastoral</p>
                  <ul className="space-y-2 text-[0.95rem] leading-snug">
                    {r.pastoral.map((e) => (
                      <li key={e} className="flex gap-2">
                        <span aria-hidden className="text-petrol">✦</span> {e}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
          <button onClick={() => window.print()} className="no-print mt-8 inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4">
            <Printer className="size-4" aria-hidden /> Imprimir esta recomendação
          </button>
        </div>
      </div>
    </div>
  );
}
