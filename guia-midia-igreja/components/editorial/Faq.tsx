"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { faq } from "@/data/faq";

export function Faq() {
  const [aberto, setAberto] = useState<number | null>(0);
  return (
    <ul className="divide-y divide-cream/12 border-y border-cream/12">
      {faq.map((f, i) => {
        const on = aberto === i;
        return (
          <li key={f.pergunta}>
            <h3>
              <button onClick={() => setAberto(on ? null : i)} aria-expanded={on} aria-controls={`faq-${i}`} id={`faq-b-${i}`} className="flex w-full items-center justify-between gap-6 py-5 text-left text-lg font-medium hover:text-sun md:text-xl">
                {f.pergunta}
                <Plus aria-hidden className={`size-5 shrink-0 transition-transform duration-300 ${on ? "rotate-45 text-sun" : ""}`} />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {on && (
                <motion.div id={`faq-${i}`} role="region" aria-labelledby={`faq-b-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                  <p className="max-w-3xl pb-6 text-cream/80">{f.resposta}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}
