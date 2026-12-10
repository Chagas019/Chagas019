import { useEffect, useRef, useState } from 'react';
import { projectEnd } from '../core/factory';
import { formatTime } from '../core/music';
import { renderProject, normalize } from '../audio/render';
import { encodeWav, type BitDepth } from '../audio/wav';
import { downloadBlob, exportProjectFile, safeName } from '../storage/file';
import { useStudio, engine } from '../store/studio';
import { Icon } from './Icon';

export function ExportDialog({ onClose }: { onClose: () => void }) {
  const project = useStudio((s) => s.project)!;
  const end = projectEnd(project);
  const hasLoop = project.loop.end > project.loop.start;
  const [range, setRange] = useState<'song' | 'loop' | 'custom'>('song');
  const [bars, setBars] = useState(Math.max(1, Math.ceil(end / project.beatsPerBar)));
  const [rate, setRate] = useState(44100);
  const [depth, setDepth] = useState<BitDepth>(16);
  const [norm, setNorm] = useState(true);
  const [tail, setTail] = useState(2);
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<{ url: string; name: string; size: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const dialog = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dialog.current?.focus();
    const k = (e: KeyboardEvent) => e.key === 'Escape' && progress === null && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose, progress]);
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);

  const [startBeat, endBeat] =
    range === 'loop' ? [project.loop.start, project.loop.end] : range === 'custom' ? [0, bars * project.beatsPerBar] : [0, Math.max(project.beatsPerBar, end)];
  const seconds = ((endBeat - startBeat) * 60) / project.bpm + tail;
  const estMB = (seconds * rate * 2 * (depth / 8)) / 1024 / 1024;

  const run = async () => {
    setError(null);
    setResult(null);
    setProgress(0);
    engine.pause();
    try {
      const buf = await renderProject(project, { startBeat, endBeat, sampleRate: rate, tailSeconds: tail }, setProgress);
      const chans = norm ? normalize(buf) : Array.from({ length: buf.numberOfChannels }, (_, i) => buf.getChannelData(i));
      const wav = encodeWav(chans, buf.sampleRate, depth);
      const blob = new Blob([wav], { type: 'audio/wav' });
      const name = `${safeName(project.name)}.wav`;
      setResult({ url: URL.createObjectURL(blob), name, size: blob.size });
      downloadBlob(blob, name);
    } catch (e) {
      setError(`Falha na renderização: ${(e as Error).message}. Tente uma taxa menor ou um trecho mais curto.`);
    } finally {
      setProgress(null);
    }
  };

  const opt = (active: boolean) => `h-10 flex-1 rounded-lg px-2 text-sm font-medium transition ${active ? 'bg-neon text-bg' : 'bg-surface hover:bg-surface2'}`;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-3 backdrop-blur-sm" onPointerDown={(e) => e.target === e.currentTarget && progress === null && onClose()}>
      <div ref={dialog} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="export-title" className="fade-in max-h-full w-full max-w-lg overflow-y-auto rounded-2xl border border-line bg-bg2 p-5 shadow-2xl outline-none">
        <div className="flex items-center justify-between">
          <h2 id="export-title" className="font-display text-xl font-bold">Exportar música</h2>
          <button aria-label="Fechar" onClick={onClose} disabled={progress !== null} className="rounded-lg p-2 hover:bg-white/10"><Icon name="close" /></button>
        </div>
        <p className="mt-1 text-sm text-muted">Renderiza a mixagem real do projeto (instrumentos, volumes, pan, mute/solo e master) em um arquivo WAV.</p>

        <fieldset className="mt-5">
          <legend className="text-xs font-semibold uppercase tracking-widest text-muted">Duração</legend>
          <div className="mt-2 flex gap-1.5">
            <button className={opt(range === 'song')} onClick={() => setRange('song')}>Música toda</button>
            <button className={opt(range === 'loop')} onClick={() => setRange('loop')} disabled={!hasLoop}>Região do loop</button>
            <button className={opt(range === 'custom')} onClick={() => setRange('custom')}>Compassos</button>
          </div>
          {range === 'custom' && (
            <label className="mt-2 flex items-center gap-2 text-sm">
              Do início até o compasso
              <input type="number" min={1} max={999} value={bars} onChange={(e) => setBars(Math.max(1, Number(e.target.value) || 1))} className="w-20 rounded-lg bg-bg px-2 py-1.5 font-mono outline-none ring-1 ring-line focus:ring-sky" />
            </label>
          )}
        </fieldset>

        <fieldset className="mt-4">
          <legend className="text-xs font-semibold uppercase tracking-widest text-muted">Qualidade</legend>
          <div className="mt-2 flex gap-1.5">
            {[44100, 48000].map((r) => <button key={r} className={opt(rate === r)} onClick={() => setRate(r)}>{r / 1000} kHz</button>)}
          </div>
          <div className="mt-1.5 flex gap-1.5">
            {([16, 24, 32] as BitDepth[]).map((d) => <button key={d} className={opt(depth === d)} onClick={() => setDepth(d)}>{d === 32 ? '32-bit float' : `${d}-bit`}</button>)}
          </div>
        </fieldset>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={norm} onChange={(e) => setNorm(e.target.checked)} className="h-4 w-4 accent-[#A6FF00]" /> Normalizar (−0,3 dB)</label>
          <label className="flex items-center gap-2">Cauda
            <select value={tail} onChange={(e) => setTail(Number(e.target.value))} className="rounded-lg bg-bg px-2 py-1 outline-none ring-1 ring-line">
              {[0, 1, 2, 4].map((t) => <option key={t} value={t}>{t}s</option>)}
            </select>
          </label>
        </div>

        <div className="mt-4 rounded-xl bg-bg px-3 py-2 font-mono text-xs text-muted">
          {formatTime(seconds)} · WAV estéreo · ~{estMB.toFixed(1)} MB
        </div>

        {progress !== null && (
          <div className="mt-4" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
            <div className="h-2 overflow-hidden rounded-full bg-surface">
              <div className="h-full bg-neon transition-[width]" style={{ width: `${progress * 100}%` }} />
            </div>
            <div className="mt-1 text-xs text-muted">Renderizando… {Math.round(progress * 100)}%</div>
          </div>
        )}
        {error && <div role="alert" className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm">{error}</div>}
        {result && (
          <div className="mt-4 rounded-xl border border-neon/30 bg-neon/5 p-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-neon"><Icon name="check" size={16} /> Pronto: {result.name} ({(result.size / 1024 / 1024).toFixed(1)} MB)</div>
            <audio controls src={result.url} className="mt-2 w-full" />
            <a href={result.url} download={result.name} className="mt-2 inline-flex items-center gap-1.5 text-sm text-sky hover:underline"><Icon name="download" size={14} /> Baixar novamente</a>
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          <button onClick={run} disabled={progress !== null} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-neon px-4 font-semibold text-bg hover:brightness-110">
            <Icon name="waveform" size={18} /> {progress !== null ? 'Renderizando…' : 'Renderizar WAV'}
          </button>
          <button onClick={() => exportProjectFile(project)} className="flex h-11 items-center justify-center gap-2 rounded-xl border border-line px-4 text-sm hover:border-white/30">
            <Icon name="download" size={16} /> Projeto (.json)
          </button>
        </div>
        <p className="mt-3 text-[11px] text-muted">MP3 entra na próxima etapa (precisa de um codificador dedicado). O WAV abre em qualquer editor, DAW ou player.</p>
      </div>
    </div>
  );
}
