export function hms(sec) {
  sec = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(s).padStart(2, '0');
}
export function hours(sec) {
  sec = sec || 0;
  if (sec < 3600) return `${Math.round(sec / 60)} min`;
  return `${Math.floor(sec / 3600)}h ${String(Math.round((sec % 3600) / 60)).padStart(2, '0')}min`;
}
export const dateTime = (iso) => iso ? new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
export const timeOnly = (iso) => iso ? new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—';
export const bytes = (b) => !b ? '—' : b > 1e9 ? (b / 1e9).toFixed(2) + ' GB' : (b / 1e6).toFixed(1) + ' MB';

export const CATEGORY = {
  viral: { label: 'Viral', color: 'var(--cat-viral)' },
  impactante: { label: 'Impactante', color: 'var(--cat-impactante)' },
  emocionante: { label: 'Emocionante', color: 'var(--cat-emocionante)' },
  engracado: { label: 'Engraçado', color: 'var(--cat-engracado)' },
};
export const SIGNAL = {
  emocao_na_voz: 'Emoção na voz', frase_de_impacto: 'Frase de impacto', risada: 'Risada', reacao_inesperada: 'Reação inesperada',
  aplauso_comemoracao: 'Aplausos/comemoração', pico_sonoro: 'Pico sonoro', mudanca_de_assunto: 'Mudança de assunto', potencial_viral: 'Potencial viral',
};
export const STATUS = {
  pending: ['Na fila', 'info'], connecting: ['Conectando', 'warn'], waiting: ['Aguardando sinal', 'warn'], live: ['Ao vivo', 'live'],
  ended: ['Finalizada', 'ok'], stopped: ['Encerrada', 'ok'], error: ['Erro', 'bad'],
};
export const KIND = { youtube: 'YouTube', twitch: 'Twitch', url: 'Fonte de vídeo', file: 'Gravação enviada', rtmp: 'RTMP próprio', browser: 'Captura pela aba' };
export const scoreColor = (s) => s >= 85 ? 'linear-gradient(135deg,#8b5cf6,#ec4899)' : s >= 70 ? 'linear-gradient(135deg,#7c3aed,#3b82f6)' : '#3a3a55';
