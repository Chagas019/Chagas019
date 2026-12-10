/* Ilustração de capa — a redação da PASCOM em volta de uma câmera
   cuja lente é uma rosácea. Original, desenhada em SVG, sem texto. */

const INK = "#171b0f";
const CREAM = "#f3f0df";

function Petalas({ r = 1, cores }: { r?: number; cores: string[] }) {
  return (
    <g transform={`scale(${r})`}>
      {Array.from({ length: 8 }).map((_, i) => (
        <g key={i} transform={`rotate(${i * 45})`}>
          <path d="M0 -20 C 20 -36, 24 -58, 0 -72 C -24 -58, -20 -36, 0 -20Z" fill={cores[i % cores.length]} stroke={INK} strokeWidth="3" />
        </g>
      ))}
    </g>
  );
}

function RamoSvg({ x, y, s = 1, flip = false, color = "#176c5c", className }: { x: number; y: number; s?: number; flip?: boolean; color?: string; className?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <g className={className} style={{ transformOrigin: "0px 0px", transformBox: "fill-box" }}>
        <path d="M0 0 C -6 -70, 14 -140, -2 -220 C -10 -270, 6 -300, 0 -330" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" />
        {[
          [-2, -60, -1, -20],
          [4, -110, 1, -30],
          [-4, -160, -1, -24],
          [2, -210, 1, -34],
          [-4, -258, -1, -28],
          [0, -300, 1, -40],
        ].map(([lx, ly, side, rot], i) => (
          <g key={i} transform={`translate(${lx} ${ly}) scale(${side} 1) rotate(${rot})`}>
            <path d="M0 0 C 20 -30, 66 -34, 86 -16 C 64 8, 22 14, 0 0Z" fill={color} />
            <path d="M6 -2 C 30 -14, 52 -16, 76 -16" fill="none" stroke="#0e4a3d" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        ))}
      </g>
    </g>
  );
}

export function CenaCapa({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1200 760" className={className} role="img" aria-label="Ilustração: uma equipe de comunicação reunida em volta de uma câmera azul cuja lente é uma rosácea de vitral, entre plantas, estrelas e uma fita amarela.">
      <defs>
        <filter id="tex" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2" seed="4" result="n" />
          <feColorMatrix in="n" type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="table" tableValues="0 0.16" />
          </feComponentTransfer>
          <feComposite in2="SourceGraphic" operator="in" />
          <feBlend in="SourceGraphic" mode="multiply" />
        </filter>
        <clipPath id="lente">
          <circle cx="0" cy="0" r="118" />
        </clipPath>
      </defs>

      <g filter="url(#tex)">
        {/* folha de papel / mesa */}
        <path d="M300 300 L 900 262 L 940 700 L 330 740 Z" fill={CREAM} opacity="0.92" />

        {/* plantas ao fundo */}
        <RamoSvg x={170} y={560} s={1.15} className="origin-bottom animate-[float_10s_ease-in-out_infinite]" />
        <RamoSvg x={300} y={520} s={0.8} flip color="#1f8a75" />
        <RamoSvg x={1010} y={600} s={1.05} flip className="animate-[float_12s_ease-in-out_infinite]" />

        {/* folhas amarelas */}
        <g transform="translate(980 330) rotate(-12)">
          <path d="M60 140 C 10 104, -10 60, 14 26 C 34 0, 58 12, 60 34 C 66 12, 92 0, 110 26 C 134 60, 112 104, 60 140Z" fill="#e6c83f" stroke={INK} strokeWidth="4" />
          <path d="M60 36 L 60 138 M60 64 C 44 56, 32 52, 22 42 M60 64 C 76 56, 88 52, 98 42 M60 94 C 42 86, 30 82, 20 70 M60 94 C 78 86, 90 82, 100 70" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        </g>
        <g transform="translate(1088 250) rotate(18) scale(0.6)">
          <path d="M60 140 C 10 104, -10 60, 14 26 C 34 0, 58 12, 60 34 C 66 12, 92 0, 110 26 C 134 60, 112 104, 60 140Z" fill="#e6c83f" stroke={INK} strokeWidth="5" />
          <path d="M60 36 L 60 138" stroke={INK} strokeWidth="4" />
        </g>
        <path d="M1040 300 C 1060 260, 1100 250, 1120 268" fill="none" stroke="#176c5c" strokeWidth="8" strokeLinecap="round" />
        <path d="M120 400 C 96 360, 98 320, 118 300 C 140 330, 140 370, 120 400Z" fill="#e6c83f" stroke={INK} strokeWidth="3" />

        {/* flores rosa à direita */}
        {[
          [1110, 470, 60],
          [1150, 540, 40],
          [1062, 520, 30],
        ].map(([x, y, h], i) => (
          <g key={i}>
            <path d={`M${x} ${y} C ${x - 6} ${y + h}, ${x + 8} ${y + 2 * h}, ${x} ${y + 3.6 * h}`} fill="none" stroke="#176c5c" strokeWidth="6" strokeLinecap="round" />
            <circle cx={x} cy={y} r="22" fill="#e9a6a0" stroke={INK} strokeWidth="3.5" />
            <circle cx={x} cy={y} r="8" fill="#e98b55" stroke={INK} strokeWidth="3" />
          </g>
        ))}

        {/* câmera */}
        <g transform="translate(600 430) rotate(-4)">
          <rect x="-250" y="-150" width="500" height="300" rx="34" fill="#2877a8" stroke={INK} strokeWidth="6" />
          <path d="M-250 -60 H 250" stroke={INK} strokeWidth="4" />
          <rect x="-230" y="-150" width="460" height="90" rx="20" fill="#1d5f88" opacity="0.6" />
          <path d="M-110 -150 L -80 -205 H 80 L 110 -150 Z" fill="#2877a8" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <rect x="140" y="-188" width="70" height="40" rx="10" fill="#e98b55" stroke={INK} strokeWidth="5" />
          <rect x="-210" y="-128" width="74" height="46" rx="8" fill={CREAM} stroke={INK} strokeWidth="5" />
          <path d="M-202 -120 L -146 -90" stroke="#e6c83f" strokeWidth="6" />
          {/* lente-rosácea */}
          <g transform="translate(0 20)">
            <circle r="150" fill={INK} />
            <circle r="138" fill={CREAM} stroke={INK} strokeWidth="6" />
            <circle r="118" fill={INK} />
            <g clipPath="url(#lente)">
              <g className="origin-center animate-spin-slow" style={{ transformBox: "fill-box" }}>
                <Petalas r={1.55} cores={["#e98b55", "#e6c83f", "#e9a6a0", "#176c5c"]} />
              </g>
            </g>
            <circle r="34" fill={CREAM} stroke={INK} strokeWidth="5" />
            <circle r="18" fill={INK} />
            <circle cx="-7" cy="-7" r="6" fill={CREAM} />
            <path d="M-80 -86 A 118 118 0 0 1 40 -112" fill="none" stroke={CREAM} strokeWidth="8" strokeLinecap="round" opacity="0.7" />
          </g>
        </g>

        {/* fita amarela que atravessa */}
        <path d="M380 300 C 430 210, 520 230, 520 300 S 600 380, 680 300 S 820 220, 850 320" fill="none" stroke="#e6c83f" strokeWidth="20" strokeLinecap="round" />

        {/* estrelas */}
        <g transform="translate(470 170)" className="origin-center animate-spin-slow" style={{ transformBox: "fill-box" }}>
          <polygon points="0,-46 12,-12 46,0 12,12 0,46 -12,12 -46,0 -12,-12" fill="#e6c83f" />
        </g>
        <g transform="translate(860 190) rotate(15)">
          <polygon points="0,-26 7,-7 26,0 7,7 0,26 -7,7 -26,0 -7,-7" fill="#e9a6a0" />
        </g>
        <g transform="translate(720 120)">
          <polygon points="0,-14 4,-4 14,0 4,4 0,14 -4,4 -14,0 -4,-4" fill={CREAM} />
        </g>

        {/* pessoa 1 — boné, óculos, celular na mão (perfil, à esquerda) */}
        <g transform="translate(250 470)">
          <path d="M-120 290 C -110 170, -60 130, 10 130 C 80 130, 120 190, 120 290 Z" fill="#3a4730" stroke={INK} strokeWidth="5" />
          <path d="M-30 130 L -10 180 L 20 130" fill="#e6c83f" stroke={INK} strokeWidth="4" />
          <rect x="-22" y="80" width="44" height="60" rx="16" fill="#8a5a3c" stroke={INK} strokeWidth="4" />
          <path d="M-62 20 C -66 -40, -20 -70, 22 -62 C 64 -54, 76 -10, 70 30 L 84 44 L 70 52 C 70 80, 50 104, 12 104 C -30 104, -60 70, -62 20Z" fill="#8a5a3c" stroke={INK} strokeWidth="5" />
          <path d="M-70 -10 C -72 -60, -30 -90, 20 -84 C 60 -80, 80 -50, 78 -26 L -70 -10Z" fill="#2877a8" stroke={INK} strokeWidth="5" />
          <path d="M60 -30 C 100 -30, 124 -22, 130 -12 C 110 -6, 80 -8, 60 -14Z" fill="#e6c83f" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <rect x="22" y="2" width="46" height="26" rx="12" fill={INK} />
          <path d="M-6 14 H 22" stroke={INK} strokeWidth="4" />
          <circle cx="-30" cy="30" r="12" fill="#8a5a3c" stroke={INK} strokeWidth="4" />
          <path d="M38 70 C 50 74, 58 72, 64 66" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          {/* mão + celular */}
          <g transform="translate(118 150) rotate(-14)">
            <rect x="-6" y="-80" width="58" height="104" rx="10" fill={INK} stroke={INK} strokeWidth="4" />
            <rect x="0" y="-72" width="46" height="86" rx="6" fill="#176c5c" />
            <circle cx="23" cy="-30" r="14" fill="#e98b55" />
            <circle cx="23" cy="-30" r="5" fill={INK} />
            <path d="M-20 10 C -24 -10, -8 -20, 10 -14 L 14 20 C 0 30, -16 24, -20 10Z" fill="#8a5a3c" stroke={INK} strokeWidth="4" />
          </g>
        </g>

        {/* pessoa 2 — de costas, gorro vinho (primeiro plano) */}
        <g transform="translate(560 690)">
          <path d="M-120 80 C -110 10, -60 -10, 0 -10 C 60 -10, 110 10, 120 80 Z" fill="#e98b55" stroke={INK} strokeWidth="5" />
          <ellipse cx="0" cy="-60" rx="62" ry="64" fill="#5b3a26" stroke={INK} strokeWidth="5" />
          <path d="M-64 -66 C -62 -130, 62 -130, 64 -66 Z" fill="#8e2f25" stroke={INK} strokeWidth="5" />
          <path d="M-40 -110 L -40 -70 M -10 -122 L -10 -70 M 20 -120 L 20 -70 M 46 -104 L 46 -70" stroke="#6b2018" strokeWidth="4" />
          <circle cx="0" cy="-132" r="14" fill="#e6c83f" stroke={INK} strokeWidth="4" />
        </g>

        {/* pessoa 3 — cabelo longo petróleo, fone (de costas, à direita) */}
        <g transform="translate(800 610)">
          <path d="M-100 160 C -96 80, -50 50, 0 50 C 54 50, 96 80, 100 160 Z" fill="#2a3523" stroke={INK} strokeWidth="5" />
          <path d="M-70 -20 C -80 -90, 60 -100, 70 -20 C 80 40, 70 100, 40 120 L -40 120 C -70 100, -80 40, -70 -20Z" fill="#176c5c" stroke={INK} strokeWidth="5" />
          <path d="M-50 0 C -40 40, -46 80, -36 110 M -10 -20 C 0 30, -10 80, 0 116 M 30 -10 C 40 40, 30 90, 34 116" fill="none" stroke="#0e4a3d" strokeWidth="4" strokeLinecap="round" />
          <path d="M-74 -30 C -70 -96, 70 -96, 74 -30" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" />
          <rect x="-90" y="-44" width="26" height="44" rx="10" fill="#e98b55" stroke={INK} strokeWidth="4" />
        </g>

        {/* pessoa 4 — senhor de cabelo branco, bigode (perfil, olhando a câmera) */}
        <g transform="translate(990 600)">
          <path d="M-110 170 C -100 90, -50 64, 6 64 C 64 64, 104 100, 110 170 Z" fill="#e6c83f" stroke={INK} strokeWidth="5" />
          <path d="M-46 64 C -30 92, 30 92, 46 64" fill="#2877a8" stroke={INK} strokeWidth="5" />
          <rect x="-20" y="30" width="40" height="46" rx="14" fill="#e7b896" stroke={INK} strokeWidth="4" />
          <path d="M50 -30 C 54 -80, 0 -104, -36 -90 C -70 -76, -72 -20, -60 16 C -50 46, -20 60, 10 56 C 30 52, 38 40, 40 30 L 30 20 C 40 14, 36 6, 28 4 L 24 -6 L -60 -6" fill="#e7b896" stroke={INK} strokeWidth="5" strokeLinejoin="round" transform="scale(-1 1)" />
          <g fill={CREAM} stroke={INK} strokeWidth="4">
            <circle cx="20" cy="-84" r="18" />
            <circle cx="44" cy="-70" r="18" />
            <circle cx="56" cy="-44" r="16" />
            <circle cx="50" cy="-16" r="15" />
            <circle cx="-4" cy="-92" r="16" />
          </g>
          <circle cx="30" cy="-12" r="11" fill="#e7b896" stroke={INK} strokeWidth="4" />
          <circle cx="-30" cy="-36" r="4" fill={INK} />
          <path d="M-36 -48 L -20 -50" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <path d="M-40 6 C -54 2, -64 8, -68 18 C -52 18, -44 16, -36 12Z" fill={CREAM} stroke={INK} strokeWidth="3.5" />
        </g>
      </g>
    </svg>
  );
}
