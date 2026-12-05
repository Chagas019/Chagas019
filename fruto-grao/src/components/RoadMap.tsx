/** Trecho estilizado da BR-116 com o marco do km 622. */
export function RoadMap({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 360" className={className} role="img" aria-label="Mapa ilustrado da BR-116 com a Fruto Grão no km 622, em Orizânia-MG">
      <path d="M-20 320 C 120 300, 160 200, 280 190 S 460 120, 620 40" fill="none" stroke="#2a2522" strokeWidth="46" strokeLinecap="round" />
      <path d="M-20 320 C 120 300, 160 200, 280 190 S 460 120, 620 40" fill="none" stroke="#f2b705" strokeWidth="3" strokeDasharray="18 16" className="animate-[dash_2s_linear_infinite]" />
      <style>{`@keyframes dash{to{stroke-dashoffset:-68}}`}</style>
      {[
        [80, 302, "620"],
        [470, 112, "624"],
      ].map(([x, y, km]) => (
        <g key={km as string} transform={`translate(${x} ${y})`}>
          <rect x="-16" y="-48" width="32" height="22" rx="3" fill="#f6f0e4" opacity=".6" />
          <text y="-32" textAnchor="middle" fontSize="11" fontFamily="DM Mono, monospace" fill="#15110f">{km}</text>
        </g>
      ))}
      <g transform="translate(286 186)">
        <circle r="34" fill="#c4552a" opacity=".2">
          <animate attributeName="r" values="18;40;18" dur="2.4s" repeatCount="indefinite" />
          <animate attributeName="opacity" values=".5;0;.5" dur="2.4s" repeatCount="indefinite" />
        </circle>
        <circle r="14" fill="#c4552a" stroke="#f6f0e4" strokeWidth="4" />
        <g transform="translate(-60 -118)">
          <rect width="120" height="64" rx="6" fill="#1e5a3c" />
          <rect x="4" y="4" width="112" height="56" rx="4" fill="none" stroke="#f6f0e4" strokeWidth="2" />
          <text x="60" y="28" textAnchor="middle" fontSize="15" fontWeight="900" fontFamily="Big Shoulders Display Variable, sans-serif" fill="#f6f0e4">FRUTO GRÃO</text>
          <text x="60" y="47" textAnchor="middle" fontSize="11" fontFamily="DM Mono, monospace" fill="#f6f0e4">KM 622 ↓</text>
          <rect x="56" y="64" width="8" height="40" fill="#f6f0e4" opacity=".6" />
        </g>
      </g>
      <text x="40" y="40" fontSize="12" fontFamily="DM Mono, monospace" fill="#f6f0e4" opacity=".6">BR-116 · ORIZÂNIA-MG</text>
    </svg>
  );
}
