import { normalizar } from "./format";

export function slugify(s: string) {
  return normalizar(s)
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

/** Títulos de nível 2 do MDX, para o sumário lateral. */
export function extrairTitulos(md: string) {
  return md
    .split("\n")
    .filter((l) => /^##\s+/.test(l))
    .map((l) => l.replace(/^##\s+/, "").trim());
}
