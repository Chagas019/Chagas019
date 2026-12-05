"use client";
import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

export function Compartilhar({ titulo, url }: { titulo: string; url: string }) {
  const [copiado, setCopiado] = useState(false);
  const [erro, setErro] = useState(false);
  const link = typeof window !== "undefined" ? window.location.href : url;

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopiado(true);
      setErro(false);
      setTimeout(() => setCopiado(false), 2200);
    } catch {
      setErro(true);
    }
  };
  const compartilhar = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: titulo, url: link });
      } catch {
        /* usuário cancelou */
      }
    } else copiar();
  };

  return (
    <div>
      <p className="eyebrow mb-3 text-muted">Compartilhar</p>
      <div className="flex flex-wrap gap-2">
        <button onClick={compartilhar} className="tag border-cream/30 hover:bg-cream hover:text-ink">
          <Share2 className="size-3.5" aria-hidden /> Enviar
        </button>
        <a href={`https://wa.me/?text=${encodeURIComponent(`${titulo} — ${url}`)}`} target="_blank" rel="noopener noreferrer" className="tag border-cream/30 hover:bg-cream hover:text-ink">
          WhatsApp
        </a>
        <button onClick={copiar} className="tag border-cream/30 hover:bg-cream hover:text-ink">
          {copiado ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
          {copiado ? "Copiado" : "Copiar link"}
        </button>
      </div>
      <p role="status" className="mt-2 text-xs text-ember">
        {erro ? "Não foi possível copiar. Selecione o endereço na barra do navegador." : ""}
      </p>
    </div>
  );
}
