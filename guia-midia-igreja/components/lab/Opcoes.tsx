"use client";
import { cx } from "@/lib/format";

/** Grupo de opções em cartões (radio acessível). */
export function Opcoes<T extends string>({ legenda, nome, opcoes, valor, onChange }: { legenda: string; nome: string; opcoes: { id: T; nome: string; desc?: string }[]; valor: T; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="eyebrow mb-3 text-muted">{legenda}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {opcoes.map((o) => {
          const ativo = o.id === valor;
          return (
            <label key={o.id} className={cx("relative flex cursor-pointer flex-col rounded-xl border-[1.5px] px-4 py-3 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-sun", ativo ? "border-sun bg-sun/10" : "border-cream/15 hover:border-cream/40")}>
              <input type="radio" name={nome} value={o.id} checked={ativo} onChange={() => onChange(o.id)} className="sr-only" />
              <span className="font-medium">{o.nome}</span>
              {o.desc && <span className="text-sm text-muted">{o.desc}</span>}
              {ativo && <span aria-hidden className="absolute right-3 top-3 size-2.5 rounded-full bg-sun" />}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
