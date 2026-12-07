"use client";

import { useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { AgentStatus, Appearance, Priority, ResponseMode, TaskStatus } from "@/lib/types";
import { AGENT_STATUS_LABEL, PRIORITY_LABEL, TASK_STATUS_LABEL } from "@/lib/types";
import { characterSprite, type Frame } from "./office/sprites";

export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose(): void;
  title: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/60 p-0 animate-fade sm:items-center sm:p-4" onClick={onClose}>
      <div
        className={`panel max-h-[92dvh] w-full overflow-y-auto scroll-thin animate-pop rounded-b-none p-5 sm:rounded-b-xl ${wide ? "sm:max-w-2xl" : "sm:max-w-lg"}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 className="font-pixel text-xl text-white">{title}</h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Fechar">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-agent">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ a: (p) => <a {...p} target="_blank" rel="noopener noreferrer" /> }}>
        {children}
      </ReactMarkdown>
    </div>
  );
}

export function AgentAvatar({
  appearance,
  size = 48,
  frame = "idle",
  className = "",
  bg = "#1c2d66",
}: {
  appearance: Appearance;
  size?: number;
  frame?: Frame;
  className?: string;
  bg?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, c.width, c.height);
    const sprite = characterSprite(appearance, frame);
    // mostra cabeça e tronco (14x16 de cima)
    ctx.drawImage(sprite, 0, 0, 14, 16, 1, 1, 14, 16);
  }, [appearance, frame]);
  return (
    <span className={`inline-block shrink-0 overflow-hidden rounded-lg border-2 border-ink-600 ${className}`} style={{ width: size, height: size, background: bg }}>
      <canvas ref={ref} width={16} height={17} style={{ width: "100%", height: "100%", imageRendering: "pixelated" }} aria-hidden />
    </span>
  );
}

const statusStyle: Record<AgentStatus, string> = {
  available: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
  working: "bg-orange-500/15 text-orange-300 border-orange-500/40",
  paused: "bg-slate-500/20 text-slate-300 border-slate-500/40",
};
export function StatusChip({ status }: { status: AgentStatus }) {
  return (
    <span className={`chip ${statusStyle[status]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${status === "available" ? "bg-emerald-400" : status === "working" ? "bg-orange-400 animate-pulse" : "bg-slate-400"}`} />
      {AGENT_STATUS_LABEL[status]}
    </span>
  );
}

const taskStyle: Record<TaskStatus, string> = {
  pending: "bg-blue-500/15 text-blue-300 border-blue-500/40",
  running: "bg-orange-500/15 text-orange-300 border-orange-500/40",
  done: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
  failed: "bg-red-500/15 text-red-300 border-red-500/40",
};
export function TaskStatusChip({ status }: { status: TaskStatus }) {
  return (
    <span className={`chip ${taskStyle[status]}`}>
      {status === "running" && <Spinner size={10} />}
      {TASK_STATUS_LABEL[status]}
    </span>
  );
}

const prioStyle: Record<Priority, string> = {
  low: "text-slate-300 border-slate-500/40",
  medium: "text-sky-300 border-sky-500/40",
  high: "text-amber-300 border-amber-500/40",
  urgent: "text-red-300 border-red-500/50 bg-red-500/10",
};
export function PriorityChip({ priority }: { priority: Priority }) {
  return <span className={`chip ${prioStyle[priority]}`}>{PRIORITY_LABEL[priority]}</span>;
}

export function ModeBadge({ mode, provider }: { mode: ResponseMode | null; provider?: string | null }) {
  if (!mode) return null;
  return mode === "demo" ? (
    <span className="chip border-amber-500/50 bg-amber-500/10 text-amber-300" title="Resposta modelo, sem IA">
      Demonstração
    </span>
  ) : (
    <span className="chip border-violet-500/50 bg-violet-500/10 text-violet-300" title="Gerado por IA">
      IA{provider ? ` · ${provider}` : ""}
    </span>
  );
}

export function Spinner({ size = 16 }: { size?: number }) {
  return (
    <span
      className="inline-block animate-spin rounded-full border-2 border-current border-r-transparent"
      style={{ width: size, height: size }}
      role="status"
      aria-label="Carregando"
    />
  );
}

export function EmptyState({ icon, title, children }: { icon: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-ink-600 px-6 py-10 text-center">
      <div className="text-4xl" aria-hidden>
        {icon}
      </div>
      <p className="mt-3 font-pixel text-lg text-white">{title}</p>
      {children && <div className="mt-1 text-sm text-blue-200/70">{children}</div>}
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-blue-300/60">{hint}</span>}
    </label>
  );
}

export function LoadingScreen({ text = "Abrindo o escritório..." }: { text?: string }) {
  return (
    <div className="flex h-full min-h-[50vh] flex-col items-center justify-center gap-3 text-blue-200">
      <Spinner size={28} />
      <p className="font-pixel text-lg">{text}</p>
    </div>
  );
}
