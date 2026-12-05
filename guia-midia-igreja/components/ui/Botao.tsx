import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cx } from "@/lib/format";

type Variant = "solid" | "outline" | "ghost" | "paper";

const styles: Record<Variant, string> = {
  solid: "bg-cream text-ink hover:bg-sun",
  outline: "border-[1.5px] border-cream/70 text-cream hover:bg-cream hover:text-ink",
  ghost: "text-cream hover:text-sun",
  paper: "bg-ink text-cream hover:bg-petrol",
};

const base =
  "group inline-flex items-center gap-2 rounded-full px-5 py-3 font-medium leading-none transition-[background-color,color,transform] duration-300 ease-[var(--ease-editorial)] active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none";

export function BotaoLink({ href, children, variant = "solid", className, external }: { href: string; children: React.ReactNode; variant?: Variant; className?: string; external?: boolean }) {
  const content = (
    <>
      <span>{children}</span>
      <ArrowUpRight aria-hidden className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </>
  );
  if (external)
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cx(base, styles[variant], className)}>
        {content}
        <span className="sr-only"> (abre em nova aba)</span>
      </a>
    );
  return (
    <Link href={href} className={cx(base, styles[variant], className)}>
      {content}
    </Link>
  );
}

export function Botao({ variant = "solid", className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type="button" className={cx(base, styles[variant], className)} {...rest} />;
}
