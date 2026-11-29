import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { usePoll, StatusPill, Empty } from '../components/ui.jsx';
import Icon from '../components/Icon.jsx';
import { BarChart, AreaChart } from '../components/Charts.jsx';
import ClipCard from '../components/ClipCard.jsx';
import { hours, hms, CATEGORY, KIND } from '../fmt.js';

function Stat({ label, value, sub, icon }) {
  return <div className="card stat fade-in"><div className="label"><Icon name={icon} size={14} />{label}</div><div className="value mono">{value}</div>{sub && <div className="sub">{sub}</div>}</div>;
}

export default function Dashboard() {
  const { data, error } = usePoll(() => api('/api/dashboard'), 4000);
  if (error) return <div className="notice bad">{error.message}</div>;
  if (!data) return <span className="spin" />;
  const { stats, worker, activeStreams } = data;
  const cats = ['viral', 'impactante', 'emocionante', 'engracado'].map((k) => ({ label: CATEGORY[k].label, value: data.byCategory.find((c) => c.category === k)?.n || 0, color: CATEGORY[k].color }));
  const buckets = Array.from({ length: 10 }, (_, i) => ({ label: `${i * 10}–${i * 10 + 9}`, value: data.scoreBuckets.find((b) => b.b === i)?.n || 0 })).slice(3);
  return (
    <div className="stack">
      <div className="topbar">
        <div><h1>Dashboard</h1><p>Visão geral do que a IA está acompanhando e produzindo.</p></div>
        <div className="row">
          <span className={`pill ${worker.alive ? (activeStreams.some((s) => s.status === 'live') ? 'live' : 'ok') : 'bad'}`}><span className="dot" />
            {worker.alive ? (activeStreams.length ? `Monitorando ${activeStreams.length} transmiss${activeStreams.length > 1 ? 'ões' : 'ão'}` : 'Processador ativo · aguardando lives') : 'Processador em segundo plano offline'}
          </span>
          <Link className="btn primary" to="/nova"><Icon name="plus" />Nova transmissão</Link>
        </div>
      </div>
      {!worker.alive && <div className="notice bad">O worker de processamento não está respondendo. Inicie com <code>npm start</code> (ou <code>npm run worker</code>) no servidor — sem ele nenhuma live é capturada.</div>}
      <div className="grid g4">
        <Stat icon="live" label="Lives conectadas agora" value={stats.activeStreams} sub={`${stats.totalStreams} no histórico`} />
        <Stat icon="clock" label="Tempo de transmissão acompanhado" value={hours(stats.capturedS)} sub="capturado pela plataforma" />
        <Stat icon="wave" label="Minutos analisados pela IA" value={Math.round(stats.analyzedS / 60)} sub="áudio processado e analisado" />
        <Stat icon="sparkles" label="Cortes encontrados" value={stats.moments} sub={`${stats.approved} aprovados`} />
        <Stat icon="edit" label="Aguardando aprovação" value={stats.pendingReview} sub="prontos para revisar" />
        <Stat icon="download" label="Cortes exportados" value={stats.exported} sub={`${stats.exportFiles} arquivos MP4`} />
      </div>

      <div className="grid g-2-1">
        <div className="card">
          <div className="card-h"><h2>Atividade nos últimos 14 dias</h2><span className="dim small">minutos de live capturados por dia</span></div>
          <AreaChart id="days" points={data.days.map((d, i) => ({ x: i, y: d.capturedMin }))} min={0} height={170}
            fmtX={(i) => new Date(data.days[Math.round(i)].day + 'T12:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} fmtY={(v) => `${Math.round(v)} min`} />
        </div>
        <div className="card">
          <div className="card-h"><h2>Cortes por tipo</h2></div>
          <BarChart data={cats} height={170} valueLabel={(v) => `${v} cortes`} />
        </div>
      </div>

      <div className="grid g-2-1">
        <div className="card">
          <div className="card-h"><h2>Transmissões ativas</h2><Link to="/biblioteca" className="small">Ver biblioteca →</Link></div>
          {activeStreams.length ? (
            <div className="stack" style={{ gap: 10 }}>
              {activeStreams.map((s) => (
                <Link key={s.id} to={`/live/${s.id}`} className="row between" style={{ padding: 12, border: '1px solid var(--line)', borderRadius: 12, color: 'inherit' }}>
                  <div style={{ minWidth: 0 }}><div style={{ fontWeight: 600 }}>{s.title}</div><div className="dim small">{KIND[s.kind]} · {hms(s.capturedS)} capturados · {s.momentsCount} momentos</div></div>
                  <StatusPill status={s.status} />
                </Link>
              ))}
            </div>
          ) : <Empty title="Nenhuma live sendo monitorada" action={<Link className="btn primary" to="/nova">Conectar uma live</Link>}>Conecte uma transmissão e a IA começa a trabalhar em segundo plano.</Empty>}
        </div>
        <div className="card">
          <div className="card-h"><h2>Distribuição de pontuação</h2></div>
          <BarChart data={buckets} height={170} color="var(--purple)" valueLabel={(v) => `${v} cortes`} xLabel={(d) => d.label.split('–')[0]} />
        </div>
      </div>

      <div>
        <div className="card-h"><h2>Melhores cortes prontos</h2><Link to="/cortes" className="small">Abrir central de cortes →</Link></div>
        {data.topMoments.length ? <div className="clips">{data.topMoments.map((m) => <ClipCard key={m.id} m={m} />)}</div>
          : <div className="card"><Empty title="Ainda não há cortes">Assim que a IA encontrar momentos relevantes, eles aparecem aqui.</Empty></div>}
      </div>
    </div>
  );
}
