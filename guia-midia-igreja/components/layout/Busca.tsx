"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Search, X } from "lucide-react";
import type { ItemBusca } from "@/lib/search-index";
import { buscar } from "@/lib/buscar";

type Ctx = { abrir: () => void };
const BuscaCtx = createContext<Ctx>({ abrir: () => {} });
export const useBusca = () => useContext(BuscaCtx);

const SUGESTOES = ["fotografia litúrgica", "CapCut", "Inter Mirifica", "Reels", "microfone", "cores litúrgicas"];

export function BuscaProvider({ indice, children }: { indice: ItemBusca[]; children: React.ReactNode }) {
  const [aberto, setAberto] = useState(false);
  const abrir = useCallback(() => setAberto(true), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setAberto((v) => !v);
      }
      if (e.key === "/" && !aberto) {
        const el = e.target as HTMLElement;
        if (el.closest("input, textarea, select, [contenteditable=true]")) return;
        e.preventDefault();
        setAberto(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [aberto]);

  return (
    <BuscaCtx.Provider value={{ abrir }}>
      {children}
      <AnimatePresence>{aberto && <Dialogo indice={indice} fechar={() => setAberto(false)} />}</AnimatePresence>
    </BuscaCtx.Provider>
  );
}

function Dialogo({ indice, fechar }: { indice: ItemBusca[]; fechar: () => void }) {
  const [q, setQ] = useState("");
  const [ativo, setAtivo] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const reduce = useReducedMotion();
  const resultados = useMemo(() => buscar(indice, q, 24), [indice, q]);

  useEffect(() => {
    input.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);
  useEffect(() => setAtivo(0), [q]);

  const ir = (item: ItemBusca) => {
    fechar();
    router.push(item.href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") fechar();
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setAtivo((a) => Math.min(a + 1, resultados.length - 1));
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setAtivo((a) => Math.max(a - 1, 0));
    }
    if (e.key === "Enter") {
      if (resultados[ativo]) ir(resultados[ativo]);
      else if (q.trim()) {
        fechar();
        router.push(`/busca?q=${encodeURIComponent(q.trim())}`);
      }
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex items-start justify-center bg-ink/80 px-3 pt-[8vh] backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(e) => e.target === e.currentTarget && fechar()}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Buscar no Guia"
        onKeyDown={onKeyDown}
        className="w-full max-w-2xl overflow-hidden rounded-[var(--radius-card)] bg-paper text-paper-ink shadow-[var(--shadow-lift)]"
        initial={reduce ? false : { y: 24, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={reduce ? undefined : { y: 12, opacity: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="flex items-center gap-3 border-b border-paper-ink/15 px-5">
          <Search aria-hidden className="size-5 shrink-0 text-paper-muted" />
          <label htmlFor="busca-input" className="sr-only">
            O que você quer aprender?
          </label>
          <input
            ref={input}
            id="busca-input"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="O que você quer aprender?"
            autoComplete="off"
            role="combobox"
            aria-expanded={resultados.length > 0}
            aria-controls="busca-resultados"
            aria-activedescendant={resultados[ativo] ? `res-${ativo}` : undefined}
            className="h-16 w-full bg-transparent text-xl outline-none placeholder:text-paper-muted/70"
          />
          <button onClick={fechar} className="rounded-full p-2 hover:bg-paper-2" aria-label="Fechar busca">
            <X className="size-5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {!q.trim() && (
            <div className="p-4">
              <p className="eyebrow mb-3 text-paper-muted">Experimente</p>
              <div className="flex flex-wrap gap-2">
                {SUGESTOES.map((s) => (
                  <button key={s} onClick={() => setQ(s)} className="tag text-paper-ink hover:bg-paper-ink hover:text-paper">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {q.trim() && resultados.length === 0 && (
            <div className="p-6 text-paper-muted" role="status">
              <p className="font-medium text-paper-ink">Nada encontrado para “{q}”.</p>
              <p className="mt-1 text-sm">Tente palavras mais simples, como “foto”, “vídeo”, “Canva” ou “liturgia”.</p>
            </div>
          )}
          <ul id="busca-resultados" role="listbox" aria-label="Resultados">
            {resultados.map((r, i) => (
              <li key={r.href + i} id={`res-${i}`} role="option" aria-selected={i === ativo}>
                <button
                  onMouseEnter={() => setAtivo(i)}
                  onClick={() => ir(r)}
                  className={`flex w-full items-center gap-4 rounded-xl px-4 py-3 text-left transition-colors ${i === ativo ? "bg-ink text-cream" : ""}`}
                >
                  <span className={`eyebrow w-24 shrink-0 ${i === ativo ? "text-sun" : "text-paper-muted"}`}>{r.grupo}</span>
                  <span className="flex-1 font-medium leading-snug">{r.titulo}</span>
                  <ArrowUpRight aria-hidden className="size-4 shrink-0 opacity-60" />
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="hidden items-center justify-between border-t border-paper-ink/15 px-5 py-3 text-xs text-paper-muted sm:flex">
          <span>↑ ↓ para navegar · Enter para abrir · Esc para fechar</span>
          <span className="eyebrow">{indice.length} itens no índice</span>
        </div>
      </motion.div>
    </motion.div>
  );
}
