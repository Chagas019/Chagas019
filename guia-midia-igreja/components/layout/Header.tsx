"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Search, X } from "lucide-react";
import { nav } from "@/data/site";
import { useBusca } from "./Busca";
import { Rosacea } from "@/components/art/Organicos";
import { cx } from "@/lib/format";

export function Marca({ className }: { className?: string }) {
  return (
    <Link href="/" className={cx("group flex items-center gap-2.5", className)} aria-label="Guia para Mídia da Igreja — início">
      <Rosacea className="size-8 transition-transform duration-700 group-hover:rotate-90" />
      <span className="flex flex-col leading-none">
        <span className="display text-[1.55rem] tracking-[-0.05em]">Guia</span>
        <span className="eyebrow text-[0.58rem] text-muted">para mídia da Igreja</span>
      </span>
    </Link>
  );
}

const ativa = (p: string, href: string) => (href === "/" ? p === "/" : p === href || p.startsWith(href + "/"));

export function Header() {
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { abrir } = useBusca();

  useEffect(() => setMenu(false), [pathname]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <>
      <a href="#conteudo" className="sr-only z-[80] rounded bg-sun px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Pular para o conteúdo
      </a>
      <header className={cx("sticky top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-500", scrolled ? "border-b border-cream/10 bg-ink/85 backdrop-blur-md" : "border-b border-transparent")}>
        <div className="wrap flex h-16 items-center justify-between gap-4 md:h-20">
          <Marca />
          <nav aria-label="Atalhos" className="hidden items-center gap-7 text-[0.95rem] lg:flex">
            {nav.slice(1, 6).map((n) => (
              <Link key={n.href} href={n.href} className={cx("link-underline", ativa(pathname, n.href) && "text-sun")} aria-current={ativa(pathname, n.href) ? "page" : undefined}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={abrir} className="group flex items-center gap-2 rounded-full px-3 py-2 hover:text-sun" aria-label="Buscar (atalho Ctrl+K)">
              <Search className="size-[1.15rem]" aria-hidden />
              <span className="hidden text-[0.95rem] sm:inline">Buscar</span>
              <kbd className="eyebrow hidden rounded border border-cream/25 px-1.5 py-0.5 text-[0.6rem] text-muted xl:inline">⌘K</kbd>
            </button>
            <button
              onClick={() => setMenu(true)}
              aria-expanded={menu}
              aria-controls="menu-principal"
              className="flex items-center gap-3 rounded-full bg-cream py-2 pl-4 pr-3 text-ink transition-colors hover:bg-sun"
            >
              <span className="text-sm font-semibold">Menu</span>
              <span aria-hidden className="flex w-6 flex-col gap-[3px]">
                <span className="h-[2px] w-full bg-ink" />
                <span className="h-[2px] w-full bg-ink" />
                <span className="h-[2px] w-4/6 bg-ink" />
              </span>
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>{menu && <MenuOverlay fechar={() => setMenu(false)} pathname={pathname} />}</AnimatePresence>
    </>
  );
}

function MenuOverlay({ fechar, pathname }: { fechar: () => void; pathname: string }) {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const painel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    painel.current?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") fechar();
      if (e.key === "Tab" && painel.current) {
        const f = painel.current.querySelectorAll<HTMLElement>("a,button");
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [fechar]);

  return (
    <motion.div
      id="menu-principal"
      ref={painel}
      role="dialog"
      aria-modal="true"
      aria-label="Menu principal"
      className="fixed inset-0 z-[65] overflow-y-auto bg-olive"
      initial={reduce ? { opacity: 0 } : { clipPath: "circle(0% at calc(100% - 3rem) 2.5rem)" }}
      animate={reduce ? { opacity: 1 } : { clipPath: "circle(150% at calc(100% - 3rem) 2.5rem)" }}
      exit={reduce ? { opacity: 0 } : { clipPath: "circle(0% at calc(100% - 3rem) 2.5rem)" }}
      transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }}
    >
      <div className="wrap flex h-16 items-center justify-between md:h-20">
        <Marca />
        <button onClick={fechar} className="flex items-center gap-2 rounded-full border-[1.5px] border-cream/60 py-2 pl-4 pr-3 hover:bg-cream hover:text-ink">
          <span className="text-sm font-semibold">Fechar</span>
          <X className="size-4" aria-hidden />
        </button>
      </div>
      <div className="wrap grid gap-10 pb-16 pt-6 lg:grid-cols-12">
        <nav aria-label="Principal" className="lg:col-span-8">
          <ul onMouseLeave={() => setHover(null)}>
            {nav.map((n, i) => {
              const atual = ativa(pathname, n.href);
              return (
                <motion.li
                  key={n.href}
                  initial={reduce ? false : { opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.05, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="border-b border-cream/10"
                >
                  <Link
                    href={n.href}
                    onMouseEnter={() => setHover(i)}
                    onFocus={() => setHover(i)}
                    aria-current={atual ? "page" : undefined}
                    className={cx("group flex items-baseline gap-4 py-2 md:gap-6", hover !== null && hover !== i && "opacity-40", "transition-opacity duration-300")}
                  >
                    <span className="eyebrow w-8 text-sun">{n.index}</span>
                    <span className={cx("display text-[clamp(2.2rem,6.5vw,5.2rem)] transition-transform duration-500 group-hover:translate-x-3", atual && "text-sun")}>{n.label}</span>
                    <span className="ml-auto hidden max-w-[14rem] text-right text-sm text-muted md:block">{n.blurb}</span>
                  </Link>
                </motion.li>
              );
            })}
          </ul>
        </nav>
        <aside className="flex flex-col justify-between gap-10 lg:col-span-4">
          <Rosacea className="mx-auto w-48 animate-spin-slow md:w-64" />
          <p className="font-serif text-2xl italic leading-snug text-cream/90">“A comunicação também é missão.”</p>
        </aside>
      </div>
    </motion.div>
  );
}
