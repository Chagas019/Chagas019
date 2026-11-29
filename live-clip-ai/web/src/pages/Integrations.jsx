import { useState } from 'react';
import { api } from '../api.js';
import { usePoll } from '../components/ui.jsx';
import Icon from '../components/Icon.jsx';

export default function Integrations() {
  const [refresh, setRefresh] = useState(0);
  const { data, error, reload } = usePoll(() => api(`/api/integrations${refresh ? '?refresh=1' : ''}`), 0, [refresh]);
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
      <div className="notice info">
        As variáveis ficam no arquivo <code>.env</code> do servidor (veja <code>.env.example</code>). Depois de alterar, reinicie com <code>npm start</code>.
        Respeite os termos de cada plataforma: capture apenas transmissões públicas que você possui ou tem autorização para editar.
      </div>
    </div>
  );
}
