import { useEffect, useRef } from 'react';
import { engine } from '../../store/studio';

/** Loop único de rAF para todos os medidores (não re-renderiza o React). */
type Entry = { el: HTMLDivElement; id?: string; hold: number; holdEl?: HTMLDivElement | null; smooth: number };
const entries = new Set<Entry>();
let raf = 0;

function loop() {
  for (const e of entries) {
    const peak = engine.level(e.id);
    const db = peak > 0 ? 20 * Math.log10(peak) : -90;
    const norm = Math.max(0, Math.min(1, (db + 54) / 54));
    e.smooth = norm > e.smooth ? norm : e.smooth * 0.9 + norm * 0.1;
    e.el.style.transform = `scaleY(${e.smooth})`;
    e.hold = norm > e.hold ? norm : Math.max(0, e.hold - 0.006);
    if (e.holdEl) {
      e.holdEl.style.bottom = `${e.hold * 100}%`;
      e.holdEl.style.background = peak >= 0.99 ? '#ef4444' : e.hold > 0.9 ? '#FF873D' : '#fff';
    }
  }
  raf = entries.size ? requestAnimationFrame(loop) : 0;
}

export function Meter({ trackId, className = '', vertical = true }: { trackId?: string; className?: string; vertical?: boolean }) {
  const bar = useRef<HTMLDivElement>(null);
  const hold = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!bar.current) return;
    const e: Entry = { el: bar.current, id: trackId, hold: 0, holdEl: hold.current, smooth: 0 };
    entries.add(e);
    if (!raf) raf = requestAnimationFrame(loop);
    return () => { entries.delete(e); };
  }, [trackId]);
  return (
    <div className={`relative overflow-hidden rounded-sm bg-black/50 ${className}`} aria-hidden="true">
      <div
        ref={bar}
        className="absolute inset-0 origin-bottom"
        style={{
          transform: 'scaleY(0)',
          background: vertical ? 'linear-gradient(to top, #A6FF00 0%, #A6FF00 70%, #FACC15 85%, #FF873D 95%, #ef4444 100%)' : undefined,
        }}
      />
      <div ref={hold} className="absolute left-0 right-0 h-[2px] bg-white" style={{ bottom: 0 }} />
    </div>
  );
}
