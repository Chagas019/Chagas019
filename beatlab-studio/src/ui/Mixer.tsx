import { useStudio, patchTrack, update, selectTrack } from '../store/studio';
import { Fader, dbLabel } from './controls/Fader';
import { Knob } from './controls/Knob';
import { Meter } from './controls/Meter';
import { SmallToggle } from './TrackHeader';

export function Mixer() {
  const project = useStudio((s) => s.project)!;
  const selectedTrackId = useStudio((s) => s.selectedTrackId);
  return (
    <div className="flex h-full min-h-0 gap-2 overflow-x-auto p-2 scroll-thin">
      {project.tracks.map((t) => (
        <div
          key={t.id}
          onPointerDown={() => selectTrack(t.id)}
          className={`flex w-[92px] shrink-0 flex-col items-center gap-2 rounded-xl border p-2 ${selectedTrackId === t.id ? 'border-white/30 bg-surface' : 'border-line bg-bg2'}`}
        >
          <div className="h-1 w-full rounded-full" style={{ background: t.color }} />
          <div className="w-full truncate text-center text-[11px] font-semibold" title={t.name}>{t.name}</div>
          <Knob label="Pan" size={34} value={t.pan} min={-1} max={1} bipolar defaultValue={0} color={t.color}
            format={(v) => (Math.abs(v) < 0.01 ? 'C' : v < 0 ? `L${Math.round(-v * 100)}` : `R${Math.round(v * 100)}`)}
            onChange={(v) => patchTrack(t.id, { pan: Math.round(v * 100) / 100 }, 'pan')} />
          <div className="flex min-h-0 flex-1 items-stretch gap-1.5">
            <Fader label={`Volume ${t.name}`} value={t.volume} height={0} onChange={(v) => patchTrack(t.id, { volume: Math.round(v * 100) / 100 }, 'vol')} />
            <Meter trackId={t.id} className="w-2" />
          </div>
          <div className="font-mono text-[10px] text-white/80">{dbLabel(t.volume)} dB</div>
          <div className="flex gap-1">
            <SmallToggle label="Mute" short="M" active={t.mute} onClick={() => patchTrack(t.id, { mute: !t.mute })} color="#FACC15" />
            <SmallToggle label="Solo" short="S" active={t.solo} onClick={() => patchTrack(t.id, { solo: !t.solo })} color="#38BDF8" />
          </div>
        </div>
      ))}
      <div className="ml-auto flex w-[104px] shrink-0 flex-col items-center gap-2 rounded-xl border border-neon/30 bg-gradient-to-b from-[#1b2210] to-bg2 p-2">
        <div className="h-1 w-full rounded-full bg-neon" />
        <div className="text-[11px] font-bold tracking-widest text-neon">MASTER</div>
        <div className="text-center text-[9px] leading-tight text-muted">Limitador de proteção ativo</div>
        <div className="flex min-h-0 flex-1 items-stretch gap-1.5">
          <Fader label="Volume master" value={project.masterVolume} height={0} onChange={(v) => update((d) => { d.masterVolume = Math.round(v * 100) / 100; }, { coalesce: 'master' })} />
          <Meter className="w-2.5" />
        </div>
        <div className="font-mono text-[10px] text-white/80">{dbLabel(project.masterVolume)} dB</div>
      </div>
    </div>
  );
}
