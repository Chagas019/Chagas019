"use client";

export function QtyStepper({ value, onChange, size = "md", label = "Quantidade" }: { value: number; onChange: (v: number) => void; size?: "sm" | "md"; label?: string }) {
  const s = size === "sm" ? "h-9 w-9 text-base" : "h-12 w-12 text-xl";
  return (
    <div className="inline-flex items-center rounded-full bg-torra text-creme" role="group" aria-label={label}>
      <button type="button" className={`${s} grid place-items-center rounded-full transition-colors hover:bg-white/10 disabled:opacity-30`} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Diminuir">−</button>
      <output className={`min-w-8 text-center font-mono ${size === "sm" ? "text-sm" : "text-lg"}`} aria-live="polite">{value}</output>
      <button type="button" className={`${s} grid place-items-center rounded-full transition-colors hover:bg-white/10 disabled:opacity-30`} onClick={() => onChange(value + 1)} disabled={value >= 99} aria-label="Aumentar">+</button>
    </div>
  );
}
