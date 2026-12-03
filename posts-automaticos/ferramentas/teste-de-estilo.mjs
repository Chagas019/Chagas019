// teste-de-estilo.mjs: põe a capa feita ao lado das referências da pessoa e MEDE, item por item, o quanto bateu.
// É um espelho, não uma nota de aprovação: mostra onde a capa saiu do jeito das referências e o que ajustar primeiro.
// Tudo no seu computador, de graça. Usa o ler-referencia.mjs e o ler-texto.mjs (os dois nesta mesma pasta) e o sharp.
// (Este arquivo é igual no kit em português e no kit em inglês: na pasta "tools" ele fala inglês.)
//
// COMO USAR (no terminal, na pasta do projeto):
//   node ferramentas/teste-de-estilo.mjs posts/<slug>/arte/01.png estilo/referencias
//   node ferramentas/teste-de-estilo.mjs <capa.png> <ref1.png> <ref2.png> ... [--saida <pasta>]
//        a capa vem primeiro; depois a pasta das referências ou as imagens, uma por uma
//        --saida   onde gravar (padrão: posts/<slug>/conferir/ quando a capa está em posts/<slug>/arte/;
//                  senão, a pasta da capa)
//
// O QUE SAI:
//   teste-de-estilo.jpg    a folha: a capa (com moldura) ao lado das referências, as caixas do texto achado e a tabela
//   teste-de-estilo.md     a lista em linguagem de gente, com o que ajustar primeiro
//   teste-de-estilo.json   os números
//
// COMO JULGA CADA ITEM (sem número mágico): mede o item em cada referência e vê a faixa que as SUAS referências
// ocupam (do menor ao maior valor). Capa dentro da faixa (com uma folga pequena, a mesma para todo mundo) = "bate".
// Um pouco fora = "perto". Longe da faixa = "longe". Se o item não deu para medir na capa ou em menos de 2
// referências = "não medi" (aí é no olho). As cores comparam a capa com as cores das referências; as referências
// também são comparadas entre si, para você ver quanto elas mesmas variam.
//
// O QUE ELE NÃO VÊ (continua no olho): o assunto da foto, a classe exata da letra (serifa, grotesca, script), os
// elementos (selo, rabisco, moldura), a hierarquia fina. E ele erra quando o leitor de texto erra: confira as caixas
// desenhadas na folha antes de acreditar no item do título.
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const EN = basename(AQUI) === 'tools';
const T = (pt, en) => (EN ? en : pt);
const n1 = (v, c = 1) => (v === null || v === undefined ? '-' : EN ? Number(v).toFixed(c) : Number(v).toFixed(c).replace('.', ','));
const sair = (m) => { console.error(m); process.exit(1); };

const args = process.argv.slice(2);
const opcao = (k) => { const i = args.indexOf(k); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const saidaPedida = opcao(EN ? '--out' : '--saida') || opcao('--saida') || opcao('--out');
if (args.length < 2) sair(T('Uso: node ferramentas/teste-de-estilo.mjs <capa.png> <pasta das referências ou imagens...> [--saida <pasta>]', 'Usage: node tools/style-test.mjs <cover.png> <references folder or images...> [--out <folder>]'));

let sharp;
try { sharp = (await import('sharp')).default; } catch { sair(T('Falta o sharp. Na pasta do projeto, rode uma vez: npm install sharp', 'sharp is missing. In the project folder, run once: npm install sharp')); }
const arqLeitor = join(AQUI, EN ? 'read-reference.mjs' : 'ler-referencia.mjs');
if (!existsSync(arqLeitor)) sair(T(`Falta o ${arqLeitor} (copie do kit).`, `Missing ${arqLeitor} (copy it from the kit).`));
const { medirArquivo } = await import(pathToFileURL(arqLeitor).href);
if (!medirArquivo) sair(T('O ler-referencia.mjs desta pasta é antigo (não tem medirArquivo): copie o do kit novo.', 'The read-reference.mjs in this folder is old (no medirArquivo): copy the one from the new kit.'));

const EXT = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const capa = resolve(args[0]);
if (!existsSync(capa)) sair(T(`Não achei a capa: ${capa}`, `Cover not found: ${capa}`));
const refs = [];
for (const a of args.slice(1)) {
  const p = resolve(a);
  if (!existsSync(p)) sair(T(`Não achei: ${p}`, `Not found: ${p}`));
  if (statSync(p).isDirectory()) refs.push(...readdirSync(p).filter((f) => EXT.has(extname(f).toLowerCase()) && !/-(folha|sheet)\.jpg$/i.test(f)).sort().map((f) => join(p, f)));
  else refs.push(p);
}
const refsSemCapa = refs.filter((r) => resolve(r) !== capa);
if (refsSemCapa.length < 2) sair(T('Preciso de pelo menos 2 referências para ver a faixa delas.', 'I need at least 2 references to see their range.'));

// ---------------------------------------------------------------- medir
const medir = async (arq) => {
  const m = await medirArquivo(arq, { sharp });
  if (!m) sair(T(`Não consegui abrir ${arq}`, `Could not open ${arq}`));
  return m;
};
console.log(T('Medindo a capa e as referências...', 'Measuring the cover and the references...'));
const C = await medir(capa);
const R = [];
for (const r of refsSemCapa) R.push(await medir(r));

// ---------------------------------------------------------------- cor
const linear = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
function oklab(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), R0 = linear(r), G0 = linear(g), B0 = linear(b);
  const l = Math.cbrt(0.4122214708 * R0 + 0.5363325363 * G0 + 0.0514459929 * B0), m = Math.cbrt(0.2119034982 * R0 + 0.6806995451 * G0 + 0.1073969566 * B0), s = Math.cbrt(0.0883024619 * R0 + 0.2817188376 * G0 + 0.6299787005 * B0);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
const dE = (h1, h2) => { const a = oklab(h1), b = oklab(h2); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); };
const PERTO_COR = 0.1; // distância em OKLab em que duas cores ainda parecem a mesma família
// quanto da paleta de uma imagem cai perto de alguma cor de um conjunto de paletas
const cobertura = (pal, outras) => {
  const cores = outras.flat(), tot = pal.reduce((s, c) => s + c.parte, 0) || 1;
  return (pal.filter((c) => cores.some((o) => dE(c.hex, o.hex) < PERTO_COR)).reduce((s, c) => s + c.parte, 0) / tot) * 100;
};
const maisPerto = (hex, lista) => (lista.length ? Math.min(...lista.map((h) => dE(hex, h))) : null);

// ---------------------------------------------------------------- os itens
const tx = (m) => (m.r.texto?.medido ? m.r.texto : null);
// título com letra menor que 5% da largura: o leitor provavelmente perdeu a palavra grande; não entra na conta
const tit = (m) => { const t = tx(m); return t && t.titulo && t.titulo.medido !== false && t.titulo.altura_da_letra_pct_largura >= 5 ? t.titulo : null; };
const letra = (m) => { const t = tit(m); return t && t.letra && t.letra.medida !== false ? t.letra : null; };
const mg = (m) => tx(m)?.margem_do_texto || null;
const itens = [];
// numérico: v(m) dá o número ou null; folga: a menor diferença que conta; unid: como escrever
function numerico(id, prioridade, nome, v, { folga, unid = '', relativo = false, frase }) {
  const cv = v(C), rv = R.map(v).filter((x) => x !== null && x !== undefined && !Number.isNaN(x));
  const item = { id, prioridade, nome, capa: cv ?? null, referencias: rv, unid };
  if (cv === null || cv === undefined || rv.length < 2) { item.status = 'não medi'; item.frase = T(`${nome}: não medi (${cv === null || cv === undefined ? 'na capa' : 'em menos de 2 referências'}). Olhe na folha.`, `${nome}: not measured (${cv === null || cv === undefined ? 'on the cover' : 'in fewer than 2 references'}). Check the sheet.`); return itens.push(item); }
  // Com 5 referências ou mais, a mais alta e a mais baixa saem da faixa (uma referência fora do padrão, ou uma medida
  // errada, não pode alargar a faixa de todas). Com menos, valem todas.
  const ord = [...rv].sort((a, b) => a - b), usadas = ord.length >= 5 ? ord.slice(1, -1) : ord;
  const lo = usadas[0], hi = usadas[usadas.length - 1], med = ord[Math.floor(ord.length / 2)];
  item.faixa_sem_as_pontas = ord.length >= 5;
  const fora = cv < lo - folga ? lo - folga - cv : cv > hi + folga ? cv - (hi + folga) : 0;
  item.faixa = [lo, hi]; item.mediana = med;
  item.status = !fora ? 'bate' : fora <= Math.max(folga, (hi - lo) * 0.5) ? 'perto' : 'longe';
  item.distancia = fora;
  const faixaTxt = `${n1(lo)}${unid} ${T('a', 'to')} ${n1(hi)}${unid}${item.faixa_sem_as_pontas ? T(', sem a mais alta e a mais baixa', ', without the highest and the lowest') : ''}`;
  if (item.status === 'bate') item.frase = T(`${nome}: bate (capa ${n1(cv)}${unid}; suas referências ${faixaTxt}).`, `${nome}: matches (cover ${n1(cv)}${unid}; your references ${faixaTxt}).`);
  else {
    const maior = cv > hi;
    const quanto = relativo && med ? Math.round((Math.abs(cv - med) / med) * 100) : null;
    item.frase = frase(maior, quanto, `${T('capa', 'cover')} ${n1(cv)}${unid}; ${T('suas referências', 'your references')} ${faixaTxt}`);
  }
  itens.push(item);
}
function categoria(id, prioridade, nome, v, rotulo) {
  const cv = v(C), rv = R.map(v).filter((x) => x && x !== 'não medi');
  const item = { id, prioridade, nome, capa: cv ?? null, referencias: rv };
  if (!cv || cv === 'não medi' || rv.length < 2) { item.status = 'não medi'; item.frase = T(`${nome}: não medi. Olhe na folha.`, `${nome}: not measured. Check the sheet.`); return itens.push(item); }
  const conta = {}; rv.forEach((x) => { conta[x] = (conta[x] || 0) + 1; });
  const [maisComum, vezes] = Object.entries(conta).sort((a, b) => b[1] - a[1])[0];
  item.maioria = maisComum;
  item.status = conta[cv] >= vezes ? 'bate' : conta[cv] ? 'perto' : 'longe';
  const r = (x) => rotulo[x] || x;
  item.frase = item.status === 'bate' ? T(`${nome}: bate (${r(cv)}, como em ${vezes} de ${rv.length} referências).`, `${nome}: matches (${r(cv)}, like ${vezes} of ${rv.length} references).`)
    : T(`${nome}: a capa está ${r(cv)}; nas suas referências ${vezes} de ${rv.length} são ${r(maisComum)}.`, `${nome}: the cover is ${r(cv)}; in your references ${vezes} of ${rv.length} are ${r(maisComum)}.`);
  itens.push(item);
}

// 1. o título
numerico('titulo_tamanho', 1, T('Tamanho do título', 'Title size'), (m) => tit(m)?.altura_da_letra_pct_largura ?? null, {
  folga: 1.2, unid: T('% da largura', '% of the width'), relativo: true,
  frase: (maior, q, f) => T(`O título está ${q}% ${maior ? 'maior' : 'menor'} que nas suas referências (${f}, a altura da letra).`, `The title is ${q}% ${maior ? 'bigger' : 'smaller'} than in your references (${f}, letter height).`),
});
numerico('titulo_largura', 2, T('Largura do título', 'Title width'), (m) => tit(m)?.largura_pct ?? null, {
  folga: 5, unid: '%', relativo: true,
  frase: (maior, q, f) => T(`O título ocupa ${maior ? 'mais' : 'menos'} largura que nas referências (${f}).`, `The title takes ${maior ? 'more' : 'less'} width than in the references (${f}).`),
});
numerico('titulo_altura_na_capa', 1, T('Onde fica o título (de cima para baixo)', 'Where the title sits (top to bottom)'), (m) => tit(m)?.centro_y_pct ?? null, {
  folga: 5, unid: '%',
  frase: (maior, q, f) => T(`O título está mais ${maior ? 'para baixo' : 'para cima'} que nas referências (${f}; 0% é o topo).`, `The title sits ${maior ? 'lower' : 'higher'} than in the references (${f}; 0% is the top).`),
});
numerico('titulo_lado', 3, T('Onde fica o título (da esquerda para a direita)', 'Where the title sits (left to right)'), (m) => tit(m)?.centro_x_pct ?? null, {
  folga: 5, unid: '%',
  frase: (maior, q, f) => T(`O título está mais ${maior ? 'para a direita' : 'para a esquerda'} que nas referências (${f}; 50% é o meio).`, `The title sits more to the ${maior ? 'right' : 'left'} than in the references (${f}; 50% is the middle).`),
});
numerico('titulo_linhas', 4, T('Linhas do título', 'Title lines'), (m) => tit(m)?.linhas ?? null, {
  folga: 0, frase: (maior, q, f) => T(`O título tem ${maior ? 'mais' : 'menos'} linhas que nas referências (${f}).`, `The title has ${maior ? 'more' : 'fewer'} lines than in the references (${f}).`),
});
const ROT = { alta: T('em caixa alta', 'all caps'), baixa: T('em maiúsculas e minúsculas', 'upper and lower case'), sim: T('em itálico', 'italic'), 'não': T('sem itálico', 'not italic'), fina: T('fina', 'thin'), regular: 'regular', seminegrito: T('seminegrito', 'semibold'), pesada: T('pesada', 'heavy'), alto: T('com traço grosso e fino', 'with thick and thin strokes'), uniforme: T('com traço uniforme', 'with even strokes'), 'médio': T('com contraste de traço médio', 'with medium stroke contrast') };
categoria('titulo_caixa', 2, T('Caixa do título', 'Title case'), (m) => letra(m)?.caixa, ROT);
categoria('titulo_italico', 2, T('Itálico do título', 'Title italic'), (m) => letra(m)?.italico, ROT);
categoria('titulo_peso', 2, T('Peso da letra do título', 'Title letter weight'), (m) => letra(m)?.peso, ROT);
categoria('titulo_traco', 3, T('Contraste do traço do título', 'Title stroke contrast'), (m) => letra(m)?.contraste_do_traco, ROT);
// cor do título: a distância até a cor do título mais parecida entre as referências
{
  const cv = letra(C)?.cor, rv = R.map((m) => letra(m)?.cor).filter(Boolean);
  const item = { id: 'titulo_cor', prioridade: 3, nome: T('Cor do título', 'Title color'), capa: cv || null, referencias: rv };
  if (!cv || rv.length < 2) { item.status = 'não medi'; item.frase = T('Cor do título: não medi. Olhe na folha.', 'Title color: not measured. Check the sheet.'); }
  else {
    const d = maisPerto(cv, rv), entre = rv.map((h, i) => maisPerto(h, rv.filter((_, j) => j !== i)));
    item.distancia = d; item.referencias_entre_si = Math.max(...entre);
    item.status = d < PERTO_COR ? 'bate' : d < Math.max(PERTO_COR * 1.8, item.referencias_entre_si) ? 'perto' : 'longe';
    item.frase = item.status === 'bate' ? T(`Cor do título: bate (${cv}, perto de uma cor de título das referências).`, `Title color: matches (${cv}, close to a reference title color).`)
      : T(`A cor do título (${cv}) não aparece nos títulos das referências (${rv.join(', ')}).`, `The title color (${cv}) does not appear in the reference titles (${rv.join(', ')}).`);
  }
  itens.push(item);
}
// 2. tom e cores
numerico('tom', 1, T('Tom (claro ou escuro)', 'Tone (light or dark)'), (m) => m.r.tom.luz_media, {
  folga: 6, unid: T(' de luz', ' light'),
  frase: (maior, q, f) => T(`A capa está mais ${maior ? 'clara' : 'escura'} que as referências (${f}; 0 é preto e 100 é branco).`, `The cover is ${maior ? 'lighter' : 'darker'} than the references (${f}; 0 is black and 100 is white).`),
});
numerico('contraste', 5, T('Contraste geral', 'Overall contrast'), (m) => m.r.contraste.faixa, {
  folga: 8, frase: (maior, q, f) => T(`A capa tem ${maior ? 'mais' : 'menos'} contraste que as referências (${f}).`, `The cover has ${maior ? 'more' : 'less'} contrast than the references (${f}).`),
});
{
  const pals = R.map((m) => m.r.paleta), cobre = cobertura(C.r.paleta, pals), entre = pals.map((p, i) => cobertura(p, pals.filter((_, j) => j !== i)));
  const lo = Math.min(...entre), item = { id: 'paleta', prioridade: 2, nome: T('Paleta', 'Palette'), capa: Math.round(cobre), referencias: entre.map(Math.round), unid: '%' };
  const novas = C.r.paleta.filter((c) => c.parte >= 4 && !pals.flat().some((o) => dE(c.hex, o.hex) < PERTO_COR));
  item.cores_que_nao_estao_nas_referencias = novas.map((c) => `${c.hex} (${n1(c.parte, 0)}%)`);
  item.status = cobre >= lo - 5 ? 'bate' : cobre >= lo - 25 ? 'perto' : 'longe';
  item.frase = item.status === 'bate' ? T(`Paleta: bate (${Math.round(cobre)}% da capa usa cores das referências; entre elas, de ${Math.round(lo)}% a ${Math.round(Math.max(...entre))}%).`, `Palette: matches (${Math.round(cobre)}% of the cover uses reference colors; among themselves, ${Math.round(lo)}% to ${Math.round(Math.max(...entre))}%).`)
    : T(`Só ${Math.round(cobre)}% da capa usa cores das referências (entre elas, de ${Math.round(lo)}% a ${Math.round(Math.max(...entre))}%). Cores que não estão lá: ${item.cores_que_nao_estao_nas_referencias.join(', ') || 'as pequenas'}.`, `Only ${Math.round(cobre)}% of the cover uses reference colors (among themselves, ${Math.round(lo)}% to ${Math.round(Math.max(...entre))}%). Colors that are not there: ${item.cores_que_nao_estao_nas_referencias.join(', ') || 'the small ones'}.`);
  itens.push(item);
}
{
  const fundos = R.map((m) => m.r.fundo.hex), d = maisPerto(C.r.fundo.hex, fundos), entre = fundos.map((h, i) => maisPerto(h, fundos.filter((_, j) => j !== i)));
  const item = { id: 'fundo', prioridade: 2, nome: T('Cor de fundo', 'Background color'), capa: C.r.fundo.hex, referencias: fundos, distancia: d };
  item.status = d < PERTO_COR ? 'bate' : d <= Math.max(...entre) + 0.02 ? 'perto' : 'longe';
  item.frase = item.status === 'bate' ? T(`Cor de fundo: bate (${C.r.fundo.hex}).`, `Background color: matches (${C.r.fundo.hex}).`)
    : T(`O fundo da capa (${C.r.fundo.hex}) é diferente do fundo das referências (${fundos.join(', ')}).`, `The cover background (${C.r.fundo.hex}) differs from the reference backgrounds (${fundos.join(', ')}).`);
  itens.push(item);
}
// 3. margens do texto
for (const [lado, nomePt, nomeEn, pri] of [['cima', 'Margem de cima do texto', 'Top text margin', 3], ['baixo', 'Margem de baixo do texto', 'Bottom text margin', 4], ['esquerda', 'Margem da esquerda do texto', 'Left text margin', 3], ['direita', 'Margem da direita do texto', 'Right text margin', 4]]) {
  numerico(`margem_${lado}`, pri, T(nomePt, nomeEn), (m) => mg(m)?.[lado]?.pct ?? null, {
    folga: 1.5, unid: '%',
    frase: (maior, q, f) => T(`A ${nomePt.toLowerCase()} está ${maior ? 'maior (mais respiro)' : 'menor (texto mais perto da borda)'} que nas referências (${f}).`, `The ${nomeEn.toLowerCase()} is ${maior ? 'bigger (more breathing room)' : 'smaller (text closer to the edge)'} than in the references (${f}).`),
  });
}
numerico('niveis', 4, T('Níveis de tamanho de texto', 'Text size levels'), (m) => tx(m)?.niveis?.quantos ?? null, {
  folga: 0, frase: (maior, q, f) => T(`A capa tem ${maior ? 'mais' : 'menos'} tamanhos de texto diferentes que as referências (${f}).`, `The cover has ${maior ? 'more' : 'fewer'} different text sizes than the references (${f}).`),
});
numerico('micro', 5, T('Micro textos', 'Micro texts'), (m) => (tx(m) ? tx(m).micro.quantos : null), {
  folga: 1, frase: (maior, q, f) => T(maior ? `A capa tem mais micro textos que as referências (${f}).` : `Falta micro texto: as referências têm (${f}).`, maior ? `The cover has more micro texts than the references (${f}).` : `Micro text is missing: the references have it (${f}).`),
});
// 4. acabamento
numerico('grao', 4, T('Grão', 'Grain'), (m) => m.r.grao.ruido, {
  folga: 0.6, frase: (maior, q, f) => T(maior ? `A capa tem mais grão que as referências (${f}).` : `Falta o grão: as referências têm mais (${f}).`, maior ? `The cover has more grain than the references (${f}).` : `The grain is missing: the references have more (${f}).`),
});
numerico('vinheta', 5, T('Vinheta (bordas mais escuras)', 'Vignette (darker edges)'), (m) => Math.max(0, m.r.vinheta.queda), {
  folga: 4, unid: T(' pontos', ' points'),
  frase: (maior, q, f) => T(maior ? `A capa escurece mais nas bordas que as referências (${f}).` : `Falta a vinheta: as referências escurecem mais nas bordas (${f}).`, maior ? `The cover darkens the edges more than the references (${f}).` : `The vignette is missing: the references darken the edges more (${f}).`),
});

// ---------------------------------------------------------------- o resumo
const ORD = { longe: 0, perto: 1, bate: 2, 'não medi': 3 };
const ajustar = itens.filter((i) => i.status === 'longe' || i.status === 'perto').sort((a, b) => ORD[a.status] - ORD[b.status] || a.prioridade - b.prioridade);
const conta = (s) => itens.filter((i) => i.status === s).length;
const capaNome = basename(capa);
let saida = saidaPedida ? resolve(saidaPedida) : dirname(capa);
if (!saidaPedida && basename(dirname(capa)) === 'arte') saida = join(dirname(dirname(capa)), EN ? 'check' : 'conferir');
if (!saidaPedida && EN && basename(dirname(capa)) === 'art') saida = join(dirname(dirname(capa)), 'check');
mkdirSync(saida, { recursive: true });
const ST = { bate: T('bate', 'matches'), perto: T('perto', 'close'), longe: T('longe', 'far'), 'não medi': T('não medi', 'not measured') };

const md = [
  T(`# Teste de estilo: ${capaNome}`, `# Style test: ${capaNome}`), '',
  T(`Comparada com ${R.length} referências (${R.map((m) => m.r.arquivo).join(', ')}). Medido em ${new Date().toLocaleDateString('pt-BR')}.`, `Compared with ${R.length} references (${R.map((m) => m.r.arquivo).join(', ')}). Measured on ${new Date().toLocaleDateString('en-US')}.`), '',
  T(`**${conta('bate')} itens batem, ${conta('perto')} estão perto, ${conta('longe')} estão longe e ${conta('não medi')} não foram medidos.** Isto não é nota de aprovação: é um espelho. Um item "longe" pode ser escolha (diga por quê); um item "bate" não garante que a capa tem a cara da pessoa (o olho continua valendo).`,
    `**${conta('bate')} items match, ${conta('perto')} are close, ${conta('longe')} are far and ${conta('não medi')} were not measured.** This is not a pass mark: it is a mirror. A "far" item can be a choice (say why); a "match" does not guarantee the cover looks like the person (the eye still counts).`), '',
  T('## O que ajustar primeiro', '## What to adjust first'), '',
  ...(ajustar.length ? ajustar.slice(0, 3).map((i, k) => `${k + 1}. ${i.frase}`) : [T('Nada medido ficou fora da faixa das referências. Confira o que a ferramenta não vê (a letra exata, os elementos, o assunto).', 'Nothing measured fell outside the reference range. Check what the tool does not see (the exact typeface, the elements, the subject).')]), '',
  T('## Item por item', '## Item by item'), '',
  ...[...itens].sort((a, b) => a.prioridade - b.prioridade).map((i) => `- **${ST[i.status]}**: ${i.frase}`), '',
  T('## O que ele não vê', '## What it does not see'), '',
  T('A classe exata da letra (serifa, grotesca, script), os elementos (selo, rabisco, moldura, recorte), o assunto da foto e se a capa tem sentido. E ele erra quando o leitor de texto erra: confira na folha se as caixas do título estão no título.',
    'The exact class of the typeface (serif, grotesque, script), the elements (badge, scribble, frame, cutout), the photo subject and whether the cover makes sense. And it is wrong when the text reader is wrong: check on the sheet that the title boxes are on the title.'), '',
];
const arqMd = join(saida, EN ? 'style-test.md' : 'teste-de-estilo.md'), arqJson = join(saida, EN ? 'style-test.json' : 'teste-de-estilo.json'), arqFolha = join(saida, EN ? 'style-test.jpg' : 'teste-de-estilo.jpg');
writeFileSync(arqMd, md.join('\n'));
writeFileSync(arqJson, `${JSON.stringify({ capa: capaNome, referencias: R.map((m) => m.r.arquivo), resumo: { bate: conta('bate'), perto: conta('perto'), longe: conta('longe'), nao_medi: conta('não medi') }, ajustar_primeiro: ajustar.slice(0, 3).map((i) => i.id), itens }, null, 2)}\n`);

// ---------------------------------------------------------------- a folha
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const TW = 300, TH = 375, GAP = 16, PAD = 24;
const todas = [C, ...R], LARG = Math.max(1400, PAD * 2 + todas.length * (TW + GAP));
const miniatura = async (m, ehCapa) => {
  const e = TW / m.W, COR = { 'título': '#00d8ff', apoio: '#ffe14a', micro: '#e27bff' };
  const caixas = (m.caixasTexto || []).map((c) => `<rect x="${c.x0 * e - 1}" y="${c.y0 * e - 1}" width="${(c.x1 - c.x0) * e + 2}" height="${(c.y1 - c.y0) * e + 2}" fill="none" stroke="${COR[c.papel]}" stroke-width="2"/>`).join('');
  const h = Math.round((m.H * TW) / m.W);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="${h}">${caixas}${ehCapa ? `<rect x="2" y="2" width="${TW - 4}" height="${h - 4}" fill="none" stroke="#ff2d95" stroke-width="5"/>` : ''}</svg>`;
  const base = await sharp(m.rgb, { raw: { width: m.W, height: m.H, channels: 3 } }).resize(TW, h, { fit: 'fill' }).png().toBuffer();
  return { input: await sharp(base).composite([{ input: Buffer.from(svg), left: 0, top: 0 }]).png().toBuffer(), h };
};
const camadas = [], s = [];
const F = 'font-family="Arial, Helvetica, sans-serif"';
const txt = (x, y, t, { tam = 17, cor = '#e8eaee', peso = 400 } = {}) => s.push(`<text x="${x}" y="${y}" ${F} font-size="${tam}" font-weight="${peso}" fill="${cor}">${esc(t)}</text>`);
txt(PAD, 36, T(`Teste de estilo: ${capaNome} (moldura rosa) ao lado das referências`, `Style test: ${capaNome} (pink frame) next to the references`), { tam: 22, peso: 700 });
txt(PAD, 62, T('Caixas: azul = título, amarelo = apoio, lilás = micro texto (o que o leitor achou; confira).', 'Boxes: blue = title, yellow = support, purple = micro text (what the reader found; check them).'), { tam: 15, cor: '#aab0ba' });
let alturaFotos = 0;
for (let k = 0; k < todas.length; k++) {
  const mi = await miniatura(todas[k], k === 0);
  camadas.push({ input: mi.input, left: PAD + k * (TW + GAP), top: 80 });
  alturaFotos = Math.max(alturaFotos, mi.h);
  txt(PAD + k * (TW + GAP), 80 + mi.h + 20, (k === 0 ? T('CAPA ', 'COVER ') : '') + todas[k].r.arquivo.slice(0, 30), { tam: 14, cor: k === 0 ? '#ff7cc0' : '#aab0ba', peso: k === 0 ? 700 : 400 });
}
let y = 80 + alturaFotos + 60;
txt(PAD, y, T(`${conta('bate')} batem, ${conta('perto')} perto, ${conta('longe')} longe, ${conta('não medi')} não medidos. Não é nota: é espelho.`, `${conta('bate')} match, ${conta('perto')} close, ${conta('longe')} far, ${conta('não medi')} not measured. Not a grade: a mirror.`), { tam: 20, peso: 700 }); y += 34;
txt(PAD, y, T('Ajustar primeiro:', 'Adjust first:'), { tam: 18, peso: 700, cor: '#ffd36b' }); y += 26;
const quebrar = (t, larg) => { const l = []; let a = ''; for (const p of t.split(' ')) { if (a && (a + ' ' + p).length > larg) { l.push(a); a = p; } else a = a ? `${a} ${p}` : p; } if (a) l.push(a); return l; };
const porLinha = Math.floor((LARG - PAD * 2) / 9.2);
for (const [k, i] of (ajustar.length ? ajustar.slice(0, 3) : [{ frase: T('nada fora da faixa medida.', 'nothing outside the measured range.') }]).entries()) for (const [j, l] of quebrar(`${ajustar.length ? `${k + 1}. ` : ''}${i.frase}`, porLinha).entries()) { txt(PAD + (j ? 22 : 0), y, l, { tam: 17 }); y += 24; }
y += 16;
const CORST = { bate: '#2fd17c', perto: '#f2c230', longe: '#ff5a5a', 'não medi': '#8a90a0' };
for (const i of [...itens].sort((a, b) => a.prioridade - b.prioridade)) {
  s.push(`<rect x="${PAD}" y="${y - 15}" width="92" height="22" rx="4" fill="${CORST[i.status]}" fill-opacity="0.9"/>`);
  txt(PAD + 8, y + 1, ST[i.status], { tam: 14, cor: '#101114', peso: 700 });
  for (const [j, l] of quebrar(i.frase, porLinha - 12).entries()) { txt(PAD + 106, y, l, { tam: 15 }); y += 21; }
  y += 6;
}
const ALT = y + PAD;
camadas.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${LARG}" height="${ALT}">${s.join('')}</svg>`), left: 0, top: 0 });
await sharp({ create: { width: LARG, height: ALT, channels: 3, background: '#17181b' } }).composite(camadas).jpeg({ quality: 88 }).toFile(arqFolha);

console.log(T(`\n${conta('bate')} batem, ${conta('perto')} perto, ${conta('longe')} longe, ${conta('não medi')} não medidos.`, `\n${conta('bate')} match, ${conta('perto')} close, ${conta('longe')} far, ${conta('não medi')} not measured.`));
console.log(T('Ajustar primeiro:', 'Adjust first:'));
(ajustar.length ? ajustar.slice(0, 3) : []).forEach((i, k) => console.log(`  ${k + 1}. ${i.frase}`));
for (const i of [...itens].sort((a, b) => a.prioridade - b.prioridade)) console.log(`  [${ST[i.status]}] ${i.frase}`);
console.log(`\n${arqFolha}\n${arqMd}\n${arqJson}`);
