import type { Appearance } from "@/lib/types";

// Gerador de personagens em pixel art (12x22, com contorno automático → 14x24).

export const SPRITE_W = 14;
export const SPRITE_H = 24;

const BASE = [
  "............",
  "............",
  "...SSSSSS...",
  "..SSSSSSSS..",
  "..SSSSSSSS..",
  "..SESSSSES..",
  "..SSSSSSSS..",
  "...SSMMSS...",
  "....SSSS....",
  "..CCCWWCCC..",
  ".CCCCCCCCCC.",
  ".CCCCCCCCCC.",
  ".CCCCCCCCCC.",
  ".CCCCCCCCCC.",
  ".DDDDDDDDDD.",
  "..PPPPPPPP..",
  "..PPPPPPPP..",
  "..PPP..PPP..",
  "..PPP..PPP..",
  "..PPP..PPP..",
  "..BBB..BBB..",
  "............",
];

// [linha, colunas...] onde vai cabelo
const HAIR: number[][][] = [
  // 0 curto
  [[1, 3, 4, 5, 6, 7, 8], [2, 2, 3, 4, 5, 6, 7, 8, 9], [3, 2, 9]],
  // 1 longo
  [[1, 3, 4, 5, 6, 7, 8], [2, 2, 3, 4, 5, 6, 7, 8, 9], [3, 2, 3, 8, 9], [4, 1, 2, 9, 10], [5, 1, 10], [6, 1, 10], [7, 1, 2, 9, 10], [8, 2, 9]],
  // 2 coque
  [[0, 5, 6], [1, 3, 4, 5, 6, 7, 8], [2, 2, 3, 4, 5, 6, 7, 8, 9], [3, 2, 9]],
  // 3 black power / cacheado
  [[0, 3, 4, 5, 6, 7, 8], [1, 2, 3, 4, 5, 6, 7, 8, 9], [2, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [3, 1, 2, 9, 10], [4, 1, 10]],
  // 4 franja lateral
  [[1, 3, 4, 5, 6, 7, 8], [2, 2, 3, 4, 5, 6, 7, 8, 9], [3, 2, 3, 4, 5, 6, 9]],
  // 5 rabo de cavalo
  [[1, 3, 4, 5, 6, 7, 8], [2, 2, 3, 4, 5, 6, 7, 8, 9], [3, 2, 9], [4, 10], [5, 10], [6, 10]],
];

export type Frame = "idle" | "blink" | "typeA" | "typeB" | "wave" | "sip";

function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c + amt * 255)));
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

function grid(a: Appearance, frame: Frame): string[][] {
  const g = BASE.map((r) => r.split(""));
  for (const [row, ...cols] of HAIR[a.hairStyle % HAIR.length]) for (const c of cols) g[row][c] = "H";
  // braços
  const setArm = (side: 0 | 1, rows: number[], handRow: number) => {
    const x = side === 0 ? 0 : 11;
    for (const r of rows) g[r][x] = "C";
    g[handRow][x] = "S";
  };
  if (frame === "typeA" || frame === "typeB") {
    // mãos na frente, sobre o teclado
    g[12][2] = g[12][3] = "S";
    if (frame === "typeA") g[12][8] = g[12][9] = "S";
    else g[11][8] = g[11][9] = "S";
  } else if (frame === "wave") {
    setArm(0, [10, 11, 12], 13);
    g[9][11] = "C";
    g[8][11] = "S";
    g[7][11] = "S";
  } else if (frame === "sip") {
    setArm(0, [10, 11, 12], 13);
    g[10][8] = g[10][9] = "S";
    g[8][9] = g[9][9] = "K"; // caneca
    g[8][10] = "K";
  } else {
    setArm(0, [10, 11, 12], 13);
    setArm(1, [10, 11, 12], 13);
  }
  if (a.glasses) {
    g[5][2] = g[5][4] = g[5][7] = g[5][9] = "G";
    g[5][5] = g[5][6] = "G";
  }
  if (frame === "blink") {
    g[5][3] = g[5][8] = "Z";
  }
  return g;
}

const cache = new Map<string, HTMLCanvasElement>();

export function characterSprite(a: Appearance, frame: Frame): HTMLCanvasElement {
  const key = `${a.skin}${a.hair}${a.hairStyle}${a.shirt}${a.glasses}${frame}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const g = grid(a, frame);
  const colors: Record<string, string> = {
    H: a.hair,
    S: a.skin,
    E: "#1f2430",
    M: shade(a.skin, -0.22),
    Z: shade(a.skin, -0.18),
    C: a.shirt,
    D: shade(a.shirt, -0.18),
    W: "#f8fafc",
    P: "#2f3547",
    B: "#161b26",
    G: "#111827",
    K: "#f8fafc",
  };
  const c = document.createElement("canvas");
  c.width = SPRITE_W;
  c.height = SPRITE_H;
  const ctx = c.getContext("2d")!;
  const opaque = (x: number, y: number) => y >= 0 && y < g.length && x >= 0 && x < 12 && g[y][x] !== ".";
  // contorno
  ctx.fillStyle = "#151827";
  for (let y = -1; y <= g.length; y++)
    for (let x = -1; x <= 12; x++) {
      if (opaque(x, y)) continue;
      if (opaque(x - 1, y) || opaque(x + 1, y) || opaque(x, y - 1) || opaque(x, y + 1)) ctx.fillRect(x + 1, y + 1, 1, 1);
    }
  for (let y = 0; y < g.length; y++)
    for (let x = 0; x < 12; x++) {
      const ch = g[y][x];
      if (ch === ".") continue;
      ctx.fillStyle = colors[ch];
      ctx.fillRect(x + 1, y + 1, 1, 1);
    }
  // brilho no cabelo
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 12; x++) if (g[y][x] === "H" && (x + y) % 3 === 0) ctx.fillRect(x + 1, y + 1, 1, 1);
  cache.set(key, c);
  return c;
}

export { shade };
