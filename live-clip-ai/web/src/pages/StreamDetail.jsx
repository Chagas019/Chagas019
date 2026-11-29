import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { usePoll, StatusPill, useToast, Empty } from '../components/ui.jsx';
import Icon from '../components/Icon.jsx';
import { AreaChart } from '../components/Charts.jsx';
import ClipCard from '../components/ClipCard.jsx';
import BrowserCapture from '../components/BrowserCapture.jsx';
import { hms, dateTime, KIND } from '../fmt.js';

function Copy({ value }) {
  const toast = useToast();
  return <div className="copy"><span>{value}</span><button type="button" className="btn sm" onClick={() => { navigator.clipboard.writeText(value); toast('Copiado'); }}><Icon name="copy" size={14} />Copiar</button></div>;
}

function useNow(active) {
  const [n, setN] = useState(Date.now());
  useEffect(() => { if (!active) return; const h = setInterval(() => setN(Date.now()), 1000); return () => clearInterval(h); }, [active]);
  return n;
}

export default function StreamDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const { data, error, reload } = usePoll(() => api(`/api/streams/${id}`), 3000, [id]);
  const [view, setView] = useState('capture');
  const [busy, setBusy] = useState(false);
  const s = data?.stream;
  const running = s && ['pending', 'connecting', 'waiting', 'live'].includes(s.status);
  const now = useNow(running);
  if (error) return <div className="notice bad">{error.message}</div>;
  if (!data) return <span className="spin" />;

  const count = (st) => data.segCounts.find((c) => c.status === st)?.n || 0;
  const totalSeg = data.segCounts.reduce((a, c) => a + c.n, 0);
  const queued = data.queue.reduce((a, q) => a + q.n, 0);
  const aiBusy = queued > 0 || (running && s.status === 'live');
  const elapsed = s.startedAt ? ((s.endedAt ? new Date(s.endedAt).getTime() : now) - new Date(s.startedAt).getTime()) / 1000 : 0;
  const ytId = s.kind === 'youtube' && s.platform?.id; const twitch = s.kind === 'twitch' && s.sourceUrl?.match(/twitch\.tv\/([\w]+)/)?.[1];
  const hasOfficial = (ytId || twitch) && running;

  const stop = async () => {
    if (!confirm('Parar o monitoramento? A IA vai terminar de analisar o que já foi capturado e selecionar os melhores momentos.')) return;
    setBusy(true); try { await api(`/api/streams/${id}/stop`, { method: 'POST', body: {} }); toast('Monitoramento encerrado'); reload(); } catch (e) { toast(e.message, true); } finally { setBusy(false); }
  };
  const exportTop = async () => {
    setBusy(true); try { const r = await api(`/api/streams/${id}/export-top`, { method: 'POST', body: { preset: 'vertical' } }); toast(`${r.queued} vídeos 9:16 entraram na fila de exportação`); } catch (e) { toast(e.message, true); } finally { setBusy(false); }
  };
  const remove = async () => {
    if (!confirm('Excluir esta transmissão, todos os cortes e arquivos? Esta ação não pode ser desfeita.')) return;
    try { await api(`/api/streams/${id}`, { method: 'DELETE' }); nav('/biblioteca'); } catch (e) { toast(e.message, true); }
  };
  const generate = async (m) => { try { await api(`/api/moments/${m.id}/clip`, { method: 'POST', body: {} }); reload(); } catch (e) { toast(e.message, true); } };

  return (
    <div className="stack">
      <div className="topbar">
        <div style={{ minWidth: 0 }}>
          <div className="row"><StatusPill status={s.status} /><span className="dim small">{KIND[s.kind]}{s.platform?.channel && ` · ${s.platform.channel}`}</span></div>
          <h1 style={{ marginTop: 8 }}>{s.title}</h1>
          <p>{s.note}</p>
        </div>
        <div className="row">
          {running && s.kind !== 'browser' && <button className="btn danger" onClick={stop} disabled={busy}><Icon name="stop" fill size={12} />Parar monitoramento</button>}
          {!running && s.finalized && data.moments.some((m) => m.isTop && m.hasClip) && <button className="btn primary" onClick={exportTop} disabled={busy}><Icon name="download" />Exportar top {s.settings.topN} em 9:16</button>}
          {!running && <button className="btn ghost" onClick={remove}><Icon name="trash" />Excluir</button>}
        </div>
      </div>

      {s.kind === 'browser' && running && <BrowserCapture stream={s} onChange={reload} />}
      {s.error && <div className="notice bad"><b>Problema na conexão:</b> {s.error}
        {/not a bot|Sign in to confirm/i.test(s.error) && <div style={{ marginTop: 8 }}>O YouTube bloqueia servidores em nuvem. Encerre este monitoramento e crie uma nova transmissão com <Link to="/nova">Captura pela aba</Link>.</div>}</div>}
      {!data.worker.alive && <div className="notice bad">O processador em segundo plano está offline — a captura está pausada até ele voltar.</div>}

      <div className="grid g-2-1">
        <div className="card stack">
          <div className="row between">
            <h2>Prévia da transmissão</h2>
            {hasOfficial && <div className="seg"><button className={view === 'capture' ? 'on' : ''} onClick={() => setView('capture')}>Captura</button><button className={view === 'player' ? 'on' : ''} onClick={() => setView('player')}>Player oficial</button></div>}
          </div>
          <div className="preview">
            {view === 'player' && hasOfficial ? (
              ytId ? <iframe title="YouTube" src={`https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1`} allow="autoplay; encrypted-media" allowFullScreen />
                : <iframe title="Twitch" src={`https://player.twitch.tv/?channel=${twitch}&parent=${location.hostname}&muted=true`} allowFullScreen />
            ) : s.previewAt ? <img src={`/api/streams/${id}/preview.jpg?t=${Date.now() >> 12}`} alt="Último quadro capturado" />
              : <div className="placeholder">{running ? <><span className="spin" />Aguardando o primeiro quadro da fonte…</> : 'Sem prévia'}</div>}
            {s.status === 'live' && <span className="badge pill live"><span className="dot" />AO VIVO · captura</span>}
          </div>
          {s.rtmp && (
            <div className="stack" style={{ gap: 8 }}>
              <b>Configuração do OBS (Serviço: Personalizado)</b>
              <label className="field">Servidor<Copy value={s.rtmp.url} /></label>
              <label className="field">Chave de transmissão<Copy value={s.rtmp.key} /></label>
            </div>
          )}
          <div>
            <div className="row between" style={{ marginBottom: 8 }}><h3>Intensidade do áudio (medida)</h3><span className="dim small">últimos minutos capturados</span></div>
            <AreaChart id="lvl" points={data.level.map((p) => ({ x: p.t, y: p.db }))} min={-60} max={0} height={120} color="var(--purple)" fmtX={hms} fmtY={(v) => `${Math.round(v)} dB`} />
          </div>
        </div>

        <div className="stack">
          <div className="card stack">
            <div className="row"><div className={`ai-orb ${aiBusy ? '' : 'idle'}`} /><div><h2>IA {aiBusy ? 'trabalhando' : running ? 'aguardando vídeo' : 'concluída'}</h2><div className="dim small">{queued ? `${queued} tarefas na fila` : 'Fila vazia'}{s.topic && ` · assunto: ${s.topic}`}</div></div></div>
            <div className="steps">
              <div className="step"><span className="dim small">Tempo decorrido</span><b className="mono">{hms(elapsed)}</b></div>
              <div className="step"><span className="dim small">Capturado</span><b className="mono">{hms(s.capturedS)}</b></div>
              <div className="step"><span className="dim small">Analisado</span><b className="mono">{hms(s.analyzedS)}</b></div>
              <div className="step"><span className="dim small">Momentos</span><b className="mono">{data.moments.length}</b></div>
            </div>
            <div className="small muted">Trechos: {totalSeg} gravados · {count('transcribed') + count('analyzed')} com áudio processado · {count('analyzed')} analisados{count('error') ? ` · ${count('error')} com erro` : ''}</div>
            <div className="row small">
              <span className={`pill ${data.integrations.transcription ? 'ok' : 'warn'}`}>Transcrição {data.integrations.transcription ? 'ativa' : 'desativada'}</span>
              <span className={`pill ${data.integrations.ai ? 'ai' : 'warn'}`}>{data.integrations.ai ? 'Análise com IA' : 'Só detecção por áudio'}</span>
            </div>
            <div className="dim small">Início: {dateTime(s.startedAt)}{s.endedAt && ` · Fim: ${dateTime(s.endedAt)}`}</div>
          </div>
          <div className="card">
            <h2 style={{ marginBottom: 12 }}>Transcrição recente</h2>
            {data.transcript.length ? <div className="transcript">{data.transcript.map((t, i) => <div key={i}><span className="mono">{hms(t.start)}</span>{t.text}</div>)}</div>
              : <div className="dim small">{data.integrations.transcription ? 'A transcrição aparece aqui conforme os trechos são processados.' : 'Transcrição desativada. Configure em Integrações.'}</div>}
          </div>
        </div>
      </div>

      <div>
        <div className="card-h"><h2>Momentos encontrados ({data.moments.length})</h2><Link className="small" to={`/cortes?stream=${id}`}>Ver na central de cortes →</Link></div>
        {data.moments.length ? <div className="clips">{[...data.moments].sort((a, b) => b.score - a.score).map((m) => <ClipCard key={m.id} m={m} onGenerate={generate} />)}</div>
          : <div className="card"><Empty title={running ? 'A IA está assistindo…' : 'Nenhum momento encontrado'}>{running ? (s.kind === 'browser' ? 'Os momentos aparecem aqui assim que forem identificados. Mantenha esta aba e a aba da live abertas.' : 'Os momentos aparecem aqui assim que forem identificados. Você pode fechar esta página.') : 'Nada nesta transmissão atingiu a nota mínima.'}</Empty></div>}
      </div>
    </div>
  );
}
