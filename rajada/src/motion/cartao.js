// Cartão de compra: abre da esquerda, a foto sobe e as linhas aparecem. Também troca de produto e vai para a sacola.
import { gsap } from 'gsap';
import { PRODUTOS } from '../config.js';
import { $, $$, REDUZIDO } from './util.js';
import { trocaTexto } from './letras.js';

export function escondeCartao(c) {
  if (REDUZIDO) return;
  gsap.set(c, { clipPath: 'inset(0% 100% 0% 0% round 4px)' });
  gsap.set(c.querySelector('.cartao__foto img'), { yPercent: 104 });
  gsap.set(c.querySelectorAll('.corte > span'), { yPercent: 112 });
}
export function abreCartao(c, atraso = 0) {
  if (REDUZIDO) return gsap.timeline();
  return gsap.timeline({ delay: atraso })
    .to(c, { clipPath: 'inset(0% 0% 0% 0% round 4px)', duration: 0.85, ease: 'power3.inOut', clearProps: 'clipPath' }, 0)
    .to([...c.querySelectorAll('.cartao__foto img')].pop(), { yPercent: 0, duration: 0.9, ease: 'expo.out' }, 0.32)
    .to(c.querySelectorAll('.corte > span'), { yPercent: 0, duration: 0.85, stagger: 0.07, ease: 'expo.out' }, 0.62);
}

/** troca o produto do cartão: a foto nova empurra a velha */
export function trocaCartao(c, id) {
  const p = PRODUTOS.find((x) => x.id === id); if (!p || c.dataset.cartao === id) return;
  c.dataset.cartao = id; c.setAttribute('aria-label', `Comprar ${p.nome}, 12 latas, ${p.preco}`);
  const foto = c.querySelector('.cartao__foto'), imgs = [...foto.querySelectorAll('img')];
  gsap.killTweensOf(imgs); c._troca?.kill();
  const velha = imgs.pop(); for (const i of imgs) i.remove();
  gsap.set(velha, { yPercent: 0 });
  const nova = new Image(velha.width, velha.height); nova.alt = ''; nova.decoding = 'async'; nova.src = `./img/mini/${id}.webp`; foto.append(nova);
  if (REDUZIDO) { velha.remove(); return trocaNomes(c, p); }
  c._troca = gsap.timeline({ onComplete: () => velha.remove() })
    .to(velha, { yPercent: -102, duration: 0.62, ease: 'power3.inOut' }, 0)
    .fromTo(nova, { yPercent: 102 }, { yPercent: 0, duration: 0.62, ease: 'power3.inOut', immediateRender: true }, 0);
  trocaNomes(c, p);
}
function trocaNomes(c, p) {
  trocaTexto(c.querySelector('[data-cartao-nome]'), p.nome, { atraso: 0.16 });
  trocaTexto(c.querySelector('[data-cartao-preco]'), p.preco, { atraso: 0.2 });
}

let itens = 0;
/** soma um item na sacola do topo */
export function somaSacola() {
  const conta = $('.topo__conta'); itens++;
  if (REDUZIDO) conta.textContent = itens;
  else gsap.timeline().to(conta, { yPercent: -60, opacity: 0, duration: 0.18, ease: 'power2.in' }).add(() => { conta.textContent = itens; }).fromTo(conta, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.4, ease: 'expo.out' });
}
export function ligaCartoes() {
  for (const c of $$('.cartao')) c.addEventListener('click', () => {
    somaSacola();
    const acao = c.querySelector('[data-cartao-acao]');
    trocaTexto(acao, 'Na sacola'); clearTimeout(c._volta); c._volta = setTimeout(() => trocaTexto(acao, 'Pedir'), 1700);
  });
}
