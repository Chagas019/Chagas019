// Hero: o "Sumiço" sobe da fenda, os adesivos chegam colando um por um (caem grandes e tortos e assentam), os rótulos
// miúdos sobem e a lata vem do pé da tela. O pedido da caixa sortida vai para a sacola; os sabores levam aos sabores, já
// trocados.
import { gsap } from 'gsap';
import { $, $$, REDUZIDO } from './util.js';
import { sobem, trocaTexto } from './letras.js';
import { somaSacola } from './cartao.js';

export function preparaHero() {
  if (REDUZIDO) return;
  gsap.set('.hero__letreiro img', { yPercent: 104 });
  gsap.set('.hero__adesivo', { autoAlpha: 0, scale: 1.55, rotation: 16, y: -10 });
  gsap.set('.hero .corte > span', { yPercent: 112 });
  gsap.set('.topo', { autoAlpha: 0, y: -14 });
}

export function entraHero(palco) {
  if (REDUZIDO) { palco.est.entra = 1; return; }
  gsap.to('.hero__letreiro img', { yPercent: 0, duration: 1.4, delay: 0.08, ease: 'expo.out' });
  gsap.to('.hero__adesivo', { autoAlpha: 1, scale: 1, rotation: 0, y: 0, duration: 0.62, delay: 0.85, stagger: 0.085, ease: 'back.out(1.8)', clearProps: 'transform' });
  sobem($$('.hero .corte > span'), { atraso: 0.5, passo: 0.045 });
  gsap.to(palco.est, { entra: 1, duration: 1.75, delay: 0.28, ease: 'power3.out' });
  gsap.to('.topo', { autoAlpha: 1, y: 0, duration: 0.9, delay: 0.5, ease: 'expo.out', clearProps: 'all' });
}

/** o pedido soma na sacola; os sabores trocam o sabor da seção seguinte (o topo.js leva até ela) */
export function ligaHero(sabores) {
  const pedido = $('[data-pedido]');
  pedido?.addEventListener('click', () => {
    somaSacola();
    const acao = $('[data-pedido-acao]', pedido);
    trocaTexto(acao, 'Na sacola'); clearTimeout(pedido._volta); pedido._volta = setTimeout(() => trocaTexto(acao, 'Pedir'), 1700);
  });
  for (const a of $$('[data-sabor-hero]')) a.addEventListener('click', () => sabores?.vai(+a.dataset.saborHero));
}
