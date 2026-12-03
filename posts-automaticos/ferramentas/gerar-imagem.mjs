// gerar-imagem.mjs: gera ou edita uma imagem com o Nano Banana (modelos de imagem do Gemini), pela API do Google.
// Node 18 ou mais novo. Sem nada para instalar: usa o fetch que já vem no Node.
//
// A CHAVE: fica no arquivo .env da pasta do projeto, numa linha assim (sem aspas, sem espaço):
//   GEMINI_API_KEY=cole-a-sua-chave-aqui
// Este script lê a chave dali e manda no cabeçalho da requisição. Ele nunca mostra a chave na tela.
//
// COMO USAR (no terminal, dentro da pasta do projeto):
//   node ferramentas/gerar-imagem.mjs --checar                 confere se a chave está no .env (não gasta nada)
//   node ferramentas/gerar-imagem.mjs --listar                 lista os modelos de imagem que a sua chave pode usar
//                                                              (não gasta nada; também testa se a chave funciona)
//   node ferramentas/gerar-imagem.mjs "um gato astronauta, foto de estúdio"            gera com o modelo barato
//   node ferramentas/gerar-imagem.mjs --prompt-arquivo design/prompts/capa.txt --modelo pro --proporcao 4:5
//   node ferramentas/gerar-imagem.mjs --prompt "Edite a primeira foto..." --ref design/referencias/eu/01.jpg --ref design/referencias/eu/02.jpg --modelo pro
//
// OPÇÕES
//   --prompt "texto"         o pedido (ou escreva o texto logo depois do nome do script)
//   --prompt-arquivo arq.txt o pedido num arquivo de texto (melhor para pedidos longos, com aspas)
//   --modelo barato|pro|nano o modelo (veja MODELOS abaixo) ou o código exato de um modelo. Padrão: barato
//   --proporcao 4:5          1:1, 2:3, 3:2, 3:4, 4:3, 4:5, 5:4, 9:16, 16:9, 21:9. Padrão: 4:5 (o post do Instagram)
//   --tamanho 1K|2K|4K       resolução (nos modelos que aceitam). Padrão: 2K
//   --ref arquivo            imagem de referência (pode repetir: --ref a.jpg --ref b.png). A 1ª é a que será editada
//   --saida arquivo.png      onde salvar. Padrão: design/imagens/imagem-AAAA-MM-DD-HHMMSS.png
//   --quantas N              quantas imagens (uma requisição por imagem; cada uma é cobrada). Padrão: 1
//
// CUSTO: cada imagem gerada é cobrada pelo Google (os modelos de imagem não têm faixa grátis). O script mostra uma
// estimativa antes de pedir, pela tabela de preços de out/2026. Confira: https://ai.google.dev/gemini-api/docs/pricing
// Documentação usada: https://ai.google.dev/gemini-api/docs/generate-content/image-generation
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Os modelos. Se o Google trocar um nome, troque o "id" aqui (rode --listar para ver os que existem).
// Preço em dólar por imagem gerada (tabela "Paid tier" de ai.google.dev/gemini-api/docs/pricing, out/2026).
const MODELOS = {
  barato: { id: 'gemini-nano-banana-2.1', nome: 'Nano Banana 2.1', preco: { '1K': 0.0336, '2K': 0.0504, '4K': 0.113 }, tamanhos: true },
  pro: { id: 'gemini-3-pro-image', nome: 'Nano Banana Pro (o mais fiel: rosto, texto, edição)', preco: { '1K': 0.134, '2K': 0.134, '4K': 0.24 }, tamanhos: true },
  nano: { id: 'gemini-2.5-flash-image', nome: 'Nano Banana (o primeiro; o Google marcou para sair do ar em 02/10/2026: não use)', preco: { '1K': 0.039 }, tamanhos: false },
};
const API = 'https://generativelanguage.googleapis.com/v1beta';
const PROPORCOES = ['1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9'];
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.heic': 'image/heic', '.heif': 'image/heif' };

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sair = (msg) => { console.error(msg); process.exit(1); };

// ---------------------------------------------------------------- argumentos
const args = process.argv.slice(2);
const flags = new Set();
const valores = {};
const refs = [];
const soltos = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (['--checar', '--listar', '--ajuda', '-h', '--help'].includes(a)) flags.add(a);
  else if (a === '--ref') refs.push(args[++i]);
  else if (a.startsWith('--')) valores[a.slice(2)] = args[++i];
  else soltos.push(a);
}
if (flags.has('--ajuda') || flags.has('-h') || flags.has('--help')) {
  console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n'));
  process.exit(0);
}

// ---------------------------------------------------------------- a chave (do .env, nunca na tela)
function lerChave() {
  for (const arq of [join(RAIZ, '.env'), join(process.cwd(), '.env')]) {
    if (!existsSync(arq)) continue;
    const texto = readFileSync(arq, 'utf8').replace(/^﻿/, ''); // tira o BOM que alguns editores põem no começo
    for (const linha of texto.split(/\r?\n/)) {
      const m = linha.match(/^\s*(?:export\s+)?(GEMINI_API_KEY|GOOGLE_API_KEY)\s*=\s*(.*)\s*$/);
      if (m) {
        const valor = m[2].trim().replace(/^['"]|['"]$/g, '').trim();
        if (valor && !['cole-a-sua-chave-aqui', 'a-sua-chave'].includes(valor)) return { valor, nome: m[1], arq };
      }
    }
  }
  return process.env.GEMINI_API_KEY ? { valor: process.env.GEMINI_API_KEY, nome: 'GEMINI_API_KEY', arq: 'variável de ambiente' } : null;
}
const chave = lerChave();
const SEM_CHAVE = `Não achei a chave. Crie o arquivo .env na pasta do projeto (${RAIZ}) com uma linha assim:\nGEMINI_API_KEY=a-sua-chave\n(sem aspas e sem espaço; a chave você cria em https://aistudio.google.com)`;

if (flags.has('--checar')) {
  if (!chave) sair(SEM_CHAVE);
  console.log(`Chave encontrada (${chave.nome}, ${chave.valor.length} caracteres) em ${chave.arq}.`);
  if (/[\s"'<>]/.test(chave.valor) || chave.valor.length < 20) console.log('Atenção: a chave parece incompleta ou tem espaço, aspas ou símbolos. Cole de novo, inteira, numa linha só.');
  process.exit(0);
}
if (!chave) sair(SEM_CHAVE);
const cabecalho = { 'x-goog-api-key': chave.valor, 'Content-Type': 'application/json' };

// Mensagens de erro em português, sem jargão.
function explicarErro(status, corpo) {
  const msg = corpo?.error?.message || '';
  const dicas = {
    400: /API key/i.test(msg) ? 'A chave não é válida. Confira se copiou inteira, numa linha só, no .env.' : 'O Google recusou o pedido (alguma opção errada, como proporção ou tamanho).',
    401: 'A chave não é válida ou foi apagada. Crie outra no Google AI Studio.',
    402: 'O saldo pré-pago acabou. Ponha crédito em aistudio.google.com (Faturamento) ou espere a recarga.',
    403: 'A chave não tem permissão para este modelo ou esta API (ou a chave tem restrição). Confira no Google AI Studio.',
    404: 'Esse modelo não existe (ou saiu do ar). Rode: node ferramentas/gerar-imagem.mjs --listar, e troque o "id" em MODELOS no começo deste arquivo.',
    429: 'Limite atingido. Os modelos de imagem não têm faixa grátis: ative o faturamento no Google AI Studio. Se já ativou, é o limite por minuto ou o teto de gasto: espere um pouco ou confira o teto.',
    500: 'Erro do lado do Google. Tente de novo em alguns minutos.',
    503: 'O modelo está sobrecarregado. Tente de novo em alguns minutos.',
  };
  return `${dicas[status] || `Erro ${status}.`}${msg ? `\n(resposta do Google: ${msg})` : ''}`;
}

// ---------------------------------------------------------------- --listar (grátis)
if (flags.has('--listar')) {
  const r = await fetch(`${API}/models?pageSize=1000`, { headers: cabecalho });
  const corpo = await r.json().catch(() => ({}));
  if (!r.ok) sair(explicarErro(r.status, corpo));
  const imagem = (corpo.models || []).filter((m) => /image|banana/i.test(m.name) && (m.supportedGenerationMethods || []).includes('generateContent'));
  console.log('A chave funciona. Modelos de imagem disponíveis para ela:');
  for (const m of imagem) console.log(`  ${m.name.replace('models/', '')}  (${m.displayName || ''})`);
  if (!imagem.length) console.log('  (nenhum apareceu: confira se o faturamento está ativo no projeto da chave)');
  console.log('\nApelidos deste script:');
  for (const [apelido, m] of Object.entries(MODELOS)) console.log(`  --modelo ${apelido.padEnd(7)} ${m.id}  ${m.nome}${imagem.some((x) => x.name === `models/${m.id}`) ? '' : '  [não apareceu na lista]'}`);
  process.exit(0);
}

// ---------------------------------------------------------------- o pedido
let prompt = valores.prompt || soltos.join(' ');
if (valores['prompt-arquivo']) {
  const arq = resolve(valores['prompt-arquivo']);
  if (!existsSync(arq)) sair(`Não achei o arquivo do pedido: ${arq}`);
  prompt = readFileSync(arq, 'utf8').replace(/^﻿/, '').trim();
}
if (!prompt) sair('Falta o pedido. Ex.: node ferramentas/gerar-imagem.mjs "um gato astronauta, foto de estúdio"  (ou --ajuda)');

const apelido = valores.modelo || 'barato';
const modelo = MODELOS[apelido] || { id: apelido, nome: apelido, preco: {}, tamanhos: true };
const proporcao = valores.proporcao || '4:5';
if (!PROPORCOES.includes(proporcao)) sair(`Proporção "${proporcao}" não existe. Use uma destas: ${PROPORCOES.join(', ')}`);
const tamanho = (valores.tamanho || '2K').toUpperCase();
if (!['1K', '2K', '4K'].includes(tamanho)) sair('Tamanho: use 1K, 2K ou 4K (com K maiúsculo).');
const quantas = Math.max(1, Math.min(8, parseInt(valores.quantas || '1', 10) || 1));
if (refs.length > 14) sair('No máximo 14 imagens de referência por pedido.');

const partes = [{ text: prompt }];
let bytesRefs = 0;
for (const r of refs) {
  const arq = resolve(r || '');
  if (!r || !existsSync(arq)) sair(`Não achei a imagem de referência: ${arq}`);
  const tipo = MIME[extname(arq).toLowerCase()];
  if (!tipo) sair(`Formato não aceito: ${arq} (use PNG, JPG, WEBP ou HEIC).`);
  const dados = readFileSync(arq);
  bytesRefs += dados.length;
  partes.push({ inlineData: { mimeType: tipo, data: dados.toString('base64') } });
}
if (bytesRefs > 18 * 1024 * 1024) sair('As referências somam mais de 18 MB. Diminua as fotos (2000 px no lado maior basta).');

const corpoPedido = {
  contents: [{ role: 'user', parts: partes }],
  generationConfig: {
    responseModalities: ['TEXT', 'IMAGE'],
    imageConfig: { aspectRatio: proporcao, ...(modelo.tamanhos ? { imageSize: tamanho } : {}) },
  },
};

const precoUm = modelo.preco[modelo.tamanhos ? tamanho : '1K'];
console.log(`Modelo: ${modelo.id} (${modelo.nome}) · ${proporcao}${modelo.tamanhos ? ` · ${tamanho}` : ''} · ${refs.length} referência(s) · ${quantas} imagem(ns)`);
console.log(precoUm
  ? `Custo estimado: cerca de US$ ${(precoUm * quantas).toFixed(3).replace('.', ',')} (tabela de out/2026; confira em ai.google.dev/gemini-api/docs/pricing).`
  : 'Custo: confira o preço deste modelo em ai.google.dev/gemini-api/docs/pricing.');

// ---------------------------------------------------------------- gerar
const agora = new Date();
const carimbo = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-${String(agora.getDate()).padStart(2, '0')}-${String(agora.getHours()).padStart(2, '0')}${String(agora.getMinutes()).padStart(2, '0')}${String(agora.getSeconds()).padStart(2, '0')}`;
const saidaBase = resolve(valores.saida || join(RAIZ, 'design', 'imagens', `imagem-${carimbo}.png`));
mkdirSync(dirname(saidaBase), { recursive: true });

for (let k = 1; k <= quantas; k++) {
  const controle = new AbortController();
  const limite = setTimeout(() => controle.abort(), 240000); // o Pro pode levar mais de um minuto
  let r, corpo;
  try {
    r = await fetch(`${API}/models/${encodeURIComponent(modelo.id)}:generateContent`, { method: 'POST', headers: cabecalho, body: JSON.stringify(corpoPedido), signal: controle.signal });
    corpo = await r.json().catch(() => ({}));
  } catch (e) {
    sair(e.name === 'AbortError' ? 'O Google demorou mais de 4 minutos para responder. Tente de novo.' : `Sem conexão com o Google: ${e.message}`);
  } finally { clearTimeout(limite); }
  if (!r.ok) sair(explicarErro(r.status, corpo));

  const candidato = corpo.candidates?.[0];
  const pedacos = candidato?.content?.parts || [];
  // Os modelos que "pensam" podem mandar imagens de rascunho (thought: true). Vale a última imagem que não é rascunho.
  const imagens = pedacos.filter((p) => (p.inlineData || p.inline_data) && !p.thought);
  const texto = pedacos.filter((p) => p.text && !p.thought).map((p) => p.text).join(' ').trim();
  if (!imagens.length) {
    const motivo = corpo.promptFeedback?.blockReason || candidato?.finishReason || 'sem motivo informado';
    const porque = {
      IMAGE_SAFETY: 'o Google bloqueou a imagem pelas regras de segurança.',
      IMAGE_PROHIBITED_CONTENT: 'o pedido caiu numa regra de conteúdo proibido.',
      NO_IMAGE: 'o modelo não gerou imagem (só texto). Peça de forma mais direta: "Gere uma imagem de...".',
      SAFETY: 'o pedido foi bloqueado pelas regras de segurança.',
      PROHIBITED_CONTENT: 'o pedido caiu numa regra de conteúdo proibido.',
      IMAGE_RECITATION: 'a imagem ficou parecida demais com algo protegido. Mude o pedido.',
    }[motivo] || `motivo: ${motivo}.`;
    sair(`Nenhuma imagem voltou: ${porque}${texto ? `\nO modelo disse: ${texto}` : ''}`);
  }
  const img = imagens.at(-1).inlineData || imagens.at(-1).inline_data;
  const tipo = img.mimeType || img.mime_type || 'image/png';
  const ext = tipo.includes('jpeg') ? '.jpg' : tipo.includes('webp') ? '.webp' : '.png';
  let arq = quantas > 1 ? saidaBase.replace(/(\.[a-z]+)?$/i, `-${k}$1`) : saidaBase;
  if (extname(arq).toLowerCase() !== ext) {
    arq = arq.replace(/(\.[a-z]+)?$/i, ext);
    if (ext !== '.png') console.log(`(o Google mandou ${tipo}; salvei como ${ext})`);
  }
  writeFileSync(arq, Buffer.from(img.data, 'base64'));
  console.log(`Imagem salva: ${arq}`);
  if (texto) console.log(`O modelo disse: ${texto}`);
}
