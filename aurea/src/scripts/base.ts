/** Comportamentos comuns: menu, cabeçalho, revelações e paralaxe. */
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

// menu do celular
const menu = document.querySelector<HTMLElement>('[data-menu]')!;
const abre = document.querySelector<HTMLButtonElement>('[data-menu-abre]')!;
const fecha = document.querySelector<HTMLButtonElement>('[data-menu-fecha]')!;
const alternar = (sim: boolean) => {
  menu.classList.toggle('aberto', sim);
  menu.inert = !sim;
  abre.setAttribute('aria-expanded', String(sim));
  document.documentElement.style.overflow = sim ? 'hidden' : '';
  (sim ? fecha : abre).focus({ preventScroll: true });
};
abre.addEventListener('click', () => alternar(true));
fecha.addEventListener('click', () => alternar(false));
addEventListener('keydown', (e) => {
  if (!menu.classList.contains('aberto')) return;
  if (e.key === 'Escape') alternar(false);
  if (e.key === 'Tab') {
    const f = menu.querySelectorAll<HTMLElement>('a, button');
    const [p, u] = [f[0], f[f.length - 1]];
    if (e.shiftKey && document.activeElement === p) { e.preventDefault(); u.focus(); }
    else if (!e.shiftKey && document.activeElement === u) { e.preventDefault(); p.focus(); }
  }
});
menu.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) alternar(false); });
addEventListener('pageshow', (e) => { if (e.persisted && menu.classList.contains('aberto')) alternar(false); });

// cabeçalho: some ao descer, volta ao subir
const topo = document.querySelector<HTMLElement>('[data-topo]')!;
const foto = document.querySelector<HTMLElement>('[data-foto-topo]');
let ultimo = scrollY;
const aoRolar = () => {
  const y = scrollY;
  const fim = foto ? foto.offsetTop + foto.offsetHeight - topo.offsetHeight : 0;
  topo.classList.toggle('solido', y > fim);
  if (Math.abs(y - ultimo) > 6) {
    topo.classList.toggle('some', y > ultimo && y > fim + 60);
    ultimo = y;
  }
};
addEventListener('scroll', aoRolar, { passive: true });
aoRolar();

// revelações
const obs = new IntersectionObserver((es) => {
  for (const e of es) if (e.isIntersecting) { e.target.classList.add('visto'); obs.unobserve(e.target); }
}, { rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('[data-revela], .linhas').forEach((el) => obs.observe(el));

// paralaxe discreto: a foto anda menos que a moldura
const camadas = [...document.querySelectorAll<HTMLElement>('[data-paralaxe]')];
if (camadas.length && !calmo) {
  const visiveis = new Set<HTMLElement>();
  let pedido = 0;
  const mover = () => {
    pedido = 0;
    for (const el of visiveis) {
      const r = el.parentElement!.getBoundingClientRect();
      const p = (r.top + r.height / 2 - innerHeight / 2) / (innerHeight / 2 + r.height / 2);
      el.style.transform = `translate3d(0, ${(p * Number(el.dataset.paralaxe || 6)).toFixed(2)}%, 0) scale(${1 + Number(el.dataset.paralaxe || 6) / 50})`;
    }
  };
  const pedir = () => { if (!pedido) pedido = requestAnimationFrame(mover); };
  const ver = new IntersectionObserver((es) => {
    for (const e of es) {
      const el = e.target.querySelector<HTMLElement>('[data-paralaxe]')!;
      if (e.isIntersecting) visiveis.add(el); else visiveis.delete(el);
    }
    pedir();
  }, { rootMargin: '10%' });
  camadas.forEach((el) => ver.observe(el.parentElement!));
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
}

// formulários de interesse
document.querySelectorAll<HTMLFormElement>('form[data-interesse]').forEach((form) => {
  const aviso = form.querySelector<HTMLElement>('[role=status]')!;
  const botao = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (d.site) return; // campo isca
    const destino = form.dataset.envio;
    if (!destino) {
      const texto = [`Olá, sou ${d.nome}.`, d.imovel ? `Tenho interesse em: ${d.imovel}.` : `Assunto: ${d.assunto}.`, d.mensagem, `Telefone: ${d.telefone}`, d.email && `E-mail: ${d.email}`].filter(Boolean).join('\n');
      open(`https://wa.me/${form.dataset.whatsapp}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
      aviso.textContent = 'Abrimos o WhatsApp com a sua mensagem pronta. Falta só tocar em enviar.';
      return;
    }
    botao.disabled = true;
    try {
      const r = await fetch(destino, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
      if (!r.ok) throw new Error(String(r.status));
      form.reset();
      aviso.textContent = 'Mensagem enviada. Um consultor vai falar com você.';
    } catch {
      aviso.textContent = 'Não foi possível enviar agora. Tente de novo ou fale pelo WhatsApp.';
    } finally { botao.disabled = false; }
  });
});
