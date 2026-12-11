// Página de um treino (estilo galeria): foto à esquerda com grades sobrepostas e moldura de recorte
// arrastável; à direita, ferramentas, missões em acordeão e o botão de concluir. Embaixo, mais treinos.
import { wm, listCard } from './galeria3d.js';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const GRIDS = {
  tercos: ['Terços', '<path d="M33.33 0V100M66.67 0V100M0 33.33H100M0 66.67H100"/>'],
  aurea: ['Áurea', '<path d="M38.2 0V100M61.8 0V100M0 38.2H100M0 61.8H100"/>'],
  diagonais: ['Diagonais', '<path d="M0 0L100 100M100 0L0 100"/>'],
  centro: ['Centro', '<path d="M50 0V100M0 50H100"/>'],
};
const RATIOS = [['livre', 'Original', 0], ['4:5', '4:5 feed', 4 / 5], ['1:1', '1:1', 1], ['9:16', '9:16 stories', 9 / 16], ['16:9', '16:9', 16 / 9], ['3:4', '3:4 celular', 3 / 4]];

// Voo da foto da galeria (ou de um cartão) até a página; definido antes de navegar.
let pendingFlyer = null;
export const setFlyer = (f) => { pendingFlyer = f; };

const acc = (title, body) => `<div class="zacc"><button type="button" class="zacc-h" aria-expanded="false"><span>${title}</span><b aria-hidden="true">+</b></button><div class="zacc-b"><div class="zacc-in">${body}</div></div></div>`;

export function mountPractice(root, p, { done, onDone, items, index }) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const licence = p.licenseUrl ? `<a class="zlink" href="${esc(p.licenseUrl)}" target="_blank" rel="noopener">${esc(p.license)}</a>` : esc(p.license);
  const more = [1, 2, 3, 4].map((k) => items[(index + k) % items.length]);
  root.innerHTML = `
  <div class="zp-wrap">
    <div class="zp-left"><div class="zp-sticky">
      <div class="treino-stage zp-stage" id="stage" style="aspect-ratio:${p.w}/${p.h};--ar:${(p.w / p.h).toFixed(4)}">
        <img id="tp" src="${esc(wm(p.src, 1280))}" srcset="${esc(wm(p.src, 960))} 960w, ${esc(wm(p.src, 1280))} 1280w" sizes="(max-width: 819px) 100vw, 560px" width="${p.w}" height="${p.h}" alt="${esc(p.alt)}" decoding="async" referrerpolicy="no-referrer">
        <svg class="treino-grid" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg>
        <div class="crop" id="crop" hidden><span>arraste</span></div>
      </div>
      <p class="zp-meta zp-reveal">Foto: ${esc(p.author)} · ${licence} · <a class="zlink" href="${esc(p.page)}" target="_blank" rel="noopener">original no Commons</a></p>
    </div></div>
    <div class="zp-right zp-reveal">
      <p class="zp-kick">Treino ${index + 1} de ${items.length}</p>
      <h1 class="zp-title">${esc(p.title)}</h1>
      <p class="zp-artist">${esc(p.place)}</p>
      <p class="zp-desc">${esc(p.intro)}</p>
      <p class="zp-price">Foco: ${esc(p.focus)}</p>
      <p class="zp-tax">Use as ferramentas abaixo sobre a foto e depois responda às missões.</p>
      <div class="zopt"><p class="zopt-l">Grades <span id="glabel">nenhuma</span></p>
        <div class="zchips zthumbs" id="grids">${Object.entries(GRIDS).map(([k, [nm, path]]) => `<button type="button" class="zchip zthumb" data-grid="${k}" aria-pressed="false"><span class="zthumb-i" style="background-image:url('${esc(wm(p.src, 330))}')"><svg class="g-${k}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${path}</svg></span>${nm}</button>`).join('')}</div></div>
      <div class="zopt"><p class="zopt-l">Recorte <span id="rlabel">Original</span></p>
        <div class="zchips" id="ratios">${RATIOS.map(([k, nm]) => `<button type="button" class="zchip" data-ratio="${k}" aria-pressed="${k === 'livre'}">${nm}</button>`).join('')}</div>
        <label class="zrange" id="zoomrow" hidden>Tamanho do recorte <input type="range" id="zoom" min="35" max="100" value="80"></label>
        <div id="cropout" class="zcropout" hidden><canvas id="cropcv" width="360" height="360" aria-label="Prévia do seu recorte"></canvas><p class="zp-tax" id="cropinfo"></p></div></div>
      <div class="zbuy"><button type="button" class="zbtn" id="tdone" aria-pressed="${done}">${done ? 'Treino concluído ✓' : 'Concluí este treino'}</button></div>
      <div class="zaccs">
        ${p.missions.map(([q, a], i) => acc(`<em>Missão ${i + 1}.</em> ${esc(q)}`, `<p><b>Resposta comentada:</b> ${esc(a)}</p>`)).join('')}
        ${acc('Treino de edição no celular', `<ol>${p.edit.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`)}
        ${acc('Crédito e licença', `<p>Foto de ${esc(p.author)}, ${licence}. Você pode baixar o <a class="zlink" href="${esc(p.page)}" target="_blank" rel="noopener">original no Wikimedia Commons</a> para treinar edição; ao publicar, mantenha o crédito e a licença.</p>`)}
      </div>
    </div>
  </div>
  <div class="zband zp-reveal"><h2>Mais treinos</h2><div class="zcards">${more.map((x) => listCard(x, false)).join('')}</div></div>`;

  // acordeões com altura animada
  root.querySelectorAll('.zacc-h').forEach((h) => h.addEventListener('click', () => {
    const a = h.parentElement, b = a.querySelector('.zacc-b'), open = !a.classList.contains('open');
    b.style.height = `${b.scrollHeight}px`;
    if (!open) { b.offsetHeight; b.style.height = '0px'; }
    a.classList.toggle('open', open); h.setAttribute('aria-expanded', String(open));
    if (open) setTimeout(() => { if (a.classList.contains('open')) b.style.height = 'auto'; }, reduce ? 0 : 320);
  }));

  // grades
  const stage = root.querySelector('#stage'), svg = root.querySelector('.treino-grid'), crop = root.querySelector('#crop');
  const on = new Set();
  const drawGrid = () => {
    svg.innerHTML = [...on].map((k) => `<g class="g-${k}">${GRIDS[k][1]}</g>`).join('');
    root.querySelector('#glabel').textContent = on.size ? [...on].map((k) => GRIDS[k][0]).join(' + ') : 'nenhuma';
  };
  root.querySelector('#grids').addEventListener('click', (e) => {
    const b = e.target.closest('[data-grid]'); if (!b) return;
    const k = b.dataset.grid; on.has(k) ? on.delete(k) : on.add(k);
    b.setAttribute('aria-pressed', on.has(k)); drawGrid();
  });

  // moldura de recorte: posição em fração da foto (cx, cy = centro)
  const st = { ratio: 0, cx: 0.5, cy: 0.5, size: 0.8 };
  const imgRatio = p.w / p.h;
  const frame = () => {
    if (!st.ratio) return { fw: 1, fh: 1 };
    let fw = 1, fh = imgRatio / st.ratio;
    if (fh > 1) { fh = 1; fw = st.ratio / imgRatio; }
    return { fw: fw * st.size, fh: fh * st.size };
  };
  const clamp = () => { const { fw, fh } = frame(); st.cx = Math.min(1 - fw / 2, Math.max(fw / 2, st.cx)); st.cy = Math.min(1 - fh / 2, Math.max(fh / 2, st.cy)); };
  const img = root.querySelector('#tp'), cv = root.querySelector('#cropcv'), info = root.querySelector('#cropinfo');
  const render = () => {
    const active = !!st.ratio;
    crop.hidden = !active; root.querySelector('#zoomrow').hidden = !active; root.querySelector('#cropout').hidden = !active;
    stage.classList.toggle('cropping', active);
    if (!active) return;
    clamp();
    const { fw, fh } = frame();
    Object.assign(crop.style, { left: `${(st.cx - fw / 2) * 100}%`, top: `${(st.cy - fh / 2) * 100}%`, width: `${fw * 100}%`, height: `${fh * 100}%` });
    const out = st.ratio >= 1 ? [360, Math.round(360 / st.ratio)] : [Math.round(360 * st.ratio), 360];
    cv.width = out[0]; cv.height = out[1];
    if (img.complete && img.naturalWidth) {
      const nw = img.naturalWidth, nh = img.naturalHeight;
      cv.getContext('2d').drawImage(img, (st.cx - fw / 2) * nw, (st.cy - fh / 2) * nh, fw * nw, fh * nh, 0, 0, out[0], out[1]);
    }
    info.textContent = `Seu recorte usa ${Math.round(fw * fh * 100)}% da foto original. Recortes menores perdem resolução: no celular, prefira enquadrar certo no clique.`;
  };
  img.addEventListener('load', render);
  root.querySelector('#ratios').addEventListener('click', (e) => {
    const b = e.target.closest('[data-ratio]'); if (!b) return;
    root.querySelectorAll('#ratios .zchip').forEach((x) => x.setAttribute('aria-pressed', x === b));
    const r = RATIOS.find((x) => x[0] === b.dataset.ratio);
    st.ratio = r[2]; root.querySelector('#rlabel').textContent = r[1]; render();
  });
  root.querySelector('#zoom').addEventListener('input', (e) => { st.size = e.target.value / 100; render(); });
  let drag = null;
  crop.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, cx: st.cx, cy: st.cy }; crop.setPointerCapture(e.pointerId); e.preventDefault(); });
  crop.addEventListener('pointermove', (e) => {
    if (!drag) return; const r = stage.getBoundingClientRect();
    st.cx = drag.cx + (e.clientX - drag.x) / r.width; st.cy = drag.cy + (e.clientY - drag.y) / r.height; render();
  });
  const end = () => { drag = null; };
  crop.addEventListener('pointerup', end); crop.addEventListener('pointercancel', end);
  crop.tabIndex = 0; crop.setAttribute('aria-label', 'Moldura de recorte: use as setas para mover');
  crop.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, -0.02], ArrowDown: [0, 0.02] }[e.key];
    if (d) { st.cx += d[0]; st.cy += d[1]; render(); e.preventDefault(); }
  });

  // concluir
  const btn = root.querySelector('#tdone');
  btn.addEventListener('click', () => {
    const v = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(v)); btn.textContent = v ? 'Treino concluído ✓' : 'Concluí este treino';
    onDone(v);
  });

  // entrada: a foto voa até o lugar dela; os detalhes aparecem depois
  const reveal = [...root.querySelectorAll('.zp-reveal')];
  const f = pendingFlyer; pendingFlyer = null;
  if (f && f.id === p.id && f.rect && !reduce) {
    reveal.forEach((el) => el.classList.add('wait'));
    requestAnimationFrame(() => root.classList.add('in'));
    const to = stage.getBoundingClientRect(), from = f.rect;
    const fly = document.createElement('div'); fly.className = 'zflyer';
    fly.style.cssText = `left:${to.left}px;top:${to.top}px;width:${to.width}px;height:${to.height}px;background-image:url('${wm(p.src, 960)}')`;
    document.body.appendChild(fly); stage.style.visibility = 'hidden';
    const sx = from.width / to.width, sy = from.height / to.height;
    fly.animate([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${sx}, ${sy})` }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.25,.75,.25,1)', fill: 'forwards' })
      .finished.catch(() => {}).then(() => { stage.style.visibility = ''; fly.remove(); });
    setTimeout(() => reveal.forEach((el) => el.classList.remove('wait')), 1000);
  } else root.classList.add('in');
}
