import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Clip, InstrumentId, Track } from '../core/types';
import { DRUM_VOICES } from '../core/types';
import { INSTRUMENT_IDS, INSTRUMENTS, projectEnd } from '../core/factory';
import { clamp, snap as snapTo, snapFloor } from '../core/music';
import {
  useStudio, engine, update, checkpoint, selectClip, selectTrack, setZoom, setSnap, addClip, addTrack,
  deleteClip, duplicateClip, findTrack, setPanel,
} from '../store/studio';
import { TrackHeader } from './TrackHeader';
import { Icon } from './Icon';
import { Popover, MenuItem } from './Popover';
import { usePlayhead, useTransport, useCompact } from './hooks';

export const SNAP_OPTIONS = [
  { v: 0, label: 'Livre' },
  { v: 0.25, label: '1/16' },
  { v: 0.5, label: '1/8' },
  { v: 1, label: '1 tempo' },
  { v: 4, label: '1 compasso' },
];

function ClipPreview({ clip, track }: { clip: Clip; track: Track }) {
  if (track.kind === 'drums' && clip.pattern) {
    const pat = clip.pattern;
    const total = Math.round(clip.length * 4);
    const rects: React.ReactNode[] = [];
    DRUM_VOICES.forEach((v, row) => {
      for (let i = 0; i < total; i++) {
        const val = pat.lanes[v][i % pat.steps];
        if (val > 0) rects.push(<rect key={`${v}${i}`} x={i + 0.15} y={row + 0.2} width={0.7} height={0.6} opacity={0.4 + val * 0.6} />);
      }
    });
    return (
      <svg className="absolute inset-x-0 bottom-1 top-5 h-[calc(100%-24px)] w-full" viewBox={`0 0 ${total} 8`} preserveAspectRatio="none" fill={track.color}>
        {rects}
      </svg>
    );
  }
  if (!clip.notes.length) return null;
  let lo = 127, hi = 0;
  for (const n of clip.notes) { lo = Math.min(lo, n.pitch); hi = Math.max(hi, n.pitch); }
  const range = Math.max(12, hi - lo + 1);
  const base = lo - Math.floor((range - (hi - lo + 1)) / 2);
  return (
    <svg className="absolute inset-x-0 bottom-1 top-5 h-[calc(100%-24px)] w-full" viewBox={`0 0 ${clip.length} ${range}`} preserveAspectRatio="none" fill={track.color}>
      {clip.notes.map((n) => n.start < clip.length && (
        <rect key={n.id} x={n.start} y={range - (n.pitch - base) - 1} width={Math.max(0.05, Math.min(n.length, clip.length - n.start))} height={0.85} rx={0.05} />
      ))}
    </svg>
  );
}

type Drag =
  | { kind: 'touch'; track: Track; clip: Clip; x0: number; y0: number; sl: number; st: number; scrolling: boolean; timer: ReturnType<typeof setTimeout> }
  | { kind: 'move'; clipId: string; trackId: string; startX: number; startY: number; origStart: number; moved: boolean; offsetBeats: number }
  | { kind: 'resize'; clipId: string; startX: number; origLength: number; origStart: number }
  | { kind: 'seek' }
  | { kind: 'loop'; anchor: number };

export function Timeline() {
  const project = useStudio((s) => s.project)!;
  const ppb = useStudio((s) => s.pxPerBeat);
  const snap = useStudio((s) => s.snap);
  const selectedClipId = useStudio((s) => s.selectedClipId);
  const { playing } = useTransport();
  const scroller = useRef<HTMLDivElement>(null);
  const lanesRef = useRef<HTMLDivElement>(null);
  const playheadRef = useRef<HTMLDivElement>(null);
  const rulerHeadRef = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const zoomAnchor = useRef<{ beat: number; x: number } | null>(null);
  const lastTap = useRef<{ t: number; x: number; y: number }>({ t: 0, x: 0, y: 0 });
  const [addMenu, setAddMenu] = useState(false);
  const [grabbed, setGrabbed] = useState<string | null>(null);
  const addBtn = useRef<HTMLButtonElement>(null);
  const isNarrow = () => window.innerWidth < 640 || window.innerHeight < 520;
  const [narrow, setNarrow] = useState(isNarrow);

  useEffect(() => {
    const r = () => setNarrow(isNarrow());
    window.addEventListener('resize', r);
    return () => window.removeEventListener('resize', r);
  }, []);

  const compact = useCompact();
  const headerW = compact ? (window.innerWidth < 500 ? 112 : 150) : narrow ? 132 : 236;
  const rowH = narrow ? 58 : 72;
  const RULER_H = narrow ? 30 : 38;
  const bpb = project.beatsPerBar;
  const totalBeats = Math.max(bpb * 32, Math.ceil((projectEnd(project) + bpb * 8) / bpb) * bpb);
  const width = totalBeats * ppb;
  const snapBeats = snap === 4 ? bpb : snap;

  // ---- playhead + seguir durante a reprodução
  usePlayhead((beat) => {
    const tf = `translateX(${beat * ppb}px)`;
    if (playheadRef.current) playheadRef.current.style.transform = tf;
    if (rulerHeadRef.current) rulerHeadRef.current.style.transform = tf;
    const el = scroller.current;
    if (el && engine.playing && !drag.current) {
      const x = beat * ppb;
      const visible = el.clientWidth - headerW;
      if (x > el.scrollLeft + visible - 40 || x < el.scrollLeft) el.scrollLeft = Math.max(0, x - 40);
    }
  });

  // ---- zoom mantendo o ponto sob o cursor
  const zoomAt = (factor: number, clientX?: number) => {
    const el = scroller.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = clientX !== undefined ? clientX - r.left - headerW : (el.clientWidth - headerW) / 2;
    zoomAnchor.current = { beat: (el.scrollLeft + x) / ppb, x };
    setZoom(ppb * factor);
  };
  useLayoutEffect(() => {
    const a = zoomAnchor.current;
    if (a && scroller.current) scroller.current.scrollLeft = Math.max(0, a.beat * ppb - a.x);
    zoomAnchor.current = null;
  }, [ppb]);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        zoomAt(Math.exp(-e.deltaY * 0.01), e.clientX);
      }
    };
    // pinça (dois dedos) para zoom horizontal
    let pinch: { d: number; ppb: number; cx: number } | null = null;
    const dist = (t: TouchList) => Math.abs(t[0].clientX - t[1].clientX) + 1;
    const ts = (e: TouchEvent) => {
      if (e.touches.length === 2) pinch = { d: dist(e.touches), ppb: useStudio.getState().pxPerBeat, cx: (e.touches[0].clientX + e.touches[1].clientX) / 2 };
    };
    const tm = (e: TouchEvent) => {
      if (pinch && e.touches.length === 2) {
        e.preventDefault();
        const target = pinch.ppb * (dist(e.touches) / pinch.d);
        const cur = useStudio.getState().pxPerBeat;
        zoomAtRef.current(target / cur, pinch.cx);
      }
    };
    const te = (e: TouchEvent) => { if (e.touches.length < 2) pinch = null; };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', ts, { passive: true });
    el.addEventListener('touchmove', tm, { passive: false });
    el.addEventListener('touchend', te);
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchstart', ts);
      el.removeEventListener('touchmove', tm);
      el.removeEventListener('touchend', te);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const zoomAtRef = useRef(zoomAt);
  zoomAtRef.current = zoomAt;

  const beatFromClientX = (clientX: number) => {
    const el = scroller.current!;
    const r = el.getBoundingClientRect();
    return Math.max(0, (clientX - r.left - headerW + el.scrollLeft) / ppb);
  };
  const rowFromClientY = (clientY: number) => {
    const r = lanesRef.current!.getBoundingClientRect();
    return Math.floor((clientY - r.top) / rowH);
  };

  // ---- interação com clipes
  const onClipDown = (e: React.PointerEvent, track: Track, clip: Clip, edge: boolean) => {
    e.stopPropagation();
    if (e.button === 2) return;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    const s = useStudio.getState();
    const switchEditor = !compact && (s.panel === null || s.panel === 'piano' || s.panel === 'drums');
    // toque duplo no clipe abre o editor
    const now = performance.now();
    const lt = lastTap.current;
    const dbl = now - lt.t < 350 && Math.abs(e.clientX - lt.x) < 24 && Math.abs(e.clientY - lt.y) < 24;
    lastTap.current = { t: dbl ? 0 : now, x: e.clientX, y: e.clientY };
    selectClip(track.id, clip.id, switchEditor || dbl);
    if (dbl) { drag.current = null; return; }
    if (e.pointerType === 'touch' && !edge) {
      // no toque: arrastar rola a tela; segurar ~0,3 s e arrastar move o clipe
      const el = scroller.current!;
      const d: Drag = {
        kind: 'touch', track, clip, x0: e.clientX, y0: e.clientY, sl: el.scrollLeft, st: el.scrollTop, scrolling: false,
        timer: setTimeout(() => {
          if (drag.current !== d || d.kind !== 'touch' || d.scrolling) return;
          navigator.vibrate?.(12);
          setGrabbed(clip.id);
          drag.current = {
            kind: 'move', clipId: clip.id, trackId: track.id, startX: d.x0, startY: d.y0,
            origStart: clip.start, moved: false, offsetBeats: beatFromClientX(d.x0) - clip.start,
          };
        }, 300),
      };
      drag.current = d;
      return;
    }
    if (edge) {
      checkpoint();
      drag.current = { kind: 'resize', clipId: clip.id, startX: e.clientX, origLength: clip.length, origStart: clip.start };
    } else {
      drag.current = {
        kind: 'move', clipId: clip.id, trackId: track.id, startX: e.clientX, startY: e.clientY,
        origStart: clip.start, moved: false, offsetBeats: beatFromClientX(e.clientX) - clip.start,
      };
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    if (d.kind === 'touch') {
      const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
      if (!d.scrolling && Math.abs(dx) + Math.abs(dy) > 8) { d.scrolling = true; clearTimeout(d.timer); }
      if (d.scrolling && scroller.current) {
        scroller.current.scrollLeft = d.sl - dx;
        scroller.current.scrollTop = d.st - dy;
      }
      return;
    }
    if (d.kind === 'seek') { engine.seek(snapTo(beatFromClientX(e.clientX), snapBeats || 0)); return; }
    if (d.kind === 'loop') {
      const b = snapTo(beatFromClientX(e.clientX), snapBeats || 1);
      const start = Math.min(d.anchor, b), end = Math.max(d.anchor, b);
      if (end - start >= (snapBeats || 1)) update((p) => { p.loop = { enabled: true, start, end }; }, { history: false });
      return;
    }
    if (d.kind === 'resize') {
      const dx = (e.clientX - d.startX) / ppb;
      const g = snapBeats || 0.25;
      const len = Math.max(g, snapTo(d.origStart + d.origLength + dx, g) - d.origStart);
      update((p) => {
        for (const t of p.tracks) { const c = t.clips.find((x) => x.id === d.clipId); if (c) c.length = len; }
      }, { history: false });
      return;
    }
    if (!d.moved) {
      if (Math.abs(e.clientX - d.startX) + Math.abs(e.clientY - d.startY) < 5) return;
      d.moved = true;
      checkpoint();
    }
    const start = Math.max(0, snapTo(beatFromClientX(e.clientX) - d.offsetBeats, snapBeats));
    const row = rowFromClientY(e.clientY);
    update((p) => {
      const from = findTrack(p, d.trackId);
      const c = from?.clips.find((x) => x.id === d.clipId);
      if (!from || !c) return;
      c.start = start;
      const to = p.tracks[clamp(row, 0, p.tracks.length - 1)];
      if (to && to.id !== from.id && to.kind === from.kind) {
        from.clips = from.clips.filter((x) => x.id !== c.id);
        to.clips.push(c);
        d.trackId = to.id;
        useStudio.setState({ selectedTrackId: to.id });
      }
    }, { history: false });
  };

  const onPointerUp = () => {
    const d = drag.current;
    if (d?.kind === 'touch') clearTimeout(d.timer);
    drag.current = null;
    setGrabbed(null);
  };

  const onLaneDown = (e: React.PointerEvent, track: Track) => {
    selectTrack(track.id);
    useStudio.setState({ selectedClipId: null });
    const now = performance.now();
    const lt = lastTap.current;
    const dbl = now - lt.t < 350 && Math.abs(e.clientX - lt.x) < 24 && Math.abs(e.clientY - lt.y) < 24;
    lastTap.current = { t: now, x: e.clientX, y: e.clientY };
    if (dbl) {
      const start = snapFloor(beatFromClientX(e.clientX), bpb);
      addClip(track.id, start);
      setPanel(track.kind === 'drums' ? 'drums' : 'piano');
      lastTap.current.t = 0;
    }
  };

  const onRulerDown = (e: React.PointerEvent, loopStrip: boolean) => {
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    const b = beatFromClientX(e.clientX);
    if (loopStrip) {
      checkpoint();
      drag.current = { kind: 'loop', anchor: snapTo(b, snapBeats || 1) };
    } else {
      drag.current = { kind: 'seek' };
      engine.seek(snapTo(b, snapBeats || 0));
    }
  };

  const gridBg = useMemo(() => {
    const bar = ppb * bpb;
    const layers = [`linear-gradient(to right, rgba(255,255,255,0.10) 1px, transparent 1px)`];
    const sizes = [`${bar}px 100%`];
    if (ppb >= 12) { layers.push(`linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px)`); sizes.push(`${ppb}px 100%`); }
    return { backgroundImage: layers.join(','), backgroundSize: sizes.join(',') };
  }, [ppb, bpb]);

  const bars = Math.ceil(totalBeats / bpb);
  const labelEvery = ppb * bpb < 40 ? (ppb * bpb < 20 ? 8 : 4) : 1;
  const selClip = selectedClipId ? project.tracks.flatMap((t) => t.clips).find((c) => c.id === selectedClipId) : null;
  const loop = project.loop;

  return (
    <div className="flex h-full min-h-0 flex-col bg-bg">
      {/* barra de ferramentas da timeline */}
      <div className="flex shrink-0 items-center gap-1.5 overflow-x-auto border-b border-line px-2 py-1 safe-x scroll-thin">
        <button ref={addBtn} onClick={() => setAddMenu((v) => !v)} className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-surface px-3 text-sm font-medium hover:bg-surface2 [@media(max-height:520px)]:h-8">
          <Icon name="plus" size={16} /> Trilha
        </button>
        {addMenu && (
          <Popover anchor={addBtn.current} onClose={() => setAddMenu(false)}>
            <MenuItem onClick={() => { setAddMenu(false); addTrack('drums'); }}><Icon name="drum" size={16} /> Drum Kit (bateria)</MenuItem>
            <div className="my-1 h-px bg-line" />
            {INSTRUMENT_IDS.map((id: InstrumentId) => (
              <MenuItem key={id} onClick={() => { setAddMenu(false); addTrack('instrument', id); }}><Icon name="piano" size={16} /> {INSTRUMENTS[id].label}</MenuItem>
            ))}
          </Popover>
        )}
        <div className="mx-1 h-6 w-px shrink-0 bg-line" />
        <label className="flex shrink-0 items-center gap-1.5 text-xs text-muted">
          <Icon name="magnet" size={14} />
          <span className="sr-only">Grade</span>
          <select value={snap} onChange={(e) => setSnap(Number(e.target.value))} className="h-9 rounded-lg bg-surface px-2 text-sm text-white outline-none" aria-label="Grade (snap)">
            {SNAP_OPTIONS.map((o) => <option key={o.v} value={o.v}>{o.label}</option>)}
          </select>
        </label>
        {!compact && <>
        <button aria-label="Diminuir zoom" title="Diminuir zoom" onClick={() => zoomAt(1 / 1.3)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface hover:bg-surface2"><Icon name="zoomOut" size={16} /></button>
        <button aria-label="Aumentar zoom" title="Aumentar zoom (Ctrl + roda, pinça)" onClick={() => zoomAt(1.3)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface hover:bg-surface2"><Icon name="zoomIn" size={16} /></button>
        </>}
        {selClip && (
          <div className="fade-in ml-auto flex shrink-0 items-center gap-1 rounded-lg border border-line bg-bg2 p-0.5">
            {!compact && <span className="max-w-28 truncate px-2 text-xs text-muted">{selClip.name}</span>}
            <button className="flex h-8 items-center gap-1 rounded-md px-2 text-xs hover:bg-white/10" onClick={() => {
              const t = project.tracks.find((x) => x.clips.some((c) => c.id === selClip.id));
              if (t) setPanel(t.kind === 'drums' ? 'drums' : 'piano');
            }}><Icon name="edit" size={14} /> Editar</button>
            <button className="flex h-8 items-center gap-1 rounded-md px-2 text-xs hover:bg-white/10" onClick={() => duplicateClip(selClip.id)} title="Duplicar (Ctrl+D)" aria-label="Duplicar clipe"><Icon name="copy" size={14} />{!compact && ' Duplicar'}</button>
            <button className="flex h-8 items-center gap-1 rounded-md px-2 text-xs text-red-400 hover:bg-white/10" onClick={() => deleteClip(selClip.id)} title="Excluir (Delete)" aria-label="Excluir clipe"><Icon name="trash" size={14} />{!compact && ' Excluir'}</button>
          </div>
        )}
      </div>

      {/* área rolável: cabeçalhos fixos à esquerda, régua fixa no topo */}
      <div
        ref={scroller}
        className="relative min-h-0 flex-1 overflow-auto scroll-thin"
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div style={{ width: headerW + width, minHeight: '100%' }} className="relative">
          {/* régua */}
          <div className="sticky top-0 z-20 flex" style={{ height: RULER_H }}>
            <div className="sticky left-0 z-30 flex shrink-0 items-end border-b border-r border-line bg-bg2 px-3 pb-1.5 text-[10px] uppercase tracking-widest text-muted" style={{ width: headerW }}>
              {project.tracks.length} trilhas
            </div>
            <div className="relative shrink-0 border-b border-line bg-bg2" style={{ width }}>
              <div ref={rulerHeadRef} className="pointer-events-none absolute bottom-0 left-0 z-10 w-0" style={{ transform: `translateX(${engine.position() * ppb}px)` }}>
                <div className={`absolute -left-[6px] bottom-0 h-0 w-0 border-x-[6px] border-t-[9px] border-x-transparent ${playing ? 'border-t-neon' : 'border-t-white'}`} />
              </div>
              <div
                className="absolute inset-x-0 top-0 h-3.5 cursor-ew-resize touch-none"
                onPointerDown={(e) => onRulerDown(e, true)}
                title="Arraste para definir o loop"
              >
                {loop.end > loop.start && (
                  <div
                    className={`absolute top-0.5 bottom-0.5 rounded-sm ${loop.enabled ? 'bg-sky/60' : 'bg-white/15'}`}
                    style={{ left: loop.start * ppb, width: (loop.end - loop.start) * ppb }}
                  />
                )}
              </div>
              <div className="absolute inset-x-0 top-3.5 bottom-0 cursor-pointer touch-none" onPointerDown={(e) => onRulerDown(e, false)} title="Clique para mover o playhead">
                {Array.from({ length: bars }, (_, i) => i % labelEvery === 0 && (
                  <div key={i} className="absolute top-0 bottom-0 border-l border-white/20 pl-1 font-mono text-[10px] text-muted" style={{ left: i * bpb * ppb }}>
                    {i + 1}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* trilhas */}
          <div ref={lanesRef} className="relative">
            {project.tracks.map((track, i) => (
              <div key={track.id} className="flex" style={{ height: rowH }}>
                <div className="sticky left-0 z-10 shrink-0" style={{ width: headerW }}>
                  <TrackHeader track={track} index={i} count={project.tracks.length} height={rowH} compact={compact} />
                </div>
                <div
                  className="relative shrink-0 border-b border-line"
                  style={{ width }}
                  onPointerDown={(e) => onLaneDown(e, track)}
                  onDoubleClick={(e) => e.preventDefault()}
                >
                  <div className="absolute inset-0" style={gridBg} />
                  {track.clips.map((clip) => {
                    const sel = clip.id === selectedClipId;
                    return (
                      <div
                        key={clip.id}
                        role="button"
                        tabIndex={0}
                        aria-label={`Clipe ${clip.name} na trilha ${track.name}`}
                        className={`absolute top-1 bottom-1 touch-none overflow-hidden rounded-md cursor-grab active:cursor-grabbing transition-transform ${sel ? 'ring-2 ring-white' : ''} ${grabbed === clip.id ? 'z-[6] scale-y-[1.06] shadow-lg shadow-black/60' : ''}`}
                        style={{
                          left: clip.start * ppb,
                          width: Math.max(4, clip.length * ppb - 1),
                          background: `${track.color}2e`,
                          border: `1px solid ${track.color}${sel ? 'ff' : '99'}`,
                          opacity: track.mute ? 0.45 : 1,
                        }}
                        onPointerDown={(e) => onClipDown(e, track, clip, false)}
                        onDoubleClick={() => setPanel(track.kind === 'drums' ? 'drums' : 'piano')}
                        onKeyDown={(e) => { if (e.key === 'Enter') { selectClip(track.id, clip.id, true); } }}
                      >
                        <div className="absolute inset-x-0 top-0 h-4 truncate px-1.5 text-[10px] font-semibold leading-4" style={{ background: `${track.color}55` }}>{clip.name}</div>
                        <ClipPreview clip={clip} track={track} />
                        <div
                          className={`absolute right-0 top-0 bottom-0 cursor-ew-resize touch-none hover:bg-white/25 ${compact ? 'w-5 bg-white/10' : 'w-2 bg-white/0'}`}
                          onPointerDown={(e) => onClipDown(e, track, clip, true)}
                          aria-hidden="true"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
            {project.tracks.length === 0 && (
              <div className="sticky left-0 p-8 text-sm text-muted" style={{ width: 'min(100vw, 520px)' }}>
                Nenhuma trilha. Use <b className="text-white">+ Trilha</b> para adicionar bateria ou um instrumento.
              </div>
            )}
            <div className="short-hide sticky left-0 px-3 py-3 text-[11px] text-muted" style={{ width: headerW + 400 }}>
              {compact
                ? 'Toque duas vezes numa trilha para criar um clipe · toque duplo no clipe abre o editor · segure e arraste para mover · pinça para zoom'
                : 'Toque duas vezes numa trilha para criar um clipe · arraste para mover · borda direita para redimensionar'}
            </div>
            {/* loop sobre as trilhas */}
            {loop.enabled && loop.end > loop.start && (
              <div className="pointer-events-none absolute top-0 bottom-0 border-x border-sky/40 bg-sky/[0.04]" style={{ left: headerW + loop.start * ppb, width: (loop.end - loop.start) * ppb }} />
            )}
          </div>

          {/* playhead */}
          <div className="pointer-events-none absolute top-0 bottom-0 z-[5]" style={{ left: headerW }}>
            <div ref={playheadRef} className="absolute top-0 bottom-0 w-0" style={{ transform: `translateX(${engine.position() * ppb}px)` }}>
              <div className={`absolute top-0 bottom-0 -left-px w-[2px] ${playing ? 'bg-neon shadow-[0_0_10px_#A6FF00]' : 'bg-white/70'}`} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
