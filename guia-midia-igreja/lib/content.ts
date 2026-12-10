import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { categorias } from "@/data/categorias";

export type Nivel = "Iniciante" | "Intermediário" | "Avançado";

export type Fonte = { titulo: string; url?: string };

export type ArtigoMeta = {
  slug: string;
  titulo: string;
  resumo: string;
  categoria: string;
  subtema: string;
  nivel: Nivel;
  tempo: number; // minutos de leitura
  data: string; // ISO
  destaque?: boolean;
  /** "oficial" = baseado em documento da Igreja; "pratica" = sugestão técnica do Guia */
  natureza: "oficial" | "pratica" | "mista";
  fontes?: Fonte[];
  tags?: string[];
};

export type Artigo = ArtigoMeta & { corpo: string };

const DIR = path.join(process.cwd(), "content", "artigos");

function lerArquivo(arquivo: string): Artigo {
  const bruto = fs.readFileSync(path.join(DIR, arquivo), "utf8");
  const { data, content } = matter(bruto);
  const slug = arquivo.replace(/\.mdx$/, "");
  const palavras = content.split(/\s+/).filter(Boolean).length;
  const meta = data as Omit<ArtigoMeta, "slug" | "tempo"> & { tempo?: number; data: string | Date };
  return {
    ...meta,
    slug,
    data: (meta.data as unknown) instanceof Date ? (meta.data as unknown as Date).toISOString().slice(0, 10) : String(meta.data),
    tempo: meta.tempo ?? Math.max(2, Math.round(palavras / 200)),
    corpo: content,
  };
}

let cache: Artigo[] | null = null;

export function todosArtigos(): Artigo[] {
  if (cache && process.env.NODE_ENV === "production") return cache;
  const arquivos = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter((f) => f.endsWith(".mdx")) : [];
  const lista = arquivos.map(lerArquivo);
  const validas = new Set(categorias.map((c) => c.slug));
  for (const a of lista) {
    if (!validas.has(a.categoria)) throw new Error(`Artigo "${a.slug}" usa categoria inexistente: ${a.categoria}`);
  }
  cache = lista.sort((a, b) => (a.data < b.data ? 1 : -1));
  return cache;
}

export function metas(): ArtigoMeta[] {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  return todosArtigos().map(({ corpo, ...m }) => m);
}

export function artigosDaCategoria(slug: string) {
  return metas().filter((a) => a.categoria === slug);
}

export function getArtigo(categoria: string, slug: string) {
  return todosArtigos().find((a) => a.slug === slug && a.categoria === categoria);
}

export { hrefArtigo, formatarData } from "./format";
