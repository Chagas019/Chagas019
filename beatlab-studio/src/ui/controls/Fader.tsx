import { useRef } from 'react';
import { clamp } from '../../core/music';
import { faderGain, gainToDb } from '../../audio/graph';

export const dbLabel = (v: number) => {
  const db = gainToDb(faderGain(v));
  return db === -Infinity ? '-∞' : `${db > 0 ? '+' : ''}${db.toFixed(1)}`;
};

/** Fader vertical da mesa de mixagem. */
export function Fader({ value, onChange, onStart, label, height = 150 }: { value: number; onChange: (v: number) => void; onStart?: () => void; label: string; height?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const setFrom = (clientY: number) => {
    const r = ref.current!.getBoundingClientRect();
    onChange(clamp(1 - (clientY - r.top) / r.height, 0, 1));
  };
  return (
    <div
      ref={ref}
      role="slider"
      aria-label={label}
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={1}
      aria-valuenow={Number(value.toFixed(2))}
      aria-valuetext={`${dbLabel(value)} dB`}
      tabIndex={0}
      className="relative w-9 min-h-[90px] touch-none cursor-ns-resize"
      style={height ? { height } : undefined}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        onStart?.();
        setFrom(e.clientY);
      }}
      onPointerMove={(e) => e.buttons && setFrom(e.clientY)}
      onDoubleClick={() => { onStart?.(); onChange(0.8); }}
      onKeyDown={(e) => {
        const s = e.shiftKey ? 0.1 : 0.02;
        if (e.key === 'ArrowUp') { e.preventDefault(); onStart?.(); onChange(clamp(value + s, 0, 1)); }
        if (e.key === 'ArrowDown') { e.preventDefault(); onStart?.(); onChange(clamp(value - s, 0, 1)); }
      }}
    >
      <div className="absolute left-1/2 top-0 bottom-0 w-1 -translate-x-1/2 rounded bg-line" />
      <div className="absolute left-1/2 bottom-0 w-1 -translate-x-1/2 rounded bg-neon/70" style={{ height: `${value * 100}%` }} />
      <div className="absolute left-0 right-0 h-px bg-white/30" style={{ bottom: '80%' }} />
      <div
        className="absolute left-0 right-0 h-5 -translate-y-1/2 rounded-[4px] border border-black/60 bg-gradient-to-b from-[#e5e7eb] to-[#9ca3af] shadow"
        style={{ top: `${(1 - value) * 100}%` }}
      >
        <div className="mx-auto mt-[9px] h-px w-5 bg-black/60" />
      </div>
    </div>
  );
}
