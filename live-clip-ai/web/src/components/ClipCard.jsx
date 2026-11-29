import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Score, Category, MethodPill } from './ui.jsx';
import Icon from './Icon.jsx';
import { hms, timeOnly } from '../fmt.js';

export default function ClipCard({ m, onGenerate }) {
  const [hover, setHover] = useState(false);
  const vref = useRef();
  const ready = m.hasClip;
  return (
    <div className="clip fade-in" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <Link to={ready ? `/cortes/${m.id}` : '#'} className="media" onClick={(e) => !ready && e.preventDefault()} aria-label={m.title}>
        {ready ? (
          hover
            ? <video ref={vref} src={`/api/moments/${m.id}/source.mp4#t=${Math.max(0, m.startS - m.clipSrcStart)}`} autoPlay muted playsInline loop poster={`/api/moments/${m.id}/thumb.jpg`} />
            : <img src={`/api/moments/${m.id}/thumb.jpg`} alt="" loading="lazy" />
        ) : (
          <div className="placeholder">
            {m.status === 'processing' ? <><span className="spin" />Gerando vídeo do corte…</> :
              m.status === 'error' ? <>Falha ao gerar: {m.error}</> : <>Momento detectado<br />(vídeo não gerado — nota abaixo do mínimo)</>}
          </div>
        )}
        <div className="over"><Score value={m.score} />{m.isTop && <span className="pill ai"><Icon name="star" fill size={11} />Top</span>}</div>
        <span className="dur mono">{hms(m.duration)}</span>
      </Link>
      <div className="body">
        <div className="title">{m.title}</div>
        <div className="meta"><Category value={m.category} /><MethodPill method={m.method} />{m.status === 'approved' && <span className="pill ok">Aprovado</span>}</div>
        <div className="meta"><Icon name="clock" size={13} />Live {hms(m.startS)}{m.wallStart && <> · {timeOnly(m.wallStart)}</>}</div>
        <div className="meta" style={{ marginTop: 'auto' }}>{m.streamTitle}</div>
        {!ready && m.status !== 'processing' && onGenerate && <button className="btn sm" onClick={() => onGenerate(m)}><Icon name="scissors" />Gerar vídeo deste corte</button>}
      </div>
    </div>
  );
}
