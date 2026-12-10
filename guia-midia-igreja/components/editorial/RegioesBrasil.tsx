import Link from "next/link";
import { regioes } from "@/data/regioes";
import { historias } from "@/data/historias";

/* Mapa afetivo (não cartográfico) das cinco regiões, em formas orgânicas. */
const formas: Record<string, { d: string; fill: string; lx: number; ly: number }> = {
  norte: { d: "M40 120 C 60 50, 180 30, 260 60 C 330 86, 360 150, 320 210 C 280 260, 150 262, 90 230 C 40 204, 24 170, 40 120Z", fill: "#176c5c", lx: 180, ly: 150 },
  nordeste: { d: "M360 120 C 400 90, 480 100, 510 150 C 540 200, 520 270, 470 300 C 420 326, 370 296, 352 250 C 336 206, 330 150, 360 120Z", fill: "#e98b55", lx: 435, ly: 205 },
  "centro-oeste": { d: "M170 270 C 230 250, 320 262, 340 320 C 356 370, 320 420, 260 430 C 200 438, 150 400, 146 344 C 144 310, 150 282, 170 270Z", fill: "#e6c83f", lx: 248, ly: 350 },
  sudeste: { d: "M360 320 C 400 300, 460 320, 466 370 C 472 420, 430 460, 384 456 C 344 452, 330 420, 336 380 C 340 350, 344 330, 360 320Z", fill: "#2877a8", lx: 400, ly: 385 },
  sul: { d: "M250 460 C 290 448, 340 466, 344 506 C 348 550, 306 580, 268 570 C 232 560, 220 528, 226 498 C 230 478, 236 466, 250 460Z", fill: "#e9a6a0", lx: 285, ly: 515 },
};

export function RegioesBrasil() {
  return (
    <div className="relative">
      <svg viewBox="0 0 560 600" className="w-full" role="img" aria-label="Mapa ilustrado das cinco regiões do Brasil">
        {regioes.map((r) => {
          const f = formas[r.id];
          return (
            <Link key={r.id} href={`/pascom-pelo-brasil?regiao=${r.id}`} aria-label={`Histórias da região ${r.nome}`} className="group">
              <path d={f.d} fill={f.fill} stroke="#171b0f" strokeWidth="4" className="origin-center transition-transform duration-500 [transform-box:fill-box] group-hover:scale-[1.04] group-focus-visible:scale-[1.04]" />
              <text x={f.lx} y={f.ly} textAnchor="middle" className="fill-ink font-[family-name:var(--font-display)] text-[22px] font-extrabold tracking-tight">
                {r.nome}
              </text>
              <text x={f.lx} y={f.ly + 22} textAnchor="middle" className="fill-ink/70 font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-widest">
                {historias.filter((h) => h.regiao === r.id).length || "envie a sua"}
              </text>
            </Link>
          );
        })}
      </svg>
    </div>
  );
}
