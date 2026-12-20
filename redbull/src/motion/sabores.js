// Painel dos sabores: entrada com a rolagem e troca (adesivos sob o título, clique na lata, teclado).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SABORES } from '../config.js';
import { $, $$, REDUZIDO } from './util.js';
import { esconde, nasce, parte, some, sobem, trocaTexto } from './letras.js';

const pinta = (el, s) => { el.style.setProperty('--a', s.fundo[0]); el.style.setProperty('--b', s.fundo[1]); el.style.setProperty('--c', s.fundo[2]); };

export function ligaSabores(palco) {
  const secao = $('.sabores'), est = palco.est;
  const [c1, c2] = $$('.sabores__cor'), l1 = $('[data-letras=l1]', secao), l2 = $('[data-letras=l2]', secao);
  const tipos = $$('.tipo', secao), colas = tipos.map((t) => $('img', t)), campos = Object.fromEntries($$('[data-troca]', secao).map((e) => [e.dataset.troca, e]));
  let frente = c1, fundo = c2, linha = null;
  pinta(c1, SABORES[0]); pinta(c2, SABORES[0]); secao.dataset.sabor = SABORES[0].id;

  // entrada: a seção é presa (sticky), então os gatilhos usam a rolagem da página, não a posição dela
  if (!REDUZIDO) {
    esconde(l1); esconde(l2);
    const ficha = $$('.sabores__ficha .corte > span'); gsap.set(ficha, { yPercent: 112 });
    // os adesivos chegam colando: caem um pouco grandes e tortos e assentam no lugar
    gsap.set(colas, { autoAlpha: 0, scale: 1.45, rotation: 16, y: -14 });
    ScrollTrigger.create({ start: () => innerHeight * 0.62, once: true, onEnter: () => {
      nasce(l1, { passo: 0.03 }); nasce(l2, { atraso: 0.2, passo: 0.03 });
      gsap.to(colas, { autoAlpha: 1, scale: 1, rotation: 0, y: 0, duration: 0.72, delay: 0.4, stagger: 0.11, ease: 'back.out(1.6)' });
      sobem(ficha, { atraso: 0.6, passo: 0.07 });
    } });
  }

  function vai(i, { pelaLata = false } = {}) {
    if (i === est.sabor) return;
    linha?.progress(1);
    const s = SABORES[i], volta = Math.PI * 2;
    tipos.forEach((m, k) => { m.setAttribute('aria-selected', k === i); m.tabIndex = k === i ? 0 : -1; });
    secao.dataset.sabor = s.id;
    if (!REDUZIDO) gsap.fromTo(colas[i], { scale: 1.16, rotation: 7 }, { scale: 1, rotation: 0, duration: 0.6, ease: 'back.out(2.4)', overwrite: 'auto' });
    trocaTexto(campos.nome, s.nome, { atraso: 0.12 }); trocaTexto(campos.base1, s.base[0], { atraso: 0.16 }); trocaTexto(campos.base2, s.base[1], { atraso: 0.2 });
    trocaTexto(campos.c1a, s.coluna1[0], { atraso: 0.2 }); trocaTexto(campos.c1b, s.coluna1[1], { atraso: 0.24 });
    trocaTexto(campos.c2a, s.coluna2[0], { atraso: 0.26 }); trocaTexto(campos.c2b, s.coluna2[1], { atraso: 0.3 });
    $('.sabores__titulo').setAttribute('aria-label', `${s.titulo[0]} ${s.titulo[1]}`);
    est.anterior = est.sabor; est.sabor = i; est.troca = REDUZIDO ? 1 : 0;
    const [T1, T2] = s.titulo;
    if (REDUZIDO) { parte(l1, T1); parte(l2, T2); pinta(c1, s); pinta(c2, s); return; }

    pinta(fundo, s); secao.querySelector('.sabores__fundo').append(fundo);
    const antes = pelaLata ? 0 : 0.2;
    linha = gsap.timeline({ onComplete: () => { [frente, fundo] = [fundo, frente]; gsap.set(frente, { clearProps: 'clipPath' }); linha = null; } });
    linha.add(() => { some(l1); some(l2); }, 0.14)
      .add(() => { parte(l1, T1); parte(l2, T2); esconde(l1); esconde(l2); nasce(l1, { passo: 0.03 }); nasce(l2, { atraso: 0.14, passo: 0.03 }); }, 0.66)
      .fromTo(fundo, { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.02, ease: 'power3.inOut' }, 0.24)
      .to(est, { giroExtra: `+=${volta}`, duration: 1.28, ease: 'power3.inOut' }, antes)
      .to(est, { troca: 1, duration: 1.08, ease: 'power2.inOut' }, 0.42);
  }

  tipos.forEach((m, i) => { m.tabIndex = i ? -1 : 0; m.addEventListener('click', () => vai(i)); });
  $('.sabores__tipos').addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = (est.sabor + d + SABORES.length) % SABORES.length; vai(i); tipos[i].focus(); });
  $('.sabores__lata').addEventListener('click', () => vai((est.sabor + 1) % SABORES.length, { pelaLata: true }));
  return { vai };
}
