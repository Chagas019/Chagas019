"use client";
import Image from "next/image";
import { useState } from "react";
import { formatPhone } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";

/**
 * Lista VIP. Sem ferramenta de e-mail conectada, o pedido segue pelo WhatsApp da loja,
 * que é onde a Fruto Grão envia o cupom de 10% da primeira compra.
 */
export function Newsletter() {
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <section className="relative overflow-hidden bg-kraft py-20 md:py-24" aria-labelledby="vip">
      <div className="mx-auto grid max-w-[1240px] items-center gap-12 px-5 md:px-8 lg:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brasa-escuro">Primeira compra · 10% OFF</p>
          <h2 id="vip" className="mt-3 text-[clamp(2.2rem,4.6vw,3.6rem)] font-extrabold uppercase leading-[0.95] tracking-tight text-torra">
            Entre na lista VIP
          </h2>
          <p className="mt-4 max-w-md leading-relaxed text-torra/70">
            Lotes novos, método do mês e receita pós-treino, só quando tem novidade, no máximo 2 vezes por mês. Peça seu cupom de 10% OFF no WhatsApp.
          </p>
          <form
            className="mt-8 flex max-w-lg items-center rounded-full bg-torra p-1.5 pl-6"
            onSubmit={(e) => {
              e.preventDefault();
              window.open(whatsappLink(`Olá, Fruto Grão! Quero entrar na lista VIP e receber o cupom de 10% OFF da primeira compra.\nMeu WhatsApp: ${phone}`), "_blank", "noopener");
              setSent(true);
            }}
          >
            <label htmlFor="vip-tel" className="sr-only">Seu WhatsApp</label>
            <input
              id="vip-tel"
              required
              inputMode="tel"
              autoComplete="tel"
              pattern=".{14,}"
              value={phone}
              onChange={(e) => setPhone(formatPhone(e.target.value))}
              placeholder="Seu WhatsApp com DDD"
              className="min-w-0 flex-1 bg-transparent py-3 text-creme placeholder:text-creme/45 focus:outline-none"
            />
            <button className="shrink-0 rounded-full bg-brasa px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-torra transition-colors hover:bg-faixa sm:px-8">
              Quero o cupom
            </button>
          </form>
          <p className="mt-3 text-xs text-torra/55" role="status">
            {sent ? "Pronto! Confirme o envio da mensagem no WhatsApp." : "A mensagem abre no WhatsApp da loja, já pronta. Nada fica salvo neste site."}
          </p>
        </div>
        <div className="relative mx-auto h-[380px] w-full max-w-[520px] sm:h-[440px]" aria-hidden="true">
          <Image src="/img/cutout-saco-dourado.webp" alt="" width={540} height={1100} className="absolute bottom-0 left-[8%] h-[88%] w-auto -rotate-[8deg] drop-shadow-[0_30px_30px_rgba(36,19,13,.35)]" />
          <Image src="/img/cutout-saco-preto.webp" alt="" width={541} height={1100} className="absolute bottom-0 right-[10%] h-[96%] w-auto rotate-[6deg] drop-shadow-[0_30px_30px_rgba(36,19,13,.45)]" />
          <Image src="/img/graos.webp" alt="" width={600} height={485} className="absolute -bottom-4 left-[30%] w-48 rotate-6" />
          <Image src="/img/graos.webp" alt="" width={600} height={485} className="absolute left-0 top-6 w-24 -rotate-45" />
          <Image src="/img/graos-desfocados.webp" alt="" width={310} height={300} className="absolute right-0 top-0 w-28 rotate-12" />
        </div>
      </div>
    </section>
  );
}
