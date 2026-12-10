/**
 * Catálogo oficial da Fruto Grão Coffee, conferido em frutograocoffee.com.br (dez/2026).
 * REGRA: nunca inventar preço. Preços "no Pix ou no cartão", como no site da loja.
 * Cada tamanho/opção é um item próprio, para o carrinho guardar o preço certo.
 */
export type Category = "cafes" | "especiais" | "kits" | "itens" | "maquinas";
export type GrindId = "grao" | "coado" | "espresso" | "moka";
export type Roast = "media" | "escura";

export type Product = {
  slug: string;
  /** Agrupa tamanhos/opções do mesmo produto na página. */
  family: string;
  name: string;
  /** Nome curto para cards. */
  short: string;
  /** Rótulo da opção dentro da família (ex.: "500 g", "Torra média"). */
  option: string;
  category: Category;
  price: number;
  /** Preço "de" quando a loja mostra desconto. */
  compareAt?: number;
  size: string;
  roast?: Roast;
  /** Notas sensoriais, como estão no site. */
  notes?: string;
  /** Intensidade de 1 a 5, usada no filtro e no quiz. */
  intensity?: number;
  description: string;
  /** Moagens disponíveis na loja para este item. Vazio = não se aplica. */
  grinds: GrindId[];
  image: string;
  /** Recorte sem fundo (embalagem) para composições. */
  cutout?: string;
  gallery?: string[];
  tags: string[];
  featured?: boolean;
  /** Para compatibilidade com componentes antigos. */
  grindable: boolean;
  profile?: string;
};

export const categories: { id: Category; label: string; blurb: string }[] = [
  { id: "cafes", label: "Cafés", blurb: "Torra escura e torra média, do dia a dia, torrados por nós." },
  { id: "especiais", label: "Especiais", blurb: "Os cinco cafés especiais, microlotes da casa." },
  { id: "kits", label: "Kits", blurb: "Café com boné, canivete e degustação." },
  { id: "itens", label: "Itens", blurb: "Garrafa, boné, canivetes, prensa, moedor e cafeteira." },
  { id: "maquinas", label: "Máquinas", blurb: "Espresso superautomática, com frete grátis e seguro." },
];

export const grinds: { id: GrindId; label: string; hint: string }[] = [
  { id: "grao", label: "Grão inteiro", hint: "Para moer em casa" },
  { id: "coado", label: "Coado / cafeteira elétrica", hint: "Moagem média" },
  { id: "espresso", label: "Espresso / italiana", hint: "Moagem fina" },
  { id: "moka", label: "Italiana (moka)", hint: "Moagem fina" },
];

const I = (f: string) => `/img/${f}`;
const ALL: GrindId[] = ["grao", "coado", "espresso"];

type Seed = Omit<Product, "grindable">;

const seeds: Seed[] = [
  // ——— Cafés tradicionais ———
  {
    slug: "torra-escura-500g", family: "torra-escura", name: "Café Torra Escura", short: "Torra Escura", option: "500 g",
    category: "cafes", price: 55, size: "500 g", roast: "escura", intensity: 5,
    notes: "cacau · caramelo queimado · corpo denso",
    description: "Café 100% arábica de torra escura, encorpado, ideal para italiana (moka), café com leite e coado forte. Grão ou moído na hora.",
    grinds: ["grao", "coado", "moka"], image: I("pack-torra-escura.webp"), cutout: I("cutout-saco-preto.webp"),
    gallery: [I("pack-torra-escura.webp"), I("pack-kraft-500-escura.webp")], tags: ["Intenso, direto ao ponto"], featured: true,
  },
  {
    slug: "torra-escura-250g", family: "torra-escura", name: "Café Torra Escura", short: "Torra Escura", option: "250 g",
    category: "cafes", price: 27.5, size: "250 g", roast: "escura", intensity: 5,
    notes: "cacau · caramelo queimado · corpo denso",
    description: "Café 100% arábica de torra escura, encorpado, ideal para italiana (moka), café com leite e coado forte. Moído na hora.",
    grinds: ["coado", "moka"], image: I("pack-kraft-250-escura.webp"), cutout: I("cutout-saco-kraft-250.webp"),
    gallery: [I("pack-kraft-250-escura.webp")], tags: ["Intenso, direto ao ponto"],
  },
  {
    slug: "torra-media-500g", family: "torra-media", name: "Café Torra Média", short: "Torra Média", option: "500 g",
    category: "cafes", price: 60, compareAt: 65, size: "500 g", roast: "media", intensity: 3,
    notes: "chocolate amargo · açúcar mascavo · nozes",
    description: "Torra média equilibrada, caramelo e chocolate, para coado, prensa e moka. 100% arábica.",
    grinds: ALL, image: I("pack-torra-media-b.webp"), cutout: I("cutout-saco-marrom.webp"),
    gallery: [I("pack-torra-media-b.webp"), I("pack-torra-media.webp"), I("pack-kraft-500-media.webp")], tags: ["O equilíbrio da serra"], featured: true,
  },
  {
    slug: "torra-media-250g", family: "torra-media", name: "Café Torra Média", short: "Torra Média", option: "250 g",
    category: "cafes", price: 30, size: "250 g", roast: "media", intensity: 3,
    notes: "chocolate amargo · açúcar mascavo · nozes",
    description: "Torra média equilibrada, caramelo e chocolate, para coado, prensa e moka. 100% arábica. Moído na hora.",
    grinds: ["coado", "espresso"], image: I("pack-kraft-250-media.webp"), cutout: I("cutout-saco-kraft-250.webp"),
    gallery: [I("pack-kraft-250-media.webp")], tags: ["O equilíbrio da serra"],
  },
  // ——— Especiais ———
  {
    slug: "especial-chocolate-caramelo", family: "especial-chocolate-caramelo", name: "Café Especial Chocolate e Caramelo (Despolpado)", short: "Chocolate e Caramelo", option: "500 g",
    category: "especiais", price: 95, size: "500 g", intensity: 3, notes: "chocolate · caramelo · corpo alto",
    description: "Despolpado, peneira 17/18: caramelo, chocolate, doce e encorpado. 100% arábica, 500 g, grão ou moído.",
    grinds: ALL, image: I("pack-chocolate-caramelo-b.webp"), cutout: I("cutout-saco-prata.webp"), gallery: [I("pack-chocolate-caramelo-b.webp"), I("pack-chocolate-caramelo.webp")], tags: ["Despolpado"], featured: true,
  },
  {
    slug: "especial-chocolate-amargo", family: "especial-chocolate-amargo", name: "Café Especial Chocolate Amargo", short: "Chocolate Amargo", option: "500 g",
    category: "especiais", price: 95, size: "500 g", intensity: 4, notes: "chocolate amargo · açúcar mascavo · cacau",
    description: "Chocolate amargo, açúcar mascavo e cacau, corpo aveludado e acidez baixa. 100% arábica, cereja natural. 500 g, grão ou moído.",
    grinds: ALL, image: I("pack-chocolate-amargo.webp"), cutout: I("cutout-saco-branco.webp"), gallery: [I("pack-chocolate-amargo.webp"), I("pack-chocolate-amargo-b.webp")], tags: ["Cereja natural"], featured: true,
  },
  {
    slug: "especial-intenso-medio", family: "especial-intenso-medio", name: "Café Especial Intenso Médio", short: "Intenso Médio", option: "500 g",
    category: "especiais", price: 80, size: "500 g", intensity: 4, notes: "chocolate amargo · açúcar mascavo · nozes",
    description: "Chocolate amargo, açúcar mascavo e nozes, corpo intenso. 100% arábica, processo natural. 500 g, grão ou moído.",
    grinds: ALL, image: I("pack-frutas-vermelhas.webp"), cutout: I("cutout-saco-vermelho.webp"), gallery: [I("pack-frutas-vermelhas.webp")], tags: ["Processo natural"],
  },
  {
    slug: "especial-frutado-intenso", family: "especial-frutado-intenso", name: "Café Especial Frutado Intenso", short: "Frutado Intenso", option: "500 g",
    category: "especiais", price: 80, size: "500 g", intensity: 2, notes: "frutas maduras · doce intenso · final longo",
    description: "Processo natural, frutas maduras, doce e de finalização longa. 100% arábica, 500 g, grão ou moído.",
    grinds: ALL, image: I("pack-frutado-intenso-b.webp"), cutout: I("cutout-saco-dourado.webp"), gallery: [I("pack-frutado-intenso-b.webp"), I("pack-frutado-intenso.webp")], tags: ["Processo natural"], featured: true,
  },
  {
    slug: "especial-frutado-suave", family: "especial-frutado-suave", name: "Café Especial Frutado Suave", short: "Frutado Suave", option: "500 g",
    category: "especiais", price: 80, size: "500 g", intensity: 1, notes: "frutado · suave · doce",
    description: "Perfil frutado delicado, pra tomar puro todo dia. 100% arábica, 500 g, grão ou moído.",
    grinds: ALL, image: I("pack-frutado-suave-b.webp"), cutout: I("cutout-saco-branco.webp"), gallery: [I("pack-frutado-suave-b.webp"), I("pack-frutado-suave.webp")], tags: ["Pra tomar puro"],
  },
  // ——— Caixas 5 kg ———
  {
    slug: "caixa-5kg-escura", family: "caixa-5kg", name: "Caixa de Café 5 kg (10 × 500 g)", short: "Caixa 5 kg", option: "Torra escura",
    category: "cafes", price: 528, size: "10 × 500 g", roast: "escura",
    description: "Caixa com 10 pacotes de 500 g de torra escura, da mesma torra. 100% arábica direto da torrefação em Orizânia-MG.",
    grinds: ["grao", "coado"], image: I("caixa5-escura.webp"), tags: ["Dez pacotes, uma torra"],
  },
  {
    slug: "caixa-5kg-media", family: "caixa-5kg", name: "Caixa de Café 5 kg (10 × 500 g)", short: "Caixa 5 kg", option: "Torra média",
    category: "cafes", price: 578, size: "10 × 500 g", roast: "media",
    description: "Caixa com 10 pacotes de 500 g de torra média, da mesma torra. 100% arábica direto da torrefação em Orizânia-MG.",
    grinds: ["grao", "coado"], image: I("caixa5-media.webp"), tags: ["Dez pacotes, uma torra"],
  },
  {
    slug: "caixa-5kg-mista", family: "caixa-5kg", name: "Caixa de Café 5 kg (10 × 500 g)", short: "Caixa 5 kg", option: "Mista",
    category: "cafes", price: 553, size: "10 × 500 g",
    description: "Caixa com 10 pacotes de 500 g, metade torra escura e metade torra média. 100% arábica direto da torrefação em Orizânia-MG.",
    grinds: ["grao", "coado"], image: I("caixa5-mista.webp"), tags: ["Dez pacotes"],
  },
  // ——— Kits ———
  ...([
    ["kit-todos-especiais-5kg", "Kit Todos os Especiais 5 kg + Boné e Canivete", "Todos os Especiais 5 kg", 950, "Chocolate e Caramelo, Chocolate Amargo, Frutado Intenso, Frutado Suave e Intenso Médio: 1 kg de cada (2 pacotes de 500 g) + 1 boné + 1 canivete inox.", "kit-foto-todos-especiais-5kg-v2.webp"],
    ["kit-caixa-escura-bone-canivete", "Kit Caixa 5 kg Torra Escura + Boné e Canivete", "Caixa Escura + Boné e Canivete", 650, "Caixa de 5 kg de torra escura + 1 boné + 1 canivete inox.", "kit-foto-caixa-escura-bone-canivete-v2.webp"],
    ["kit-degustacao-premium", "Kit Degustação Premium 7x 250g + Brinde (Boné)", "Degustação Premium", 342.5, "Frutado Intenso, Chocolate e Caramelo, Torra Média, Frutado Suave, Torra Escura, Chocolate Amargo e Intenso Médio, 250 g cada, + algum brinde da sua escolha.", "kit-foto-degustacao-premium-bone.webp"],
    ["kit-degustacao", "Kit Degustação todos torra média 6x 250g + Brinde (Boné)", "Degustação 6 × 250 g", 335, "Intenso Médio, Chocolate Amargo, Torra Média, Frutado Intenso, Frutado Suave e Chocolate e Caramelo, 250 g cada, + algum brinde da sua escolha.", "kit-foto-degustacao-bone.webp"],
    ["kit-media-clara-canivete", "Kit Média Clara + Canivete", "Média Clara + Canivete", 315, "Frutado Intenso + Frutado Suave + Chocolate e Caramelo, 500 g cada, + um canivete inox.", "kit-foto-media-clara-canivete-v2.webp"],
    ["kit-torra-media-bone", "Kit Torra Média + Boné", "Torra Média + Boné", 290, "4 × torra média 500 g + 1 boné.", "kit-foto-torra-media-bone.webp"],
    ["kit-adrenalina-canivete", "Kit Adrenalina + Canivete", "Adrenalina + Canivete", 290, "2 × torra escura + 2 × torra média, 500 g cada, + 1 canivete com porta-canivete.", "kit-foto-adrenalina-canivete.webp"],
    ["kit-tanque-cheio-bone", "Kit Tanque Cheio + Boné", "Tanque Cheio + Boné", 270, "4 × torra escura 500 g + 1 boné.", "kit-foto-tanque-cheio-bone.webp"],
  ] as const).map(([slug, name, short, price, description, img], i): Seed => ({
    slug, family: slug, name, short, option: "Kit", category: "kits", price, size: "Kit", description,
    grinds: ["grao", "coado"], image: I(img), tags: ["Kit"], featured: i < 2,
  })),
  // ——— Itens ———
  ...([
    ["garrafa-termica", "Garrafa térmica Fruto Grão", "Garrafa térmica", 100, "Garrafa térmica preta com o selo da Fruto Grão e três canequinhas: uma vai na tampa.", "item-foto-garrafa.webp"],
    ["bone", "Boné Fruto Grão", "Boné", 70, "Boné preto com o selo da Fruto Grão na frente e tela atrás.", "item-foto-bone.webp"],
    ["canivete", "Canivete com porta-canivete", "Canivete", 80, "Canivete com cabo de madeira e porta-canivete de couro com o selo da Fruto Grão.", "item-foto-canivete.webp"],
    ["canivete-inox", "Canivete inox Ta bão tamem", "Canivete inox", 80, "Canivete de inox com o selo da Fruto Grão e o \"Ta bão tamem!!!\" gravados na lâmina.", "item-foto-canivete-inox.webp"],
    ["prensa-francesa", "Prensa francesa", "Prensa francesa", 100, "Prensa francesa de vidro e inox para passar café em casa.", "item-foto-prensa.webp"],
    ["moedor-manual", "Moedor de café manual", "Moedor manual", 70, "Moedor manual para moer o café na hora, na espessura que você quiser.", "item-foto-moedor.webp"],
    ["cafeteira-italiana", "Cafeteira italiana 9 xícaras", "Cafeteira italiana", 180, "Cafeteira italiana (moka) para 9 xícaras: vai direto no fogão e o café sobe pronto, encorpado.", "item-foto-cafeteira.webp"],
  ] as const).map(([slug, name, short, price, description, img]): Seed => ({
    slug, family: slug, name, short, option: "Unidade", category: "itens", price, size: "Unidade", description,
    grinds: [], image: I(img), tags: ["Item"],
  })),
  {
    slug: "spidem-trevi-127v", family: "spidem-trevi-127v", name: "Máquina de Café Espresso Superautomática Spidem Trevi 127 V", short: "Spidem Trevi 127 V", option: "127 V",
    category: "maquinas", price: 4000, size: "127 V",
    description: "Máquina de café espresso superautomática Spidem Trevi 127 V: moinho de aço, 19 bar de pressão, bico vaporizador de leite e reservatório de 250 g. Frete grátis com seguro.",
    grinds: [], image: I("maquina-spidem-destaque.webp"),
    gallery: ["destaque", "frente", "lateral", "painel", "estudio"].map((v) => I(`maquina-spidem-${v}.webp`)), tags: ["Frete grátis com seguro"],
  },
];

export const products: Product[] = seeds.map((s) => ({ ...s, grindable: s.grinds.length > 0, profile: s.short }));

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const familyOf = (p: Product) => products.filter((x) => x.family === p.family);
export const categoryLabel = (id: Category) => categories.find((c) => c.id === id)?.label ?? id;
export const grindLabel = (id: GrindId) => grinds.find((g) => g.id === id)?.label ?? id;
/** Um item por família, para listagens. */
export const listing = (list: Product[] = products) => list.filter((p, i, a) => a.findIndex((x) => x.family === p.family) === i);
export const fromPrice = (p: Product) => Math.min(...familyOf(p).map((x) => x.price));
