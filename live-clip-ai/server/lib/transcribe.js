import { config } from './config.js';

export const transcriptionEnabled = () => !!config.transcriptionKey;

// Transcreve um WAV usando a API /audio/transcriptions (OpenAI Whisper ou servidor compatível).
// Retorna tempos absolutos (somando offsetS).
export async function transcribeWav(wav, offsetS = 0, language = config.transcriptionLanguage) {
  if (!transcriptionEnabled()) return null;
  const form = new FormData();
  form.append('file', new Blob([wav], { type: 'audio/wav' }), 'audio.wav');
  form.append('model', config.transcriptionModel);
  form.append('response_format', 'verbose_json');
  form.append('timestamp_granularities[]', 'word');
  form.append('timestamp_granularities[]', 'segment');
  if (language) form.append('language', language);

  const res = await fetch(`${config.transcriptionBaseUrl}/audio/transcriptions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.transcriptionKey}` },
    body: form,
    signal: AbortSignal.timeout(180_000),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    const err = new Error(`Transcrição falhou (${res.status}): ${body.slice(0, 300)}`);
    err.retryable = res.status === 429 || res.status >= 500;
    throw err;
  }
  const j = await res.json();
  const off = (x) => +(Number(x) + offsetS).toFixed(2);
  return {
    text: (j.text || '').trim(),
    language: j.language || language,
    segments: (j.segments || []).map((s) => ({ start: off(s.start), end: off(s.end), text: String(s.text || '').trim() })),
    words: (j.words || []).map((w) => ({ w: String(w.word || '').trim(), s: off(w.start), e: off(w.end) })).filter((w) => w.w),
  };
}
