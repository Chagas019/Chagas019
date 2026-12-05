import { ufs } from "@/data/regioes";

export type Contribuicao = {
  nome: string;
  email: string;
  comunidade: string;
  cidade: string;
  uf: string;
  formato: string;
  titulo: string;
  relato: string;
  autorizacao: boolean;
  /** campo-armadilha contra robôs: deve ficar vazio */
  site?: string;
};

export const FORMATOS_CONTRIB = ["História", "Entrevista", "Projeto", "Experiência", "Fotografias", "Boa prática"] as const;

/** Validação compartilhada entre o formulário (cliente) e a rota da API (servidor). */
export function validarContribuicao(v: Partial<Contribuicao>) {
  const e: Partial<Record<keyof Contribuicao, string>> = {};
  const s = (x: unknown) => (typeof x === "string" ? x.trim() : "");
  if (s(v.nome).length < 2) e.nome = "Informe seu nome.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s(v.email))) e.email = "Informe um e-mail válido para contato.";
  if (s(v.comunidade).length < 3) e.comunidade = "Informe a paróquia, comunidade ou diocese.";
  if (s(v.cidade).length < 2) e.cidade = "Informe a cidade.";
  if (!ufs.includes(s(v.uf) as (typeof ufs)[number])) e.uf = "Escolha o estado.";
  if (!FORMATOS_CONTRIB.includes(s(v.formato) as (typeof FORMATOS_CONTRIB)[number])) e.formato = "Escolha o formato.";
  if (s(v.titulo).length < 5) e.titulo = "Dê um título com pelo menos 5 caracteres.";
  if (s(v.titulo).length > 120) e.titulo = "Use no máximo 120 caracteres.";
  if (s(v.relato).length < 80) e.relato = "Conte um pouco mais (mínimo de 80 caracteres).";
  if (s(v.relato).length > 4000) e.relato = "Use no máximo 4000 caracteres.";
  if (v.autorizacao !== true) e.autorizacao = "É preciso confirmar a autorização para enviarmos o relato à leitura editorial.";
  return e;
}
