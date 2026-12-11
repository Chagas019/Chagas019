import { useEffect, useRef, useState } from 'react';
import { isBlackKey, noteName, clamp } from '../core/music';
import { useStudio, engine, keyboardTarget } from '../store/studio';
import { recNoteOff, recNoteOn } from '../store/recorder';
import { isTyping } from './hooks';
import { Icon } from './Icon';

// teclado do computador -> semitons a partir da oitava base
const KEYMAP: Record<string, number> = {
  a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12, o: 13, l: 14, p: 15, ';': 16, "'": 17,
};

/** Liga notas ao vivo na trilha-alvo + gravação. Compartilhado por toque, teclado e MIDI. */
function useNotePlayer() {
  const held = useRef(new Map<number, string>());
  const on = (pitch: number, vel: number) => {
    const s = useStudio.getState();
    const t = keyboardTarget(s.project, s.selectedTrackId);
    if (!t) return;
    if (held.current.has(pitch)) off(pitch);
    held.current.set(pitch, t.id);
    engine.noteOn(t.id, pitch, vel);
    recNoteOn(pitch, vel);
    window.dispatchEvent(new CustomEvent('bl-key', { detail: { pitch, on: true } }));
  };
  const off = (pitch: number) => {
    const tid = held.current.get(pitch);
    if (tid === undefined) return;
    held.current.delete(pitch);
    engine.noteOff(tid, pitch);
    recNoteOff(pitch);
    window.dispatchEvent(new CustomEvent('bl-key', { detail: { pitch, on: false } }));
  };
  const allOff = () => [...held.current.keys()].forEach(off);
  return { on, off, allOff };
}

export function Keyboard() {
  const project = useStudio((s) => s.project)!;
  const selectedTrackId = useStudio((s) => s.selectedTrackId);
  const target = keyboardTarget(project, selectedTrackId);
  const [octave, setOctave] = useState(4);
  const [labels, setLabels] = useState(true);
  const [down, setDown] = useState<Set<number>>(new Set());
  const [midi, setMidi] = useState<{ status: 'off' | 'on' | 'unsupported' | 'denied'; inputs: string[] }>({ status: 'off', inputs: [] });
  const [width, setWidth] = useState(window.innerWidth);
  const player = useNotePlayer();
  const pointers = useRef(new Map<number, number>());
  const octRef = useRef(octave);
  octRef.current = octave;

  useEffect(() => {
    const r = () => setWidth(window.innerWidth);
    window.addEventListener('resize', r);
    return () => window.removeEventListener('resize', r);
  }, []);

  // destaque visual de qualquer fonte (toque, teclado, MIDI)
  useEffect(() => {
    const h = (e: Event) => {
      const { pitch, on } = (e as CustomEvent).detail;
      setDown((s) => { const n = new Set(s); if (on) n.add(pitch); else n.delete(pitch); return n; });
    };
    window.addEventListener('bl-key', h);
    return () => window.removeEventListener('bl-key', h);
  }, []);

  // teclado do computador
  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      if (isTyping(e) || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === 'z') { setOctave((o) => clamp(o - 1, 0, 8)); return; }
      if (k === 'x') { setOctave((o) => clamp(o + 1, 0, 8)); return; }
      if (k in KEYMAP) { e.preventDefault(); player.on(12 * (octRef.current + 1) + KEYMAP[k], 0.8); }
    };
    const ku = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k in KEYMAP) player.off(12 * (octRef.current + 1) + KEYMAP[k]);
    };
    const blur = () => player.allOff();
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    window.addEventListener('blur', blur);
    return () => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('blur', blur); player.allOff(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const connectMidi = async () => {
    const nav = navigator as Navigator & { requestMIDIAccess?: () => Promise<MIDIAccess> };
    if (!nav.requestMIDIAccess) { setMidi({ status: 'unsupported', inputs: [] }); return; }
    try {
      const access = await nav.requestMIDIAccess();
      const bind = () => {
        const names: string[] = [];
        access.inputs.forEach((input) => {
          names.push(input.name ?? 'MIDI');
          input.onmidimessage = (m) => {
            const [st, d1, d2] = m.data ?? [];
            const cmd = st & 0xf0;
            if (cmd === 0x90 && d2 > 0) player.on(d1, d2 / 127);
            else if (cmd === 0x80 || (cmd === 0x90 && d2 === 0)) player.off(d1);
          };
        });
        setMidi({ status: 'on', inputs: names });
      };
      bind();
      access.onstatechange = bind;
    } catch {
      setMidi({ status: 'denied', inputs: [] });
    }
  };

  const octaves = width < 520 ? 1 : width < 900 ? 2 : 3;
  const first = 12 * (octave + 1);
  const last = first + 12 * octaves;
  const whites: number[] = [];
  for (let p = first; p <= last; p++) if (!isBlackKey(p)) whites.push(p);
  const ww = 100 / whites.length;

  const velFrom = (e: React.PointerEvent) => {
    // pressão real quando o aparelho informa; senão, altura do toque na tecla
    if (e.pointerType === 'pen' || (e.pressure > 0 && e.pressure !== 0.5)) return clamp(0.2 + e.pressure * 0.8, 0.1, 1);
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    return clamp(0.35 + ((e.clientY - r.top) / r.height) * 0.65, 0.2, 1);
  };

  const keyAt = (x: number, y: number) => {
    const el = document.elementFromPoint(x, y) as HTMLElement | null;
    const p = el?.dataset.pitch;
    return p ? Number(p) : null;
  };

  const onDown = (e: React.PointerEvent, pitch: number) => {
    e.preventDefault();
    (e.currentTarget as Element).releasePointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, pitch);
    player.on(pitch, velFrom(e));
  };
  const onMove = (e: React.PointerEvent) => {
    const cur = pointers.current.get(e.pointerId);
    if (cur === undefined) return;
    const p = keyAt(e.clientX, e.clientY);
    if (p !== null && p !== cur) {
      player.off(cur);
      pointers.current.set(e.pointerId, p);
      player.on(p, 0.75);
    }
  };
  const onUp = (e: React.PointerEvent) => {
    const cur = pointers.current.get(e.pointerId);
    if (cur !== undefined) player.off(cur);
    pointers.current.delete(e.pointerId);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-line bg-bg2 px-2 py-1.5">
        <div className="flex items-center gap-1 rounded-lg bg-bg p-0.5">
          <button aria-label="Oitava abaixo (Z)" onClick={() => setOctave((o) => clamp(o - 1, 0, 8))} className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-white/10"><Icon name="left" size={16} /></button>
          <span className="w-12 text-center font-mono text-xs">C{octave}</span>
          <button aria-label="Oitava acima (X)" onClick={() => setOctave((o) => clamp(o + 1, 0, 8))} className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-white/10"><Icon name="right" size={16} /></button>
        </div>
        <button aria-pressed={labels} onClick={() => setLabels((v) => !v)} className={`h-8 rounded-md px-2.5 text-xs ${labels ? 'bg-surface2' : 'bg-surface text-muted'}`}>Nomes das notas</button>
        <button onClick={connectMidi} className={`flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs ${midi.status === 'on' ? 'bg-sky/20 text-sky' : 'bg-surface hover:bg-surface2'}`}>
          <Icon name="midi" size={14} /> {midi.status === 'on' ? (midi.inputs.length ? midi.inputs.join(', ') : 'MIDI ativo (sem dispositivos)') : 'Conectar MIDI'}
        </button>
        {midi.status === 'unsupported' && <span className="text-[11px] text-orange">Este navegador não oferece Web MIDI (ex.: Safari no iPhone/iPad). Use o teclado na tela.</span>}
        {midi.status === 'denied' && <span className="text-[11px] text-orange">Acesso MIDI negado pelo navegador.</span>}
        <span className="ml-auto text-[11px] text-muted">
          Tocando: <b className="text-white">{target ? target.name : 'nenhum instrumento'}</b>
          <span className="hidden md:inline"> · Teclado do PC: A–L (W E T Y U O P), Z/X oitava</span>
        </span>
      </div>
      <div className="relative min-h-0 flex-1 touch-none select-none p-2" onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onContextMenu={(e) => e.preventDefault()}>
        <div className="relative h-full min-h-[120px] w-full">
          {whites.map((p, i) => (
            <div
              key={p}
              data-pitch={p}
              role="button"
              aria-label={noteName(p)}
              className="absolute top-0 bottom-0 flex items-end justify-center rounded-b-lg border border-black/50 pb-2 font-mono text-[10px] text-black/55 transition-colors duration-75"
              style={{ left: `${i * ww}%`, width: `${ww}%`, background: down.has(p) ? '#A6FF00' : 'linear-gradient(#f4f5f7, #d9dbe0)' }}
              onPointerDown={(e) => onDown(e, p)}
            >
              {labels && (p % 12 === 0 ? <b className="text-black/80">{noteName(p)}</b> : noteName(p).replace(/\d+$/, ''))}
            </div>
          ))}
          {whites.map((p, i) => {
            const b = p + 1;
            if (!isBlackKey(b) || b > last) return null;
            return (
              <div
                key={b}
                data-pitch={b}
                role="button"
                aria-label={noteName(b)}
                className="absolute top-0 z-10 flex h-[60%] items-end justify-center rounded-b-md border border-black pb-1 font-mono text-[9px] text-white/50 shadow-lg"
                style={{ left: `${(i + 1) * ww - ww * 0.32}%`, width: `${ww * 0.64}%`, background: down.has(b) ? '#A6FF00' : 'linear-gradient(#2a2e37, #101114)' }}
                onPointerDown={(e) => onDown(e, b)}
              >
                {labels && ww > 5 && noteName(b).replace(/\d+$/, '')}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
