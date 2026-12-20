// Carrossel: arrasto com inércia no mouse, rolagem nativa no toque, botões e barras. No computador (tela deitada) as
// quatro latas cabem inteiras na faixa e ele fica parado, sem guia (produtos.css).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, REDUZIDO, TOQUE, clamp, estreito } from './util.js';
import { aCadaQuadro, naTela } from './rolagem.js';

export function ligaProdutos() {
  const trilho = $('[data-trilho]'), lista = $('.produtos__lista'), cards = $$('.produto', lista), barras = $('.produtos__barras');
  const [ant, prox] = $$('.produtos__guia button'); const nativo = () => TOQUE || estreito();
  barras.innerHTML = '<i></i>'.repeat(3); const bs = [...barras.children];
  let x = 0, alvo = 0, limite = 0, passo = 0, ativo = false;
  const mede = () => { const pad = parseFloat(getComputedStyle(trilho).paddingLeft) * 2; limite = Math.max(0, lista.scrollWidth + pad - trilho.clientWidth); passo = cards[1].offsetLeft - cards[0].offsetLeft; if (nativo()) { gsap.set(lista, { x: 0 }); x = alvo = 0; } else alvo = clamp(alvo, 0, limite); };
  mede(); addEventListener('resize', mede);
  const guia = () => {
    const pos = nativo() ? trilho.scrollLeft : alvo, t = limite ? pos / limite : 0, k = Math.round(t * 2);
    bs.forEach((b, i) => b.classList.toggle('viva', i === k)); ant.disabled = pos < 4; prox.disabled = pos > limite - 4;
  };
  guia(); trilho.addEventListener('scroll', guia, { passive: true });
  for (const b of [ant, prox]) b.addEventListener('click', () => { const d = +b.dataset.passo; if (nativo()) trilho.scrollBy({ left: d * passo, behavior: 'smooth' }); else { alvo = clamp(Math.round((alvo + d * passo) / passo) * passo, 0, limite); guia(); } });

  // arrasto (só quando sobra cartão fora da faixa: no computador as quatro cabem e nada se arrasta)
  let pega = null;
  trilho.addEventListener('pointerdown', (e) => { if (nativo() || e.button || limite < 1) return; pega = { x: e.clientX, a: alvo, v: 0, t: performance.now(), ux: e.clientX, mexeu: false }; });
  addEventListener('pointermove', (e) => {
    if (!pega) return; const d = e.clientX - pega.x; if (Math.abs(d) > 5 && !pega.mexeu) { pega.mexeu = true; trilho.classList.add('arrastando'); }
    const agora = performance.now(); pega.v = 0.7 * pega.v + 0.3 * ((e.clientX - pega.ux) / Math.max(1, agora - pega.t)); pega.ux = e.clientX; pega.t = agora;
    if (pega.mexeu) { alvo = pega.a - d; if (alvo < 0) alvo *= 0.35; if (alvo > limite) alvo = limite + (alvo - limite) * 0.35; guia(); }
  });
  const solta = () => { if (!pega) return; if (pega.mexeu) { alvo = clamp(alvo - pega.v * 260, 0, limite); guia(); setTimeout(() => trilho.classList.remove('arrastando'), 30); } pega = null; };
  addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
  trilho.addEventListener('click', (e) => { if (trilho.classList.contains('arrastando')) { e.preventDefault(); e.stopPropagation(); } }, true);
  trilho.addEventListener('wheel', (e) => { if (nativo() || limite < 1 || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); alvo = clamp(alvo + e.deltaX, 0, limite); guia(); }, { passive: false });
  for (const a of $$('.produto__elo')) a.addEventListener('click', (e) => e.preventDefault());

  naTela(trilho, () => { ativo = true; }, () => { ativo = false; });
  aCadaQuadro((_, dt) => { if (!ativo || nativo()) return; const n = x + (alvo - x) * (1 - Math.exp(-9 * dt)); if (Math.abs(n - x) > 0.02) { x = n; lista.style.transform = `translate3d(${-x}px,0,0)`; } });

  if (!REDUZIDO) {
    gsap.set(cards, { y: 60, opacity: 0 });   // opacity, não autoAlpha: escondidos, sairiam do Tab
    ScrollTrigger.create({ trigger: trilho, start: 'top 96%', once: true, onEnter: () => gsap.to(cards, { y: 0, opacity: 1, duration: 1.1, stagger: 0.09, ease: 'expo.out', clearProps: 'transform,opacity' }) });
  }
}
