// Galeria de treino: fotos reais de paisagens para praticar composição, luz e recorte.
// Ferramentas: grades sobrepostas (terços, áurea, diagonais), moldura de recorte arrastável
// nas proporções do celular e das redes sociais, e missões com resposta comentada.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wm = (src, w) => src.replace(/\/\d+px-/, `/${w}px-`);

const GRIDS = {
  tercos: ['Terços', '<path d="M33.33 0V100M66.67 0V100M0 33.33H100M0 66.67H100"/>'],
  aurea: ['Áurea', '<path d="M38.2 0V100M61.8 0V100M0 38.2H100M0 61.8H100"/>'],
  diagonais: ['Diagonais', '<path d="M0 0L100 100M100 0L0 100"/>'],
  centro: ['Centro', '<path d="M50 0V100M0 50H100"/>'],
};
const RATIOS = [['livre', 'Original', 0], ['4:5', '4:5 feed', 4 / 5], ['1:1', '1:1', 1], ['9:16', '9:16 stories', 9 / 16], ['16:9', '16:9', 16 / 9], ['3:4', '3:4 celular', 3 / 4]];

export function practiceCard(p, done) {
  return `<a class="card treino-card" href="#/treino/${p.id}"><img src="${esc(wm(p.src, 500))}" width="${p.w}" height="${p.h}" alt="${esc(p.alt)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">
    <div class="pad"><small class="eyebrow">${esc(p.place)}</small><h3>${esc(p.title)}</h3><p class="muted small">${p.missions.length} missões · ${esc(p.focus)}</p>${done ? '<span class="badge">Treino feito ✓</span>' : ''}</div></a>`;
}

export function mountPractice(root, p, { done, onDone }) {
  const licence = p.licenseUrl ? `<a href="${esc(p.licenseUrl)}" target="_blank" rel="noopener">${esc(p.license)}</a>` : esc(p.license);
  root.innerHTML = `
    <div class="treino-stage" id="stage" style="aspect-ratio:${p.w}/${p.h}">
      <img id="tp" src="${esc(wm(p.src, 1280))}" srcset="${esc(wm(p.src, 960))} 960w, ${esc(wm(p.src, 1280))} 1280w" sizes="(max-width: 900px) 100vw, 900px" width="${p.w}" height="${p.h}" alt="${esc(p.alt)}" decoding="async" referrerpolicy="no-referrer">
      <svg class="treino-grid" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg>
      <div class="crop" id="crop" hidden><span>arraste</span></div>
    </div>
    <p class="small muted">Foto: ${esc(p.author)} · ${licence} · <a class="link" href="${esc(p.page)}" target="_blank" rel="noopener">original no Wikimedia Commons</a> (pode baixar para treinar edição; mantenha o crédito ao publicar).</p>
    <div class="treino-tools card pad">
      <div><b>Grades</b><div class="chips" id="grids">${Object.entries(GRIDS).map(([k, [n]]) => `<button type="button" class="chip" data-grid="${k}" aria-pressed="false">${n}</button>`).join('')}</div></div>
      <div><b>Recorte</b><div class="chips" id="ratios">${RATIOS.map(([k, n]) => `<button type="button" class="chip" data-ratio="${k}" aria-pressed="${k === 'livre'}">${n}</button>`).join('')}</div>
        <label class="row small" id="zoomrow" hidden>Tamanho <input type="range" id="zoom" min="35" max="100" value="80"></label>
        <div id="cropout" hidden><canvas id="cropcv" width="360" height="360" aria-label="Prévia do seu recorte"></canvas><p class="small muted" id="cropinfo"></p></div></div>
    </div>
    <h2 class="h3">Missões</h2>
    <ol class="missions">${p.missions.map(([qq, a], i) => `<li class="card pad"><p>${esc(qq)}</p><details><summary>Ver resposta comentada</summary><p>${esc(a)}</p></details></li>`).join('')}</ol>
    <div class="card pad"><h3>Treino de edição no celular</h3><ol class="steps">${p.edit.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></div>
    <label class="row card pad"><input type="checkbox" id="tdone" ${done ? 'checked' : ''}> Concluí este treino</label>`;

  const stage = root.querySelector('#stage'), svg = root.querySelector('.treino-grid'), crop = root.querySelector('#crop');
  const on = new Set();
  const drawGrid = () => { svg.innerHTML = [...on].map((k) => `<g class="g-${k}">${GRIDS[k][1]}</g>`).join(''); };
  root.querySelector('#grids').addEventListener('click', (e) => {
    const b = e.target.closest('[data-grid]'); if (!b) return;
    const k = b.dataset.grid; on.has(k) ? on.delete(k) : on.add(k);
    b.setAttribute('aria-pressed', on.has(k)); drawGrid();
  });

  // Moldura de recorte: posição em fração da foto (cx, cy = centro).
  const st = { ratio: 0, cx: 0.5, cy: 0.5, size: 0.8 };
  const imgRatio = p.w / p.h;
  const frame = () => { // largura e altura do recorte em fração da foto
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
    root.querySelectorAll('#ratios .chip').forEach((x) => x.setAttribute('aria-pressed', x === b));
    st.ratio = RATIOS.find((r) => r[0] === b.dataset.ratio)[2]; render();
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
  root.querySelector('#tdone').addEventListener('change', (e) => onDone(e.target.checked));
}
