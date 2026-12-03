// Ajusta cada linha .fit para a largura data-w (como as linhas do cartaz original)
window.ajustar = () => document.querySelectorAll('.fit').forEach(e => {
  const alvo = +e.dataset.w; let t = 400; e.style.fontSize = t + 'px';
  t = t * alvo / e.scrollWidth; e.style.fontSize = t + 'px';
  if (e.dataset.max && t > +e.dataset.max) e.style.fontSize = e.dataset.max + 'px';
});
