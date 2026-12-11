import { DEPARTMENTS, type DepartmentId } from "@/lib/departments";

// Geometria do mundo em pixels "de arte" (1 unidade = 1 pixel da pixel art).
export const WORLD_W = 1120;
export const WORLD_H = 1024;

export const ROOM_W = 320;
export const ROOM_H = 208;
export const FACE_H = 22; // altura da parede frontal (topo da sala)

export const BUILDING = { x: 32, y: 96, w: 1056, h: 784 };

const COLS = [48, 400, 752];
const ROWS = [112, 368, 624];

export interface RoomRect {
  id: DepartmentId;
  x: number;
  y: number;
  w: number;
  h: number;
  door: { x: number; w: number };
}

const ORDER: DepartmentId[] = ["recepcao", "estrategia", "social", "design", "video", "trafego", "copy", "analytics", "lounge"];

export const ROOMS: RoomRect[] = ORDER.map((id, i) => {
  const x = COLS[i % 3];
  const y = ROWS[Math.floor(i / 3)];
  return { id, x, y, w: ROOM_W, h: ROOM_H, door: { x: x + ROOM_W - 64, w: 30 } };
});

export const ROOM_MAP = Object.fromEntries(ROOMS.map((r) => [r.id, r])) as Record<DepartmentId, RoomRect>;

/** Posição da mesa (canto superior esquerdo da "célula") para cada assento 0..5 */
export function deskSlot(room: RoomRect, desk: number) {
  const col = desk % 3;
  const row = Math.floor(desk / 3);
  const x = room.x + 14 + col * 72;
  const y = room.y + FACE_H + 14 + row * 64;
  return { x, y, w: 52 };
}

/** Onde o personagem fica numa mesa: centro horizontal e topo da cabeça */
export function deskCharacterPos(room: RoomRect, desk: number) {
  const s = deskSlot(room, desk);
  return { x: s.x + 19, y: s.y };
}

// Lugares do Lounge para agentes em pausa (personagem: canto superior esquerdo do sprite 12x22)
const L = ROOM_MAP.lounge;
export const LOUNGE_SEATS: { x: number; y: number; pose: "sit" | "stand" }[] = [
  // sofá de cima (atrás da mesa de centro)
  { x: L.x + 30, y: L.y + 70, pose: "sit" },
  { x: L.x + 48, y: L.y + 70, pose: "sit" },
  { x: L.x + 66, y: L.y + 70, pose: "sit" },
  // sofá de baixo
  { x: L.x + 30, y: L.y + 138, pose: "sit" },
  { x: L.x + 48, y: L.y + 138, pose: "sit" },
  { x: L.x + 66, y: L.y + 138, pose: "sit" },
  // pufes
  { x: L.x + 108, y: L.y + 100, pose: "sit" },
  { x: L.x + 128, y: L.y + 118, pose: "sit" },
  // mesa de pingue-pongue
  { x: L.x + 262, y: L.y + 92, pose: "stand" },
  { x: L.x + 262, y: L.y + 158, pose: "stand" },
  // balcão do café
  { x: L.x + 160, y: L.y + 48, pose: "stand" },
  { x: L.x + 182, y: L.y + 50, pose: "stand" },
  { x: L.x + 160, y: L.y + 160, pose: "stand" },
  { x: L.x + 182, y: L.y + 166, pose: "stand" },
];

export function loungeSeat(index: number) {
  if (index < LOUNGE_SEATS.length) return LOUNGE_SEATS[index];
  const k = index - LOUNGE_SEATS.length;
  return { x: L.x + 100 + (k % 6) * 16, y: L.y + 150 + Math.floor(k / 6) * 6, pose: "stand" as const };
}

export function roomAt(x: number, y: number): RoomRect | null {
  return ROOMS.find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) ?? null;
}

export const DEPT_COLORS = Object.fromEntries(DEPARTMENTS.map((d) => [d.id, d.color])) as Record<DepartmentId, string>;
