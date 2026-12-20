// Navegação: a rolagem é solta (a Lenis suaviza a roda e o trackpad; teclado, toque e barra ficam com o navegador) e
// só os links do topo, do rodapé e da hero levam a página até o começo de uma seção, numa animação de tranco mínimo.
// Onde cada link chega vem do HTML, no atributo data-chegada:
//   (vazio)  o topo da seção, ou do capítulo em volta dela (data-secao diz de quem ele é; ver ligaCapitulos)
//   inicio   o topo do elemento (a cena da hero e o letreiro dos relatos, que ficam presos embaixo da tela seguinte)
//   pausa    o começo do trecho em que a cena dos sabores fica presa (data-secao diz de quem ele é)
// Até 2026-11-26 havia um encaixe por seção; saiu a pedido do Gustavo ("tire a trava do scroll entre as sections").
import { lenis, tela } from './rolagem.js';
import { clamp } from './util.js';

const fim = () => Math.max(0, document.documentElement.scrollHeight - innerHeight);
// quíntica de tranco mínimo: sai e chega parada, sem tranco nas pontas
const curva = (t) => t * t * t * (10 + t * (6 * t - 15));

/** os pontos de chegada na rolagem atual: [{ y, el, id }] em ordem */
export function mede() {
  const y0 = scrollY;
  return [...document.querySelectorAll('[data-chegada]')].map((el) => {
    const topo = el.getBoundingClientRect().top + y0, y = el.dataset.chegada === 'pausa' ? topo - tela.h : topo;
    return { y: clamp(Math.round(y), 0, fim()), el, id: el.dataset.secao || el.id };
  }).sort((a, b) => a.y - b.y);
}

/** leva a página até o começo da seção do elemento */
export function vaiPara(el) {
  const p = mede().find((q) => q.el === el || q.id === el.id);
  const y = p ? p.y : clamp(Math.round(el.getBoundingClientRect().top + scrollY), 0, fim());
  if (!lenis) { scrollTo({ top: y, behavior: document.documentElement.classList.contains('reduzido') ? 'instant' : 'smooth' }); return; }
  const D = Math.abs(y - lenis.animatedScroll);
  lenis.scrollTo(y, { duration: clamp(0.7 + 0.22 * D / tela.h, 0.8, 1.6), easing: curva, force: true });
}

export function ligaNavega() { window.__navega = { mede, vaiPara }; }

/** a altura de cada seção dos capítulos vai para --alto: a mais alta que a tela para com o pé alinhado ao pé dela */
export function ligaCapitulos() {
  const mede1 = (el) => el.style.setProperty('--alto', `${el.offsetHeight}px`);
  const ro = new ResizeObserver((es) => { for (const e of es) mede1(e.target); });
  for (const el of document.querySelectorAll('.capitulo > section')) { mede1(el); ro.observe(el); }
}
