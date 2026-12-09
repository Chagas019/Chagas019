import { CONFIG } from './config.js';
import { store, onChange } from './store.js';
import { DEVICES as BASE_DEVICES, MANUFACTURERS, SOURCES, brandById, searchText, osFamily, cameraHighlight } from './data/devices.js';
import { MODULES, findLesson, lessonCount, allLessons, PASS_RATIO } from './data/school.js';
import { diagram } from './diagrams.js';
import { TUTORIALS, TUTORIAL_PLATFORMS, CHALLENGES, ACHIEVEMENTS, GLOSSARY } from './data/content.js';
import { TOOLS, mountTool, LAB_PHOTO } from './lab.js';
import { LESSON_IMAGES } from './data/lesson-images.js';
import { PRACTICE } from './data/practice.js';
import { mountPractice, setFlyer } from './treino.js';
import { galleryShell, mountGallery, zestNav } from './galeria3d.js';
import { IPHONES, IOS_FEATURES, ANDROID, ANDROID_FEATURES, STATUS, compatById } from './data/compat.js';
import { LAB_CHALLENGES, LAB_LEVELS } from './data/laboratorio.js';

// Progresso: aulas favoritas e histórico de aulas usam o mesmo armazenamento dos aparelhos, com o prefixo "aula:".
const AULA = 'aula:';
const lessonRefs = (arr) => arr.filter((x) => typeof x === 'string' && x.startsWith(AULA)).map((x) => x.slice(AULA.length)).filter((k) => findLesson(...k.split('/')));
const deviceRefs = (arr) => arr.filter((x) => !(typeof x === 'string' && x.startsWith(AULA)));
// Nível do aluno pela parte da escola concluída.
const STUDENT_LEVELS = [['Iniciante', 0], ['Intermediário', 0.15], ['Avançado', 0.45], ['Profissional', 0.75]];
function studentLevel(st) {
  const total = lessonCount(); const done = st.lessons.filter((k) => findLesson(...k.split('/'))).length; const r = done / total;
  let i = 0; STUDENT_LEVELS.forEach(([, min], j) => { if (r >= min) i = j; });
  const next = STUDENT_LEVELS[i + 1];
  return { name: STUDENT_LEVELS[i][0], done, total, next: next ? { name: next[0], need: Math.max(0, Math.ceil(next[1] * total) - done) } : null };
}
const levelCard = (st) => { const lv = studentLevel(st); return `<div class="card pad lvl"><small class="eyebrow">Seu nível</small><h3>${lv.name}</h3><div class="lvl-steps">${STUDENT_LEVELS.map(([n]) => `<span class="${n === lv.name ? 'on' : ''}">${n}</span>`).join('')}</div><div class="bar"><i style="width:${(lv.done / lv.total) * 100}%"></i></div><small>${lv.done}/${lv.total} aulas concluídas${lv.next ? ` · faltam ${lv.next.need} para ${lv.next.name}` : ' · nível máximo'}</small></div>`; };
const progressStats = (st) => ({ lessons: st.lessons.filter((k) => findLesson(...k.split('/'))).length, challenges: st.challenges.filter((x) => CHALLENGES.some((c) => c.id === x)).length, favorites: deviceRefs(st.favorites).length, lab: LAB_CHALLENGES.filter((c) => st.challenges.includes(`lab:${c.id}`)).length, modulesDone: MODULES.filter((m) => m.lessons.every((l) => st.lessons.includes(`${m.id}/${l.id}`))).map((m) => m.id) });

// Miniaturas padrão do Wikimedia (500/960/1280 px) para carregar o tamanho certo em cada tela.
const wmSize = (src, w) => src.replace(/\/\d+px-/, `/${w}px-`);
function photo(img, { eager = false } = {}) {
  const licence = img.licenseUrl ? `<a href="${esc(img.licenseUrl)}" target="_blank" rel="noopener">${esc(img.license)}</a>` : esc(img.license);
  return `<figure class="photo"><a href="${esc(img.page)}" target="_blank" rel="noopener" aria-label="Ver a foto original no Wikimedia Commons"><img src="${esc(wmSize(img.src, 960))}" srcset="${esc(wmSize(img.src, 500))} 500w, ${esc(wmSize(img.src, 960))} 960w, ${esc(img.src)} 1280w" sizes="(max-width: 760px) 100vw, 720px" width="${img.w}" height="${img.h}" alt="${esc(img.alt)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" referrerpolicy="no-referrer"></a>
    <figcaption><span>${esc(img.caption)}</span><small>Foto: ${esc(img.author)} · ${licence} · <a href="${esc(img.page)}" target="_blank" rel="noopener">Wikimedia Commons</a></small></figcaption></figure>`;
}
// Melhor nota e última tentativa de quiz de uma aula.
const quizStats = (st, key) => {
  const tries = (st.quiz || []).filter((t) => t.ref === key);
  const best = tries.reduce((m, t) => Math.max(m, t.score / t.total), 0);
  return { tries, best, passed: tries.some((t) => t.score / t.total >= PASS_RATIO), last: tries[tries.length - 1] };
};
const pct = (x) => `${Math.round(x * 100)}%`;

// ------------------------------------------------------------ utilidades
const $ = (s, r = document) => r.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = (c) => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const NC = '<span class="nc">Não confirmado</span>';
const app = () => $('#app');
const icon = (n) => ({
  search: '<path d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm10 2-4.3-4.3"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z"/><circle cx="12" cy="13" r="3"/>',
  heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15Z"/>',
  flask: '<path d="M9 3h6M10 3v6L4 20h16L14 9V3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
}[n] || '');
const ico = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${icon(n)}</svg>`;

let CONTENT = []; // itens criados pelo painel administrativo
let DEVICES = BASE_DEVICES;
const deviceById = (id) => DEVICES.find((d) => d.id === id) || null;
const user = () => store.user();
const isPremium = () => user()?.plan === 'premium';

function toast(msg, kind = '') {
  const t = document.createElement('div'); t.className = `toast ${kind}`; t.role = 'status'; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 3600);
}
async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast('Copiado!', 'ok'); }
  catch { const i = document.createElement('textarea'); i.value = text; document.body.appendChild(i); i.select(); document.execCommand('copy'); i.remove(); toast('Copiado!', 'ok'); }
}
function setMeta(title, desc) {
  document.title = title ? `${title} · Camera Academy` : 'Camera Academy — Seu celular. Seu olhar. Sua evolução.';
  if (desc) $('meta[name="description"]').setAttribute('content', desc);
}

// --------------------------------------------------------- dados mesclados
function applyContent() {
  const extra = CONTENT.filter((c) => c.type === 'device').map((c) => normalizeAdminDevice(c.data, c.slug)).filter(Boolean);
  DEVICES = [...BASE_DEVICES.filter((d) => !extra.some((e) => e.id === d.id)), ...extra];
}
function normalizeAdminDevice(x, slug) {
  if (!x?.name || !x?.brand) return null;
  const num = (v) => (v === '' || v == null ? null : Number(v));
  const c = (mp, ap) => (mp ? { mp: num(mp), aperture: ap || null } : null);
  return {
    id: slug, brand: x.brand, line: x.line || '', name: x.name, variant: x.variant || null, year: num(x.year), os: x.os || 'Não confirmado',
    category: x.category || 'Não classificado', display: x.display || null, chip: x.chip || null,
    cameras: { main: c(x.mainMp, x.mainAperture) || { mp: null, aperture: null }, ultrawide: c(x.uwMp, x.uwAperture), tele: x.teleMp ? [{ mp: num(x.teleMp), aperture: x.teleAperture || null, zoom: x.teleZoom || null }] : [], front: c(x.frontMp, x.frontAperture) },
    video: (x.video || '').split(';').map((s) => s.trim()).filter(Boolean), photo: (x.photo || '').split(';').map((s) => s.trim()).filter(Boolean),
    software: (x.software || '').split(';').map((s) => s.trim()).filter(Boolean), formats: [], strengths: [], limits: [],
    sourceCustom: x.sourceUrl ? { label: x.sourceLabel || x.sourceUrl, url: x.sourceUrl } : null, adminAdded: true,
  };
}
const imagesFor = (id) => CONTENT.filter((c) => c.type === 'image' && c.data?.deviceId === id).map((c) => c.data);

// -------------------------------------------------------------- componentes
function imageSlot(device, kind, label) {
  const img = imagesFor(device.id).find((i) => i.kind === kind);
  if (img && /^https:\/\//.test(img.url)) {
    return `<figure class="shot"><img src="${esc(img.url)}" alt="${esc(img.alt || `${device.name} — ${label}`)}" loading="lazy" decoding="async">
      <figcaption>${esc(label)} · Fonte: ${esc(img.source)} · Licença: ${esc(img.license)}${img.verifiedAt ? ` · Verificada em ${esc(img.verifiedAt)}` : ''}</figcaption></figure>`;
  }
  return `<figure class="shot none" role="img" aria-label="${esc(label)}: imagem indisponível">${ico('camera')}<b>Imagem indisponível</b><span>${esc(label)} — aguardando imagem oficial ou licenciada deste modelo.</span></figure>`;
}
function deviceCard(d) {
  const b = brandById(d.brand);
  const img = imagesFor(d.id).find((i) => i.kind === 'traseira' || i.kind === 'frontal');
  return `<a class="card dcard" href="#/celular/${d.id}">
    <div class="thumb">${img ? `<img src="${esc(img.url)}" alt="${esc(img.alt || d.name)}" loading="lazy">` : `${ico('phone')}<small>Imagem indisponível</small>`}</div>
    <div class="body"><small class="eyebrow">${esc(b?.name)} · ${d.year ?? 's/ ano'}</small><h3>${esc(d.name)}</h3>
    <p class="muted">${esc(d.category)} · ${esc(osFamily(d))}</p><p class="hl">${esc(cameraHighlight(d))}</p></div></a>`;
}
function lockedBox(what) {
  return `<div class="locked">${ico('lock')}<div><b>${esc(what)} faz parte do Premium.</b><p class="muted">O plano Free continua com a biblioteca completa, ficha básica dos aparelhos, tutoriais introdutórios e ferramentas essenciais.</p><a class="btn" href="#/planos">Ver planos</a></div></div>`;
}
const section = (id, eyebrow, title, inner, extra = '') => `<section class="sec ${extra}" id="${id}"><div class="wrap"><p class="eyebrow">${eyebrow}</p><h2>${title}</h2>${inner}</div></section>`;

// ---------------------------------------------------------------- busca
function searchBox(id, placeholder = 'Ex.: iPhone 11, Galaxy S10, Pixel…') {
  return `<form class="search" data-search="${id}" role="search" autocomplete="off">
    ${ico('search')}<input id="${id}" type="search" placeholder="${placeholder}" aria-label="Pesquisar celular" aria-autocomplete="list" aria-controls="${id}-list">
    <button class="btn">Buscar</button><ul class="suggest" id="${id}-list" role="listbox" hidden></ul></form>`;
}
function wireSearch(root = document) {
  root.querySelectorAll('[data-search]').forEach((form) => {
    const input = form.querySelector('input'); const list = form.querySelector('.suggest'); let idx = -1; let items = [];
    const render = () => {
      const q = input.value.trim().toLowerCase();
      items = q ? DEVICES.filter((d) => searchText(d).includes(q)).slice(0, 6) : [];
      idx = -1; list.hidden = !items.length;
      list.innerHTML = items.map((d, i) => `<li role="option" id="${form.dataset.search}-o${i}"><a href="#/celular/${d.id}">${esc(d.name)} <small>${esc(brandById(d.brand)?.name)} · ${d.year ?? ''}</small></a></li>`).join('');
    };
    input.addEventListener('input', render);
    input.addEventListener('keydown', (e) => {
      if (!items.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); idx = (idx + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length; list.querySelectorAll('li').forEach((li, i) => li.classList.toggle('on', i === idx)); input.setAttribute('aria-activedescendant', `${form.dataset.search}-o${idx}`); }
      if (e.key === 'Escape') list.hidden = true;
    });
    input.addEventListener('blur', () => setTimeout(() => { list.hidden = true; }, 150));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (idx >= 0 && items[idx]) { location.hash = `#/celular/${items[idx].id}`; return; }
      location.hash = `#/biblioteca?q=${encodeURIComponent(input.value.trim())}`;
    });
  });
}

// ================================================================ PÁGINAS
const pages = {};

pages.home = async () => {
  setMeta('', 'Aprenda fotografia, descubra todos os recursos da câmera do seu celular e transforme seu olhar.');
  const brands = MANUFACTURERS.map((m) => `<a class="chip" href="#/fabricante/${m.id}">${esc(m.name)} <small>${DEVICES.filter((d) => d.brand === m.id).length}</small></a>`).join('');
  const featured = ['iphone-16-pro', 'galaxy-s24-ultra', 'pixel-8-pro', 'redmi-note-8', 'iphone-11', 'moto-g-2013'].map(deviceById).filter(Boolean);
  const freeTools = TOOLS.filter((t) => t.free);
  const popular = [['fundamentos', 'triangulo'], ['composicao', 'tercos'], ['mobile', 'iphone'], ['iluminacao', 'luz-natural'], ['edicao', 'ed-exposicao'], ['avancada', 'eventos']].map(([m, l]) => findLesson(m, l)).filter(Boolean);
  app().innerHTML = `
  <section class="hero">
    <div class="hero-bg" aria-hidden="true"><svg viewBox="0 0 200 200" class="aperture">${Array.from({ length: 8 }, (_, i) => `<path d="M100 100 L100 8 A92 92 0 0 1 165 35 Z" transform="rotate(${i * 45} 100 100)"/>`).join('')}<circle cx="100" cy="100" r="34"/></svg><div class="grain"></div></div>
    <div class="wrap hero-in">
      <p class="eyebrow">Camera Academy · Seu celular. Seu olhar. Sua evolução.</p>
      <h1>Seu celular tem mais potencial do que você imagina.</h1>
      <p class="lead">Aprenda fotografia, descubra todos os recursos da sua câmera e transforme seu olhar com a Camera Academy.</p>
      <div class="cta"><a class="btn lg" href="${user() ? '#/escola' : '#/cadastro'}">Começar gratuitamente</a><a class="btn ghost lg" href="#busca">Encontrar meu celular</a></div>
    </div>
  </section>
  <section class="sec search-sec" id="busca"><div class="wrap narrow"><h2>Qual celular você usa?</h2><p class="muted">Pesquise pelo nome, fabricante, linha ou ano.</p>${searchBox('home-q')}</div></section>
  ${section('plataforma', 'A plataforma', 'Escola, enciclopédia e laboratório em um só lugar', `<div class="grid3">
     <div class="card pad"><h3>${ico('phone')} Biblioteca de câmeras</h3><p class="muted">${DEVICES.length} aparelhos com ficha técnica, separação entre hardware e software e indicação de fonte oficial.</p></div>
     <div class="card pad"><h3>${ico('book')} Escola de fotografia com celular</h3><p class="muted">${MODULES.length} módulos e ${lessonCount()} aulas com exercícios práticos.</p></div>
     <div class="card pad"><h3>${ico('flask')} Camera Lab</h3><p class="muted">${TOOLS.length} ferramentas: simuladores didáticos e calculadoras técnicas reais.</p></div></div>`)}
  ${section('biblioteca', 'Mobile Camera Library', 'Biblioteca de celulares', `<div class="chips">${brands}</div><div class="grid3">${featured.map(deviceCard).join('')}</div><p><a class="link" href="#/biblioteca">Ver biblioteca completa ${ico('arrow')}</a></p>`)}
  ${section('escola', 'Mobile Photography School', 'Escola de fotografia com celular', `<div class="grid3">${MODULES.map((m) => `<a class="card pad mod" href="#/escola/${m.id}"><span class="num">${m.n}</span><h3>${esc(m.title)}</h3><p class="muted">${esc(m.desc)}</p><small>${m.lessons.length} aulas · ${m.lessons.filter((l) => l.free).length} gratuitas</small></a>`).join('')}</div>`)}
  ${section('lab', 'Camera Lab', 'Experimente antes de fotografar', `<div class="card pad labprev" id="home-lab"></div><p><a class="link" href="#/lab">Abrir o Camera Lab ${ico('arrow')}</a></p>`)}
  ${section('ferramentas', 'Gratuito', 'Ferramentas gratuitas', `<div class="grid3">${freeTools.map((t) => `<a class="card pad" href="#/lab/${t.id}"><h3>${esc(t.title)}</h3><p class="muted">${esc(t.desc)}</p></a>`).join('')}</div>`)}
  ${section('cursos', 'Comece por aqui', 'Cursos populares', `<div class="grid3">${popular.map(({ m, l }) => `<a class="card pad" href="#/aula/${m.id}/${l.id}"><small class="eyebrow">Módulo ${m.n} · ${l.minutes} min · ${l.level}</small><h3>${esc(l.title)}</h3><p class="muted">${esc(l.body[0].slice(0, 120))}…</p>${l.free ? '<span class="badge">Grátis</span>' : '<span class="badge pro">Premium</span>'}</a>`).join('')}</div>`)}
  ${section('desafios', 'Creative Challenges', 'Desafios fotográficos', `<div class="grid4">${CHALLENGES.slice(0, 4).map((c) => `<a class="card pad" href="#/desafios"><small class="eyebrow">${c.level}</small><h3>${esc(c.title)}</h3><p class="muted">${esc(c.desc)}</p></a>`).join('')}</div>`)}
  ${section('comparador', 'Comparador', 'Compare câmeras com dados lado a lado', `<p class="muted">Sem notas inventadas nem "vencedores": apenas especificações, com campos não confirmados sinalizados.</p><a class="btn" href="#/comparar?ids=iphone-15-pro-max,galaxy-s24-ultra">Comparar iPhone 15 Pro Max × Galaxy S24 Ultra</a>`)}
  ${section('premium', 'Premium', 'Vá além com o Premium', `<div class="card pad premium-cta"><div><h3>${brl(CONFIG.PREMIUM_PRICE_CENTS)} · pagamento via PIX</h3><p class="muted">Todos os cursos, tutoriais avançados, ferramentas profissionais, comparação de 3 aparelhos e certificados.</p></div><a class="btn" href="#/planos">Ver planos</a></div>`)}
  ${section('faq', 'Dúvidas', 'Perguntas frequentes', faq())}
  `;
  wireSearch(app());
  mountTool('triangulo', $('#home-lab'), { glossary: GLOSSARY });
};

function faq() {
  const qa = [
    ['Preciso de um celular moderno?', 'Não. A escola foi escrita para funcionar de um celular antigo a um modelo atual. Quando um recurso depende do aparelho, isso é indicado.'],
    ['De onde vêm as especificações?', 'Da documentação dos fabricantes. Cada ficha indica a fonte oficial e mostra "Não confirmado" quando um dado ainda não foi verificado.'],
    ['As imagens dos aparelhos são reais?', 'Só exibimos imagens oficiais ou licenciadas, específicas do modelo, com fonte e licença. Quando não há imagem disponível, mostramos esse estado em vez de uma foto genérica.'],
    ['Como funciona o pagamento do Premium?', `Via PIX, no valor de ${brl(CONFIG.PREMIUM_PRICE_CENTS)}. O Premium é liberado somente depois que o pagamento é confirmado no servidor — clicar em pagar ou copiar a chave não ativa nada.`],
    ['O plano Free tem limite de tempo?', 'Não. Biblioteca, fichas básicas, tutoriais introdutórios, ferramentas essenciais e aulas selecionadas continuam gratuitas.'],
  ];
  return `<div class="faq">${qa.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;
}

// ------------------------------------------------------------ biblioteca
pages.biblioteca = async (_p, qs) => {
  setMeta('Biblioteca de celulares', 'Enciclopédia de câmeras de smartphones por fabricante, linha e ano.');
  const years = [...new Set(DEVICES.map((d) => d.year).filter(Boolean))].sort((a, b) => b - a);
  const cats = [...new Set(DEVICES.map((d) => d.category))];
  const lines = [...new Set(DEVICES.map((d) => d.line).filter(Boolean))].sort();
  const decades = ['2007-2012', '2013-2017', '2018-2021', '2022-2026'];
  app().innerHTML = `<div class="wrap page"><p class="eyebrow">Mobile Camera Library</p><h1>Biblioteca de celulares</h1>
    <p class="muted">${DEVICES.length} aparelhos cadastrados de ${new Set(DEVICES.map((d) => d.brand)).size} fabricantes. A biblioteca cresce pelo painel administrativo, sempre com fonte. Para saber quais recursos de câmera o seu modelo tem, veja <a class="link" href="#/celulares">Seu celular</a>.</p>
    ${searchBox('lib-q', 'Filtrar por nome, linha, ano…')}
    <div class="filters">
      <label>Fabricante<select id="f-brand"><option value="">Todos</option>${MANUFACTURERS.map((m) => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select></label>
      <label>Linha<select id="f-line"><option value="">Todas</option>${lines.map((l) => `<option>${esc(l)}</option>`).join('')}</select></label>
      <label>Sistema<select id="f-os"><option value="">Todos</option><option>iOS</option><option>Android</option><option>Outro</option></select></label>
      <label>Ano<select id="f-year"><option value="">Todos</option>${years.map((y) => `<option>${y}</option>`).join('')}</select></label>
      <label>Geração<select id="f-gen"><option value="">Todas</option>${decades.map((d) => `<option>${d}</option>`).join('')}</select></label>
      <label>Categoria<select id="f-cat"><option value="">Todas</option>${cats.map((c) => `<option>${esc(c)}</option>`).join('')}</select></label>
      <button class="btn ghost sm" id="f-clear" type="button">Limpar</button>
    </div><p class="muted small" id="f-count" aria-live="polite"></p><div class="grid3" id="lib-grid"></div></div>`;
  const q = $('#lib-q'); q.value = qs.get('q') || ''; $('#f-brand').value = qs.get('brand') || '';
  const apply = () => {
    const t = q.value.trim().toLowerCase(), b = $('#f-brand').value, l = $('#f-line').value, o = $('#f-os').value, y = $('#f-year').value, g = $('#f-gen').value, c = $('#f-cat').value;
    const res = DEVICES.filter((d) => (!t || searchText(d).includes(t)) && (!b || d.brand === b) && (!l || d.line === l) && (!o || osFamily(d) === o) && (!y || String(d.year) === y) && (!c || d.category === c)
      && (!g || (d.year >= +g.split('-')[0] && d.year <= +g.split('-')[1]))).sort((a, z) => (z.year || 0) - (a.year || 0));
    $('#f-count').textContent = `${res.length} resultado(s)`;
    $('#lib-grid').innerHTML = res.length ? res.map(deviceCard).join('') : `<div class="empty">Nenhum aparelho encontrado com esses filtros. ${b ? `Veja a página do fabricante <a class="link" href="#/fabricante/${b}">${esc(brandById(b)?.name)}</a>.` : ''}</div>`;
  };
  wireSearch(app());
  q.addEventListener('input', apply);
  app().querySelectorAll('.filters select').forEach((s) => s.addEventListener('change', apply));
  $('#f-clear').addEventListener('click', () => { q.value = ''; app().querySelectorAll('.filters select').forEach((s) => { s.value = ''; }); apply(); });
  apply();
};

pages.fabricante = async ([id]) => {
  const m = brandById(id); if (!m) return notFound();
  setMeta(m.name, `Câmeras dos celulares ${m.name}`);
  const list = DEVICES.filter((d) => d.brand === id).sort((a, b) => (b.year || 0) - (a.year || 0));
  app().innerHTML = `<div class="wrap page"><a class="link" href="#/biblioteca">← Biblioteca</a><p class="eyebrow">Fabricante</p><h1>${esc(m.name)}</h1>
    <p class="muted">Sistema: ${esc(m.os)} · <a class="link" href="${m.site}" target="_blank" rel="noopener">Site oficial</a></p>
    ${m.lines.map((line) => { const ds = list.filter((d) => d.line === line); return `<h2 class="h3">${esc(line)}</h2>${ds.length ? `<div class="grid3">${ds.map(deviceCard).join('')}</div>` : '<p class="empty">Nenhum modelo desta linha cadastrado ainda. Os modelos são adicionados com especificações verificadas pelo painel administrativo.</p>'}`; }).join('')}
    ${list.filter((d) => !m.lines.includes(d.line)).length ? `<h2 class="h3">Outros</h2><div class="grid3">${list.filter((d) => !m.lines.includes(d.line)).map(deviceCard).join('')}</div>` : ''}</div>`;
};

function camRow(label, c, kind = 'Hardware') {
  if (!c) return `<tr><th>${label}</th><td colspan="3" class="muted">Não possui</td></tr>`;
  return `<tr><th>${label}</th><td>${c.mp != null ? `${c.mp} MP` : NC}</td><td>${c.aperture ? esc(c.aperture) : NC}</td><td>${[c.zoom ? `Zoom ${esc(c.zoom)}` : '', c.ois ? 'OIS' : '', c.af ? 'AF' : '', c.fov ? esc(c.fov) : '', c.notes ? esc(c.notes) : ''].filter(Boolean).join(' · ') || '—'}<span class="kind">${kind}</span></td></tr>`;
}

pages.celular = async ([id]) => {
  const d = deviceById(id); if (!d) return notFound('Aparelho não encontrado na biblioteca.');
  const b = brandById(d.brand); const src = d.sourceCustom || SOURCES[d.source];
  setMeta(d.name, `Câmeras, recursos e tutoriais do ${d.name}.`);
  const st = await store.getState();
  if (st.history[0] !== id) store.mutate((s) => { s.history = [id, ...s.history.filter((x) => x !== id)].slice(0, 30); });
  const fav = st.favorites.includes(id);
  const tutCount = TUTORIALS.filter((t) => !t.compat || t.compat(d)).length;
  const platform = TUTORIAL_PLATFORMS.find((p) => p.appliesTo(d));
  const others = { 'Ultra-angular': d.cameras.ultrawide, ...Object.fromEntries((d.cameras.tele || []).map((t, i) => [`Teleobjetiva ${i + 1}`, t])) };
  const extras = { Macro: d.cameras.macro, Profundidade: d.cameras.depth, Monocromática: d.cameras.mono };
  app().innerHTML = `<div class="wrap page device">
    <a class="link" href="#/fabricante/${d.brand}">← ${esc(b?.name)}</a>
    <div class="dhead"><div><p class="eyebrow">${esc(b?.name)} · ${esc(d.line)} · ${d.year ?? 's/ ano'}</p><h1>${esc(d.name)}</h1>
      <p class="muted">${d.variant ? `Modelo/variante: ${esc(d.variant)} · ` : ''}${esc(d.category)}</p></div>
      <div class="actions"><button class="btn ghost" id="fav" aria-pressed="${fav}">${ico('heart')} ${fav ? 'Favorito' : 'Favoritar'}</button>
      <a class="btn ghost" href="#/comparar?ids=${d.id}">Comparar</a>${user() ? `<button class="btn ghost" id="main">${user().mainDevice === d.id ? 'Meu celular ✓' : 'Este é meu celular'}</button>` : ''}</div></div>
    ${d.regionalNote ? `<div class="note"><b>Variantes regionais:</b> ${esc(d.regionalNote)}</div>` : ''}
    <div class="gallery">${imageSlot(d, 'frontal', 'Imagem frontal')}${imageSlot(d, 'traseira', 'Imagem traseira')}${imageSlot(d, 'modulo', 'Detalhe do módulo de câmeras')}</div>
    <div class="cols"><div>
      <h2 class="h3">Especificações <span class="badge">Especificação oficial</span></h2>
      <table class="spec"><tbody>
        <tr><th>Nome comercial</th><td colspan="3">${esc(d.name)}</td></tr>
        <tr><th>Fabricante</th><td colspan="3">${esc(b?.name)}</td></tr>
        <tr><th>Ano de lançamento</th><td colspan="3">${d.year ?? NC}</td></tr>
        <tr><th>Sistema (lançamento)</th><td colspan="3">${esc(d.os)}</td></tr>
        <tr><th>Tela</th><td colspan="3">${d.display ? esc(d.display) : NC}</td></tr>
        <tr><th>Processador</th><td colspan="3">${d.chip ? esc(d.chip) : NC}</td></tr>
      </tbody></table>
      <h2 class="h3">Câmeras</h2>
      <table class="spec cams"><thead><tr><th>Câmera</th><th>Resolução</th><th>Abertura</th><th>Detalhes</th></tr></thead><tbody>
        ${camRow('Principal', d.cameras.main)}${Object.entries(others).map(([k, v]) => camRow(k, v)).join('')}${Object.entries(extras).filter(([, v]) => v).map(([k, v]) => camRow(k, v)).join('')}${camRow('Frontal', d.cameras.front)}
      </tbody></table>
      <div class="two"><div><h3>Recursos de fotografia <span class="kind">Hardware + software</span></h3><ul>${d.photo.map((x) => `<li>${esc(x)}</li>`).join('') || '<li class="muted">Não confirmado</li>'}</ul></div>
      <div><h3>Recursos de vídeo</h3><ul>${d.video.map((x) => `<li>${esc(x)}</li>`).join('') || '<li class="muted">Sem gravação de vídeo no app nativo ou não confirmado</li>'}</ul></div>
      <div><h3>Recursos de software <span class="kind">Software</span></h3><ul>${d.software.map((x) => `<li>${esc(x)}</li>`).join('') || '<li class="muted">Não confirmado</li>'}</ul></div>
      <div><h3>Formatos de imagem</h3><ul>${(d.formats || []).map((x) => `<li>${esc(x)}</li>`).join('') || '<li class="muted">Não confirmado</li>'}</ul></div></div>
      <h2 class="h3">Análise <span class="badge alt">Conteúdo editorial</span></h2>
      <div class="two"><div><h3>Pontos fortes</h3><ul>${d.strengths.map((x) => `<li>${esc(x)}</li>`).join('') || '<li class="muted">Em elaboração</li>'}</ul></div>
      <div><h3>Limitações</h3><ul>${d.limits.map((x) => `<li>${esc(x)}</li>`).join('') || '<li class="muted">Em elaboração</li>'}</ul></div></div>
      <h2 class="h3">Dicas de fotografia <span class="badge alt">Dica profissional</span></h2>
      <ul>${tipsFor(d).map((t) => `<li>${t}</li>`).join('')}</ul>
    </div><aside>
      <div class="card pad"><h3>Aprenda a usar sua câmera</h3><p class="muted">${platform ? `${tutCount} tutoriais para o ${esc(platform.name)}.` : 'Os tutoriais passo a passo para este fabricante ainda estão em produção. Os menus variam por fabricante e versão do sistema, por isso não usamos instruções genéricas.'}</p>${platform ? `<a class="btn" href="#/tutoriais/${d.id}">Ver tutoriais</a>` : ''}</div>
      <div class="card pad"><h3>Fonte</h3><p class="muted small">Especificações compiladas pela equipe editorial a partir da documentação do fabricante. Confira sempre na fonte oficial; campos não verificados aparecem como “Não confirmado”.</p>${src ? `<a class="link" href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.label)}</a>` : '<p class="nc">Fonte não informada</p>'}</div>
    </aside></div></div>`;
  $('#fav').addEventListener('click', async () => { await store.mutate((s) => { s.favorites = s.favorites.includes(id) ? s.favorites.filter((x) => x !== id) : [...s.favorites, id]; }); route(); });
  $('#main')?.addEventListener('click', async () => { try { await store.updateProfile({ mainDevice: d.id }); toast('Celular principal salvo.', 'ok'); route(); } catch (e) { toast(e.message, 'err'); } });
};

function tipsFor(d) {
  const t = [];
  if (d.cameras.ultrawide) t.push('Na ultra-angular, mantenha linhas retas longe das bordas para reduzir a distorção.');
  if (d.cameras.tele?.length) t.push(`Use a teleobjetiva (${d.cameras.tele.map((x) => esc(x.zoom)).join(', ')}) para retratos: o rosto fica mais proporcional.`);
  if (!d.cameras.main.ois) t.push('Sem estabilização óptica confirmada: apoie o celular em pouca luz e prefira velocidades mais rápidas.');
  if (!d.cameras.tele?.length) t.push('Sem teleobjetiva: aproxime-se do assunto em vez de usar zoom digital.');
  if ((d.formats || []).join(' ').match(/raw|dng/i)) t.push('Seu aparelho registra RAW: use em cenas de alto contraste para recuperar detalhes na edição.');
  if (d.year && d.year < 2015) t.push('Em aparelhos mais antigos, a luz natural abundante compensa a limitação do sensor: fotografe perto de janelas e ao ar livre.');
  t.push('Limpe a lente antes de fotografar — é a melhoria de qualidade mais barata que existe.');
  return t;
}

// ------------------------------------------------------- seu celular (compatibilidade)
const lessonLink = (lid) => {
  const hit = allLessons().find(({ l }) => l.id === lid);
  return hit ? `<a class="link" href="#/aula/${hit.m.id}/${hit.l.id}">${esc(hit.l.title)}</a>` : '';
};
const MYCEL = 'ca.meuCelular';
const cell = (v) => {
  if (v === 'y') return '<td class="cx ok" title="Sim"><span aria-hidden="true">●</span><span class="sr">Sim</span></td>';
  if (v === 'n') return '<td class="cx no" title="Não"><span aria-hidden="true">–</span><span class="sr">Não</span></td>';
  if (v === 'nc') return '<td class="cx nc" title="Não confirmado">?<span class="sr"> Não confirmado</span></td>';
  return `<td class="cx ok txt">${esc(v)}</td>`;
};
const stBadge = (s) => `<span class="cst ${STATUS[s].cls}">${STATUS[s].label}</span>`;

pages.celulares = async ([id]) => {
  if (id) return celularCompat(id);
  setMeta('Seu celular: o que a câmera faz', 'Recursos de câmera do iPhone 7 ao 17 Pro Max e das principais famílias Android, sem inventar recurso.');
  const mine = compatById(localStorage.getItem(MYCEL) || '');
  const brandName = (b) => MANUFACTURERS.find((x) => x.id === b)?.name || b;
  app().innerHTML = `<div class="wrap page cel">
    <p class="eyebrow">Área de compatibilidade</p><h1>Seu celular: o que a câmera faz</h1>
    <p class="lead">Antes de aprender uma técnica, saiba se o seu aparelho tem o recurso — e o que fazer quando não tem.</p>
    <div class="card pad cel-pick"><h2 class="h3">Qual é o seu celular?</h2>
      <div class="filters"><label>iPhone<select id="pk-ios"><option value="">Escolha o modelo</option>${IPHONES.map((x) => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></label>
      <label>Android<select id="pk-and"><option value="">Escolha a família</option>${ANDROID.map((x) => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></label></div>
      ${mine ? `<p class="muted">Seu celular salvo: <a class="link" href="#/celulares/${mine.id}">${esc(mine.name)}</a></p>` : '<p class="muted small">A escolha fica salva neste navegador para você voltar direto ao seu aparelho.</p>'}</div>
    <div class="note">Legenda: <b>●</b> tem o recurso · <b>–</b> não tem · <b>?</b> não confirmado. Recursos que dependem de software podem mudar com atualizações do sistema; confira sempre a <a class="link" href="${SOURCES.apple.url}" target="_blank" rel="noopener">ficha oficial</a>.</div>

    <h2 id="iphone">iPhone 7 ao 17 Pro Max</h2>
    <p class="muted">${IPHONES.length} linhas, agrupando modelos com o mesmo conjunto de câmeras. Toque no nome para ver o guia do modelo.</p>
    <div class="cmx-wrap" tabindex="0" role="region" aria-label="Tabela de recursos do iPhone"><table class="cmx"><thead><tr><th scope="col">Modelo</th>${IOS_FEATURES.map((f) => `<th scope="col" title="${esc(f.label)}"><span>${esc(f.short)}</span></th>`).join('')}</tr></thead>
      <tbody>${IPHONES.map((x) => `<tr><th scope="row"><a href="#/celulares/${x.id}">${esc(x.name)}</a><small>${x.year}${x.lastIOS ? ` · até ${esc(x.lastIOS)}` : ''}</small></th>${IOS_FEATURES.map((f) => cell(x.f[f.k])).join('')}</tr>`).join('')}</tbody></table></div>
    <details class="cmx-help"><summary>O que significa cada coluna</summary><dl>${IOS_FEATURES.map((f) => `<dt>${esc(f.short)} — ${esc(f.label)}</dt><dd>${esc(f.what)}</dd>`).join('')}</dl></details>
    <p class="muted small">Todos os iPhones desta tabela capturam RAW (DNG) em apps de terceiros, como o Lightroom, mesmo sem ProRAW. iPhone 16e e iPhone Air ainda não entraram na tabela.</p>

    <h2 id="android">Android por família</h2>
    <p class="muted">No Android, cada fabricante faz o próprio app de câmera, e os recursos mudam de modelo para modelo dentro da mesma linha. Por isso o guia é por família, com o que é comum a ela e o que você precisa conferir no seu aparelho.</p>
    <div class="grid3">${ANDROID.map((a) => `<a class="card pad fam" href="#/celulares/${a.id}"><small class="eyebrow">${esc(brandName(a.brand))} · ${esc(a.ui)}</small><h3>${esc(a.name)}</h3><p class="muted">${esc(a.who)}</p>
      <ul class="fam-st">${['pro', 'raw', 'night', 'tele'].map((k) => `<li>${esc(ANDROID_FEATURES.find((f) => f.k === k).label)} ${stBadge(a.st[k][0])}</li>`).join('')}</ul></a>`).join('')}</div>

    <h2 id="descobrir">Como descobrir o que o seu celular tem</h2>
    <ol class="steps">
      <li><b>Abra o app de câmera e procure “Mais” ou “Modos”.</b> É ali que ficam Pro, Noite, Panorama, Macro e os outros modos. No iPhone, deslize a barra de modos e toque na seta no topo para ver os ajustes.</li>
      <li><b>Abra as configurações da câmera</b> (engrenagem ou ☰). Formatos (HEIF, JPEG, RAW), grade, nível e marca d’água ficam lá.</li>
      <li><b>Confira a ficha técnica oficial do modelo exato.</b> O nome comercial às vezes esconde versões diferentes por país (chips e até câmeras diferentes).</li>
      <li><b>Para apps de câmera manual no Android</b>, o celular precisa liberar o acesso completo à câmera (Camera2 API em nível FULL ou LEVEL_3). Apps de diagnóstico, como o Camera2 API Probe, mostram esse nível.</li>
      <li><b>Teste em vez de confiar no número.</b> Fotografe a mesma cena com cada câmera (0,5×, 1×, tele) e compare. A câmera com o melhor sensor é quase sempre a 1×.</li>
    </ol>

    <h2 id="abertura">Por que quase nenhum celular muda a abertura</h2>
    <p>Em câmeras grandes, o diafragma abre e fecha. No celular, a lente quase sempre tem abertura fixa: o f/1.8 da ficha é o único valor possível. O que o modo Pro controla de verdade é o <b>ISO</b>, a <b>velocidade do obturador</b>, o <b>foco</b> e o <b>balanço de branco</b>. Exceções existem (os Galaxy S9 e S10 alternavam entre f/1.5 e f/2.4, e alguns topos de linha recentes, como o Xiaomi 14 Ultra, têm abertura variável), mas são raras. O desfoque do modo Retrato é calculado por software. ${lessonLink('diafragma')}</p>
    <p class="muted small">Quer ver as especificações completas de um aparelho? Vá para a <a class="link" href="#/biblioteca">Biblioteca de celulares</a>.</p>
  </div>`;
  const go = (e) => { if (e.target.value) { localStorage.setItem(MYCEL, e.target.value); location.hash = `#/celulares/${e.target.value}`; } };
  $('#pk-ios').addEventListener('change', go); $('#pk-and').addEventListener('change', go);
};

function celularCompat(id) {
  const x = compatById(id); if (!x) return notFound('Modelo ou família não encontrado na área de celulares.');
  const isIOS = !!x.f;
  setMeta(`${x.name}: recursos da câmera`, `O que a câmera do ${x.name} faz e como aproveitar.`);
  const saved = localStorage.getItem(MYCEL) === id;
  const libDev = x.lib ? deviceById(x.lib) : null;
  let body;
  if (isIOS) {
    const has = IOS_FEATURES.filter((f) => x.f[f.k] !== 'n' && x.f[f.k] !== 'nc');
    const lacks = IOS_FEATURES.filter((f) => x.f[f.k] === 'n');
    const unknown = IOS_FEATURES.filter((f) => x.f[f.k] === 'nc');
    const i = IPHONES.indexOf(x);
    body = `<p class="lead">${esc(x.cams)}.</p>
      <p class="muted">Lançado em ${x.year}. ${x.lastIOS ? `Recebe atualizações até o ${esc(x.lastIOS)}: recursos novos de câmera do sistema não chegam a ele.` : 'Recebe a versão atual do iOS.'} Aplicativo: Câmera (Apple).</p>
      <h2 class="h3">O que ele tem (${has.length})</h2><div class="feat-list">${has.map((f) => `<div class="card pad feat"><h3>${esc(f.label)} ${x.f[f.k] !== 'y' ? `<span class="badge alt">${esc(x.f[f.k])}</span>` : ''}</h3><p class="muted">${esc(f.what)}</p><p><b>Como aproveitar:</b> ${esc(f.has)}</p><p class="small">${lessonLink(f.lesson[1])}</p></div>`).join('')}</div>
      ${lacks.length ? `<h2 class="h3">O que ele não tem — e como contornar (${lacks.length})</h2><div class="feat-list">${lacks.map((f) => `<div class="card pad feat no"><h3>${esc(f.label)}</h3><p>${esc(f.lacks)}</p><p class="small">${lessonLink(f.lesson[1])}</p></div>`).join('')}</div>` : ''}
      ${unknown.length ? `<p class="note warn">Não confirmado para este modelo: ${unknown.map((f) => esc(f.label)).join(', ')}. Confira na ficha oficial da Apple antes de contar com o recurso.</p>` : ''}
      <p class="muted small">Todos os iPhones desta lista capturam RAW (DNG) em apps de terceiros, como o Lightroom.</p>
      <nav class="cel-pn">${i > 0 ? `<a class="btn ghost sm" href="#/celulares/${IPHONES[i - 1].id}">← ${esc(IPHONES[i - 1].name)}</a>` : '<span></span>'}${i < IPHONES.length - 1 ? `<a class="btn ghost sm" href="#/celulares/${IPHONES[i + 1].id}">${esc(IPHONES[i + 1].name)} →</a>` : ''}</nav>`;
  } else {
    const src = x.source ? SOURCES[x.source] : null;
    const site = MANUFACTURERS.find((mm) => mm.id === x.brand)?.site;
    body = `<p class="lead">${esc(x.who)}</p><p class="muted">Sistema: ${esc(x.ui)} · App: ${esc(x.app)}</p>
      <h2 class="h3">Recursos na família</h2>
      <table class="spec cfam"><tbody>${ANDROID_FEATURES.map((f) => { const [s, t] = x.st[f.k]; return `<tr><th>${esc(f.label)}</th><td>${stBadge(s)}</td><td>${esc(t)} <span class="small">${lessonLink(f.lesson[1])}</span></td></tr>`; }).join('')}</tbody></table>
      <p class="note warn">“Depende do modelo” quer dizer que parte dos aparelhos da linha tem o recurso e parte não. Confira o seu pelo app de câmera (passo a passo abaixo) ou pela ficha oficial do modelo exato.</p>
      <h2 class="h3">Onde encontrar o modo Pro</h2><ol class="steps">${x.path.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
      <p class="muted small">Os nomes dos menus mudam entre versões do sistema e do app de câmera. Se algo estiver com outro nome, procure nos ajustes da câmera.</p>
      <div class="two"><div><h3>Bom saber</h3><ul>${x.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></div><div><h3>Dicas para esta família</h3><ul>${x.tips.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></div></div>
      <p class="muted small">Fonte para conferir o modelo exato: ${src ? `<a class="link" href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.label)}</a>` : site ? `<a class="link" href="${esc(site)}" target="_blank" rel="noopener">site oficial do fabricante</a>` : 'site oficial do fabricante'}.</p>`;
  }
  app().innerHTML = `<div class="wrap page cel"><a class="link" href="#/celulares">← Seu celular</a>
    <p class="eyebrow">${isIOS ? 'iPhone' : 'Android'} · Área de compatibilidade</p>
    <div class="dhead"><h1>${esc(x.name)}</h1><div class="actions"><button class="btn ghost" id="mycel" aria-pressed="${saved}">${saved ? 'Meu celular ✓' : 'Este é meu celular'}</button>
      ${libDev ? `<a class="btn ghost" href="#/celular/${libDev.id}">Ficha técnica${isIOS && libDev.name !== x.name ? ` (${esc(libDev.name)})` : ''}</a>` : ''}
      <a class="btn ghost" href="#/aula/mobile/${isIOS ? 'iphone' : 'android'}">Aula: câmera do ${isIOS ? 'iPhone' : 'Android'}</a></div></div>
    ${body}</div>`;
  $('#mycel').addEventListener('click', () => { if (saved) localStorage.removeItem(MYCEL); else localStorage.setItem(MYCEL, id); toast(saved ? 'Seleção removida.' : 'Celular salvo neste navegador.', 'ok'); route(); });
}

// -------------------------------------------------------------- tutoriais
pages.tutoriais = async ([id]) => {
  if (!id) {
    setMeta('Aprenda a usar sua câmera');
    const u = user();
    app().innerHTML = `<div class="wrap page"><p class="eyebrow">Tutoriais personalizados</p><h1>Aprenda a usar sua câmera</h1>
      <p class="muted">Selecione seu smartphone para ver instruções específicas para o app de câmera dele. Disponível hoje para: ${TUTORIAL_PLATFORMS.map((p) => `${esc(p.name)} (${esc(p.versions)})`).join(', ')}.</p>
      ${u?.mainDevice ? `<p><a class="btn" href="#/tutoriais/${u.mainDevice}">Tutoriais do meu celular (${esc(deviceById(u.mainDevice)?.name)})</a></p>` : ''}
      <div class="grid3">${DEVICES.filter((d) => TUTORIAL_PLATFORMS.some((p) => p.appliesTo(d))).map((d) => `<a class="card pad" href="#/tutoriais/${d.id}"><small class="eyebrow">${esc(brandById(d.brand)?.name)}</small><h3>${esc(d.name)}</h3></a>`).join('')}</div>
      <p class="muted small">Aparelhos de outros fabricantes aparecem aqui assim que tutoriais verificados para o app de câmera deles forem publicados.</p></div>`;
    return;
  }
  const d = deviceById(id); if (!d) return notFound();
  const p = TUTORIAL_PLATFORMS.find((x) => x.appliesTo(d));
  setMeta(`Tutoriais — ${d.name}`);
  if (!p) { app().innerHTML = `<div class="wrap page"><h1>Tutoriais — ${esc(d.name)}</h1><p class="empty">Ainda não há tutoriais verificados para o app de câmera deste aparelho (${esc(d.os)}). Os menus de Android variam por fabricante e versão, por isso não publicamos instruções genéricas.</p><a class="btn" href="#/celular/${d.id}">Voltar à ficha</a></div>`; return; }
  app().innerHTML = `<div class="wrap page"><a class="link" href="#/celular/${d.id}">← ${esc(d.name)}</a><p class="eyebrow">Aprenda a usar sua câmera</p><h1>${esc(d.name)}</h1>
    <p class="muted">App: ${esc(p.name)} · Instruções válidas para ${esc(p.versions)}. Seu aparelho foi lançado com ${esc(d.os)}; se ele não recebe essa versão, os menus podem ser diferentes.</p>
    <div class="grid3">${TUTORIALS.map((t) => { const comp = !t.compat || t.compat(d); return `<a class="card pad ${comp ? '' : 'dim'}" href="#/tutorial/${d.id}/${t.id}"><small class="eyebrow">${t.level} · ${t.minutes} min</small><h3>${esc(t.title)}</h3><p class="muted">${esc(t.desc)}</p>${comp ? '' : '<span class="badge alt">Não compatível com este aparelho</span>'} ${t.free ? '<span class="badge">Grátis</span>' : '<span class="badge pro">Premium</span>'}</a>`; }).join('')}</div></div>`;
};

pages.tutorial = async ([id, tid]) => {
  const d = deviceById(id); const t = TUTORIALS.find((x) => x.id === tid); if (!d || !t) return notFound();
  const p = TUTORIAL_PLATFORMS.find((x) => x.appliesTo(d)); if (!p) return notFound();
  const comp = !t.compat || t.compat(d);
  setMeta(`${t.title} — ${d.name}`);
  const body = !t.free && !isPremium() ? lockedBox('Este tutorial') : `
    <div class="shot none">${ico('camera')}<b>Captura real da interface indisponível</b><span>Publicamos apenas capturas reais do app ${esc(p.name)}. Esta ainda não foi cadastrada.</span></div>
    <h2 class="h3">Passo a passo</h2><ol class="steps">${(t.byPlatform[p.id] || []).map((s) => `<li>${esc(s).replace(/"([^"]+)"/g, '<mark>$1</mark>')}</li>`).join('')}</ol>
    <div class="two"><div class="card pad"><h3>Resultado esperado</h3><p>${esc(t.result)}</p></div><div class="card pad"><h3>Dica profissional <span class="badge alt">Editorial</span></h3><p>${esc(t.tip)}</p></div></div>
    <p class="muted small">Compatibilidade: ${comp ? `${esc(d.name)} com ${esc(p.versions)}` : '<b>este recurso não está disponível neste aparelho segundo a ficha técnica.</b>'} · Referência: <a class="link" href="${p.ref.url}" target="_blank" rel="noopener">${esc(p.ref.label)}</a>. Os nomes dos menus podem mudar entre versões do sistema.</p>`;
  app().innerHTML = `<div class="wrap page narrow"><a class="link" href="#/tutoriais/${d.id}">← Tutoriais do ${esc(d.name)}</a><p class="eyebrow">${t.level} · ${t.minutes} min · ${esc(p.name)}</p><h1>${esc(t.title)}</h1><p class="lead">${esc(t.desc)}</p>${body}</div>`;
};

// ------------------------------------------------------------------ escola
pages.escola = async ([mid], qs) => {
  const st = await store.getState();
  const nivel = qs?.get('nivel');
  if (!mid && nivel && LAB_LEVELS.includes(nivel)) {
    setMeta(`Aulas de nível ${nivel}`);
    const list = allLessons().filter(({ l }) => l.level === nivel);
    app().innerHTML = `<div class="wrap page"><a class="link" href="#/escola">← Escola</a><p class="eyebrow">Trilha por nível</p><h1>Aulas de nível ${nivel}</h1>
      <p class="muted">${list.length} aulas de vários módulos, na ordem da escola.</p>
      <nav class="chips lvl-filter">${LAB_LEVELS.map((n) => `<a class="chip ${n === nivel ? 'on' : ''}" href="#/escola?nivel=${encodeURIComponent(n)}">${n}</a>`).join('')}</nav>
      <ol class="lessons">${list.map(({ m, l }) => { const k = `${m.id}/${l.id}`; return `<li><a href="#/aula/${k}"><span>${st.lessons.includes(k) ? ico('check', 'ok') : ''}${esc(l.title)}</span><small>Módulo ${m.n} · ${l.minutes} min ${l.free ? '<span class="badge">Grátis</span>' : '<span class="badge pro">Premium</span>'}</small></a></li>`; }).join('')}</ol></div>`;
    return;
  }
  if (!mid) {
    setMeta('Escola de fotografia com celular');
    const resume = st.resume && findLesson(...st.resume.split('/'));
    const firstOpen = allLessons().find(({ m, l }) => !st.lessons.includes(`${m.id}/${l.id}`));
    const cont = resume || firstOpen;
    const total = lessonCount(); const doneAll = st.lessons.filter((k) => findLesson(...k.split('/'))).length;
    app().innerHTML = `<div class="wrap page"><p class="eyebrow">Mobile Photography School</p><h1>Escola de fotografia com celular</h1><p class="muted">${total} aulas em ${MODULES.length} módulos, do iniciante ao profissional — tudo pensado para quem fotografa com iPhone ou Android, sem câmera profissional. Cada aula tem explicação técnica, fotos reais, diagramas, passo a passo no celular, exercício, desafio e quiz com correção comentada. Aulas marcadas como grátis estão disponíveis no plano Free.</p>
      <div class="card pad resume"><div><small class="eyebrow">${resume ? 'Continue de onde parou' : 'Comece por aqui'}</small><h3>${cont ? esc(cont.l.title) : 'Você concluiu todas as aulas!'}</h3>${cont ? `<p class="muted small">Módulo ${cont.m.n} — ${esc(cont.m.title)} · ${cont.l.minutes} min · ${cont.l.level}</p>` : ''}<div class="bar"><i style="width:${(doneAll / total) * 100}%"></i></div><small>${doneAll}/${total} aulas concluídas</small></div>${cont ? `<a class="btn" href="#/aula/${cont.m.id}/${cont.l.id}">${resume ? 'Continuar' : 'Começar'} ${ico('arrow')}</a>` : ''}</div>
      <div class="grid2 lvl-row">${levelCard(st)}${(() => { const favs = lessonRefs(st.favorites); const hist = lessonRefs(st.history).slice(0, 4); const li = (k) => { const f = findLesson(...k.split('/')); return `<li><a class="link" href="#/aula/${k}">${esc(f.l.title)}</a> <small class="muted">· Módulo ${f.m.n}</small></li>`; }; return `<div class="card pad"><small class="eyebrow">Suas aulas</small>${favs.length ? `<h3 class="h4">Favoritas</h3><ul class="small">${favs.slice(0, 4).map(li).join('')}</ul>` : '<p class="small muted">Toque em “☆ Favoritar aula” em qualquer aula para guardá-la aqui.</p>'}${hist.length ? `<h3 class="h4">Vistas recentemente</h3><ul class="small">${hist.map(li).join('')}</ul>` : ''}${favs.length > 4 || lessonRefs(st.history).length > 4 ? '<p class="small"><a class="link" href="#/perfil">Ver tudo no perfil</a></p>' : ''}</div>`; })()}</div>
      <nav class="chips lvl-filter" aria-label="Aulas por nível">${LAB_LEVELS.map((n) => `<a class="chip" href="#/escola?nivel=${encodeURIComponent(n)}">${n} <small>${allLessons().filter(({ l }) => l.level === n).length}</small></a>`).join('')}<a class="chip" href="#/laboratorio">Laboratório Fotográfico</a></nav>
      ${PRACTICE.length ? `<a class="card pad resume treino-link" href="#/treino"><div><small class="eyebrow">Galeria de treino</small><h3>Pratique com ${PRACTICE.length} paisagens reais</h3><p class="muted small">Grades de composição, recorte para feed e stories, missões com resposta comentada e treino de edição.</p></div><span class="btn ghost">Treinar</span></a>` : ''}
      <div class="grid3">${MODULES.map((m) => { const done = m.lessons.filter((l) => st.lessons.includes(`${m.id}/${l.id}`)).length; const levels = [...new Set(m.lessons.map((l) => l.level))].join(' · '); return `<a class="card pad mod" href="#/escola/${m.id}"><span class="num">${m.n}</span><h3>${esc(m.title)}</h3><p class="muted">${esc(m.desc)}</p><p class="small muted">${m.lessons.length} aulas · ${levels}</p><div class="bar"><i style="width:${(done / m.lessons.length) * 100}%"></i></div><small>${done}/${m.lessons.length} concluídas</small></a>`; }).join('')}</div></div>`;
    return;
  }
  const m = MODULES.find((x) => x.id === mid); if (!m) return notFound();
  setMeta(`Módulo ${m.n} — ${m.title}`);
  const done = m.lessons.filter((l) => st.lessons.includes(`${m.id}/${l.id}`)).length;
  app().innerHTML = `<div class="wrap page"><a class="link" href="#/escola">← Escola</a><p class="eyebrow">Módulo ${m.n}</p><h1>${esc(m.title)}</h1><p class="muted">${esc(m.desc)}</p>
    <div class="bar"><i style="width:${(done / m.lessons.length) * 100}%"></i></div><p class="small muted">${done}/${m.lessons.length} aulas concluídas · ${m.lessons.reduce((a, l) => a + l.minutes, 0)} min de conteúdo ${done === m.lessons.length ? `· <a class="link" href="#/certificado/${m.id}">Certificado</a>` : ''}</p>
    <ol class="lessons">${m.lessons.map((l) => { const k = `${m.id}/${l.id}`; const qs = quizStats(st, k); return `<li><a href="#/aula/${m.id}/${l.id}"><span>${st.lessons.includes(k) ? ico('check', 'ok') : ''}${esc(l.title)}</span><small>${l.minutes} min · ${l.level}${qs.tries.length ? ` · quiz ${pct(qs.best)}` : ''} ${l.free ? '<span class="badge">Grátis</span>' : '<span class="badge pro">Premium</span>'}</small></a></li>`; }).join('')}</ol></div>`;
};

const SECTIONS = [['intro', 'Introdução'], ['tecnica', 'Explicação técnica'], ['conceitos', 'Conceitos fundamentais'], ['fotos', 'Fotos e comparação'], ['diagrama', 'Diagrama'], ['aplicacoes', 'Exemplos de aplicação'], ['celular', 'No seu celular'], ['pro', 'Técnicas profissionais'], ['erros', 'Erros e correções'], ['exercicio', 'Exercício passo a passo'], ['desafio', 'Desafio fotográfico'], ['quiz', 'Quiz'], ['resumo', 'Resumo técnico'], ['material', 'Material complementar'], ['criterios', 'Critérios de conclusão']];

pages.aula = async ([mid, lid]) => {
  const f = findLesson(mid, lid); if (!f) return notFound();
  const { m, l } = f; const key = `${m.id}/${l.id}`; let st = await store.getState();
  setMeta(l.title, l.goal);
  const idx = m.lessons.indexOf(l); const prev = m.lessons[idx - 1]; const next = m.lessons[idx + 1];
  const locked = !l.free && !isPremium();
  const imgs = LESSON_IMAGES[l.id] || [];
  const done = st.lessons.includes(key); const qs = quizStats(st, key);
  const exKey = `exercicio:${key}`; const chKey = `desafio:${key}`;
  const nav = `<nav class="lesson-nav">${prev ? `<a class="btn ghost" href="#/aula/${m.id}/${prev.id}">← ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a class="btn ghost" href="#/aula/${m.id}/${next.id}">${esc(next.title)} ${ico('arrow')}</a>` : `<a class="btn ghost" href="#/escola/${m.id}">Voltar ao módulo</a>`}</nav>`;
  const head = `<a class="link" href="#/escola/${m.id}">← Módulo ${m.n} · ${esc(m.title)}</a><p class="eyebrow">Aula ${idx + 1} de ${m.lessons.length} · ${l.minutes} min · ${l.level} ${l.free ? '<span class="badge">Grátis</span>' : '<span class="badge pro">Premium</span>'}</p><h1>${esc(l.title)}</h1>
    <p class="goal"><b>Objetivo de aprendizagem:</b> ${esc(l.goal)}</p>
    <p><button type="button" class="btn ghost sm" id="lfav" aria-pressed="${st.favorites.includes(AULA + key)}">${st.favorites.includes(AULA + key) ? '★ Aula favorita' : '☆ Favoritar aula'}</button></p>
    ${done ? `<p class="small ok-line">${ico('check', 'ok')}Aula concluída${qs.tries.length ? ` · melhor nota no quiz: ${pct(qs.best)}` : ''}</p>` : ''}
    ${imgs[0] ? photo(imgs[0], { eager: true }) : ''}`;
  const bindLesson = () => {
    $('#lfav')?.addEventListener('click', async () => {
      const ref = AULA + key; const s2 = await store.mutate((s) => { s.favorites = s.favorites.includes(ref) ? s.favorites.filter((x) => x !== ref) : [...s.favorites, ref]; });
      const on = s2.favorites.includes(ref); const b = $('#lfav'); b.textContent = on ? '★ Aula favorita' : '☆ Favoritar aula'; b.setAttribute('aria-pressed', on);
      toast(on ? 'Aula adicionada aos favoritos.' : 'Aula removida dos favoritos.', 'ok');
    });
    // retomar de onde parou e histórico de aulas
    if (st.resume !== key || st.history[0] !== AULA + key) store.mutate((s) => { s.resume = key; s.history = [AULA + key, ...s.history.filter((x) => x !== AULA + key)].slice(0, 60); }).catch(() => {});
  };
  if (locked) {
    app().innerHTML = `<article class="wrap page narrow lesson">${head}
      <h2 class="h3">Introdução</h2>${l.intro.map((p) => `<p>${esc(p)}</p>`).join('')}
      <div class="card pad preview"><h3>O que você vai aprender nesta aula</h3><ul>${l.concepts.map(([t, d]) => `<li><b>${esc(t)}</b> — ${esc(d)}</li>`).join('')}</ul>
        <p class="small muted">A aula completa inclui: ${SECTIONS.slice(1).map(([, n]) => n.toLowerCase()).join(', ')} — com ${l.quiz.length} perguntas comentadas, exercício em ${l.exercise.steps.length} passos e um desafio fotográfico.</p></div>
      ${lockedBox('A aula completa')}${nav}</article>`;
    bindLesson();
    return;
  }
  const sec = (id, title, body) => `<section id="s-${id}" class="ls"><h2 class="h3">${title}</h2>${body}</section>`;
  const rest = imgs.slice(1);
  const photos = rest.length ? `${l.compare ? `<p class="compare-note"><b>Comparação visual:</b> ${esc(l.compare)}</p>` : ''}<div class="photos ${rest.length === 2 ? 'pair' : ''}">${rest.map((i) => photo(i)).join('')}</div>` : (imgs[0] ? '<p class="muted small">A foto real desta aula está no topo da página, com legenda e créditos.</p>' : '<p class="muted small">Esta aula usa o diagrama abaixo como referência visual; ainda não há uma foto real com licença verificada para este tema.</p>');
  const quizHtml = `<form id="quiz" class="quiz-full">${l.quiz.map((qq, qi) => `<fieldset class="card pad qitem" data-answer="${qq.answer}"><legend class="q">${qi + 1}. ${esc(qq.q)}</legend>${qq.options.map((o, oi) => `<label class="opt"><input type="radio" name="q${qi}" value="${oi}" required> <span>${esc(o)}</span></label>`).join('')}<p class="why" hidden></p></fieldset>`).join('')}
    <div class="quiz-actions"><button class="btn" type="submit">Corrigir respostas</button><span class="muted small">Para concluir a aula: ${Math.ceil(PASS_RATIO * l.quiz.length)} de ${l.quiz.length} acertos.</span></div><div id="quiz-result" aria-live="polite"></div></form>
    ${qs.tries.length ? `<p class="small muted">Suas tentativas: ${qs.tries.slice(-5).map((t) => `${t.score}/${t.total} (${new Date(t.at).toLocaleDateString('pt-BR')})`).join(' · ')}</p>` : ''}`;
  const secs = SECTIONS.flatMap((x) => (x[0] === 'pro' && l.evolution ? [x, ['evolucao', 'Antes e agora']] : [x])).concat([['proxima', 'Próxima aula']]);
  const crit = [['Ler a aula e estudar os diagramas e fotos', true], [`Fazer o exercício: ${l.exercise.deliver}`, st.challenges.includes(exKey), exKey], [`Acertar pelo menos ${Math.ceil(PASS_RATIO * l.quiz.length)} de ${l.quiz.length} questões no quiz`, qs.passed || done]];
  app().innerHTML = `<div class="readbar" aria-hidden="true"><i></i></div><article class="wrap page narrow lesson">${head}
    <details class="toc card pad"><summary>Nesta aula (${secs.length} seções)</summary><ol>${secs.map(([id, n]) => `<li><a href="#s-${id}" data-jump="s-${id}">${n}</a></li>`).join('')}</ol></details>
    ${sec('intro', 'Introdução', l.intro.map((p) => `<p>${esc(p)}</p>`).join(''))}
    ${sec('tecnica', 'Explicação técnica', l.technical.map((p) => `<p>${esc(p)}</p>`).join(''))}
    ${sec('conceitos', 'Conceitos fundamentais', `<dl class="concepts">${l.concepts.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>`)}
    ${sec('fotos', 'Fotos e comparação visual', photos)}
    ${sec('diagrama', 'Diagrama', diagram(l.diagram))}
    ${sec('aplicacoes', 'Exemplos de aplicação', `<ul class="checks">${l.applications.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>`)}
    ${sec('celular', 'Configurações no smartphone', `<div class="phone-tips">${l.phone.map(([w, d]) => `<div class="card pad"><b>${esc(w)}</b><p>${esc(d)}</p></div>`).join('')}</div><p class="small muted">Nomes de menus mudam entre marcas e versões do sistema. Veja os <a class="link" href="#/tutoriais">tutoriais por aparelho</a>.</p>`)}
    ${sec('pro', 'Técnicas profissionais', `<ul class="checks">${l.pro.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>`)}
    ${l.evolution ? sec('evolucao', 'Antes e agora: como isso mudou', `<div class="evo">${l.evolution.map((p) => `<p>${esc(p)}</p>`).join('')}</div>`) : ''}
    ${sec('erros', 'Erros frequentes e como corrigir', `<div class="errors">${l.mistakes.map(([e, fix]) => `<div class="card pad err"><p class="e">✗ ${esc(e)}</p><p class="fix">✓ ${esc(fix)}</p></div>`).join('')}</div>`)}
    ${sec('exercicio', 'Exercício passo a passo', `<div class="card pad exercise"><h3>${esc(l.exercise.title)}</h3><ol class="steps">${l.exercise.steps.map((p) => `<li>${esc(p)}</li>`).join('')}</ol><p class="small"><b>Entrega:</b> ${esc(l.exercise.deliver)}.</p><label class="row"><input type="checkbox" id="ex-done" ${st.challenges.includes(exKey) ? 'checked' : ''}> Fiz o exercício</label></div>`)}
    ${sec('desafio', 'Desafio fotográfico', `<div class="card pad challenge"><p>${esc(l.challenge)}</p><label class="row"><input type="checkbox" id="ch-done" ${st.challenges.includes(chKey) ? 'checked' : ''}> Cumpri o desafio</label><div id="uploads"></div></div>`)}
    ${sec('quiz', `Quiz — ${l.quiz.length} questões com respostas comentadas`, quizHtml)}
    ${sec('resumo', 'Resumo técnico', `<div class="card pad"><ul>${l.summary.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>`)}
    ${sec('material', 'Material complementar', `<ul class="res">${l.resources.map(([n, u]) => `<li><a class="link" href="${esc(u)}"${u.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${esc(n)}</a></li>`).join('')}</ul>`)}
    ${sec('proxima', 'Próxima aula', next ? `<a class="card pad next-lesson" href="#/aula/${m.id}/${next.id}"><small class="eyebrow">Aula ${idx + 2} · ${next.minutes} min · ${next.level}</small><h3>${esc(next.title)}</h3><p class="muted">${esc(next.goal)}</p></a>` : `<p>Esta é a última aula do módulo. <a class="link" href="#/certificado/${m.id}">Veja o certificado do módulo</a> ou <a class="link" href="#/escola">escolha o próximo módulo</a>.</p>`)}
    ${sec('criterios', 'Critérios de conclusão', `<ul class="criteria">${crit.map(([t, ok]) => `<li class="${ok ? 'ok' : ''}">${ok ? ico('check', 'ok') : '○ '}${esc(t)}</li>`).join('')}</ul><p class="small muted">${done ? 'Aula concluída.' : 'A aula é marcada como concluída automaticamente quando você atinge a nota mínima no quiz.'}</p>`)}
    ${nav}</article>`;

  bindLesson();
  // barra de progresso de leitura
  const bar = $('.readbar i'); const art = $('.lesson');
  const onScroll = () => { if (!bar.isConnected) return removeEventListener('scroll', onScroll); const r = art.getBoundingClientRect(); const pr = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))); bar.style.width = `${pr * 100}%`; };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  document.querySelectorAll('[data-jump]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); document.getElementById(a.dataset.jump)?.scrollIntoView({ behavior: 'smooth' }); }));
  const toggle = (id, k) => $(id).addEventListener('change', async (e) => { await store.mutate((s) => { s.challenges = e.target.checked ? [...new Set([...s.challenges, k])] : s.challenges.filter((x) => x !== k); }); if (!user()) toast('Progresso salvo neste navegador. Crie uma conta para guardá-lo no seu perfil.'); });
  toggle('#ex-done', exKey); toggle('#ch-done', chKey);

  $('#quiz').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target); let score = 0;
    e.target.querySelectorAll('.qitem').forEach((fs, qi) => {
      const right = Number(fs.dataset.answer); const pick = Number(fd.get(`q${qi}`)); const ok = pick === right; if (ok) score++;
      fs.classList.toggle('right', ok); fs.classList.toggle('wrong', !ok);
      fs.querySelectorAll('.opt').forEach((o) => { const v = Number(o.querySelector('input').value); o.classList.toggle('right', v === right); o.classList.toggle('wrong', v === pick && !ok); });
      const why = fs.querySelector('.why'); why.hidden = false; why.textContent = `${ok ? 'Correto.' : `Resposta certa: “${l.quiz[qi].options[right]}”.`} ${l.quiz[qi].why}`;
    });
    const total = l.quiz.length; const passed = score / total >= PASS_RATIO;
    await store.mutate((s) => { s.quiz = [...(s.quiz || []), { ref: key, score, total, at: Date.now() }]; if (passed && !s.lessons.includes(key)) s.lessons = [...s.lessons, key]; });
    $('#quiz-result').innerHTML = `<div class="card pad ${passed ? 'pass' : 'fail'}"><h3>${score}/${total} acertos (${pct(score / total)})</h3><p>${passed ? `Aula concluída! ${next ? `<a class="link" href="#/aula/${m.id}/${next.id}">Próxima aula: ${esc(next.title)} →</a>` : `<a class="link" href="#/escola/${m.id}">Ver o módulo</a>`}` : `Faltou pouco: é preciso acertar ${Math.ceil(PASS_RATIO * total)}. Releia as explicações acima e tente de novo.`}</p><button type="button" class="btn ghost" id="retry">Refazer o quiz</button></div>`;
    $('#retry').addEventListener('click', () => { e.target.reset(); e.target.querySelectorAll('.qitem, .opt').forEach((x) => x.classList.remove('right', 'wrong')); e.target.querySelectorAll('.why').forEach((w) => { w.hidden = true; }); $('#quiz-result').innerHTML = ''; $('#s-quiz').scrollIntoView({ behavior: 'smooth' }); });
    if (!user()) toast('Nota salva neste navegador. Crie uma conta para guardar seu histórico.');
  });

  // envio de fotos do desafio (somente com servidor e conta)
  const up = $('#uploads');
  if (!store.uploads) { up.innerHTML = '<p class="small muted">O envio de fotos do desafio fica disponível com conta no servidor.</p>'; return; }
  if (!user()) { up.innerHTML = '<p class="small muted"><a class="link" href="#/entrar">Entre na sua conta</a> para enviar a foto do seu desafio.</p>'; return; }
  const renderUploads = async () => {
    let list = []; try { list = await store.uploads.list(key); } catch (err) { up.innerHTML = `<p class="small muted">Não foi possível carregar suas fotos: ${esc(err.message)}</p>`; return; }
    up.innerHTML = `<form id="upf" class="upload"><label class="btn ghost">Enviar foto do desafio<input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" hidden></label><span class="small muted">Até 8 MB. Só você vê suas fotos.</span></form>
      ${list.length ? `<div class="my-photos">${list.map((f) => `<figure><img src="${esc(f.url)}" alt="Sua foto do desafio" loading="lazy"><button type="button" class="link small" data-del="${esc(f.path)}">Apagar</button></figure>`).join('')}</div>` : ''}`;
    up.querySelector('input[type=file]').addEventListener('change', async (e) => { const file = e.target.files[0]; if (!file) return; try { await store.uploads.add(key, file); toast('Foto enviada.', 'ok'); renderUploads(); } catch (err) { toast(err.message, 'err'); } });
    up.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => { try { await store.uploads.remove(b.dataset.del); renderUploads(); } catch (err) { toast(err.message, 'err'); } }));
  };
  renderUploads();
};

pages.certificado = async ([mid]) => {
  const m = MODULES.find((x) => x.id === mid); if (!m) return notFound();
  const st = await store.getState(); const u = user();
  const complete = m.lessons.every((l) => st.lessons.includes(`${m.id}/${l.id}`));
  setMeta(`Certificado — ${m.title}`);
  const bests = m.lessons.map((l) => quizStats(st, `${m.id}/${l.id}`)).filter((s) => s.tries.length).map((s) => s.best);
  const avg = bests.length ? bests.reduce((a, b) => a + b, 0) / bests.length : null;
  const code = (() => { let h = 0; for (const ch of `${u?.id}|${m.id}`) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0; return `CA-${m.n}-${h.toString(36).toUpperCase().padStart(7, '0')}`; })();
  let body;
  if (!u) body = '<p class="empty">Entre na sua conta para emitir certificados.</p><a class="btn" href="#/entrar">Entrar</a>';
  else if (!isPremium()) body = lockedBox('O certificado');
  else if (!complete) body = `<p class="empty">Conclua todas as aulas do módulo para emitir o certificado (${m.lessons.filter((l) => st.lessons.includes(`${m.id}/${l.id}`)).length}/${m.lessons.length}).</p>`;
  else body = `<div class="cert"><p class="eyebrow">Camera Academy</p><h2>Certificado de conclusão</h2><p>Certificamos que <b>${esc(u.name)}</b> concluiu o módulo <b>${m.n} — ${esc(m.title)}</b>, com ${m.lessons.length} aulas e ${m.lessons.reduce((a, l) => a + l.minutes, 0)} minutos de conteúdo${avg != null ? `, com média de ${pct(avg)} nos quizzes` : ''}.</p><p class="small">Conteúdos: ${m.lessons.map((l) => esc(l.title)).join(' · ')}.</p><p class="muted">Emitido em ${new Date().toLocaleDateString('pt-BR')} · Código ${code}</p></div><button class="btn" onclick="print()">Imprimir / salvar PDF</button>`;
  app().innerHTML = `<div class="wrap page narrow"><a class="link" href="#/escola/${m.id}">← ${esc(m.title)}</a><h1>Certificado</h1>${body}</div>`;
};

// --------------------------------------------------------------------- lab
pages.lab = async ([tid]) => {
  if (!tid) {
    setMeta('Camera Lab');
    app().innerHTML = `<div class="wrap page"><p class="eyebrow">Camera Lab</p><h1>Ferramentas interativas</h1>
      <p class="muted">Cada ferramenta indica se é <b>simulação didática</b> ou <b>cálculo técnico real</b>. Para praticar com o celular na mão, use o <a class="link" href="#/laboratorio">Laboratório Fotográfico</a>: ${LAB_CHALLENGES.length} desafios guiados com critérios de avaliação.</p>
      <div class="grid3">${TOOLS.map((t) => `<a class="card pad" href="#/lab/${t.id}"><small class="eyebrow">${t.kind === 'sim' ? 'Simulação didática' : t.kind === 'calc' ? 'Cálculo técnico' : 'Ferramenta'}</small><h3>${esc(t.title)}</h3><p class="muted">${esc(t.desc)}</p>${t.free ? '<span class="badge">Grátis</span>' : '<span class="badge pro">Premium</span>'}</a>`).join('')}</div></div>`;
    return;
  }
  const t = TOOLS.find((x) => x.id === tid); if (!t) return notFound();
  setMeta(t.title);
  app().innerHTML = `<div class="wrap page"><a class="link" href="#/lab">← Camera Lab</a><h1>${esc(t.title)}</h1><p class="muted">${esc(t.desc)}</p><div class="card pad" id="tool"></div></div>`;
  if (!t.free && !isPremium()) { $('#tool').innerHTML = lockedBox('Esta ferramenta profissional'); return; }
  mountTool(t.id, $('#tool'), { glossary: GLOSSARY });
};


// ------------------------------------------------------ laboratório fotográfico
pages.laboratorio = async ([id]) => {
  const st = await store.getState();
  const doneKey = (cid) => `lab:${cid}`;
  const done = (cid) => st.challenges.includes(doneKey(cid));
  const total = LAB_CHALLENGES.length; const nDone = LAB_CHALLENGES.filter((c) => done(c.id)).length;
  if (!id) {
    setMeta('Laboratório Fotográfico', 'Dez desafios práticos guiados, com objetivo, instruções, configurações, critérios de avaliação e resultado esperado.');
    app().innerHTML = `<div class="wrap page"><p class="eyebrow">Laboratório Fotográfico</p><h1>Desafios práticos guiados</h1>
      <p class="muted">${total} desafios, do iniciante ao profissional. Cada um tem objetivo, instruções, configurações sugeridas, critérios para você avaliar a própria foto e o resultado esperado. ${user() ? '' : 'Sem conta, o progresso fica salvo apenas neste navegador.'}</p>
      <div class="card pad resume"><div><small class="eyebrow">Seu progresso</small><h3>${nDone}/${total} desafios concluídos</h3><div class="bar"><i style="width:${(nDone / total) * 100}%"></i></div></div><a class="btn ghost" href="#/lab">Simuladores do Camera Lab</a></div>
      ${LAB_LEVELS.map((lv) => { const list = LAB_CHALLENGES.filter((c) => c.level === lv); return list.length ? `<h2 class="h3">${lv}</h2><div class="grid2">${list.map((c) => `<a class="card pad labc ${done(c.id) ? 'done' : ''}" href="#/laboratorio/${c.id}"><small class="eyebrow">${c.level} · ~${c.minutes} min ${c.free ? '<span class="badge">Grátis</span>' : '<span class="badge pro">Premium</span>'}</small><h3>${done(c.id) ? ico('check', 'ok') : ''}${esc(c.title)}</h3><p class="muted">${esc(c.objective)}</p></a>`).join('')}</div>` : ''; }).join('')}
    </div>`;
    return;
  }
  const i = LAB_CHALLENGES.findIndex((c) => c.id === id); if (i < 0) return notFound('Desafio não encontrado no laboratório.');
  const c = LAB_CHALLENGES[i]; const prev = LAB_CHALLENGES[i - 1]; const next = LAB_CHALLENGES[i + 1];
  setMeta(`${c.title} — Laboratório Fotográfico`, c.objective);
  const locked = !c.free && !isPremium();
  const ckKey = `ca.lab.${c.id}`; const checked = new Set(JSON.parse(localStorage.getItem(ckKey) || '[]'));
  const nav = `<nav class="lesson-nav">${prev ? `<a class="btn ghost" href="#/laboratorio/${prev.id}">← ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a class="btn ghost" href="#/laboratorio/${next.id}">${esc(next.title)} ${ico('arrow')}</a>` : '<a class="btn ghost" href="#/laboratorio">Todos os desafios</a>'}</nav>`;
  const headHtml = `<a class="link" href="#/laboratorio">← Laboratório Fotográfico</a><p class="eyebrow">Desafio ${i + 1} de ${total} · Dificuldade: ${c.level} · ~${c.minutes} min ${c.free ? '<span class="badge">Grátis</span>' : '<span class="badge pro">Premium</span>'}</p><h1>${esc(c.title)}</h1>
    <section class="ls"><h2 class="h3">Objetivo</h2><p>${esc(c.objective)}</p></section>`;
  if (locked) { app().innerHTML = `<article class="wrap page narrow lesson">${headHtml}${lockedBox('Este desafio')}${nav}</article>`; return; }
  app().innerHTML = `<article class="wrap page narrow lesson labd">${headHtml}
    <section class="ls"><h2 class="h3">Instruções</h2><ol class="steps">${c.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></section>
    <section class="ls"><h2 class="h3">Configurações sugeridas</h2><table class="spec"><tbody>${c.settings.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table><p class="small muted">Pontos de partida: ajuste conforme o seu aparelho e a luz do momento. Veja os recursos do seu modelo em <a class="link" href="#/celulares">Seu celular</a>.</p></section>
    <section class="ls"><h2 class="h3">Dificuldade</h2><div class="lvl-steps">${LAB_LEVELS.map((n) => `<span class="${n === c.level ? 'on' : ''}">${n}</span>`).join('')}</div></section>
    <section class="ls"><h2 class="h3">Critérios de avaliação</h2><p class="small muted">Confira a sua foto e marque cada critério atendido.</p><div class="card pad lab-crit">${c.criteria.map((x, k) => `<label class="row"><input type="checkbox" data-k="${k}" ${checked.has(k) ? 'checked' : ''}> ${esc(x)}</label>`).join('')}</div></section>
    <section class="ls"><h2 class="h3">Resultado esperado</h2><div class="card pad"><p>${esc(c.result)}</p></div></section>
    <section class="ls"><h2 class="h3">Para se preparar</h2><ul class="res"><li><a class="link" href="${esc(c.lesson[1])}">Aula: ${esc(c.lesson[0])}</a></li><li><a class="link" href="${esc(c.tool[1])}">${esc(c.tool[0])}</a></li></ul></section>
    <div class="card pad"><button class="btn ${done(c.id) ? 'ghost' : ''}" id="lab-done">${done(c.id) ? `${ico('check')} Concluído — desmarcar` : 'Marcar desafio como concluído'}</button> <span class="small muted" id="lab-hint"></span></div>
    ${nav}</article>`;
  const boxes = [...app().querySelectorAll('.lab-crit input')];
  const hint = () => { const n = boxes.filter((b) => b.checked).length; $('#lab-hint').textContent = done(c.id) ? '' : n < boxes.length ? `${n}/${boxes.length} critérios marcados. Marque todos para concluir.` : 'Todos os critérios atendidos.'; };
  boxes.forEach((b) => b.addEventListener('change', () => { b.checked ? checked.add(+b.dataset.k) : checked.delete(+b.dataset.k); localStorage.setItem(ckKey, JSON.stringify([...checked])); hint(); }));
  hint();
  $('#lab-done').addEventListener('click', async () => {
    const isDone = done(c.id);
    if (!isDone && boxes.some((b) => !b.checked)) { toast('Marque todos os critérios de avaliação antes de concluir.', 'err'); return; }
    await store.mutate((s) => { const k = doneKey(c.id); s.challenges = isDone ? s.challenges.filter((x) => x !== k) : [...new Set([...s.challenges, k])]; });
    if (!isDone) toast(next ? 'Desafio concluído! Siga para o próximo.' : 'Você concluiu o laboratório!', 'ok');
    if (!user()) toast('Progresso salvo neste navegador. Crie uma conta para guardá-lo no seu perfil.');
    route();
  });
};

// -------------------------------------------------------------- galeria de treino
let teardown = null; // limpeza da página atual (ex.: cena 3D da galeria)
pages.treino = async ([id], qs) => {
  const st = await store.getState();
  const doneKey = (pid) => `treino:${pid}`;
  const doneSet = new Set(PRACTICE.filter((p) => st.challenges.includes(doneKey(p.id))).map((p) => p.id));
  document.body.classList.add('zest');
  const cardFly = (e) => { // cartões abrem o treino com a foto voando
    const a = e.target.closest('.zcard'); if (!a) return;
    const im = a.querySelector('.zcard-img'); setFlyer({ id: a.dataset.id, rect: im.getBoundingClientRect() });
  };
  if (!id) {
    setMeta('Galeria de treino', 'Caminhe por uma galeria 3D com fotos reais de paisagens e treine composição, luz, recorte e edição no celular.');
    document.body.classList.add('zg');
    app().innerHTML = `<div class="zroot vroot">${galleryShell(PRACTICE, doneSet)}</div>`;
    const root = $('.zroot');
    root.addEventListener('click', cardFly);
    let g = null, alive = true;
    teardown = () => { alive = false; g?.destroy(); document.body.classList.remove('zg'); };
    g = await mountGallery(root, PRACTICE, {
      focusId: qs.get('foco'), startList: qs.get('lista') === '1', doneSet,
      onOpen: (p, rect) => { setFlyer({ id: p.id, rect }); location.hash = `#/treino/${p.id}`; },
    });
    if (!alive) g.destroy();
    return;
  }
  const i = PRACTICE.findIndex((x) => x.id === id); if (i < 0) { document.body.classList.remove('zest'); return notFound(); }
  const p = PRACTICE[i];
  setMeta(p.title, p.alt);
  app().innerHTML = `<div class="zroot zpaper-page">${zestNav(doneSet.size, PRACTICE.length, p.id)}<section class="zpage" id="practice"></section></div>`;
  $('.zroot').addEventListener('click', cardFly);
  mountPractice($('#practice'), p, { items: PRACTICE, index: i, done: doneSet.has(p.id), onDone: async (v) => {
    await store.mutate((s) => { const k = doneKey(p.id); s.challenges = v ? [...new Set([...s.challenges, k])] : s.challenges.filter((x) => x !== k); });
    v ? doneSet.add(p.id) : doneSet.delete(p.id);
    const c = $('.zcount'); if (c) c.textContent = `${doneSet.size}/${PRACTICE.length} feitos`;
    if (!user()) toast('Progresso salvo neste navegador. Crie uma conta para guardá-lo no seu perfil.');
  } });
};

// -------------------------------------------------------------- comparador
pages.comparar = async (_p, qs) => {
  setMeta('Comparador de câmeras');
  const max = isPremium() ? 3 : 2;
  let ids = (qs.get('ids') || '').split(',').filter((id) => deviceById(id)).slice(0, max);
  const opts = (sel) => `<option value="">— escolher —</option>${MANUFACTURERS.filter((m) => DEVICES.some((d) => d.brand === m.id)).map((m) => `<optgroup label="${esc(m.name)}">${DEVICES.filter((d) => d.brand === m.id).map((d) => `<option value="${d.id}" ${d.id === sel ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</optgroup>`).join('')}`;
  const ds = ids.map(deviceById);
  const fmt = (c) => (c ? `${c.mp != null ? c.mp + ' MP' : 'MP ' + NC}${c.aperture ? ' · ' + esc(c.aperture) : ''}${c.zoom ? ' · ' + esc(c.zoom) : ''}` : '<span class="muted">Não possui</span>');
  const rows = [
    ['Imagem', (d) => { const i = imagesFor(d.id).find((x) => x.kind === 'traseira'); return i ? `<img class="cmpimg" src="${esc(i.url)}" alt="${esc(i.alt || d.name)}">` : '<span class="muted small">Imagem indisponível</span>'; }],
    ['Ano', (d) => d.year ?? NC], ['Sensor principal', (d) => fmt(d.cameras.main)], ['Ultra-angular', (d) => fmt(d.cameras.ultrawide)],
    ['Teleobjetiva', (d) => (d.cameras.tele?.length ? d.cameras.tele.map(fmt).join('<br>') : '<span class="muted">Não possui</span>')],
    ['Câmera frontal', (d) => fmt(d.cameras.front)],
    ['Estabilização óptica (principal)', (d) => (d.cameras.main.ois ? 'Sim' : NC)],
    ['Zoom óptico', (d) => (d.cameras.tele?.length ? d.cameras.tele.map((t) => esc(t.zoom)).join(', ') : 'Não possui')],
    ['Fotografia noturna', (d) => esc(d.photo.concat(d.software).filter((x) => /noite|night|nightography/i.test(x)).join('; ') || 'Sem modo noturno dedicado informado')],
    ['Vídeo', (d) => esc(d.video.join('; ') || '—')], ['Recursos especiais', (d) => esc(d.software.join('; ') || '—')],
  ];
  app().innerHTML = `<div class="wrap page"><p class="eyebrow">Smartphone Comparison</p><h1>Comparador de câmeras</h1>
    <p class="muted">Compare até ${max} aparelhos ${isPremium() ? '' : '(3 aparelhos no Premium)'}. Não atribuímos notas nem vencedores: comparamos apenas especificações.</p>
    <div class="cmpsel">${Array.from({ length: max }, (_, i) => `<label>Aparelho ${i + 1}<select data-i="${i}">${opts(ids[i])}</select></label>`).join('')}</div>
    ${ds.length ? `<div class="tablewrap"><table class="spec cmp"><thead><tr><th></th>${ds.map((d) => `<th><a class="link" href="#/celular/${d.id}">${esc(d.name)}</a></th>`).join('')}</tr></thead><tbody>${rows.map(([k, f]) => `<tr><th>${k}</th>${ds.map((d) => `<td>${f(d)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="muted small">Teleobjetivas com mesmo fator de zoom podem ter sensores muito diferentes; consulte as fichas completas.</p>` : '<p class="empty">Escolha pelo menos um aparelho para começar.</p>'}</div>`;
  app().querySelectorAll('.cmpsel select').forEach((s) => s.addEventListener('change', () => {
    const v = [...app().querySelectorAll('.cmpsel select')].map((x) => x.value).filter(Boolean);
    location.hash = `#/comparar?ids=${[...new Set(v)].join(',')}`;
  }));
};

// --------------------------------------------------------------- desafios
pages.desafios = async () => {
  setMeta('Desafios fotográficos');
  const st = await store.getState();
  const stats = progressStats(st);
  app().innerHTML = `<div class="wrap page"><p class="eyebrow">Creative Challenges</p><h1>Desafios fotográficos</h1>
    <p class="muted">${stats.challenges}/${CHALLENGES.length} concluídos. ${user() ? '' : 'Sem conta, o progresso fica salvo apenas neste navegador.'}</p>
    <div class="ach">${ACHIEVEMENTS.map((a) => `<span class="badge ${a.test(stats) ? 'got' : 'alt'}">${a.test(stats) ? ico('check') : ico('lock')} ${esc(a.title)}</span>`).join('')}</div>
    <div class="grid2">${CHALLENGES.map((c) => { const done = st.challenges.includes(c.id); const locked = !c.free && !isPremium(); return `<div class="card pad chal">
      <canvas class="ex" data-ex="${c.example}" width="320" height="180" aria-label="Exemplo visual ilustrativo: ${esc(c.title)}"></canvas>
      <small class="eyebrow">${c.level} ${c.free ? '' : '· Premium'}</small><h3>${esc(c.title)}</h3><p>${esc(c.desc)}</p>
      ${locked ? `<p class="muted"><a class="link" href="#/planos">Disponível no Premium</a></p>` : `<p><b>Objetivo:</b> ${esc(c.goal)}</p><ol>${c.guide.map((g) => `<li>${esc(g)}</li>`).join('')}</ol>
      <button class="btn ${done ? 'ghost' : ''}" data-ch="${c.id}">${done ? `${ico('check')} Concluído` : 'Marcar como concluído'}</button>`}</div>`; }).join('')}</div>
    <p class="muted small">Os exemplos visuais são ilustrações esquemáticas geradas em código, não fotografias.</p></div>`;
  app().querySelectorAll('canvas.ex').forEach(drawExample);
  app().querySelectorAll('[data-ch]').forEach((b) => b.addEventListener('click', async () => {
    const id = b.dataset.ch; await store.mutate((s) => { s.challenges = s.challenges.includes(id) ? s.challenges.filter((x) => x !== id) : [...s.challenges, id]; }); route();
  }));
};

function drawExample(c) {
  const x = c.getContext('2d'); const w = c.width, h = c.height; const k = c.dataset.ex;
  const bg = { contraluz: ['#f7b267', '#5b2a86'], noturna: ['#0b1028', '#1b2a5a'], minimal: ['#dfe6ee', '#c8d3df'], sombras: ['#e8d9c4', '#cdb89b'] }[k] || ['#2b6fd6', '#9ec2f0'];
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, bg[0]); g.addColorStop(1, bg[1]); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = '#111827';
  if (k === 'tercos') { x.fillRect(0, h * 0.67, w, h); x.beginPath(); x.arc(w / 3, h * 0.67 - 14, 14, 0, 7); x.fill(); }
  if (k === 'minimal') { x.beginPath(); x.arc(w * 0.72, h * 0.62, 6, 0, 7); x.fill(); }
  if (k === 'contraluz') { x.fillStyle = '#fff3c4'; x.beginPath(); x.arc(w * 0.5, h * 0.55, 26, 0, 7); x.fill(); x.fillStyle = '#120a1c'; x.fillRect(w * 0.47, h * 0.42, 18, 70); x.beginPath(); x.arc(w * 0.5, h * 0.38, 12, 0, 7); x.fill(); x.fillRect(0, h * 0.82, w, h); }
  if (k === 'retrato') { x.fillStyle = '#f2d4b7'; x.beginPath(); x.arc(w * 0.55, h * 0.45, 30, 0, 7); x.fill(); x.fillStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.arc(w * 0.55, h * 0.45, 30, -Math.PI / 2, Math.PI / 2); x.fill(); x.fillStyle = '#fff'; x.fillRect(0, 0, 18, h); }
  if (k === 'noturna') { for (let i = 0; i < 9; i++) { x.fillStyle = '#ffd27a'; x.fillRect(20 + i * 33, h * 0.5 + (i % 3) * 12, 14, 40); } x.fillStyle = '#ffd27a55'; x.fillRect(0, h * 0.86, w, 4); }
  if (k === 'reflexos') { x.fillRect(w * 0.2, h * 0.2, 40, h * 0.3); x.fillStyle = '#11182766'; x.fillRect(w * 0.2, h * 0.5, 40, h * 0.3); x.fillStyle = '#ffffff44'; x.fillRect(0, h * 0.5, w, 1); }
  if (k === 'sombras') { x.fillStyle = '#00000055'; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(i * 50, 0); x.lineTo(i * 50 + 22, 0); x.lineTo(i * 50 + 80, h); x.lineTo(i * 50 + 58, h); x.fill(); } }
  if (k === 'perspectiva') { x.fillStyle = '#1f2937'; x.beginPath(); x.moveTo(w * 0.1, h); x.lineTo(w * 0.45, 0); x.lineTo(w * 0.55, 0); x.lineTo(w * 0.9, h); x.fill(); }
}

// ------------------------------------------------------------------ planos
pages.planos = async () => {
  setMeta('Planos', `Plano Free e Premium da Camera Academy. Premium: ${brl(CONFIG.PREMIUM_PRICE_CENTS)} via PIX.`);
  const u = user(); const prem = isPremium();
  const payments = u ? await store.listPayments().catch(() => []) : [];
  const statusLabel = { pending: 'Aguardando confirmação', confirmed: 'Confirmado', rejected: 'Não confirmado', expired: 'Expirado' };
  app().innerHTML = `<div class="wrap page"><p class="eyebrow">Planos</p><h1>Escolha como aprender</h1>
    <p class="muted">O plano Free tem valor real e não expira. O Premium amplia a escola e as ferramentas.</p>
    <div class="plans">
      <div class="card pad plan"><h2>Free</h2><p class="price">R$ 0</p><ul>${['Cadastro gratuito', 'Biblioteca de smartphones completa', 'Informações básicas e compatibilidade de aparelhos', 'Tutoriais introdutórios', 'Cursos selecionados', 'Glossário', 'Ferramentas essenciais', 'Desafios básicos', 'Progresso de aprendizagem'].map((x) => `<li>${ico('check')} ${x}</li>`).join('')}</ul>${u ? '<span class="badge">Seu plano atual</span>' : '<a class="btn ghost" href="#/cadastro">Criar conta grátis</a>'}</div>
      <div class="card pad plan pro"><h2>Premium</h2><p class="price">${brl(CONFIG.PREMIUM_PRICE_CENTS)}${CONFIG.PREMIUM_PERIOD_DAYS === 30 ? '<small>/mês</small>' : ''}</p><p class="muted small">Pagamento via PIX · ${CONFIG.PREMIUM_PERIOD_DAYS ? `cada pagamento libera ${CONFIG.PREMIUM_PERIOD_DAYS} dias de acesso; para continuar, pague de novo antes do fim do prazo` : 'acesso vitalício'}</p>
        <ul>${['Tudo do plano Free', 'Todos os cursos e aulas', 'Conteúdos avançados', 'Tutoriais avançados (RAW, modo Pro, noite, vídeo)', 'Ferramentas profissionais (calculadora de profundidade de campo)', 'Comparação avançada de 3 aparelhos', 'Cursos completos de edição', 'Trilhas especiais', 'Certificados de conclusão', 'Conteúdos exclusivos'].map((x) => `<li>${ico('check')} ${x}</li>`).join('')}</ul>
        ${prem ? `<span class="badge got">Premium ativo${u.premiumUntil ? ` até ${new Date(u.premiumUntil).toLocaleDateString('pt-BR')}` : ' · vitalício'}</span>` : '<button class="btn lg" id="subscribe">Assinar Premium</button>'}</div>
    </div>
    <div id="checkout" ${prem ? 'hidden' : ''}></div>
    ${payments.length ? `<div class="card pad"><h3>Seus pagamentos</h3><table class="spec"><thead><tr><th>Data</th><th>Forma</th><th>Valor</th><th>Situação</th></tr></thead><tbody>${payments.map((p) => `<tr><td>${new Date(p.created_at).toLocaleString('pt-BR')}</td><td>${p.method === 'pix_provider' ? 'PIX (QR Code)' : 'PIX (chave)'}</td><td>${brl(p.amount_cents)}</td><td><span class="badge ${p.status === 'confirmed' ? 'got' : 'alt'}">${statusLabel[p.status] || esc(p.status)}</span></td></tr>`).join('')}</tbody></table></div>` : ''}
  </div>`;
  $('#subscribe')?.addEventListener('click', () => {
    if (!user()) { sessionStorage.setItem('ca.after', '#/planos'); toast('Entre ou crie sua conta para assinar.'); location.hash = '#/entrar'; return; }
    renderCheckout(); $('#checkout').scrollIntoView({ behavior: 'smooth' });
  });
  if (sessionStorage.getItem('ca.openCheckout') && u && !prem) { sessionStorage.removeItem('ca.openCheckout'); renderCheckout(); }
};

function renderCheckout() {
  const box = $('#checkout'); const local = store.mode === 'local';
  box.innerHTML = `<div class="card pad checkout"><h2 class="h3">Pagamento via PIX — ${brl(CONFIG.PREMIUM_PRICE_CENTS)}</h2>
    <p class="note"><b>Importante:</b> o Premium é liberado somente depois que o pagamento for confirmado. Copiar a chave ou clicar em pagar não ativa o plano.</p>
    ${local ? '<p class="note warn"><b>Este ambiente ainda não está conectado ao servidor de pagamentos.</b> Não é possível registrar nem confirmar pagamentos aqui. Não faça um PIX até a confirmação estar disponível.</p>' : ''}
    <div class="two">
      <div class="pix"><h3>QR Code PIX</h3><div id="qr"><p class="muted small">O QR Code é gerado pelo provedor de pagamentos e confirmado automaticamente.</p><button class="btn ghost" id="gen-qr" ${local ? 'disabled' : ''}>Gerar QR Code</button></div></div>
      <div class="pix"><h3>Chave PIX</h3><p class="muted small">Pague ${brl(CONFIG.PREMIUM_PRICE_CENTS)} para a chave abaixo no app do seu banco.</p>
        <div class="key"><code id="pix-key">${esc(CONFIG.PIX_KEY)}</code><button class="btn sm" id="copy-key">${ico('copy')} Copiar chave</button></div>
        <label class="small">Nome de quem pagou ou ID da transação (ajuda na conferência)<input class="input" id="pix-note" maxlength="120"></label>
        <button class="btn" id="paid" ${local ? 'disabled' : ''}>Já fiz o PIX — enviar para confirmação</button>
        <p class="muted small">Pagamentos pela chave são conferidos manualmente no extrato antes da liberação.</p></div>
    </div><p id="pay-msg" role="status" aria-live="polite"></p></div>`;
  $('#copy-key').addEventListener('click', () => copy(CONFIG.PIX_KEY));
  $('#paid').addEventListener('click', async () => {
    try { await store.createPaymentRequest({ note: $('#pix-note').value.trim() }); toast('Pedido enviado. Aguardando confirmação.', 'ok'); sessionStorage.setItem('ca.openCheckout', ''); route(); }
    catch (e) { $('#pay-msg').textContent = e.message; }
  });
  $('#gen-qr').addEventListener('click', async () => {
    const qr = $('#qr'); qr.innerHTML = '<p class="muted">Gerando cobrança…</p>';
    try {
      const r = await store.createPixCharge();
      if (!r.configured) { qr.innerHTML = '<p class="note">QR Code automático indisponível: o provedor de pagamentos ainda não foi configurado. Use a chave PIX ao lado.</p>'; return; }
      qr.innerHTML = `${r.qr_code_base64 ? `<img class="qrimg" src="data:image/png;base64,${esc(r.qr_code_base64)}" alt="QR Code PIX de ${brl(r.amount_cents)}">` : ''}
        ${r.qr_code ? `<p class="small">PIX copia e cola:</p><div class="key"><code class="wrapcode">${esc(r.qr_code)}</code><button class="btn sm" id="copy-qr">${ico('copy')} Copiar</button></div>` : ''}
        <p class="muted small" id="qr-status">Aguardando confirmação do provedor…</p>`;
      $('#copy-qr')?.addEventListener('click', () => copy(r.qr_code));
      let n = 0; const poll = setInterval(async () => {
        n++; await store.refreshUser?.();
        if (isPremium()) { clearInterval(poll); toast('Pagamento confirmado! Premium ativo.', 'ok'); route(); }
        if (n > 120 || !document.body.contains(qr)) clearInterval(poll);
      }, 5000);
    } catch (e) { qr.innerHTML = `<p class="note warn">${esc(e.message)}</p>`; }
  });
}

// ----------------------------------------------------------- autenticação
function authPage(kind) {
  const t = { entrar: 'Entrar', cadastro: 'Criar conta', recuperar: 'Recuperar senha' }[kind];
  setMeta(t);
  const local = store.mode === 'local';
  app().innerHTML = `<div class="wrap page auth"><div class="card pad"><h1>${t}</h1>
    ${local ? '<p class="note">Modo local: sua conta e seu progresso ficam salvos apenas neste navegador. Para contas reais com recuperação por e-mail, o servidor (Supabase) precisa estar configurado.</p>' : ''}
    <form id="auth" novalidate>
      ${kind === 'cadastro' ? '<label>Nome<input class="input" name="name" autocomplete="name" required></label>' : ''}
      <label>E-mail<input class="input" name="email" type="email" autocomplete="email" required></label>
      ${kind !== 'recuperar' ? `<label>Senha<input class="input" name="password" type="password" minlength="8" autocomplete="${kind === 'cadastro' ? 'new-password' : 'current-password'}" required></label>` : ''}
      <button class="btn lg">${t}</button><p id="auth-msg" role="alert" class="msg"></p></form>
    <p class="small">${kind === 'entrar' ? '<a class="link" href="#/cadastro">Criar conta</a> · <a class="link" href="#/recuperar">Esqueci minha senha</a>' : '<a class="link" href="#/entrar">Já tenho conta</a>'}</p></div></div>`;
  $('#auth').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = new FormData(e.target); const msg = $('#auth-msg'); msg.textContent = '';
    const email = String(f.get('email') || '').trim(); const password = String(f.get('password') || '');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.textContent = 'Informe um e-mail válido.'; return; }
    try {
      if (kind === 'cadastro') {
        if (password.length < 8) { msg.textContent = 'A senha precisa ter pelo menos 8 caracteres.'; return; }
        const r = await store.signUp(email, password, String(f.get('name') || ''));
        if (r.needsConfirmation) { msg.className = 'msg ok'; msg.textContent = 'Conta criada. Confirme pelo link enviado ao seu e-mail.'; return; }
      } else if (kind === 'entrar') await store.signIn(email, password);
      else { await store.resetPassword(email); msg.className = 'msg ok'; msg.textContent = 'Se houver uma conta com este e-mail, enviamos um link de recuperação.'; return; }
      const after = sessionStorage.getItem('ca.after'); sessionStorage.removeItem('ca.after');
      if (after === '#/planos') sessionStorage.setItem('ca.openCheckout', '1');
      location.hash = after || '#/perfil';
    } catch (err) { msg.textContent = err.message; }
  });
}
pages.entrar = () => authPage('entrar');
pages.cadastro = () => authPage('cadastro');
pages.recuperar = () => authPage('recuperar');

pages.perfil = async () => {
  const u = user(); if (!u) { sessionStorage.setItem('ca.after', '#/perfil'); location.hash = '#/entrar'; return; }
  setMeta('Meu perfil');
  const st = await store.getState();
  const recovering = /type=recovery/.test(location.href);
  const stats = progressStats(st);
  app().innerHTML = `<div class="wrap page"><p class="eyebrow">Perfil</p><h1>Olá, ${esc(u.name)}</h1>
    <p class="muted">${esc(u.email)} · Plano <b>${u.plan === 'premium' ? 'Premium' : 'Free'}</b> ${store.mode === 'local' ? '· conta local neste navegador' : ''} ${u.isAdmin ? '· <a class="link" href="#/admin">Painel administrativo</a>' : ''}</p>
    <div class="grid2">
      <form class="card pad" id="prof"><h3>Dados e preferências</h3>
        <label>Nome<input class="input" name="name" value="${esc(u.name)}"></label>
        <label>Smartphone principal<select class="input" name="mainDevice"><option value="">— nenhum —</option>${DEVICES.map((d) => `<option value="${d.id}" ${u.mainDevice === d.id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select></label>
        <label>Nível de experiência<select class="input" name="level">${LAB_LEVELS.map((l) => `<option ${u.prefs?.level === l ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label class="row"><input type="checkbox" name="reduceMotion" ${u.prefs?.reduceMotion ? 'checked' : ''}> Reduzir animações</label>
        <button class="btn">Salvar</button></form>
      <div class="card pad"><h3>Progresso</h3><p>${stats.lessons}/${lessonCount()} aulas · ${stats.challenges}/${CHALLENGES.length} desafios</p><div class="bar"><i style="width:${(stats.lessons / lessonCount()) * 100}%"></i></div>
        <div class="ach">${ACHIEVEMENTS.map((a) => `<span class="badge ${a.test(stats) ? 'got' : 'alt'}">${esc(a.title)}</span>`).join('')}</div>
        <h3>Desempenho nos quizzes</h3>${(() => { const q = st.quiz || []; if (!q.length) return '<p class="muted small">Faça o quiz no fim de cada aula para acompanhar sua evolução.</p>'; const avg = q.reduce((a, t) => a + t.score / t.total, 0) / q.length; return `<p class="small">${q.length} tentativas · média ${pct(avg)} · ${new Set(q.filter((t) => t.score / t.total >= PASS_RATIO).map((t) => t.ref)).size} aulas aprovadas</p><ul class="small">${q.slice(-6).reverse().map((t) => { const f = findLesson(...t.ref.split('/')); return f ? `<li><a class="link" href="#/aula/${t.ref}">${esc(f.l.title)}</a> — ${t.score}/${t.total} · ${new Date(t.at).toLocaleDateString('pt-BR')}</li>` : ''; }).join('')}</ul>`; })()}
        ${st.resume && findLesson(...st.resume.split('/')) ? `<p><a class="btn ghost wrapbtn" href="#/aula/${st.resume}">Continuar: ${esc(findLesson(...st.resume.split('/')).l.title)}</a></p>` : ''}
        <h3>Certificados</h3>${stats.modulesDone.length ? stats.modulesDone.map((id) => `<a class="link" href="#/certificado/${id}">${esc(MODULES.find((m) => m.id === id).title)}</a>`).join('<br>') : '<p class="muted small">Conclua um módulo inteiro para emitir certificado (Premium).</p>'}</div>
      ${recovering && store.updatePassword ? '<form class="card pad" id="newpass"><h3>Definir nova senha</h3><input class="input" type="password" name="p" minlength="8" autocomplete="new-password"><button class="btn">Salvar senha</button></form>' : ''}
      ${levelCard(st)}
      <div class="card pad"><h3>Aulas favoritas</h3>${lessonRefs(st.favorites).length ? `<ul>${lessonRefs(st.favorites).map((k) => { const f = findLesson(...k.split('/')); return `<li><a class="link" href="#/aula/${k}">${esc(f.l.title)}</a> <small class="muted">· Módulo ${f.m.n}</small></li>`; }).join('')}</ul>` : '<p class="muted small">Favorite aulas pelo botão “☆ Favoritar aula”.</p>'}</div>
      <div class="card pad"><h3>Histórico de aulas</h3>${lessonRefs(st.history).length ? `<ul>${lessonRefs(st.history).slice(0, 12).map((k) => { const f = findLesson(...k.split('/')); return `<li><a class="link" href="#/aula/${k}">${esc(f.l.title)}</a>${st.lessons.includes(k) ? ` ${ico('check', 'ok')}` : ''}</li>`; }).join('')}</ul>` : '<p class="muted small">As aulas que você abrir aparecem aqui.</p>'}</div>
      <div class="card pad"><h3>Laboratório Fotográfico</h3><p>${stats.lab}/${LAB_CHALLENGES.length} desafios concluídos</p><div class="bar"><i style="width:${(stats.lab / LAB_CHALLENGES.length) * 100}%"></i></div><p><a class="link" href="#/laboratorio">Abrir o laboratório</a></p></div>
      <div class="card pad"><h3>Celulares favoritos</h3>${deviceRefs(st.favorites).length ? `<ul>${deviceRefs(st.favorites).map((id) => deviceById(id)).filter(Boolean).map((d) => `<li><a class="link" href="#/celular/${d.id}">${esc(d.name)}</a></li>`).join('')}</ul>` : '<p class="muted small">Nenhum favorito ainda.</p>'}</div>
      <div class="card pad"><h3>Celulares vistos</h3>${deviceRefs(st.history).filter((id) => deviceById(id)).length ? `<ul>${deviceRefs(st.history).map((id) => deviceById(id)).filter(Boolean).slice(0, 10).map((d) => `<li><a class="link" href="#/celular/${d.id}">${esc(d.name)}</a></li>`).join('')}</ul>` : '<p class="muted small">Os aparelhos que você visitar aparecem aqui.</p>'}</div>
    </div><button class="btn ghost" id="logout">Sair</button></div>`;
  $('#prof').addEventListener('submit', async (e) => {
    e.preventDefault(); const f = new FormData(e.target);
    try { await store.updateProfile({ name: String(f.get('name')).trim() || u.name, mainDevice: f.get('mainDevice') || null, prefs: { level: f.get('level'), reduceMotion: !!f.get('reduceMotion') } }); toast('Perfil salvo.', 'ok'); applyPrefs(); }
    catch (err) { toast(err.message, 'err'); }
  });
  $('#newpass')?.addEventListener('submit', async (e) => { e.preventDefault(); try { await store.updatePassword(new FormData(e.target).get('p')); toast('Senha alterada.', 'ok'); } catch (err) { toast(err.message, 'err'); } });
  $('#logout').addEventListener('click', async () => { await store.signOut(); location.hash = '#/'; });
};

// ---------------------------------------------------------------- admin
pages.admin = async () => {
  setMeta('Painel administrativo');
  const u = user();
  if (!store.admin) {
    app().innerHTML = `<div class="wrap page narrow"><h1>Painel administrativo</h1><p class="empty">O painel exige o servidor (Supabase) configurado: as permissões de administrador são verificadas no banco de dados (função <code>is_admin()</code> e políticas RLS). No modo local não existe forma segura de conceder esse acesso.</p><p class="muted">Veja <code>camera-academy/README.md</code> para ativar.</p></div>`;
    return;
  }
  if (!u) { sessionStorage.setItem('ca.after', '#/admin'); location.hash = '#/entrar'; return; }
  if (!u.isAdmin) { app().innerHTML = '<div class="wrap page narrow"><h1>Acesso negado</h1><p class="empty">Sua conta não tem permissão de administrador.</p></div>'; return; }
  const [pays, users] = await Promise.all([store.admin.pendingPayments(), store.admin.users()]);
  const field = (n, l, type = 'text', extra = '') => `<label>${l}<input class="input" name="${n}" type="${type}" ${extra}></label>`;
  app().innerHTML = `<div class="wrap page"><p class="eyebrow">Admin</p><h1>Painel administrativo</h1>
    <nav class="tabs" role="tablist">${['Pagamentos', 'Smartphones', 'Imagens', 'Conteúdos', 'Usuários'].map((t, i) => `<button role="tab" class="tab ${i ? '' : 'on'}" data-t="${i}">${t}</button>`).join('')}</nav>
    <section data-p="0"><h2 class="h3">Pedidos de pagamento</h2><p class="muted small">Pedidos “PIX (chave)” devem ser conferidos no extrato bancário antes de confirmar. Informe o ID/E2E da transação.</p>
      <div class="tablewrap"><table class="spec"><thead><tr><th>Data</th><th>Usuário</th><th>Forma</th><th>Valor</th><th>Observação</th><th>Situação</th><th></th></tr></thead><tbody>
      ${pays.map((p) => `<tr><td>${new Date(p.created_at).toLocaleString('pt-BR')}</td><td>${esc(p.ca_profiles?.name)}<br><small>${esc(p.ca_profiles?.email)}</small></td><td>${p.method === 'pix_provider' ? 'QR (provedor)' : 'Chave'}</td><td>${brl(p.amount_cents)}</td><td>${esc(p.payer_note || '—')}</td><td>${esc(p.status)}${p.reference ? `<br><small>${esc(p.reference)}</small>` : ''}</td>
      <td>${p.status === 'pending' && p.method === 'pix_manual' ? `<button class="btn sm" data-ok="${p.id}">Confirmar</button> <button class="btn sm ghost" data-no="${p.id}">Recusar</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="7" class="muted">Nenhum pedido.</td></tr>'}</tbody></table></div></section>
    <section data-p="1" hidden><h2 class="h3">Cadastrar / editar smartphone</h2><p class="muted small">Preencha apenas dados verificados. Campos vazios aparecem como “Não confirmado”. Listas separadas por “;”.</p>
      <form class="card pad adminform" data-type="device">
        ${field('slug', 'Identificador (ex.: galaxy-s25)', 'text', 'required pattern="[a-z0-9-]+"')}${field('name', 'Nome comercial', 'text', 'required')}
        <label>Fabricante<select class="input" name="brand">${MANUFACTURERS.map((m) => `<option value="${m.id}">${esc(m.name)}</option>`).join('')}</select></label>
        ${field('line', 'Linha')}${field('variant', 'Modelo/variante')}${field('year', 'Ano', 'number')}${field('os', 'Sistema de lançamento')}${field('category', 'Categoria')}${field('display', 'Tela')}${field('chip', 'Processador')}
        ${field('mainMp', 'Principal (MP)', 'number', 'step="0.1"')}${field('mainAperture', 'Principal abertura')}${field('uwMp', 'Ultra-angular (MP)', 'number', 'step="0.1"')}${field('uwAperture', 'Ultra-angular abertura')}
        ${field('teleMp', 'Tele (MP)', 'number', 'step="0.1"')}${field('teleAperture', 'Tele abertura')}${field('teleZoom', 'Tele zoom (ex.: 3×)')}${field('frontMp', 'Frontal (MP)', 'number', 'step="0.1"')}${field('frontAperture', 'Frontal abertura')}
        ${field('photo', 'Recursos de foto')}${field('video', 'Recursos de vídeo')}${field('software', 'Recursos de software')}${field('sourceLabel', 'Fonte (nome)', 'text', 'required')}${field('sourceUrl', 'Fonte (URL oficial)', 'url', 'required')}
        <button class="btn">Salvar smartphone</button></form>${contentList('device')}</section>
    <section data-p="2" hidden><h2 class="h3">Adicionar fotografia</h2><p class="muted small">Somente imagens oficiais ou com licença de uso, específicas do modelo.</p>
      <form class="card pad adminform" data-type="image">
        ${field('slug', 'Identificador', 'text', 'required pattern="[a-z0-9-]+"')}
        <label>Aparelho<select class="input" name="deviceId">${DEVICES.map((d) => `<option value="${d.id}">${esc(d.name)}</option>`).join('')}</select></label>
        <label>Tipo<select class="input" name="kind"><option value="frontal">Frontal</option><option value="traseira">Traseira</option><option value="modulo">Módulo de câmeras</option><option value="interface">Captura de interface</option><option value="exemplo">Exemplo fotográfico</option></select></label>
        ${field('url', 'URL (https)', 'url', 'required')}${field('source', 'Fonte', 'text', 'required')}${field('license', 'Licença', 'text', 'required')}${field('alt', 'Texto alternativo', 'text', 'required')}${field('verifiedAt', 'Data de verificação', 'date', 'required')}
        <button class="btn">Salvar imagem</button></form>${contentList('image')}</section>
    <section data-p="3" hidden><h2 class="h3">Conteúdos (tutoriais, cursos, aulas, desafios, fabricantes, fontes)</h2>
      <form class="card pad adminform" data-type="generic"><label>Tipo<select class="input" name="__type">${['tutorial', 'course', 'lesson', 'challenge', 'manufacturer', 'source'].map((t) => `<option>${t}</option>`).join('')}</select></label>
        ${field('slug', 'Identificador', 'text', 'required pattern="[a-z0-9-]+"')}${field('title', 'Título', 'text', 'required')}<label>Conteúdo<textarea class="input" name="body" rows="6" required></textarea></label>${field('reference', 'Referência / fonte')}
        <button class="btn">Salvar conteúdo</button></form>${['tutorial', 'course', 'lesson', 'challenge', 'manufacturer', 'source'].map(contentList).join('')}</section>
    <section data-p="4" hidden><h2 class="h3">Usuários (${users.length})</h2><div class="tablewrap"><table class="spec"><thead><tr><th>Nome</th><th>E-mail</th><th>Plano</th><th>Até</th><th>Admin</th><th>Desde</th></tr></thead><tbody>${users.map((x) => `<tr><td>${esc(x.name)}</td><td>${esc(x.email)}</td><td>${esc(x.plan)}</td><td>${x.premium_until ? new Date(x.premium_until).toLocaleDateString('pt-BR') : (x.plan === 'premium' ? 'Vitalício' : '—')}</td><td>${x.is_admin ? 'Sim' : ''}</td><td>${new Date(x.created_at).toLocaleDateString('pt-BR')}</td></tr>`).join('')}</tbody></table></div></section>
  </div>`;
  app().querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => { app().querySelectorAll('.tab').forEach((x) => x.classList.toggle('on', x === b)); app().querySelectorAll('[data-p]').forEach((s) => { s.hidden = s.dataset.p !== b.dataset.t; }); }));
  app().querySelectorAll('[data-ok]').forEach((b) => b.addEventListener('click', async () => { const ref = prompt('ID/E2E da transação PIX conferida no extrato:'); if (!ref) return; try { await store.admin.confirmPayment(b.dataset.ok, ref); toast('Pagamento confirmado e Premium ativado.', 'ok'); route(); } catch (e) { toast(e.message, 'err'); } }));
  app().querySelectorAll('[data-no]').forEach((b) => b.addEventListener('click', async () => { const why = prompt('Motivo:') || 'não localizado no extrato'; try { await store.admin.rejectPayment(b.dataset.no, why); route(); } catch (e) { toast(e.message, 'err'); } }));
  app().querySelectorAll('.adminform').forEach((f) => f.addEventListener('submit', async (e) => {
    e.preventDefault(); const data = Object.fromEntries(new FormData(f)); const slug = data.slug; delete data.slug;
    const type = f.dataset.type === 'generic' ? data.__type : f.dataset.type; delete data.__type;
    try { await store.admin.saveContent(type, slug, data); CONTENT = await store.content(); applyContent(); toast('Salvo.', 'ok'); route(); } catch (err) { toast(err.message, 'err'); }
  }));
  app().querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => { if (!confirm('Excluir este item?')) return; try { await store.admin.deleteContent(b.dataset.del); CONTENT = await store.content(); applyContent(); route(); } catch (e) { toast(e.message, 'err'); } }));
};
function contentList(type) {
  const items = CONTENT.filter((c) => c.type === type);
  return items.length ? `<h3>${type} (${items.length})</h3><ul class="clist">${items.map((c) => `<li><code>${esc(c.slug)}</code> ${esc(c.data?.name || c.data?.title || c.data?.alt || '')} <button class="btn sm ghost" data-del="${c.id}">Excluir</button></li>`).join('')}</ul>` : '';
}

pages.fontes = async () => {
  setMeta('Fontes e metodologia');
  app().innerHTML = `<div class="wrap page narrow"><h1>Fontes e metodologia</h1>
    <p>A Camera Academy separa quatro tipos de conteúdo, sempre identificados na interface:</p>
    <ul><li><span class="badge">Especificação oficial</span> dados técnicos da documentação do fabricante.</li><li><span class="badge alt">Conteúdo editorial</span> tutoriais, análises e aulas escritas pela equipe.</li><li><span class="badge alt">Dica profissional</span> recomendações práticas.</li><li><span class="badge alt">Simulação didática</span> representações visuais que ilustram um conceito, sem reproduzir um sensor real.</li></ul>
    <h2 class="h3">Regras</h2><ul><li>Nenhum aparelho ou especificação é inventado. Campos não verificados aparecem como “Não confirmado”.</li><li>Variantes regionais são indicadas quando mudam chip ou processamento.</li><li>Imagens só com fonte, licença, texto alternativo e data de verificação; sem imagem, mostramos “Imagem indisponível”.</li><li>Tutoriais são escritos por app de câmera e versão do sistema, nunca para “Android em geral”.</li></ul>
    <h2 class="h3">Fotos das aulas</h2><p class="muted small">Fotos reais do Wikimedia Commons, todas com licença livre (licenças verificadas em 09/12/2026). As legendas didáticas são da Camera Academy.</p>
    <ul class="credits"><li><a class="link" href="${esc(LAB_PHOTO.page)}" target="_blank" rel="noopener">Teton Sunset with Flowers</a> — ${esc(LAB_PHOTO.author)} · ${esc(LAB_PHOTO.license)} <span class="muted">(simuladores do Camera Lab)</span></li>${Object.entries(LESSON_IMAGES).flatMap(([lid, arr]) => arr.map((i) => `<li><a class="link" href="${esc(i.page)}" target="_blank" rel="noopener">${esc(i.title.replace(/\.[a-z]+$/i, ''))}</a> — ${esc(i.author)} · ${esc(i.license)} <span class="muted">(aula: ${esc(MODULES.flatMap((m) => m.lessons).find((l) => l.id === lid)?.title || lid)})</span></li>`)).join('')}${PRACTICE.map((p) => `<li><a class="link" href="${esc(p.page)}" target="_blank" rel="noopener">${esc(p.title)}</a> — ${esc(p.author)} · ${esc(p.license)} <span class="muted">(galeria de treino)</span></li>`).join('')}</ul>
    <h2 class="h3">Fontes oficiais usadas</h2><ul>${Object.values(SOURCES).map((s) => `<li><a class="link" href="${s.url}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join('')}</ul></div>`;
};

function notFound(msg = 'Esta página não existe.') {
  setMeta('Não encontrado');
  app().innerHTML = `<div class="wrap page narrow"><h1>Não encontrado</h1><p class="empty">${esc(msg)}</p><a class="btn" href="#/">Ir para o início</a> <a class="btn ghost" href="#/biblioteca">Biblioteca</a></div>`;
}

// ------------------------------------------------------------------ router
function applyPrefs() {
  document.documentElement.classList.toggle('reduce', !!user()?.prefs?.reduceMotion);
}
function renderNav() {
  const u = user();
  $('#nav-user').innerHTML = u ? `<a href="#/perfil" class="btn ghost sm">${ico('user')} ${esc(u.name.split(' ')[0])}${u.plan === 'premium' ? ' · Premium' : ''}</a>` : `<a href="#/entrar" class="link">Entrar</a> <a href="#/cadastro" class="btn sm">Começar grátis</a>`;
  $('#mode').textContent = store.mode === 'local' ? 'Modo local: contas e progresso ficam neste navegador. Pagamentos e Premium exigem o servidor configurado.' : '';
  $('#mode').hidden = store.mode !== 'local';
}
async function route() {
  const raw = location.hash.replace(/^#\/?/, '');
  if (raw && !raw.includes('/') && document.getElementById(raw)) return; // âncora da home
  if (/access_token|type=recovery/.test(raw)) { location.hash = '#/perfil'; return; }
  const [path, query = ''] = raw.split('?');
  const [name = 'home', ...params] = path.split('/').filter(Boolean);
  const page = pages[name] || (name === '' ? pages.home : null);
  if (teardown) { const t = teardown; teardown = null; t(); }
  if (name !== 'treino') document.body.classList.remove('zest', 'zg');
  else document.body.classList.remove('zg');
  document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('on', a.dataset.nav === name));
  $('#menu')?.classList.remove('open');
  renderNav();
  try { if (page) await page(params.map(decodeURIComponent), new URLSearchParams(query)); else notFound(); }
  catch (e) { console.error(e); app().innerHTML = `<div class="wrap page narrow"><h1>Algo deu errado</h1><p class="empty">${esc(e.message)}</p><button class="btn" onclick="location.reload()">Tentar de novo</button></div>`; }
  if (!raw.includes('#')) window.scrollTo(0, 0);
  $('#app').focus({ preventScroll: true });
}

async function start() {
  try { await store.init(); } catch (e) { console.error(e); toast('Não foi possível conectar ao servidor. Tente novamente.', 'err'); }
  try { CONTENT = await store.content(); applyContent(); } catch { CONTENT = []; }
  applyPrefs();
  onChange(() => { renderNav(); applyPrefs(); });
  window.addEventListener('hashchange', route);
  $('#burger').addEventListener('click', () => { const m = $('#menu'); m.classList.toggle('open'); $('#burger').setAttribute('aria-expanded', m.classList.contains('open')); });
  const lib = document.querySelector('[data-nav="biblioteca"]');
  if (lib && !document.querySelector('[data-nav="celulares"]')) lib.insertAdjacentHTML('afterend', '<a data-nav="celulares" href="#/celulares">Celulares</a>');
  document.querySelector('footer a[href="#/tutoriais"]')?.insertAdjacentHTML('beforebegin', '<a href="#/celulares">Recursos do seu celular</a><a href="#/laboratorio">Laboratório Fotográfico</a>');
  const des = document.querySelector('[data-nav="desafios"]');
  if (des && !document.querySelector('[data-nav="laboratorio"]')) des.insertAdjacentHTML('afterend', '<a data-nav="laboratorio" href="#/laboratorio">Laboratório</a>');
  $('#year').textContent = new Date().getFullYear();
  route();
}
start();
