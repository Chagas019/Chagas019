import { useEffect, useRef, useState } from 'react';
import { upload } from '@vercel/blob/client';
import { api } from '../api.js';
import Icon from './Icon.jsx';
import { useToast } from './ui.jsx';
import { hms } from '../fmt.js';

const CHUNK_MS = 30_000;
const supported = typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getDisplayMedia && typeof MediaRecorder !== 'undefined'
  && !/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

// Grava a aba escolhida (vídeo + som) em trechos de 30 s e envia cada um ao servidor,
// que analisa exatamente como uma live captada por link.
export default function BrowserCapture({ stream, onChange }) {
  const toast = useToast();
  const [phase, setPhase] = useState('idle'); // idle | recording | paused
  const [sent, setSent] = useState(0);
  const [pending, setPending] = useState(0);
  const [failed, setFailed] = useState(0);
  const [noAudio, setNoAudio] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const st = useRef({ media: null, rec: null, active: false, t0: 0, lastEnd: 0, index: 0, frameTimer: null, tick: null, wake: null });
  const videoRef = useRef();

  useEffect(() => {
    const warn = (e) => { if (st.current.active) { e.preventDefault(); e.returnValue = ''; } };
    addEventListener('beforeunload', warn);
    return () => { removeEventListener('beforeunload', warn); stopAll(false); };
  }, []); // eslint-disable-line

  async function send(blob, index, offsetMs, attempt = 1) {
    setPending((p) => p + 1);
    try {
      if (stream.uploadMode === 'blob') {
        const r = await upload(`chunks/${stream.id}/${String(index).padStart(5, '0')}.webm`, blob, {
          access: 'public', handleUploadUrl: `/api/streams/${stream.id}/chunk-upload`, contentType: 'video/webm', multipart: blob.size > 8e6,
        });
        await api(`/api/streams/${stream.id}/chunks`, { method: 'POST', body: { url: r.url, index, offsetMs } });
      } else {
        const res = await fetch(`/api/streams/${stream.id}/chunk?index=${index}&offsetMs=${Math.round(offsetMs)}`, { method: 'POST', headers: { 'Content-Type': 'video/webm' }, body: blob });
        if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `Erro ${res.status}`);
      }
      setSent((n) => n + 1);
      if (index === 0) onChange?.();
    } catch (e) {
      if (attempt < 3) { setTimeout(() => send(blob, index, offsetMs, attempt + 1), 3000 * attempt); }
      else { setFailed((n) => n + 1); toast(`Um trecho não foi enviado: ${e.message}`, true); }
    } finally { setPending((p) => p - 1); }
  }

  function cycle() {
    const s = st.current; if (!s.active) return;
    const mime = ['video/webm;codecs=vp8,opus', 'video/webm;codecs=vp9,opus', 'video/webm'].find((t) => MediaRecorder.isTypeSupported(t));
    const rec = new MediaRecorder(s.media, { mimeType: mime, videoBitsPerSecond: 2_500_000, audioBitsPerSecond: 128_000 });
    const parts = []; const offsetMs = performance.now() - s.t0; const index = s.index++;
    rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
    rec.onstop = () => {
      s.lastEnd = performance.now() - s.t0;
      const blob = new Blob(parts, { type: 'video/webm' });
      if (blob.size > 1000) send(blob, index, offsetMs);
      cycle();
    };
    rec.start(1000);
    s.rec = rec;
    setTimeout(() => { if (rec.state !== 'inactive') rec.stop(); }, CHUNK_MS);
  }

  async function pushFrame() {
    const v = videoRef.current; if (!v || !v.videoWidth) return;
    const c = document.createElement('canvas'); c.width = 640; c.height = Math.round(640 * v.videoHeight / v.videoWidth);
    c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
    c.toBlob((b) => b && fetch(`/api/streams/${stream.id}/frame`, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: b }).catch(() => {}), 'image/jpeg', 0.65);
  }

  async function start() {
    try {
      const media = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30, height: { ideal: 720 } },
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
        preferCurrentTab: false, selfBrowserSurface: 'exclude', surfaceSwitching: 'include', systemAudio: 'include',
      });
      const s = st.current;
      s.media = media; s.active = true; s.t0 = performance.now() - s.lastEnd;
      setNoAudio(media.getAudioTracks().length === 0);
      videoRef.current.srcObject = media; videoRef.current.play().catch(() => {});
      media.getVideoTracks()[0].addEventListener('ended', () => { stopAll(true); toast('O compartilhamento da aba foi encerrado.'); });
      cycle();
      s.frameTimer = setInterval(pushFrame, 8000); setTimeout(pushFrame, 1500);
      s.tick = setInterval(() => setElapsed((performance.now() - s.t0) / 1000), 1000);
      try { s.wake = await navigator.wakeLock?.request('screen'); } catch { /* opcional */ }
      setPhase('recording');
    } catch (e) {
      if (e?.name !== 'NotAllowedError') toast(`Não foi possível capturar a aba: ${e.message}`, true);
    }
  }

  function stopAll(paused) {
    const s = st.current; s.active = false;
    clearInterval(s.frameTimer); clearInterval(s.tick);
    if (s.rec && s.rec.state !== 'inactive') s.rec.stop();
    s.media?.getTracks().forEach((t) => t.stop()); s.media = null;
    try { s.wake?.release(); } catch { /* opcional */ }
    if (videoRef.current) videoRef.current.srcObject = null;
    setPhase(paused ? 'paused' : 'idle');
  }

  async function finish() {
    stopAll(false);
    const wait = () => new Promise((r) => setTimeout(r, 500));
    for (let i = 0; i < 120 && document.querySelector('[data-pending]')?.dataset.pending !== '0'; i++) await wait();
    try { await api(`/api/streams/${stream.id}/stop`, { method: 'POST', body: {} }); toast('Monitoramento encerrado. A IA está finalizando os cortes.'); onChange?.(); }
    catch (e) { toast(e.message, true); }
  }

  async function convert() {
    try {
      await api(`/api/streams/${stream.id}/stop`, { method: 'POST', body: {} });
      if (!stream.sourceUrl) { location.href = '/nova'; return; }
      const s = await api('/api/streams', { method: 'POST', body: { url: stream.sourceUrl, title: stream.title, rightsConfirmed: true, settings: stream.settings } });
      location.href = `/live/${s.id}`;
    } catch (e) {
      toast(e.message, true);
      if (/não está/.test(e.message)) setTimeout(() => (location.href = '/integracoes#youtube'), 1500);
    }
  }

  if (!supported) {
    return (
      <div className="notice">
        <b>Esta transmissão usa a captura pela aba, que só funciona no computador (Chrome ou Edge).</b> O celular não permite que uma página grave outra.
        <div style={{ marginTop: 8 }}>Para acompanhar pelo celular, encerre esta e crie uma nova transmissão pelo <b>link do YouTube</b>: o servidor capta sozinho, depois que o YouTube for desbloqueado em Integrações.</div>
        <div className="row" style={{ marginTop: 10 }}>
          <button className="btn sm" onClick={convert}>Encerrar e captar pelo link</button>
          <a className="btn sm ghost" href="/integracoes#youtube">Desbloquear YouTube</a>
        </div>
      </div>
    );
  }

  return (
    <div className="card stack">
      <div className="row between">
        <div className="row"><Icon name="live" /><h2>Captura pela aba</h2>
          {phase === 'recording' && <span className="pill live"><span className="dot" />Gravando · {hms(elapsed)}</span>}</div>
        <div className="row">
          {phase !== 'recording' && <button className="btn primary" onClick={start}><Icon name="play" fill size={14} />{phase === 'paused' ? 'Retomar captura' : 'Escolher a aba da live'}</button>}
          {phase === 'recording' && <button className="btn" onClick={() => stopAll(true)}><Icon name="pause" fill size={14} />Pausar</button>}
          <button className="btn danger" onClick={finish}><Icon name="stop" fill size={12} />Encerrar monitoramento</button>
        </div>
      </div>
      {phase === 'idle' && (
        <ol className="muted" style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7 }}>
          <li>Abra a live {stream.sourceUrl ? <a href={stream.sourceUrl} target="_blank" rel="noreferrer">neste link</a> : 'no YouTube, Twitch ou outro site'} em outra aba deste navegador e dê play.</li>
          <li>Volte aqui e clique em <b>Escolher a aba da live</b>.</li>
          <li>Selecione a aba da live e deixe marcado <b>Compartilhar áudio da guia</b>.</li>
          <li>Mantenha as duas abas abertas. A IA analisa no servidor a cada 30 segundos.</li>
        </ol>
      )}
      {noAudio && phase === 'recording' && <div className="notice bad">A aba está sendo gravada <b>sem som</b>. Pause, clique em Retomar e marque <b>Compartilhar áudio da guia</b>: a análise depende do áudio.</div>}
      <div className="preview" style={{ display: phase === 'recording' ? 'block' : 'none' }}><video ref={videoRef} muted playsInline /></div>
      <div className="row small muted" data-pending={pending}>
        <span>{sent} trechos enviados</span>{pending > 0 && <span>· enviando {pending}…</span>}{failed > 0 && <span style={{ color: '#fca5a5' }}>· {failed} com falha</span>}
      </div>
    </div>
  );
}
