"use client";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { quiz } from "@/data/quiz";
import { getProduct, grindLabel, type GrindId } from "@/data/products";
import { useCart } from "@/lib/cart";
import { priceLabel } from "@/lib/format";
import { ProductImage } from "@/components/ProductImage";

export function Quiz() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const add = useCart((s) => s.add);
  const done = step >= quiz.length;

  const choose = (i: number) => {
    const next = [...answers.slice(0, step), i];
    setAnswers(next);
    setStep(step + 1);
  };

  let result: { slug: string; grind: GrindId } | null = null;
  if (done) {
    const scores: Record<string, number> = {};
    let grind: GrindId = "coado";
    answers.forEach((a, qi) => {
      const opt = quiz[qi].options[a];
      if (opt.grind) grind = opt.grind;
      Object.entries(opt.scores).forEach(([k, v]) => (scores[k] = (scores[k] ?? 0) + v));
    });
    const slug = Object.entries(scores).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "torra-media-500g";
    const offered = getProduct(slug)?.grinds ?? [];
    result = { slug, grind: fitGrind(grind as GrindId, offered) };
  }
  const product = result ? getProduct(result.slug) : null;

  return (
    <div className="mx-auto max-w-4xl px-5 py-16 md:px-8">
      <div className="mb-10 flex items-center gap-2" aria-hidden="true">
        {quiz.map((_, i) => (
          <div key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-torra/10">
            <motion.div className="h-full bg-brasa" initial={false} animate={{ width: i < step ? "100%" : "0%" }} transition={{ duration: 0.5 }} />
          </div>
        ))}
      </div>
      <AnimatePresence mode="wait">
        {!done ? (
          <motion.fieldset key={step} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.4 }}>
            <legend className="w-full">
              <span className="eyebrow text-brasa">Pergunta {step + 1} de {quiz.length}</span>
              <span className="display mt-3 block text-5xl md:text-7xl">{quiz[step].title}</span>
            </legend>
            <div className="mt-10 grid gap-3 sm:grid-cols-2">
              {quiz[step].options.map((o, i) => (
                <button
                  key={o.label}
                  onClick={() => choose(i)}
                  className={`group flex items-center justify-between rounded-2xl border-2 p-5 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-brasa hover:bg-white ${answers[step] === i ? "border-brasa bg-white" : "border-torra/10 bg-white/50"}`}
                >
                  <span>
                    <span className="block text-lg font-semibold">{o.label}</span>
                    {o.detail && <span className="text-sm text-torra/60">{o.detail}</span>}
                  </span>
                  <span className="grid size-9 place-items-center rounded-full bg-torra/5 transition-colors group-hover:bg-brasa group-hover:text-creme" aria-hidden="true">→</span>
                </button>
              ))}
            </div>
            {step > 0 && (
              <button onClick={() => setStep(step - 1)} className="mt-8 text-sm font-semibold text-torra/60 underline-offset-4 hover:underline">← Voltar</button>
            )}
          </motion.fieldset>
        ) : (
          product &&
          result && (
            <motion.div key="result" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="grid items-center gap-10 rounded-[2rem] bg-torra p-8 text-creme grain-dark md:grid-cols-2 md:p-12" aria-live="polite">
              <motion.div initial={{ rotate: -20, scale: 0.6 }} animate={{ rotate: -4, scale: 1 }} transition={{ type: "spring", stiffness: 90, damping: 10 }} className="grid place-items-center">
                <ProductImage product={product} className="h-80 w-full" sizes="320px" />
              </motion.div>
              <div>
                <p className="eyebrow text-faixa">Seu café é</p>
                <h2 className="display mt-2 text-6xl md:text-7xl">{product.name}</h2>
                <p className="mt-4 text-creme/80">{product.short}</p>
                <p className="mt-4 text-sm">Moagem sugerida: <strong>{grindLabel(result.grind)}</strong></p>
                <p className="mt-2 text-xl font-semibold">{priceLabel(product.price)}</p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <button onClick={() => add(product.slug, 1, result.grind)} className="btn btn-primary">Comprar meu café</button>
                  <Link href={`/produto/${product.slug}`} className="btn btn-ghost hover:!border-creme hover:!bg-creme hover:!text-torra">Ver detalhes</Link>
                </div>
                <button onClick={() => { setStep(0); setAnswers([]); }} className="mt-6 text-sm text-creme/60 underline-offset-4 hover:underline">Refazer o quiz</button>
              </div>
            </motion.div>
          )
        )}
      </AnimatePresence>
    </div>
  );
}

/** Ajusta a moagem sugerida às moagens que a loja oferece para o café escolhido. */
function fitGrind(g: GrindId, offered: GrindId[]): GrindId {
  if (offered.includes(g)) return g;
  const twin: Partial<Record<GrindId, GrindId>> = { moka: "espresso", espresso: "moka" };
  const t = twin[g];
  return t && offered.includes(t) ? t : offered[0] ?? g;
}
