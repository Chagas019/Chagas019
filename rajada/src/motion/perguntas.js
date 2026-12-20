// Perguntas: abre uma por vez; os adesivos do tamanduá chegam colando quando a lista entra na tela (perguntas.css).
import { $, $$, REDUZIDO } from './util.js';

export function ligaPerguntas() {
  const itens = $$('.pergunta');
  const marca = (it, sim) => { it.classList.toggle('aberta', sim); it.querySelector('.pergunta__botao').setAttribute('aria-expanded', sim); it.querySelector('.pergunta__resposta').setAttribute('aria-hidden', !sim); for (const a of $$('a', it)) a.tabIndex = sim ? 0 : -1; };
  itens.forEach((it) => { marca(it, false); it.querySelector('.pergunta__botao').addEventListener('click', () => { const abre = !it.classList.contains('aberta'); itens.forEach((o) => marca(o, o === it && abre)); }); });

  const lista = $('.perguntas__lista'); if (!lista) return;
  if (REDUZIDO) { lista.classList.add('colou'); return; }
  const o = new IntersectionObserver((es) => { if (es[0].isIntersecting) { lista.classList.add('colou'); o.disconnect(); } }, { threshold: 0.2 });
  o.observe(lista);
}
