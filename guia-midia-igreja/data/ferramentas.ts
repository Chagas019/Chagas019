export type Ferramenta = {
  nome: string;
  tipo: "Design" | "Vídeo" | "Áudio" | "Fotografia" | "Organização" | "Transmissão" | "Liturgia";
  plataformas: string[];
  custo: "Gratuito" | "Gratuito com plano pago" | "Código aberto";
  paraQue: string;
  dica: string;
  url: string;
};

/**
 * Curadoria do Guia. Preços e planos mudam: o selo indica se há uso gratuito
 * relevante para uma PASCOM no momento da curadoria. Confira sempre no site oficial.
 */
export const ferramentas: Ferramenta[] = [
  { nome: "Canva", tipo: "Design", plataformas: ["Web", "Android", "iOS"], custo: "Gratuito com plano pago", paraQue: "Cartazes, posts, Stories e apresentações com modelos editáveis.", dica: "Crie um kit da marca da paróquia (cores e fontes) e duplique sempre a partir dele, em vez de começar do zero.", url: "https://www.canva.com" },
  { nome: "CapCut", tipo: "Vídeo", plataformas: ["Web", "Windows", "macOS", "Android", "iOS"], custo: "Gratuito com plano pago", paraQue: "Edição de Reels, legendas automáticas e cortes rápidos.", dica: "Revise as legendas automáticas: nomes de santos e termos litúrgicos costumam sair errados.", url: "https://www.capcut.com" },
  { nome: "DaVinci Resolve", tipo: "Vídeo", plataformas: ["Windows", "macOS", "Linux"], custo: "Gratuito com plano pago", paraQue: "Edição profissional, correção de cor e áudio em um só programa.", dica: "A versão gratuita atende a quase tudo que uma PASCOM precisa; exige um computador com boa placa de vídeo.", url: "https://www.blackmagicdesign.com/products/davinciresolve" },
  { nome: "OBS Studio", tipo: "Transmissão", plataformas: ["Windows", "macOS", "Linux"], custo: "Código aberto", paraQue: "Transmissões ao vivo com várias câmeras, cenas, letreiros e gravação.", dica: "Monte cenas fixas (antes da Missa, celebração, avisos, encerramento) e teste tudo 30 minutos antes.", url: "https://obsproject.com" },
  { nome: "Audacity", tipo: "Áudio", plataformas: ["Windows", "macOS", "Linux"], custo: "Código aberto", paraQue: "Limpar ruído, normalizar volume e editar podcasts ou spots.", dica: "Use a redução de ruído com moderação: exagerar deixa a voz metálica.", url: "https://www.audacityteam.org" },
  { nome: "Snapseed", tipo: "Fotografia", plataformas: ["Android", "iOS"], custo: "Gratuito", paraQue: "Ajustes finos de foto no celular: luz, cor, perspectiva e recorte.", dica: "A ferramenta Perspectiva corrige colunas e paredes tortas em fotos de igreja.", url: "https://snapseed.online" },
  { nome: "Lightroom Mobile", tipo: "Fotografia", plataformas: ["Android", "iOS"], custo: "Gratuito com plano pago", paraQue: "Edição de fotos em lote com predefinições e câmera com modo manual.", dica: "Crie uma predefinição da paróquia para manter a mesma cor em todas as coberturas.", url: "https://lightroom.adobe.com" },
  { nome: "GIMP", tipo: "Design", plataformas: ["Windows", "macOS", "Linux"], custo: "Código aberto", paraQue: "Edição e montagem de imagens no computador, sem custo.", dica: "Bom para retoques e montagens; para layout de cartaz, o Canva ou o Inkscape são mais ágeis.", url: "https://www.gimp.org" },
  { nome: "Inkscape", tipo: "Design", plataformas: ["Windows", "macOS", "Linux"], custo: "Código aberto", paraQue: "Desenho vetorial: logotipos, ícones e artes para impressão.", dica: "Para gráfica, exporte em PDF e confirme as medidas com a gráfica antes.", url: "https://inkscape.org" },
  { nome: "Google Agenda", tipo: "Organização", plataformas: ["Web", "Android", "iOS"], custo: "Gratuito", paraQue: "Escalas da equipe, agenda paroquial compartilhada e lembretes.", dica: "Crie uma agenda só da PASCOM e compartilhe com a equipe com permissão de edição.", url: "https://calendar.google.com" },
  { nome: "Trello", tipo: "Organização", plataformas: ["Web", "Android", "iOS"], custo: "Gratuito com plano pago", paraQue: "Quadro de tarefas para pautas, artes e publicações.", dica: "Colunas simples funcionam melhor: Ideias, Produzindo, Revisão, Agendado, Publicado.", url: "https://trello.com" },
  { nome: "Liturgia Diária (CNBB)", tipo: "Liturgia", plataformas: ["Web", "Android", "iOS"], custo: "Gratuito", paraQue: "Leituras do dia segundo a tradução litúrgica usada no Brasil.", dica: "Ao citar a Palavra em posts, copie da fonte litúrgica e indique a referência bíblica.", url: "https://liturgia.cnbb.org.br" },
];

export const tiposFerramenta = ["Design", "Vídeo", "Áudio", "Fotografia", "Organização", "Transmissão", "Liturgia"] as const;
