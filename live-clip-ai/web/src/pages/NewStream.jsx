import { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api, upload } from '../api.js';
import Icon from '../components/Icon.jsx';

const SOURCES = [
  { id: 'youtube', icon: 'youtube', label: 'YouTube', hint: 'Link de uma live pública', placeholder: 'https://www.youtube.com/watch?v=…' },
  { id: 'twitch', icon: 'twitch', label: 'Twitch', hint: 'Canal ao vivo', placeholder: 'https://www.twitch.tv/seu_canal' },
  { id: 'url', icon: 'link', label: 'Fonte de vídeo', hint: 'HLS, MP4, SRT, RTSP ou arquivo', placeholder: 'https://…/playlist.m3u8' },
  { id: 'browser', icon: 'live', label: 'Captura pela aba', hint: 'Qualquer live aberta no seu navegador', placeholder: 'https://www.youtube.com/watch?v=… (opcional)' },
  { id: 'rtmp', icon: 'rtmp', label: 'RTMP próprio', hint: 'Envie direto do OBS' },
];

const isMobile = typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

export default function NewStream() {
  const nav = useNavigate();
  const [integ, setInteg] = useState(null);
  const [src, setSrc] = useState('youtube');
  const [urlMode, setUrlMode] = useState('link');
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);
  const [drag, setDrag] = useState(false);
  const [rights, setRights] = useState(false);
  const [settings, setSettings] = useState({ minScore: 60, topN: 15, autoClip: true, language: 'pt' });
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(null);
  const [err, setErr] = useState('');
  const fileRef = useRef();
  useEffect(() => { api('/api/integrations').then(setInteg).catch((e) => setErr(e.message)); }, []);

  const itemFor = (id) => integ?.items.find((i) => i.id === (id === 'url' && urlMode === 'file' ? 'file' : id));
  const current = itemFor(src);
  const enabled = current?.ok;
  const ai = integ?.items.find((i) => i.id === 'ai'); const tr = integ?.items.find((i) => i.id === 'transcription');

  const start = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      let s;
      if (src === 'url' && urlMode === 'file') {
        if (!file) throw new Error('Selecione um arquivo de vídeo');
        const form = new FormData();
        form.append('title', title || file.name);
        form.append('rightsConfirmed', String(rights));
        Object.entries(settings).forEach(([k, v]) => form.append(k, String(v)));
        form.append('file', file);
        setProgress(0);
        s = await upload('/api/streams/upload', form, setProgress);
      } else {
        s = await api('/api/streams', { method: 'POST', body: { kind: src === 'rtmp' || src === 'browser' ? src : undefined, url, title, rightsConfirmed: rights, settings } });
      }
      nav(`/live/${s.id}`);
    } catch (x) { setErr(x.message); } finally { setBusy(false); setProgress(null); }
  };

  return (
    <div className="stack" style={{ maxWidth: 920 }}>
      <div className="topbar"><div><h1>Nova transmissão</h1><p>Conecte uma live. A IA acompanha em segundo plano — você pode fechar o navegador.</p></div></div>
      <form className="card stack fade-in" onSubmit={start}>
        <div className="source-tabs">
          {SOURCES.filter((s) => !(isMobile && s.id === 'browser')).map((s) => {
            const it = integ?.items.find((i) => i.id === s.id);
            return (
              <button type="button" key={s.id} className={`source-tab ${src === s.id ? 'on' : ''} ${it && !it.ok && !(s.id === 'url') ? 'off' : ''}`} onClick={() => { setSrc(s.id); setErr(''); }}>
                <Icon name={s.icon} /><b>{s.label}</b><span className="dim small">{s.hint}</span>
                {it && !it.ok && s.id !== 'url' && <span className="pill warn">Requer configuração</span>}
              </button>
            );
          })}
        </div>

        {integ && current && !current.ok && (
          <div className="notice"><b>{current.name} não está disponível neste servidor.</b><br />{current.fix}{' '}
            <div className="row" style={{ marginTop: 8 }}>
              <Link className="btn sm" to="/integracoes#youtube">Desbloquear o YouTube</Link>
              {!isMobile && ['youtube', 'twitch'].includes(src) && integ.items.find((i) => i.id === 'browser')?.ok && <button type="button" className="btn sm ghost" onClick={() => setSrc('browser')}>Usar captura pela aba (computador)</button>}
            </div>
          </div>
        )}
        {src === 'browser' && (
          <div className="notice info">O site grava a aba onde a live está tocando (vídeo e som), pela sua internet, e envia trechos de 30 s para a IA analisar. Funciona com YouTube, Twitch, Instagram ou qualquer site. Use Chrome ou Edge no computador e mantenha a aba aberta durante a live.</div>
        )}

        {src === 'url' && (
          <div className="seg"><button type="button" className={urlMode === 'link' ? 'on' : ''} onClick={() => setUrlMode('link')}>Link de vídeo</button><button type="button" className={urlMode === 'file' ? 'on' : ''} onClick={() => setUrlMode('file')}>Enviar gravação</button></div>
        )}

        {src === 'rtmp' ? (
          <div className="notice info">Ao iniciar, a plataforma gera um <b>servidor RTMP e uma chave exclusivos</b> para esta transmissão. No OBS, vá em Configurações → Transmissão → Serviço "Personalizado" e cole os dados exibidos. Use a saída extra (plugin "Multiple RTMP outputs") para transmitir ao mesmo tempo para sua plataforma e para cá.</div>
        ) : src === 'url' && urlMode === 'file' ? (
          <div className={`dropzone ${drag ? 'drag' : ''}`} onClick={() => fileRef.current.click()} onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]); }}>
            <Icon name="upload" size={26} /><div style={{ marginTop: 8 }}>{file ? <b style={{ color: 'var(--text)' }}>{file.name} · {(file.size / 1e6).toFixed(0)} MB</b> : 'Arraste a gravação da live aqui ou clique para escolher'}</div>
            <div className="dim small" style={{ marginTop: 4 }}>MP4, MOV, MKV, WEBM, FLV, TS ou AVI {integ && `· até ${integ.items.find((i) => i.id === 'file')?.detail?.replace('até ', '')}`}</div>
            <input ref={fileRef} type="file" accept="video/*,.mkv,.flv,.ts" hidden onChange={(e) => setFile(e.target.files[0] || null)} />
          </div>
        ) : (
          <label className="field">{src === 'browser' ? 'Link da live (opcional, para abrir e dar nome)' : 'Link da transmissão'}
            <input className="input" type="url" required={src !== 'browser'} value={url} onChange={(e) => setUrl(e.target.value)} placeholder={SOURCES.find((s) => s.id === src).placeholder} />
          </label>
        )}

        <label className="field">Nome da transmissão (opcional)<input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Preenchido automaticamente quando possível" maxLength={140} /></label>

        <details>
          <summary className="muted" style={{ cursor: 'pointer', fontWeight: 600 }}>Ajustes da IA</summary>
          <div className="grid g3" style={{ marginTop: 14 }}>
            <label className="field">Nota mínima para gerar vídeo: <b style={{ color: 'var(--text)' }}>{settings.minScore}</b>
              <input type="range" min="30" max="95" value={settings.minScore} onChange={(e) => setSettings({ ...settings, minScore: +e.target.value })} /></label>
            <label className="field">Melhores momentos ao final
              <input className="input" type="number" min="1" max="50" value={settings.topN} onChange={(e) => setSettings({ ...settings, topN: +e.target.value })} /></label>
            <label className="field">Idioma da live
              <select className="input" value={settings.language} onChange={(e) => setSettings({ ...settings, language: e.target.value })}>
                <option value="pt">Português</option><option value="en">Inglês</option><option value="es">Espanhol</option>
              </select></label>
          </div>
          <label className="check" style={{ marginTop: 12 }}><input type="checkbox" checked={settings.autoClip} onChange={(e) => setSettings({ ...settings, autoClip: e.target.checked })} />Gerar o vídeo de cada corte automaticamente assim que for detectado</label>
        </details>

        {integ && (!ai?.ok || !tr?.ok) && (
          <div className="notice">
            {!tr?.ok && <div><b>Transcrição desativada.</b> {tr?.fix}</div>}
            {!ai?.ok && <div style={{ marginTop: tr?.ok ? 0 : 6 }}><b>IA de análise desativada.</b> {ai?.fix}</div>}
          </div>
        )}

        <label className="check"><input type="checkbox" checked={rights} onChange={(e) => setRights(e.target.checked)} />
          Confirmo que sou o titular desta transmissão ou tenho autorização para gravá-la e editá-la, e que ela é pública. A plataforma não captura conteúdo privado, pago ou protegido.</label>

        {err && <div className="notice bad">{err}</div>}
        {progress != null && <div className="muted small">Enviando… {Math.round(progress * 100)}%<div style={{ height: 6, background: 'var(--bg2)', borderRadius: 4, marginTop: 6 }}><div style={{ width: `${progress * 100}%`, height: '100%', background: 'var(--grad)', borderRadius: 4, transition: 'width .2s' }} /></div></div>}

        <div className="row"><button className="btn primary lg" disabled={busy || !rights || (integ && !enabled)}>{busy ? <span className="spin" /> : <Icon name="play" fill size={14} />}INICIAR MONITORAMENTO</button>
          {!rights && <span className="dim small">Confirme a autorização para continuar.</span>}</div>
      </form>
    </div>
  );
}
