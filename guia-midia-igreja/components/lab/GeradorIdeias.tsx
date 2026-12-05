"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Copy, Check, Shuffle } from "lucide-react";
import { formatosIdeias, gerarIdeias, objetivosIdeias, temposIdeias } from "@/data/laboratorio";
import { cx } from "@/lib/format";

function Seletor<T extends string>({ legenda, opcoes, valor, set }: { legenda: string; opcoes: readonly T[]; valor: T; set: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="eyebrow mb-3 text-muted">{legenda}</legend>
      <div className="flex flex-wrap gap-2">
        {opcoes.map((o) => (
          <button type="button" key={o} onClick={() => set(o)} aria-pressed={o === valor} className={cx("tag", o === valor ? "border-sun bg-sun text-ink" : "border-cream/25 hover:border-cream")}>
            {o}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function GeradorIdeias() {
  const [tempo, setTempo] = useState<(typeof temposIdeias)[number]>("Advento");
  const [formato, setFormato] = useState<(typeof formatosIdeias)[number]>("Carrossel");
  const [objetivo, setObjetivo] = useState<(typeof objetivosIdeias)[number]>("Formar");
  const [semente, setSemente] = useState(0);
  const [copiado, setCopiado] = useState<number | null>(null);
  const ideias = useMemo(() => gerarIdeias(tempo, formato, objetivo, semente), [tempo, formato, objetivo, semente]);

  const copiar = async (i: number) => {
    const t = ideias[i];
    try {
      await navigator.clipboard.writeText(`${t.titulo}\n${t.roteiro.map((r) => `- ${r}`).join("\n")}`);
      setCopiado(i);
      setTimeout(() => setCopiado(null), 2000);
    } catch {
      setCopiado(null);
    }
  };

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="space-y-8 lg:col-span-5">
        <Seletor legenda="Tempo ou ocasião" opcoes={temposIdeias} valor={tempo} set={setTempo} />
        <Seletor legenda="Formato" opcoes={formatosIdeias} valor={formato} set={setFormato} />
        <Seletor legenda="Objetivo" opcoes={objetivosIdeias} valor={objetivo} set={setObjetivo} />
        <button onClick={() => setSemente((s) => s + 1)} className="inline-flex items-center gap-2 rounded-full bg-cream px-5 py-3 font-medium text-ink hover:bg-sun">
          <Shuffle className="size-4" aria-hidden /> Outras ideias
        </button>
      </div>
      <ol className="space-y-4 lg:col-span-7" aria-live="polite">
        <AnimatePresence mode="popLayout">
          {ideias.map((idea, i) => (
            <motion.li key={idea.titulo + semente + i} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ delay: i * 0.06, duration: 0.4 }} className="rounded-[var(--radius-card)] border border-cream/15 bg-olive p-6">
              <div className="flex items-start justify-between gap-4">
                <h2 className="display text-[1.6rem] leading-[1]">{idea.titulo}</h2>
                <button onClick={() => copiar(i)} className="shrink-0 rounded-full border border-cream/25 p-2 hover:bg-cream hover:text-ink" aria-label="Copiar pauta">
                  {copiado === i ? <Check className="size-4" /> : <Copy className="size-4" />}
                </button>
              </div>
              <ul className="mt-4 space-y-1.5 text-[0.98rem] text-cream/85">
                {idea.roteiro.map((r) => (
                  <li key={r} className="flex gap-2">
                    <span className="text-sun" aria-hidden>
                      →
                    </span>
                    {r}
                  </li>
                ))}
              </ul>
            </motion.li>
          ))}
        </AnimatePresence>
        <li className="list-none text-sm text-muted">Leve a pauta para o Planejador de conteúdo para marcar data e responsável.</li>
      </ol>
    </div>
  );
}
