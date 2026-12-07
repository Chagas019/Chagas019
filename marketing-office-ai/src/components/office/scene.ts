import { BUILDING, FACE_H, ROOMS, WORLD_H, WORLD_W, deskSlot, type RoomRect } from "./layout";
import { shade } from "./sprites";
import { DEPARTMENT_MAP, DESKS_PER_ROOM } from "@/lib/departments";

// Cenário estático em pixel art. Dois planos: fundo (atrás dos personagens) e frente (mesas, sofás).
type C = CanvasRenderingContext2D;

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const px = (c: C, x: number, y: number, w: number, h: number, color: string) => {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};

function disc(c: C, cx: number, cy: number, r: number, color: string) {
  c.fillStyle = color;
  for (let y = -r; y <= r; y++) {
    const w = Math.round(Math.sqrt(r * r - y * y));
    c.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1);
  }
}

function shadow(c: C, x: number, y: number, w: number, h: number) {
  px(c, x + 2, y + 2, w, h, "rgba(10,14,30,0.22)");
}

// ───────────────────────── Elementos reutilizáveis ─────────────────────────
function plant(c: C, x: number, y: number, big = false) {
  const r = big ? 7 : 5;
  px(c, x - 4, y + r + 2, 10, 2, "rgba(10,14,30,0.25)");
  px(c, x - 3, y + r - 1, 8, 7, "#b45f3c");
  px(c, x - 3, y + r - 1, 8, 2, "#d07a4f");
  disc(c, x + 1, y, r, "#2f7d3b");
  disc(c, x - 1, y - 1, r - 2, "#3f9d4a");
  disc(c, x + 2, y - 2, r - 4 > 0 ? r - 4 : 1, "#62c065");
}

function tree(c: C, x: number, y: number, r = 12) {
  px(c, x - r + 4, y + r - 2, r * 2 - 2, 5, "rgba(10,20,10,0.3)");
  px(c, x - 2, y + r - 6, 5, 8, "#6b4226");
  disc(c, x, y, r, "#25683a");
  disc(c, x - 2, y - 2, r - 3, "#2f8a45");
  disc(c, x - 4, y - 4, Math.max(2, r - 7), "#46a85a");
  px(c, x - 5, y - 6, 2, 2, "#7fd08a");
}

function bush(c: C, x: number, y: number, w: number) {
  for (let i = 0; i < w; i += 10) {
    disc(c, x + i + 5, y + 5, 6, "#2f7d3b");
    disc(c, x + i + 4, y + 4, 4, "#43a352");
  }
}

function lampPost(c: C, x: number, y: number) {
  px(c, x, y, 3, 22, "#2b2f3d");
  px(c, x - 3, y - 4, 9, 5, "#2b2f3d");
  px(c, x - 2, y - 3, 7, 3, "#fde68a");
}

function bench(c: C, x: number, y: number) {
  shadow(c, x, y, 26, 10);
  px(c, x, y, 26, 4, "#8b5a2b");
  px(c, x, y + 5, 26, 4, "#a06a35");
  px(c, x + 2, y + 9, 2, 3, "#3b3f4a");
  px(c, x + 22, y + 9, 2, 3, "#3b3f4a");
}

function bookshelf(c: C, x: number, y: number, w: number, h: number, seed: number) {
  const r = rng(seed);
  px(c, x, y, w, h, "#5b3a22");
  px(c, x + 1, y + 1, w - 2, h - 2, "#6f4a2c");
  const shelves = Math.floor((h - 2) / 9);
  const cols = ["#ef4444", "#3b82f6", "#22c55e", "#eab308", "#a855f7", "#f97316", "#14b8a6", "#f1f5f9"];
  for (let s = 0; s < shelves; s++) {
    const sy = y + 2 + s * 9;
    px(c, x + 1, sy + 7, w - 2, 1, "#4a2e1a");
    let bx = x + 2;
    while (bx < x + w - 3) {
      const bw = 2 + Math.floor(r() * 2);
      const bh = 4 + Math.floor(r() * 3);
      px(c, bx, sy + 7 - bh, bw, bh, cols[Math.floor(r() * cols.length)]);
      bx += bw + (r() < 0.2 ? 2 : 0);
    }
  }
}

function frame(c: C, x: number, y: number, w: number, h: number, fill: string) {
  px(c, x, y, w, h, "#2b2f3d");
  px(c, x + 1, y + 1, w - 2, h - 2, fill);
}

function windowPane(c: C, x: number, y: number, w: number) {
  px(c, x, y, w, 12, "#cbd5e1");
  px(c, x + 1, y + 1, w - 2, 10, "#1e3a8a");
  px(c, x + 1, y + 1, w - 2, 4, "#3b5bdb");
  px(c, x + Math.floor(w / 2), y + 1, 1, 10, "#cbd5e1");
  px(c, x + 2, y + 2, 3, 1, "#93c5fd");
}

function clock(c: C, x: number, y: number) {
  disc(c, x, y, 5, "#2b2f3d");
  disc(c, x, y, 4, "#f8fafc");
  px(c, x, y - 3, 1, 3, "#111827");
  px(c, x, y, 3, 1, "#111827");
}

function rug(c: C, x: number, y: number, w: number, h: number, color: string) {
  px(c, x, y, w, h, shade(color, -0.12));
  px(c, x + 2, y + 2, w - 4, h - 4, color);
  px(c, x + 5, y + 5, w - 10, h - 10, shade(color, 0.06));
  for (let i = x + 4; i < x + w - 4; i += 4) {
    px(c, i, y - 1, 1, 2, shade(color, 0.2));
    px(c, i, y + h - 1, 1, 2, shade(color, 0.2));
  }
}

function armchair(c: C, x: number, y: number, color: string) {
  shadow(c, x, y, 16, 14);
  px(c, x, y, 16, 14, shade(color, -0.2));
  px(c, x + 2, y + 1, 12, 5, color);
  px(c, x + 3, y + 7, 10, 6, shade(color, 0.08));
}

function chairBack(c: C, x: number, y: number, color: string) {
  px(c, x, y, 18, 13, "#1f2433");
  px(c, x + 1, y + 1, 16, 11, color);
  px(c, x + 2, y + 2, 14, 3, shade(color, 0.15));
}

function screenChart(c: C, x: number, y: number, w: number, h: number, kind: "bars" | "line" | "pie", seed: number) {
  const r = rng(seed);
  px(c, x, y, w, h, "#1b2033");
  px(c, x + 1, y + 1, w - 2, h - 2, "#0b1020");
  if (kind === "bars") {
    const n = Math.floor((w - 4) / 4);
    for (let i = 0; i < n; i++) {
      const bh = 2 + Math.floor(r() * (h - 6));
      px(c, x + 3 + i * 4, y + h - 2 - bh, 3, bh, i % 2 ? "#38bdf8" : "#2dd4bf");
    }
  } else if (kind === "line") {
    let ly = y + h - 4;
    for (let i = x + 2; i < x + w - 2; i++) {
      ly = Math.max(y + 2, Math.min(y + h - 3, ly + Math.round((r() - 0.62) * 2)));
      px(c, i, ly, 1, 1, "#4ade80");
      px(c, i, ly + 1, 1, y + h - 2 - ly - 1, "rgba(74,222,128,0.18)");
    }
  } else {
    disc(c, x + w / 2, y + h / 2, Math.min(w, h) / 2 - 2, "#f59e0b");
    for (let i = 0; i < 4; i++) px(c, x + w / 2, y + h / 2 - i, 4 - i, 1, "#6366f1");
  }
}

// ───────────────────────── Exterior ─────────────────────────
function drawOutdoors(c: C) {
  const r = rng(42);
  // céu noturno e cidade (como na referência)
  const g = c.createLinearGradient(0, 0, 0, 70);
  g.addColorStop(0, "#0b1433");
  g.addColorStop(1, "#1d2c63");
  c.fillStyle = g;
  c.fillRect(0, 0, WORLD_W, 70);
  for (let i = 0; i < 60; i++) px(c, r() * WORLD_W, r() * 30, 1, 1, r() < 0.3 ? "#fef3c7" : "#94a3b8");
  let bx = 0;
  while (bx < WORLD_W) {
    const bw = 24 + Math.floor(r() * 40);
    const bh = 18 + Math.floor(r() * 36);
    const col = r() < 0.5 ? "#16204a" : "#1b275a";
    px(c, bx, 70 - bh, bw, bh, col);
    px(c, bx, 70 - bh, bw, 2, shade(col, 0.06));
    for (let wy = 70 - bh + 5; wy < 66; wy += 6)
      for (let wx = bx + 3; wx < bx + bw - 3; wx += 5) if (r() < 0.42) px(c, wx, wy, 2, 3, r() < 0.85 ? "#fcd34d" : "#7dd3fc");
    bx += bw + Math.floor(r() * 4);
  }
  // gramado
  px(c, 0, 66, WORLD_W, WORLD_H - 66, "#4c9a46");
  for (let i = 0; i < 2600; i++) {
    const x = r() * WORLD_W;
    const y = 66 + r() * (WORLD_H - 66);
    px(c, x, y, 2, 1, r() < 0.5 ? "#438c3f" : "#5aab52");
  }
  for (let i = 0; i < 90; i++) px(c, r() * WORLD_W, 70 + r() * (WORLD_H - 70), 2, 2, ["#fde047", "#f9a8d4", "#f8fafc"][i % 3]);

  // calçada e rua
  const sideTop = 912;
  px(c, 0, sideTop, WORLD_W, 14, "#b9b3a6");
  for (let x = 0; x < WORLD_W; x += 16) px(c, x, sideTop, 1, 14, "#a39d90");
  px(c, 0, sideTop + 14, WORLD_W, 2, "#8c8679");
  px(c, 0, sideTop + 16, WORLD_W, 64, "#3a3e4a");
  for (let x = 8; x < WORLD_W; x += 40) px(c, x, sideTop + 47, 20, 2, "#facc15");
  px(c, 0, sideTop + 80, WORLD_W, 2, "#8c8679");
  px(c, 0, sideTop + 82, WORLD_W, 14, "#b9b3a6");
  for (let x = 0; x < WORLD_W; x += 16) px(c, x, sideTop + 82, 1, 14, "#a39d90");

  // árvores, bancos e postes
  for (let x = 60; x < WORLD_W - 40; x += 74) tree(c, x + (r() - 0.5) * 16, 82, 10 + Math.floor(r() * 4));
  for (let y = 140; y < 880; y += 70) {
    tree(c, 14, y, 10);
    tree(c, WORLD_W - 14, y + 30, 10);
  }
  for (let x = 40; x < WORLD_W; x += 140) {
    lampPost(c, x, sideTop - 18);
    bush(c, x + 18, 892, 40);
  }
  bench(c, 210, 893);
  bench(c, 770, 893);
  for (let x = 90; x < WORLD_W; x += 160) tree(c, x, WORLD_H - 14, 9);
}

// ───────────────────────── Prédio ─────────────────────────
function drawBuilding(c: C) {
  const b = BUILDING;
  px(c, b.x - 4, b.y - 4, b.w + 8, b.h + 8, "rgba(10,14,30,0.35)");
  px(c, b.x - 6, b.y - 6, b.w + 12, b.h + 12, "#262b3b");
  // piso dos corredores
  px(c, b.x, b.y, b.w, b.h, "#d5d9e1");
  for (let x = b.x; x < b.x + b.w; x += 16) px(c, x, b.y, 1, b.h, "#c3c8d2");
  for (let y = b.y; y < b.y + b.h; y += 16) px(c, b.x, y, b.w, 1, "#c3c8d2");
  // entrada principal
  px(c, b.x + b.w / 2 - 24, b.y + b.h - 2, 48, 10, "#d5d9e1");
  px(c, b.x + b.w / 2 - 20, b.y + b.h + 2, 40, 4, "#9a3412");
  // plantas nos corredores
  for (const [x, y] of [
    [b.x + 10, b.y + 228],
    [b.x + b.w - 14, b.y + 228],
    [b.x + 10, b.y + 484],
    [b.x + b.w - 14, b.y + 484],
    [b.x + 360, b.y + 230],
    [b.x + 712, b.y + 486],
  ])
    plant(c, x, y, true);
  bench(c, b.x + 180, b.y + 238);
  bench(c, b.x + 860, b.y + 494);
}

const FLOORS: Record<string, (c: C, r: RoomRect) => void> = {
  tiles: (c, r) => {
    px(c, r.x, r.y, r.w, r.h, "#ecdfc6");
    for (let y = r.y; y < r.y + r.h; y += 16)
      for (let x = r.x; x < r.x + r.w; x += 16) if (((x - r.x) / 16 + (y - r.y) / 16) % 2 === 0) px(c, x, y, 16, 16, "#e3d4b6");
  },
  carpet: (c, r) => {
    px(c, r.x, r.y, r.w, r.h, "#9fb1cc");
    const rr = rng(r.x + r.y);
    for (let i = 0; i < 400; i++) px(c, r.x + rr() * r.w, r.y + rr() * r.h, 1, 1, "#93a6c2");
  },
  wood: (c, r) => {
    px(c, r.x, r.y, r.w, r.h, "#d8a66a");
    for (let y = r.y; y < r.y + r.h; y += 8) {
      px(c, r.x, y, r.w, 1, "#c08e55");
      const off = ((y - r.y) / 8) % 2 ? 24 : 0;
      for (let x = r.x + off; x < r.x + r.w; x += 48) px(c, x, y, 1, 8, "#c08e55");
    }
  },
  darkwood: (c, r) => {
    px(c, r.x, r.y, r.w, r.h, "#b07d4c");
    for (let y = r.y; y < r.y + r.h; y += 8) {
      px(c, r.x, y, r.w, 1, "#966639");
      const off = ((y - r.y) / 8) % 2 ? 20 : 0;
      for (let x = r.x + off; x < r.x + r.w; x += 40) px(c, x, y, 1, 8, "#966639");
    }
  },
  white: (c, r) => {
    px(c, r.x, r.y, r.w, r.h, "#eef1f6");
    for (let y = r.y; y < r.y + r.h; y += 16)
      for (let x = r.x; x < r.x + r.w; x += 16) if (((x - r.x) / 16 + (y - r.y) / 16) % 2 === 0) px(c, x, y, 16, 16, "#e1e6ee");
  },
  studio: (c, r) => {
    px(c, r.x, r.y, r.w, r.h, "#4a5163");
    for (let y = r.y; y < r.y + r.h; y += 24) px(c, r.x, y, r.w, 1, "#434a5b");
    for (let x = r.x; x < r.x + r.w; x += 24) px(c, x, r.y, 1, r.h, "#434a5b");
  },
  teal: (c, r) => {
    px(c, r.x, r.y, r.w, r.h, "#8cc3b4");
    const rr = rng(r.x * 3 + r.y);
    for (let i = 0; i < 400; i++) px(c, r.x + rr() * r.w, r.y + rr() * r.h, 1, 1, "#7fb6a7");
  },
  tech: (c, r) => {
    px(c, r.x, r.y, r.w, r.h, "#36406a");
    for (let y = r.y; y < r.y + r.h; y += 16) px(c, r.x, y, r.w, 1, "#2f3860");
    for (let x = r.x; x < r.x + r.w; x += 16) px(c, x, r.y, 1, r.h, "#2f3860");
  },
};

const ROOM_STYLE: Record<string, { floor: keyof typeof FLOORS; wall: string; chair: string }> = {
  recepcao: { floor: "tiles", wall: "#cfe6f5", chair: "#2563eb" },
  estrategia: { floor: "carpet", wall: "#ddd6fe", chair: "#6d28d9" },
  social: { floor: "wood", wall: "#fbcfe8", chair: "#db2777" },
  design: { floor: "white", wall: "#fed7aa", chair: "#ea580c" },
  video: { floor: "studio", wall: "#3f4659", chair: "#b91c1c" },
  trafego: { floor: "teal", wall: "#bbf7d0", chair: "#15803d" },
  copy: { floor: "darkwood", wall: "#fef3c7", chair: "#a16207" },
  analytics: { floor: "tech", wall: "#99f6e4", chair: "#0f766e" },
  lounge: { floor: "wood", wall: "#c7d2fe", chair: "#4f46e5" },
};

function drawRoomShell(c: C, r: RoomRect) {
  const st = ROOM_STYLE[r.id];
  FLOORS[st.floor](c, r);
  // sombra interna sob a parede
  px(c, r.x, r.y + FACE_H, r.w, 3, "rgba(10,14,30,0.15)");
  // parede frontal
  px(c, r.x, r.y, r.w, FACE_H, st.wall);
  px(c, r.x, r.y, r.w, 3, shade(st.wall, 0.08));
  px(c, r.x, r.y + FACE_H - 3, r.w, 3, shade(st.wall, -0.25));
  // faixa na cor do departamento
  px(c, r.x, r.y + FACE_H - 5, r.w, 2, DEPARTMENT_MAP[r.id].color);
}

function drawRoomWalls(c: C, r: RoomRect) {
  const wc = "#2e3345";
  const t = 4;
  px(c, r.x - t, r.y - t, r.w + t * 2, t, wc);
  px(c, r.x - t, r.y - t, t, r.h + t * 2, wc);
  px(c, r.x + r.w, r.y - t, t, r.h + t * 2, wc);
  // parede de baixo com porta
  px(c, r.x - t, r.y + r.h, r.door.x - (r.x - t), t, wc);
  px(c, r.door.x + r.door.w, r.y + r.h, r.x + r.w + t - (r.door.x + r.door.w), t, wc);
  px(c, r.x - t, r.y - t, r.w + t * 2, 1, "#454b62");
  // batentes e tapete da porta
  px(c, r.door.x - 1, r.y + r.h, 1, t, "#6b7280");
  px(c, r.door.x + r.door.w, r.y + r.h, 1, t, "#6b7280");
  px(c, r.door.x + 3, r.y + r.h - 6, r.door.w - 6, 5, shade(DEPARTMENT_MAP[r.id].color, -0.25));
}

// ───────────────────────── Mesas de trabalho ─────────────────────────
function deskBack(c: C, r: RoomRect, desk: number) {
  const s = deskSlot(r, desk);
  chairBack(c, s.x + 17, s.y + 8, ROOM_STYLE[r.id].chair);
}

function deskFront(c: C, r: RoomRect, desk: number) {
  const s = deskSlot(r, desk);
  const top = s.y + 16;
  shadow(c, s.x, top, s.w, 18);
  px(c, s.x, top, s.w, 12, "#c58b4f");
  px(c, s.x, top, s.w, 2, "#dba468");
  px(c, s.x, top + 12, s.w, 6, "#94602f");
  px(c, s.x + 1, top + 17, 2, 2, "#5e3b1a");
  px(c, s.x + s.w - 3, top + 17, 2, 2, "#5e3b1a");
  // teclado
  px(c, s.x + 20, top + 4, 13, 4, "#e5e7eb");
  px(c, s.x + 21, top + 5, 11, 1, "#9ca3af");
  px(c, s.x + 35, top + 5, 3, 4, "#e5e7eb");
  // monitor
  px(c, s.x + 3, s.y + 4, 15, 12, "#1f2433");
  px(c, s.x + 5, s.y + 6, 11, 8, "#1e3a8a");
  px(c, s.x + 5, s.y + 6, 11, 2, "#3b82f6");
  px(c, s.x + 9, s.y + 16, 3, 2, "#1f2433");
  // item pessoal
  const kind = (r.x + desk * 7) % 3;
  if (kind === 0) {
    px(c, s.x + 41, top + 2, 5, 6, "#f8fafc");
    px(c, s.x + 46, top + 3, 2, 3, "#f8fafc");
    px(c, s.x + 42, top + 3, 3, 1, "#7c2d12");
  } else if (kind === 1) {
    px(c, s.x + 40, top + 1, 9, 7, "#f1f5f9");
    px(c, s.x + 41, top + 3, 7, 1, "#94a3b8");
    px(c, s.x + 41, top + 5, 5, 1, "#94a3b8");
  } else {
    px(c, s.x + 42, top + 3, 5, 5, "#b45f3c");
    disc(c, s.x + 44, top, 3, "#3f9d4a");
  }
}

// ───────────────────────── Decoração por departamento ─────────────────────────
function decorRecepcao(c: C, r: RoomRect) {
  const { x, y } = r;
  windowPane(c, x + 20, y + 5, 30);
  windowPane(c, x + 120, y + 5, 30);
  frame(c, x + 200, y + 4, 40, 13, "#0ea5e9");
  px(c, x + 206, y + 8, 28, 2, "#f8fafc");
  px(c, x + 210, y + 12, 20, 1, "#e0f2fe");
  clock(c, x + 290, y + 11);
  // balcão de recepção
  shadow(c, x + 234, y + 40, 72, 30);
  px(c, x + 234, y + 40, 72, 12, "#c58b4f");
  px(c, x + 234, y + 52, 72, 18, "#8b5a2b");
  px(c, x + 234, y + 40, 72, 2, "#dba468");
  px(c, x + 238, y + 56, 64, 2, "#38bdf8");
  px(c, x + 290, y + 42, 6, 4, "#facc15");
  px(c, x + 250, y + 30, 14, 10, "#1f2433");
  px(c, x + 252, y + 32, 10, 6, "#38bdf8");
  // sofá de espera e mesa de centro
  rug(c, x + 16, y + 150, 120, 44, "#7dd3fc");
  armchair(c, x + 24, y + 160, "#2563eb");
  armchair(c, x + 44, y + 160, "#2563eb");
  armchair(c, x + 64, y + 160, "#2563eb");
  shadow(c, x + 92, y + 166, 26, 12);
  px(c, x + 92, y + 166, 26, 12, "#7c4a24");
  px(c, x + 96, y + 168, 8, 5, "#f8fafc");
  px(c, x + 108, y + 169, 6, 3, "#ef4444");
  // bebedouro e plantas
  px(c, x + 292, y + 150, 12, 22, "#e5e7eb");
  px(c, x + 293, y + 140, 10, 11, "#7dd3fc");
  px(c, x + 295, y + 141, 3, 9, "#bae6fd");
  plant(c, x + 232, y + 170, true);
  plant(c, x + 160, y + 180, true);
  plant(c, x + 10, y + 34);
}

function decorEstrategia(c: C, r: RoomRect) {
  const { x, y } = r;
  // quadro branco com diagrama
  frame(c, x + 30, y + 3, 70, 16, "#f8fafc");
  px(c, x + 36, y + 7, 12, 6, "#c4b5fd");
  px(c, x + 56, y + 7, 12, 6, "#fca5a5");
  px(c, x + 76, y + 7, 12, 6, "#86efac");
  px(c, x + 48, y + 9, 8, 1, "#1f2433");
  px(c, x + 68, y + 9, 8, 1, "#1f2433");
  windowPane(c, x + 130, y + 5, 30);
  frame(c, x + 190, y + 4, 22, 14, "#a78bfa");
  px(c, x + 196, y + 8, 10, 6, "#f5f3ff");
  clock(c, x + 296, y + 11);
  // mesa de reunião
  shadow(c, x + 246, y + 40, 44, 104);
  for (let i = 0; i < 4; i++) {
    chairBack(c, x + 230, y + 46 + i * 24, "#6d28d9");
    chairBack(c, x + 284, y + 46 + i * 24, "#6d28d9");
  }
  px(c, x + 246, y + 40, 44, 104, "#7c4a24");
  px(c, x + 248, y + 42, 40, 100, "#9a5f30");
  px(c, x + 252, y + 54, 10, 8, "#f8fafc");
  px(c, x + 270, y + 80, 12, 8, "#f8fafc");
  px(c, x + 255, y + 110, 8, 6, "#fde68a");
  px(c, x + 263, y + 92, 6, 6, "#1f2433");
  // quadro de cortiça e poltronas
  rug(c, x + 20, y + 152, 110, 42, "#c4b5fd");
  armchair(c, x + 30, y + 162, "#7c3aed");
  armchair(c, x + 98, y + 162, "#7c3aed");
  px(c, x + 56, y + 166, 30, 14, "#7c4a24");
  px(c, x + 60, y + 168, 10, 6, "#f8fafc");
  bookshelf(c, x + 150, y + 150, 50, 40, 7);
  plant(c, x + 214, y + 180, true);
  plant(c, x + 304, y + 180, true);
}

function decorSocial(c: C, r: RoomRect) {
  const { x, y } = r;
  // grade de posts na parede
  const cols = ["#f472b6", "#fb923c", "#a78bfa", "#38bdf8", "#facc15", "#34d399"];
  for (let i = 0; i < 6; i++) {
    frame(c, x + 20 + i * 18, y + 4, 14, 14, cols[i]);
    px(c, x + 24 + i * 18, y + 8, 6, 6, "#ffffff");
  }
  frame(c, x + 150, y + 3, 34, 16, "#1f2433");
  px(c, x + 154, y + 7, 4, 4, "#f472b6");
  px(c, x + 160, y + 8, 18, 1, "#f8fafc");
  px(c, x + 160, y + 11, 12, 1, "#f8fafc");
  windowPane(c, x + 210, y + 5, 30);
  // estúdio de selfie: ring light + tripé + fundo
  px(c, x + 236, y + 26, 70, 40, "#fce7f3");
  px(c, x + 236, y + 26, 70, 3, "#f9a8d4");
  disc(c, x + 262, y + 100, 9, "#f5f5f4");
  disc(c, x + 262, y + 100, 6, "#fbcfe8");
  disc(c, x + 262, y + 100, 3, "#fef9c3");
  px(c, x + 261, y + 109, 2, 26, "#2b2f3d");
  px(c, x + 254, y + 134, 16, 2, "#2b2f3d");
  px(c, x + 258, y + 96, 8, 10, "#111827");
  armchair(c, x + 280, y + 76, "#db2777");
  // pufes
  disc(c, x + 40, y + 176, 9, "#f472b6");
  disc(c, x + 38, y + 174, 6, "#f9a8d4");
  disc(c, x + 70, y + 178, 9, "#a78bfa");
  disc(c, x + 68, y + 176, 6, "#c4b5fd");
  disc(c, x + 100, y + 176, 9, "#38bdf8");
  disc(c, x + 98, y + 174, 6, "#7dd3fc");
  rug(c, x + 130, y + 160, 70, 34, "#fbcfe8");
  plant(c, x + 214, y + 180, true);
  plant(c, x + 304, y + 182, true);
}

function decorDesign(c: C, r: RoomRect) {
  const { x, y } = r;
  // amostras de cor
  const sw = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#3b82f6", "#a855f7", "#ec4899"];
  sw.forEach((col, i) => px(c, x + 20 + i * 9, y + 6, 7, 11, col));
  frame(c, x + 100, y + 3, 30, 16, "#fff7ed");
  disc(c, x + 110, y + 11, 4, "#f97316");
  px(c, x + 116, y + 8, 10, 8, "#3b82f6");
  windowPane(c, x + 160, y + 5, 30);
  clock(c, x + 296, y + 11);
  // cavalete com tela
  px(c, x + 250, y + 40, 2, 40, "#7c4a24");
  px(c, x + 270, y + 40, 2, 40, "#7c4a24");
  px(c, x + 244, y + 34, 34, 26, "#f8fafc");
  px(c, x + 246, y + 36, 30, 22, "#fde68a");
  disc(c, x + 256, y + 44, 5, "#f97316");
  px(c, x + 262, y + 46, 12, 10, "#38bdf8");
  // mesa de luz / tablet
  shadow(c, x + 236, y + 100, 70, 30);
  px(c, x + 236, y + 100, 70, 30, "#e5e7eb");
  px(c, x + 238, y + 102, 66, 26, "#f8fafc");
  px(c, x + 244, y + 106, 22, 16, "#1f2433");
  px(c, x + 246, y + 108, 18, 12, "#fb923c");
  px(c, x + 272, y + 108, 26, 4, "#fdba74");
  px(c, x + 272, y + 114, 18, 4, "#fed7aa");
  // impressora e plantas
  px(c, x + 30, y + 160, 26, 18, "#d1d5db");
  px(c, x + 33, y + 156, 20, 4, "#f8fafc");
  px(c, x + 34, y + 166, 18, 2, "#4b5563");
  rug(c, x + 80, y + 152, 110, 42, "#fdba74");
  armchair(c, x + 96, y + 162, "#ea580c");
  armchair(c, x + 150, y + 162, "#ea580c");
  plant(c, x + 214, y + 180, true);
  plant(c, x + 304, y + 180, true);
}

function decorVideo(c: C, r: RoomRect) {
  const { x, y } = r;
  // pôsteres de filme
  for (let i = 0; i < 3; i++) {
    frame(c, x + 20 + i * 22, y + 3, 16, 16, ["#ef4444", "#f59e0b", "#6366f1"][i]);
    px(c, x + 24 + i * 22, y + 7, 8, 2, "#f8fafc");
  }
  frame(c, x + 110, y + 3, 30, 16, "#0b1020");
  px(c, x + 114, y + 7, 2, 2, "#ef4444");
  px(c, x + 118, y + 7, 18, 8, "#334155");
  // fundo verde (chroma key)
  px(c, x + 230, y + 4, 82, 70, "#16a34a");
  px(c, x + 230, y + 4, 82, 4, "#15803d");
  px(c, x + 230, y + 74, 82, 30, "#22c55e");
  // câmera no tripé
  px(c, x + 262, y + 126, 2, 18, "#1f2433");
  px(c, x + 256, y + 142, 14, 2, "#1f2433");
  px(c, x + 254, y + 116, 18, 11, "#111827");
  px(c, x + 258, y + 112, 10, 4, "#374151");
  disc(c, x + 263, y + 121, 3, "#6b7280");
  // refletores
  for (const lx of [x + 238, x + 296]) {
    px(c, lx, y + 120, 2, 24, "#1f2433");
    px(c, lx - 5, y + 112, 12, 9, "#f8fafc");
    px(c, lx - 4, y + 113, 10, 7, "#fef9c3");
  }
  // ilha de edição
  rug(c, x + 16, y + 150, 120, 44, "#7f1d1d");
  armchair(c, x + 30, y + 160, "#b91c1c");
  armchair(c, x + 90, y + 160, "#b91c1c");
  px(c, x + 54, y + 166, 26, 12, "#1f2433");
  px(c, x + 58, y + 168, 6, 6, "#ef4444");
  px(c, x + 66, y + 168, 10, 2, "#f8fafc");
  px(c, x + 150, y + 160, 50, 30, "#1f2433");
  px(c, x + 152, y + 162, 46, 4, "#ef4444");
  px(c, x + 152, y + 168, 30, 4, "#3b82f6");
  px(c, x + 152, y + 174, 40, 4, "#22c55e");
  px(c, x + 152, y + 180, 22, 4, "#eab308");
  plant(c, x + 214, y + 182, true);
}

function decorTrafego(c: C, r: RoomRect) {
  const { x, y } = r;
  screenChart(c, x + 20, y + 3, 60, 16, "line", 11);
  screenChart(c, x + 90, y + 3, 40, 16, "bars", 12);
  frame(c, x + 150, y + 3, 26, 16, "#1877f2");
  px(c, x + 158, y + 7, 10, 8, "#f8fafc");
  frame(c, x + 184, y + 3, 26, 16, "#f8fafc");
  disc(c, x + 197, y + 10, 4, "#4285f4");
  px(c, x + 197, y + 9, 4, 2, "#f8fafc");
  windowPane(c, x + 240, y + 5, 30);
  clock(c, x + 296, y + 11);
  // foguete decorativo e mesa alta
  px(c, x + 288, y + 40, 10, 26, "#f1f5f9");
  px(c, x + 290, y + 34, 6, 6, "#ef4444");
  px(c, x + 284, y + 58, 4, 8, "#ef4444");
  px(c, x + 298, y + 58, 4, 8, "#ef4444");
  disc(c, x + 293, y + 48, 2, "#38bdf8");
  px(c, x + 290, y + 66, 6, 4, "#f97316");
  shadow(c, x + 236, y + 90, 60, 22);
  px(c, x + 236, y + 90, 60, 14, "#f8fafc");
  px(c, x + 236, y + 104, 60, 6, "#cbd5e1");
  screenChart(c, x + 242, y + 78, 22, 14, "bars", 13);
  screenChart(c, x + 268, y + 78, 22, 14, "line", 14);
  // sofá e plantas
  rug(c, x + 16, y + 152, 120, 42, "#4ade80");
  armchair(c, x + 30, y + 162, "#15803d");
  armchair(c, x + 50, y + 162, "#15803d");
  armchair(c, x + 70, y + 162, "#15803d");
  bookshelf(c, x + 150, y + 150, 50, 40, 21);
  plant(c, x + 240, y + 150, true);
  plant(c, x + 214, y + 182, true);
  plant(c, x + 304, y + 182, true);
}

function decorCopy(c: C, r: RoomRect) {
  const { x, y } = r;
  bookshelf(c, x + 14, y + 2, 90, 18, 31);
  bookshelf(c, x + 110, y + 2, 90, 18, 32);
  windowPane(c, x + 220, y + 5, 30);
  clock(c, x + 296, y + 11);
  // poltrona de leitura + luminária + máquina de escrever
  rug(c, x + 232, y + 40, 76, 60, "#b45309");
  armchair(c, x + 240, y + 52, "#a16207");
  px(c, x + 290, y + 44, 2, 30, "#2b2f3d");
  px(c, x + 284, y + 38, 14, 7, "#fde68a");
  shadow(c, x + 252, y + 116, 46, 22);
  px(c, x + 252, y + 116, 46, 22, "#7c4a24");
  px(c, x + 262, y + 118, 24, 12, "#1f2937");
  px(c, x + 266, y + 112, 16, 6, "#f8fafc");
  px(c, x + 264, y + 122, 20, 2, "#6b7280");
  // estantes e mesa de leitura
  bookshelf(c, x + 20, y + 150, 60, 44, 33);
  bookshelf(c, x + 86, y + 150, 60, 44, 34);
  px(c, x + 160, y + 168, 40, 18, "#7c4a24");
  px(c, x + 164, y + 170, 14, 10, "#f8fafc");
  px(c, x + 182, y + 172, 12, 8, "#fef3c7");
  plant(c, x + 214, y + 182, true);
  plant(c, x + 304, y + 182, true);
}

function decorAnalytics(c: C, r: RoomRect) {
  const { x, y } = r;
  screenChart(c, x + 16, y + 3, 50, 16, "bars", 41);
  screenChart(c, x + 72, y + 3, 50, 16, "line", 42);
  screenChart(c, x + 128, y + 3, 30, 16, "pie", 43);
  screenChart(c, x + 164, y + 3, 50, 16, "bars", 44);
  clock(c, x + 296, y + 11);
  // racks de servidores
  for (let i = 0; i < 3; i++) {
    const sx = x + 238 + i * 24;
    shadow(c, sx, y + 30, 20, 60);
    px(c, sx, y + 30, 20, 60, "#1f2433");
    for (let j = 0; j < 7; j++) px(c, sx + 2, y + 33 + j * 8, 16, 6, "#2b3249");
  }
  // mesa de análise com telão
  rug(c, x + 236, y + 110, 76, 70, "#0f766e");
  px(c, x + 244, y + 130, 60, 26, "#7c4a24");
  px(c, x + 246, y + 132, 56, 22, "#9a5f30");
  screenChart(c, x + 250, y + 134, 22, 14, "bars", 45);
  screenChart(c, x + 276, y + 134, 22, 14, "line", 46);
  bookshelf(c, x + 20, y + 152, 50, 40, 47);
  armchair(c, x + 90, y + 164, "#0f766e");
  armchair(c, x + 130, y + 164, "#0f766e");
  plant(c, x + 180, y + 180, true);
  plant(c, x + 214, y + 182, true);
}

function decorLounge(c: C, r: RoomRect) {
  const { x, y } = r;
  // TV na parede
  px(c, x + 30, y + 2, 56, 18, "#111827");
  px(c, x + 32, y + 4, 52, 14, "#4338ca");
  px(c, x + 32, y + 4, 52, 5, "#6366f1");
  px(c, x + 40, y + 10, 12, 6, "#f472b6");
  windowPane(c, x + 100, y + 5, 30);
  // balcão de café
  shadow(c, x + 150, y + 24, 60, 22);
  px(c, x + 150, y + 24, 60, 8, "#f8fafc");
  px(c, x + 150, y + 32, 60, 12, "#8b5a2b");
  px(c, x + 156, y + 18, 10, 10, "#1f2433");
  px(c, x + 158, y + 22, 6, 4, "#ef4444");
  px(c, x + 172, y + 22, 5, 5, "#f8fafc");
  px(c, x + 180, y + 22, 5, 5, "#fbbf24");
  px(c, x + 192, y + 20, 12, 8, "#f1f5f9");
  // máquina de vendas e geladeira
  px(c, x + 220, y + 10, 18, 40, "#1d4ed8");
  px(c, x + 222, y + 14, 12, 26, "#bfdbfe");
  for (let i = 0; i < 4; i++) px(c, x + 223, y + 16 + i * 6, 10, 2, ["#ef4444", "#f59e0b", "#22c55e", "#a855f7"][i]);
  px(c, x + 244, y + 10, 18, 40, "#e5e7eb");
  px(c, x + 244, y + 26, 18, 1, "#9ca3af");
  px(c, x + 258, y + 16, 2, 6, "#6b7280");
  // fliperama
  px(c, x + 290, y + 14, 18, 38, "#7c3aed");
  px(c, x + 292, y + 18, 14, 12, "#0b1020");
  px(c, x + 294, y + 20, 4, 4, "#facc15");
  px(c, x + 300, y + 24, 4, 4, "#22d3ee");
  px(c, x + 294, y + 34, 3, 3, "#ef4444");
  px(c, x + 300, y + 34, 3, 3, "#22c55e");
  // tapete verde (como na referência)
  rug(c, x + 14, y + 50, 128, 132, "#4f9d55");
  // sofás (encosto — fica atrás dos personagens)
  px(c, x + 24, y + 76, 66, 12, "#1e40af");
  px(c, x + 26, y + 77, 62, 4, "#3b82f6");
  px(c, x + 24, y + 144, 66, 12, "#1e40af");
  px(c, x + 26, y + 145, 62, 4, "#3b82f6");
  // mesa de centro
  shadow(c, x + 36, y + 104, 48, 16);
  px(c, x + 36, y + 104, 48, 16, "#7c4a24");
  px(c, x + 38, y + 106, 44, 12, "#9a5f30");
  px(c, x + 44, y + 108, 6, 5, "#f8fafc");
  px(c, x + 60, y + 108, 12, 6, "#facc15");
  // pufes (parte de trás)
  disc(c, x + 115, y + 116, 9, "#c026d3");
  disc(c, x + 135, y + 134, 9, "#f59e0b");
  // mesa de pingue-pongue
  shadow(c, x + 238, y + 118, 62, 38);
  px(c, x + 238, y + 118, 62, 38, "#1d4ed8");
  px(c, x + 240, y + 120, 58, 34, "#2563eb");
  px(c, x + 240, y + 136, 58, 2, "#f8fafc");
  px(c, x + 268, y + 120, 2, 34, "#e5e7eb");
  px(c, x + 240, y + 120, 58, 1, "#f8fafc");
  px(c, x + 240, y + 153, 58, 1, "#f8fafc");
  disc(c, x + 252, y + 128, 1, "#fb923c");
  plant(c, x + 150, y + 150, true);
  plant(c, x + 214, y + 182, true);
  plant(c, x + 304, y + 182, true);
  plant(c, x + 10, y + 34);
}

function loungeFront(c: C, r: RoomRect) {
  const { x, y } = r;
  // assento e braços dos sofás (cobrem o corpo de quem está sentado)
  for (const sy of [y + 85, y + 153]) {
    px(c, x + 24, sy, 66, 12, "#2563eb");
    px(c, x + 24, sy, 66, 2, "#60a5fa");
    px(c, x + 24, sy + 10, 66, 2, "#1e3a8a");
    px(c, x + 20, sy - 10, 7, 22, "#1e40af");
    px(c, x + 87, sy - 10, 7, 22, "#1e40af");
    px(c, x + 21, sy - 9, 5, 3, "#3b82f6");
    px(c, x + 88, sy - 9, 5, 3, "#3b82f6");
  }
  // pufes (frente)
  disc(c, x + 115, y + 124, 7, "#d946ef");
  px(c, x + 110, y + 120, 8, 2, "#f0abfc");
  disc(c, x + 135, y + 142, 7, "#fbbf24");
  px(c, x + 130, y + 138, 8, 2, "#fde68a");
}

const DECOR: Record<string, (c: C, r: RoomRect) => void> = {
  recepcao: decorRecepcao,
  estrategia: decorEstrategia,
  social: decorSocial,
  design: decorDesign,
  video: decorVideo,
  trafego: decorTrafego,
  copy: decorCopy,
  analytics: decorAnalytics,
  lounge: decorLounge,
};

export function drawBackground(c: C) {
  c.imageSmoothingEnabled = false;
  drawOutdoors(c);
  drawBuilding(c);
  for (const r of ROOMS) {
    drawRoomShell(c, r);
    DECOR[r.id](c, r);
    if (r.id !== "lounge") for (let d = 0; d < DESKS_PER_ROOM; d++) deskBack(c, r, d);
    drawRoomWalls(c, r);
  }
}

export function drawForeground(c: C) {
  c.imageSmoothingEnabled = false;
  for (const r of ROOMS) {
    if (r.id === "lounge") loungeFront(c, r);
    else for (let d = 0; d < DESKS_PER_ROOM; d++) deskFront(c, r, d);
  }
}

/** Retângulo da tela do monitor (para o brilho quando o agente trabalha) */
export function monitorScreen(r: RoomRect, desk: number) {
  const s = deskSlot(r, desk);
  return { x: s.x + 5, y: s.y + 6, w: 11, h: 8 };
}

/** LEDs piscantes nos servidores do Analytics */
export function serverLeds(): { x: number; y: number }[] {
  const r = ROOMS.find((q) => q.id === "analytics")!;
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 7; j++) out.push({ x: r.x + 240 + i * 24 + 12, y: r.y + 35 + j * 8 });
  return out;
}

export const LAMPS = (() => {
  const out: { x: number; y: number }[] = [];
  for (let x = 40; x < WORLD_W; x += 140) out.push({ x: x + 1, y: 912 - 20 });
  return out;
})();
