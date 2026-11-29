import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { usePoll, StatusPill, Empty } from '../components/ui.jsx';
import { hms, dateTime, KIND } from '../fmt.js';

export default function Library() {
  const { data, error } = usePoll(() => api('/api/streams'), 6000);
  return (
    <div className="stack">
      <div className="topbar"><div><h1>Biblioteca de transmissões</h1><p>Histórico de todas as lives acompanhadas e seus cortes.</p></div><Link className="btn primary" to="/nova">Nova transmissão</Link></div>
      {error && <div className="notice bad">{error.message}</div>}
      {!data ? <span className="spin" /> : !data.length ? <div className="card"><Empty title="Nenhuma transmissão ainda" action={<Link className="btn primary" to="/nova">Conectar a primeira live</Link>}>O histórico aparece aqui.</Empty></div> : (
        <div className="card pad0" style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead><tr><th>Transmissão</th><th className="hide-sm">Data</th><th>Duração</th><th>Cortes</th><th>Status</th><th /></tr></thead>
            <tbody>
              {data.map((s) => (
                <tr key={s.id}>
                  <td><Link to={`/live/${s.id}`} style={{ color: 'var(--text)', fontWeight: 600 }}>{s.title}</Link><div className="dim small">{KIND[s.kind]}{s.fileName && ` · ${s.fileName}`}</div></td>
                  <td className="hide-sm muted">{dateTime(s.startedAt || s.createdAt)}</td>
                  <td className="mono">{hms(s.capturedS)}</td>
                  <td className="mono">{s.momentsCount}<span className="dim small"> · {s.clipsReady} prontos</span></td>
                  <td><StatusPill status={s.status} />{s.status !== 'live' && !s.finalized && ['ended', 'stopped'].includes(s.status) && <div className="dim small" style={{ marginTop: 4 }}>finalizando análise…</div>}</td>
                  <td style={{ textAlign: 'right' }}><Link className="btn sm" to={`/cortes?stream=${s.id}`}>Ver cortes</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
