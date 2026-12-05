import "server-only";
import { metas } from "./content";
import { hrefArtigo } from "./format";
import { categorias } from "@/data/categorias";
import { nav } from "@/data/site";
import { ferramentasLab } from "@/data/laboratorio";
import { ferramentas } from "@/data/ferramentas";
import { biblioteca } from "@/data/biblioteca";

export type ItemBusca = { titulo: string; href: string; grupo: "Artigos" | "Editorias" | "Páginas" | "Laboratório" | "Ferramentas" | "Biblioteca"; texto: string; externo?: boolean };

export function indiceBusca(): ItemBusca[] {
  return [
    ...metas().map((a) => ({ titulo: a.titulo, href: hrefArtigo(a), grupo: "Artigos" as const, texto: `${a.resumo} ${a.subtema} ${(a.tags ?? []).join(" ")} ${categorias.find((c) => c.slug === a.categoria)?.nome ?? ""}` })),
    ...categorias.map((c) => ({ titulo: c.nome, href: `/aprenda/${c.slug}`, grupo: "Editorias" as const, texto: `${c.intro} ${c.subtemas.join(" ")}` })),
    ...nav.filter((n) => n.href !== "/").map((n) => ({ titulo: n.label, href: n.href, grupo: "Páginas" as const, texto: n.blurb })),
    ...ferramentasLab.map((f) => ({ titulo: f.nome, href: `/laboratorio/${f.slug}`, grupo: "Laboratório" as const, texto: f.resumo })),
    ...ferramentas.map((f) => ({ titulo: f.nome, href: `/ferramentas?tipo=${encodeURIComponent(f.tipo)}#${encodeURIComponent(f.nome)}`, grupo: "Ferramentas" as const, texto: `${f.tipo} ${f.paraQue}` })),
    ...biblioteca.map((b) => ({ titulo: b.titulo, href: `/biblioteca#${b.id}`, grupo: "Biblioteca" as const, texto: `${b.tipo} ${b.autor} ${b.resumo} ${b.tags.join(" ")}` })),
  ];
}
