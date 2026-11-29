import { config } from './config.js';
import { usingBlob } from './files.js';
import { aiEnabled } from './analyze.js';
import { getYtAccess } from './ytaccess.js';
import { run } from './util.js';

let cache = null; let cacheAt = 0;

async function version(cmd, args) {
  try {
    const r = await run(cmd, args, { timeoutMs: 8000 });
    return { ok: true, version: (r.stdout || r.stderr).split('\n')[0].trim().slice(0, 120) };
  } catch (e) {
    return { ok: false, error: e.code === 'ENOENT' ? 'não instalado' : String(e.message).slice(0, 200) };
  }
}

async function fonts() {
  try {
    const r = await run('fc-list', [':', 'family'], { timeoutMs: 8000 });
    const set = new Set();
    for (const line of r.stdout.split('\n')) { const f = line.split(',')[0].trim(); if (f) set.add(f); }
    return [...set].sort();
  } catch { return []; }
}

// Diz, de forma honesta, o que está ativo e o que falta configurar.
export async function integrationStatus(force = false) {
  if (!force && cache && Date.now() - cacheAt < 60_000 && cache.ytStamp === (await getYtAccess()).updatedAt) return cache;
  const [ffmpeg, ffprobe, ytdlp, fontList] = await Promise.all([
    version(config.ffmpeg, ['-hide_banner', '-version']),
    version(config.ffprobe, ['-hide_banner', '-version']),
    version(config.ytdlp, ['--version']),
    fonts(),
  ]);
  // a API (contêiner web) não recebe o token do worker; AI_VIA_GATEWAY=true informa que o worker usa o AI Gateway
  const yt = await getYtAccess();
  const ytUnlocked = !!(yt.cookies || yt.proxy);
  const youtubeBlocked = process.env.YOUTUBE_SERVER_CAPTURE === 'false' && !ytUnlocked;
  const aiGateway = aiEnabled() || process.env.AI_VIA_GATEWAY === 'true';
  const items = [
    { id: 'ffmpeg', name: 'FFmpeg (captura, recorte e renderização)', ok: ffmpeg.ok && ffprobe.ok, detail: ffmpeg.ok ? ffmpeg.version : ffmpeg.error,
      fix: 'Instale o FFmpeg (apt install ffmpeg) ou defina FFMPEG_PATH / FFPROBE_PATH.', required: true },
    { id: 'transcription', name: 'Transcrição de áudio (Whisper / API compatível)', ok: !!config.transcriptionKey,
      detail: config.transcriptionKey ? `${config.transcriptionModel} em ${config.transcriptionBaseUrl}` : 'sem chave configurada',
      fix: 'Defina OPENAI_API_KEY (ou TRANSCRIPTION_API_KEY + TRANSCRIPTION_BASE_URL para um servidor Whisper próprio). Sem isso não há legendas nem análise de frases.' },
    { id: 'ai', name: 'IA de análise de momentos (Claude)', ok: !!config.anthropicKey || aiGateway,
      detail: config.anthropicKey ? `modelo ${config.aiModel}` : aiGateway ? `modelo ${config.aiModel} via Vercel AI Gateway` : 'sem chave configurada',
      fix: 'Defina ANTHROPIC_API_KEY (ou AI_GATEWAY_API_KEY na Vercel). Sem isso, os cortes são detectados apenas por picos de áudio (modo heurístico, sinalizado em cada corte).' },
    youtubeBlocked
      ? { id: 'youtube', name: 'Lives do YouTube pelo servidor', ok: false, detail: 'o YouTube bloqueia servidores em nuvem ("Sign in to confirm you\'re not a bot")',
        fix: 'Cole cookies de uma conta do YouTube ou um proxy residencial em Integrações → Desbloquear YouTube. No computador, também dá para usar a Captura pela aba.' }
      : { id: 'youtube', name: 'Lives do YouTube', ok: ytdlp.ok && ffmpeg.ok, detail: ytdlp.ok ? `yt-dlp ${ytdlp.version}${ytUnlocked ? ` · acesso por ${[yt.cookies && 'cookies', yt.proxy && 'proxy'].filter(Boolean).join(' + ')}` : ''}` : `yt-dlp ${ytdlp.error}`,
        fix: 'Instale o yt-dlp (pip install yt-dlp) ou defina YTDLP_PATH. Use apenas em transmissões públicas que você tem direito de processar.' },
    { id: 'browser', name: 'Captura pela aba do navegador (qualquer site, inclusive YouTube)', ok: ffmpeg.ok, detail: 'Chrome ou Edge no computador; a aba precisa ficar aberta',
      fix: 'Requer FFmpeg no servidor.' },
    { id: 'twitch', name: 'Transmissões da Twitch', ok: ytdlp.ok && ffmpeg.ok, detail: ytdlp.ok ? `yt-dlp ${ytdlp.version}` : `yt-dlp ${ytdlp.error}`,
      fix: 'Mesmo requisito do YouTube (yt-dlp).' },
    { id: 'url', name: 'Fonte de vídeo direta (HLS .m3u8, MP4, RTMP/SRT remoto)', ok: ffmpeg.ok, detail: ffmpeg.ok ? 'pronto' : 'requer FFmpeg', fix: 'Requer FFmpeg.' },
    { id: 'file', name: 'Envio de gravação (arquivo de vídeo)', ok: ffmpeg.ok && !usingBlob, detail: usingBlob ? 'indisponível na hospedagem Vercel (limite de envio de 4,5 MB por requisição)' : ffmpeg.ok ? `até ${config.maxUploadMb} MB` : 'requer FFmpeg',
      fix: usingBlob ? 'Use um link (YouTube, Twitch, HLS ou MP4 público) ou rode a plataforma em um servidor próprio para enviar arquivos.' : 'Requer FFmpeg.' },
    { id: 'rtmp', name: 'Transmissão própria via RTMP (OBS)', ok: config.rtmpEnabled && ffmpeg.ok,
      detail: config.rtmpEnabled ? `portas ${config.rtmpPortStart}-${config.rtmpPortEnd} em ${config.rtmpPublicHost}` : 'desativado',
      fix: 'Defina RTMP_ENABLED=true, RTMP_PUBLIC_HOST (IP/domínio público) e libere a faixa RTMP_PORT_RANGE no firewall.' },
  ];
  cache = { items, fonts: fontList, ok: Object.fromEntries(items.map((i) => [i.id, i.ok])), ytStamp: yt.updatedAt, ytAccess: { cookies: !!yt.cookies, proxy: yt.proxy ? yt.proxy.replace(/\/\/[^@/]*@/, '//***@') : '' } };
  cacheAt = Date.now();
  return cache;
}
