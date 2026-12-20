// Rolagem suave (Lenis no mouse, nativa no toque) e o relógio único da página.
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { REDUZIDO } from './util.js';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const SUAVIDADE = 0.1;
export const tela = { w: innerWidth, h: innerHeight, y: 0, vel: 0, px: 0.5, py: 0.5, vx: 0, vy: 0, temMouse: false };

// a rolagem é solta: a Lenis só suaviza a roda e o trackpad (sem encaixe entre as seções, navega.js)
export const lenis = REDUZIDO ? null : new Lenis({ lerp: SUAVIDADE, wheelMultiplier: 1, autoRaf: false });
if (lenis) lenis.on('scroll', ScrollTrigger.update);

const palco = () => document.querySelector('.palco');
function mede() { tela.w = innerWidth; const nova = palco()?.offsetHeight || innerHeight; tela.h = nova; }
mede();
let larguraAnterior = innerWidth;
addEventListener('resize', () => { if (matchMedia('(hover: none)').matches && innerWidth === larguraAnterior) return; larguraAnterior = innerWidth; mede(); });

addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return;
  const x = e.clientX / innerWidth, y = e.clientY / innerHeight;
  tela.vx += x - tela.px; tela.vy += y - tela.py; tela.px = x; tela.py = y; tela.temMouse = true;
}, { passive: true });

const ouvintes = new Set();
/** registra uma função chamada a cada quadro: (tempo s, dt s) */
export const aCadaQuadro = (f) => { ouvintes.add(f); return () => ouvintes.delete(f); };
gsap.ticker.lagSmoothing(0);
gsap.ticker.add((tempo, delta) => {
  lenis?.raf(tempo * 1000);
  const y = scrollY; tela.vel = y - tela.y; tela.y = y;
  const dt = Math.min(0.05, delta / 1000);
  for (const f of ouvintes) f(tempo, dt);
  tela.vx *= 0.86; tela.vy *= 0.86;
});

/** liga e desliga um módulo quando o elemento entra e sai da tela */
export function naTela(el, liga, desliga, folga = '12%') {
  new IntersectionObserver((es) => { for (const e of es) (e.isIntersecting ? liga : desliga)(); }, { rootMargin: `${folga} 0px` }).observe(el);
}
