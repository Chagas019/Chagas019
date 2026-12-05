export const regioes = [
  { id: "norte", nome: "Norte", estados: ["AC", "AM", "AP", "PA", "RO", "RR", "TO"] },
  { id: "nordeste", nome: "Nordeste", estados: ["AL", "BA", "CE", "MA", "PB", "PE", "PI", "RN", "SE"] },
  { id: "centro-oeste", nome: "Centro-Oeste", estados: ["DF", "GO", "MS", "MT"] },
  { id: "sudeste", nome: "Sudeste", estados: ["ES", "MG", "RJ", "SP"] },
  { id: "sul", nome: "Sul", estados: ["PR", "RS", "SC"] },
] as const;

export type RegiaoId = (typeof regioes)[number]["id"];

export const ufs = regioes.flatMap((r) => r.estados).sort();
