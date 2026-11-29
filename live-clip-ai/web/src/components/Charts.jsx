import { useEffect, useRef, useState } from 'react';

// Usa a largura real do contêiner como sistema de coordenadas (texto sempre em tamanho legível).
function useWidth(initial = 600) {
  const ref = useRef(); const [w, setW] = useState(initial);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(200, Math.round(e.contentRect.width))));
    ro.observe(ref.current); return () => ro.disconnect();
  }, []);
  return [ref, w];
}

// Barras verticais com rótulo direto e tooltip (uma série ou cores por categoria).
export function BarChart({ data, height = 180, color = 'var(--purple)', valueLabel = (v) => v, xLabel = (d) => d.label }) {
  const [hover, setHover] = useState(null);
  const [ref, W] = useWidth();
  const H = height, pad = { l: 28, r: 8, t: 14, b: 26 };
  const max = Math.max(1, ...data.map((d) => d.value));
  const nice = Math.ceil(max / 4) * 4 || 4;
  const bw = (W - pad.l - pad.r) / data.length;
  const y = (v) => pad.t + (H - pad.t - pad.b) * (1 - v / nice);
  const showEvery = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(W / 70))));
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img">
        <g className="grid">{[0, 0.5, 1].map((f) => <line key={f} x1={pad.l} x2={W - pad.r} y1={y(nice * f)} y2={y(nice * f)} />)}</g>
        {[0, 0.5, 1].map((f) => <text key={f} x={pad.l - 6} y={y(nice * f) + 4} textAnchor="end">{Math.round(nice * f)}</text>)}
        {data.map((d, i) => {
          const x = pad.l + i * bw + bw * 0.18; const w = bw * 0.64; const top = y(d.value); const h = Math.max(0, y(0) - top);
          return (
            <g key={i} onMouseEnter={() => setHover({ i, x: ((x + w / 2) / W) * 100, y: (top / H) * 100 })} onMouseLeave={() => setHover(null)}>
              <rect x={pad.l + i * bw} y={pad.t} width={bw} height={H - pad.t - pad.b} fill="transparent" />
              {h > 0 && <path d={`M${x},${y(0)} V${top + Math.min(4, h)} Q${x},${top} ${x + Math.min(4, w / 2)},${top} H${x + w - Math.min(4, w / 2)} Q${x + w},${top} ${x + w},${top + Math.min(4, h)} V${y(0)} Z`}
                fill={d.color || color} opacity={hover && hover.i !== i ? 0.55 : 1} />}
              {(i % showEvery === 0) && <text x={x + w / 2} y={H - 8} textAnchor="middle">{xLabel(d)}</text>}
            </g>
          );
        })}
      </svg>
      {hover && <div className="tooltip" style={{ left: `${hover.x}%`, top: `${hover.y}%` }}><b>{data[hover.i].label}</b> · {valueLabel(data[hover.i].value)}</div>}
    </div>
  );
}

// Área de série temporal com crosshair.
export function AreaChart({ points, height = 140, min, max, color = 'var(--blue)', fmtX = (v) => v, fmtY = (v) => v, id = 'a' }) {
  const [hover, setHover] = useState(null);
  const [ref, W] = useWidth();
  const H = height, pad = { l: 44, r: 6, t: 10, b: 20 };
  if (!points.length) return <div ref={ref}><div className="placeholder" style={{ height }}>Sem dados ainda</div></div>;
  const xs = points.map((p) => p.x); const ys = points.map((p) => p.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs, x0 + 1);
  const lo = min ?? Math.min(...ys), hi = max ?? Math.max(...ys, lo + 1);
  const X = (v) => pad.l + ((v - x0) / (x1 - x0)) * (W - pad.l - pad.r);
  const Y = (v) => pad.t + (1 - (Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo)) * (H - pad.t - pad.b);
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join('');
  const area = `${line}L${X(x1)},${Y(lo)}L${X(x0)},${Y(lo)}Z`;
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const vx = x0 + ((e.clientX - r.left) / r.width * W - pad.l) / (W - pad.l - pad.r) * (x1 - x0);
    let best = 0; for (let i = 1; i < points.length; i++) if (Math.abs(points[i].x - vx) < Math.abs(points[best].x - vx)) best = i;
    setHover(best);
  };
  const hp = hover != null ? points[hover] : null;
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} onMouseMove={onMove} onMouseLeave={() => setHover(null)} role="img">
        <defs><linearGradient id={`g-${id}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".35" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
        <g className="grid">{[0, 0.5, 1].map((f) => <line key={f} x1={pad.l} x2={W - pad.r} y1={Y(lo + (hi - lo) * f)} y2={Y(lo + (hi - lo) * f)} />)}</g>
        {[0, 1].map((f) => <text key={f} x={pad.l - 6} y={Y(lo + (hi - lo) * f) + 4} textAnchor="end">{fmtY(lo + (hi - lo) * f)}</text>)}
        <text x={pad.l} y={H - 4}>{fmtX(x0)}</text><text x={W - pad.r} y={H - 4} textAnchor="end">{fmtX(x1)}</text>
        <path d={area} fill={`url(#g-${id})`} />
        <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
        {hp && <><line x1={X(hp.x)} x2={X(hp.x)} y1={pad.t} y2={H - pad.b} stroke="var(--line2)" /><circle cx={X(hp.x)} cy={Y(hp.y)} r="4" fill={color} stroke="var(--panel)" strokeWidth="2" /></>}
      </svg>
      {hp && <div className="tooltip" style={{ left: `${(X(hp.x) / W) * 100}%`, top: `${(Y(hp.y) / H) * 100}%` }}>{fmtX(hp.x)} · <b>{fmtY(hp.y)}</b></div>}
    </div>
  );
}
