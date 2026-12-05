import type { ArtigoMeta } from "@/lib/content";

const MAP: Record<ArtigoMeta["natureza"], { label: string; cls: string }> = {
  oficial: { label: "Baseado em documentos da Igreja", cls: "border-petrol-2 text-petrol-2" },
  pratica: { label: "Sugestão prática", cls: "border-sun text-sun" },
  mista: { label: "Documentos + prática", cls: "border-ember text-ember" },
};

export function Natureza({ n, className }: { n: ArtigoMeta["natureza"]; className?: string }) {
  const m = MAP[n];
  return <span className={`eyebrow inline-flex rounded-full border px-2.5 py-1 text-[0.62rem] ${m.cls} ${className ?? ""}`}>{m.label}</span>;
}
