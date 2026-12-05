export type TipoItem = "Documento oficial" | "E-book" | "Guia" | "Checklist" | "Material editável" | "Modelo de comunicação";

/**
 * status:
 *  - "link-oficial": aponta para a publicação no site da Santa Sé/CNBB (não hospedamos).
 *  - "no-guia": conteúdo disponível dentro do próprio Guia (página ou ferramenta).
 *  - "em-preparacao": material planejado; não há arquivo para baixar ainda.
 *  - "arquivo": PDF/arquivo real em /public/biblioteca (preencher `arquivo`).
 */
export type ItemBiblioteca = {
  id: string;
  titulo: string;
  tipo: TipoItem;
  autor: string;
  ano?: number;
  resumo: string;
  status: "link-oficial" | "no-guia" | "em-preparacao" | "arquivo";
  url?: string;
  arquivo?: string;
  tags: string[];
};

export const biblioteca: ItemBiblioteca[] = [
  {
    id: "inter-mirifica",
    titulo: "Inter Mirifica — Decreto sobre os meios de comunicação social",
    tipo: "Documento oficial",
    autor: "Concílio Vaticano II",
    ano: 1963,
    resumo: "Primeiro documento de um concílio ecumênico dedicado à comunicação social. Reconhece os meios como 'maravilhosas invenções técnicas' e pede a formação dos fiéis e a instituição de um dia anual dedicado ao tema.",
    status: "link-oficial",
    url: "https://www.vatican.va/archive/hist_councils/ii_vatican_council/documents/vat-ii_decree_19631204_inter-mirifica_po.html",
    tags: ["Concílio", "Fundamentos"],
  },
  {
    id: "communio-et-progressio",
    titulo: "Communio et Progressio — Instrução pastoral",
    tipo: "Documento oficial",
    autor: "Pontifício Conselho para as Comunicações Sociais",
    ano: 1971,
    resumo: "Instrução pedida pelo próprio Concílio para aplicar o Inter Mirifica. Apresenta a comunicação como caminho de comunhão e de progresso humano.",
    status: "link-oficial",
    url: "https://www.vatican.va/roman_curia/pontifical_councils/pccs/documents/rc_pc_pccs_doc_23051971_communio_po.html",
    tags: ["Fundamentos"],
  },
  {
    id: "aetatis-novae",
    titulo: "Aetatis Novae — Instrução pastoral",
    tipo: "Documento oficial",
    autor: "Pontifício Conselho para as Comunicações Sociais",
    ano: 1992,
    resumo: "Atualiza a reflexão vinte anos depois de Communio et Progressio e recomenda que dioceses e conferências episcopais tenham um plano pastoral de comunicação.",
    status: "link-oficial",
    url: "https://www.vatican.va/roman_curia/pontifical_councils/pccs/documents/rc_pc_pccs_doc_22021992_aetatis_po.html",
    tags: ["Planejamento"],
  },
  {
    id: "etica-comunicacoes",
    titulo: "Ética nas Comunicações Sociais",
    tipo: "Documento oficial",
    autor: "Pontifício Conselho para as Comunicações Sociais",
    ano: 2000,
    resumo: "Princípios éticos para quem produz e para quem consome comunicação: a dignidade da pessoa, o bem comum e a verdade como critérios.",
    status: "link-oficial",
    url: "https://www.vatican.va/roman_curia/pontifical_councils/pccs/documents/rc_pc_pccs_doc_20000530_ethics-communications_po.html",
    tags: ["Ética"],
  },
  {
    id: "igreja-e-internet",
    titulo: "A Igreja e a Internet",
    tipo: "Documento oficial",
    autor: "Pontifício Conselho para as Comunicações Sociais",
    ano: 2002,
    resumo: "Reflexão sobre as oportunidades e os desafios da internet para a missão da Igreja, publicada junto com 'Ética na Internet'.",
    status: "link-oficial",
    url: "https://www.vatican.va/roman_curia/pontifical_councils/pccs/documents/rc_pc_pccs_doc_20020228_church-internet_po.html",
    tags: ["Digital"],
  },
  {
    id: "rapido-desenvolvimento",
    titulo: "O Rápido Desenvolvimento — Carta apostólica",
    tipo: "Documento oficial",
    autor: "São João Paulo II",
    ano: 2005,
    resumo: "Última carta apostólica de João Paulo II, escrita aos responsáveis pelas comunicações sociais, quarenta anos depois do Inter Mirifica.",
    status: "link-oficial",
    url: "https://www.vatican.va/content/john-paul-ii/pt/apost_letters/2005/documents/hf_jp-ii_apl_20050124_il-rapido-sviluppo.html",
    tags: ["Fundamentos"],
  },
  {
    id: "rumo-presenca-plena",
    titulo: "Rumo à presença plena — Reflexão pastoral sobre o envolvimento com as redes sociais",
    tipo: "Documento oficial",
    autor: "Dicastério para a Comunicação",
    ano: 2023,
    resumo: "Reflexão pastoral sobre como estar nas redes sociais como 'próximo': escuta, encontro, testemunho e cuidado com as pessoas no ambiente digital. Publicada em 28 de maio de 2023; procure pelo título no portal da Santa Sé.",
    status: "link-oficial",
    url: "https://www.vatican.va/content/vatican/pt.html",
    tags: ["Digital", "Redes sociais"],
  },
  {
    id: "diretorio-comunicacao",
    titulo: "Diretório de Comunicação da Igreja no Brasil (Documentos da CNBB 99)",
    tipo: "Documento oficial",
    autor: "CNBB",
    ano: 2014,
    resumo: "Principal referência da Igreja no Brasil para a comunicação: fundamentos, a Pastoral da Comunicação, a relação com a mídia e as tecnologias. Publicado pelas Edições CNBB.",
    status: "link-oficial",
    url: "https://www.edicoescnbb.com.br",
    tags: ["PASCOM", "Brasil"],
  },
  {
    id: "mensagens-dmcs",
    titulo: "Mensagens do Papa para o Dia Mundial das Comunicações Sociais",
    tipo: "Documento oficial",
    autor: "Santa Sé",
    resumo: "Desde 1967, o Papa publica todo ano uma mensagem para este dia, instituído pelo Inter Mirifica. Leitura obrigatória para a formação da equipe.",
    status: "link-oficial",
    url: "https://www.vatican.va/content/vatican/pt.html",
    tags: ["Formação continuada"],
  },
  {
    id: "checklists-pascom",
    titulo: "Checklists de cobertura (Missa, casamento, batizado, procissão, evento)",
    tipo: "Checklist",
    autor: "Guia para Mídia da Igreja",
    resumo: "Listas interativas que você marca no celular durante a preparação. Ficam salvas no seu aparelho e podem ser impressas.",
    status: "no-guia",
    url: "/laboratorio/checklist",
    tags: ["Cobertura", "Prático"],
  },
  {
    id: "calendario-liturgico",
    titulo: "Calendário litúrgico com cores",
    tipo: "Guia",
    autor: "Guia para Mídia da Igreja",
    resumo: "Navegação mensal com solenidades, festas, memórias e cores litúrgicas, calculada para o Brasil.",
    status: "no-guia",
    url: "/laboratorio/calendario",
    tags: ["Liturgia", "Planejamento"],
  },
  {
    id: "ebook-fotografia-liturgica",
    titulo: "E-book: Fotografia litúrgica com o celular",
    tipo: "E-book",
    autor: "Guia para Mídia da Igreja",
    resumo: "Versão para leitura offline dos artigos de fotografia litúrgica, com exercícios. Em preparação.",
    status: "em-preparacao",
    tags: ["Fotografia"],
  },
  {
    id: "modelo-plano-comunicacao",
    titulo: "Modelo de plano anual de comunicação paroquial",
    tipo: "Material editável",
    autor: "Guia para Mídia da Igreja",
    resumo: "Planilha editável para organizar objetivos, calendário litúrgico, campanhas e responsáveis. Em preparação.",
    status: "em-preparacao",
    tags: ["Planejamento"],
  },
  {
    id: "modelo-autorizacao-imagem",
    titulo: "Modelo de termo de autorização de uso de imagem",
    tipo: "Modelo de comunicação",
    autor: "Guia para Mídia da Igreja",
    resumo: "Texto-base para adaptar com a assessoria jurídica da diocese, especialmente para crianças e adolescentes. Em preparação.",
    status: "em-preparacao",
    tags: ["Ética", "LGPD"],
  },
  {
    id: "modelo-aviso-paroquial",
    titulo: "Modelos de cartaz de aviso paroquial (Canva)",
    tipo: "Material editável",
    autor: "Guia para Mídia da Igreja",
    resumo: "Modelos com hierarquia tipográfica pronta para horários de Missa, eventos e campanhas. Em preparação.",
    status: "em-preparacao",
    tags: ["Design"],
  },
];

export const tiposBiblioteca: TipoItem[] = ["Documento oficial", "E-book", "Guia", "Checklist", "Material editável", "Modelo de comunicação"];
