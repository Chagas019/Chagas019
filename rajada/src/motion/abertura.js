// Abertura: "SUMINDO 44%", o rodapé da tela desliza com o progresso e o painel sobe revelando o hero.
import { gsap } from 'gsap';
import { $, REDUZIDO, lerp, clamp } from './util.js';
import { esconde, nasce, parte } from './letras.js';

const MINIMO = 1.9; // segundos até poder chegar em 100%

export function criaAbertura() {
  const raiz = document.documentElement, el = $('.abertura');
  if (REDUZIDO || !raiz.classList.contains('abrindo')) return { progresso() {}, sai: () => Promise.resolve() };
  const titulo = $('.abertura__titulo [data-letras]'), conta = $('.abertura__conta'), selo = $('.abertura__selo'), nome = $('.abertura__nome svg');
  const a = $('.abertura__a'), b = $('.abertura__b');
  const miudos = [...el.querySelectorAll('.abertura__pe [data-letras]')];
  esconde(titulo); gsap.set(conta, { yPercent: -112 }); miudos.forEach((m) => esconde(m));
  gsap.set(selo, { clipPath: 'inset(100% 0% 0% 0%)' }); gsap.set(nome, { yPercent: 110 }); gsap.set($('.abertura__nome'), { overflow: 'hidden' });
  el.classList.add('viva');
  nasce(titulo, { atraso: 0.15, tempo: 1.0, passo: 0.035 });
  gsap.to(conta, { yPercent: 0, duration: 1, delay: 0.3, ease: 'expo.out' });
  miudos.forEach((m, i) => nasce(m, { atraso: 0.45 + i * 0.1, tempo: 0.8, passo: 0.012 }));
  gsap.to(nome, { yPercent: 0, duration: 0.9, delay: 0.6, ease: 'expo.out' });

  let real = 0, visto = 0, fim; const inicio = performance.now();
  const chegou = new Promise((r) => { fim = r; });
  const passo = () => {
    const t = (performance.now() - inicio) / 1000, teto = clamp(t / MINIMO);
    const alvo = Math.min(real, teto);
    visto = Math.max(visto, lerp(visto, alvo, 0.11)); if (alvo - visto < 0.004) visto = alvo;
    conta.textContent = `${Math.round(visto * 100)}%`;
    selo.style.clipPath = `inset(${(1 - visto) * 100}% 0% 0% 0%)`;
    const f = 1 - visto; a.style.transform = `translateX(${f * 14}vw)`; b.style.transform = `translateX(${f * 9}vw)`;
    if (visto >= 1) { gsap.ticker.remove(passo); fim(); }
  };
  gsap.ticker.add(passo);
  return {
    progresso(v) { real = Math.max(real, v); },
    async sai(aoAbrir) {
      real = 1; await chegou;
      await new Promise((r) => setTimeout(r, 130));
      return new Promise((r) => {
        gsap.timeline({ onComplete: () => { el.remove(); raiz.classList.remove('abrindo'); r(); } })
          .add(aoAbrir, 0.24)
          .fromTo(el, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.0, ease: 'power3.inOut' }, 0);
      });
    },
  };
}
