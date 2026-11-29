import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { usePoll, Empty, useToast } from '../components/ui.jsx';
import ClipCard from '../components/ClipCard.jsx';

const FILTERS = [['viral', 'Mais virais em potencial'], ['emocionante', 'Mais emocionantes'], ['engracado', 'Mais engraçados'], ['impactante', 'Mais impactantes'], ['recent', 'Mais recentes']];

export default function Clips() {
  const [params, setParams] = useSearchParams();
  const sort = params.get('sort') || 'viral'; const stream = params.get('stream') || ''; const status = params.get('status') || ''; const top = params.get('top') || '';
  const set = (k, v) => { const p = new URLSearchParams(params); if (v) p.set(k, v); else p.delete(k); setParams(p, { replace: true }); };
  const [streams, setStreams] = useState([]);
  const toast = useToast();
  useEffect(() => { api('/api/streams').then(setStreams).catch(() => {}); }, []);
  const qs = new URLSearchParams({ sort, ...(stream && { stream }), ...(status && { status }), ...(top && { top }) }).toString();
  const { data, error, reload } = usePoll(() => api(`/api/moments?${qs}`), 5000, [qs]);
  const generate = async (m) => { try { await api(`/api/moments/${m.id}/clip`, { method: 'POST', body: {} }); reload(); } catch (e) { toast(e.message, true); } };
  return (
    <div className="stack">
      <div className="topbar"><div><h1>Central de cortes</h1><p>Todos os momentos encontrados pela IA. Passe o mouse para pré-visualizar; clique para editar.</p></div></div>
      <div className="tabs" role="tablist">{FILTERS.map(([k, l]) => <button key={k} role="tab" aria-selected={sort === k} className={sort === k ? 'on' : ''} onClick={() => set('sort', k === 'viral' ? '' : k)}>{l}</button>)}</div>
      <div className="row">
        <select className="input" style={{ width: 'auto', minWidth: 220 }} value={stream} onChange={(e) => set('stream', e.target.value)} aria-label="Transmissão">
          <option value="">Todas as transmissões</option>{streams.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
        </select>
        <select className="input" style={{ width: 'auto' }} value={status} onChange={(e) => set('status', e.target.value)} aria-label="Situação">
          <option value="">Todos (exceto descartados)</option><option value="ready">Aguardando aprovação</option><option value="approved">Aprovados</option><option value="detected">Sem vídeo gerado</option><option value="rejected">Descartados</option>
        </select>
        <label className="check" style={{ alignItems: 'center' }}><input type="checkbox" checked={top === '1'} onChange={(e) => set('top', e.target.checked ? '1' : '')} style={{ marginTop: 0 }} />Somente os melhores da live</label>
        {data && <span className="dim small">{data.length} cortes</span>}
      </div>
      {error && <div className="notice bad">{error.message}</div>}
      {!data ? <span className="spin" /> : data.length ? <div className="clips">{data.map((m) => <ClipCard key={m.id} m={m} onGenerate={generate} />)}</div>
        : <div className="card"><Empty title="Nenhum corte com estes filtros">Conecte uma live ou mude os filtros acima.</Empty></div>}
    </div>
  );
}
