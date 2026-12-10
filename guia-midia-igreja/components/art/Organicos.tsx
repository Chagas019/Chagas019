/* Elementos gráficos orgânicos do Guia — desenhados à mão em SVG.
   Sem texto dentro das imagens: tudo que é palavra vive no HTML. */

type P = { className?: string; style?: React.CSSProperties };

/** Rosácea-diafragma: símbolo da marca. A lente da câmera que também é o vitral. */
export function Rosacea({ className, style, petals = 8, colors = ["#e98b55", "#e6c83f", "#2877a8", "#e9a6a0"] }: P & { petals?: number; colors?: string[] }) {
  const items = Array.from({ length: petals });
  return (
    <svg viewBox="-100 -100 200 200" className={className} style={style} aria-hidden="true">
      <circle r="96" fill="#171b0f" />
      <circle r="96" fill="none" stroke="#f3f0df" strokeWidth="4" />
      <circle r="84" fill="none" stroke="#f3f0df" strokeWidth="1.5" strokeDasharray="2 6" />
      {items.map((_, i) => {
        const a = (360 / petals) * i;
        return (
          <g key={i} transform={`rotate(${a})`}>
            <path d="M0 -22 C 22 -40, 26 -64, 0 -80 C -26 -64, -22 -40, 0 -22Z" fill={colors[i % colors.length]} stroke="#171b0f" strokeWidth="3" />
            <circle cy="-56" r="5" fill="#171b0f" />
          </g>
        );
      })}
      <circle r="24" fill="#f3f0df" />
      <circle r="13" fill="#171b0f" />
      <circle r="5" cx="-5" cy="-5" fill="#f3f0df" />
    </svg>
  );
}

export function Ramo({ className, style, color = "#176c5c", vein = "#0f4a3e" }: P & { color?: string; vein?: string }) {
  return (
    <svg viewBox="0 0 200 320" className={className} style={style} aria-hidden="true">
      <path d="M100 318 C 96 250, 110 190, 98 120 C 90 76, 104 40, 100 6" fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" />
      {[
        [98, 250, -1],
        [102, 205, 1],
        [96, 160, -1],
        [100, 118, 1],
        [98, 74, -1],
        [101, 38, 1],
      ].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s} 1) rotate(${-28 + i * 3})`}>
          <path d="M0 0 C 18 -26, 58 -30, 74 -14 C 56 6, 20 12, 0 0Z" fill={color} />
          <path d="M4 -2 C 26 -12, 46 -14, 66 -14" fill="none" stroke={vein} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}

export function Folha({ className, style, color = "#e6c83f", line = "#171b0f" }: P & { color?: string; line?: string }) {
  return (
    <svg viewBox="0 0 160 170" className={className} style={style} aria-hidden="true">
      <path d="M80 160 C 20 120, -6 70, 22 30 C 44 0, 74 14, 80 40 C 86 14, 116 0, 138 30 C 166 70, 140 120, 80 160Z" fill={color} stroke={line} strokeWidth="3.5" />
      <path d="M80 40 L 80 158" stroke={line} strokeWidth="3" />
      {[60, 84, 108, 130].map((y, i) => (
        <g key={y}>
          <path d={`M80 ${y} C ${66 - i * 2} ${y - 8}, ${48 - i * 2} ${y - 10}, ${34 + i * 4} ${y - 18}`} fill="none" stroke={line} strokeWidth="2.5" strokeLinecap="round" />
          <path d={`M80 ${y} C ${94 + i * 2} ${y - 8}, ${112 + i * 2} ${y - 10}, ${126 - i * 4} ${y - 18}`} fill="none" stroke={line} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}

export function Estrela({ className, style, color = "#e6c83f", points = 8 }: P & { color?: string; points?: number }) {
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? 48 : 18;
    const a = (Math.PI / points) * i - Math.PI / 2;
    pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
  }
  return (
    <svg viewBox="-50 -50 100 100" className={className} style={style} aria-hidden="true">
      <polygon points={pts.join(" ")} fill={color} />
    </svg>
  );
}

export function Fita({ className, style, color = "#e6c83f" }: P & { color?: string }) {
  return (
    <svg viewBox="0 0 300 120" className={className} style={style} aria-hidden="true">
      <path d="M8 70 C 40 10, 80 10, 96 60 S 150 112, 172 58 S 230 2, 262 48 S 290 80, 294 60" fill="none" stroke={color} strokeWidth="16" strokeLinecap="round" />
    </svg>
  );
}

export function Flor({ className, style, color = "#e9a6a0", center = "#e98b55" }: P & { color?: string; center?: string }) {
  return (
    <svg viewBox="0 0 60 220" className={className} style={style} aria-hidden="true">
      <path d="M30 218 C 26 170, 36 120, 30 50" fill="none" stroke="#176c5c" strokeWidth="5" strokeLinecap="round" />
      <path d="M30 150 C 46 136, 54 120, 52 108 C 38 112, 30 126, 30 150Z" fill="#176c5c" />
      <circle cx="30" cy="34" r="24" fill={color} stroke="#171b0f" strokeWidth="3" />
      <circle cx="30" cy="34" r="9" fill={center} stroke="#171b0f" strokeWidth="3" />
    </svg>
  );
}

export function Gota({ className, style, color = "#2877a8" }: P & { color?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden="true">
      <path d="M50 4 C 80 40, 96 60, 86 80 C 76 98, 24 98, 14 80 C 4 60, 20 40, 50 4Z" fill={color} />
    </svg>
  );
}
