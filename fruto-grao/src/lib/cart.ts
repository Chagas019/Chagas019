"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getProduct, grindLabel, type GrindId } from "@/data/products";
import { money } from "./format";

export type CartLine = { key: string; slug: string; grind?: GrindId; qty: number };

type CartState = {
  lines: CartLine[];
  open: boolean;
  /** Incrementa a cada adição, usado para a microinteração do ícone. */
  pulse: number;
  cep: string;
  coupon: string;
  add: (slug: string, qty: number, grind?: GrindId) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  setOpen: (open: boolean) => void;
  setCep: (cep: string) => void;
  setCoupon: (coupon: string) => void;
};

const keyOf = (slug: string, grind?: GrindId) => (grind ? `${slug}:${grind}` : slug);

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      open: false,
      pulse: 0,
      cep: "",
      coupon: "",
      add: (slug, qty, grind) =>
        set((s) => {
          const key = keyOf(slug, grind);
          const found = s.lines.find((l) => l.key === key);
          const lines = found
            ? s.lines.map((l) => (l.key === key ? { ...l, qty: Math.min(99, l.qty + qty) } : l))
            : [...s.lines, { key, slug, grind, qty }];
          return { lines, open: true, pulse: s.pulse + 1 };
        }),
      setQty: (key, qty) =>
        set((s) => ({ lines: s.lines.map((l) => (l.key === key ? { ...l, qty: Math.max(1, Math.min(99, qty)) } : l)) })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => l.key !== key) })),
      clear: () => set({ lines: [], coupon: "" }),
      setOpen: (open) => set({ open }),
      setCep: (cep) => set({ cep }),
      setCoupon: (coupon) => set({ coupon }),
    }),
    { name: "fruto-grao-carrinho", partialize: (s) => ({ lines: s.lines, cep: s.cep, coupon: s.coupon }) },
  ),
);

export function summarize(lines: CartLine[]) {
  let subtotal = 0;
  let pending = 0;
  let count = 0;
  const items = lines.flatMap((l) => {
    const p = getProduct(l.slug);
    if (!p) return [];
    count += l.qty;
    if (p.price == null) pending += 1;
    else subtotal += p.price * l.qty;
    return [{ line: l, product: p, total: p.price == null ? null : p.price * l.qty }];
  });
  return { items, subtotal, pending, count };
}

export type CustomerInfo = {
  name: string;
  phone: string;
  cep: string;
  street: string;
  number: string;
  complement: string;
  district: string;
  city: string;
  state: string;
  notes: string;
  coupon: string;
};

/** Monta a mensagem do pedido enviada pelo WhatsApp. */
export function orderMessage(lines: CartLine[], c: CustomerInfo) {
  const { items, subtotal, pending } = summarize(lines);
  const rows = items.map(({ line, product, total }) => {
    const grind = line.grind ? ` · ${grindLabel(line.grind)}` : "";
    return `• ${line.qty}× ${product.name} (${product.size}${grind}) — ${total == null ? "preço a confirmar" : money(total)}`;
  });
  return [
    "Olá, Fruto Grão! Quero fazer um pedido pelo site:",
    "",
    ...rows,
    "",
    `Subtotal dos itens com preço: ${money(subtotal)}`,
    pending ? `Itens com preço a confirmar: ${pending}` : "",
    c.coupon ? `Cupom informado: ${c.coupon}` : "",
    "Frete: a calcular para o CEP abaixo.",
    "",
    `Nome: ${c.name}`,
    `Telefone: ${c.phone}`,
    `Endereço: ${c.street}, ${c.number}${c.complement ? ` — ${c.complement}` : ""}`,
    `${c.district} · ${c.city}/${c.state} · CEP ${c.cep}`,
    c.notes ? `Observações: ${c.notes}` : "",
  ]
    .filter((r, i, a) => !(r === "" && a[i - 1] === ""))
    .join("\n");
}
