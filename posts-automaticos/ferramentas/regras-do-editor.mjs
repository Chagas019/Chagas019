// regras-do-editor.mjs: transforma os ajustes que a pessoa fez no Editor do carrossel em PROPOSTAS DE REGRA para a
// ficha de estilo (estilo/visual.md), com a medida. É o que faz o estilo dela ficar mais certo a cada post.
// (Este arquivo é igual no kit em português e no kit em inglês: na pasta "tools" ele fala inglês.)
//
// Exemplo: o título desceu 60 px e a nota diz "gosto de mais respiro em cima". Ele mede a capa antes e depois (com o
// ler-texto.mjs) e propõe: "Margem de cima do título: pelo menos 290 px (21% da altura)". A pessoa confirma antes de
// qualquer coisa ir para a ficha. Ajuste repetido no mesmo sentido em dois posts diferentes vira proposta mesmo sem nota.
//
// COMO USAR (no terminal, na pasta do projeto), DEPOIS de aplicar os ajustes (sem --simular) e exportar de novo:
//   node ferramentas/regras-do-editor.mjs <slug> [posts/<slug>/editor/ajustes.txt] [--nao-gravar]
//        <slug>          o nome do post (a pasta em posts/)
//        o arquivo       a mensagem do editor (padrão: posts/<slug>/editor/ajustes.txt)
//        --nao-gravar    não anota no histórico (estilo/ajustes-do-editor.json); só mostra
//
// O QUE SAI:
//   posts/<slug>/editor/regras-propostas.md   as propostas, cada uma com de onde veio e a linha pronta para a ficha
//   estilo/ajustes-do-editor.json             o histórico dos ajustes medidos de todos os posts (para achar o repetido)
// Nada é gravado no estilo/visual.md: quem grava é o Claude, depois do ok da pessoa.
//
// O QUE ELE MEDE: nos textos (título, apoio, micro texto, anotação), a capa de antes (posts/<slug>/editor/antes/) e a de
// agora (posts/<slug>/arte/), card por card: as margens do bloco que mexeu e a altura da letra dele. Nos elementos
// (imagem, assunto), os números do próprio editor: tamanho, giro, inversão e para onde andou. Se o leitor de texto não
// achar o bloco numa das duas imagens, usa os números do editor e diz que a medida é do editor.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = resolve(AQUI, '..');
const EN = basename(AQUI) === 'tools';
const T = (pt, en) => (EN ? en : pt);
const sair = (m) => { console.error(m); process.exit(1); };
const args = process.argv.slice(2);
const naoGravar = args.includes('--nao-gravar') || args.includes('--no-save');
const [slug, arqDito] = args.filter((a) => !a.startsWith('--'));
if (!slug) sair(T('Uso: node ferramentas/regras-do-editor.mjs <slug> [posts/<slug>/editor/ajustes.txt] [--nao-gravar]', 'Usage: node tools/editor-rules.mjs <slug> [posts/<slug>/editor/adjustments.txt] [--no-save]'));
const PASTA_ARTE = EN ? 'art' : 'arte';
const pastaPost = join(RAIZ, 'posts', slug), pastaEditor = join(pastaPost, 'editor');
const arqAjustes = resolve(arqDito || [join(pastaEditor, 'ajustes.txt'), join(pastaEditor, 'adjustments.txt')].find(existsSync) || join(pastaEditor, EN ? 'adjustments.txt' : 'ajustes.txt'));
if (!existsSync(arqAjustes)) sair(T(`Não achei a mensagem do editor em ${arqAjustes}. Grave a mensagem do Terminei nesse arquivo.`, `I could not find the editor message at ${arqAjustes}. Save the Done message in that file.`));
let sharp;
try { sharp = (await import('sharp')).default; } catch { sair(T('Falta o sharp. Na pasta do projeto, rode uma vez: npm install sharp', 'sharp is missing. In the project folder, run once: npm install sharp')); }
const arqTexto = [join(AQUI, 'ler-texto.mjs'), join(AQUI, 'read-text.mjs')].find(existsSync);
if (!arqTexto) sair(T('Falta o ferramentas/ler-texto.mjs (copie do kit).', 'tools/read-text.mjs is missing (copy it from the kit).'));
const { acharTexto } = await import(pathToFileURL(arqTexto).href);

// ---------------------------------------------------------------- a mensagem do editor (o mesmo jeito do editor-carrossel.mjs)
function lerAjustes(txt) {
  try { const o = JSON.parse(txt); return o.data && o.data.blocos ? o.data : o; } catch { /* não é JSON puro */ }
  for (let i = txt.indexOf('{'); i >= 0; i = txt.indexOf('{', i + 1)) {
    let nivel = 0, aspas = false, escape = false;
    for (let j = i; j < txt.length; j++) {
      const c = txt[j];
      if (aspas) { if (escape) escape = false; else if (c === '\\') escape = true; else if (c === '"') aspas = false; continue; }
      if (c === '"') aspas = true;
      else if (c === '{') nivel++;
      else if (c === '}' && --nivel === 0) {
        try { const o = JSON.parse(txt.slice(i, j + 1)); if (o && (Array.isArray(o.blocos) || (o.data && o.data.blocos))) return o.data && o.data.blocos ? o.data : o; } catch { /* segue */ }
        break;
      }
    }
  }
  return null;
}
const aj = lerAjustes(readFileSync(arqAjustes, 'utf8'));
if (!aj) sair(T('Não achei os ajustes nessa mensagem. Cole a mensagem inteira do Terminei.', 'I could not find the adjustments in that message. Paste the whole Done message.'));

// ---------------------------------------------------------------- o papel de cada bloco, pelo id do editor
const papelDe = (id) => {
  const k = String(id).split(':')[1] || '';
  if (/^t:|^p:/.test(id)) return 'elemento';
  if (/^palavra|^titulo/.test(k)) return 'título';
  if (/^acima|^abaixo|^apoio/.test(k)) return 'apoio';
  if (/^micro/.test(k)) return 'micro texto';
  if (/^anotacao/.test(k)) return 'anotação';
  return 'elemento';
};
const NOME_PAPEL = { 'título': T('título', 'title'), apoio: T('frase de apoio', 'support line'), 'micro texto': T('micro texto', 'micro text'), 'anotação': T('anotação', 'note'), elemento: T('elemento', 'element') };
const ehTexto = (p) => p !== 'elemento';

// ---------------------------------------------------------------- medir a capa de antes e a de agora
const CARD = 1080;
const cacheTexto = new Map();
async function textoDe(arq) {
  if (cacheTexto.has(arq)) return cacheTexto.get(arq);
  if (!existsSync(arq)) { cacheTexto.set(arq, null); return null; }
  const meta = await sharp(arq).metadata(), W = Math.min(CARD, meta.width), H = Math.round((meta.height * W) / meta.width);
  const { data } = await sharp(arq).flatten({ background: '#ffffff' }).removeAlpha().resize(W, H, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
  const t = acharTexto(data, W, H, CARD / W);
  const r = t.medido ? { t, H: Math.round((H * CARD) / W) } : null;
  cacheTexto.set(arq, r);
  return r;
}
// o bloco de texto achado mais perto de um ponto (em px do card, base 1080)
const maisPerto = (med, x, y) => {
  if (!med) return null;
  let melhor = null, dm = Infinity;
  for (const b of med.t.blocos) {
    const cx = b.x + b.largura / 2, cy = b.y + b.altura / 2, d = Math.hypot(cx - x, cy - y);
    const dentro = x >= b.x - 40 && x <= b.x + b.largura + 40 && y >= b.y - 40 && y <= b.y + b.altura + 40;
    if ((dentro ? d * 0.3 : d) < dm) { dm = dentro ? d * 0.3 : d; melhor = b; }
  }
  return dm < 260 ? melhor : null;
};

const n2 = (k) => String(k).padStart(2, '0');
const r5 = (v, para) => (para === 'baixo' ? Math.floor(v / 5) * 5 : Math.ceil(v / 5) * 5);
const pct = (v, tot) => Math.round((v / tot) * 1000) / 10;
const nf = (v) => (EN ? String(v) : String(v).replace('.', ','));

const medidas = []; // uma por bloco mexido
for (const b of aj.blocos || []) {
  const mexeu = Math.abs(b.dx || 0) > 0.5 || Math.abs(b.dy || 0) > 0.5 || Math.abs((b.escala || 1) - 1) > 0.004 || Math.abs(b.rot || 0) > 0.05 || b.espelho;
  if (!mexeu) continue;
  const papel = papelDe(b.id), card = b.card || Number(String(b.id).split(':')[0]) || 1;
  const m = { id: b.id, nome: b.nome || b.id, papel, card, nota: (b.nota || '').trim(), editor: { dx: Math.round(b.dx || 0), dy: Math.round(b.dy || 0), escala: b.escala || 1, rot: b.rot || 0, espelho: !!b.espelho }, mudancas: [], fonte: 'editor' };
  if (ehTexto(papel) && b.centro) {
    const x0 = b.centro.x - (card - 1) * CARD, y0 = b.centro.y;
    const antes = await textoDe(join(pastaEditor, 'antes', `${n2(card)}.png`)), agora = await textoDe(join(pastaPost, PASTA_ARTE, `${n2(card)}.png`));
    const A = maisPerto(antes, x0, y0), D = maisPerto(agora, x0 + (b.dx || 0), y0 + (b.dy || 0));
    if (A && D) {
      const H = agora.H, e = m.editor;
      const lados = { cima: [A.y, D.y, H], baixo: [antes.H - A.y - A.altura, H - D.y - D.altura, H], esquerda: [A.x, D.x, CARD], direita: [CARD - A.x - A.largura, CARD - D.x - D.largura, CARD] };
      // Só a margem da borda mais perto do bloco (o título em cima: a margem de cima), e só no sentido em que ele andou.
      // A medida tem de concordar com o editor (mesmo sentido e uns 50% do tamanho); se não concorda, vale o editor.
      const confere = (medido, doEditor) => Math.sign(medido) === Math.sign(doEditor) && Math.abs(medido - doEditor) <= Math.max(12, Math.abs(doEditor) * 0.5);
      const pertoDeCima = A.y + A.altura / 2 < antes.H / 2, pertoDaEsquerda = A.x + A.largura / 2 < CARD / 2;
      const vert = pertoDeCima ? 'cima' : 'baixo', hor = pertoDaEsquerda ? 'esquerda' : 'direita';
      if (Math.abs(e.dy) >= 8) { const [va, vd, tot] = lados[vert]; if (confere(vert === 'cima' ? vd - va : va - vd, e.dy)) m.mudancas.push({ medida: `margem_${vert}`, antes: Math.round(va), depois: Math.round(vd), total: tot }); }
      if (Math.abs(e.dx) >= 8) { const [va, vd, tot] = lados[hor]; if (confere(hor === 'esquerda' ? vd - va : va - vd, e.dx)) m.mudancas.push({ medida: `margem_${hor}`, antes: Math.round(va), depois: Math.round(vd), total: tot }); }
      // O tamanho da letra só conta se a pessoa mudou o tamanho no editor (passar por cima de uma foto muda a leitura).
      if (Math.abs(e.escala - 1) >= 0.04) {
        const r = D.altura_da_letra / A.altura_da_letra;
        if (Math.abs(r - e.escala) <= 0.12) m.mudancas.push({ medida: 'altura_da_letra', antes: A.altura_da_letra, depois: D.altura_da_letra, total: CARD });
        else m.mudancas.push({ medida: 'altura_da_letra', antes: A.altura_da_letra, depois: Math.round(A.altura_da_letra * e.escala), total: CARD });
      }
      if (m.mudancas.length) m.fonte = 'medida';
    }
  }
  if (!m.mudancas.length) {
    // sem medida da imagem: os números do editor
    const e = m.editor;
    if (Math.abs(e.dy) >= 8) m.mudancas.push({ medida: 'vertical', antes: 0, depois: e.dy, total: 1350, doEditor: true });
    if (Math.abs(e.dx) >= 8) m.mudancas.push({ medida: 'horizontal', antes: 0, depois: e.dx, total: CARD, doEditor: true });
    if (Math.abs(e.escala - 1) >= 0.04) m.mudancas.push({ medida: 'tamanho', antes: 100, depois: Math.round(e.escala * 100), total: 100, doEditor: true });
    if (Math.abs(e.rot) >= 2) m.mudancas.push({ medida: 'giro', antes: 0, depois: Math.round(e.rot), total: 360, doEditor: true });
    if (e.espelho) m.mudancas.push({ medida: 'espelho', antes: 0, depois: 1, total: 1, doEditor: true });
  }
  medidas.push(m);
}

// ---------------------------------------------------------------- a regra de cada mudança
const LADO = { margem_cima: T('Margem de cima', 'Top margin'), margem_baixo: T('Margem de baixo', 'Bottom margin'), margem_esquerda: T('Margem da esquerda', 'Left margin'), margem_direita: T('Margem da direita', 'Right margin') };
const DO = (p) => T(`d${p === 'frase de apoio' || p === 'anotação' ? 'a' : 'o'} ${p}`, `of the ${p}`);
function regraDe(m, c) {
  const nome = NOME_PAPEL[m.papel], sobe = c.depois > c.antes;
  if (c.medida.startsWith('margem_')) {
    const v = r5(c.depois, sobe ? 'baixo' : 'cima');
    return { chave: `${m.papel}|${c.medida}|${sobe ? 'mais' : 'menos'}`, sentido: sobe ? 'mais' : 'menos', texto: T(`${LADO[c.medida]} ${DO(nome)}: ${sobe ? 'pelo menos' : 'no máximo'} ${v} px (${nf(pct(v, c.total))}% da ${c.medida.endsWith('cima') || c.medida.endsWith('baixo') ? 'altura' : 'largura'}).`, `${LADO[c.medida]} ${DO(nome)}: ${sobe ? 'at least' : 'at most'} ${v} px (${nf(pct(v, c.total))}% of the ${c.medida.endsWith('cima') || c.medida.endsWith('baixo') ? 'height' : 'width'}).`), oQue: T(`a ${LADO[c.medida].toLowerCase()} ${DO(nome)} foi de ${c.antes} para ${c.depois} px`, `the ${LADO[c.medida].toLowerCase()} ${DO(nome)} went from ${c.antes} to ${c.depois} px`) };
  }
  if (c.medida === 'altura_da_letra') {
    const v = c.depois;
    return { chave: `${m.papel}|letra|${sobe ? 'mais' : 'menos'}`, sentido: sobe ? 'mais' : 'menos', texto: T(`Letra ${DO(nome)}: ${sobe ? 'pelo menos' : 'no máximo'} ${v} px de altura (${nf(pct(v, CARD))}% da largura).`, `Letters ${DO(nome)}: ${sobe ? 'at least' : 'at most'} ${v} px tall (${nf(pct(v, CARD))}% of the width).`), oQue: T(`a letra ${DO(nome)} foi de ${c.antes} para ${c.depois} px de altura`, `the letters ${DO(nome)} went from ${c.antes} to ${c.depois} px tall`) };
  }
  const q = Math.abs(c.depois);
  const R = {
    vertical: [T(`${nome[0].toUpperCase()}${nome.slice(1)}: ${q} px mais ${sobe ? 'para baixo' : 'para cima'} do que o modelo põe hoje (medida do editor).`, `${nome[0].toUpperCase()}${nome.slice(1)}: ${q} px ${sobe ? 'lower' : 'higher'} than the template puts it today (editor measurement).`), T(`${nome} ${sobe ? 'desceu' : 'subiu'} ${q} px`, `${nome} moved ${sobe ? 'down' : 'up'} ${q} px`)],
    horizontal: [T(`${nome[0].toUpperCase()}${nome.slice(1)}: ${q} px mais para a ${sobe ? 'direita' : 'esquerda'} do que o modelo põe hoje (medida do editor).`, `${nome[0].toUpperCase()}${nome.slice(1)}: ${q} px more to the ${sobe ? 'right' : 'left'} than the template puts it today (editor measurement).`), T(`${nome} foi ${q} px para a ${sobe ? 'direita' : 'esquerda'}`, `${nome} moved ${q} px to the ${sobe ? 'right' : 'left'}`)],
    tamanho: [T(`${nome[0].toUpperCase()}${nome.slice(1)}: ${c.depois}% do tamanho que o modelo usa hoje.`, `${nome[0].toUpperCase()}${nome.slice(1)}: ${c.depois}% of the size the template uses today.`), T(`${nome} foi para ${c.depois}% do tamanho`, `${nome} went to ${c.depois}% of its size`)],
    giro: [T(`${nome[0].toUpperCase()}${nome.slice(1)}: girado uns ${c.depois} graus.`, `${nome[0].toUpperCase()}${nome.slice(1)}: turned about ${c.depois} degrees.`), T(`${nome} girou ${c.depois} graus`, `${nome} turned ${c.depois} degrees`)],
    espelho: [T(`${nome[0].toUpperCase()}${nome.slice(1)}: virado para o outro lado (espelhado).`, `${nome[0].toUpperCase()}${nome.slice(1)}: facing the other way (flipped).`), T(`${nome} foi invertido`, `${nome} was flipped`)],
  }[c.medida];
  return { chave: `${m.papel}|${c.medida}|${c.medida === 'espelho' ? 'sim' : sobe ? 'mais' : 'menos'}`, sentido: sobe ? 'mais' : 'menos', texto: R[0], oQue: R[1] };
}

// ---------------------------------------------------------------- o histórico (para achar o ajuste repetido)
const arqHist = join(RAIZ, EN ? 'style' : 'estilo', EN ? 'editor-adjustments.json' : 'ajustes-do-editor.json');
let hist = [];
try { if (existsSync(arqHist)) hist = JSON.parse(readFileSync(arqHist, 'utf8')); } catch { hist = []; }
const hoje = new Date().toISOString().slice(0, 10);
// A chave do "mesmo ajuste" é o movimento que a pessoa fez no editor (vale com ou sem medida da imagem): o papel do
// bloco, o eixo e o sentido. Ex.: "título|vertical|desce", "elemento|tamanho|maior".
const EIXO = { margem_cima: 'vertical', margem_baixo: 'vertical', vertical: 'vertical', margem_esquerda: 'horizontal', margem_direita: 'horizontal', horizontal: 'horizontal', altura_da_letra: 'tamanho', tamanho: 'tamanho', giro: 'giro', espelho: 'espelho' };
const sentidoDe = (m, eixo) => {
  const e = m.editor;
  if (eixo === 'vertical') return e.dy > 0 ? 'desce' : 'sobe';
  if (eixo === 'horizontal') return e.dx > 0 ? 'direita' : 'esquerda';
  if (eixo === 'tamanho') return e.escala > 1 ? 'maior' : 'menor';
  if (eixo === 'giro') return e.rot > 0 ? 'horario' : 'anti-horario';
  return 'sim';
};
const propostas = [], anotados = [];
for (const m of medidas) {
  for (const c of m.mudancas) {
    const r = regraDe(m, c);
    r.chave = `${m.papel}|${EIXO[c.medida]}|${sentidoDe(m, EIXO[c.medida])}`;
    const outros = hist.filter((h) => h.chave === r.chave && h.post !== slug);
    const postsOutros = [...new Set(outros.map((h) => h.post))];
    const item = { post: slug, data: hoje, bloco: m.id, nome: m.nome, papel: m.papel, chave: r.chave, medida: c.medida, antes: c.antes, depois: c.depois, nota: m.nota, fonte: m.fonte, regra: r.texto, oQue: r.oQue };
    const antigas = outros.map((h) => `${h.post}: ${h.regra.replace(/\.$/, '')}`);
    if (m.nota) propostas.push({ ...item, porque: 'nota', repetido: postsOutros, antigas });
    else if (postsOutros.length) propostas.push({ ...item, porque: 'repetido', repetido: postsOutros, antigas });
    else anotados.push(item);
  }
}
if (!naoGravar) {
  const tirar = new Set(medidas.map((m) => `${slug}|${m.id}`));
  hist = hist.filter((h) => !tirar.has(`${h.post}|${h.bloco}`));
  for (const p of [...propostas, ...anotados]) { const { porque, repetido, antigas, ...h } = p; hist.push(h); }
  mkdirSync(dirname(arqHist), { recursive: true });
  writeFileSync(arqHist, `${JSON.stringify(hist, null, 2)}\n`);
}

// ---------------------------------------------------------------- o relatório
const md = [T(`# Regras propostas pelos ajustes do Editor: ${slug}`, `# Rules proposed by the Editor adjustments: ${slug}`), '',
  T('Nada aqui está na ficha ainda. Mostre cada proposta à pessoa, uma por vez, e só grave em `estilo/visual.md` (seção "Regras que vieram dos seus ajustes") com o ok dela.', 'Nothing here is in the style sheet yet. Show each proposal to the person, one at a time, and only save it to `style/visual.md` (section "Rules from your adjustments") with their ok.'), ''];
if (!propostas.length) md.push(T('Nenhuma proposta: os ajustes não tinham nota e nenhum se repetiu em outro post. Eles ficaram anotados no histórico; se o mesmo ajuste voltar num próximo post, vira proposta.', 'No proposal: the adjustments had no note and none repeated in another post. They were logged in the history; if the same adjustment comes back in a later post, it becomes a proposal.'), '');
propostas.forEach((p, k) => {
  md.push(`## ${k + 1}. ${p.regra}`, '');
  md.push(T(`- **De onde veio:** no post ${p.post}, ${p.oQue}${p.nota ? `, e a nota diz: "${p.nota}"` : ''}.`, `- **Where it came from:** in post ${p.post}, ${p.oQue}${p.nota ? `, and the note says: "${p.nota}"` : ''}.`));
  if (p.porque === 'repetido') md.push(T(`- **Sem nota, mas repetido:** o mesmo ajuste, no mesmo sentido, já apareceu em ${p.repetido.join(', ')} (${p.antigas.join('; ')}).`, `- **No note, but repeated:** the same adjustment, in the same direction, already showed up in ${p.repetido.join(', ')} (${p.antigas.join('; ')}).`));
  else if (p.repetido.length) md.push(T(`- **E já tinha acontecido** em ${p.repetido.join(', ')}.`, `- **It also happened before** in ${p.repetido.join(', ')}.`));
  md.push(T(`- **Medida:** ${p.fonte === 'medida' ? 'a capa de antes e a de agora, pelo leitor de texto' : 'os números do editor (o leitor de texto não achou o bloco)'}.`, `- **Measurement:** ${p.fonte === 'medida' ? 'the cover before and after, by the text reader' : 'the editor numbers (the text reader did not find the block)'}.`));
  md.push(T(`- **Pergunta para a pessoa:** "${p.nota ? `Você escreveu "${p.nota}". ` : 'Você fez esse ajuste em mais de um post. '}Posso guardar como regra das suas artes: ${p.regra.replace(/\.$/, '')}? (ex.: "pode", "só nesse post")"`, `- **Question for the person:** "${p.nota ? `You wrote "${p.nota}". ` : 'You made this adjustment in more than one post. '}Can I save it as a rule for your designs: ${p.regra.replace(/\.$/, '')}? (e.g., "yes", "only this post")"`));
  md.push(T(`- **Linha para a ficha (com o ok):** \`${p.data}: ${p.regra} (do Editor, post ${p.post}${p.nota ? `; "${p.nota}"` : '; repetido'})\``, `- **Line for the sheet (with the ok):** \`${p.data}: ${p.regra} (from the Editor, post ${p.post}${p.nota ? `; "${p.nota}"` : '; repeated'})\``), '');
});
if (anotados.length) {
  md.push(T('## Anotados (ainda não viram regra)', '## Logged (not a rule yet)'), '');
  for (const a of anotados) md.push(`- ${a.oQue}.`);
  md.push('');
}
mkdirSync(pastaEditor, { recursive: true });
const arqMd = join(pastaEditor, EN ? 'proposed-rules.md' : 'regras-propostas.md');
writeFileSync(arqMd, md.join('\n'));
console.log(md.join('\n'));
console.log(arqMd);
if (!naoGravar) console.log(arqHist);
