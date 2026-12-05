import { normalizar } from "./format";

export type Buscavel = { titulo: string; texto: string };

/** Busca simples por termos, com peso maior no título. Sem dependências. */
export function buscar<T extends Buscavel>(itens: T[], consulta: string, limite = 30): T[] {
  const termos = normalizar(consulta).split(/\s+/).filter((t) => t.length > 1);
  if (!termos.length) return [];
  const pontuados = itens
    .map((item) => {
      const titulo = normalizar(item.titulo);
      const texto = normalizar(item.texto);
      let score = 0;
      for (const t of termos) {
        if (titulo.includes(t)) score += titulo.startsWith(t) ? 6 : 4;
        else if (texto.includes(t)) score += 1;
        else return { item, score: 0 };
      }
      return { item, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
  return pontuados.slice(0, limite).map((x) => x.item);
}
