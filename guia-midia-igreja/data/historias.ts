import type { RegiaoId } from "./regioes";

/**
 * Histórias publicadas em "PASCOM pelo Brasil".
 * Ainda não há relatos aprovados: a lista começa vazia de propósito.
 * Para publicar, adicione um objeto com dados reais e autorizados pela equipe.
 */
export type Historia = {
  slug: string;
  titulo: string;
  comunidade: string;
  cidade: string;
  uf: string;
  regiao: RegiaoId;
  formato: "História" | "Entrevista" | "Projeto" | "Boa prática";
  resumo: string;
  texto: string;
  imagem?: { src: string; alt: string; credito: string };
  publicadoEm: string;
};

export const historias: Historia[] = [];
