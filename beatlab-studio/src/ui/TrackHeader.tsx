import { useRef, useState } from 'react';
import type { Track } from '../core/types';
import { TRACK_COLORS } from '../core/factory';
import { armTrack, duplicateTrack, moveTrack, patchTrack, removeTrack, selectTrack, setPanel, addClip, useStudio, engine } from '../store/studio';
import { snapFloor } from '../core/music';
import { Icon } from './Icon';
import { Popover, MenuItem } from './Popover';
import { Knob } from './controls/Knob';

export function SmallToggle({ label, short, active, onClick, color }: { label: string; short: string; active: boolean; onClick: () => void; color: string }) {
  return (
    <button
      aria-label={label}
      title={label}
      aria-pressed={active}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      className="h-8 w-8 shrink-0 rounded-md text-[11px] font-bold transition"
      style={active ? { background: color, color: '#101114' } : { background: '#2A2E37', color: '#9CA3AF' }}
    >
      {short}
    </button>
  );
}

export function TrackHeader({ track, index, count, height, compact }: { track: Track; index: number; count: number; height: number; compact?: boolean }) {
  const selected = useStudio((s) => s.selectedTrackId === track.id);
  const [menu, setMenu] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);

  const finishRename = (v: string) => {
    setRenaming(false);
    if (v.trim()) patchTrack(track.id, { name: v.trim() });
  };

  return (
    <div
      onPointerDown={() => selectTrack(track.id)}
      className={`relative flex h-full flex-col justify-center gap-1.5 border-b border-r border-line px-2 ${selected ? 'bg-surface' : 'bg-bg2'}`}
      style={{ height }}
    >
      <div className="absolute left-0 top-0 bottom-0 w-1" style={{ background: track.color }} />
      <div className="flex items-center gap-1.5 pl-1">
        {track.arm ? <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-orange" title="Armada para gravação" /> : <Icon name={track.kind === 'drums' ? 'drum' : 'piano'} size={14} className="shrink-0 text-muted" />}
        {renaming ? (
          <input
            autoFocus
            defaultValue={track.name}
            aria-label="Nome da trilha"
            className="min-w-0 flex-1 rounded bg-bg px-1 text-[13px] outline-none ring-1 ring-sky"
            onBlur={(e) => finishRename(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') finishRename((e.target as HTMLInputElement).value); if (e.key === 'Escape') setRenaming(false); }}
          />
        ) : (
          <button className="min-w-0 flex-1 truncate text-left text-[13px] font-semibold" onDoubleClick={() => setRenaming(true)} title="Duplo clique para renomear">
            {track.name}
          </button>
        )}
        <button ref={menuBtn} aria-label={`Opções da trilha ${track.name}`} onClick={() => setMenu((m) => !m)} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-muted hover:bg-white/10 hover:text-white">
          <Icon name="more" size={18} />
        </button>
      </div>
      <div className="flex items-center gap-1 pl-1">
        <SmallToggle label="Mute" short="M" active={track.mute} onClick={() => patchTrack(track.id, { mute: !track.mute })} color="#FACC15" />
        <SmallToggle label="Solo" short="S" active={track.solo} onClick={() => patchTrack(track.id, { solo: !track.solo })} color="#38BDF8" />
        {track.kind === 'instrument' && !compact && (
          <SmallToggle label="Armar para gravação" short="●" active={track.arm} onClick={() => armTrack(track.id)} color="#FF873D" />
        )}
        {!compact && <input
          type="range"
          className="bl-range ml-1 w-full min-w-0 flex-1"
          aria-label={`Volume ${track.name}`}
          min={0}
          max={1}
          step={0.01}
          value={track.volume}
          style={{ '--p': `${track.volume * 100}%`, '--c': track.color } as React.CSSProperties}
          onChange={(e) => patchTrack(track.id, { volume: Number(e.target.value) }, 'vol')}
        />}
        {!compact && <div className="hidden sm:block" onPointerDown={(e) => e.stopPropagation()}>
          <Knob label="Pan" value={track.pan} min={-1} max={1} bipolar size={28} defaultValue={0} color={track.color}
            onChange={(v) => patchTrack(track.id, { pan: Math.round(v * 100) / 100 }, 'pan')} compact />
        </div>}
      </div>
      {menu && (
        <Popover anchor={menuBtn.current} onClose={() => setMenu(false)}>
          <MenuItem onClick={() => { setMenu(false); setRenaming(true); }}><Icon name="edit" size={16} /> Renomear</MenuItem>
          <MenuItem onClick={() => {
            setMenu(false);
            const p = useStudio.getState().project!;
            const b = snapFloor(engine.position(), p.beatsPerBar);
            addClip(track.id, b);
            setPanel(track.kind === 'drums' ? 'drums' : 'piano');
          }}><Icon name="plus" size={16} /> Novo clipe no playhead</MenuItem>
          {track.kind === 'instrument' && <MenuItem onClick={() => { setMenu(false); armTrack(track.id); }}><span className="h-3 w-3 rounded-full bg-orange" /> {track.arm ? 'Desarmar gravação' : 'Armar para gravação'}</MenuItem>}
          <div className="flex items-center gap-2 px-3 py-2 text-sm">
            <span className="w-14 text-muted">Volume</span>
            <input type="range" className="bl-range min-w-0 flex-1" aria-label={`Volume ${track.name}`} min={0} max={1} step={0.01} value={track.volume}
              style={{ '--p': `${track.volume * 100}%`, '--c': track.color } as React.CSSProperties}
              onChange={(e) => patchTrack(track.id, { volume: Number(e.target.value) }, 'vol')} />
          </div>
          <MenuItem onClick={() => { setMenu(false); duplicateTrack(track.id); }}><Icon name="copy" size={16} /> Duplicar trilha</MenuItem>
          <MenuItem disabled={index === 0} onClick={() => { setMenu(false); moveTrack(track.id, -1); }}><Icon name="up" size={16} /> Mover para cima</MenuItem>
          <MenuItem disabled={index === count - 1} onClick={() => { setMenu(false); moveTrack(track.id, 1); }}><Icon name="down" size={16} /> Mover para baixo</MenuItem>
          <div className="flex flex-wrap gap-1.5 px-3 py-2">
            {TRACK_COLORS.map((c) => (
              <button key={c} aria-label={`Cor ${c}`} onClick={() => patchTrack(track.id, { color: c })} className="h-6 w-6 rounded-full ring-offset-2 ring-offset-bg2" style={{ background: c, boxShadow: c === track.color ? '0 0 0 2px #fff' : undefined }} />
            ))}
          </div>
          <MenuItem danger onClick={() => { setMenu(false); removeTrack(track.id); }}><Icon name="trash" size={16} /> Excluir trilha</MenuItem>
        </Popover>
      )}
    </div>
  );
}
