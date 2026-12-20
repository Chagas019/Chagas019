// Relatos: o texto troca palavra por palavra vindo da direita e o fundo se funde; as miniaturas são abas (clique, setas
// do teclado, arrasto do dedo).
import { gsap } from 'gsap';
import { RELATOS } from '../config.js';
import { $, $$, REDUZIDO, estreito } from './util.js';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { abreCartao, escondeCartao, trocaCartao } from './cartao.js';

export function ligaRelatos() {
  const raiz = $('.relatos'), itens = $$('.relato', raiz), fundos = $$('.relatos__fundo', raiz), minis = $$('[data-ir]', raiz), cartao = $('.cartao', raiz);
  const palavras = itens.map((it) => { const t = it.querySelector('.relato__texto'); const ps = t.textContent.split(' '); t.innerHTML = ''; ps.forEach((p, i) => { const w = document.createElement('i'); w.textContent = p; t.append(w, i < ps.length - 1 ? ' ' : ''); }); return [...t.children]; });
  const partes = itens.map((it) => ({ nome: it.querySelector('.relato__nome'), foto: it.querySelector('.relato__retrato'), papel: it.querySelector('.relato__papel'), texto: it.querySelector('.relato__texto') }));
  let atual = 0, linha = null;
  function arruma() {
    itens.forEach((it, i) => { const ativo = i === atual; it.setAttribute('aria-hidden', !ativo); gsap.set(partes[i].nome.firstElementChild, { yPercent: ativo ? 0 : 110 }); });
    minis.forEach((m, i) => { m.setAttribute('aria-selected', i === atual); m.tabIndex = i === atual ? 0 : -1; });
  }
  itens.forEach((_, i) => { if (i) { gsap.set(palavras[i], { opacity: 0 }); gsap.set([partes[i].foto, partes[i].papel], { opacity: 0 }); } });
  arruma();

  function vai(n) {
    if (n === atual) return; linha?.progress(1);
    const sai = atual, dir = ((n - sai + itens.length) % itens.length) === 1 || n > sai ? 1 : -1; atual = n;
    trocaCartao(cartao, RELATOS[n].produto);
    if (REDUZIDO) { arruma(); itens.forEach((_, i) => { gsap.set([...palavras[i], partes[i].foto, partes[i].papel], { opacity: i === n ? 1 : 0 }); gsap.set(fundos[i], { opacity: i === n ? 1 : 0 }); }); return; }
    itens.forEach((it, i) => it.setAttribute('aria-hidden', i !== n)); minis.forEach((m, i) => { m.setAttribute('aria-selected', i === n); m.tabIndex = i === n ? 0 : -1; });
    const L = innerWidth;
    linha = gsap.timeline({ onComplete: () => { linha = null; } });
    linha.to(partes[sai].nome.firstElementChild, { yPercent: -110, duration: 0.45, ease: 'power2.in' }, 0)
      .fromTo(partes[n].nome.firstElementChild, { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'expo.out' }, 0.3)
      .to(palavras[sai], { x: -dir * L * 0.14, opacity: 0, duration: 0.42, stagger: { each: 0.008, from: dir > 0 ? 'start' : 'end' }, ease: 'power2.in' }, 0)
      .to(partes[sai].papel, { x: -dir * L * 0.1, opacity: 0, duration: 0.4, ease: 'power2.in' }, 0.02)
      .to(partes[sai].foto, { opacity: 0, duration: 0.35 }, 0.05)
      .to(partes[n].foto, { opacity: 1, duration: 0.45 }, 0.16)
      .fromTo(palavras[n], { x: (i) => dir * L * (0.1 + (i % 5) * 0.045 + i * 0.008), opacity: 0 }, { x: 0, opacity: 1, duration: 0.95, stagger: 0.018, ease: 'expo.out' }, 0.2)
      .fromTo(partes[n].papel, { x: dir * L * 0.16, opacity: 0 }, { x: 0, opacity: 1, duration: 0.9, ease: 'expo.out' }, 0.26)
      .set(fundos[n], { zIndex: 1 }, 0).set(fundos[sai], { zIndex: 0 }, 0)
      .fromTo(fundos[n], { opacity: 0, scale: 1.045 }, { opacity: 1, scale: 1, duration: 1.05, ease: 'power2.inOut' }, 0.16)
      .set(fundos[sai], { opacity: 0 });
  }
  minis.forEach((m, i) => m.addEventListener('click', () => vai(i)));
  // as setas do teclado andam pelas miniaturas, que são uma parada de Tab só (como os adesivos dos sabores)
  $('[role=tablist]', raiz)?.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = (atual + d + itens.length) % itens.length; vai(n); minis[n].focus(); });
  // passar o dedo troca de relato
  let x0 = null; const fila = $('.relatos__painel', raiz);
  fila.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  fila.addEventListener('touchend', (e) => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 50) vai((atual + (d < 0 ? 1 : -1) + itens.length) % itens.length); }, { passive: true });

  if (!REDUZIDO) { escondeCartao(cartao); ScrollTrigger.create({ trigger: raiz, start: 'top 52%', once: true, onEnter: () => abreCartao(cartao, 0) }); }
}
