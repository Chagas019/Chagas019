import fs from 'node:fs';
import Anthropic from '@anthropic-ai/sdk';
import { config } from './config.js';
import { clamp } from './util.js';
import { FRAME_S } from './audio.js';

// Na Vercel, processos contínuos recebem um token OIDC rotativo em arquivo, aceito pelo AI Gateway.
const oidcFile = () => process.env.VERCEL_OIDC_TOKEN_FILE;
function gatewayToken() {
  if (config.aiGatewayKey) return config.aiGatewayKey;
  try { if (oidcFile()) return fs.readFileSync(oidcFile(), 'utf8').trim(); } catch { /* sem arquivo */ }
  return process.env.VERCEL_OIDC_TOKEN || '';
}
export const aiEnabled = () => !!(config.anthropicKey || gatewayToken());
const viaGateway = () => !config.anthropicKey && !!gatewayToken();
export const CATEGORIES = ['viral', 'emocionante', 'engracado', 'impactante'];

let client = null;
// o token OIDC muda com o tempo: um cliente novo por chamada no modo gateway
const getClient = () => (viaGateway()
  ? new Anthropic({ apiKey: gatewayToken(), baseURL: 'https://ai-gateway.vercel.sh' })
  : (client ||= new Anthropic()));

const MOMENT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['topic', 'topic_changed', 'moments'],
  properties: {
    topic: { type: 'string', description: 'Assunto principal deste trecho, em poucas palavras.' },
    topic_changed: { type: 'boolean', description: 'true se o assunto mudou em relação ao assunto anterior informado.' },
    moments: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['start', 'end', 'score', 'category', 'title', 'description', 'reason', 'signals', 'keywords'],
        properties: {
          start: { type: 'number', description: 'Início em segundos (mesma escala dos tempos da transcrição).' },
          end: { type: 'number', description: 'Fim em segundos.' },
          score: { type: 'integer', description: 'Relevância de 0 a 100.' },
          category: { type: 'string', enum: CATEGORIES },
          title: { type: 'string', description: 'Título curto e chamativo para o vídeo (máx. 60 caracteres).' },
          description: { type: 'string', description: 'Descrição de 1 a 2 frases para a publicação.' },
          reason: { type: 'string', description: 'Por que este momento foi escolhido, citando os sinais observados.' },
          signals: { type: 'array', items: { type: 'string', enum: ['emocao_na_voz', 'frase_de_impacto', 'risada', 'reacao_inesperada', 'aplauso_comemoracao', 'pico_sonoro', 'mudanca_de_assunto', 'potencial_viral'] } },
          keywords: { type: 'array', items: { type: 'string' }, description: 'Até 6 palavras da transcrição que merecem destaque na legenda.' },
        },
      },
    },
  },
};

const SYSTEM = `Você é o editor-chefe de cortes de uma plataforma que acompanha lives e transforma os melhores momentos em vídeos curtos (TikTok, Reels, Shorts).
Você recebe a transcrição com tempos (em segundos desde o início da captura) e eventos de áudio MEDIDOS (picos de intensidade e ruído de banda larga, típico de aplausos/comemoração) de um trecho da live.

Regras:
- Indique apenas momentos que realmente se sustentam sozinhos como vídeo curto: frase de impacto, história com desfecho, reação forte, risada, comemoração, revelação, opinião polêmica, virada de assunto marcante.
- Cada momento deve ter entre 15 e 75 segundos, começar um pouco antes do gancho e terminar após o desfecho (não corte no meio de uma frase).
- Os tempos precisam estar dentro do intervalo do trecho informado.
- Baseie-se apenas no que está na transcrição e nos eventos de áudio. Não invente falas. Risadas só contam se aparecerem na transcrição (ex.: "kkkk", "haha", "[risos]") ou se forem claramente indicadas pelo contexto junto de um evento de áudio.
- Pontuação: 85-100 excepcional e com alto potencial viral; 70-84 muito bom; 50-69 aproveitável; abaixo de 50 não inclua.
- Se nada no trecho merecer corte, devolva a lista vazia. É melhor devolver nada do que um corte fraco.
- Escreva títulos, descrições e motivos em português do Brasil.`;

function fmtTranscript(segments) {
  return segments.map((s) => `[${s.start.toFixed(1)}–${s.end.toFixed(1)}] ${s.text}`).join('\n');
}

// Analisa uma janela da live com Claude. Retorna momentos já normalizados.
export async function analyzeWindow({ windowStart, windowEnd, transcriptSegments, audioEvents, previousTopic, streamTitle, images = [] }) {
  const user = `Live: "${streamTitle}"
Trecho: ${windowStart.toFixed(1)}s a ${windowEnd.toFixed(1)}s
Assunto anterior: ${previousTopic || '(início da análise)'}

Eventos de áudio medidos (excessDb = quanto acima da média da própria live):
${audioEvents.length ? audioEvents.map((e) => `- ${e.type} de ${e.start}s a ${e.end}s, +${e.excessDb} dB, planicidade ${e.flatness}`).join('\n') : '- nenhum evento acima da média'}

Transcrição:
${transcriptSegments.length ? fmtTranscript(transcriptSegments) : '(sem fala transcrita neste trecho)'}`;

  const gateway = viaGateway();
  const text = images.length
    ? `${user}\n\nAs imagens são quadros do trecho nos momentos de pico. Use-as só para entender o contexto visual; não invente falas.`
    : user;
  const content = [...images.map((data) => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data } })), { type: 'text', text: gateway ? `${text}\n\nResponda SOMENTE com um objeto JSON neste formato (sem texto antes ou depois): ${JSON.stringify(MOMENT_SCHEMA)}` : text }];
  const params = {
    model: gateway ? `anthropic/${config.aiModel}` : config.aiModel,
    max_tokens: 16000,
    system: SYSTEM,
    messages: [{ role: 'user', content }],
    ...(gateway ? {} : { output_config: { effort: config.aiEffort, format: { type: 'json_schema', schema: MOMENT_SCHEMA } } }),
  };
  const c = getClient();
  const response = config.aiFallbacks && !gateway
    ? await c.beta.messages.create({ ...params, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' })
    : await c.messages.create(params);

  if (response.stop_reason === 'refusal') {
    return { topic: previousTopic, topicChanged: false, moments: [], refused: true };
  }
  const out = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  const parsed = JSON.parse(gateway ? out.slice(out.indexOf('{'), out.lastIndexOf('}') + 1) : out);
  const moments = (parsed.moments || [])
    .map((m) => normalizeMoment(m, windowStart, windowEnd))
    .filter((m) => m && m.score >= 50);
  return { topic: parsed.topic, topicChanged: !!parsed.topic_changed, moments, usage: response.usage };
}

export function normalizeMoment(m, windowStart, windowEnd) {
  let start = clamp(Number(m.start), windowStart, windowEnd);
  let end = clamp(Number(m.end), windowStart, windowEnd);
  if (!(end > start)) return null;
  if (end - start > 90) end = start + 90;
  if (end - start < 8) return null;
  return {
    start: +start.toFixed(2), end: +end.toFixed(2),
    score: clamp(Math.round(Number(m.score) || 0), 0, 100),
    category: CATEGORIES.includes(m.category) ? m.category : 'viral',
    title: String(m.title || 'Momento da live').slice(0, 90),
    description: String(m.description || '').slice(0, 400),
    reason: String(m.reason || '').slice(0, 600),
    signals: Array.isArray(m.signals) ? m.signals.slice(0, 8) : [],
    keywords: Array.isArray(m.keywords) ? m.keywords.map(String).slice(0, 8) : [],
  };
}

const LAUGH_RE = /\b(k{3,}|(ha){2,}h?|(rs){2,}|hah+a|kkk+)\b|\[(risos|risadas|laughter|laughs)\]/i;
const CHEER_RE = /\[(aplausos|applause|cheering|gritos)\]/i;

// Detecção sem IA: usa somente sinais medidos (áudio) e marcadores literais da transcrição.
// Cada corte é marcado como "heuristica" para o usuário saber que não houve análise de contexto.
export function heuristicMoments({ windowStart, windowEnd, audioEvents, transcriptSegments, fmt }) {
  const out = [];
  for (const e of audioEvents) {
    if (e.excessDb < 8 && e.type === 'pico_sonoro') continue;
    let score = 45 + (e.excessDb - 6) * 4 + Math.min(e.duration, 8) * 2 + (e.type === 'aplauso_ou_comemoracao' ? 8 : 0);
    const start = clamp(e.peakT - 15, windowStart, windowEnd);
    const end = clamp(Math.max(e.end + 6, e.peakT + 8), windowStart, windowEnd);
    const near = transcriptSegments.filter((s) => s.end >= start && s.start <= end);
    const laugh = near.some((s) => LAUGH_RE.test(s.text));
    const cheer = near.some((s) => CHEER_RE.test(s.text)) || e.type === 'aplauso_ou_comemoracao';
    if (laugh) score += 8;
    score = clamp(Math.round(score), 0, 92);
    if (score < 50 || end - start < 8) continue;
    const category = laugh ? 'engracado' : cheer ? 'emocionante' : 'impactante';
    const label = laugh ? 'Risadas' : cheer ? 'Aplausos/comemoração' : e.type === 'intensidade_sustentada' ? 'Intensidade sustentada' : 'Pico de intensidade';
    const signals = ['pico_sonoro']; if (laugh) signals.push('risada'); if (cheer) signals.push('aplauso_comemoracao');
    out.push({
      start: +start.toFixed(2), end: +end.toFixed(2), score, category,
      title: `${label} em ${fmt(e.peakT)}`,
      description: near.length ? near.map((s) => s.text).join(' ').slice(0, 300) : 'Momento com reação sonora forte na live.',
      reason: `Detectado por áudio: +${e.excessDb} dB acima da média da live por ${e.duration}s (${e.type.replace(/_/g, ' ')})${laugh ? '; transcrição indica risadas' : ''}. Configure a IA para análise de contexto e títulos melhores.`,
      signals, keywords: [],
    });
  }
  return out;
}

export { FRAME_S };
