const P: Record<string, string> = {
  play: 'M7 4.5v15l13-7.5z',
  pause: 'M6 4h4v16H6zM14 4h4v16h-4z',
  stop: 'M6 6h12v12H6z',
  rec: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14z',
  toStart: 'M6 5h2v14H6zM20 5v14L9 12z',
  loop: 'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3',
  metro: 'M9 3h6l4 18H5zM12 7v9M12 16l5-7',
  undo: 'M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3',
  redo: 'M15 14l5-5-5-5M20 9H9a5 5 0 0 0 0 10h3',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  download: 'M12 4v11M7 10l5 5 5-5M4 20h16',
  upload: 'M12 16V5M7 10l5-5 5 5M4 20h16',
  zoomIn: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5M11 8v6M8 11h6',
  zoomOut: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5M8 11h6',
  up: 'M6 15l6-6 6 6',
  down: 'M6 9l6 6 6-6',
  left: 'M15 6l-6 6 6 6',
  right: 'M9 6l6 6-6 6',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  piano: 'M3 4h18v16H3zM8 4v9M12 4v16M16 4v9M8 13v7M16 13v7',
  drum: 'M4 8c0-2 3.6-3 8-3s8 1 8 3-3.6 3-8 3-8-1-8-3zM4 8v8c0 2 3.6 3 8 3s8-1 8-3V8M8 4l3 5M16 4l-3 5',
  sliders: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4',
  keyboard: 'M2 6h20v12H2zM6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10',
  mixer: 'M6 3v18M12 3v18M18 3v18M4 15h4M10 8h4M16 12h4',
  magnet: 'M5 4h4v8a3 3 0 0 0 6 0V4h4v8a7 7 0 0 1-14 0z',
  pointer: 'M5 3l14 8-6 2-3 6z',
  pencil: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3',
  close: 'M6 6l12 12M18 6L6 18',
  folder: 'M3 6h6l2 2h10v11H3z',
  edit: 'M4 20h4l11-11-4-4L4 16zM13 7l4 4',
  check: 'M5 12l5 5 9-10',
  midi: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 11h.01M16 11h.01M10 8h.01M14 8h.01M12 14v3',
  quantize: 'M4 4v16h16M8 16V10M12 16V7M16 16v-4',
  select: 'M4 4h4M4 4v4M20 4h-4M20 4v4M4 20h4M4 20v-4M20 20h-4M20 20v-4',
  waveform: 'M2 12h2M6 8v8M10 4v16M14 7v10M18 10v4M22 12h0',
  export: 'M12 3v12M8 7l4-4 4 4M5 13v7h14v-7',
};

export function Icon({ name, size = 18, className = '', fill }: { name: keyof typeof P | string; size?: number; className?: string; fill?: boolean }) {
  const solid = fill ?? ['play', 'pause', 'stop', 'rec', 'toStart'].includes(name);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      fill={solid ? 'currentColor' : 'none'}
      stroke={solid ? 'none' : 'currentColor'}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={P[name] ?? ''} />
    </svg>
  );
}
