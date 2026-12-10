import type { InstrumentId, SynthParams } from '../core/types';
import { INSTRUMENT_IDS, INSTRUMENTS } from '../core/factory';
import { useStudio, patchTrack, setInstrument, engine, findTrack } from '../store/studio';
import { Knob } from './controls/Knob';
import { dbLabel } from './controls/Fader';
import { Icon } from './Icon';

const sec = (v: number) => (v < 1 ? `${Math.round(v * 1000)}ms` : `${v.toFixed(2)}s`);
const pct = (v: number) => `${Math.round(v * 100)}%`;

const KNOBS: { key: keyof SynthParams; label: string; min: number; max: number; fmt: (v: number) => string; curve?: number; color?: string }[] = [
  { key: 'attack', label: 'Attack', min: 0.001, max: 3, fmt: sec, curve: 3 },
  { key: 'decay', label: 'Decay', min: 0.02, max: 4, fmt: sec, curve: 2.5 },
  { key: 'sustain', label: 'Sustain', min: 0, max: 1, fmt: pct },
  { key: 'release', label: 'Release', min: 0.01, max: 4, fmt: sec, curve: 2.5 },
  { key: 'cutoff', label: 'Cutoff', min: 0, max: 1, fmt: (v) => { const hz = 60 * Math.pow(2, v * 8.4); return hz >= 1000 ? `${(hz / 1000).toFixed(1)}k` : `${Math.round(hz)}`; }, color: '#38BDF8' },
  { key: 'resonance', label: 'Resonance', min: 0, max: 1, fmt: pct, color: '#38BDF8' },
  { key: 'detune', label: 'Detune', min: 0, max: 1, fmt: pct, color: '#FF873D' },
  { key: 'tone', label: 'Tone', min: 0, max: 1, fmt: pct, color: '#FF873D' },
];

export function InstrumentPanel() {
  const project = useStudio((s) => s.project)!;
  const selectedTrackId = useStudio((s) => s.selectedTrackId);
  const track = findTrack(project, selectedTrackId) ?? project.tracks[0];
  if (!track) return <div className="grid h-full place-items-center text-sm text-muted">Adicione uma trilha para ajustar o instrumento.</div>;

  const setParam = (k: keyof SynthParams, v: number) =>
    patchTrack(track.id, { synth: { ...track.synth, [k]: Math.round(v * 1000) / 1000 } }, `syn-${k}`);

  return (
    <div className="h-full overflow-auto p-3 scroll-thin">
      <div className="flex flex-wrap items-start gap-4">
        <div className="min-w-[220px] flex-1">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full" style={{ background: track.color }} />
            <h3 className="font-display text-lg font-semibold">{track.name}</h3>
          </div>
          {track.kind === 'drums' ? (
            <p className="mt-2 max-w-sm text-sm text-muted">
              Drum Kit sintetizado do BEATLAB: 8 peças (kick, snare, clap, hi-hat, open hat, percussão, tom e FX).
              Afinação, decay, swing e volume de cada peça ficam na Drum Machine.
            </p>
          ) : (
            <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {INSTRUMENT_IDS.map((id: InstrumentId) => (
                <button
                  key={id}
                  aria-pressed={track.instrument === id}
                  onClick={() => { setInstrument(track.id, id); setTimeout(() => engine.preview(track.id, 60, 0.8, 0.6), 30); }}
                  className={`h-10 rounded-lg px-2 text-xs font-semibold transition ${track.instrument === id ? 'bg-neon text-bg' : 'bg-surface hover:bg-surface2'}`}
                >
                  {INSTRUMENTS[id].label}
                </button>
              ))}
            </div>
          )}
          <div className="mt-4 flex items-center gap-4">
            <Knob label="Volume" value={track.volume} min={0} max={1} defaultValue={0.8} format={(v) => `${dbLabel(v)}dB`}
              onChange={(v) => patchTrack(track.id, { volume: Math.round(v * 100) / 100 }, 'vol')} />
            <Knob label="Pan" value={track.pan} min={-1} max={1} bipolar defaultValue={0} color={track.color}
              format={(v) => (Math.abs(v) < 0.01 ? 'C' : v < 0 ? `L${Math.round(-v * 100)}` : `R${Math.round(v * 100)}`)}
              onChange={(v) => patchTrack(track.id, { pan: Math.round(v * 100) / 100 }, 'pan')} />
            {track.kind === 'instrument' && (
              <button onPointerDown={() => engine.noteOn(track.id, 60, 0.85)} onPointerUp={() => engine.noteOff(track.id, 60)} onPointerLeave={() => engine.noteOff(track.id, 60)}
                className="flex h-11 items-center gap-2 rounded-xl border border-line px-3 text-xs hover:border-white/30 active:bg-neon active:text-bg">
                <Icon name="play" size={14} /> Testar (C4)
              </button>
            )}
          </div>
        </div>
        {track.kind === 'instrument' && (
          <div className="rounded-2xl border border-line bg-bg2 p-3">
            <div className="mb-2 flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-muted">
              <span>Envelope · Filtro · Timbre</span>
              <button className="normal-case tracking-normal text-sky hover:underline" onClick={() => patchTrack(track.id, { synth: { ...INSTRUMENTS[track.instrument].defaults } })}>Restaurar</button>
            </div>
            <div className="grid grid-cols-4 gap-x-2 gap-y-3">
              {KNOBS.map((k) => (
                <Knob key={k.key} label={k.label} value={track.synth[k.key]} min={k.min} max={k.max} curve={k.curve} color={k.color}
                  defaultValue={INSTRUMENTS[track.instrument].defaults[k.key]} format={k.fmt} onChange={(v) => setParam(k.key, v)} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
