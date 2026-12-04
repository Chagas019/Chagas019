// Distribui o conteúdo de cada <section class="fluxo"> em páginas A4 (.page.miolo),
// numera as páginas, escreve os rodapés e preenche o sumário. Roda no navegador.
function paginar() {
  const TITULOS = 'h2,h3,h4,.rotulo,.titulo-sec,.sub,.lead';
  document.querySelectorAll('section.fluxo').forEach((f) => {
    const blocos = [...f.children];
    let corpo;
    const nova = () => {
      const pag = document.createElement('section');
      pag.className = 'page miolo';
      pag.dataset.titulo = f.dataset.titulo || '';
      corpo = document.createElement('div');
      corpo.className = 'corpo';
      pag.appendChild(corpo);
      f.before(pag);
    };
    nova();
    const cabe = () => corpo.scrollHeight <= corpo.clientHeight + 1;
    for (const b of blocos) {
      corpo.appendChild(b);
      if (cabe()) continue;
      if (corpo.children.length === 1) { console.warn('Bloco maior que a página: ' + b.textContent.trim().slice(0, 70)); continue; }
      corpo.removeChild(b);
      const levar = [];
      while (corpo.children.length > 1 && corpo.lastElementChild.matches(TITULOS)) levar.unshift(corpo.removeChild(corpo.lastElementChild));
      nova();
      levar.forEach((m) => corpo.appendChild(m));
      corpo.appendChild(b);
      if (!cabe()) console.warn('Bloco maior que a página: ' + b.textContent.trim().slice(0, 70));
    }
    f.remove();
  });
  const pags = [...document.querySelectorAll('.page')];
  const total = pags.length;
  const nivel = (t) => { const m = /Cap\. (\d+)/.exec(t || ''); return m ? m[1].padStart(2, '0') : (/Bibliografia/.test(t) ? 'FIM' : '00'); };
  pags.forEach((p, i) => {
    if (!p.classList.contains('miolo') || p.querySelector('.rodape')) return;
    const t = p.dataset.titulo || '';
    const hud = document.createElement('header');
    hud.className = 'hud';
    hud.innerHTML = `<i class="vidas"></i><span>NÍVEL <b>${nivel(t)}</b></span><span class="titulo">${t.replace(/^Cap\. \d+ · /, '')}</span><span>PÁG <b>${String(i + 1).padStart(3, '0')}</b></span>`;
    p.appendChild(hud);
    const ft = document.createElement('footer');
    ft.className = 'rodape';
    ft.innerHTML = `<span>MANUAL DO COMUNICADOR</span><div class="xp"><i style="width:${((i + 1) / total * 100).toFixed(1)}%"></i></div><b>${i + 1}</b>`;
    p.appendChild(ft);
  });
  // Abertura de capítulo: cartão amarelo + barra de progresso dos 17 níveis
  const SPR = ['cruz', 'balao', 'mic', 'coracao', 'camera', 'camera', 'camera', 'camera', 'mic', 'mic', 'camera', 'balao', 'balao', 'balao', 'cruz', 'coracao', 'nave'];
  document.querySelectorAll('.abertura').forEach((ab) => {
    const c = ab.querySelector('.ab-conteudo');
    if (!c || c.querySelector('.ab-cartao')) return;
    const n = parseInt((ab.id || '').replace('cap', ''), 10) || 0;
    const obj = c.querySelector('.ab-objetivos');
    const cart = document.createElement('div');
    cart.className = 'ab-cartao';
    const spr = document.createElement('i');
    spr.className = 'ab-sprite';
    spr.style.backgroundImage = `var(--spr-${SPR[n - 1] || 'nave'})`;
    cart.append(ab.querySelector('.ab-num'), spr, ...[...c.children].filter((x) => x !== obj));
    c.prepend(cart);
    const xp = document.createElement('div');
    xp.className = 'ab-xp';
    xp.innerHTML = `<span>PROGRESSO</span><div class="seg">${Array.from({ length: 17 }, (_, k) => `<i class="${k + 1 < n ? 'ok' : k + 1 === n ? 'atual' : ''}"></i>`).join('')}</div><b>${String(n).padStart(2, '0')}/17</b>`;
    c.append(xp);
  });
  document.querySelectorAll('[data-sum]').forEach((el) => {
    const alvo = document.querySelector(el.dataset.sum);
    if (!alvo) return;
    el.querySelector('b').textContent = pags.indexOf(alvo.closest('.page')) + 1;
    if (el.classList.contains('sum-cap')) el.classList.add('ok');
  });
  return pags.length;
}
