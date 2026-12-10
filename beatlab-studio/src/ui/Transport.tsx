import { useRef, useState } from 'react';
import { useStudio, engine, update, undo, redo, keyboardTarget, armTrack } from '../store/studio';
import { flushRecording, startTake } from '../store/recorder';
import { clamp, formatPosition, formatTime } from '../core/music';
import { Icon } from './Icon';
import { LogoMark } from './Logo';
import { usePlayhead, useTransport } from './hooks';

function TBtn({ label, onClick, active, activeClass = 'bg-neon text-bg', children, className = '', disabled }: {
  label: string; onClick: () => void; active?: boolean; activeClass?: string; children: React.ReactNode; className?: string; disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`flex h-10 min-w-10 items-center justify-center rounded-xl px-2 [@media(max-height:520px)]:h-9 [@media(max-height:520px)]:min-w-9 transition active:scale-95 ${active ? activeClass : 'bg-surface text-white/85 hover:bg-surface2'} ${className}`}
    >
      {children}
    </button>
  );
}

export function startRecording() {
  const s = useStudio.getState();
  const target = keyboardTarget(s.project, s.selectedTrackId);
  if (!target) return false;
  if (!target.arm) armTrack(target.id);
  startTake();
  useStudio.setState({ recording: true });
  return true;
}

export function TransportBar({ onHome, onExport }: { onHome: () => void; onExport: () => void }) {
  const project = useStudio((s) => s.project)!;
  const recording = useStudio((s) => s.recording);
  const canUndo = useStudio((s) => s.past.length > 0);
  const canRedo = useStudio((s) => s.future.length > 0);
  const saveState = useStudio((s) => s.saveState);
  const saveError = useStudio((s) => s.saveError);
  const { playing } = useTransport();
  const posRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLDivElement>(null);
  const [bpmText, setBpmText] = useState<string | null>(null);
  const bpmDrag = useRef<{ y: number; bpm: number } | null>(null);

  usePlayhead((beat) => {
    if (posRef.current) posRef.current.textContent = formatPosition(beat, project.beatsPerBar);
    if (timeRef.current) timeRef.current.textContent = formatTime((beat * 60) / project.bpm);
  });

  const setBpm = (v: number, coalesce = true) =>
    update((d) => { d.bpm = Math.round(clamp(v, 40, 240) * 10) / 10; }, { coalesce: coalesce ? 'bpm' : undefined });

  const toggleRec = () => {
    if (recording) {
      flushRecording();
      useStudio.setState({ recording: false });
    } else if (startRecording() && !engine.playing) {
      engine.play();
    }
  };

  const saveLabel = { saved: 'Salvo', saving: 'Salvando…', unsaved: 'Alterado', error: 'Erro ao salvar' }[saveState];

  return (
    <header className="flex shrink-0 items-center gap-2 overflow-x-auto border-b border-line bg-bg2 px-2 py-2 safe-x scroll-thin sm:gap-3 sm:px-3 [@media(max-height:520px)]:py-1">
      <button onClick={onHome} aria-label="Voltar para a tela inicial" title="Tela inicial" className="shrink-0 rounded-xl p-0.5 hover:bg-white/5">
        <LogoMark size={36} />
      </button>
      <input
        aria-label="Nome do projeto"
        value={project.name}
        onChange={(e) => update((d) => { d.name = e.target.value; }, { coalesce: 'name' })}
        className="w-28 shrink-0 truncate rounded-lg bg-transparent px-2 py-1 font-display text-sm font-semibold outline-none hover:bg-white/5 focus:bg-bg focus:ring-1 focus:ring-sky sm:w-44"
      />

      <div className="flex shrink-0 items-center gap-1.5">
        <TBtn label="Voltar ao início (Home)" onClick={() => engine.seek(0)}><Icon name="toStart" /></TBtn>
        <TBtn
          label={playing ? 'Pausar (Espaço)' : 'Tocar (Espaço)'}
          onClick={() => (playing ? engine.pause() : engine.play())}
          active={playing}
          className="min-w-12"
        >
          <Icon name={playing ? 'pause' : 'play'} size={20} />
        </TBtn>
        <TBtn label="Parar" onClick={() => { if (recording) { flushRecording(); useStudio.setState({ recording: false }); } engine.stop(); }}>
          <Icon name="stop" />
        </TBtn>
        <TBtn label={recording ? 'Parar gravação' : 'Gravar MIDI na trilha armada'} onClick={toggleRec} active={recording} activeClass="bg-orange text-bg">
          <Icon name="rec" className={recording ? 'rec-pulse' : 'text-orange'} />
        </TBtn>
        <TBtn label="Loop" onClick={() => update((d) => { d.loop.enabled = !d.loop.enabled; })} active={project.loop.enabled} activeClass="bg-sky/20 text-sky ring-1 ring-sky/50">
          <Icon name="loop" />
        </TBtn>
        <TBtn label="Metrônomo" onClick={() => update((d) => { d.metronome = !d.metronome; }, { history: false })} active={project.metronome} activeClass="bg-sky/20 text-sky ring-1 ring-sky/50">
          <Icon name="metro" />
        </TBtn>
      </div>

      <div className="flex shrink-0 items-center gap-3 rounded-xl border border-line bg-bg px-3 py-1">
        <div className="leading-tight">
          <div ref={posRef} className="font-mono text-base font-semibold text-neon tabular-nums" aria-label="Posição (compasso.tempo.semicolcheia)">001.1.1</div>
          <div ref={timeRef} className="font-mono text-[10px] text-muted tabular-nums">00:00.000</div>
        </div>
        <div className="h-8 w-px bg-line" />
        <div className="leading-tight">
          <input
            aria-label="BPM"
            inputMode="decimal"
            value={bpmText ?? String(project.bpm)}
            onFocus={() => setBpmText(String(project.bpm))}
            onChange={(e) => setBpmText(e.target.value)}
            onBlur={() => { const v = parseFloat(bpmText ?? ''); if (!isNaN(v)) setBpm(v, false); setBpmText(null); }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
              if (e.key === 'ArrowUp') { e.preventDefault(); setBpm(project.bpm + (e.shiftKey ? 10 : 1)); setBpmText(null); }
              if (e.key === 'ArrowDown') { e.preventDefault(); setBpm(project.bpm - (e.shiftKey ? 10 : 1)); setBpmText(null); }
            }}
            onPointerDown={(e) => {
              if (document.activeElement === e.currentTarget) return;
              bpmDrag.current = { y: e.clientY, bpm: project.bpm };
            }}
            onPointerMove={(e) => {
              if (!bpmDrag.current || !e.buttons) return;
              const dy = bpmDrag.current.y - e.clientY;
              if (Math.abs(dy) > 3) {
                e.currentTarget.setPointerCapture(e.pointerId);
                e.preventDefault();
                setBpm(Math.round(bpmDrag.current.bpm + dy / 3));
              }
            }}
            onPointerUp={() => (bpmDrag.current = null)}
            className="w-14 cursor-ns-resize bg-transparent font-mono text-base font-semibold tabular-nums outline-none focus:cursor-text"
          />
          <div className="text-[10px] text-muted">BPM</div>
        </div>
        <div className="leading-tight">
          <select
            aria-label="Compasso"
            value={project.beatsPerBar}
            onChange={(e) => update((d) => { d.beatsPerBar = Number(e.target.value); })}
            className="bg-transparent font-mono text-base font-semibold outline-none"
          >
            {[2, 3, 4, 5, 6, 7].map((n) => <option key={n} value={n} className="bg-bg2">{n}/4</option>)}
          </select>
          <div className="text-[10px] text-muted">Compasso</div>
        </div>
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-1.5">
        <TBtn label="Desfazer (Ctrl+Z)" onClick={undo} disabled={!canUndo}><Icon name="undo" /></TBtn>
        <TBtn label="Refazer (Ctrl+Shift+Z)" onClick={redo} disabled={!canRedo}><Icon name="redo" /></TBtn>
        <div
          className={`hidden items-center gap-1.5 px-1 text-[11px] md:flex ${saveState === 'error' ? 'text-red-400' : 'text-muted'}`}
          title={saveError ?? 'Salvamento automático no dispositivo'}
          role="status"
        >
          <span className={`h-1.5 w-1.5 rounded-full ${saveState === 'saved' ? 'bg-neon' : saveState === 'error' ? 'bg-red-500' : 'bg-orange'}`} />
          {saveLabel}
        </div>
        <button
          onClick={onExport}
          className="flex h-10 items-center gap-2 rounded-xl bg-neon px-3 text-sm font-semibold text-bg transition hover:brightness-110 active:scale-95"
        >
          <Icon name="export" size={16} /> <span className="hidden sm:inline">Exportar</span>
        </button>
      </div>
    </header>
  );
}
