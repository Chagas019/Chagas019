"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart, summarize, orderMessage, type CustomerInfo } from "@/lib/cart";
import { grindLabel } from "@/data/products";
import { lookupCep } from "@/lib/cep";
import { formatCep, formatPhone, money, priceLabel } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";

const empty: CustomerInfo = { name: "", phone: "", cep: "", street: "", number: "", complement: "", district: "", city: "", state: "", notes: "", coupon: "" };

/**
 * Checkout. Enquanto a loja não tiver gateway de pagamento integrado, o pedido
 * é enviado para o WhatsApp da loja, que confirma frete, pagamento e prazo.
 * Nenhum pagamento é simulado.
 */
export function Checkout() {
  const { lines, cep, coupon, clear } = useCart();
  const [mounted, setMounted] = useState(false);
  const [c, setC] = useState<CustomerInfo>(empty);
  const [cepState, setCepState] = useState<"idle" | "loading" | "error">("idle");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    setMounted(true);
    setC((v) => ({ ...v, cep, coupon }));
  }, [cep, coupon]);

  const set = (k: keyof CustomerInfo, v: string) => setC((x) => ({ ...x, [k]: v }));

  async function fillCep(value: string) {
    const f = formatCep(value);
    set("cep", f);
    if (f.replace(/\D/g, "").length !== 8) return;
    setCepState("loading");
    const a = await lookupCep(f);
    if (!a) return setCepState("error");
    setCepState("idle");
    setC((x) => ({ ...x, street: a.street || x.street, district: a.district || x.district, city: a.city, state: a.state }));
  }

  if (!mounted) return <div className="min-h-[40vh]" />;
  const { items, subtotal, pending } = summarize(lines);

  if (sent)
    return (
      <div className="mx-auto max-w-xl py-16 text-center">
        <p className="display text-7xl text-brasa">Pedido enviado!</p>
        <p className="mt-4 text-lg text-torra/75">Confirme o envio da mensagem no WhatsApp. A Fruto Grão vai responder com o frete, as formas de pagamento e o prazo.</p>
        <Link href="/" className="btn btn-dark mt-8">Voltar ao início</Link>
      </div>
    );

  if (!items.length)
    return (
      <div className="py-16 text-center">
        <p className="text-torra/70">Seu carrinho está vazio.</p>
        <Link href="/loja" className="btn btn-primary mt-6">Comprar meu café</Link>
      </div>
    );

  const field = (k: keyof CustomerInfo, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, span = "") => (
    <div className={span}>
      <label htmlFor={`co-${k}`} className="label">{label}{props.required && " *"}</label>
      <input id={`co-${k}`} className="field" value={c[k]} onChange={(e) => set(k, e.target.value)} {...props} />
    </div>
  );

  return (
    <form
      className="grid gap-10 lg:grid-cols-[1.5fr_1fr]"
      onSubmit={(e) => {
        e.preventDefault();
        window.open(whatsappLink(orderMessage(lines, c)), "_blank", "noopener");
        setSent(true);
        clear();
      }}
    >
      <div className="space-y-10">
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="display mb-4 text-4xl">1. Seus dados</legend>
          {field("name", "Nome completo", { required: true, autoComplete: "name" }, "sm:col-span-2")}
          <div className="sm:col-span-2">
            <label htmlFor="co-phone" className="label">WhatsApp *</label>
            <input id="co-phone" className="field" required inputMode="tel" autoComplete="tel" pattern=".{14,}" value={c.phone} onChange={(e) => set("phone", formatPhone(e.target.value))} placeholder="(00) 00000-0000" />
          </div>
        </fieldset>
        <fieldset className="grid gap-4 sm:grid-cols-6">
          <legend className="display mb-4 text-4xl">2. Entrega</legend>
          <div className="sm:col-span-2">
            <label htmlFor="co-cep" className="label">CEP *</label>
            <input id="co-cep" className="field" required inputMode="numeric" autoComplete="postal-code" value={c.cep} onChange={(e) => fillCep(e.target.value)} aria-describedby="co-cep-msg" />
            <p id="co-cep-msg" className="mt-1 text-xs text-torra/60" aria-live="polite">{cepState === "loading" ? "Buscando endereço…" : cepState === "error" ? "CEP não encontrado. Preencha o endereço manualmente." : ""}</p>
          </div>
          {field("street", "Rua", { required: true, autoComplete: "address-line1" }, "sm:col-span-4")}
          {field("number", "Número", { required: true }, "sm:col-span-2")}
          {field("complement", "Complemento", { autoComplete: "address-line2" }, "sm:col-span-4")}
          {field("district", "Bairro", { required: true }, "sm:col-span-2")}
          {field("city", "Cidade", { required: true, autoComplete: "address-level2" }, "sm:col-span-3")}
          {field("state", "UF", { required: true, maxLength: 2, autoComplete: "address-level1" }, "sm:col-span-1")}
        </fieldset>
        <fieldset className="grid gap-4">
          <legend className="display mb-4 text-4xl">3. Detalhes</legend>
          {field("coupon", "Cupom (validado pela loja)")}
          <div>
            <label htmlFor="co-notes" className="label">Observações</label>
            <textarea id="co-notes" rows={3} className="field" value={c.notes} onChange={(e) => set("notes", e.target.value)} />
          </div>
        </fieldset>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-3xl bg-torra p-6 text-creme grain-dark md:p-8">
          <h2 className="display text-4xl">Seu pedido</h2>
          <ul className="mt-5 space-y-3 border-b border-creme/15 pb-5 text-sm">
            {items.map(({ line, product, total }) => (
              <li key={line.key} className="flex justify-between gap-3">
                <span>{line.qty}× {product.name} <span className="text-creme/60">({product.size}{line.grind ? ` · ${grindLabel(line.grind)}` : ""})</span></span>
                <span className="shrink-0">{total == null ? priceLabel(null) : money(total)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-2">
            <div className="flex justify-between text-lg font-semibold"><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
            {pending > 0 && <p className="text-xs text-creme/60">+ {pending} {pending === 1 ? "item" : "itens"} com preço confirmado no atendimento</p>}
            <p className="text-xs text-creme/60">Frete, pagamento e prazo são confirmados pela loja no WhatsApp.</p>
          </dl>
          <button className="btn btn-primary mt-6 w-full !py-4 text-base">Enviar pedido pelo WhatsApp</button>
          <p className="mt-3 text-center text-xs text-creme/50">Nenhum pagamento é feito nesta etapa.</p>
        </div>
      </aside>
    </form>
  );
}
