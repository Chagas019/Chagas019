// Letras que nascem de uma fenda: a linha de cima sobe, a de baixo desce, uma letra depois da outra.
import { gsap } from 'gsap';
import { REDUZIDO } from './util.js';

const PASSO = 0.026, TEMPO = 0.95, FORA = 112;

/** parte o texto em letras (uma vez) e devolve as letras */
export function parte(el, texto = el.textContent) {
  if (el.dataset.partido === texto) return [...el.querySelectorAll('i')];
  el.textContent = '';
  for (const ch of texto) { const i = document.createElement('i'); i.textContent = ch; el.append(i); }
  el.dataset.partido = texto;
  return [...el.querySelectorAll('i')];
}
const sentido = (el) => (el.closest('.fenda--desce') ? -FORA : FORA);

export function esconde(el) { gsap.set(parte(el), { yPercent: sentido(el) }); }

export function nasce(el, { atraso = 0, passo = PASSO, tempo = TEMPO, ease = 'expo.out' } = {}) {
  const letras = parte(el);
  if (REDUZIDO) return gsap.set(letras, { yPercent: 0 });
  return gsap.fromTo(letras, { yPercent: sentido(el) }, { yPercent: 0, duration: tempo, delay: atraso, stagger: passo, ease, overwrite: true });
}
export function some(el, { atraso = 0, passo = 0.013, tempo = 0.34, ease = 'power2.in' } = {}) {
  const letras = parte(el);
  if (REDUZIDO) return gsap.set(letras, { yPercent: sentido(el) });
  return gsap.to(letras, { yPercent: sentido(el), duration: tempo, delay: atraso, stagger: passo, ease, overwrite: true });
}

/** troca o texto de um <span> dentro de .corte: o velho sai por cima, o novo entra por baixo */
export function trocaTexto(el, novo, { atraso = 0, tempo = 0.42 } = {}) {
  if (el.textContent === novo) return;
  if (REDUZIDO) { el.textContent = novo; return; }
  gsap.killTweensOf(el);
  gsap.timeline({ delay: atraso })
    .to(el, { yPercent: -112, duration: tempo * 0.7, ease: 'power2.in' })
    .add(() => { el.textContent = novo; })
    .fromTo(el, { yPercent: 112 }, { yPercent: 0, duration: tempo * 1.5, ease: 'expo.out' });
}

/** linhas curtas (.corte > span) que sobem juntas */
export function sobem(els, { atraso = 0, passo = 0.06, tempo = 0.9 } = {}) {
  if (REDUZIDO) return gsap.set(els, { yPercent: 0 });
  return gsap.fromTo(els, { yPercent: 112 }, { yPercent: 0, duration: tempo, delay: atraso, stagger: passo, ease: 'expo.out' });
}
