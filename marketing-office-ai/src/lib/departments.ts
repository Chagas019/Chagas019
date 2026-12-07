// Configuração estática dos departamentos do escritório (compartilhada entre servidor e cliente).

export type DepartmentId =
  | "recepcao"
  | "estrategia"
  | "social"
  | "design"
  | "video"
  | "trafego"
  | "copy"
  | "analytics"
  | "lounge";

export interface Department {
  id: DepartmentId;
  number: string;
  name: string;
  short: string;
  description: string;
  color: string; // cor de destaque da sala
  icon: string;
  /** Palavras-chave usadas na triagem automática sem IA */
  keywords: string[];
  /** Departamentos de trabalho recebem tarefas; o lounge é área de descanso */
  works: boolean;
}

export const DEPARTMENTS: Department[] = [
  {
    id: "recepcao",
    number: "01",
    name: "Recepção",
    short: "Recepção",
    description: "Atendimento, organização de solicitações e triagem de projetos para o time certo.",
    color: "#38bdf8",
    icon: "🛎️",
    keywords: ["atendimento", "briefing", "organizar", "triagem", "cliente", "reunião", "orçamento", "proposta", "resumo"],
    works: true,
  },
  {
    id: "estrategia",
    number: "02",
    name: "Estratégia",
    short: "Estratégia",
    description: "Planejamento de marketing, análise de mercado, posicionamento e planos de ação.",
    color: "#a78bfa",
    icon: "♟️",
    keywords: ["estratégia", "estrategia", "plano", "planejamento", "mercado", "posicionamento", "concorr", "persona", "público", "publico", "swot", "funil", "lançamento", "lancamento", "marca"],
    works: true,
  },
  {
    id: "social",
    number: "03",
    name: "Social Media",
    short: "Social",
    description: "Calendário de conteúdo, legendas, Instagram, TikTok e engajamento.",
    color: "#f472b6",
    icon: "📱",
    keywords: ["instagram", "social", "post", "legenda", "conteúdo", "conteudo", "calendário", "calendario", "reels", "stories", "tiktok", "engajamento", "hashtag", "feed", "seguidores"],
    works: true,
  },
  {
    id: "design",
    number: "04",
    name: "Design Studio",
    short: "Design",
    description: "Direção de arte, peças gráficas, identidade visual e campanhas.",
    color: "#fb923c",
    icon: "🎨",
    keywords: ["design", "logo", "identidade", "visual", "paleta", "cores", "arte", "peça", "peca", "banner", "criativo", "tipografia", "layout", "moodboard"],
    works: true,
  },
  {
    id: "video",
    number: "05",
    name: "Video Studio",
    short: "Vídeo",
    description: "Roteiros, direção criativa, edição e vídeos curtos com storytelling.",
    color: "#ef4444",
    icon: "🎬",
    keywords: ["vídeo", "video", "roteiro", "reels", "edição", "edicao", "youtube", "storytelling", "gravação", "gravacao", "cena", "shorts"],
    works: true,
  },
  {
    id: "trafego",
    number: "06",
    name: "Tráfego Pago",
    short: "Tráfego",
    description: "Campanhas no Meta Ads e Google Ads, segmentação, orçamento e conversão.",
    color: "#22c55e",
    icon: "🚀",
    keywords: ["tráfego", "trafego", "ads", "anúncio pago", "campanha", "meta ads", "google ads", "cpc", "cpa", "roas", "segmentação", "segmentacao", "orçamento de mídia", "conversão", "conversao", "pixel"],
    works: true,
  },
  {
    id: "copy",
    number: "07",
    name: "Copywriting",
    short: "Copy",
    description: "Textos persuasivos, anúncios, e-mails e páginas de vendas.",
    color: "#facc15",
    icon: "✍️",
    keywords: ["copy", "texto", "headline", "página de vendas", "pagina de vendas", "landing", "e-mail", "email", "anúncio", "anuncio", "persuas", "oferta", "cta", "vsl"],
    works: true,
  },
  {
    id: "analytics",
    number: "08",
    name: "Analytics",
    short: "Analytics",
    description: "Análise de dados, métricas, KPIs e relatórios de performance.",
    color: "#2dd4bf",
    icon: "📊",
    keywords: ["dados", "métrica", "metrica", "kpi", "relatório", "relatorio", "analytics", "performance", "dashboard", "taxa", "resultado", "análise de dados", "ga4", "planilha"],
    works: true,
  },
  {
    id: "lounge",
    number: "09",
    name: "Lounge",
    short: "Lounge",
    description: "Área de descanso e criatividade. Agentes em pausa ficam aqui; use a sala para brainstorms com a equipe.",
    color: "#818cf8",
    icon: "☕",
    keywords: [],
    works: false,
  },
];

export const DEPARTMENT_MAP: Record<DepartmentId, Department> = Object.fromEntries(
  DEPARTMENTS.map((d) => [d.id, d]),
) as Record<DepartmentId, Department>;

export const WORK_DEPARTMENTS = DEPARTMENTS.filter((d) => d.works);

export function isDepartmentId(v: unknown): v is DepartmentId {
  return typeof v === "string" && v in DEPARTMENT_MAP;
}

/** Quantidade máxima de mesas por sala (limita o cadastro de agentes) */
export const DESKS_PER_ROOM = 6;
