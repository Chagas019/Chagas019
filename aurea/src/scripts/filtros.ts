/** Filtros combináveis da listagem. O estado fica na URL, então dá para compartilhar a busca. */
const form = document.querySelector<HTMLFormElement>('[data-filtros]')!;
const grade = document.querySelector<HTMLElement>('[data-grade]')!;
const itens = [...grade.children] as HTMLElement[];
const conta = document.querySelector<HTMLElement>('[data-conta]')!;
const vazio = document.querySelector<HTMLElement>('[data-vazio]')!;
const limpar = document.querySelectorAll<HTMLButtonElement>('[data-limpar]');
const mais = document.querySelector<HTMLButtonElement>('[data-mais]')!;
const painel = document.getElementById('mais')!;
const NOMES = ['finalidade', 'tipo', 'cidade', 'bairro', 'min', 'max', 'quartos', 'area', 'ordem'] as const;
const sel = (n: string) => form.elements.namedItem(n) as HTMLSelectElement;
const ler = () => Object.fromEntries(NOMES.map((n) => [n, (form.elements.namedItem(n) as RadioNodeList | HTMLSelectElement).value]));

/** Mostra só as opções que combinam com a cidade e a finalidade. */
const restringir = (campo: string, vale: (o: HTMLOptionElement) => boolean) => {
  const s = sel(campo);
  for (const o of s.options) { const ok = !o.value || vale(o); o.hidden = o.disabled = !ok; if (!ok && o.selected) s.value = ''; }
};
const ajustar = () => {
  const f = ler();
  restringir('bairro', (o) => !f.cidade || o.dataset.cidade === f.cidade);
  const v = (o: HTMLOptionElement) => (f.finalidade ? o.dataset.fin === f.finalidade : true);
  restringir('min', (o) => v(o));
  const min = Number(sel('min').value);
  restringir('max', (o) => v(o) && (!min || Number(o.value) > min));
};

function aplicar(animar = true) {
  ajustar();
  const f = ler();
  const passa = itens.filter(({ dataset: d }) =>
    (!f.finalidade || d.finalidade === f.finalidade) && (!f.tipo || d.tipo === f.tipo) &&
    (!f.cidade || d.cidade === f.cidade) && (!f.bairro || d.bairro === f.bairro) &&
    (!f.min || +d.preco! >= +f.min) && (!f.max || +d.preco! <= +f.max) &&
    (!f.quartos || +d.quartos! >= +f.quartos) && (!f.area || +d.area! >= +f.area));
  const ordem: Record<string, (a: HTMLElement, b: HTMLElement) => number> = {
    menor: (a, b) => +a.dataset.preco! - +b.dataset.preco!,
    maior: (a, b) => +b.dataset.preco! - +a.dataset.preco!,
    area: (a, b) => +b.dataset.area! - +a.dataset.area!,
  };
  passa.sort(ordem[f.ordem] ?? ((a, b) => +a.dataset.n! - +b.dataset.n!));

  const trocar = () => {
    itens.forEach((i) => (i.hidden = !passa.includes(i)));
    grade.append(...passa);
    vazio.hidden = passa.length > 0;
    grade.classList.remove('troca');
  };
  if (animar && !matchMedia('(prefers-reduced-motion: reduce)').matches) { grade.classList.add('troca'); clearTimeout(espera); espera = window.setTimeout(trocar, 260); }
  else trocar();

  conta.textContent = passa.length === 1 ? '1 imóvel' : `${passa.length} imóveis`;
  const ativos = NOMES.filter((n) => n !== 'ordem' && f[n]).length;
  limpar.forEach((b) => { if (b.closest('form')) b.hidden = !ativos; });
  const extras = NOMES.filter((n) => n !== 'ordem' && n !== 'finalidade' && f[n]).length;
  mais.querySelector('span')!.textContent = extras ? `Filtros (${extras})` : 'Filtros';

  const q = new URLSearchParams(Object.entries(f).filter(([, v]) => v));
  try { history.replaceState(history.state, '', location.pathname + (q.size ? `?${q}` : '')); } catch { /* página em moldura restrita */ }
}
let espera = 0;

const daUrl = new URLSearchParams(location.search);
for (const n of NOMES) {
  const v = daUrl.get(n);
  if (v) (form.elements.namedItem(n) as HTMLSelectElement).value = v;
}
form.addEventListener('change', () => aplicar());
form.addEventListener('submit', (e) => e.preventDefault());
limpar.forEach((b) => b.addEventListener('click', () => {
  form.reset();
  aplicar();
  form.querySelector<HTMLInputElement>('[name=finalidade]')!.focus({ preventScroll: true });
}));
mais.addEventListener('click', () => mais.setAttribute('aria-expanded', String(painel.classList.toggle('aberto'))));
aplicar(false);
export {};
