import { useEffect, useRef, useState } from 'react';
import type { Clip, DrumPattern, DrumVoice, Track } from '../core/types';
import { DRUM_LABELS, DRUM_VOICES } from '../core/types';
import { stepsFrom } from '../core/factory';
import { snapFloor } from '../core/music';
import { useStudio, engine, update, findClip, addClip, patchTrack, checkpoint, pickClip } from '../store/studio';
import { Icon } from './Icon';
import { Knob } from './controls/Knob';
import { usePlayhead, useCompact } from './hooks';

const PRESETS: Record<string, Partial<Record<DrumVoice, string>>> = {
  'Básico': { kick: 'x.......x.......', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' },
  'Boom bap': { kick: 'x......x..x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xo', perc: '.......o........' },
  'House': { kick: 'x...x...x...x...', clap: '....x.......x...', hat: 'xo.oxo.oxo.oxo.o', openhat: '..x...x...x...x.' },
  'Trap': { kick: 'x.........x.....', snare: '........x.......', clap: '........x.......', hat: 'x.x.x.x.xxxxx.x.', openhat: '..............x.' },
  'Reggaeton': { kick: 'x...x...x...x...', snare: '...x..x....x..x.', hat: 'x.x.x.x.x.x.x.x.' },
};

export function DrumMachine() {
  const project = useStudio((s) => s.project)!;
  const selectedClipId = useStudio((s) => s.selectedClipId);
  const selectedTrackId = useStudio((s) => s.selectedTrackId);
  const sel = findClip(project, selectedClipId);
  const found = sel && sel.track.kind === 'drums' && sel.clip.pattern ? sel : pickClip(project, 'drums', selectedTrackId);
  useEffect(() => {
    if (found && found.clip.id !== selectedClipId) useStudio.setState({ selectedClipId: found.clip.id, selectedTrackId: found.track.id });
  }, [found?.clip.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (found && found.clip.pattern) return <Sequencer key={found.clip.id} track={found.track} clip={found.clip} />;
  const drumTrack = project.tracks.find((t) => t.id === selectedTrackId && t.kind === 'drums') ?? project.tracks.find((t) => t.kind === 'drums');
  return (
    <div className="grid h-full place-items-center p-6 text-center">
      <div>
        <Icon name="drum" size={32} className="mx-auto text-muted" />
        <p className="mt-3 text-sm text-muted">Selecione um padrão de bateria na timeline para programar os passos.</p>
        {drumTrack && (
          <button className="mt-4 rounded-xl bg-neon px-4 py-2.5 text-sm font-semibold text-bg" onClick={() => addClip(drumTrack.id, snapFloor(engine.position(), project.beatsPerBar))}>
            Criar padrão em “{drumTrack.name}”
          </button>
        )}
      </div>
    </div>
  );
}

function Sequencer({ track, clip }: { track: Track; clip: Clip }) {
  const pat = clip.pattern!;
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lastStep = useRef(-1);
  const paint = useRef<{ value: number } | null>(null);
  const compact = useCompact();
  const labelW = compact ? 'w-[84px]' : 'w-[136px] sm:w-[168px]';
  const [page, setPage] = useState(0);

  // destaque do passo atual
  usePlayhead((beat) => {
    const rel = beat - clip.start;
    const playingHere = engine.playing && rel >= 0 && rel < clip.length;
    const step = playingHere ? Math.floor(rel * 4) % pat.steps : -1;
    if (step === lastStep.current) return;
    const prev = stepRefs.current[lastStep.current];
    if (prev) prev.style.background = '';
    const cur = stepRefs.current[step];
    if (cur) cur.style.background = 'rgba(166,255,0,0.12)';
    lastStep.current = step;
    if (compact && step >= 0) setPage(Math.floor(step / 8)); // a página acompanha a reprodução
  });

  const editPattern = (fn: (p: DrumPattern) => void, history = true) =>
    update((d) => {
      const f = findClip(d, clip.id);
      if (f?.clip.pattern) fn(f.clip.pattern);
    }, { history });

  const setStep = (voice: DrumVoice, i: number, v: number) => editPattern((p) => { p.lanes[voice][i] = v; }, false);

  const onStepDown = (e: React.PointerEvent, voice: DrumVoice, i: number) => {
    e.preventDefault();
    (e.target as Element).releasePointerCapture?.(e.pointerId);
    checkpoint();
    const cur = pat.lanes[voice][i];
    const accent = e.shiftKey || e.altKey;
    const value = cur > 0 && !accent ? 0 : accent ? (cur === 0.55 ? 0 : 0.55) : 1;
    paint.current = { value };
    setStep(voice, i, value);
    if (value > 0 && !engine.playing) engine.previewDrum(track.id, voice, value);
  };

  const setSteps = (n: number) => editPattern((p) => {
    for (const v of DRUM_VOICES) {
      const old = p.lanes[v];
      p.lanes[v] = Array.from({ length: n }, (_, i) => old[i % old.length] ?? 0);
      if (n < old.length) p.lanes[v] = old.slice(0, n);
    }
    p.steps = n;
  });

  const applyPreset = (name: string) => editPattern((p) => {
    const pr = PRESETS[name];
    for (const v of DRUM_VOICES) p.lanes[v] = pr[v] ? stepsFrom(pr[v]!, p.steps) : new Array(p.steps).fill(0);
  });

  // celular: mostra 8 passos por página, que preenchem a largura da tela
  const pageSize = compact ? 8 : pat.steps;
  const pages = Math.ceil(pat.steps / pageSize);
  const pg = Math.min(page, pages - 1);
  const first = pg * pageSize;
  const groups = Math.ceil(Math.min(pageSize, pat.steps) / 4);
  const stepW = compact ? 'flex-1 min-w-0' : 'w-9 sm:w-10';

  return (
    <div className="flex h-full min-h-0 flex-col" onPointerUp={() => (paint.current = null)} onPointerLeave={() => (paint.current = null)}>
      <div className="flex shrink-0 items-center gap-2 overflow-x-auto border-b border-line bg-bg2 px-2 py-1.5 scroll-thin">
        <span className="shrink-0 text-xs text-muted">Passos</span>
        <div className="flex shrink-0 rounded-lg bg-bg p-0.5" role="group" aria-label="Quantidade de passos">
          {[16, 32, 64].map((n) => (
            <button key={n} aria-pressed={pat.steps === n} onClick={() => setSteps(n)} className={`h-8 rounded-md px-2.5 font-mono text-xs ${pat.steps === n ? 'bg-neon text-bg' : 'hover:bg-white/10'}`}>{n}</button>
          ))}
        </div>
        <div className="mx-1 h-5 w-px shrink-0 bg-line" />
        <span className="shrink-0 text-xs text-muted">Padrões</span>
        {Object.keys(PRESETS).map((n) => (
          <button key={n} onClick={() => applyPreset(n)} className="h-8 shrink-0 rounded-md bg-surface px-2.5 text-xs hover:bg-surface2">{n}</button>
        ))}
        <button onClick={() => editPattern((p) => { for (const v of DRUM_VOICES) p.lanes[v] = new Array(p.steps).fill(0); })} className="h-8 shrink-0 rounded-md px-2.5 text-xs text-red-400 hover:bg-white/10">Limpar</button>
        <div className="ml-auto flex shrink-0 items-center gap-3 pl-2">
          <Knob label="Swing" size={30} value={pat.swing} min={0} max={0.6} defaultValue={0} onStart={checkpoint}
            onChange={(v) => editPattern((p) => { p.swing = Math.round(v * 100) / 100; }, false)} format={(v) => `${Math.round((v / 0.6) * 100)}%`} />
          <Knob label="Tune" size={30} value={track.kit.tune} min={-1} max={1} bipolar defaultValue={0} color="#38BDF8"
            onChange={(v) => patchTrack(track.id, { kit: { ...track.kit, tune: Math.round(v * 100) / 100 } }, 'kit-tune')} format={(v) => `${v > 0 ? '+' : ''}${(v * 9).toFixed(1)}st`} />
          <Knob label="Decay" size={30} value={track.kit.decay} min={0.3} max={2} defaultValue={1} color="#FF873D"
            onChange={(v) => patchTrack(track.id, { kit: { ...track.kit, decay: Math.round(v * 100) / 100 } }, 'kit-decay')} format={(v) => `${Math.round(v * 100)}%`} />
        </div>
      </div>

      {pages > 1 && (
        <div className="flex shrink-0 gap-1 border-b border-line bg-bg2 px-2 py-1.5" role="group" aria-label="Página de passos">
          {Array.from({ length: pages }, (_, i) => (
            <button key={i} aria-pressed={i === pg} onClick={() => setPage(i)}
              className={`h-8 flex-1 rounded-md font-mono text-xs ${i === pg ? 'bg-surface2 text-white ring-1 ring-neon/60' : 'bg-surface text-muted'}`}>
              {i * pageSize + 1}–{(i + 1) * pageSize}
            </button>
          ))}
        </div>
      )}
      <div className="min-h-0 flex-1 overflow-auto p-2 scroll-thin">
        <div className={`${compact ? 'flex w-full' : 'inline-flex min-w-full'} flex-col gap-1.5 [@media(max-height:520px)]:gap-1`}>
          {/* números dos passos */}
          <div className="flex items-center gap-2">
            <div className={`${labelW} sticky left-0 z-10 shrink-0 self-stretch bg-bg`} />
            <div className={`flex gap-1.5 ${compact ? 'min-w-0 flex-1' : ''}`}>
              {Array.from({ length: groups }, (_, gi) => (
                <div key={gi} className={`flex gap-1 ${compact ? 'min-w-0 flex-1' : ''}`}>
                  {Array.from({ length: 4 }, (_, k) => {
                    const i = first + gi * 4 + k;
                    return (
                      <div key={i} ref={(el) => { stepRefs.current[i] = el; }} className={`${stepW} rounded text-center font-mono text-[10px] text-muted`}>
                        {i + 1}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          {DRUM_VOICES.map((voice) => (
            <div key={voice} className="flex items-center gap-2">
              <div className={`${labelW} sticky left-0 z-10 flex shrink-0 items-center gap-1.5 bg-bg pr-1`}>
                <button
                  onPointerDown={() => engine.previewDrum(track.id, voice, 1)}
                  className="short-step h-10 min-w-0 flex-1 truncate rounded-lg bg-surface px-2 text-left text-xs font-semibold hover:bg-surface2 active:bg-neon active:text-bg"
                  title={`Ouvir ${DRUM_LABELS[voice]}`}
                >
                  {DRUM_LABELS[voice]}
                </button>
                {!compact && <input
                  type="range" min={0} max={1} step={0.01} value={pat.laneVolume[voice]}
                  aria-label={`Volume ${DRUM_LABELS[voice]}`}
                  className="bl-range w-14 shrink-0"
                  style={{ '--p': `${pat.laneVolume[voice] * 100}%`, '--c': track.color } as React.CSSProperties}
                  onChange={(e) => update((d) => { const f = findClip(d, clip.id); if (f?.clip.pattern) f.clip.pattern.laneVolume[voice] = Number(e.target.value); }, { coalesce: `lv-${voice}` })}
                />}
              </div>
              <div className={`flex gap-1.5 ${compact ? 'min-w-0 flex-1' : ''}`}>
                {Array.from({ length: groups }, (_, gi) => (
                  <div key={gi} className={`flex gap-1 ${compact ? 'min-w-0 flex-1' : ''}`}>
                    {Array.from({ length: 4 }, (_, k) => {
                      const i = first + gi * 4 + k;
                      const v = pat.lanes[voice][i] ?? 0;
                      const on = v > 0;
                      const beatStart = gi % 2 === 0;
                      return (
                        <button
                          key={i}
                          aria-label={`${DRUM_LABELS[voice]} passo ${i + 1}`}
                          aria-pressed={on}
                          onPointerDown={(e) => onStepDown(e, voice, i)}
                          onPointerEnter={(e) => { if (paint.current && e.buttons && (pat.lanes[voice][i] > 0) !== (paint.current.value > 0)) setStep(voice, i, paint.current.value); }}
                          onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); checkpoint(); setStep(voice, i, on ? 0 : 1); } }}
                          className={`short-step h-10 ${stepW} touch-none rounded-md transition-[transform,background] duration-75 active:scale-95`}
                          style={{
                            background: on ? track.color : beatStart ? '#2A2E37' : '#22252D',
                            opacity: on ? 0.45 + v * 0.55 : 1,
                            boxShadow: on ? `0 0 12px ${track.color}66, inset 0 -3px 0 rgba(0,0,0,0.25)` : 'inset 0 -2px 0 rgba(0,0,0,0.3)',
                          }}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          ))}
          <p className={`short-hide mt-2 text-[11px] text-muted ${compact ? 'hidden' : ''}`}>Toque nos passos para ligar/desligar · arraste para pintar · Shift/Alt + clique = acento suave · o padrão se repete no comprimento do clipe</p>
        </div>
      </div>
    </div>
  );
}
