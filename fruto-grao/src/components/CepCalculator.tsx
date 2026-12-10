"use client";
import { useState } from "react";
import { lookupCep, type Address } from "@/lib/cep";
import { formatCep } from "@/lib/format";
import { useCart } from "@/lib/cart";
import { freeShippingMin, site } from "@/data/site";
import { money } from "@/lib/format";

/**
 * Consulta de CEP (ViaCEP). O valor do frete NÃO é inventado: enquanto não há
 * integração com transportadora, mostramos o destino e informamos que o frete
 * é confirmado no fechamento.
 */
export function CepCalculator({ compact = false }: { compact?: boolean }) {
  const saved = useCart((s) => s.cep);
  const setCep = useCart((s) => s.setCep);
  const [cep, setLocal] = useState(saved);
  const [state, setState] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [addr, setAddr] = useState<Address | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("loading");
    const a = await lookupCep(cep);
    if (!a) return setState("error");
    setCep(formatCep(cep));
    setAddr(a);
    setState("ok");
  }

  const local = addr && addr.city.toLowerCase() === site.address.city.toLowerCase() && addr.state === site.address.state;

  return (
    <div className={compact ? "" : "rounded-2xl border-2 border-torra/10 p-5"}>
      <form onSubmit={submit} className="flex gap-2">
        <label htmlFor={`cep-${compact ? "c" : "f"}`} className="sr-only">CEP</label>
        <input
          id={`cep-${compact ? "c" : "f"}`}
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder="Seu CEP"
          value={cep}
          onChange={(e) => setLocal(formatCep(e.target.value))}
          className="field !py-2.5"
          aria-describedby="cep-resultado"
        />
        <button className="btn btn-dark shrink-0 !px-5 !py-2.5" disabled={cep.replace(/\D/g, "").length !== 8 || state === "loading"}>
          {state === "loading" ? "…" : "Calcular"}
        </button>
      </form>
      <div id="cep-resultado" aria-live="polite" className="mt-3 text-sm">
        {state === "error" && <p className="text-brasa-escuro">Não encontramos esse CEP. Confira os números.</p>}
        {state === "ok" && addr && (
          <p className="leading-relaxed text-torra/80">
            <span className="font-semibold text-torra">
              Entrega para {addr.city}/{addr.state}.
            </span>{" "}
            {local
              ? "Você está em Orizânia: dá pra retirar na loja da BR-116."
              : `Frete grátis no envio econômico a partir de ${money(freeShippingMin(addr.state))} para ${addr.state} (o valor conta depois do cupom; SEDEX sempre cobrado). Abaixo disso, valor e prazo dos Correios são confirmados no fechamento.`}
          </p>
        )}
        {state === "idle" && !compact && <p className="text-torra/60">{site.shipping}. Informe o CEP para conferir o destino.</p>}
      </div>
    </div>
  );
}
