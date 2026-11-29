import { useEffect, useState } from 'react';
import { useToast } from '../components/ui.jsx';
import { api } from '../api.js';
import { usePoll } from '../components/ui.jsx';
import Icon from '../components/Icon.jsx';

export default function Integrations() {
  const [refresh, setRefresh] = useState(0);
  const { data, error, reload } = usePoll(() => api(`/api/integrations${refresh ? '?refresh=1' : ''}`), 0, [refresh]);
  const toast = useToast();
  useEffect(() => { if (data && location.hash === '#youtube') document.getElementById('youtube')?.scrollIntoView({ behavior: 'smooth' }); }, [!!data]); // eslint-disable-line
  const [cookies, setCookies] = useState('');
  const [proxy, setProxy] = useState('');
  const [saving, setSaving] = useState(false);
  const save = async (body) => {
    setSaving(true);
    try { await api('/api/settings/youtube', { method: 'PUT', body }); toast('Acesso ao YouTube atualizado'); setCookies(''); setProxy(''); setRefresh((r) => r + 1); reload(); }
    catch (e) { toast(e.message, true); } finally { setSaving(false); }
  };
  return (
    <div className="stack" style={{ maxWidth: 960 }}>
      <div className="topbar"><div><h1>Integrações</h1><p>O que está ativo neste servidor e o que falta para ativar cada recurso.</p></div>
        <button className="btn" onClick={() => { setRefresh((r) => r + 1); reload(); }}><Icon name="refresh" />Verificar novamente</button></div>
      {error && <div className="notice bad">{error.message}</div>}
      {!data ? <span className="spin" /> : (
        <div className="card pad0">
          <table className="table">
            <tbody>
              {data.items.map((i) => (
                <tr key={i.id}>
                  <td style={{ width: 130 }}><span className={`pill ${i.ok ? 'ok' : 'warn'}`}><span className="dot" />{i.ok ? 'Ativo' : 'Inativo'}</span></td>
                  <td><b>{i.name}</b><div className="dim small" style={{ marginTop: 3 }}>{i.detail}</div>{!i.ok && <div className="small" style={{ marginTop: 6, color: '#fcd34d' }}>Para ativar: {i.fix}</div>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && data.isOwner && (
        <div className="card stack" id="youtube">
          <div><h2>Desbloquear YouTube pelo servidor</h2>
            <p className="muted" style={{ lineHeight: 1.6, margin: '6px 0 0' }}>O YouTube bloqueia servidores em nuvem. Com uma das opções abaixo, o servidor capta a live pelo link e você acompanha de qualquer aparelho, até com o navegador fechado.</p></div>
          <div className="row small">
            <span className={`pill ${data.ytAccess?.cookies ? 'ok' : ''}`}><span className="dot" />Cookies {data.ytAccess?.cookies ? 'configurados' : 'não configurados'}</span>
            <span className={`pill ${data.ytAccess?.proxy ? 'ok' : ''}`}><span className="dot" />Proxy {data.ytAccess?.proxy || 'não configurado'}</span>
          </div>
          <div className="grid g2">
            <div className="stack" style={{ gap: 8 }}>
              <h3>Opção A · Proxy residencial</h3>
              <div className="dim small" style={{ lineHeight: 1.5 }}>Contrate um proxy residencial (ex.: Bright Data, Oxylabs, IPRoyal, Webshare residencial) e cole o endereço HTTP que eles fornecem. Não usa conta do YouTube. O tráfego da live passa pelo proxy (cerca de 1 GB por hora em 720p).</div>
              <input className="input" placeholder="http://usuario:senha@host:porta" value={proxy} onChange={(e) => setProxy(e.target.value)} />
              <div className="row"><button className="btn primary" disabled={saving || !proxy} onClick={() => save({ proxy })}>Salvar proxy</button>
                {data.ytAccess?.proxy && <button className="btn ghost" disabled={saving} onClick={() => save({ proxy: '' })}>Remover</button>}</div>
            </div>
            <div className="stack" style={{ gap: 8 }}>
              <h3>Opção B · Cookies de uma conta</h3>
              <div className="dim small" style={{ lineHeight: 1.5 }}>No computador, entre no YouTube com uma conta <b>secundária</b>, use a extensão "Get cookies.txt LOCALLY" e cole aqui o conteúdo do arquivo. Isso vai contra os termos do YouTube: a conta pode ser bloqueada, e os cookies expiram de tempos em tempos.</div>
              <textarea className="input" rows={4} placeholder="# Netscape HTTP Cookie File&#10;.youtube.com	TRUE	/	TRUE	…" value={cookies} onChange={(e) => setCookies(e.target.value)} style={{ fontFamily: 'ui-monospace, monospace', fontSize: 12 }} />
              <div className="row"><button className="btn primary" disabled={saving || !cookies} onClick={() => save({ cookies })}>Salvar cookies</button>
                {data.ytAccess?.cookies && <button className="btn ghost" disabled={saving} onClick={() => save({ cookies: '' })}>Remover</button>}</div>
            </div>
          </div>
        </div>
      )}
      <div className="notice info">
        As variáveis ficam no arquivo <code>.env</code> do servidor (veja <code>.env.example</code>). Depois de alterar, reinicie com <code>npm start</code>.
        Respeite os termos de cada plataforma: capture apenas transmissões públicas que você possui ou tem autorização para editar.
      </div>
    </div>
  );
}
