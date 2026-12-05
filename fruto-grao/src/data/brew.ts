import type { GrindId } from "./products";

/** Guia de preparo: proporções de referência, ajuste ao seu gosto. */
export const brewGuide: { id: string; name: string; grind: GrindId; ratio: string; time: string; steps: string[] }[] = [
  {
    id: "coado",
    name: "Coado",
    grind: "coado",
    ratio: "10 g de café para 100 ml de água",
    time: "3 a 4 min",
    steps: [
      "Aqueça a água até quase ferver (entre 90 °C e 96 °C) — não deixe borbulhar.",
      "Escalde o filtro e descarte essa água.",
      "Despeje um pouco de água para umedecer o pó e espere 30 segundos.",
      "Complete aos poucos, em círculos, sem encher demais o filtro.",
    ],
  },
  {
    id: "prensa",
    name: "Prensa francesa",
    grind: "grao",
    ratio: "7 g de café para 100 ml de água",
    time: "4 min",
    steps: [
      "Coloque o café de moagem grossa na prensa.",
      "Adicione a água quente e mexa levemente.",
      "Tampe e espere 4 minutos sem mexer.",
      "Desça o êmbolo devagar e sirva logo.",
    ],
  },
  {
    id: "moka",
    name: "Moka (italiana)",
    grind: "moka",
    ratio: "Encha o funil sem compactar",
    time: "Até começar a borbulhar",
    steps: [
      "Coloque água na base até a válvula.",
      "Encha o funil com o café, sem apertar.",
      "Leve ao fogo baixo com a tampa aberta.",
      "Quando o café começar a borbulhar, desligue o fogo.",
    ],
  },
  {
    id: "espresso",
    name: "Espresso",
    grind: "espresso",
    ratio: "Cerca de 18 g para 36 g de bebida",
    time: "25 a 30 s",
    steps: [
      "Distribua o café no porta-filtro e compacte por igual.",
      "Encaixe e extraia logo em seguida.",
      "Se escorrer rápido demais, peça uma moagem mais fina; se travar, mais grossa.",
    ],
  },
];
