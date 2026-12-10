import type { LucideIcon } from "lucide-react";
import { Aperture, Calendar, Check, Lightbulb, Shuffle, Sparkles } from "lucide-react";

export type FerramentaLab = { slug: string; nome: string; resumo: string; icone: LucideIcon; cor: string };

export const ferramentasLab: FerramentaLab[] = [
  { slug: "camera", nome: "Configurador de câmera", resumo: "Escolha o celular, o ambiente e o objetivo. Receba ajustes de ISO, velocidade, branco e foco com o porquê de cada um.", icone: Aperture, cor: "#e6c83f" },
  { slug: "calendario", nome: "Calendário litúrgico", resumo: "Navegue mês a mês por solenidades, festas, memórias e cores litúrgicas, calculadas para o Brasil.", icone: Calendar, cor: "#e98b55" },
  { slug: "checklist", nome: "Checklist da PASCOM", resumo: "Listas para Missa, casamento, batizado, procissão e eventos. Marque no celular; fica salvo no aparelho.", icone: Check, cor: "#2877a8" },
  { slug: "planejador", nome: "Planejador de conteúdo", resumo: "Organize ideias, posts e campanhas num calendário editorial que fica guardado no seu navegador.", icone: Lightbulb, cor: "#176c5c" },
  { slug: "ideias", nome: "Gerador de ideias", resumo: "Combine tempo litúrgico, formato e objetivo e receba pautas concretas de posts, Reels e campanhas.", icone: Sparkles, cor: "#e9a6a0" },
  { slug: "desafio", nome: "Desafio criativo", resumo: "Exercícios de fotografia, design e audiovisual para treinar o olhar da equipe. Sorteie, faça e marque.", icone: Shuffle, cor: "#f3f0df" },
];

// ---------------- Checklists ----------------
export type Checklist = { id: string; nome: string; grupos: { titulo: string; itens: string[] }[] };

export const checklists: Checklist[] = [
  {
    id: "missa",
    nome: "Missa dominical",
    grupos: [
      { titulo: "Antes (na semana)", itens: ["Confirmar a escala da equipe (foto, vídeo, redes)", "Conferir a liturgia do dia e a cor litúrgica", "Combinar com o padre posicionamento e restrições", "Preparar arte de divulgação com horários"] },
      { titulo: "Equipamento", itens: ["Celular/câmera com bateria carregada", "Power bank e cabo", "Espaço livre no armazenamento (mínimo 10 GB)", "Lente limpa", "Tripé ou apoio, se for transmitir", "Microfone testado (se houver transmissão)"] },
      { titulo: "Durante", itens: ["Celular no silencioso", "Sem flash", "Registrar entrada, Palavra, homilia, ofertório e envio", "Na Consagração: discrição total", "Fotos da assembleia, não só do altar"] },
      { titulo: "Depois", itens: ["Selecionar as melhores fotos (menos é mais)", "Editar com a predefinição da paróquia", "Publicar com legenda revisada", "Fazer backup no drive da PASCOM"] },
    ],
  },
  {
    id: "casamento",
    nome: "Casamento",
    grupos: [
      { titulo: "Antes", itens: ["Saber se os noivos contrataram fotógrafo profissional", "Combinar com o fotógrafo contratado e com a paróquia o papel da PASCOM", "Pedir autorização dos noivos para publicar", "Conferir regras da paróquia para fotógrafos externos"] },
      { titulo: "Durante", itens: ["Não disputar espaço com o fotógrafo contratado", "Registrar a assembleia e detalhes da igreja", "Momento do consentimento: sem circular", "Saída dos noivos: posicionar-se antes"] },
      { titulo: "Depois", itens: ["Publicar só o que os noivos autorizaram", "Enviar as fotos à secretaria, se combinado"] },
    ],
  },
  {
    id: "batizado",
    nome: "Batizado",
    grupos: [
      { titulo: "Antes", itens: ["Autorização dos pais para registrar e publicar", "Saber quantas crianças serão batizadas", "Conferir a luz perto da pia batismal"] },
      { titulo: "Durante", itens: ["Registrar a unção, a água e a vela acesa", "Foto de cada família com o celebrante, se previsto", "Sem flash perto do rosto dos bebês"] },
      { titulo: "Depois", itens: ["Publicar apenas imagens autorizadas", "Evitar nomes completos de crianças nas legendas"] },
    ],
  },
  {
    id: "procissao",
    nome: "Procissão",
    grupos: [
      { titulo: "Antes", itens: ["Conhecer o percurso e os pontos altos", "Definir quem fica à frente e quem acompanha", "Bateria extra (procissões são longas)", "Proteção para chuva"] },
      { titulo: "Durante", itens: ["Velocidade alta (1/125 s ou mais) para quem caminha", "Fotos de cima, se houver um ponto alto seguro", "Registrar rostos de fé, não só o andor", "Cuidado com a segurança: não caminhar de costas no trânsito"] },
      { titulo: "Depois", itens: ["Galeria com sequência narrativa", "Créditos da equipe na publicação"] },
    ],
  },
  {
    id: "evento",
    nome: "Evento / festa",
    grupos: [
      { titulo: "Antes", itens: ["Pauta: o que precisa ser registrado e para quê", "Escala por turnos", "Arte de divulgação aprovada", "Autorização de uso de imagem nos inscritos (retiros, encontros)"] },
      { titulo: "Durante", itens: ["Stories ao vivo em pontos combinados", "Vídeos curtos verticais para Reels", "Depoimentos breves (com autorização)", "Fotos da equipe de trabalho voluntário"] },
      { titulo: "Depois", itens: ["Agradecimento público aos voluntários", "Álbum completo no drive", "Avaliação rápida com a equipe: o que melhorar"] },
    ],
  },
];

// ---------------- Gerador de ideias ----------------
export const temposIdeias = ["Advento", "Natal", "Quaresma", "Semana Santa", "Páscoa", "Pentecostes", "Tempo Comum", "Festa do padroeiro", "Mês missionário (outubro)", "Mês da Bíblia (setembro)"] as const;
export const formatosIdeias = ["Carrossel", "Reels", "Stories", "Post único", "Série semanal", "Campanha"] as const;
export const objetivosIdeias = ["Formar", "Convidar", "Acolher", "Mostrar a comunidade", "Mobilizar para a caridade"] as const;

type Tempo = (typeof temposIdeias)[number];
type Formato = (typeof formatosIdeias)[number];
type Objetivo = (typeof objetivosIdeias)[number];

const temaPorTempo: Record<Tempo, string[]> = {
  Advento: ["a coroa do Advento e o sentido de cada vela", "os profetas e João Batista", "Maria que espera", "a preparação do presépio da comunidade"],
  Natal: ["os símbolos do presépio", "as famílias da comunidade", "o Natal dos que estão sozinhos", "a oitava do Natal e Santa Maria, Mãe de Deus"],
  Quaresma: ["oração, jejum e esmola na prática", "a Campanha da Fraternidade do ano", "a Via-Sacra da paróquia", "o sacramento da Reconciliação"],
  "Semana Santa": ["o roteiro das celebrações do Tríduo", "os símbolos do lava-pés, da cruz e do círio", "os bastidores da equipe de liturgia", "o silêncio da Sexta-feira Santa"],
  Páscoa: ["os cinquenta dias da Páscoa", "o círio pascal e a água batismal", "testemunhos de quem recebeu os sacramentos na Vigília", "a alegria de ser comunidade"],
  Pentecostes: ["os dons do Espírito Santo", "os carismas e pastorais da paróquia", "a cor vermelha e o fogo", "a Igreja missionária"],
  "Tempo Comum": ["o Evangelho do domingo", "as pastorais e quem as faz", "os santos do mês", "como participar melhor da Missa"],
  "Festa do padroeiro": ["a história do padroeiro", "a novena dia a dia", "os bastidores da festa", "a história da paróquia"],
  "Mês missionário (outubro)": ["missionários que saíram da comunidade", "o Rosário missionário", "a Infância e Adolescência Missionária", "a missão nas periferias da cidade"],
  "Mês da Bíblia (setembro)": ["como ler a Bíblia em família", "o livro bíblico proposto para o ano", "a Leitura Orante", "os leitores e a proclamação da Palavra"],
};

const moldePorFormato: Record<Formato, (tema: string, obj: Objetivo) => { titulo: string; roteiro: string[] }> = {
  Carrossel: (t, o) => ({ titulo: `Carrossel: ${t}`, roteiro: ["Capa com uma pergunta que desperte curiosidade", `3 a 5 cards explicando ${t} em frases curtas`, "Um card com fonte (documento, catecismo ou liturgia)", ctaPor(o)] }),
  Reels: (t, o) => ({ titulo: `Reels de 30 s sobre ${t}`, roteiro: ["Gancho visual nos 2 primeiros segundos", "Três planos: detalhe, pessoa, ambiente", "Legenda na tela, para quem assiste sem som", ctaPor(o)] }),
  Stories: (t, o) => ({ titulo: `Sequência de Stories: ${t}`, roteiro: ["Story 1: pergunta ou enquete", "Story 2–3: bastidor real (pessoas da comunidade)", "Story 4: informação prática (dia, horário, local)", ctaPor(o)] }),
  "Post único": (t, o) => ({ titulo: `Post: ${t}`, roteiro: ["Uma imagem forte, de preferência fotografia da própria comunidade", "Legenda com no máximo três parágrafos curtos", ctaPor(o)] }),
  "Série semanal": (t, o) => ({ titulo: `Série de 4 semanas: ${t}`, roteiro: ["Defina um dia fixo da semana e uma identidade visual da série", "Semana 1: apresentação", "Semanas 2–3: aprofundamento com pessoas da comunidade", `Semana 4: síntese — ${ctaPor(o).toLowerCase()}`] }),
  Campanha: (t, o) => ({ titulo: `Campanha: ${t}`, roteiro: ["Uma frase-tema e uma cor de destaque", "Peças: cartaz impresso, post, Stories e aviso na Missa", "Cronograma: lançamento, lembretes e encerramento", ctaPor(o), "Avaliação: o que funcionou para repetir no próximo ano"] }),
};

function ctaPor(o: Objetivo) {
  switch (o) {
    case "Formar":
      return "Fechamento: indique onde aprofundar (documento, encontro, artigo)";
    case "Convidar":
      return "Fechamento: convite claro com dia, horário e local";
    case "Acolher":
      return "Fechamento: diga a quem procurar e como ser recebido";
    case "Mostrar a comunidade":
      return "Fechamento: marque as pastorais e agradeça quem aparece";
    case "Mobilizar para a caridade":
      return "Fechamento: o que doar, onde entregar e até quando";
  }
}

export function gerarIdeias(tempo: Tempo, formato: Formato, objetivo: Objetivo, semente = 0) {
  const temas = temaPorTempo[tempo];
  const out: { titulo: string; roteiro: string[] }[] = [];
  for (let i = 0; i < 3; i++) {
    const tema = temas[(semente + i) % temas.length];
    out.push(moldePorFormato[formato](tema, objetivo));
  }
  return out;
}

// ---------------- Desafios ----------------
export type Desafio = { id: string; area: "Fotografia" | "Design" | "Audiovisual" | "Escrita"; titulo: string; instrucao: string; nivel: "Iniciante" | "Intermediário" };

export const desafios: Desafio[] = [
  { id: "f1", area: "Fotografia", titulo: "Só as mãos", instrucao: "Conte uma Missa inteira em 6 fotos que mostrem apenas mãos: quem lê, quem reza, quem serve, quem acolhe.", nivel: "Iniciante" },
  { id: "f2", area: "Fotografia", titulo: "Uma janela de luz", instrucao: "Encontre um ponto de luz natural na igreja (porta, janela, vitral) e faça um retrato usando só essa luz.", nivel: "Intermediário" },
  { id: "f3", area: "Fotografia", titulo: "Regra dos terços na prática", instrucao: "Ative a grade da câmera e faça 10 fotos com o assunto principal sobre uma das linhas, nunca no centro.", nivel: "Iniciante" },
  { id: "f4", area: "Fotografia", titulo: "A mesma cena, três distâncias", instrucao: "Fotografe o altar em plano geral, plano médio e detalhe. Compare qual conta melhor a história.", nivel: "Iniciante" },
  { id: "f5", area: "Fotografia", titulo: "Rostos da assembleia", instrucao: "Com autorização, faça 5 retratos de pessoas que rezam — sem pose, sem flash, com respeito.", nivel: "Intermediário" },
  { id: "d1", area: "Design", titulo: "Cartaz com duas fontes", instrucao: "Refaça o último cartaz da paróquia usando só duas fontes e uma cor de destaque. Compare a leitura a 3 metros.", nivel: "Iniciante" },
  { id: "d2", area: "Design", titulo: "Hierarquia em 3 segundos", instrucao: "Crie um aviso em que alguém entenda o quê, quando e onde em três segundos. Teste com alguém da equipe.", nivel: "Iniciante" },
  { id: "d3", area: "Design", titulo: "Paleta do tempo litúrgico", instrucao: "Monte uma paleta de 4 cores para o tempo litúrgico atual e aplique em um post e um Stories.", nivel: "Intermediário" },
  { id: "d4", area: "Design", titulo: "Sem foto de banco de imagem", instrucao: "Faça uma arte usando somente uma fotografia feita por você na comunidade.", nivel: "Iniciante" },
  { id: "a1", area: "Audiovisual", titulo: "Reels sem rosto", instrucao: "Grave um Reels de 20 segundos sobre a preparação da Missa mostrando apenas objetos e movimentos.", nivel: "Iniciante" },
  { id: "a2", area: "Audiovisual", titulo: "Áudio limpo", instrucao: "Grave o mesmo depoimento com o microfone do celular a 1 metro e a 20 cm. Ouça com fone e anote a diferença.", nivel: "Iniciante" },
  { id: "a3", area: "Audiovisual", titulo: "Cinco planos", instrucao: "Conte uma ação simples (acender o círio, abrir a igreja) em cinco planos diferentes, sem narração.", nivel: "Intermediário" },
  { id: "a4", area: "Audiovisual", titulo: "Câmera parada", instrucao: "Grave um vídeo inteiro sem mexer a câmera: deixe as pessoas entrarem e saírem do quadro.", nivel: "Intermediário" },
  { id: "e1", area: "Escrita", titulo: "Legenda em 3 linhas", instrucao: "Escreva a legenda do próximo post em no máximo três linhas, sem perder a informação essencial.", nivel: "Iniciante" },
  { id: "e2", area: "Escrita", titulo: "Notícia com 5 perguntas", instrucao: "Escreva a notícia de um evento respondendo: o quê, quem, quando, onde e por quê — nessa ordem.", nivel: "Iniciante" },
];
