import { useRef } from 'react';
import { clamp } from '../../core/music';

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  onStart?: () => void;
  defaultValue?: number;
  format?: (v: number) => string;
  size?: number;
  color?: string;
  bipolar?: boolean;
  /** curva exponencial para tempos (attack/release) */
  curve?: number;
  /** sem rótulos (cabeçalhos de trilha) */
  compact?: boolean;
}

/** Knob: arraste vertical/horizontal, roda do mouse, setas do teclado, duplo clique para restaurar. */
export function Knob({ label, value, min, max, onChange, onStart, defaultValue, format, size = 44, color = '#A6FF00', bipolar, curve = 1, compact }: Props) {
  const drag = useRef<{ y: number; x: number; n: number } | null>(null);
  const toNorm = (v: number) => Math.pow((v - min) / (max - min), 1 / curve);
  const fromNorm = (n: number) => min + Math.pow(clamp(n, 0, 1), curve) * (max - min);
  const n = clamp(toNorm(value), 0, 1);
  const a0 = -135, a1 = 135;
  const ang = a0 + n * (a1 - a0);
  const r = size / 2 - 4;
  const c = size / 2;
  const arc = (from: number, to: number) => {
    const p = (a: number) => [c + r * Math.sin((a * Math.PI) / 180), c - r * Math.cos((a * Math.PI) / 180)];
    const [x0, y0] = p(from);
    const [x1, y1] = p(to);
    return `M${x0} ${y0} A${r} ${r} 0 ${Math.abs(to - from) > 180 ? 1 : 0} ${to > from ? 1 : 0} ${x1} ${y1}`;
  };
  const center = bipolar ? 0 : a0;
  return (
    <div className="flex flex-col items-center gap-1 select-none" style={{ width: compact ? size : Math.max(size, 52) }}>
      <div
        role="slider"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Number(value.toFixed(3))}
        aria-valuetext={format ? format(value) : undefined}
        tabIndex={0}
        className="touch-none cursor-ns-resize rounded-full"
        style={{ width: size, height: size }}
        onPointerDown={(e) => {
          (e.target as Element).setPointerCapture(e.pointerId);
          drag.current = { y: e.clientY, x: e.clientX, n };
          onStart?.();
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const d = (drag.current.y - e.clientY + (e.clientX - drag.current.x)) / (e.shiftKey ? 600 : 160);
          onChange(fromNorm(drag.current.n + d));
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onDoubleClick={() => defaultValue !== undefined && (onStart?.(), onChange(defaultValue))}
        onWheel={(e) => {
          onStart?.();
          onChange(fromNorm(n - Math.sign(e.deltaY) * 0.03));
        }}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 0.1 : 0.02;
          if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); onStart?.(); onChange(fromNorm(n + step)); }
          if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); onStart?.(); onChange(fromNorm(n - step)); }
        }}
      >
        <svg width={size} height={size}>
          <circle cx={c} cy={c} r={Math.max(4, r - 5)} fill="#2A2E37" stroke="#101114" strokeWidth="2" />
          <path d={arc(a0, a1)} stroke="#343741" strokeWidth="3" fill="none" strokeLinecap="round" />
          {Math.abs(ang - center) > 0.5 && (
            <path d={arc(Math.min(center, ang), Math.max(center, ang))} stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" />
          )}
          <line
            x1={c}
            y1={c}
            x2={c + (r - 8) * Math.sin((ang * Math.PI) / 180)}
            y2={c - (r - 8) * Math.cos((ang * Math.PI) / 180)}
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      {!compact && <div className="knob-label text-[10px] leading-none text-muted uppercase tracking-wide text-center">{label}</div>}
      {!compact && <div className="knob-label font-mono text-[10px] leading-none text-white/80">{format ? format(value) : value.toFixed(2)}</div>}
    </div>
  );
}
