"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { nav, site } from "@/data/site";
import { useCart, summarize } from "@/lib/cart";
import { Logo } from "./Logo";
import { whatsappLink } from "@/lib/whatsapp";

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [mounted, setMounted] = useState(false);
  const lines = useCart((s) => s.lines);
  const pulse = useCart((s) => s.pulse);
  const setOpen = useCart((s) => s.setOpen);
  const count = mounted ? summarize(lines).count : 0;

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setMenu(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
  }, [menu]);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? "bg-creme/90 pb-2 shadow-[0_1px_0_rgba(43,26,18,.1)] backdrop-blur-md" : "pb-4"}`}>
      <div className="bg-torra px-4 py-1.5 text-center text-[0.7rem] font-medium text-creme/90 sm:text-xs">
        <span className="hidden md:inline">{site.rules.freeShipping}</span>
        <span className="md:hidden">{site.rules.freeShippingShort}</span>
        <span className="mx-2 text-brasa">·</span>
        <a href={whatsappLink("Olá, Fruto Grão! É minha primeira compra, quero o cupom de 10% OFF.")} target="_blank" rel="noopener noreferrer" className="font-semibold text-brasa underline-offset-2 hover:underline">{site.rules.firstOrder}</a>
      </div>
      <div className={`mx-auto flex max-w-[1400px] items-center justify-between gap-6 px-5 transition-all md:px-8 ${scrolled ? "mt-2" : "mt-4"}`}>
        <Logo />
        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {nav.map((n) => {
              const active = n.href === "/" ? pathname === "/" : pathname === n.href.split("?")[0] && !n.href.includes("?");
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-full px-4 py-2 text-[0.8rem] font-semibold uppercase tracking-wider transition-colors ${active ? "bg-torra text-creme" : "hover:bg-torra/10"}`}
                  >
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/loja" className="btn btn-primary hidden !py-2.5 md:inline-flex">
            Comprar meu café
          </Link>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="relative grid size-11 place-items-center rounded-full bg-torra text-creme transition-transform hover:scale-105"
            aria-label={`Abrir carrinho, ${count} ${count === 1 ? "item" : "itens"}`}
          >
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
              <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8zm4 0V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            </svg>
            <AnimatePresence>
              {count > 0 && (
                <motion.span
                  key={pulse}
                  initial={{ scale: 0.4 }}
                  animate={{ scale: [1.5, 1] }}
                  className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-faixa px-1 text-[11px] font-bold text-asfalto"
                >
                  {count}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full border-2 border-torra/20 lg:hidden"
            aria-expanded={menu}
            aria-controls="menu-mobile"
            aria-label={menu ? "Fechar menu" : "Abrir menu"}
            onClick={() => setMenu((m) => !m)}
          >
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 h-0.5 w-5 bg-current transition-all ${menu ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-0.5 w-5 bg-current transition-all ${menu ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menu && (
          <motion.div
            id="menu-mobile"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 top-0 -z-10 flex flex-col bg-torra px-6 pb-8 pt-28 text-creme grain-dark lg:hidden"
          >
            <nav aria-label="Menu móvel" className="flex-1">
              <ul className="space-y-1">
                {[...nav, { href: "/quiz", label: "Quiz" }, { href: "/faq", label: "Dúvidas" }].map((n, i) => (
                  <motion.li key={n.href} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.05 }}>
                    <Link href={n.href} className="display block py-1 text-5xl hover:text-brasa">
                      {n.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <Link href="/loja" className="btn btn-primary w-full">Comprar meu café</Link>
            <p className="eyebrow mt-5 text-center opacity-60">{site.address.road} · km {site.address.km} · {site.origin.city}-{site.origin.state}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
