import type { Categoria } from "@/data/categorias";

const INK = "#171b0f";
const CREAM = "#f3f0df";

/** Pequenas vinhetas ilustradas de cada editoria. */
export function Motivo({ tipo, className, cor = "#e6c83f" }: { tipo: Categoria["motivo"]; className?: string; cor?: string }) {
  return (
    <svg viewBox="0 0 160 160" className={className} aria-hidden="true">
      {tipo === "camera" && (
        <g>
          <rect x="16" y="46" width="128" height="86" rx="16" fill={cor} stroke={INK} strokeWidth="5" />
          <path d="M50 46 L 60 28 H 100 L 110 46" fill={cor} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <circle cx="80" cy="90" r="32" fill={INK} />
          <circle cx="80" cy="90" r="20" fill="#2877a8" />
          <circle cx="72" cy="82" r="6" fill={CREAM} />
          <rect x="114" y="56" width="18" height="10" rx="4" fill="#e98b55" />
        </g>
      )}
      {tipo === "claquete" && (
        <g>
          <rect x="22" y="62" width="116" height="74" rx="8" fill={INK} stroke={INK} strokeWidth="5" />
          <path d="M22 62 L 132 34 L 138 56 L 26 84Z" fill={cor} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${40 + i * 26} ${58 - i * 6.6} l 14 18`} stroke={INK} strokeWidth="9" />
          ))}
          <circle cx="80" cy="102" r="16" fill={cor} />
          <path d="M74 94 L 90 102 L 74 110Z" fill={INK} />
        </g>
      )}
      {tipo === "pincel" && (
        <g>
          <circle cx="62" cy="96" r="42" fill={cor} stroke={INK} strokeWidth="5" />
          <circle cx="46" cy="84" r="8" fill="#2877a8" />
          <circle cx="66" cy="72" r="8" fill="#e98b55" />
          <circle cx="84" cy="88" r="8" fill="#176c5c" />
          <path d="M108 20 L 140 30 L 92 110 L 80 104Z" fill={CREAM} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d="M80 104 L 92 110 L 76 134 C 66 128, 70 114, 80 104Z" fill={INK} />
        </g>
      )}
      {tipo === "balao" && (
        <g>
          <path d="M24 40 C 24 26, 34 18, 48 18 H 120 C 134 18, 142 28, 142 40 V 90 C 142 104, 132 112, 120 112 H 70 L 40 140 L 46 112 C 32 112, 24 102, 24 90Z" fill={cor} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d="M60 64 C 60 50, 82 50, 82 64 C 82 50, 104 50, 104 64 C 104 80, 82 92, 82 92 C 82 92, 60 80, 60 64Z" fill="#e98b55" stroke={INK} strokeWidth="4" />
        </g>
      )}
      {tipo === "rosacea" && (
        <g transform="translate(80 80)">
          <circle r="66" fill={INK} stroke={CREAM} strokeWidth="4" />
          {Array.from({ length: 8 }).map((_, i) => (
            <path key={i} transform={`rotate(${i * 45})`} d="M0 -14 C 14 -26, 16 -42, 0 -54 C -16 -42, -14 -26, 0 -14Z" fill={i % 2 ? cor : "#e98b55"} stroke={INK} strokeWidth="3" />
          ))}
          <circle r="14" fill={CREAM} />
        </g>
      )}
      {tipo === "rede" && (
        <g>
          {[
            [40, 46],
            [116, 36],
            [124, 112],
            [48, 120],
            [82, 80],
          ].map(([x, y], i, arr) => (
            <g key={i}>
              {i < 4 && <path d={`M${x} ${y} L ${arr[4][0]} ${arr[4][1]}`} stroke={CREAM} strokeWidth="4" />}
            </g>
          ))}
          <path d="M40 46 L 116 36 L 124 112 L 48 120Z" fill="none" stroke={CREAM} strokeWidth="3" strokeDasharray="4 6" />
          {[
            [40, 46, "#e98b55"],
            [116, 36, "#2877a8"],
            [124, 112, cor],
            [48, 120, "#e9a6a0"],
          ].map(([x, y, c], i) => (
            <circle key={i} cx={x as number} cy={y as number} r="15" fill={c as string} stroke={INK} strokeWidth="4" />
          ))}
          <circle cx="82" cy="80" r="22" fill={CREAM} stroke={INK} strokeWidth="5" />
          <path d="M82 68 V 92 M72 76 H 92" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        </g>
      )}
      {tipo === "chip" && (
        <g>
          <rect x="34" y="34" width="92" height="92" rx="14" fill={cor} stroke={INK} strokeWidth="5" />
          <rect x="58" y="58" width="44" height="44" rx="8" fill={INK} />
          {[48, 70, 92, 112].map((p) => (
            <g key={p} stroke={CREAM} strokeWidth="5" strokeLinecap="round">
              <path d={`M${p} 34 V 18`} />
              <path d={`M${p} 126 V 142`} />
              <path d={`M34 ${p} H 18`} />
              <path d={`M126 ${p} H 142`} />
            </g>
          ))}
          <circle cx="80" cy="80" r="8" fill="#e98b55" />
        </g>
      )}
    </svg>
  );
}
