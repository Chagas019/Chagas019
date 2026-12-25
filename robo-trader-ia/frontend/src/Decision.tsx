import { clock, pct } from './lib'
import type { Direction, Signal, State, Watch } from './types'

export function Dir({ d }: { d: Direction }) {
  return <span className={`dir ${d === 'CALL' ? 'call' : d === 'PUT' ? 'put' : 'none'}`}>{d === 'CALL' ? '▲ ' : d === 'PUT' ? '▼ ' : ''}{d}</span>
}

/** Balança de confluência: cada indicador puxa para PUT (esquerda) ou CALL (direita). */
function Scale({ s }: { s: Signal }) {
  const max = Math.max(...s.factors.map((f) => f.weight))
  return (
    <div className="scale">
      <div className="scale-total">
        <div className="track">
          <span className="limit" style={{ left: `${50 - s.min_score / 2}%` }} /><span className="limit" style={{ left: `${50 + s.min_score / 2}%` }} />
          <span className={`fill ${s.bias >= 0 ? 'call' : 'put'}`} style={{ width: `${Math.abs(s.bias) / 2}%`, [s.bias >= 0 ? 'left' : 'right']: '50%' }} />
        </div>
        <div className="ends"><span>PUT</span><span>entra a partir de {s.min_score}</span><span>CALL</span></div>
      </div>
      <ul>
        {s.factors.map((f) => (
          <li key={f.key} title={`${f.text} · ${f.value}`}>
            <span className="name">{f.label}<small>{f.text}</small></span>
            <span className="track thin">
              <span className={`fill ${f.contribution >= 0 ? 'call' : 'put'}`}
                style={{ width: `${(Math.abs(f.contribution) / max) * 50}%`, [f.contribution >= 0 ? 'left' : 'right']: '50%' }} />
            </span>
            <span className="num pts">{f.contribution > 0 ? '+' : ''}{f.contribution.toLocaleString('pt-BR')}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function SignalDetail({ s }: { s: Signal }) {
  return (
    <>
      <div className="verdict">
        <Dir d={s.direction} />
        <span className="score num">{Math.round(s.score)}<small>/100</small></span>
      </div>
      <p className="summary">{s.summary}</p>
      <dl className="facts">
        <div><dt>Análise</dt><dd className="num">{clock(s.created_at)}</dd></div>
        <div><dt>Expiração</dt><dd>{s.expiry_minutes} min</dd></div>
        <div><dt>Vela</dt><dd>{s.timeframe}</dd></div>
      </dl>
      {s.action && s.action !== 'nenhuma' && <p className={`action ${s.action}`}>{s.action_note}</p>}
      <p className="context">{s.regime.text}. {s.volatility.text}.</p>
      <Scale s={s} />
      {s.reasons.length > 0 && <><h3>{s.direction === 'SEM ENTRADA' ? 'Por que não entrar' : 'Por que entrar'}</h3><ul className="bullets">{s.reasons.map((r) => <li key={r}>{r}</li>)}</ul></>}
      {s.cautions.length > 0 && <><h3>Atenção</h3><ul className="bullets">{s.cautions.map((r) => <li key={r}>{r}</li>)}</ul></>}
      {s.ml && <p className="context">Filtro estatístico: {pct(s.ml.prob_up)} de alta estimados. {s.ml.validation}</p>}
      <p className="note">{s.score_note}</p>
    </>
  )
}

export function Decision({ asset, w, state }: { asset: string; w: Watch; state: State }) {
  return (
    <section className="panel decision" aria-label="Decisão do analista">
      <h2>{asset}</h2>
      {w.signal ? <SignalDetail s={w.signal} /> : w.quality ? (
        <><div className="verdict"><span className="dir none">SEM SINAL</span></div><p className="summary">Sem análise: {w.quality}.</p>
          <p className="note">O robô não gera sinais com dados incompletos ou desatualizados.</p></>
      ) : (
        <><div className="verdict"><span className="dir none">AGUARDANDO</span></div>
          <p className="summary">{state.robot === 'parado'
            ? 'Inicie o robô para acompanhar os sinais a cada vela, ou use Análise do mercado para uma leitura imediata.'
            : 'A próxima decisão sai quando a vela atual fechar.'}</p></>
      )}
    </section>
  )
}
