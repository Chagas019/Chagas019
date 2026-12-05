export type Aparelho = "iphone" | "android-top" | "android-intermediario" | "basico";
export type Ambiente = "igreja-pouca-luz" | "igreja-iluminada" | "externo-dia" | "externo-noite" | "contraluz";
export type Objetivo = "liturgia" | "retrato" | "grupo" | "detalhe" | "movimento" | "video";

export const APARELHOS: { id: Aparelho; nome: string; desc: string }[] = [
  { id: "iphone", nome: "iPhone", desc: "Modelos recentes, com modo Noite" },
  { id: "android-top", nome: "Android topo de linha", desc: "Com modo Pro e teleobjetiva" },
  { id: "android-intermediario", nome: "Android intermediário", desc: "Modo Pro simples, uma ou duas lentes" },
  { id: "basico", nome: "Celular básico", desc: "Só modo automático" },
];

export const AMBIENTES: { id: Ambiente; nome: string; desc: string }[] = [
  { id: "igreja-pouca-luz", nome: "Igreja com pouca luz", desc: "Missa à noite, lâmpadas amareladas" },
  { id: "igreja-iluminada", nome: "Igreja bem iluminada", desc: "Dia claro ou boa iluminação de LED" },
  { id: "externo-dia", nome: "Ao ar livre, de dia", desc: "Pátio, rua, praça" },
  { id: "externo-noite", nome: "Ao ar livre, à noite", desc: "Procissão luminosa, quermesse" },
  { id: "contraluz", nome: "Contraluz / vitral", desc: "Pessoa na frente de janela, porta ou vitral" },
];

export const OBJETIVOS: { id: Objetivo; nome: string; desc: string }[] = [
  { id: "liturgia", nome: "Celebração", desc: "Altar, presbitério, assembleia" },
  { id: "retrato", nome: "Retrato", desc: "Uma pessoa, entrevista, perfil" },
  { id: "grupo", nome: "Foto de grupo", desc: "Pastorais, crismandos, equipe" },
  { id: "detalhe", nome: "Detalhe", desc: "Mãos, cálice, imagem, flores" },
  { id: "movimento", nome: "Movimento", desc: "Procissão, crianças, entrada" },
  { id: "video", nome: "Vídeo", desc: "Reels, cobertura, depoimento" },
];

export type Ajuste = { rotulo: string; valor: string; porque: string };
export type Recomendacao = { modo: string; ajustes: Ajuste[]; evite: string[]; pastoral: string[] };

const POUCA_LUZ: Ambiente[] = ["igreja-pouca-luz", "externo-noite"];

export function recomendar(ap: Aparelho, amb: Ambiente, obj: Objetivo): Recomendacao {
  const escuro = POUCA_LUZ.includes(amb);
  const manual = ap === "android-top" || ap === "android-intermediario";
  const video = obj === "video";
  const ajustes: Ajuste[] = [];
  const evite: string[] = [];

  // Modo
  let modo: string;
  if (video) {
    modo = manual ? "Câmera em modo Vídeo Pro (ou Vídeo, com exposição travada)" : "Câmera em modo Vídeo, com foco e exposição travados";
  } else if (ap === "iphone") {
    modo = escuro && obj !== "movimento" ? "App Câmera em Foto, deixando o modo Noite agir com o celular apoiado" : "App Câmera em Foto; para controle manual, use um app com modo Pro (ex.: câmera do Lightroom Mobile)";
  } else if (manual) {
    modo = escuro || amb === "contraluz" ? "Modo Pro (manual)" : "Modo Foto automático, com toque para foco e ajuste de exposição";
  } else {
    modo = "Modo automático, travando foco e exposição com um toque longo na tela";
  }

  // Velocidade
  const velMin = obj === "movimento" ? (escuro ? "1/125 s" : "1/250 s ou mais rápido") : obj === "retrato" || obj === "liturgia" || obj === "grupo" ? "1/60 s a 1/125 s" : "1/60 s";
  if (video) {
    ajustes.push({ rotulo: "Resolução e quadros", valor: escuro ? "1080p a 30 qps" : "1080p ou 4K a 30 qps", porque: "30 quadros por segundo dão mais luz por quadro do que 60; em pouca luz, 60 qps escurece e granula a imagem." });
    ajustes.push({ rotulo: "Obturador (vídeo)", valor: "1/60 s", porque: "A rede elétrica no Brasil é de 60 Hz: 1/60 (ou 1/120) evita a cintilação das lâmpadas e mantém o movimento natural." });
  } else if (manual || ap === "iphone") {
    ajustes.push({ rotulo: "Velocidade do obturador", valor: velMin, porque: obj === "movimento" ? "Congela passos, gestos e crianças em movimento." : "Abaixo de 1/60 s o tremor da mão e pequenos gestos aparecem como borrão." });
  }

  // ISO
  const isoMax = ap === "basico" || ap === "android-intermediario" ? "800" : "1600";
  if (escuro) ajustes.push({ rotulo: "ISO", valor: `o menor possível, até ${isoMax}`, porque: "ISO alto clareia, mas cria ruído. Em sensores pequenos, o ruído aparece cedo; prefira apoiar o celular e manter a velocidade mínima." });
  else if (amb === "igreja-iluminada") ajustes.push({ rotulo: "ISO", valor: "100 a 400", porque: "Há luz suficiente para manter a imagem limpa e ainda congelar gestos." });
  else ajustes.push({ rotulo: "ISO", valor: "automático (normalmente 50–100)", porque: "Com luz do dia, o automático acerta; o trabalho está na composição e na exposição." });

  // Balanço de branco
  if (amb === "igreja-pouca-luz") ajustes.push({ rotulo: "Balanço de branco", valor: "3200–3800 K (ou predefinição Tungstênio/Incandescente)", porque: "Lâmpadas amarelas deixam a pele alaranjada; fixar o branco mantém a cor igual em toda a sequência." });
  else if (amb === "igreja-iluminada") ajustes.push({ rotulo: "Balanço de branco", valor: "4500–5500 K ou automático", porque: "Com LED branco, o automático costuma acertar; fixe se notar variação entre fotos." });
  else if (amb === "externo-noite") ajustes.push({ rotulo: "Balanço de branco", valor: "3500–4200 K", porque: "Mantém o clima das velas e da iluminação pública sem deixar tudo laranja." });
  else ajustes.push({ rotulo: "Balanço de branco", valor: "automático ou Luz do dia (≈5500 K)", porque: "A luz natural é a referência; só mude se o céu ou as paredes puxarem a cor." });

  // Exposição e foco
  if (amb === "contraluz") {
    ajustes.push({ rotulo: "Exposição", valor: "toque no rosto e reduza levemente a exposição; HDR ligado", porque: "Em contraluz o celular tende a estourar o vitral ou escurecer a pessoa. O HDR combina as duas exposições." });
  } else {
    ajustes.push({ rotulo: "Foco e exposição", valor: "toque longo no assunto para travar (AE/AF)", porque: "Evita que a câmera mude o brilho a cada movimento de vela, túnica branca ou telão." });
  }

  // Lente
  if (obj === "retrato" || obj === "detalhe") {
    ajustes.push({ rotulo: "Lente", valor: ap === "basico" ? "aproxime-se fisicamente; evite o zoom digital" : "teleobjetiva (2x/3x) se houver; senão aproxime-se", porque: "Distâncias focais maiores achatam menos o rosto e isolam o detalhe com fundo mais limpo." });
  } else if (obj === "grupo") {
    ajustes.push({ rotulo: "Lente", valor: "principal (1x); ultra-angular só se faltar espaço", porque: "A ultra-angular distorce quem está nas pontas da foto." });
  } else if (obj === "liturgia") {
    ajustes.push({ rotulo: "Lente", valor: ap === "android-top" || ap === "iphone" ? "teleobjetiva de um ponto fixo, discreto" : "principal (1x), de um ponto fixo combinado antes", porque: "Permite registrar o altar sem se aproximar do presbitério." });
  }

  // Formato
  if (!video) ajustes.push({ rotulo: "Formato", valor: ap === "basico" ? "JPEG na maior qualidade" : "HEIF/JPEG; RAW só se você for editar", porque: "RAW guarda mais informação, mas ocupa muito espaço e exige edição de todas as fotos." });

  // Evite
  evite.push("Flash — ofusca, distrai a assembleia e achata a luz do ambiente.");
  if (escuro && obj === "movimento") evite.push("Modo Noite com assuntos em movimento: o tempo de captura longo gera borrões.");
  if (escuro) evite.push("Zoom digital em pouca luz: soma ruído e perda de nitidez.");
  if (amb === "contraluz") evite.push("Medir a luz pelo vitral: a pessoa vira silhueta (a menos que essa seja a intenção).");
  if (obj === "grupo") evite.push("Grupo contra o sol forte do meio-dia: olhos fechados e sombras duras. Procure sombra aberta.");
  if (video) evite.push("Deixar exposição e foco no automático durante a gravação: o brilho 'respira' e o foco passeia.");

  const pastoral = [
    "Combine antes com o padre e a equipe de liturgia onde você pode ficar.",
    "Na Consagração, fique imóvel e em silêncio; se não for essencial, não fotografe.",
    "Silencie o celular e, onde a lei permitir, o som do obturador.",
  ];
  if (obj === "retrato" || obj === "grupo") pastoral.push("Peça autorização para publicar; com menores de idade, só com autorização dos responsáveis.");

  return { modo, ajustes, evite, pastoral };
}
