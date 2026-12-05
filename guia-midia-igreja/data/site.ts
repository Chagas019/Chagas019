export const site = {
  name: "Guia para Mídia da Igreja",
  shortName: "Guia",
  description:
    "Publicação digital gratuita de formação para comunicadores católicos: fotografia, audiovisual, design, redes sociais, PASCOM, evangelização digital e ferramentas que funcionam.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://guiaparamidiadaigreja.com.br",
  locale: "pt_BR",
  motto: "A comunicação também é missão.",
};

export type NavItem = { href: string; label: string; index: string; blurb: string };

export const nav: NavItem[] = [
  { href: "/", label: "Início", index: "00", blurb: "A capa desta edição" },
  { href: "/aprenda", label: "Aprenda", index: "01", blurb: "Artigos e técnicas por área" },
  { href: "/pascom", label: "PASCOM", index: "02", blurb: "História, identidade e missão" },
  { href: "/laboratorio", label: "Laboratório", index: "03", blurb: "Seis ferramentas que funcionam" },
  { href: "/ferramentas", label: "Ferramentas", index: "04", blurb: "Apps e softwares gratuitos" },
  { href: "/biblioteca", label: "Biblioteca", index: "05", blurb: "Documentos, guias e modelos" },
  { href: "/pascom-pelo-brasil", label: "PASCOM pelo Brasil", index: "06", blurb: "Histórias de comunidades" },
  { href: "/sobre", label: "Sobre", index: "07", blurb: "O projeto e perguntas frequentes" },
];
