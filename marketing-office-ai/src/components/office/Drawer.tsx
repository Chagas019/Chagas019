"use client";

import { useEffect } from "react";

/** Painel lateral no desktop; folha inferior arrastável no celular. */
export function Drawer({ children, onClose, accent, label }: { children: React.ReactNode; onClose(): void; accent: string; label: string }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <aside
      className="panel absolute inset-x-0 bottom-[52px] z-30 flex max-h-[62dvh] flex-col overflow-hidden rounded-b-none animate-slide-up sm:inset-x-auto sm:bottom-3 sm:right-3 sm:top-[76px] sm:max-h-none sm:w-[430px] sm:rounded-b-xl sm:animate-slide-in lg:bottom-3"
      aria-label={label}
      style={{ borderTopColor: accent }}
    >
      <div className="h-1.5 w-full shrink-0" style={{ background: accent }} />
      <div className="mx-auto mt-1.5 h-1 w-10 shrink-0 rounded-full bg-ink-600 sm:hidden" aria-hidden />
      <button className="btn btn-ghost btn-sm absolute right-3 top-4 z-10" onClick={onClose} aria-label="Fechar painel">
        ✕
      </button>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto scroll-thin p-4 pt-3">{children}</div>
    </aside>
  );
}
