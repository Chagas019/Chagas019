"use client";

import { usePathname } from "next/navigation";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { AgentWithStats, AiStatus, Notification, Settings, Stats } from "@/lib/types";
import { api } from "@/lib/api";

// ───────── Toasts ─────────
type ToastKind = "success" | "error" | "info";
interface Toast {
  id: number;
  kind: ToastKind;
  text: string;
}
const ToastCtx = createContext<(kind: ToastKind, text: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

// ───────── Confirmação ─────────
interface ConfirmOpts {
  title: string;
  body?: string;
  confirmText?: string;
  danger?: boolean;
}
const ConfirmCtx = createContext<(o: ConfirmOpts) => Promise<boolean>>(async () => false);
export const useConfirm = () => useContext(ConfirmCtx);

// ───────── Estado do escritório ─────────
export interface OfficeState {
  agents: AgentWithStats[];
  stats: Stats | null;
  ai: AiStatus | null;
  settings: Settings | null;
  notifications: { items: Notification[]; unread: number };
  loaded: boolean;
  error: string | null;
  refresh(): Promise<void>;
}
const OfficeCtx = createContext<OfficeState | null>(null);
export function useOffice() {
  const v = useContext(OfficeCtx);
  if (!v) throw new Error("useOffice fora do Provider");
  return v;
}

interface Bootstrap {
  agents: AgentWithStats[];
  stats: Stats;
  ai: AiStatus;
  settings: Settings;
  notifications: { items: Notification[]; unread: number };
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const seq = useRef(0);
  const toast = useCallback((kind: ToastKind, text: string) => {
    const id = ++seq.current;
    setToasts((t) => [...t.slice(-3), { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === "error" ? 6000 : 3800);
  }, []);

  const [confirmState, setConfirmState] = useState<(ConfirmOpts & { resolve(v: boolean): void }) | null>(null);
  const confirm = useCallback(
    (o: ConfirmOpts) => new Promise<boolean>((resolve) => setConfirmState({ ...o, resolve })),
    [],
  );
  const closeConfirm = (v: boolean) => {
    confirmState?.resolve(v);
    setConfirmState(null);
  };

  const [data, setData] = useState<Bootstrap | null>(null);
  const [error, setError] = useState<string | null>(null);
  const prevUnread = useRef<number | null>(null);
  const refresh = useCallback(async () => {
    try {
      const d = await api<Bootstrap>("/api/bootstrap");
      setData(d);
      setError(null);
      if (prevUnread.current !== null && d.notifications.unread > prevUnread.current) {
        const latest = d.notifications.items.find((n) => !n.read);
        if (latest) toast(latest.title.includes("erro") ? "error" : "success", `${latest.title}: ${latest.body}`);
      }
      prevUnread.current = d.notifications.unread;
    } catch (e) {
      setError((e as Error).message);
    }
  }, [toast]);

  const working = data?.stats.agents.working ?? 0;
  const pathname = usePathname();
  const onLogin = pathname === "/login";
  useEffect(() => {
    if (onLogin) return; // a tela de login não carrega dados do escritório
    refresh();
    const id = setInterval(refresh, working > 0 ? 1500 : 4000);
    return () => clearInterval(id);
  }, [refresh, working, onLogin]);

  const office = useMemo<OfficeState>(
    () => ({
      agents: data?.agents ?? [],
      stats: data?.stats ?? null,
      ai: data?.ai ?? null,
      settings: data?.settings ?? null,
      notifications: data?.notifications ?? { items: [], unread: 0 },
      loaded: !!data,
      error,
      refresh,
    }),
    [data, error, refresh],
  );

  return (
    <ToastCtx.Provider value={toast}>
      <ConfirmCtx.Provider value={confirm}>
        <OfficeCtx.Provider value={office}>
          {children}
          <div className="pointer-events-none fixed bottom-4 left-1/2 z-[100] flex w-[min(92vw,420px)] -translate-x-1/2 flex-col gap-2" aria-live="polite">
            {toasts.map((t) => (
              <div
                key={t.id}
                className={`pointer-events-auto animate-slide-up rounded-lg border-2 px-4 py-3 text-sm shadow-xl ${
                  t.kind === "error"
                    ? "border-red-500/60 bg-red-950/95 text-red-100"
                    : t.kind === "success"
                      ? "border-emerald-500/60 bg-emerald-950/95 text-emerald-100"
                      : "border-brand-400/60 bg-ink-850/95 text-blue-100"
                }`}
                role={t.kind === "error" ? "alert" : "status"}
              >
                {t.kind === "error" ? "⚠️ " : t.kind === "success" ? "✅ " : "ℹ️ "}
                {t.text}
              </div>
            ))}
          </div>
          {confirmState && (
            <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 animate-fade" onClick={() => closeConfirm(false)}>
              <div className="panel w-full max-w-sm animate-pop p-5" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" onClick={(e) => e.stopPropagation()}>
                <h2 id="confirm-title" className="font-pixel text-xl text-white">{confirmState.title}</h2>
                {confirmState.body && <p className="mt-2 text-sm text-blue-200/80">{confirmState.body}</p>}
                <div className="mt-5 flex justify-end gap-2">
                  <button className="btn btn-ghost" onClick={() => closeConfirm(false)} autoFocus>
                    Cancelar
                  </button>
                  <button className={`btn ${confirmState.danger ? "btn-danger" : "btn-primary"}`} onClick={() => closeConfirm(true)}>
                    {confirmState.confirmText ?? "Confirmar"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </OfficeCtx.Provider>
      </ConfirmCtx.Provider>
    </ToastCtx.Provider>
  );
}
