"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useOffice, useToast } from "./Providers";
import { AgentAvatar, StatusChip } from "./ui";
import { DEPARTMENT_MAP } from "@/lib/departments";
import { api, timeAgo } from "@/lib/api";

const NAV = [
  { href: "/", label: "Escritório", icon: "🏢" },
  { href: "/central", label: "Central", icon: "🛰️" },
  { href: "/projetos", label: "Projetos", icon: "📁" },
  { href: "/comunicacao", label: "Comunicação", icon: "💬" },
  { href: "/equipe", label: "Equipe", icon: "👥" },
  { href: "/configuracoes", label: "Config.", icon: "⚙️" },
];

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="Marketing Office AI — início">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon.svg" alt="" width={30} height={30} style={{ imageRendering: "pixelated" }} />
      {!compact && (
        <span className="leading-none">
          <span className="block font-pixel text-[15px] font-bold tracking-wide text-white">MARKETING</span>
          <span className="block font-pixel text-[12px] font-semibold tracking-[0.2em] text-sun-400">OFFICE AI</span>
        </span>
      )}
    </Link>
  );
}

function AiBadge() {
  const { ai } = useOffice();
  if (!ai) return null;
  const demo = ai.active.mode === "demo";
  return (
    <Link
      href="/configuracoes"
      className={`chip hidden md:inline-flex ${demo ? "border-amber-500/50 bg-amber-500/10 text-amber-300" : "border-emerald-500/50 bg-emerald-500/10 text-emerald-300"}`}
      title={demo ? "Nenhuma chave de IA configurada" : `IA ativa: ${ai.active.provider} · ${ai.active.model}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${demo ? "bg-amber-400" : "bg-emerald-400"}`} />
      {demo ? "Modo demonstração" : `IA: ${ai.active.model}`}
    </Link>
  );
}

function Search() {
  const { agents } = useOffice();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    return agents
      .filter((a) => `${a.name} ${a.role} ${a.specialty} ${DEPARTMENT_MAP[a.departmentId].name}`.toLowerCase().includes(t))
      .slice(0, 8);
  }, [q, agents]);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => !boxRef.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);
  const go = (id: string) => {
    setOpen(false);
    setQ("");
    router.push(`/?agente=${id}`);
  };
  return (
    <div ref={boxRef} className="relative w-full max-w-[260px]">
      <input
        className="input !py-1.5 !pl-8 text-sm"
        placeholder="Buscar agente..."
        value={q}
        aria-label="Buscar agente"
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") setActive((a) => Math.min(a + 1, results.length - 1));
          if (e.key === "ArrowUp") setActive((a) => Math.max(a - 1, 0));
          if (e.key === "Enter" && results[active]) go(results[active].id);
          if (e.key === "Escape") setOpen(false);
        }}
      />
      <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-sm opacity-70" aria-hidden>
        🔍
      </span>
      {open && q.trim() && (
        <div className="panel absolute left-0 right-0 top-full z-50 mt-2 max-h-80 min-w-[260px] overflow-y-auto scroll-thin p-1 animate-pop">
          {results.length === 0 ? (
            <p className="px-3 py-3 text-sm text-blue-200/70">Nenhum agente encontrado.</p>
          ) : (
            results.map((a, i) => (
              <button
                key={a.id}
                className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left ${i === active ? "bg-brand-500/25" : "hover:bg-brand-500/15"}`}
                onClick={() => go(a.id)}
                onMouseEnter={() => setActive(i)}
              >
                <AgentAvatar appearance={a.appearance} size={30} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-white">{a.name}</span>
                  <span className="block truncate text-xs text-blue-200/70">
                    {a.role} · {DEPARTMENT_MAP[a.departmentId].short}
                  </span>
                </span>
                <StatusChip status={a.status} />
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function Notifications() {
  const { notifications, refresh } = useOffice();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);
  const markAll = async () => {
    try {
      await api("/api/notifications", { method: "PATCH", json: {} });
      await refresh();
    } catch (e) {
      toast("error", (e as Error).message);
    }
  };
  const clear = async () => {
    try {
      await api("/api/notifications", { method: "DELETE" });
      await refresh();
    } catch (e) {
      toast("error", (e as Error).message);
    }
  };
  return (
    <div ref={ref} className="relative">
      <button
        className="btn btn-ghost btn-sm relative !px-2.5"
        aria-label={`Notificações (${notifications.unread} não lidas)`}
        onClick={() => {
          setOpen((o) => !o);
        }}
      >
        🔔
        {notifications.unread > 0 && (
          <span className="absolute -right-1.5 -top-1.5 min-w-[18px] rounded-full border-2 border-ink-900 bg-ember-500 px-1 text-center text-[10px] font-bold leading-[14px] text-white">
            {notifications.unread > 9 ? "9+" : notifications.unread}
          </span>
        )}
      </button>
      {open && (
        <div className="panel fixed left-2 right-2 top-14 z-50 p-2 animate-pop sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[340px]">
          <div className="mb-1 flex items-center justify-between px-2 py-1">
            <p className="font-pixel text-base text-white">Notificações</p>
            <div className="flex gap-1">
              <button className="btn btn-ghost btn-sm !text-xs" onClick={markAll} disabled={!notifications.unread}>
                Marcar lidas
              </button>
              <button className="btn btn-ghost btn-sm !text-xs" onClick={clear} disabled={!notifications.items.length}>
                Limpar
              </button>
            </div>
          </div>
          <div className="max-h-80 overflow-y-auto scroll-thin">
            {notifications.items.length === 0 ? (
              <p className="px-3 py-6 text-center text-sm text-blue-200/70">Nada por aqui ainda.</p>
            ) : (
              notifications.items.map((n) => {
                const inner = (
                  <>
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-ember-500"}`} />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-white">{n.title}</span>
                      <span className="block text-xs text-blue-200/80">{n.body}</span>
                      <span className="block text-[11px] text-blue-300/50">{timeAgo(n.createdAt)}</span>
                    </span>
                  </>
                );
                return n.link ? (
                  <Link key={n.id} href={n.link} onClick={() => setOpen(false)} className="flex gap-2 rounded-md px-2 py-2 hover:bg-brand-500/15">
                    {inner}
                  </Link>
                ) : (
                  <div key={n.id} className="flex gap-2 px-2 py-2">
                    {inner}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function TopBar({ floating = false }: { floating?: boolean }) {
  const path = usePathname();
  const { settings } = useOffice();
  return (
    <>
      <header
        className={`z-40 flex items-center gap-3 px-3 py-2 sm:px-4 ${
          floating ? "panel absolute left-2 right-2 top-2 sm:left-3 sm:right-3 sm:top-3" : "sticky top-0 border-b-2 border-ink-700 bg-ink-900/95 backdrop-blur"
        }`}
      >
        <Logo compact={false} />
        {settings && settings.agencyName !== "Marketing Office AI" && (
          <span className="hidden max-w-[160px] truncate border-l border-ink-600 pl-3 text-sm text-blue-200/80 xl:block">{settings.agencyName}</span>
        )}
        <nav className="ml-2 hidden items-center gap-1 lg:flex" aria-label="Navegação principal">
          {NAV.map((n) => {
            const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`rounded-md px-2.5 py-1.5 font-pixel text-[15px] transition ${active ? "bg-sun-400 text-ink-950" : "text-blue-100 hover:bg-brand-500/20"}`}
                aria-current={active ? "page" : undefined}
              >
                <span aria-hidden>{n.icon}</span> {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <AiBadge />
          <div className="hidden sm:block">
            <Search />
          </div>
          <Notifications />
        </div>
      </header>
      {/* navegação inferior no celular */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 flex border-t-2 border-ink-700 bg-ink-900/97 pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label="Navegação">
        {NAV.map((n) => {
          const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
          return (
            <Link
              key={n.href}
              href={n.href}
              className={`flex flex-1 flex-col items-center gap-0.5 py-1.5 text-[10px] font-semibold ${active ? "text-sun-400" : "text-blue-200/70"}`}
              aria-current={active ? "page" : undefined}
            >
              <span className="text-lg leading-none" aria-hidden>
                {n.icon}
              </span>
              {n.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

export function PageShell({ title, subtitle, actions, children }: { title: string; subtitle?: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-[radial-gradient(ellipse_at_top,#142251_0%,#070b1d_60%)] pb-24 lg:pb-10">
      <TopBar />
      <main className="mx-auto max-w-7xl px-3 pt-5 sm:px-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="pixel-title text-3xl font-bold text-white sm:text-4xl">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-blue-200/75">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
        {children}
      </main>
    </div>
  );
}
