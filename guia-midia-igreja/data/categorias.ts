export type Accent = "ember" | "sun" | "sky" | "petrol" | "rose" | "cream";

export type Categoria = {
  slug: string;
  nome: string;
  /** Palavra curta usada como tipografia gigante na capa da categoria */
  palavra: string;
  accent: Accent;
  intro: string;
  subtemas: string[];
  motivo: "camera" | "claquete" | "pincel" | "balao" | "rosacea" | "rede" | "chip";
};

export const categorias: Categoria[] = [
  {
    slug: "fotografia-mobile",
    nome: "Fotografia mobile",
    palavra: "Luz",
    accent: "sun",
    intro:
      "O celular que está no seu bolso é suficiente para registrar a vida da comunidade com dignidade. Aqui você aprende a controlar a câmera, compor, ler a luz da igreja e fotografar a liturgia sem atrapalhar quem reza.",
    subtemas: ["Configuração de câmera", "Composição", "Iluminação", "Fotografia litúrgica", "Cobertura de eventos", "Fotografia documental"],
    motivo: "camera",
  },
  {
    slug: "audiovisual",
    nome: "Audiovisual",
    palavra: "Take",
    accent: "ember",
    intro:
      "Vídeo é imagem, som e ritmo. Do enquadramento ao áudio limpo, da edição no CapCut à transmissão ao vivo da Missa: técnica a serviço de quem assiste de longe.",
    subtemas: ["Gravação mobile", "Captação de áudio", "Movimentos de câmera", "Edição", "CapCut", "Transmissões ao vivo"],
    motivo: "claquete",
  },
  {
    slug: "design",
    nome: "Design",
    palavra: "Forma",
    accent: "rose",
    intro:
      "Cartaz bonito é cartaz que se lê. Tipografia, cor, hierarquia e identidade visual para que os avisos, as campanhas e as artes litúrgicas da paróquia comuniquem com clareza.",
    subtemas: ["Tipografia", "Cores", "Identidade visual", "Canva", "Cartazes", "Design litúrgico"],
    motivo: "pincel",
  },
  {
    slug: "redes-sociais",
    nome: "Redes sociais",
    palavra: "Feed",
    accent: "sky",
    intro:
      "Planejar é o que separa um perfil que só avisa de um perfil que forma, acolhe e anuncia. Instagram, Reels, Stories e calendário editorial pensados para a realidade de uma PASCOM.",
    subtemas: ["Instagram", "Reels", "Stories", "Planejamento", "Estratégias de conteúdo"],
    motivo: "balao",
  },
  {
    slug: "pascom",
    nome: "PASCOM",
    palavra: "Missão",
    accent: "petrol",
    intro:
      "A Pastoral da Comunicação não é um departamento de mídia: é pastoral. Conheça a história, a identidade, a espiritualidade e os documentos que orientam o serviço do comunicador na Igreja.",
    subtemas: ["História", "Identidade", "Missão", "Dimensões", "Documentos", "Espiritualidade"],
    motivo: "rosacea",
  },
  {
    slug: "evangelizacao-digital",
    nome: "Evangelização digital",
    palavra: "Rede",
    accent: "cream",
    intro:
      "O ambiente digital não é só ferramenta: é lugar onde as pessoas vivem. Comunicação humanizada, ética, cultura digital e presença cristã nas redes.",
    subtemas: ["Comunicação humanizada", "Ética", "Cultura digital", "Evangelização nas redes"],
    motivo: "rede",
  },
  {
    slug: "tecnologia",
    nome: "Tecnologia",
    palavra: "Kit",
    accent: "sun",
    intro:
      "Equipamento não substitui olhar, mas ajuda. Smartphones, aplicativos, microfones, iluminação e inteligência artificial avaliados com critério e com os pés no orçamento da paróquia.",
    subtemas: ["Smartphones", "Aplicativos", "Microfones", "Iluminação", "Inteligência artificial"],
    motivo: "chip",
  },
];

export function getCategoria(slug: string) {
  return categorias.find((c) => c.slug === slug);
}

export const accentClass: Record<Accent, { text: string; bg: string; border: string }> = {
  ember: { text: "text-ember", bg: "bg-ember", border: "border-ember" },
  sun: { text: "text-sun", bg: "bg-sun", border: "border-sun" },
  sky: { text: "text-sky", bg: "bg-sky", border: "border-sky" },
  petrol: { text: "text-petrol-2", bg: "bg-petrol", border: "border-petrol" },
  rose: { text: "text-rose", bg: "bg-rose", border: "border-rose" },
  cream: { text: "text-cream", bg: "bg-cream", border: "border-cream" },
};
