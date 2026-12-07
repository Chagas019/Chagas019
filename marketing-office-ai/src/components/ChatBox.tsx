"use client";

import { useEffect, useRef, useState } from "react";
import type { AgentWithStats, Message } from "@/lib/types";
import { api, timeAgo } from "@/lib/api";
import { useFetch } from "@/lib/hooks";
import { useConfirm, useOffice, useToast } from "./Providers";
import { AgentAvatar, EmptyState, Markdown, ModeBadge, Spinner } from "./ui";

export function ChatBox({ agent, className = "" }: { agent: AgentWithStats; className?: string }) {
  const { data, loading, error, setData } = useFetch<{ messages: Message[] }>(`/api/agents/${agent.id}/messages`);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const toast = useToast();
  const confirm = useConfirm();
  const { refresh } = useOffice();
  const endRef = useRef<HTMLDivElement>(null);
  const messages = data?.messages ?? [];

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, pending]);

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const content = text.trim();
    if (!content || sending) return;
    setSending(true);
    setPending(content);
    setText("");
    refresh();
    try {
      const res = await api<{ user: Message; reply: Message }>(`/api/agents/${agent.id}/messages`, { method: "POST", json: { content } });
      setData({ messages: [...messages, res.user, res.reply] });
    } catch (err) {
      toast("error", (err as Error).message);
      setText(content);
    } finally {
      setPending(null);
      setSending(false);
      refresh();
    }
  };

  const clear = async () => {
    if (!(await confirm({ title: "Apagar conversa?", body: `Todo o histórico com ${agent.name} será apagado.`, confirmText: "Apagar", danger: true }))) return;
    try {
      await api(`/api/agents/${agent.id}/messages`, { method: "DELETE" });
      setData({ messages: [] });
      toast("success", "Conversa apagada.");
    } catch (err) {
      toast("error", (err as Error).message);
    }
  };

  const paused = agent.status === "paused";

  return (
    <div className={`flex min-h-0 flex-col ${className}`}>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto scroll-thin pr-1">
        {loading ? (
          <div className="flex justify-center py-8 text-blue-200">
            <Spinner />
          </div>
        ) : error ? (
          <p className="text-sm text-red-300">{error}</p>
        ) : messages.length === 0 && !pending ? (
          <EmptyState icon="💬" title={`Converse com ${agent.name}`}>
            Peça ideias, revisões ou tire dúvidas sobre {agent.specialty.toLowerCase() || "a especialidade do agente"}.
          </EmptyState>
        ) : (
          <>
            {messages.map((m) => (
              <div key={m.id} className={`flex gap-2 ${m.role === "user" ? "justify-end" : ""}`}>
                {m.role === "agent" && <AgentAvatar appearance={agent.appearance} size={30} />}
                <div
                  className={`max-w-[85%] rounded-xl px-3 py-2 ${
                    m.role === "user" ? "rounded-br-sm bg-brand-500 text-white" : "rounded-bl-sm border border-ink-600 bg-ink-950/60"
                  }`}
                >
                  {m.role === "user" ? <p className="whitespace-pre-wrap text-sm">{m.content}</p> : <Markdown>{m.content}</Markdown>}
                  <div className="mt-1 flex items-center justify-end gap-1.5 text-[10px] opacity-60">
                    {m.role === "agent" && <ModeBadge mode={m.mode} provider={m.provider} />}
                    {timeAgo(m.createdAt)}
                  </div>
                </div>
              </div>
            ))}
            {pending && (
              <>
                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-xl rounded-br-sm bg-brand-500/70 px-3 py-2 text-sm text-white">{pending}</div>
                </div>
                <div className="flex items-center gap-2 text-sm text-orange-300">
                  <AgentAvatar appearance={agent.appearance} size={30} frame="typeA" />
                  <Spinner size={12} /> {agent.name} está escrevendo...
                </div>
              </>
            )}
          </>
        )}
        <div ref={endRef} />
      </div>
      <form onSubmit={send} className="mt-3 flex items-end gap-2 border-t border-ink-600/60 pt-3">
        <textarea
          className="input max-h-40 min-h-[44px] flex-1 resize-y"
          value={text}
          rows={1}
          maxLength={8000}
          disabled={paused}
          placeholder={paused ? `${agent.name} está em pausa no Lounge.` : `Mensagem para ${agent.name}... (Enter envia)`}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          aria-label={`Mensagem para ${agent.name}`}
        />
        <button className="btn btn-primary" disabled={sending || !text.trim() || paused} aria-label="Enviar">
          {sending ? <Spinner size={14} /> : "➤"}
        </button>
      </form>
      {messages.length > 0 && (
        <button className="mt-2 self-start text-xs text-blue-300/60 underline hover:text-blue-200" onClick={clear}>
          Apagar conversa
        </button>
      )}
    </div>
  );
}
