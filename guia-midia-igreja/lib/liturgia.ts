/**
 * Calendário litúrgico — Rito Romano, com o calendário próprio do Brasil.
 *
 * Base: Normas Universais sobre o Ano Litúrgico e o Calendário (NUALC, 1969),
 * Tabela de precedência dos dias litúrgicos e as transferências aprovadas
 * para o Brasil (Epifania, Ascensão, São Pedro e São Paulo, Assunção e
 * Todos os Santos celebrados no domingo).
 *
 * É um cálculo: o documento de referência de cada ano é o Diretório da
 * Liturgia e da Organização da Igreja no Brasil, publicado pela CNBB.
 * Os dias marcados com `confira` têm coincidências que pedem essa consulta.
 */

export type CorLiturgica = "verde" | "roxo" | "branco" | "vermelho" | "rosa" | "preto";
export type Grau =
  | "Tríduo Pascal"
  | "Solenidade"
  | "Festa"
  | "Memória"
  | "Memória facultativa"
  | "Comemoração"
  | "Domingo"
  | "Féria";
export type Tempo = "Advento" | "Natal" | "Quaresma" | "Tríduo Pascal" | "Páscoa" | "Tempo Comum";

export type Celebracao = {
  nome: string;
  grau: Grau;
  cor: CorLiturgica;
  corAlternativa?: CorLiturgica;
  confira?: boolean;
  nota?: string;
};

export type DiaLiturgico = {
  iso: string;
  tempo: Tempo;
  semana: string;
  principal: Celebracao;
  outras: Celebracao[];
};

// ---------- datas em UTC (sem fuso) ----------
const DIA = 86_400_000;
export const d = (y: number, m: number, day: number) => new Date(Date.UTC(y, m - 1, day));
const add = (date: Date, n: number) => new Date(date.getTime() + n * DIA);
const dow = (date: Date) => date.getUTCDay();
export const iso = (date: Date) => date.toISOString().slice(0, 10);
const diff = (a: Date, b: Date) => Math.round((a.getTime() - b.getTime()) / DIA);
const domingoAteOuDepois = (date: Date) => add(date, (7 - dow(date)) % 7);
const domingoAnteriorOuIgual = (date: Date) => add(date, -dow(date));

/** Páscoa — algoritmo de Meeus/Jones/Butcher (calendário gregoriano). */
export function pascoa(y: number) {
  const a = y % 19;
  const b = Math.floor(y / 100);
  const c = y % 100;
  const dd = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - dd - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return d(y, month, day);
}

export function primeiroDomingoAdvento(y: number) {
  const natal = d(y, 12, 25);
  const quarto = add(natal, -(dow(natal) === 0 ? 7 : dow(natal)));
  return add(quarto, -21);
}

/** Epifania no Brasil: domingo entre 2 e 8 de janeiro. */
export function epifania(y: number) {
  return domingoAteOuDepois(d(y, 1, 2));
}

/** Batismo do Senhor: domingo após a Epifania; se a Epifania cair em 7 ou 8, segunda-feira. */
export function batismo(y: number) {
  const ep = epifania(y);
  return ep.getUTCDate() >= 7 ? add(ep, 1) : add(ep, 7);
}

const ORD = ["", "1º", "2º", "3º", "4º", "5º", "6º", "7º", "8º", "9º", "10º", "11º", "12º", "13º", "14º", "15º", "16º", "17º", "18º", "19º", "20º", "21º", "22º", "23º", "24º", "25º", "26º", "27º", "28º", "29º", "30º", "31º", "32º", "33º", "34º"];
const ORDF = (n: number) => (ORD[n] ?? `${n}º`).replace("º", "ª");

// ---------- santoral (calendário romano geral + próprio do Brasil) ----------
type Fixa = [mes: number, dia: number, nome: string, grau: "S" | "F" | "FS" | "M" | "MF", cor: CorLiturgica];
// FS = festa do Senhor (substitui domingo do Tempo Comum)

const FIXAS: Fixa[] = [
  [1, 1, "Santa Maria, Mãe de Deus", "S", "branco"],
  [1, 2, "São Basílio Magno e São Gregório Nazianzeno", "M", "branco"],
  [1, 3, "Santíssimo Nome de Jesus", "MF", "branco"],
  [1, 17, "Santo Antão", "M", "branco"],
  [1, 20, "São Sebastião", "MF", "vermelho"],
  [1, 21, "Santa Inês", "M", "vermelho"],
  [1, 24, "São Francisco de Sales", "M", "branco"],
  [1, 25, "Conversão de São Paulo", "F", "branco"],
  [1, 26, "São Timóteo e São Tito", "M", "branco"],
  [1, 28, "São Tomás de Aquino", "M", "branco"],
  [1, 31, "São João Bosco", "M", "branco"],
  [2, 2, "Apresentação do Senhor", "FS", "branco"],
  [2, 3, "São Brás", "MF", "vermelho"],
  [2, 5, "Santa Águeda", "M", "vermelho"],
  [2, 6, "São Paulo Miki e companheiros", "M", "vermelho"],
  [2, 8, "Santa Josefina Bakhita", "MF", "branco"],
  [2, 10, "Santa Escolástica", "M", "branco"],
  [2, 11, "Nossa Senhora de Lourdes", "MF", "branco"],
  [2, 14, "São Cirilo e São Metódio", "M", "branco"],
  [2, 22, "Cátedra de São Pedro", "F", "branco"],
  [2, 23, "São Policarpo", "M", "vermelho"],
  [3, 7, "Santa Perpétua e Santa Felicidade", "M", "vermelho"],
  [3, 19, "São José, esposo da Virgem Maria", "S", "branco"],
  [3, 25, "Anunciação do Senhor", "S", "branco"],
  [4, 7, "São João Batista de La Salle", "M", "branco"],
  [4, 11, "Santo Estanislau", "M", "vermelho"],
  [4, 25, "São Marcos, evangelista", "F", "vermelho"],
  [4, 29, "Santa Catarina de Sena", "M", "branco"],
  [5, 1, "São José Operário", "MF", "branco"],
  [5, 2, "Santo Atanásio", "M", "branco"],
  [5, 3, "São Filipe e São Tiago, apóstolos", "F", "vermelho"],
  [5, 13, "Nossa Senhora de Fátima", "MF", "branco"],
  [5, 14, "São Matias, apóstolo", "F", "vermelho"],
  [5, 22, "Santa Rita de Cássia", "MF", "branco"],
  [5, 26, "São Filipe Néri", "M", "branco"],
  [5, 31, "Visitação de Nossa Senhora", "F", "branco"],
  [6, 1, "São Justino", "M", "vermelho"],
  [6, 3, "São Carlos Lwanga e companheiros", "M", "vermelho"],
  [6, 5, "São Bonifácio", "M", "vermelho"],
  [6, 9, "São José de Anchieta", "MF", "branco"],
  [6, 11, "São Barnabé, apóstolo", "M", "vermelho"],
  [6, 13, "Santo Antônio de Pádua", "M", "branco"],
  [6, 21, "São Luís Gonzaga", "M", "branco"],
  [6, 24, "Natividade de São João Batista", "S", "branco"],
  [6, 28, "Santo Irineu", "M", "vermelho"],
  [6, 30, "Primeiros mártires da Igreja de Roma", "MF", "vermelho"],
  [7, 3, "São Tomé, apóstolo", "F", "vermelho"],
  [7, 11, "São Bento", "M", "branco"],
  [7, 15, "São Boaventura", "M", "branco"],
  [7, 16, "Nossa Senhora do Carmo", "MF", "branco"],
  [7, 22, "Santa Maria Madalena", "F", "branco"],
  [7, 25, "São Tiago, apóstolo", "F", "vermelho"],
  [7, 26, "São Joaquim e Sant'Ana", "M", "branco"],
  [7, 29, "Santa Marta, Santa Maria e São Lázaro", "M", "branco"],
  [7, 31, "Santo Inácio de Loyola", "M", "branco"],
  [8, 1, "Santo Afonso Maria de Ligório", "M", "branco"],
  [8, 4, "São João Maria Vianney", "M", "branco"],
  [8, 6, "Transfiguração do Senhor", "FS", "branco"],
  [8, 8, "São Domingos", "M", "branco"],
  [8, 10, "São Lourenço", "F", "vermelho"],
  [8, 11, "Santa Clara", "M", "branco"],
  [8, 14, "São Maximiliano Maria Kolbe", "M", "vermelho"],
  [8, 20, "São Bernardo", "M", "branco"],
  [8, 21, "São Pio X", "M", "branco"],
  [8, 22, "Nossa Senhora Rainha", "M", "branco"],
  [8, 24, "São Bartolomeu, apóstolo", "F", "vermelho"],
  [8, 27, "Santa Mônica", "M", "branco"],
  [8, 28, "Santo Agostinho", "M", "branco"],
  [8, 29, "Martírio de São João Batista", "M", "vermelho"],
  [9, 3, "São Gregório Magno", "M", "branco"],
  [9, 8, "Natividade de Nossa Senhora", "F", "branco"],
  [9, 13, "São João Crisóstomo", "M", "branco"],
  [9, 14, "Exaltação da Santa Cruz", "FS", "vermelho"],
  [9, 15, "Nossa Senhora das Dores", "M", "branco"],
  [9, 16, "São Cornélio e São Cipriano", "M", "vermelho"],
  [9, 20, "Santo André Kim e companheiros", "M", "vermelho"],
  [9, 21, "São Mateus, apóstolo e evangelista", "F", "vermelho"],
  [9, 23, "São Pio de Pietrelcina", "M", "branco"],
  [9, 26, "São Cosme e São Damião", "MF", "vermelho"],
  [9, 27, "São Vicente de Paulo", "M", "branco"],
  [9, 29, "São Miguel, São Gabriel e São Rafael, arcanjos", "F", "branco"],
  [9, 30, "São Jerônimo", "M", "branco"],
  [10, 1, "Santa Teresinha do Menino Jesus", "M", "branco"],
  [10, 2, "Santos Anjos da Guarda", "M", "branco"],
  [10, 4, "São Francisco de Assis", "M", "branco"],
  [10, 7, "Nossa Senhora do Rosário", "M", "branco"],
  [10, 12, "Nossa Senhora da Conceição Aparecida, padroeira do Brasil", "S", "branco"],
  [10, 15, "Santa Teresa de Jesus", "M", "branco"],
  [10, 17, "Santo Inácio de Antioquia", "M", "vermelho"],
  [10, 18, "São Lucas, evangelista", "F", "vermelho"],
  [10, 22, "São João Paulo II", "MF", "branco"],
  [10, 25, "Santo Antônio de Sant'Ana Galvão", "M", "branco"],
  [10, 28, "São Simão e São Judas, apóstolos", "F", "vermelho"],
  [11, 4, "São Carlos Borromeu", "M", "branco"],
  [11, 9, "Dedicação da Basílica do Latrão", "FS", "branco"],
  [11, 10, "São Leão Magno", "M", "branco"],
  [11, 11, "São Martinho de Tours", "M", "branco"],
  [11, 12, "São Josafá", "M", "vermelho"],
  [11, 17, "Santa Isabel da Hungria", "M", "branco"],
  [11, 21, "Apresentação de Nossa Senhora", "M", "branco"],
  [11, 22, "Santa Cecília", "M", "vermelho"],
  [11, 24, "Santo André Dung-Lac e companheiros", "M", "vermelho"],
  [11, 30, "Santo André, apóstolo", "F", "vermelho"],
  [12, 3, "São Francisco Xavier", "M", "branco"],
  [12, 7, "Santo Ambrósio", "M", "branco"],
  [12, 8, "Imaculada Conceição de Nossa Senhora", "S", "branco"],
  [12, 9, "São Juan Diego", "MF", "branco"],
  [12, 12, "Nossa Senhora de Guadalupe", "F", "branco"],
  [12, 13, "Santa Luzia", "M", "vermelho"],
  [12, 14, "São João da Cruz", "M", "branco"],
  [12, 26, "Santo Estêvão, primeiro mártir", "F", "vermelho"],
  [12, 27, "São João, apóstolo e evangelista", "F", "branco"],
  [12, 28, "Santos Inocentes, mártires", "F", "vermelho"],
];

// Ranking (menor = maior precedência), adaptado da Tabela dos dias litúrgicos.
const RANK: Record<string, number> = { S: 3, FS: 5, F: 7, M: 10, MF: 12 };
const GRAU: Record<string, Grau> = { S: "Solenidade", FS: "Festa", F: "Festa", M: "Memória", MF: "Memória facultativa" };

type Entrada = Celebracao & { rank: number; senhor?: boolean };

type Base = { tempo: Tempo; semana: string; dia: Entrada };

function baseDoDia(date: Date): Base {
  const y = date.getUTCFullYear();
  const E = pascoa(y);
  const cinzas = add(E, -46);
  const pentecostes = add(E, 49);
  const adv1 = primeiroDomingoAdvento(y);
  const bat = batismo(y);
  const domingo = dow(date) === 0;
  const offE = diff(date, E);
  const nomeDia = date.toLocaleDateString("pt-BR", { weekday: "long", timeZone: "UTC" });

  // Tempo do Natal (fim do ano civil) e Advento
  if (date >= d(y, 12, 25)) {
    return { tempo: "Natal", semana: "Oitava do Natal", dia: { nome: `${cap(nomeDia)} da Oitava do Natal`, grau: "Féria", cor: "branco", rank: 9 } };
  }
  if (date >= adv1) {
    const sem = Math.floor(diff(date, adv1) / 7) + 1;
    if (domingo) {
      return { tempo: "Advento", semana: `${ORDF(sem)} semana do Advento`, dia: { nome: `${ORD[sem]} Domingo do Advento`, grau: "Domingo", cor: sem === 3 ? "rosa" : "roxo", corAlternativa: sem === 3 ? "roxo" : undefined, rank: 2 } };
    }
    const fim = date >= d(y, 12, 17);
    return { tempo: "Advento", semana: `${ORDF(sem)} semana do Advento`, dia: { nome: `${cap(nomeDia)} da ${ORDF(sem)} semana do Advento`, grau: "Féria", cor: "roxo", rank: fim ? 9 : 13 } };
  }
  // Tempo do Natal (início do ano civil)
  if (date <= bat) {
    return { tempo: "Natal", semana: "Tempo do Natal", dia: { nome: `${cap(nomeDia)} do Tempo do Natal`, grau: domingo ? "Domingo" : "Féria", cor: "branco", rank: domingo ? 6 : 13 } };
  }
  // Quaresma, Semana Santa e Tríduo
  if (date >= cinzas && offE < 0) {
    if (offE === -46) return { tempo: "Quaresma", semana: "Início da Quaresma", dia: { nome: "Quarta-feira de Cinzas", grau: "Féria", cor: "roxo", rank: 2 } };
    if (offE === -3) return { tempo: "Tríduo Pascal", semana: "Semana Santa", dia: { nome: "Quinta-feira Santa — Missa da Ceia do Senhor", grau: "Tríduo Pascal", cor: "branco", rank: 1, nota: "Pela manhã, Missa do Crisma (branco). O Tríduo começa à tarde, com a Ceia do Senhor." } };
    if (offE === -2) return { tempo: "Tríduo Pascal", semana: "Semana Santa", dia: { nome: "Sexta-feira da Paixão do Senhor", grau: "Tríduo Pascal", cor: "vermelho", rank: 1, nota: "Não há celebração da Missa neste dia." } };
    if (offE === -1) return { tempo: "Tríduo Pascal", semana: "Semana Santa", dia: { nome: "Sábado Santo — Vigília Pascal à noite", grau: "Tríduo Pascal", cor: "branco", rank: 1, nota: "Durante o dia, a Igreja permanece junto ao sepulcro. A Vigília Pascal usa branco." } };
    if (offE === -7) return { tempo: "Quaresma", semana: "Semana Santa", dia: { nome: "Domingo de Ramos e da Paixão do Senhor", grau: "Domingo", cor: "vermelho", rank: 2 } };
    if (offE > -7) return { tempo: "Quaresma", semana: "Semana Santa", dia: { nome: `${cap(nomeDia)} da Semana Santa`, grau: "Féria", cor: "roxo", rank: 2 } };
    const q1 = add(cinzas, 4);
    if (date < q1) return { tempo: "Quaresma", semana: "Depois das Cinzas", dia: { nome: `${cap(nomeDia)} depois das Cinzas`, grau: "Féria", cor: "roxo", rank: 9 } };
    const sem = Math.floor(diff(date, q1) / 7) + 1;
    if (domingo) return { tempo: "Quaresma", semana: `${ORDF(sem)} semana da Quaresma`, dia: { nome: `${ORD[sem]} Domingo da Quaresma`, grau: "Domingo", cor: sem === 4 ? "rosa" : "roxo", corAlternativa: sem === 4 ? "roxo" : undefined, rank: 2 } };
    return { tempo: "Quaresma", semana: `${ORDF(sem)} semana da Quaresma`, dia: { nome: `${cap(nomeDia)} da ${ORDF(sem)} semana da Quaresma`, grau: "Féria", cor: "roxo", rank: 9 } };
  }
  // Tempo Pascal
  if (offE >= 0 && date <= pentecostes) {
    if (offE === 0) return { tempo: "Páscoa", semana: "Oitava da Páscoa", dia: { nome: "Domingo da Páscoa na Ressurreição do Senhor", grau: "Solenidade", cor: "branco", rank: 1 } };
    if (offE < 7) return { tempo: "Páscoa", semana: "Oitava da Páscoa", dia: { nome: `${cap(nomeDia)} da Oitava da Páscoa`, grau: "Solenidade", cor: "branco", rank: 2 } };
    if (offE === 7) return { tempo: "Páscoa", semana: "2ª semana da Páscoa", dia: { nome: "2º Domingo da Páscoa — Domingo da Divina Misericórdia", grau: "Domingo", cor: "branco", rank: 2 } };
    if (offE === 42) return { tempo: "Páscoa", semana: "7ª semana da Páscoa", dia: { nome: "Ascensão do Senhor", grau: "Solenidade", cor: "branco", rank: 2, nota: "No Brasil, a Ascensão é celebrada no domingo (7º domingo da Páscoa)." } };
    if (offE === 49) return { tempo: "Páscoa", semana: "Pentecostes", dia: { nome: "Domingo de Pentecostes", grau: "Solenidade", cor: "vermelho", rank: 2 } };
    const sem = Math.floor(offE / 7) + 1;
    if (domingo) return { tempo: "Páscoa", semana: `${ORDF(sem)} semana da Páscoa`, dia: { nome: `${ORD[sem]} Domingo da Páscoa`, grau: "Domingo", cor: "branco", rank: 2 } };
    return { tempo: "Páscoa", semana: `${ORDF(sem)} semana da Páscoa`, dia: { nome: `${cap(nomeDia)} da ${ORDF(sem)} semana da Páscoa`, grau: "Féria", cor: "branco", rank: 13 } };
  }
  // Tempo Comum
  let sem: number;
  if (date < cinzas) {
    sem = Math.floor(diff(domingoAnteriorOuIgual(date), domingoAnteriorOuIgual(bat)) / 7) + 1;
  } else {
    sem = 35 - Math.round(diff(adv1, domingoAnteriorOuIgual(date)) / 7);
  }
  if (domingo) return { tempo: "Tempo Comum", semana: `${ORDF(sem)} semana do Tempo Comum`, dia: { nome: `${ORD[sem]} Domingo do Tempo Comum`, grau: "Domingo", cor: "verde", rank: 6 } };
  return { tempo: "Tempo Comum", semana: `${ORDF(sem)} semana do Tempo Comum`, dia: { nome: `${cap(nomeDia)} da ${ORDF(sem)} semana do Tempo Comum`, grau: "Féria", cor: "verde", rank: 13 } };
}

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function entradasDoAno(y: number): Map<string, Entrada[]> {
  const mapa = new Map<string, Entrada[]>();
  const put = (date: Date, e: Entrada) => {
    const k = iso(date);
    mapa.set(k, [...(mapa.get(k) ?? []), e]);
  };
  const E = pascoa(y);
  const adv1 = primeiroDomingoAdvento(y);

  // Móveis
  put(epifania(y), { nome: "Epifania do Senhor", grau: "Solenidade", cor: "branco", rank: 2, nota: "No Brasil, celebrada no domingo entre 2 e 8 de janeiro." });
  put(batismo(y), { nome: "Batismo do Senhor", grau: "Festa", cor: "branco", rank: 5, senhor: true });
  put(add(E, 56), { nome: "Santíssima Trindade", grau: "Solenidade", cor: "branco", rank: 3 });
  put(add(E, 60), { nome: "Santíssimo Corpo e Sangue de Cristo (Corpus Christi)", grau: "Solenidade", cor: "branco", rank: 3 });
  put(add(E, 68), { nome: "Sagrado Coração de Jesus", grau: "Solenidade", cor: "branco", rank: 3 });
  put(add(E, 69), { nome: "Imaculado Coração de Maria", grau: "Memória", cor: "branco", rank: 10 });
  put(add(E, 50), { nome: "Bem-aventurada Virgem Maria, Mãe da Igreja", grau: "Memória", cor: "branco", rank: 10 });
  put(add(adv1, -7), { nome: "Nosso Senhor Jesus Cristo, Rei do Universo", grau: "Solenidade", cor: "branco", rank: 3 });
  // Sagrada Família: domingo na oitava do Natal; se não houver, 30 de dezembro
  const natal = d(y, 12, 25);
  const sf = dow(natal) === 0 ? d(y, 12, 30) : domingoAteOuDepois(add(natal, 1));
  put(sf, { nome: "Sagrada Família de Jesus, Maria e José", grau: "Festa", cor: "branco", rank: 5, senhor: true });
  put(natal, { nome: "Natal do Senhor", grau: "Solenidade", cor: "branco", rank: 2 });

  // Transferidas para o domingo no Brasil
  const pp = domingoAteOuDepois(d(y, 6, 29));
  put(pp, { nome: "São Pedro e São Paulo, apóstolos", grau: "Solenidade", cor: "vermelho", rank: 3, nota: "No Brasil, transferida para o domingo." });
  const assuncao = domingoAteOuDepois(d(y, 8, 15));
  put(assuncao, { nome: "Assunção de Nossa Senhora", grau: "Solenidade", cor: "branco", rank: 3, nota: "No Brasil, transferida para o domingo." });
  const tds = domingoAteOuDepois(d(y, 11, 1));
  const coincide = iso(tds) === iso(d(y, 11, 2));
  put(tds, { nome: "Todos os Santos", grau: "Solenidade", cor: "branco", rank: 3, nota: "No Brasil, transferida para o domingo.", confira: coincide });
  put(coincide ? d(y, 11, 3) : d(y, 11, 2), {
    nome: "Comemoração de todos os fiéis defuntos",
    grau: "Solenidade",
    cor: "roxo",
    corAlternativa: "preto",
    rank: 3,
    confira: coincide,
    nota: coincide ? "Ano de coincidência com Todos os Santos: confirme a data no Diretório da Liturgia da CNBB." : undefined,
  });

  // Fixas, com transferências de solenidades impedidas
  for (const [m, dia, nome, g, cor] of FIXAS) {
    let date = d(y, m, dia);
    const e: Entrada = { nome, grau: GRAU[g], cor, rank: RANK[g], senhor: g === "FS" };
    if (g === "S") {
      const offE = diff(date, E);
      if (m === 3 && dia === 19 && offE >= -7 && offE <= 7) {
        date = add(E, -8); // São José na Semana Santa: antecipa para o sábado antes de Ramos
        e.nota = "Transferida: neste ano, 19 de março cai na Semana Santa ou na Oitava da Páscoa.";
        e.confira = true;
      } else if (m === 3 && dia === 25 && offE >= -7 && offE <= 7) {
        date = add(E, 8); // Anunciação: segunda-feira após o 2º domingo da Páscoa
        e.nota = "Transferida: neste ano, 25 de março cai na Semana Santa ou na Oitava da Páscoa.";
      } else if (m === 6 && dia === 24 && iso(add(E, 68)) === iso(date)) {
        date = d(y, 6, 23);
        e.nota = "Antecipada por coincidir com o Sagrado Coração de Jesus.";
        e.confira = true;
      } else {
        let guard = 0;
        while (baseDoDia(date).dia.rank <= 2 && guard++ < 10) {
          date = add(date, 1);
          e.nota = "Transferida por coincidir com um dia de maior precedência.";
        }
      }
    }
    put(date, e);
  }
  return mapa;
}

const cacheAno = new Map<number, Map<string, Entrada[]>>();
function entradas(y: number) {
  if (!cacheAno.has(y)) cacheAno.set(y, entradasDoAno(y));
  return cacheAno.get(y)!;
}

export function diaLiturgico(date: Date): DiaLiturgico {
  const base = baseDoDia(date);
  const lista = (entradas(date.getUTCFullYear()).get(iso(date)) ?? []).slice().sort((a, b) => a.rank - b.rank);
  const domingo = dow(date) === 0;
  const limpa = ({ rank: _r, senhor: _s, ...c }: Entrada): Celebracao => c;

  let principal: Entrada = base.dia;
  const outras: Celebracao[] = [];

  for (const e of lista) {
    // Festas que não são do Senhor não substituem domingos; memórias somem no domingo.
    if (domingo && e.rank >= 7) continue;
    if (domingo && e.rank === 5 && !e.senhor) continue;
    if (domingo && e.senhor && base.dia.rank <= 2) continue;

    if (e.rank < principal.rank) {
      if (e.rank <= 7) {
        principal = e;
      } else if (e.rank === 10) {
        // Memória obrigatória em dia comum vira a celebração do dia;
        // em férias privilegiadas (Quaresma, 17–24/12, Oitava do Natal) vira comemoração.
        principal = e;
      } else {
        outras.push(limpa(e)); // memória facultativa
      }
    } else if (principal.rank === 9 && e.rank >= 10) {
      outras.push({ ...limpa(e), grau: "Comemoração" });
    } else if (principal.rank === 10 && e.rank === 12) {
      continue; // memória facultativa cede à obrigatória
    } else if (principal.rank >= 13 && e.rank === 12) {
      outras.push(limpa(e));
    }
  }

  return { iso: iso(date), tempo: base.tempo, semana: base.semana, principal: limpa(principal), outras };
}

export function mesLiturgico(y: number, m: number) {
  const dias: DiaLiturgico[] = [];
  for (let day = 1; day <= 31; day++) {
    const date = d(y, m, day);
    if (date.getUTCMonth() !== m - 1) break;
    dias.push(diaLiturgico(date));
  }
  return dias;
}

export const CORES_LITURGICAS: Record<CorLiturgica, { hex: string; nome: string; sentido: string }> = {
  verde: { hex: "#2f7d3a", nome: "Verde", sentido: "Esperança e crescimento — Tempo Comum." },
  roxo: { hex: "#6a3d8f", nome: "Roxo", sentido: "Penitência, espera e conversão — Advento e Quaresma; também exéquias." },
  branco: { hex: "#f3f0df", nome: "Branco", sentido: "Alegria, luz e pureza — Natal, Páscoa, festas do Senhor, de Maria e de santos não mártires." },
  vermelho: { hex: "#b3261e", nome: "Vermelho", sentido: "Fogo do Espírito e sangue dos mártires — Paixão, Pentecostes, apóstolos e mártires." },
  rosa: { hex: "#d98ca8", nome: "Rosa", sentido: "Alegria na espera — pode ser usado no 3º domingo do Advento e no 4º da Quaresma." },
  preto: { hex: "#1a1a1a", nome: "Preto", sentido: "Pode ser usado nas Missas pelos fiéis defuntos, onde houver costume." },
};

export const ANO_LITURGICO_CICLO = (date: Date) => {
  // Ciclo dominical A/B/C: o ano litúrgico que começa no Advento de 2025 é o Ano A.
  const y = date.getUTCFullYear();
  const anoLit = date >= primeiroDomingoAdvento(y) ? y + 1 : y;
  return ["C", "A", "B"][anoLit % 3] as "A" | "B" | "C";
};
