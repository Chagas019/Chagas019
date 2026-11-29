import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Icon from '../components/Icon.jsx';

export default function Login({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [cfg, setCfg] = useState(null);
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => { api('/api/auth/config').then((c) => { setCfg(c); if (!c.hasUsers) setMode('register'); }).catch(() => {}); }, []);
  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { onLogin(await api(`/api/auth/${mode}`, { method: 'POST', body: f })); } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <div className="auth">
      <section className="hero">
        <div className="brand" style={{ padding: 0 }}><div className="logo"><Icon name="play" fill size={14} /></div><div>LIVE CLIP AI</div></div>
        <h1>Sua live rende horas.<br /><em>A IA entrega os melhores momentos.</em></h1>
        <p className="muted" style={{ maxWidth: 520, fontSize: 15, lineHeight: 1.6 }}>
          Conecte a transmissão, deixe a IA acompanhar em segundo plano e receba cortes prontos para TikTok, Reels e Shorts — com legendas, enquadramento vertical e títulos sugeridos.
        </p>
        <div className="flow">
          <div><b>1. Conecte</b>YouTube, Twitch, link de vídeo, gravação ou RTMP</div>
          <div><b>2. A IA assiste</b>Transcrição, emoção, risadas, aplausos e picos</div>
          <div><b>3. Revise</b>Ajuste início, fim, legenda e formato</div>
          <div><b>4. Baixe</b>MP4 em 9:16, 16:9 ou 1:1</div>
        </div>
      </section>
      <section className="form">
        <form className="card stack fade-in" onSubmit={submit}>
          <div><h2>{mode === 'login' ? 'Entrar' : 'Criar conta'}</h2><p className="muted small" style={{ margin: '6px 0 0' }}>{mode === 'login' ? 'Acesse seu painel de cortes.' : 'Leva menos de um minuto.'}</p></div>
          {mode === 'register' && <label className="field">Nome<input className="input" value={f.name} onChange={set('name')} required autoComplete="name" /></label>}
          <label className="field">E-mail<input className="input" type="email" value={f.email} onChange={set('email')} required autoComplete="email" /></label>
          <label className="field">Senha<input className="input" type="password" value={f.password} onChange={set('password')} required minLength={mode === 'register' ? 8 : 1} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></label>
          {err && <div className="notice bad">{err}</div>}
          <button className="btn primary lg" disabled={busy}>{busy ? <span className="spin" /> : mode === 'login' ? 'Entrar' : 'Criar conta'}</button>
          {(cfg?.allowSignup || mode === 'register') && (
            <button type="button" className="btn ghost" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setErr(''); }}>
              {mode === 'login' ? 'Não tem conta? Criar conta' : 'Já tenho conta'}
            </button>
          )}
        </form>
      </section>
    </div>
  );
}
