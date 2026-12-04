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
  pags.forEach((p, i) => {
    if (!p.classList.contains('miolo') || p.querySelector('.rodape')) return;
    const ft = document.createElement('footer');
    ft.className = 'rodape';
    ft.innerHTML = `<span>MANUAL DO COMUNICADOR · ${p.dataset.titulo || ''}</span><b>${i + 1}</b>`;
    p.appendChild(ft);
  });
  document.querySelectorAll('[data-sum]').forEach((el) => {
    const alvo = document.querySelector(el.dataset.sum);
    if (!alvo) return;
    el.querySelector('b').textContent = pags.indexOf(alvo.closest('.page')) + 1;
    if (el.classList.contains('sum-cap')) el.classList.add('ok');
  });
  return pags.length;
}
