import { BookOpen, Lightbulb } from "lucide-react";

/** Caixa de destaque usada nos artigos MDX. tipo="oficial" sinaliza orientação baseada em documento da Igreja. */
export function Destaque({ tipo = "dica", children }: { tipo?: "dica" | "oficial"; children: React.ReactNode }) {
  const oficial = tipo === "oficial";
  return (
    <aside className={`not-prose my-8 flex gap-4 rounded-[var(--radius-card)] border p-5 ${oficial ? "border-petrol bg-petrol/20" : "border-sun/40 bg-sun/10"}`}>
      {oficial ? <BookOpen aria-hidden className="mt-1 size-5 shrink-0 text-petrol-2" /> : <Lightbulb aria-hidden className="mt-1 size-5 shrink-0 text-sun" />}
      <div className="text-[1rem] leading-relaxed [&_strong]:text-cream">
        <p className="eyebrow mb-1 text-muted">{oficial ? "Orientação da Igreja" : "Sugestão prática do Guia"}</p>
        <div>{children}</div>
      </div>
    </aside>
  );
}
