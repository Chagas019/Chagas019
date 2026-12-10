import type { GrindId } from "./products";

export type QuizOption = { label: string; detail?: string; scores: Record<string, number>; grind?: GrindId };
export type QuizQuestion = { id: string; title: string; options: QuizOption[] };

/** Cada opção soma pontos para os perfis (slugs de produto). */
export const quiz: QuizQuestion[] = [
  {
    id: "preparo",
    title: "Como você prepara seu café?",
    options: [
      { label: "Coado ou cafeteira elétrica", detail: "Coador de papel, de pano, V60", grind: "coado", scores: { "torra-media-500g": 1 } },
      { label: "Prensa francesa", detail: "ou cold brew", grind: "grao", scores: { "especial-chocolate-amargo": 1 } },
      { label: "Italiana (moka)", detail: "No fogão", grind: "moka", scores: { "torra-escura-500g": 1 } },
      { label: "Espresso", grind: "espresso", scores: { "especial-intenso-medio": 1 } },
      { label: "Tenho moedor", detail: "Mói na hora, em casa", grind: "grao", scores: { "especial-frutado-intenso": 1 } },
    ],
  },
  {
    id: "forca",
    title: "Qual a força do seu café?",
    options: [
      { label: "Leve", detail: "Gosto de tomar vários", scores: { "especial-frutado-suave": 3, "especial-chocolate-caramelo": 1 } },
      { label: "No meio", detail: "Equilibrado", scores: { "torra-media-500g": 3, "especial-chocolate-caramelo": 2 } },
      { label: "Forte", detail: "Acordar de vez", scores: { "torra-escura-500g": 3, "especial-chocolate-amargo": 2, "especial-intenso-medio": 2 } },
    ],
  },
  {
    id: "sabor",
    title: "Que sabor te ganha?",
    options: [
      { label: "Chocolate", detail: "Amargo, tostado", scores: { "especial-chocolate-amargo": 3, "torra-escura-500g": 1 } },
      { label: "Fruta", detail: "Vivo, vibrante", scores: { "especial-frutado-intenso": 3, "especial-frutado-suave": 2 } },
      { label: "Doce", detail: "Redondo, caramelo", scores: { "especial-chocolate-caramelo": 3, "torra-media-500g": 1 } },
      { label: "Clássico", detail: "Café de casa", scores: { "torra-media-500g": 3, "especial-intenso-medio": 1 } },
    ],
  },
  {
    id: "momento",
    title: "Quando o café é sagrado?",
    options: [
      { label: "Antes de pegar a estrada", scores: { "torra-escura-500g": 2, "especial-intenso-medio": 1 } },
      { label: "No trabalho ou no treino", scores: { "especial-intenso-medio": 2, "torra-media-500g": 1 } },
      { label: "Com calma, no fim de semana", scores: { "especial-frutado-intenso": 2, "especial-chocolate-caramelo": 2 } },
      { label: "O dia inteiro", scores: { "torra-media-500g": 2, "especial-frutado-suave": 1 } },
    ],
  },
];
