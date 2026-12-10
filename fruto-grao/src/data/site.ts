/**
 * Dados institucionais da Fruto Grão Coffee.
 * Tudo aqui foi conferido em fontes públicas do próprio site (via busca) ou
 * informado no briefing. Campos marcados com `pendente` aguardam confirmação
 * da empresa antes de irem para produção.
 */
export const site = {
  name: "Fruto Grão Coffee",
  shortName: "Fruto Grão",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.frutograocoffee.com.br",
  description:
    "Café mineiro 100% arábica, torrado por nós em Orizânia-MG e moído depois do seu pedido. Em grão ou moído, com envio para todo o Brasil.",
  slogan: "Combustível mineiro.",
  promise: "Torra própria. Moído na hora. 100% arábica.",
  owner: "Abraão",
  origin: { city: "Orizânia", state: "MG", region: "Matas de Minas" },
  address: {
    street: "Rodovia BR-116, km 622, nº 622, Loja",
    city: "Orizânia",
    state: "MG",
    zip: "36828-000",
    road: "BR-116",
    km: "622",
  },
  hours: { open: "07:00", close: "18:00", label: "Segunda a sexta, das 7h às 18h; sábado, das 7h ao meio-dia; domingo, fechado" },
  yearsLabel: "Mais de 7 anos de torra",
  whatsapp: (process.env.NEXT_PUBLIC_WHATSAPP ?? "5533991923418").replace(/\D/g, ""),
  phoneLabel: "(33) 99192-3418",
  email: "frutograo.01@gmail.com",
  instagram: (process.env.NEXT_PUBLIC_INSTAGRAM ?? "fruto.grao.coffee").replace(/^@/, ""),
  cnpj: "17.230.804/0001-80",
  /** Loja oficial, onde o pagamento (Pix, cartão ou boleto) é processado. */
  officialStore: "https://www.frutograocoffee.com.br",
  shipping: "Envio para todo o Brasil",
  rules: {
    freeShipping:
      "Frete grátis no envio econômico a partir de R$ 200 em MG, SP, RJ, ES, DF, GO, MS, PR, SC e BA, e de R$ 500 nos demais",
    freeShippingShort: "Frete grátis a partir de R$ 200 ou R$ 500, conforme o estado",
    freeShippingNote: "O valor conta depois do cupom; o SEDEX é sempre cobrado. Em Orizânia e região, retire grátis na loja.",
    firstOrder: "Primeira compra? Ganhe 10% OFF",
    payment: "Pix, cartão ou boleto",
    kitsNote: "Kits têm preço fechado: não somam com cupom, e o valor é o mesmo no Pix e no cartão.",
    support: "Chegou avariado ou diferente do pedido? Foto no WhatsApp em até 48 h e a gente resolve.",
  },
} as const;

export const mapsUrl =
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent("Fruto Grão Coffee, BR-116 km 622, Orizânia - MG");
export const wazeUrl = "https://waze.com/ul?q=" + encodeURIComponent("Fruto Grão Coffee Orizânia MG");

export const nav = [
  { href: "/", label: "Início" },
  { href: "/loja?categoria=cafes", label: "Cafés" },
  { href: "/loja?categoria=especiais", label: "Especiais" },
  { href: "/loja?categoria=kits", label: "Kits" },
  { href: "/loja?categoria=itens", label: "Itens" },
  { href: "/loja-fisica", label: "Loja física" },
  { href: "/historia", label: "Sobre" },
] as const;

/** Estados com frete grátis (envio econômico) a partir de R$ 200; demais, a partir de R$ 500. */
export const freeShipping200 = ["MG", "SP", "RJ", "ES", "DF", "GO", "MS", "PR", "SC", "BA"];
export const freeShippingMin = (uf: string) => (freeShipping200.includes(uf.toUpperCase()) ? 200 : 500);
