// Topo: clareia sobre as cenas escuras; âncoras levam ao começo da seção (navega.js).
import { $, $$ } from './util.js';
import { aCadaQuadro, tela } from './rolagem.js';
import { vaiPara } from './navega.js';

export function ligaTopo() {
  const topo = $('[data-topo]'), temas = $$('[data-tema]'); let antes = -1, escuro = null;
  aCadaQuadro(() => {
    const d = tela.y - antes; if (Math.abs(d) < 0.5) return;
    // no celular o topo sai quando a página desce e volta, com fundo, quando sobe
    if (tela.w < 768 && antes >= 0) { const solto = tela.y > tela.h * 2; topo.classList.toggle('solto', solto && d < 0); if (Math.abs(d) > 3) topo.classList.toggle('some', solto && d > 0); if (!solto) topo.classList.remove('some', 'solto'); }
    antes = tela.y;
    let t = 'claro';
    for (const el of temas) { const r = el.getBoundingClientRect(); if (r.top <= 27 && r.bottom > 27) t = el.dataset.tema; }
    if ((t === 'escuro') !== escuro) { escuro = t === 'escuro'; topo.classList.toggle('no-escuro', escuro); }
  });
  for (const a of $$('a[href^="#"]')) a.addEventListener('click', (e) => {
    const alvo = document.getElementById(a.getAttribute('href').slice(1)); if (!alvo) return; e.preventDefault();
    vaiPara(alvo);
  });
}
