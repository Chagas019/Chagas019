import { STATUS, CATEGORY, scoreColor } from '../fmt.js';
import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';

export function StatusPill({ status }) {
  const [label, cls] = STATUS[status] || [status, ''];
  return <span className={`pill ${cls}`}><span className="dot" />{label}</span>;
}
export function Score({ value }) {
  return <span className="score mono" style={{ background: scoreColor(value) }} title="Pontuação de relevância (0–100)">{value}</span>;
}
export function Category({ value }) {
  const c = CATEGORY[value] || { label: value, color: 'var(--muted)' };
  return <span className="pill"><span className="dot" style={{ color: c.color }} />{c.label}</span>;
}
export function MethodPill({ method }) {
  return method === 'ia'
    ? <span className="pill ai" title="Analisado pela IA com transcrição e contexto">IA</span>
    : <span className="pill warn" title="IA não configurada ou indisponível: detectado apenas por sinais de áudio">Detecção por áudio</span>;
}

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }) {
  const [t, setT] = useState(null);
  const show = useCallback((msg, bad = false) => { setT({ msg, bad, k: Date.now() }); }, []);
  useEffect(() => { if (!t) return; const h = setTimeout(() => setT(null), 4500); return () => clearTimeout(h); }, [t]);
  return <ToastCtx.Provider value={show}>{children}{t && <div key={t.k} className={`toast ${t.bad ? 'bad' : ''}`} role="status">{t.msg}</div>}</ToastCtx.Provider>;
}

// Atualiza dados periodicamente enquanto a página está aberta.
export function usePoll(fn, ms, deps = []) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const fnRef = useRef(fn); fnRef.current = fn;
  const load = useCallback(async () => {
    try { setData(await fnRef.current()); setError(null); } catch (e) { setError(e); }
  }, []);
  useEffect(() => {
    load();
    if (!ms) return;
    const h = setInterval(() => { if (!document.hidden) load(); }, ms);
    return () => clearInterval(h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return { data, error, reload: load, setData };
}

export function Empty({ title, children, action }) {
  return <div className="empty"><h3>{title}</h3><div>{children}</div>{action && <div style={{ marginTop: 16 }}>{action}</div>}</div>;
}
