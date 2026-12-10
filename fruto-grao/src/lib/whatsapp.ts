import { site } from "@/data/site";

/** Link do WhatsApp com mensagem pronta. Sem número configurado, abre o seletor de contato. */
export function whatsappLink(text: string) {
  const t = encodeURIComponent(text);
  return site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${t}` : `https://api.whatsapp.com/send?text=${t}`;
}
