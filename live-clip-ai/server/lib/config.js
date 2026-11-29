import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

// Carrega .env simples (sem dependência externa). Variáveis já definidas têm prioridade.
const envFile = path.join(root, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m || line.trim().startsWith('#')) continue;
    const val = m[2].replace(/^["']|["']$/g, '');
    if (process.env[m[1]] === undefined) process.env[m[1]] = val;
  }
}

const env = process.env;
const int = (v, d) => (v === undefined || v === '' ? d : Number.parseInt(v, 10));
const bool = (v, d) => (v === undefined || v === '' ? d : ['1', 'true', 'yes', 'sim'].includes(String(v).toLowerCase()));

const dataDir = path.resolve(root, env.DATA_DIR || 'data');

export const config = {
  root,
  port: int(env.PORT, 8080),
  host: env.HOST || '0.0.0.0',
  dataDir,
  dbPath: path.join(dataDir, 'liveclip.db'),
  storageDir: path.join(dataDir, 'storage'),
  webDist: path.join(root, 'web', 'dist'),
  allowSignup: bool(env.ALLOW_SIGNUP, true),
  secureCookies: bool(env.SECURE_COOKIES, false),
  maxUploadMb: int(env.MAX_UPLOAD_MB, 4096),

  ffmpeg: env.FFMPEG_PATH || 'ffmpeg',
  ffprobe: env.FFPROBE_PATH || 'ffprobe',
  ytdlp: env.YTDLP_PATH || 'yt-dlp',

  segmentSeconds: int(env.SEGMENT_SECONDS, 30),
  maxCaptureHeight: int(env.MAX_CAPTURE_HEIGHT, 1080),
  workerConcurrency: int(env.WORKER_CONCURRENCY, 2),
  clipPadSeconds: int(env.CLIP_PAD_SECONDS, 8),

  // IA de análise (Claude)
  anthropicKey: env.ANTHROPIC_API_KEY || env.ANTHROPIC_AUTH_TOKEN || '',
  // Alternativa: Vercel AI Gateway (endpoint compatível com a API de Mensagens da Anthropic)
  aiGatewayKey: env.AI_GATEWAY_API_KEY || '',
  aiModel: env.AI_MODEL || 'claude-opus-5-5',
  aiEffort: env.AI_EFFORT || 'medium',
  aiFallbacks: bool(env.AI_FALLBACKS, true),

  // Transcrição (API compatível com OpenAI /audio/transcriptions — OpenAI Whisper,
  // ou servidores próprios como faster-whisper-server / speaches)
  transcriptionKey: env.TRANSCRIPTION_API_KEY || env.OPENAI_API_KEY || '',
  transcriptionBaseUrl: (env.TRANSCRIPTION_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, ''),
  transcriptionModel: env.TRANSCRIPTION_MODEL || 'whisper-1',
  transcriptionLanguage: env.TRANSCRIPTION_LANGUAGE || 'pt',

  // RTMP próprio (ffmpeg em modo listen, uma porta por transmissão)
  rtmpEnabled: bool(env.RTMP_ENABLED, false),
  rtmpPortStart: int((env.RTMP_PORT_RANGE || '19350-19399').split('-')[0], 19350),
  rtmpPortEnd: int((env.RTMP_PORT_RANGE || '19350-19399').split('-')[1], 19399),
  rtmpPublicHost: env.RTMP_PUBLIC_HOST || 'localhost',
};

fs.mkdirSync(config.storageDir, { recursive: true });
