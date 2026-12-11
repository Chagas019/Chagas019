import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Clip, Note, Track } from '../core/types';
import { uid } from '../core/factory';
import { clamp, inScale, isBlackKey, noteName, NOTE_NAMES, SCALES, snap as snapTo, snapFloor } from '../core/music';
import { useStudio, engine, update, checkpoint, findClip, addClip, keyboardTarget, pickClip } from '../store/studio';
import { Icon } from './Icon';
import { usePlayhead, isCoarsePointer, useCompact } from './hooks';

const LO = 21; // A0
const HI = 108; // C8
const KEY_W_FULL = 56;
const RULER_H = 22;
const VEL_H = 64;

const GRID_OPTIONS = [
  { v: 0.125, label: '1/32' }, { v: 0.25, label: '1/16' }, { v: 1 / 3, label: '1/8T' },
  { v: 0.5, label: '1/8' }, { v: 1, label: '1/4' }, { v: 2, label: '1/2' }, { v: 0, label: 'Livre' },
];

type Drag =
  | { kind: 'pan'; x0: number; y0: number; sl: number; st: number; moved: boolean; beat: number; pitch: number }
  | { kind: 'move'; anchorId: string; x0: number; y0: number; orig: Map<string, { start: number; pitch: number }>; moved: boolean; lastPitch: number }
  | { kind: 'resize'; x0: number; orig: Map<string, number> }
  | { kind: 'marquee'; b0: number; p0: number; b1: number; p1: number; add: boolean }
  | { kind: 'velocity' };

export function PianoRoll() {
  const project = useStudio((s) => s.project)!;
  const selectedClipId = useStudio((s) => s.selectedClipId);
  const selectedTrackId = useStudio((s) => s.selectedTrackId);
  const found = findClip(project, selectedClipId);
  const editable = found && found.track.kind === 'instrument' ? found : pickClip(project, 'instrument', selectedTrackId);
  // o editor mostra um clipe de instrumento mesmo que a seleção seja de outro tipo
  useEffect(() => {
    if (editable && editable.clip.id !== selectedClipId) useStudio.setState({ selectedClipId: editable.clip.id, selectedTrackId: editable.track.id });
  }, [editable?.clip.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!editable) {
    const target = keyboardTarget(project, selectedTrackId);
    return (
      <div className="grid h-full place-items-center p-6 text-center">
        <div>
          <Icon name="piano" size={32} className="mx-auto text-muted" />
          <p className="mt-3 text-sm text-muted">Selecione um clipe MIDI de um instrumento na timeline para editar as notas.</p>
          {target && (
            <button
              className="mt-4 rounded-xl bg-neon px-4 py-2.5 text-sm font-semibold text-bg"
              onClick={() => addClip(target.id, snapFloor(engine.position(), project.beatsPerBar))}
            >
              Criar clipe em “{target.name}”
            </button>
          )}
        </div>
      </div>
    );
  }
  return <PianoRollEditor key={editable.clip.id} track={editable.track} clip={editable.clip} />;
}

function PianoRollEditor({ track, clip }: { track: Track; clip: Clip }) {
  const bpb = useStudio((s) => s.project!.beatsPerBar);
  const [tool, setTool] = useState<'draw' | 'select'>('draw');
  const [grid, setGrid] = useState(0.25);
  const [ppb, setPpb] = useState(() => (window.innerWidth < 640 ? 48 : 72));
  const [rowH, setRowH] = useState(() => (isCoarsePointer() ? 24 : 15));
  const compact = useCompact();
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [newVel, setNewVel] = useState(0.8);
  const [root, setRoot] = useState(0);
  const [scale, setScale] = useState('chromatic');
  const [marquee, setMarquee] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const lastLen = useRef(1);
  const drag = useRef<Drag | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const velRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const live = useRef<number | null>(null);

  const rows = HI - LO + 1;
  const KEY_W = compact ? 44 : KEY_W_FULL;
  const viewBeats = Math.max(clip.length + bpb, Math.ceil((Math.max(0, ...clip.notes.map((n) => n.start + n.length)) + bpb) / bpb) * bpb);
  const gridW = viewBeats * ppb;
  const g = grid || 0;

  // centraliza nas notas existentes (ou em C4)
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const avg = clip.notes.length ? clip.notes.reduce((a, n) => a + n.pitch, 0) / clip.notes.length : 60;
    el.scrollTop = (HI - avg) * rowH - el.clientHeight / 2 + RULER_H;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  usePlayhead((beat) => {
    const rel = beat - clip.start;
    if (headRef.current) {
      headRef.current.style.transform = `translateX(${rel * ppb}px)`;
      headRef.current.style.opacity = rel >= 0 && rel <= clip.length ? '1' : '0';
    }
  });

  const edit = (fn: (c: Clip) => void, history = true) =>
    update((p) => {
      const f = findClip(p, clip.id);
      if (f) fn(f.clip);
    }, { history });

  const preview = (pitch: number, vel = 0.8) => engine.preview(track.id, pitch, vel, 0.3);

  const posFrom = (e: { clientX: number; clientY: number }) => {
    const r = gridRef.current!.getBoundingClientRect();
    return { beat: Math.max(0, (e.clientX - r.left) / ppb), pitch: clamp(HI - Math.floor((e.clientY - r.top) / rowH), LO, HI) };
  };

  // ---------- grade ----------
  const onGridDown = (e: React.PointerEvent) => {
    if (e.button === 2) return;
    gridRef.current!.setPointerCapture(e.pointerId);
    const { beat, pitch } = posFrom(e);
    if (e.pointerType === 'touch' && tool === 'draw') {
      // toque: arrastar rola a grade, tocar sem arrastar cria a nota
      const el = scroller.current!;
      drag.current = { kind: 'pan', x0: e.clientX, y0: e.clientY, sl: el.scrollLeft, st: el.scrollTop, moved: false, beat, pitch };
      return;
    }
    if (tool === 'select' || e.shiftKey) {
      drag.current = { kind: 'marquee', b0: beat, p0: pitch, b1: beat, p1: pitch, add: e.shiftKey };
      if (!e.shiftKey) setSel(new Set());
      return;
    }
    const start = snapFloor(beat, g);
    const note: Note = { id: uid(), pitch, start, length: lastLen.current, velocity: newVel };
    edit((c) => { c.notes.push(note); });
    setSel(new Set([note.id]));
    preview(pitch, newVel);
    drag.current = { kind: 'move', anchorId: note.id, x0: e.clientX, y0: e.clientY, orig: new Map([[note.id, { start, pitch }]]), moved: true, lastPitch: pitch };
  };

  const onNoteDown = (e: React.PointerEvent, n: Note) => {
    e.stopPropagation();
    if (e.button === 2) return;
    gridRef.current!.setPointerCapture(e.pointerId);
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const edgeW = e.pointerType === 'touch' ? Math.min(22, Math.max(10, r.width * 0.35)) : Math.min(14, Math.max(6, r.width * 0.3));
    let s = sel;
    if (!sel.has(n.id)) {
      s = e.shiftKey ? new Set([...sel, n.id]) : new Set([n.id]);
      setSel(s);
    } else if (e.shiftKey) {
      s = new Set(sel);
      s.delete(n.id);
      setSel(s);
      return;
    }
    const chosen = clip.notes.filter((x) => s.has(x.id));
    if (r.right - e.clientX <= edgeW) {
      checkpoint();
      drag.current = { kind: 'resize', x0: e.clientX, orig: new Map(chosen.map((x) => [x.id, x.length])) };
    } else {
      preview(n.pitch, n.velocity);
      drag.current = { kind: 'move', anchorId: n.id, x0: e.clientX, y0: e.clientY, orig: new Map(chosen.map((x) => [x.id, { start: x.start, pitch: x.pitch }])), moved: false, lastPitch: n.pitch };
    }
  };

  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    if (d.kind === 'pan') {
      const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
      if (!d.moved && Math.abs(dx) + Math.abs(dy) > 8) d.moved = true;
      if (d.moved && scroller.current) { scroller.current.scrollLeft = d.sl - dx; scroller.current.scrollTop = d.st - dy; }
      return;
    }
    if (d.kind === 'marquee') {
      const { beat, pitch } = posFrom(e);
      d.b1 = beat;
      d.p1 = pitch;
      const x = Math.min(d.b0, d.b1) * ppb, w = Math.abs(d.b1 - d.b0) * ppb;
      const y = (HI - Math.max(d.p0, d.p1)) * rowH, h = (Math.abs(d.p1 - d.p0) + 1) * rowH;
      setMarquee({ x, y, w, h });
      return;
    }
    if (d.kind === 'velocity') { setVelocityAt(e); return; }
    if (d.kind === 'resize') {
      const dx = (e.clientX - d.x0) / ppb;
      const minL = g || 0.0625;
      edit((c) => {
        for (const n of c.notes) {
          const o = d.orig.get(n.id);
          if (o === undefined) continue;
          const end = g ? snapTo(n.start + o + dx, g) : n.start + o + dx;
          n.length = Math.max(minL, end - n.start);
          lastLen.current = n.length;
        }
      }, false);
      return;
    }
    const dxPx = e.clientX - d.x0, dyPx = e.clientY - d.y0;
    if (!d.moved) {
      if (Math.abs(dxPx) + Math.abs(dyPx) < 4) return;
      d.moved = true;
      checkpoint();
    }
    const a = d.orig.get(d.anchorId)!;
    const newStart = Math.max(0, g ? snapTo(a.start + dxPx / ppb, g) : a.start + dxPx / ppb);
    const ds = newStart - a.start;
    const dp = -Math.round(dyPx / rowH);
    let minStart = Infinity, minP = Infinity, maxP = -Infinity;
    d.orig.forEach((o) => { minStart = Math.min(minStart, o.start); minP = Math.min(minP, o.pitch); maxP = Math.max(maxP, o.pitch); });
    const dsC = Math.max(ds, -minStart);
    const dpC = clamp(dp, LO - minP, HI - maxP);
    edit((c) => {
      for (const n of c.notes) {
        const o = d.orig.get(n.id);
        if (!o) continue;
        n.start = o.start + dsC;
        n.pitch = o.pitch + dpC;
      }
    }, false);
    const np = a.pitch + dpC;
    if (np !== d.lastPitch) { d.lastPitch = np; preview(np); }
  };

  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (d?.kind === 'pan' && !d.moved) {
      const note: Note = { id: uid(), pitch: d.pitch, start: snapFloor(d.beat, g), length: lastLen.current, velocity: newVel };
      edit((c) => { c.notes.push(note); });
      setSel(new Set([note.id]));
      preview(d.pitch, newVel);
      return;
    }
    if (d?.kind === 'marquee') {
      const b0 = Math.min(d.b0, d.b1), b1 = Math.max(d.b0, d.b1);
      const p0 = Math.min(d.p0, d.p1), p1 = Math.max(d.p0, d.p1);
      const hit = clip.notes.filter((n) => n.pitch >= p0 && n.pitch <= p1 && n.start < b1 && n.start + n.length > b0).map((n) => n.id);
      setSel((s) => new Set(d.add ? [...s, ...hit] : hit));
      setMarquee(null);
    }
    if (d?.kind === 'move') {
      const n = clip.notes.find((x) => x.id === d.anchorId);
      if (n) lastLen.current = n.length;
    }
  };

  const deleteNotes = (ids: Set<string>) => {
    if (!ids.size) return;
    edit((c) => { c.notes = c.notes.filter((n) => !ids.has(n.id)); });
    setSel(new Set());
  };

  // ---------- velocidade ----------
  const setVelocityAt = (e: { clientX: number; clientY: number }) => {
    const r = velRef.current!.getBoundingClientRect();
    const beat = (e.clientX - r.left) / ppb;
    const v = clamp(1 - (e.clientY - r.top) / r.height, 0.05, 1);
    const hit = clip.notes
      .filter((n) => beat >= n.start - 4 / ppb && beat < n.start + Math.max(n.length, 8 / ppb))
      .sort((a, b) => Math.abs(a.start - beat) - Math.abs(b.start - beat));
    if (!hit.length) return;
    const target = hit[0];
    const ids = sel.has(target.id) && sel.size > 1 ? sel : new Set(clip.notes.filter((n) => n.start === target.start && (sel.size === 0 || sel.has(n.id) || n.id === target.id)).map((n) => n.id));
    edit((c) => { for (const n of c.notes) if (ids.has(n.id)) n.velocity = Math.round(v * 100) / 100; }, false);
  };

  // ---------- operações ----------
  const targetIds = () => (sel.size ? sel : new Set(clip.notes.map((n) => n.id)));
  const quantize = () => {
    const q = g || 0.25;
    const ids = targetIds();
    edit((c) => { for (const n of c.notes) if (ids.has(n.id)) { n.start = Math.max(0, snapTo(n.start, q)); n.length = Math.max(q, snapTo(n.length, q)); } });
  };
  const transpose = (st: number) => {
    const ids = targetIds();
    edit((c) => { for (const n of c.notes) if (ids.has(n.id)) n.pitch = clamp(n.pitch + st, LO, HI); });
  };
  const nudge = (beats: number) => {
    const ids = targetIds();
    edit((c) => { for (const n of c.notes) if (ids.has(n.id)) n.start = Math.max(0, n.start + beats); });
  };
  const duplicateSel = () => {
    const chosen = clip.notes.filter((n) => sel.has(n.id));
    if (!chosen.length) return;
    const s0 = Math.min(...chosen.map((n) => n.start));
    const e0 = Math.max(...chosen.map((n) => n.start + n.length));
    const span = Math.max(g || 0.25, snapTo(e0 - s0, g || 0.25));
    const copies = chosen.map((n) => ({ ...n, id: uid(), start: n.start + span }));
    edit((c) => { c.notes.push(...copies); });
    setSel(new Set(copies.map((n) => n.id)));
  };
  const setClipLength = (bars: number) => edit((c) => { c.length = Math.max(1, bars) * bpb; });

  const keyHandler = (e: React.KeyboardEvent) => {
    const mod = e.ctrlKey || e.metaKey;
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); e.stopPropagation(); deleteNotes(sel); }
    else if (mod && e.key.toLowerCase() === 'a') { e.preventDefault(); e.stopPropagation(); setSel(new Set(clip.notes.map((n) => n.id))); }
    else if (mod && e.key.toLowerCase() === 'd') { e.preventDefault(); e.stopPropagation(); duplicateSel(); }
    else if (e.key === 'ArrowUp' && sel.size) { e.preventDefault(); e.stopPropagation(); transpose(e.shiftKey ? 12 : 1); }
    else if (e.key === 'ArrowDown' && sel.size) { e.preventDefault(); e.stopPropagation(); transpose(e.shiftKey ? -12 : -1); }
    else if (e.key === 'ArrowRight' && sel.size) { e.preventDefault(); e.stopPropagation(); nudge(g || 0.25); }
    else if (e.key === 'ArrowLeft' && sel.size) { e.preventDefault(); e.stopPropagation(); nudge(-(g || 0.25)); }
    else if (e.key.toLowerCase() === 'q' && !mod) { e.stopPropagation(); quantize(); }
    else if (e.key === 'Escape') setSel(new Set());
  };

  // ---------- fundo da grade ----------
  const rowBg = useMemo(() => {
    const items: React.ReactNode[] = [];
    for (let p = HI; p >= LO; p--) {
      const black = isBlackKey(p);
      const inS = scale === 'chromatic' || inScale(p, root, scale);
      const isRoot = scale !== 'chromatic' && ((p - root) % 12 + 12) % 12 === 0;
      items.push(
        <div
          key={p}
          className="border-b border-black/40"
          style={{
            height: rowH,
            background: isRoot ? 'rgba(166,255,0,0.07)' : !inS ? 'rgba(0,0,0,0.35)' : black ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.025)',
          }}
        />,
      );
    }
    return items;
  }, [rowH, scale, root]);

  const vLines = useMemo(() => {
    const bar = ppb * bpb;
    const sub = g && g * ppb >= 8 ? g * ppb : ppb >= 30 ? ppb / 4 : ppb;
    return {
      backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(to right, rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px)`,
      backgroundSize: `${bar}px 100%, ${ppb}px 100%, ${sub}px 100%`,
    };
  }, [ppb, bpb, g]);

  const keyDown = (p: number, e: React.PointerEvent) => {
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    live.current = p;
    engine.noteOn(track.id, p, 0.8);
  };
  const keyUp = () => {
    if (live.current !== null) engine.noteOff(track.id, live.current);
    live.current = null;
  };

  useEffect(() => () => keyUp(), []); // eslint-disable-line react-hooks/exhaustive-deps

  const tbBtn = 'flex h-8 shrink-0 items-center gap-1 rounded-md px-2 text-xs hover:bg-white/10';

  return (
    <div className="flex h-full min-h-0 flex-col outline-none" tabIndex={0} onKeyDown={keyHandler} aria-label="Piano Roll">
      {/* toolbar */}
      <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-line bg-bg2 px-2 py-1 scroll-thin">
        <div className="flex shrink-0 rounded-lg bg-bg p-0.5" role="group" aria-label="Ferramenta">
          <button aria-pressed={tool === 'draw'} onClick={() => setTool('draw')} className={`${tbBtn} ${tool === 'draw' ? 'bg-neon text-bg hover:bg-neon' : ''}`} title="Desenhar notas"><Icon name="pencil" size={14} /> Desenhar</button>
          <button aria-pressed={tool === 'select'} onClick={() => setTool('select')} className={`${tbBtn} ${tool === 'select' ? 'bg-neon text-bg hover:bg-neon' : ''}`} title="Selecionar (arraste uma caixa)"><Icon name="select" size={14} /> Selecionar</button>
        </div>
        <select aria-label="Grade" value={grid} onChange={(e) => setGrid(Number(e.target.value))} className="h-8 shrink-0 rounded-md bg-surface px-1.5 text-xs outline-none">
          {GRID_OPTIONS.map((o) => <option key={o.label} value={o.v}>{o.label}</option>)}
        </select>
        <button className={tbBtn} onClick={quantize} title="Quantizar (Q) — selecionadas ou todas"><Icon name="quantize" size={14} /> Quantizar</button>
        <div className="mx-0.5 h-5 w-px shrink-0 bg-line" />
        <button className={tbBtn} onClick={() => transpose(-12)} title="Oitava abaixo">−8va</button>
        <button className={tbBtn} onClick={() => transpose(-1)} title="Semitom abaixo">−1</button>
        <button className={tbBtn} onClick={() => transpose(1)} title="Semitom acima">+1</button>
        <button className={tbBtn} onClick={() => transpose(12)} title="Oitava acima">+8va</button>
        <div className="mx-0.5 h-5 w-px shrink-0 bg-line" />
        <button className={tbBtn} onClick={duplicateSel} disabled={!sel.size} title="Duplicar seleção (Ctrl+D)"><Icon name="copy" size={14} /></button>
        <button className={`${tbBtn} text-red-400`} onClick={() => deleteNotes(sel)} disabled={!sel.size} title="Excluir selecionadas (Delete)"><Icon name="trash" size={14} /></button>
        <div className="mx-0.5 h-5 w-px shrink-0 bg-line" />
        <label className="flex shrink-0 items-center gap-1 text-[11px] text-muted">
          Escala
          <select aria-label="Tônica" value={root} onChange={(e) => setRoot(Number(e.target.value))} className="h-8 rounded-md bg-surface px-1 text-xs text-white outline-none">
            {NOTE_NAMES.map((n, i) => <option key={n} value={i}>{n}</option>)}
          </select>
          <select aria-label="Escala" value={scale} onChange={(e) => setScale(e.target.value)} className="h-8 rounded-md bg-surface px-1 text-xs text-white outline-none">
            {Object.entries(SCALES).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
          </select>
        </label>
        <label className="flex shrink-0 items-center gap-1 text-[11px] text-muted" title="Velocidade das novas notas">
          Vel
          <input type="range" className="bl-range w-16" min={0.05} max={1} step={0.01} value={newVel} aria-label="Velocidade de novas notas"
            style={{ '--p': `${newVel * 100}%` } as React.CSSProperties} onChange={(e) => setNewVel(Number(e.target.value))} />
        </label>
        <div className="mx-0.5 h-5 w-px shrink-0 bg-line" />
        <span className="shrink-0 text-[11px] text-muted">Clipe</span>
        <button className={tbBtn} onClick={() => setClipLength(Math.round(clip.length / bpb) - 1)} aria-label="Diminuir clipe"><Icon name="minus" size={14} /></button>
        <span className="shrink-0 font-mono text-xs">{Math.round(clip.length / bpb)} comp.</span>
        <button className={tbBtn} onClick={() => setClipLength(Math.round(clip.length / bpb) + 1)} aria-label="Aumentar clipe"><Icon name="plus" size={14} /></button>
        <div className="mx-0.5 h-5 w-px shrink-0 bg-line" />
        <button className={tbBtn} onClick={() => setPpb((v) => Math.max(16, v / 1.25))} aria-label="Zoom horizontal −"><Icon name="zoomOut" size={14} /></button>
        <button className={tbBtn} onClick={() => setPpb((v) => Math.min(320, v * 1.25))} aria-label="Zoom horizontal +"><Icon name="zoomIn" size={14} /></button>
        <button className={tbBtn} onClick={() => setRowH((v) => Math.max(9, v - 3))} aria-label="Diminuir altura das notas">↕−</button>
        <button className={tbBtn} onClick={() => setRowH((v) => Math.min(32, v + 3))} aria-label="Aumentar altura das notas">↕+</button>
      </div>

      <div ref={scroller} className="relative min-h-0 flex-1 overflow-auto scroll-thin">
        <div className="relative" style={{ width: KEY_W + gridW, height: RULER_H + rows * rowH + VEL_H }}>
          {/* régua */}
          <div className="sticky top-0 z-20 flex" style={{ height: RULER_H }}>
            <div className="sticky left-0 z-30 shrink-0 border-b border-r border-line bg-bg2" style={{ width: KEY_W }} />
            <div
              className="relative shrink-0 cursor-pointer border-b border-line bg-bg2"
              style={{ width: gridW }}
              onPointerDown={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                engine.seek(clip.start + Math.max(0, (e.clientX - r.left) / ppb));
              }}
            >
              {Array.from({ length: Math.ceil(viewBeats / bpb) }, (_, i) => (
                <div key={i} className="absolute top-0 bottom-0 border-l border-white/20 pl-1 font-mono text-[10px] leading-[22px] text-muted" style={{ left: i * bpb * ppb }}>{i + 1}</div>
              ))}
            </div>
          </div>

          <div className="flex">
            {/* teclado vertical */}
            <div className="sticky left-0 z-10 shrink-0 border-r border-line bg-bg2" style={{ width: KEY_W }}>
              {Array.from({ length: rows }, (_, i) => {
                const p = HI - i;
                const black = isBlackKey(p);
                return (
                  <div
                    key={p}
                    className={`flex touch-none items-center justify-end border-b pr-1 font-mono text-[9px] ${black ? 'border-black bg-[#15171c] text-white/40' : 'border-black/30 bg-[#e8e9ec] text-black/60'} active:bg-neon`}
                    style={{ height: rowH }}
                    onPointerDown={(e) => keyDown(p, e)}
                    onPointerUp={keyUp}
                    onPointerCancel={keyUp}
                    aria-label={noteName(p)}
                  >
                    {(p % 12 === 0 || rowH >= 18) && noteName(p)}
                  </div>
                );
              })}
            </div>

            {/* grade de notas */}
            <div
              ref={gridRef}
              className="relative shrink-0 touch-none"
              style={{ width: gridW, height: rows * rowH, cursor: tool === 'draw' ? 'crosshair' : 'default' }}
              onPointerDown={onGridDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onContextMenu={(e) => e.preventDefault()}
            >
              <div className="pointer-events-none absolute inset-0">{rowBg}</div>
              <div className="pointer-events-none absolute inset-0" style={vLines} />
              <div className="pointer-events-none absolute top-0 bottom-0 bg-black/45" style={{ left: clip.length * ppb, right: 0 }} />
              <div className="pointer-events-none absolute top-0 bottom-0 w-px bg-orange/70" style={{ left: clip.length * ppb }} />
              {clip.notes.map((n) => {
                const s = sel.has(n.id);
                return (
                  <div
                    key={n.id}
                    className="absolute flex items-center overflow-hidden rounded-[3px] text-[9px] font-semibold text-black/70"
                    style={{
                      left: n.start * ppb,
                      top: (HI - n.pitch) * rowH + 1,
                      width: Math.max(4, n.length * ppb - 1),
                      height: rowH - 2,
                      background: s ? '#ffffff' : track.color,
                      opacity: n.start >= clip.length ? 0.35 : 0.45 + n.velocity * 0.55,
                      boxShadow: s ? `0 0 0 1px ${track.color}, 0 0 10px ${track.color}88` : 'inset 0 -2px 0 rgba(0,0,0,0.25)',
                      cursor: 'move',
                    }}
                    onPointerDown={(e) => onNoteDown(e, n)}
                    onDoubleClick={(e) => { e.stopPropagation(); deleteNotes(new Set([n.id])); }}
                    onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); deleteNotes(new Set([n.id])); }}
                  >
                    {rowH >= 14 && n.length * ppb > 28 && <span className="pl-1">{noteName(n.pitch)}</span>}
                    <div className={`absolute right-0 top-0 bottom-0 cursor-ew-resize bg-black/25 ${compact ? 'w-2.5' : 'w-1.5'}`} />
                  </div>
                );
              })}
              {marquee && <div className="pointer-events-none absolute border border-sky bg-sky/15" style={{ left: marquee.x, top: marquee.y, width: marquee.w, height: marquee.h }} />}
              <div ref={headRef} className="pointer-events-none absolute top-0 bottom-0 w-[2px] bg-neon/90 shadow-[0_0_8px_#A6FF00]" style={{ opacity: 0 }} />
            </div>
          </div>

          {/* faixa de velocidade */}
          <div className="sticky bottom-0 z-20 flex border-t border-line bg-bg2" style={{ height: VEL_H }}>
            <div className="sticky left-0 z-30 flex shrink-0 items-center justify-center border-r border-line bg-bg2 text-[10px] uppercase tracking-wider text-muted" style={{ width: KEY_W }}>Vel</div>
            <div
              ref={velRef}
              className="relative shrink-0 touch-none"
              style={{ width: gridW }}
              onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); checkpoint(); drag.current = { kind: 'velocity' }; setVelocityAt(e); }}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              aria-label="Velocidade das notas: arraste para ajustar"
            >
              {clip.notes.map((n) => (
                <div key={n.id} className="pointer-events-none absolute bottom-0" style={{ left: n.start * ppb, height: `${n.velocity * 92}%` }}>
                  <div className="h-full w-[3px] rounded-t" style={{ background: sel.has(n.id) ? '#fff' : track.color }} />
                  <div className="absolute -left-[3px] -top-[3px] h-[9px] w-[9px] rounded-full" style={{ background: sel.has(n.id) ? '#fff' : track.color }} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="flex shrink-0 justify-between gap-3 border-t border-line bg-bg2 px-3 py-1 text-[10px] text-muted">
        <span className="truncate">{tool === 'draw'
          ? (compact ? 'Toque para criar · arraste o fundo para rolar · arraste a nota para mover · borda direita muda a duração' : 'Toque na grade para criar · arraste para mover · borda direita redimensiona · duplo toque apaga')
          : 'Arraste para selecionar várias · Shift soma à seleção'}</span>
        <span className="shrink-0 font-mono">{clip.notes.length} notas · {sel.size} sel.</span>
      </div>
    </div>
  );
}
