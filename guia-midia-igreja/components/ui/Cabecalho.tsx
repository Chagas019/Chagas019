import { cx } from "@/lib/format";

/** Cabeçalho de seção editorial: número, rubrica, título grande e texto de apoio. */
export function CabecalhoSecao({ numero, rubrica, titulo, children, className, tom = "dark" }: { numero?: string; rubrica: string; titulo: React.ReactNode; children?: React.ReactNode; className?: string; tom?: "dark" | "paper" }) {
  return (
    <div className={cx("grid gap-6 md:grid-cols-12 md:items-end", className)}>
      <div className="md:col-span-7">
        <p className={cx("eyebrow mb-4 flex items-center gap-3", tom === "paper" ? "text-paper-muted" : "text-muted")}>
          {numero && <span className={tom === "paper" ? "text-petrol" : "text-sun"}>{numero}</span>}
          <span className="h-px w-8 bg-current opacity-50" />
          {rubrica}
        </p>
        <h2 className="display text-h2">{titulo}</h2>
      </div>
      {children && <div className={cx("md:col-span-5 md:pb-2 text-lede leading-snug font-serif", tom === "paper" ? "text-paper-muted" : "text-muted")}>{children}</div>}
    </div>
  );
}
