export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const faixa = (v, a, b) => clamp((v - a) / (b - a));
export const suave = (t) => t * t * (3 - 2 * t);
export const saiExpo = (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));
/** aproximação que não depende da taxa de quadros */
export const amortece = (a, b, taxa, dt) => lerp(a, b, 1 - Math.exp(-taxa * dt));
export const acaso = (semente) => { let s = semente >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const REDUZIDO = document.documentElement.classList.contains('reduzido');
export const TOQUE = matchMedia('(hover: none)').matches;
export const estreito = () => innerWidth < 768;
export const dpr = (teto) => Math.min(devicePixelRatio || 1, teto);
