import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api.js';
import { Score, Category, MethodPill, useToast } from '../components/ui.jsx';
import Icon from '../components/Icon.jsx';
import { hms, timeOnly, bytes, SIGNAL } from '../fmt.js';

const FORMATS = [['9:16', 'Vertical 9:16', 9 / 16], ['16:9', 'Horizontal 16:9', 16 / 9], ['1:1', 'Quadrado 1:1', 1]];
const PRESET_OF = { '9:16': 'vertical', '16:9': 'horizontal', '1:1': 'square' };
const EXPORTS = [['vertical', 'TikTok · Reels · Shorts', '1080×1920'], ['horizontal', 'YouTube', '1920×1080'], ['square', 'Quadrado', '1080×1080']];
const norm = (w) => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}]/gu, '');
const fmtT = (t) => `${hms(t)}.${Math.floor((t % 1) * 10)}`;

// Mesmo agrupamento de legenda usado na renderização do servidor (tempo do arquivo-fonte).
function captionLines(words, perLine) {
  const lines = []; let cur = [];
  for (const w of words) {
    const last = cur[cur.length - 1];
    if (cur.length >= perLine || (last && w.s - last.e > 0.8) || /[.!?]$/.test(last?.w || '')) { if (cur.length) lines.push(cur); cur = []; }
    cur.push(w);
  }
  if (cur.length) lines.push(cur);
  return lines.map((ws, i) => ({ words: ws, start: ws[0].s, end: Math.min(ws[ws.length - 1].e + 0.15, lines[i + 1]?.[0]?.s ?? Infinity) }));
}

function Preview({ m, edit, words, videoRef, time }) {
  const boxRef = useRef();
  const [box, setBox] = useState({ w: 600, h: 520 });
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: Math.max(380, Math.min(640, window.innerHeight - 260)) }));
    ro.observe(boxRef.current); return () => ro.disconnect();
  }, []);
  const ratio = FORMATS.find((f) => f[0] === edit.format)[2];
  let Fh = box.h, Fw = Fh * ratio; if (Fw > box.w - 36) { Fw = box.w - 36; Fh = Fw / ratio; }
  const src = (m.width || 16) / (m.height || 9);
  let vw, vh, left, top;
  if (src > ratio) { vh = Fh; vw = Fh * src; left = -(vw - Fw) * edit.cropX; top = 0; }
  else { vw = Fw; vh = Fw / src; left = 0; top = (Fh - vh) / 2; }
  const k = Fw / 1080 * (edit.format === '16:9' ? 0.75 : 1);
  const cap = edit.captions;
  const line = cap.enabled ? captionLines(words, cap.wordsPerLine).find((l) => time >= l.start && time < l.end) : null;
  const hl = new Set(edit.highlightWords.map(norm));
  const capPos = cap.position === 'top' ? { top: `${edit.title.enabled ? 17 : 7}%` } : cap.position === 'middle' ? { top: '50%', transform: 'translateY(-50%)' } : { bottom: `${edit.format === '9:16' ? 20 : 8}%` };
  return (
    <div ref={boxRef} className="stage">
      <div className="frame" style={{ width: Fw, height: Fh }}>
        <video ref={videoRef} src={`/api/moments/${m.id}/source.mp4`} playsInline preload="auto" style={{ width: vw, height: vh, left, top }} />
        {edit.title.enabled && edit.title.text && (
          <div className="ttl" style={{ top: `${edit.format === '9:16' ? 8.5 : 4.5}%`, fontSize: (edit.format === '16:9' ? 54 : 64) * Fw / 1080, fontFamily: cap.font }}>
            <span style={{ background: edit.title.background, color: edit.title.color }}>{edit.title.text}</span>
          </div>
        )}
        {line && (
          <div className="cap" style={{ ...capPos, fontSize: cap.size * k, color: cap.color, fontFamily: cap.font, WebkitTextStroke: `${Math.max(1, cap.size * k / 14)}px ${cap.outline}` }}>
            {line.words.map((w, i) => {
              const active = time >= w.s && (i === line.words.length - 1 || time < line.words[i + 1].s);
              return <span key={i} style={{ color: hl.has(norm(w.w)) ? cap.highlightColor : undefined, display: 'inline-block', transform: active ? 'scale(1.12)' : 'none', margin: '0 .12em', transition: 'transform .08s' }}>{cap.uppercase ? w.w.toUpperCase() : w.w}</span>;
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function Timeline({ duration, edit, setEdit, time, seek, words, pendingCut }) {
  const ref = useRef();
  const drag = useRef(null);
  const pct = (t) => `${(t / duration) * 100}%`;
  const toT = (clientX) => { const r = ref.current.getBoundingClientRect(); return Math.max(0, Math.min(duration, ((clientX - r.left) / r.width) * duration)); };
  const onDown = (e) => {
    const which = e.target.dataset.handle;
    if (which) { drag.current = which; e.currentTarget.setPointerCapture(e.pointerId); e.preventDefault(); return; }
    seek(toT(e.clientX));
  };
  const onMove = (e) => {
    if (!drag.current) return;
    const t = +toT(e.clientX).toFixed(2);
    if (drag.current === 'in') setEdit((ed) => ({ ...ed, in: Math.min(t, ed.out - 1) }));
    else setEdit((ed) => ({ ...ed, out: Math.max(t, ed.in + 1) }));
    seek(t);
  };
  return (
    <div ref={ref} className="timeline" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={() => (drag.current = null)} aria-label="Linha do tempo">
      <svg className="wave" viewBox={`0 0 ${duration} 64`} preserveAspectRatio="none">
        {words.map((w, i) => <rect key={i} x={w.s} width={Math.max(0.05, w.e - w.s)} y={22} height={20} rx={0} fill="rgba(167,139,250,.35)" />)}
      </svg>
      <div className="keep" style={{ left: pct(edit.in), width: pct(edit.out - edit.in) }} />
      {edit.cuts.map((c, i) => <div key={i} className="cut" style={{ left: pct(c.start), width: pct(c.end - c.start) }} />)}
      {pendingCut != null && <div className="cut" style={{ left: pct(Math.min(pendingCut, time)), width: pct(Math.abs(time - pendingCut)), opacity: .6 }} />}
      <div className="handle" data-handle="in" style={{ left: pct(edit.in) }} title="Arraste para ajustar o início" />
      <div className="handle" data-handle="out" style={{ left: pct(edit.out) }} title="Arraste para ajustar o fim" />
      <div className="head" style={{ left: pct(time) }} />
    </div>
  );
}

export default function Editor() {
  const { id } = useParams();
  const toast = useToast();
  const [m, setM] = useState(null);
  const [words, setWords] = useState([]);
  const [exportsList, setExports] = useState([]);
  const [edit, setEditRaw] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [fonts, setFonts] = useState([]);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [pendingCut, setPendingCut] = useState(null);
  const [newWord, setNewWord] = useState('');
  const [previewId, setPreviewId] = useState(null);
  const [err, setErr] = useState('');
  const videoRef = useRef();
  const setEdit = useCallback((fn) => { setEditRaw((e) => (typeof fn === 'function' ? fn(e) : fn)); setDirty(true); }, []);

  const load = useCallback(async (initial) => {
    try {
      const d = await api(`/api/moments/${id}`);
      setM(d.moment); setWords(d.words); setExports(d.exports);
      if (initial) setEditRaw(d.moment.edit);
    } catch (e) { setErr(e.message); }
  }, [id]);
  useEffect(() => { load(true); api('/api/integrations').then((i) => setFonts(i.fonts)).catch(() => {}); }, [load]);
  const pendingExports = exportsList.some((e) => ['queued', 'rendering'].includes(e.status));
  useEffect(() => { if (!pendingExports && m?.hasClip) return; const h = setInterval(() => load(false), 3000); return () => clearInterval(h); }, [pendingExports, m?.hasClip, load]);
  useEffect(() => { if (m?.hasClip && !edit) setEditRaw(m.edit); }, [m, edit]);

  // Reprodução respeitando início/fim e trechos removidos
  useEffect(() => {
    const v = videoRef.current; if (!v || !edit) return;
    const onTime = () => {
      let t = v.currentTime;
      if (!v.paused) {
        if (t < edit.in - 0.05) { v.currentTime = edit.in; t = edit.in; }
        const c = edit.cuts.find((c) => t >= c.start && t < c.end);
        if (c) { v.currentTime = c.end; t = c.end; }
        if (t >= edit.out) { v.pause(); v.currentTime = edit.in; t = edit.in; }
      }
      setTime(t);
    };
    const onPlay = () => setPlaying(true); const onPause = () => setPlaying(false);
    v.addEventListener('timeupdate', onTime); v.addEventListener('play', onPlay); v.addEventListener('pause', onPause);
    let raf; const tick = () => { if (!v.paused) setTime(v.currentTime); raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick);
    return () => { v.removeEventListener('timeupdate', onTime); v.removeEventListener('play', onPlay); v.removeEventListener('pause', onPause); cancelAnimationFrame(raf); };
  }, [edit, m?.hasClip]);
  useEffect(() => { if (videoRef.current && edit && time === 0) videoRef.current.currentTime = edit.in; /* posiciona no início */ }, [m?.hasClip]); // eslint-disable-line

  const duration = m ? m.clipSrcEnd - m.clipSrcStart : 0;
  const finalDur = useMemo(() => edit ? (edit.out - edit.in) - edit.cuts.reduce((a, c) => a + Math.max(0, Math.min(c.end, edit.out) - Math.max(c.start, edit.in)), 0) : 0, [edit]);
  const uniqueWords = useMemo(() => {
    const seen = new Map();
    for (const w of words.filter((w) => !edit || (w.s >= edit.in && w.s <= edit.out))) { const n = norm(w.w); if (n.length > 2 && !seen.has(n)) seen.set(n, w.w.replace(/[^\p{L}\p{N}]/gu, '')); }
    return [...seen.values()].slice(0, 80);
  }, [words, edit?.in, edit?.out]); // eslint-disable-line

  if (err) return <div className="notice bad">{err}</div>;
  if (!m) return <span className="spin" />;
  if (!m.hasClip || !edit) return (
    <div className="card"><div className="empty"><h3>{m.status === 'error' ? 'Falha ao gerar o vídeo deste corte' : 'Gerando o vídeo deste corte…'}</h3>
      <p>{m.error || 'Isso leva alguns segundos. A página atualiza sozinha.'}</p>
      {m.status !== 'processing' && <button className="btn primary" onClick={async () => { await api(`/api/moments/${m.id}/clip`, { method: 'POST', body: {} }); load(false); }}>Gerar agora</button>}</div></div>
  );

  const v = () => videoRef.current;
  const seek = (t) => { if (v()) { v().currentTime = t; setTime(t); } };
  const toggle = () => { if (!v()) return; if (v().paused) { if (v().currentTime >= edit.out || v().currentTime < edit.in) v().currentTime = edit.in; v().play(); } else v().pause(); };
  const cap = edit.captions;
  const setCap = (k, val) => setEdit((e) => ({ ...e, captions: { ...e.captions, [k]: val } }));
  const setTitle = (k, val) => setEdit((e) => ({ ...e, title: { ...e.title, [k]: val } }));
  const toggleWord = (w) => setEdit((e) => { const has = e.highlightWords.some((x) => norm(x) === norm(w)); return { ...e, highlightWords: has ? e.highlightWords.filter((x) => norm(x) !== norm(w)) : [...e.highlightWords, w] }; });
  const markCut = () => {
    if (pendingCut == null) { setPendingCut(time); toast('Início do trecho marcado. Avance até o fim do trecho e clique de novo.'); return; }
    const a = Math.min(pendingCut, time), b = Math.max(pendingCut, time);
    if (b - a < 0.2) { toast('Trecho muito curto', true); } else setEdit((e) => ({ ...e, cuts: [...e.cuts, { start: +a.toFixed(2), end: +b.toFixed(2) }].sort((x, y) => x.start - y.start) }));
    setPendingCut(null);
  };
  const save = async () => { try { const r = await api(`/api/moments/${id}`, { method: 'PATCH', body: { edit } }); setM(r); setDirty(false); toast('Edição salva'); } catch (e) { toast(e.message, true); } };
  const setStatus = async (status) => { try { const r = await api(`/api/moments/${id}`, { method: 'PATCH', body: { status } }); setM(r); toast(status === 'approved' ? 'Corte aprovado' : status === 'rejected' ? 'Corte descartado' : 'Atualizado'); } catch (e) { toast(e.message, true); } };
  const render = async (preset, preview) => {
    try {
      const r = await api(`/api/moments/${id}/render`, { method: 'POST', body: { preset, preview, edit } });
      setDirty(false); if (preview) setPreviewId(r.id);
      toast(preview ? 'Gerando prévia do resultado final…' : 'Exportação na fila. O botão de download aparece quando terminar.');
      load(false);
    } catch (e) { toast(e.message, true); }
  };
  const previewEx = exportsList.find((e) => e.id === previewId);
  const finals = exportsList.filter((e) => !e.isPreview);

  return (
    <div className="stack">
      <div className="topbar">
        <div style={{ minWidth: 0 }}>
          <div className="row"><Link to={`/live/${m.streamId}`} className="small">← {m.streamTitle}</Link></div>
          <h1 style={{ marginTop: 6 }}>{m.title}</h1>
          <div className="row" style={{ marginTop: 8 }}><Score value={m.score} /><Category value={m.category} /><MethodPill method={m.method} />
            <span className="dim small">Live {hms(m.startS)}–{hms(m.endS)}{m.wallStart && ` · ${timeOnly(m.wallStart)}`}</span></div>
        </div>
        <div className="row">
          {m.status !== 'approved' ? <button className="btn" onClick={() => setStatus('approved')}><Icon name="check" />Aprovar</button> : <span className="pill ok">Aprovado</span>}
          {m.status !== 'rejected' ? <button className="btn ghost" onClick={() => setStatus('rejected')}><Icon name="x" />Descartar</button> : <button className="btn ghost" onClick={() => setStatus('ready')}>Restaurar</button>}
        </div>
      </div>

      <div className="editor">
        <div className="stack">
          <Preview m={m} edit={edit} words={words} videoRef={videoRef} time={time} />
          <div className="card stack" style={{ gap: 12 }}>
            <div className="row between">
              <div className="row">
                <button className="btn" onClick={toggle} aria-label={playing ? 'Pausar' : 'Reproduzir'}><Icon name={playing ? 'pause' : 'play'} fill size={14} /></button>
                <span className="mono">{fmtT(time)}</span><span className="dim small">/ duração final {hms(finalDur)}</span>
              </div>
              <div className="row">
                <button className="btn sm" onClick={() => setEdit((e) => ({ ...e, in: Math.min(+time.toFixed(2), e.out - 1) }))}>Início aqui</button>
                <button className="btn sm" onClick={() => setEdit((e) => ({ ...e, out: Math.max(+time.toFixed(2), e.in + 1) }))}>Fim aqui</button>
                <button className={`btn sm ${pendingCut != null ? 'danger' : ''}`} onClick={markCut}><Icon name="scissors" />{pendingCut != null ? 'Fim do trecho a remover' : 'Remover trecho'}</button>
              </div>
            </div>
            <Timeline duration={duration} edit={edit} setEdit={setEdit} time={time} seek={seek} words={words} pendingCut={pendingCut} />
            <div className="row small dim between"><span>Início {fmtT(edit.in)} · Fim {fmtT(edit.out)}</span><span>Arraste as alças roxas para ajustar · clique para navegar</span></div>
            {edit.cuts.length > 0 && <div className="chips">{edit.cuts.map((c, i) => <span key={i} className="chip" onClick={() => setEdit((e) => ({ ...e, cuts: e.cuts.filter((_, j) => j !== i) }))} title="Clique para restaurar este trecho">✂ {fmtT(c.start)}–{fmtT(c.end)} ×</span>)}</div>}
          </div>
          <div className="card">
            <h2>Por que a IA escolheu este momento</h2>
            <p className="muted" style={{ lineHeight: 1.6 }}>{m.reason}</p>
            {m.description && <p style={{ lineHeight: 1.6 }}>{m.description}</p>}
            <div className="chips">{m.signals.map((s) => <span key={s} className="pill">{SIGNAL[s] || s}</span>)}</div>
          </div>
        </div>

        <div className="card stack" style={{ gap: 0 }}>
          <div className="panel-sec">
            <h3>Formato</h3>
            <div className="seg" style={{ alignSelf: 'flex-start' }}>{FORMATS.map(([f, l]) => <button key={f} className={edit.format === f ? 'on' : ''} onClick={() => setEdit((e) => ({ ...e, format: f }))}>{l.split(' ')[1]}</button>)}</div>
            {(m.width / m.height) > (FORMATS.find((f) => f[0] === edit.format)[2] + 0.01) && (
              <label className="field">Enquadramento horizontal<input type="range" min="0" max="1" step="0.01" value={edit.cropX} onChange={(e) => setEdit((ed) => ({ ...ed, cropX: +e.target.value }))} /></label>
            )}
          </div>
          <div className="panel-sec">
            <div className="row between"><h3>Título no vídeo</h3><input type="checkbox" checked={edit.title.enabled} onChange={(e) => setTitle('enabled', e.target.checked)} aria-label="Mostrar título" /></div>
            <input className="input" value={edit.title.text} onChange={(e) => setTitle('text', e.target.value)} maxLength={120} placeholder="Título exibido no topo" />
            <div className="row small muted">Texto <input type="color" value={edit.title.color} onChange={(e) => setTitle('color', e.target.value)} /> Fundo <input type="color" value={edit.title.background} onChange={(e) => setTitle('background', e.target.value)} /></div>
          </div>
          <div className="panel-sec">
            <div className="row between"><h3>Legendas automáticas</h3><input type="checkbox" checked={cap.enabled} onChange={(e) => setCap('enabled', e.target.checked)} aria-label="Mostrar legendas" /></div>
            {!words.length && <div className="notice small">Sem transcrição para este trecho — ative a transcrição em Integrações para gerar legendas.</div>}
            <div className="grid g2" style={{ gap: 10 }}>
              <label className="field">Fonte<select className="input" value={cap.font} onChange={(e) => setCap('font', e.target.value)}>{[...new Set([cap.font, ...fonts])].map((f) => <option key={f}>{f}</option>)}</select></label>
              <label className="field">Posição<select className="input" value={cap.position} onChange={(e) => setCap('position', e.target.value)}><option value="bottom">Inferior</option><option value="middle">Centro</option><option value="top">Superior</option></select></label>
            </div>
            <label className="field">Tamanho: {cap.size}<input type="range" min="32" max="140" value={cap.size} onChange={(e) => setCap('size', +e.target.value)} /></label>
            <label className="field">Palavras por linha: {cap.wordsPerLine}<input type="range" min="1" max="6" value={cap.wordsPerLine} onChange={(e) => setCap('wordsPerLine', +e.target.value)} /></label>
            <div className="row small muted">Cor <input type="color" value={cap.color} onChange={(e) => setCap('color', e.target.value)} /> Destaque <input type="color" value={cap.highlightColor} onChange={(e) => setCap('highlightColor', e.target.value)} /> Contorno <input type="color" value={cap.outline} onChange={(e) => setCap('outline', e.target.value)} /></div>
            <label className="check"><input type="checkbox" checked={cap.uppercase} onChange={(e) => setCap('uppercase', e.target.checked)} />Letras maiúsculas</label>
          </div>
          <div className="panel-sec">
            <h3>Destacar palavras</h3>
            <div className="dim small">Clique nas palavras faladas para destacá-las na cor de destaque.</div>
            <div className="words chips">{uniqueWords.map((w) => <span key={w} className={`chip ${edit.highlightWords.some((x) => norm(x) === norm(w)) ? 'on' : ''}`} onClick={() => toggleWord(w)}>{w}</span>)}
              {!uniqueWords.length && <span className="dim small">Nenhuma palavra transcrita neste trecho.</span>}</div>
            <form className="row" onSubmit={(e) => { e.preventDefault(); if (newWord.trim()) { toggleWord(newWord.trim()); setNewWord(''); } }}><input className="input" style={{ flex: 1 }} value={newWord} onChange={(e) => setNewWord(e.target.value)} placeholder="Adicionar palavra" /><button className="btn sm">Adicionar</button></form>
          </div>
          <div className="panel-sec">
            <div className="row"><button className="btn" onClick={save} disabled={!dirty}>Salvar edição</button><button className="btn" onClick={() => render(PRESET_OF[edit.format], true)}><Icon name="play" fill size={12} />Ver resultado final</button></div>
            {previewEx && (previewEx.status === 'ready'
              ? <video src={`/api/exports/${previewEx.id}/file`} controls autoPlay style={{ width: '100%', borderRadius: 10, background: '#000', maxHeight: 420 }} />
              : previewEx.status === 'error' ? <div className="notice bad">{previewEx.error}</div> : <div className="row muted small"><span className="spin" />Renderizando prévia com FFmpeg…</div>)}
          </div>
          <div className="panel-sec">
            <h3>Exportar MP4</h3>
            {EXPORTS.map(([p, l, size]) => <button key={p} className={`btn ${PRESET_OF[edit.format] === p ? 'primary' : ''}`} onClick={() => render(p, false)}><Icon name="download" />{l} <span className="dim small" style={{ color: 'inherit', opacity: .8 }}>{size}</span></button>)}
            {finals.length > 0 && <div className="stack" style={{ gap: 8, marginTop: 6 }}>
              {finals.map((e) => (
                <div key={e.id} className="row between" style={{ border: '1px solid var(--line)', borderRadius: 10, padding: '8px 10px' }}>
                  <div className="small"><b>{e.width}×{e.height}</b><div className="dim">{e.status === 'ready' ? bytes(e.bytes) : e.status === 'error' ? e.error : 'renderizando…'}</div></div>
                  {e.status === 'ready' ? <a className="btn sm primary" href={`/api/exports/${e.id}/file?download=1`}><Icon name="download" />BAIXAR VÍDEO</a>
                    : e.status === 'error' ? <span className="pill bad">Erro</span> : <span className="spin" />}
                </div>
              ))}
            </div>}
          </div>
        </div>
      </div>
    </div>
  );
}
