import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useStudio, engine, undo, redo, setPanel, deleteClip, duplicateClip, type Panel } from '../store/studio';
import { saveNow } from '../store/persistence';
import { TransportBar } from './Transport';
import { Timeline } from './Timeline';
import { PianoRoll } from './PianoRoll';
import { DrumMachine } from './DrumMachine';
import { Keyboard } from './Keyboard';
import { InstrumentPanel } from './InstrumentPanel';
import { Mixer } from './Mixer';
import { Icon } from './Icon';
import { isTyping, useCompact, useTransport } from './hooks';

const ExportDialog = lazy(() => import('./ExportDialog').then((m) => ({ default: m.ExportDialog })));

const ARRANGE = { id: null, label: 'Arranjo', icon: 'waveform' };
const TABS: { id: Panel; label: string; icon: string }[] = [
  { id: 'piano', label: 'Piano Roll', icon: 'piano' },
  { id: 'drums', label: 'Drum Machine', icon: 'drum' },
  { id: 'instrument', label: 'Instrumento', icon: 'sliders' },
  { id: 'keyboard', label: 'Teclado', icon: 'keyboard' },
  { id: 'mixer', label: 'Mixer', icon: 'mixer' },
];

export function Studio() {
  const panel = useStudio((s) => s.panel);
  const [exporting, setExporting] = useState(false);
  // celular na horizontal: o painel divide o espaço com a timeline sem escondê-la
  const [panelH, setPanelH] = useState(() => {
    const h = window.innerHeight;
    return h < 520 ? Math.round((h - 120) * 0.56) : Math.round(h * 0.45);
  });
  const resize = useRef<{ y: number; h: number } | null>(null);
  const { audioState } = useTransport();
  const compact = useCompact();

  const goHome = useCallback(async () => {
    engine.stop();
    await saveNow();
    location.hash = '#/';
  }, []);

  // atalhos globais
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (isTyping(e)) return;
      const mod = e.ctrlKey || e.metaKey;
      if (e.code === 'Space') {
        e.preventDefault();
        engine.playing ? engine.pause() : engine.play();
      } else if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        e.shiftKey ? redo() : undo();
      } else if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      } else if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault();
        saveNow();
      } else if (e.key === 'Home') {
        engine.seek(0);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && useStudio.getState().selectedClipId) {
        e.preventDefault();
        deleteClip(useStudio.getState().selectedClipId!);
      } else if (mod && e.key.toLowerCase() === 'd' && useStudio.getState().selectedClipId) {
        e.preventDefault();
        duplicateClip(useStudio.getState().selectedClipId!);
      }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  const maxH = () => Math.max(120, window.innerHeight - (window.innerHeight < 520 ? 190 : 230));

  return (
    <div className="studio-root flex h-[100dvh] flex-col overflow-hidden bg-bg">
      <TransportBar onHome={goHome} onExport={() => setExporting(true)} />
      {(audioState === 'suspended' || audioState === 'interrupted') && (
        <button onClick={() => engine.ensure()} className="shrink-0 bg-orange/15 px-3 py-1.5 text-left text-xs text-orange">
          O áudio foi pausado pelo sistema (ligação, outro app ou aba em segundo plano). Toque aqui para reativar.
        </button>
      )}

      <main className="flex min-h-0 flex-1 flex-col">
        {/* no celular cada tela ocupa a área toda; a timeline continua montada para manter a rolagem */}
        <div className={compact && panel ? 'hidden' : 'min-h-[90px] flex-1'}>
          <Timeline />
        </div>
        {panel && (
          <section
            className={compact ? 'flex min-h-0 flex-1 flex-col bg-bg' : 'panel-in flex shrink-0 flex-col border-t border-line bg-bg2'}
            style={compact ? undefined : { height: Math.min(panelH, maxH()) }}
            aria-label={TABS.find((t) => t.id === panel)?.label}
          >
            {!compact && (
              <div
                className="flex h-3 shrink-0 cursor-ns-resize touch-none items-center justify-center"
                onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); resize.current = { y: e.clientY, h: Math.min(panelH, maxH()) }; }}
                onPointerMove={(e) => { if (resize.current) setPanelH(Math.max(110, Math.min(maxH(), resize.current.h + resize.current.y - e.clientY))); }}
                onPointerUp={() => (resize.current = null)}
                role="separator"
                aria-label="Redimensionar painel"
              >
                <div className="h-1 w-10 rounded-full bg-white/20" />
              </div>
            )}
            <div className="min-h-0 flex-1 bg-bg">
              {panel === 'piano' && <PianoRoll />}
              {panel === 'drums' && <DrumMachine />}
              {panel === 'instrument' && <InstrumentPanel />}
              {panel === 'keyboard' && <Keyboard />}
              {panel === 'mixer' && <Mixer />}
            </div>
          </section>
        )}
      </main>

      <nav className="flex shrink-0 border-t border-line bg-bg2 safe-b safe-x" aria-label="Painéis">
        {(compact ? [ARRANGE, ...TABS] : TABS).map((t) => {
          const active = panel === t.id;
          return (
            <button
              key={t.label}
              aria-pressed={active}
              onClick={() => setPanel(compact ? t.id : active ? null : t.id)}
              className={`relative flex h-12 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition sm:flex-row sm:gap-2 sm:text-xs [@media(max-height:520px)]:h-10 [@media(max-height:520px)]:flex-row [@media(max-height:520px)]:gap-1.5 ${active ? 'text-neon' : 'text-muted hover:text-white'}`}
            >
              {active && <span className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-neon" />}
              <Icon name={t.icon} size={18} />
              <span className="max-w-full truncate">{compact ? t.label.replace('Drum Machine', 'Bateria').replace('Instrumento', 'Som') : t.label}</span>
            </button>
          );
        })}
      </nav>

      {exporting && (
        <Suspense fallback={null}>
          <ExportDialog onClose={() => setExporting(false)} />
        </Suspense>
      )}
    </div>
  );
}
