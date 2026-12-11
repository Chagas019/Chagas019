"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from "react";
import type { AgentWithStats } from "@/lib/types";
import { DEPARTMENT_MAP, type DepartmentId } from "@/lib/departments";
import { BUILDING, ROOMS, ROOM_MAP, WORLD_H, WORLD_W, deskCharacterPos, loungeSeat, roomAt, type RoomRect } from "./layout";
import { LAMPS, drawBackground, drawForeground, monitorScreen, serverLeds } from "./scene";
import { SPRITE_H, SPRITE_W, characterSprite, type Frame } from "./sprites";

export interface OfficeHandle {
  zoomIn(): void;
  zoomOut(): void;
  reset(): void;
  focusRoom(id: DepartmentId): void;
  focusAgent(id: string): void;
}

interface Props {
  agents: AgentWithStats[];
  selectedAgentId: string | null;
  selectedRoomId: DepartmentId | null;
  onSelectAgent(id: string): void;
  onSelectRoom(id: DepartmentId): void;
  onBackgroundClick?(): void;
  onReady?(): void;
}

interface Cam {
  x: number;
  y: number;
  z: number;
}

interface Placed {
  agent: AgentWithStats;
  x: number;
  y: number;
  pose: "desk" | "sit" | "stand";
  phase: number;
}

const MAX_Z = 5;

function hashPhase(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return Math.abs(h % 10000);
}

export function placeAgents(agents: AgentWithStats[]): Placed[] {
  const paused = agents.filter((a) => a.status === "paused").sort((a, b) => a.updatedAt.localeCompare(b.updatedAt));
  return agents.map((agent) => {
    const phase = hashPhase(agent.id);
    if (agent.status === "paused") {
      const seat = loungeSeat(paused.indexOf(agent));
      return { agent, x: seat.x, y: seat.y, pose: seat.pose, phase };
    }
    const p = deskCharacterPos(ROOM_MAP[agent.departmentId], agent.desk);
    return { agent, x: p.x, y: p.y, pose: "desk", phase };
  });
}

const OfficeCanvas = forwardRef<OfficeHandle, Props>(function OfficeCanvas(
  { agents, selectedAgentId, selectedRoomId, onSelectAgent, onSelectRoom, onBackgroundClick, onReady },
  ref,
) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const layers = useRef<{ bg: HTMLCanvasElement; fg: HTMLCanvasElement } | null>(null);
  const cam = useRef<Cam>({ x: 0, y: 0, z: 1 });
  const tween = useRef<{ from: Cam; to: Cam; start: number; dur: number } | null>(null);
  const size = useRef({ w: 0, h: 0, dpr: 1 });
  const hover = useRef<{ agentId: string | null; roomId: DepartmentId | null; sx: number; sy: number }>({
    agentId: null,
    roomId: null,
    sx: 0,
    sy: 0,
  });
  const placed = useRef<Placed[]>([]);
  const props = useRef({ selectedAgentId, selectedRoomId });
  const dirty = useRef(true);
  const fontReady = useRef(false);
  const roomOpenAt = useRef<{ id: DepartmentId | null; t: number }>({ id: null, t: 0 });

  props.current = { selectedAgentId, selectedRoomId };
  const onSelectAgentRef = useRef(onSelectAgent);
  const onSelectRoomRef = useRef(onSelectRoom);
  const onBgRef = useRef(onBackgroundClick);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  onSelectAgentRef.current = onSelectAgent;
  onSelectRoomRef.current = onSelectRoom;
  onBgRef.current = onBackgroundClick;

  useEffect(() => {
    placed.current = placeAgents(agents);
    dirty.current = true;
  }, [agents]);
  useEffect(() => {
    if (selectedRoomId !== roomOpenAt.current.id) roomOpenAt.current = { id: selectedRoomId, t: performance.now() };
    dirty.current = true;
  }, [selectedRoomId, selectedAgentId]);

  // ───────── câmera ─────────
  const fitZoom = () => Math.min(size.current.w / WORLD_W, size.current.h / WORLD_H);
  const minZoom = () => fitZoom() * 0.9;

  const clamp = useCallback((c: Cam): Cam => {
    const { w, h } = size.current;
    const z = Math.max(minZoom(), Math.min(MAX_Z, c.z));
    const vw = w / z;
    const vh = h / z;
    const clampAxis = (v: number, view: number, world: number) =>
      view >= world ? (world - view) / 2 : Math.max(-view * 0.15, Math.min(world - view * 0.85, v));
    return { z, x: clampAxis(c.x, vw, WORLD_W), y: clampAxis(c.y, vh, WORLD_H) };
  }, []);

  const animateTo = useCallback(
    (to: Cam, dur = 520) => {
      tween.current = { from: { ...cam.current }, to: clamp(to), start: performance.now(), dur };
      dirty.current = true;
    },
    [clamp],
  );

  // Área útil da tela, descontando barra superior e painéis flutuantes
  const insets = () => {
    const { w } = size.current;
    if (w < 768) return { top: 64, left: 0, right: 0, bottom: 56 };
    return { top: 76, left: w >= 1100 ? 246 : 0, right: 0, bottom: 44 };
  };

  const fitRect = useCallback(
    (x: number, y: number, w: number, h: number, pad = 24, extraRight = 0): Cam => {
      const { w: vw, h: vh } = size.current;
      const ins = insets();
      const aw = Math.max(200, vw - ins.left - ins.right - extraRight);
      const ah = Math.max(200, vh - ins.top - ins.bottom);
      const z = Math.min(MAX_Z, Math.min(aw / (w + pad * 2), ah / (h + pad * 2)));
      return { z, x: x + w / 2 - (ins.left + aw / 2) / z, y: y + h / 2 - (ins.top + ah / 2) / z };
    },
    [],
  );

  const homeCam = useCallback((): Cam => {
    const { w } = size.current;
    if (w < 640) {
      const r = ROOM_MAP.recepcao;
      return fitRect(r.x - 10, r.y - 30, r.w + 40, r.h + 60, 4);
    }
    return fitRect(BUILDING.x, BUILDING.y - 40, BUILDING.w, BUILDING.h + 60, 10);
  }, [fitRect]);

  const zoomAt = useCallback(
    (factor: number, sx?: number, sy?: number) => {
      const c = cam.current;
      const px = sx ?? size.current.w / 2;
      const py = sy ?? size.current.h / 2;
      const wx = c.x + px / c.z;
      const wy = c.y + py / c.z;
      const z = Math.max(minZoom(), Math.min(MAX_Z, c.z * factor));
      cam.current = clamp({ z, x: wx - px / z, y: wy - py / z });
      tween.current = null;
      dirty.current = true;
    },
    [clamp],
  );

  useImperativeHandle(
    ref,
    () => ({
      zoomIn: () => {
        const c = cam.current;
        animateTo({ z: c.z * 1.35, x: c.x + size.current.w / c.z / 2 - size.current.w / (c.z * 1.35) / 2, y: c.y + size.current.h / c.z / 2 - size.current.h / (c.z * 1.35) / 2 }, 260);
      },
      zoomOut: () => {
        const c = cam.current;
        animateTo({ z: c.z / 1.35, x: c.x + size.current.w / c.z / 2 - size.current.w / (c.z / 1.35) / 2, y: c.y + size.current.h / c.z / 2 - size.current.h / (c.z / 1.35) / 2 }, 260);
      },
      reset: () => animateTo(homeCam()),
      focusRoom: (id) => {
        const r = ROOM_MAP[id];
        const mobile = size.current.w < 640;
        // no celular a gaveta ocupa a parte de baixo: enquadra a sala na metade de cima
        if (mobile) {
          const c = fitRect(r.x, r.y, r.w, r.h, 8);
          animateTo({ ...c, y: c.y + (size.current.h * 0.22) / c.z });
        } else animateTo(fitRect(r.x - 10, r.y - 20, r.w + 20, r.h + 30, 20, size.current.w >= 640 ? 440 : 0));
      },
      focusAgent: (id) => {
        const p = placed.current.find((q) => q.agent.id === id) ?? placeAgents(agents).find((q) => q.agent.id === id);
        if (!p) return;
        const mobile = size.current.w < 640;
        const z = Math.max(cam.current.z, mobile ? 3.2 : 3);
        const cy = mobile ? p.y + 10 + (size.current.h * 0.22) / z : p.y + 10;
        // no desktop o painel do agente ocupa ~440px à direita
        const cxScreen = mobile ? size.current.w / 2 : (size.current.w - 440) / 2 + 60;
        animateTo({ z, x: p.x + 7 - cxScreen / z, y: cy - size.current.h / z / 2 });
      },
    }),
    [agents, animateTo, fitRect, homeCam],
  );

  // ───────── desenho ─────────
  const draw = useCallback((t: number) => {
    const canvas = canvasRef.current;
    const L = layers.current;
    if (!canvas || !L) return;
    const ctx = canvas.getContext("2d")!;
    const { w, h, dpr } = size.current;
    const c = cam.current;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#0b1433";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    ctx.setTransform(dpr * c.z, 0, 0, dpr * c.z, -c.x * c.z * dpr, -c.y * c.z * dpr);
    ctx.drawImage(L.bg, 0, 0);

    const { selectedAgentId: selA, selectedRoomId: selR } = props.current;
    const hv = hover.current;

    // destaque da sala (hover / selecionada) com animação de "abertura"
    for (const r of ROOMS) {
      const isSel = r.id === selR;
      const isHover = r.id === hv.roomId && !hv.agentId;
      if (!isSel && !isHover) continue;
      const col = DEPARTMENT_MAP[r.id].color;
      ctx.save();
      if (isSel) {
        const k = Math.min(1, (t - roomOpenAt.current.t) / 600);
        const ease = 1 - Math.pow(1 - k, 3);
        ctx.globalAlpha = 0.18 * (1 - ease) + 0.05;
        ctx.fillStyle = col;
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = col;
        ctx.lineWidth = 2 / Math.max(1, c.z / 2);
        ctx.setLineDash([6, 4]);
        ctx.lineDashOffset = -t / 60;
        const grow = (1 - ease) * 10;
        ctx.strokeRect(r.x - 6 - grow, r.y - 6 - grow, r.w + 12 + grow * 2, r.h + 12 + grow * 2);
      } else {
        ctx.globalAlpha = 0.08;
        ctx.fillStyle = col;
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.globalAlpha = 0.7;
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.5 / Math.max(1, c.z / 2);
        ctx.strokeRect(r.x - 6, r.y - 6, r.w + 12, r.h + 12);
      }
      ctx.restore();
    }

    // personagens
    const list = [...placed.current].sort((a, b) => a.y - b.y);
    for (const p of list) {
      const a = p.agent;
      const ph = (t + p.phase * 7) % 4000;
      let frame: Frame = "idle";
      let bob = 0;
      if (a.status === "working") frame = Math.floor((t + p.phase) / 140) % 2 ? "typeA" : "typeB";
      else if (a.status === "paused") {
        frame = p.pose === "sit" ? (ph < 900 ? "sip" : ph > 3850 ? "blink" : "idle") : ph < 500 ? "wave" : "idle";
        bob = Math.floor((t + p.phase) / 700) % 2;
      } else {
        frame = ph > 3820 ? "blink" : "idle";
        bob = ph > 1800 && ph < 2300 ? 1 : 0;
      }
      const sprite = characterSprite(a.appearance, frame);
      if (p.pose === "stand") {
        ctx.fillStyle = "rgba(10,14,30,0.25)";
        ctx.fillRect(p.x + 2, p.y + SPRITE_H - 3, SPRITE_W - 4, 2);
      }
      ctx.drawImage(sprite, p.x, p.y + bob);
      if (a.id === hv.agentId || a.id === selA) {
        ctx.save();
        ctx.globalAlpha = a.id === selA ? 0.9 : 0.5;
        ctx.strokeStyle = "#facc15";
        ctx.lineWidth = 1;
        ctx.strokeRect(p.x - 1.5, p.y + 0.5, SPRITE_W + 3, 16);
        ctx.restore();
      }
    }

    ctx.drawImage(L.fg, 0, 0);

    // monitores ligados para quem trabalha + LEDs + balões
    for (const p of list) {
      const a = p.agent;
      if (p.pose === "desk") {
        const s = monitorScreen(ROOM_MAP[a.departmentId], a.desk);
        if (a.status === "working") {
          const k = Math.floor((t + p.phase) / 120);
          ctx.fillStyle = "#0b1020";
          ctx.fillRect(s.x, s.y, s.w, s.h);
          for (let i = 0; i < 4; i++) {
            const len = 3 + ((k + i * 3) % 7);
            ctx.fillStyle = ["#4ade80", "#38bdf8", "#facc15", "#f472b6"][i];
            ctx.fillRect(s.x + 1, s.y + 1 + i * 2, Math.min(len, s.w - 2), 1);
          }
          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.globalAlpha = 0.25 + 0.1 * Math.sin(t / 200 + p.phase);
          ctx.fillStyle = "#38bdf8";
          ctx.fillRect(s.x - 2, s.y - 2, s.w + 4, s.h + 4);
          ctx.restore();
        } else if (a.status === "available" && Math.floor((t + p.phase) / 2500) % 3 === 0) {
          ctx.fillStyle = "rgba(147,197,253,0.35)";
          ctx.fillRect(s.x, s.y + 2, s.w, 1);
        }
      }
      // balão
      const bx = p.x + SPRITE_W - 2;
      const by = p.y - 9;
      if (a.status === "working") {
        ctx.fillStyle = "#151827";
        ctx.fillRect(bx - 1, by - 1, 15, 9);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(bx, by, 13, 7);
        ctx.fillRect(bx + 1, by + 7, 2, 2);
        const n = Math.floor(t / 300) % 4;
        ctx.fillStyle = "#f97316";
        for (let i = 0; i < 3; i++) if (i < n) ctx.fillRect(bx + 2 + i * 4, by + 3, 2, 2);
      } else if (a.status === "paused" && p.pose === "sit") {
        const f = Math.floor((t + p.phase) / 600) % 3;
        ctx.fillStyle = "rgba(226,232,240,0.85)";
        ctx.fillRect(bx + f, by + 2 - f, 3, 1);
        ctx.fillRect(bx + 2 + f, by - f, 1, 1);
      }
      // indicador de status
      const dot = a.status === "available" ? "#22c55e" : a.status === "working" ? "#f97316" : "#94a3b8";
      ctx.fillStyle = "#151827";
      ctx.fillRect(p.x - 2, p.y + 2, 4, 4);
      ctx.fillStyle = dot;
      ctx.fillRect(p.x - 1, p.y + 3, 2, 2);
      // seta de seleção
      if (a.id === selA) {
        const ay = p.y - 14 - Math.round(Math.abs(Math.sin(t / 220)) * 3);
        ctx.fillStyle = "#151827";
        ctx.fillRect(p.x + 3, ay - 1, 9, 5);
        ctx.fillRect(p.x + 5, ay + 4, 5, 3);
        ctx.fillStyle = "#facc15";
        ctx.fillRect(p.x + 4, ay, 7, 3);
        ctx.fillRect(p.x + 6, ay + 3, 3, 2);
        ctx.fillRect(p.x + 7, ay + 5, 1, 1);
      }
    }

    const leds = serverLeds();
    leds.forEach((l, i) => {
      const on = (Math.floor(t / 400) + i * 7) % 5 !== 0;
      ctx.fillStyle = on ? (i % 4 === 0 ? "#f97316" : "#22c55e") : "#14532d";
      ctx.fillRect(l.x, l.y, 2, 1);
    });

    // carros na rua
    const carColors = ["#ef4444", "#facc15", "#38bdf8"];
    for (let i = 0; i < 3; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      const speed = 0.03 + i * 0.012;
      const span = WORLD_W + 80;
      let x = ((t * speed + i * 420) % span) - 40;
      if (dir < 0) x = WORLD_W - x;
      const y = dir > 0 ? 960 : 936;
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.fillRect(x + 2, y + 9, 26, 3);
      ctx.fillStyle = carColors[i];
      ctx.fillRect(x, y, 28, 10);
      ctx.fillStyle = "#1f2937";
      ctx.fillRect(x + (dir > 0 ? 16 : 4), y + 2, 8, 6);
      ctx.fillStyle = "#fef9c3";
      ctx.fillRect(dir > 0 ? x + 27 : x, y + 1, 1, 2);
      ctx.fillRect(dir > 0 ? x + 27 : x, y + 7, 1, 2);
    }

    // brilho dos postes
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const l of LAMPS) {
      const g = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, 26);
      g.addColorStop(0, "rgba(253,230,138,0.45)");
      g.addColorStop(1, "rgba(253,230,138,0)");
      ctx.fillStyle = g;
      ctx.fillRect(l.x - 26, l.y - 26, 52, 52);
    }
    ctx.restore();

    // ───── camada de tela: placas das salas e dica de hover ─────
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const fontPx = Math.max(10, Math.min(15, 9 * c.z));
    ctx.font = `600 ${fontPx}px "Pixelify Sans", ui-monospace, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const r of ROOMS) {
      const d = DEPARTMENT_MAP[r.id];
      const sx = (r.x + r.w / 2 - c.x) * c.z;
      const sy = (r.y - 2 - c.y) * c.z;
      if (sx < -100 || sx > w + 100 || sy < -30 || sy > h + 30) continue;
      const label = `${d.number} ${d.name}`;
      const tw = ctx.measureText(label).width + 18;
      const th = fontPx + 9;
      const sel = r.id === selR;
      ctx.fillStyle = sel ? d.color : "rgba(15,23,42,0.92)";
      roundRect(ctx, sx - tw / 2, sy - th / 2, tw, th, 4);
      ctx.fill();
      ctx.strokeStyle = sel ? "#ffffff" : d.color;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = sel ? "#0f172a" : "#f8fafc";
      ctx.fillText(label, sx, sy + 1);
    }

    // nomes quando aproximado
    if (c.z >= 2.4) {
      ctx.font = `600 ${Math.min(13, 4.2 * c.z)}px "Pixelify Sans", ui-monospace, monospace`;
      for (const p of list) {
        const sx = (p.x + SPRITE_W / 2 - c.x) * c.z;
        const sy = (p.y + (p.pose === "desk" ? 34 : SPRITE_H + 4) - c.y) * c.z;
        if (sx < -40 || sx > w + 40 || sy < -20 || sy > h + 20) continue;
        const tw = ctx.measureText(p.agent.name).width + 10;
        ctx.fillStyle = "rgba(15,23,42,0.8)";
        roundRect(ctx, sx - tw / 2, sy - 8, tw, 16, 4);
        ctx.fill();
        ctx.fillStyle = "#f8fafc";
        ctx.fillText(p.agent.name, sx, sy + 1);
      }
    }

    // dica de hover
    if (hv.agentId) {
      const p = list.find((q) => q.agent.id === hv.agentId);
      if (p) {
        const a = p.agent;
        const status = a.status === "working" ? `trabalhando${a.currentTask ? `: ${trim(a.currentTask, 28)}` : ""}` : a.status === "paused" ? "em pausa" : "disponível";
        const l1 = `${a.name} · ${a.role}`;
        ctx.font = `600 13px "Pixelify Sans", ui-monospace, monospace`;
        const w1 = ctx.measureText(l1).width;
        ctx.font = `12px ui-sans-serif, system-ui, sans-serif`;
        const w2 = ctx.measureText(status).width;
        const bw = Math.max(w1, w2) + 20;
        let tx = hv.sx + 14;
        let ty = hv.sy + 14;
        if (tx + bw > w) tx = hv.sx - bw - 10;
        if (ty + 44 > h) ty = hv.sy - 52;
        ctx.fillStyle = "rgba(15,23,42,0.95)";
        roundRect(ctx, tx, ty, bw, 42, 6);
        ctx.fill();
        ctx.strokeStyle = DEPARTMENT_MAP[a.departmentId].color;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.textAlign = "left";
        ctx.fillStyle = "#f8fafc";
        ctx.font = `600 13px "Pixelify Sans", ui-monospace, monospace`;
        ctx.fillText(l1, tx + 10, ty + 14);
        ctx.font = `12px ui-sans-serif, system-ui, sans-serif`;
        ctx.fillStyle = a.status === "working" ? "#fdba74" : a.status === "paused" ? "#cbd5e1" : "#86efac";
        ctx.fillText(status, tx + 10, ty + 30);
        ctx.textAlign = "center";
      }
    }
  }, []);

  // ───────── ciclo de animação ─────────
  useEffect(() => {
    const bg = document.createElement("canvas");
    bg.width = WORLD_W;
    bg.height = WORLD_H;
    drawBackground(bg.getContext("2d")!);
    const fg = document.createElement("canvas");
    fg.width = WORLD_W;
    fg.height = WORLD_H;
    drawForeground(fg.getContext("2d")!);
    layers.current = { bg, fg };
    document.fonts?.ready.then(() => {
      fontReady.current = true;
      dirty.current = true;
    });

    let raf = 0;
    let last = 0;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden) return;
      const tw = tween.current;
      if (tw) {
        const k = Math.min(1, (t - tw.start) / tw.dur);
        const e = 1 - Math.pow(1 - k, 3);
        cam.current = {
          z: tw.from.z + (tw.to.z - tw.from.z) * e,
          x: tw.from.x + (tw.to.x - tw.from.x) * e,
          y: tw.from.y + (tw.to.y - tw.from.y) * e,
        };
        if (k >= 1) tween.current = null;
        dirty.current = true;
      }
      const interval = reduce ? 500 : 66;
      if (dirty.current || t - last > interval) {
        dirty.current = false;
        last = t;
        draw(reduce ? 0 : t);
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [draw]);

  // ───────── tamanho ─────────
  useEffect(() => {
    const el = wrapRef.current!;
    let first = true;
    const ro = new ResizeObserver(() => {
      const rect = el.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      size.current = { w: rect.width, h: rect.height, dpr };
      const cv = canvasRef.current!;
      cv.width = Math.round(rect.width * dpr);
      cv.height = Math.round(rect.height * dpr);
      if (first) {
        cam.current = clamp(homeCam());
        first = false;
        setTimeout(() => onReadyRef.current?.(), 0);
      } else cam.current = clamp(cam.current);
      dirty.current = true;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [clamp, homeCam]);

  // ───────── interação (mouse, toque, pinça) ─────────
  useEffect(() => {
    const cv = canvasRef.current!;
    const pointers = new Map<number, { x: number; y: number }>();
    let drag: { x: number; y: number; cam: Cam; moved: boolean } | null = null;
    let pinch: { dist: number; z: number; wx: number; wy: number } | null = null;

    const local = (e: PointerEvent | WheelEvent) => {
      const r = cv.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const toWorld = (sx: number, sy: number) => ({ x: cam.current.x + sx / cam.current.z, y: cam.current.y + sy / cam.current.z });

    const hitAgent = (wx: number, wy: number) => {
      const list = [...placed.current].sort((a, b) => b.y - a.y);
      const pad = cam.current.z < 1.2 ? 4 : 2;
      return list.find((p) => wx >= p.x - pad && wx <= p.x + SPRITE_W + pad && wy >= p.y - pad && wy <= p.y + (p.pose === "desk" ? 20 : SPRITE_H) + pad) ?? null;
    };
    const hitLabel = (sx: number, sy: number): RoomRect | null => {
      const c = cam.current;
      return (
        ROOMS.find((r) => {
          const lx = (r.x + r.w / 2 - c.x) * c.z;
          const ly = (r.y - 2 - c.y) * c.z;
          return Math.abs(sx - lx) < 70 && Math.abs(sy - ly) < 12;
        }) ?? null
      );
    };

    const onDown = (e: PointerEvent) => {
      cv.setPointerCapture(e.pointerId);
      const p = local(e);
      pointers.set(e.pointerId, p);
      if (pointers.size === 1) {
        drag = { x: p.x, y: p.y, cam: { ...cam.current }, moved: false };
        tween.current = null;
      } else if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const w = toWorld(mid.x, mid.y);
        pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y), z: cam.current.z, wx: w.x, wy: w.y };
        if (drag) drag.moved = true;
      }
    };
    const onMove = (e: PointerEvent) => {
      const p = local(e);
      if (pointers.has(e.pointerId)) pointers.set(e.pointerId, p);
      if (pinch && pointers.size >= 2) {
        const [a, b] = [...pointers.values()];
        const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const z = Math.max(minZoom(), Math.min(MAX_Z, pinch.z * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.dist)));
        cam.current = clamp({ z, x: pinch.wx - mid.x / z, y: pinch.wy - mid.y / z });
        dirty.current = true;
        return;
      }
      if (drag && pointers.size === 1) {
        const dx = p.x - drag.x;
        const dy = p.y - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) > 5) drag.moved = true;
        if (drag.moved) {
          cam.current = clamp({ z: drag.cam.z, x: drag.cam.x - dx / drag.cam.z, y: drag.cam.y - dy / drag.cam.z });
          cv.style.cursor = "grabbing";
          dirty.current = true;
        }
        return;
      }
      if (e.pointerType === "mouse") {
        const w = toWorld(p.x, p.y);
        const ag = hitAgent(w.x, w.y);
        const room = hitLabel(p.x, p.y) ?? roomAt(w.x, w.y);
        const changed = hover.current.agentId !== (ag?.agent.id ?? null) || hover.current.roomId !== (room?.id ?? null);
        hover.current = { agentId: ag?.agent.id ?? null, roomId: room?.id ?? null, sx: p.x, sy: p.y };
        cv.style.cursor = ag || room ? "pointer" : "grab";
        if (changed || ag) dirty.current = true;
      }
    };
    const onUp = (e: PointerEvent) => {
      const p = local(e);
      const wasDrag = drag?.moved;
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = null;
      if (pointers.size === 0) {
        cv.style.cursor = "grab";
        if (!wasDrag) {
          const w = toWorld(p.x, p.y);
          const ag = hitAgent(w.x, w.y);
          if (ag) onSelectAgentRef.current(ag.agent.id);
          else {
            const room = hitLabel(p.x, p.y) ?? roomAt(w.x, w.y);
            if (room) onSelectRoomRef.current(room.id);
            else onBgRef.current?.();
          }
        }
        drag = null;
      } else if (pointers.size === 1) {
        const [rest] = [...pointers.values()];
        drag = { x: rest.x, y: rest.y, cam: { ...cam.current }, moved: true };
      }
    };
    const onLeave = () => {
      hover.current = { agentId: null, roomId: null, sx: 0, sy: 0 };
      dirty.current = true;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const p = local(e);
      const factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018));
      zoomAt(factor, p.x, p.y);
    };
    cv.addEventListener("pointerdown", onDown);
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerup", onUp);
    cv.addEventListener("pointercancel", onUp);
    cv.addEventListener("pointerleave", onLeave);
    cv.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      cv.removeEventListener("pointerdown", onDown);
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerup", onUp);
      cv.removeEventListener("pointercancel", onUp);
      cv.removeEventListener("pointerleave", onLeave);
      cv.removeEventListener("wheel", onWheel);
    };
  }, [clamp, zoomAt]);


  return (
    <div ref={wrapRef} className="absolute inset-0 overflow-hidden">
      <canvas
        ref={canvasRef}
        className="block h-full w-full cursor-grab touch-none select-none"
        role="img"
        aria-label="Mapa interativo do escritório. Clique em uma sala ou em um agente."
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
});

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function trim(s: string, n: number) {
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
}

export default OfficeCanvas;
