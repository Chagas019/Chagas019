// Camera Lab — simuladores (didáticos) e calculadoras (cálculo técnico real).

const STOPS_ISO = [50, 100, 200, 400, 800, 1600, 3200, 6400];
const STOPS_T = [1 / 4000, 1 / 2000, 1 / 1000, 1 / 500, 1 / 250, 1 / 125, 1 / 60, 1 / 30, 1 / 15, 1 / 8, 1 / 4, 1 / 2, 1];
const STOPS_N = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16];
export const fmtT = (t) => (t >= 1 ? `${t} s` : `1/${Math.round(1 / t)} s`);

// Cena ilustrativa desenhada em código: usada só se a foto real não carregar (sem internet, por exemplo).
// e uma bola em movimento (para mostrar o borrão do obturador).
function drawScene(ctx, w, h, opt) {
  const { exposure = 0, noise = 0, motion = 0, blurBg = 0, blurFg = 0 } = opt;
  ctx.save();
  const layer = (blur, fn) => { ctx.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none'; fn(); ctx.filter = 'none'; };
  layer(blurBg, () => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#2b6fd6'); g.addColorStop(0.6, '#f0b27a'); g.addColorStop(1, '#3b2a2a');
    ctx.fillStyle = g; ctx.fillRect(-20, -20, w + 40, h + 40);
    ctx.fillStyle = '#ffe7a8'; ctx.beginPath(); ctx.arc(w * 0.78, h * 0.3, h * 0.07, 0, 7); ctx.fill();
    ctx.fillStyle = '#4b3c5e'; ctx.beginPath(); ctx.moveTo(0, h * 0.62);
    for (let x = 0; x <= w; x += w / 8) ctx.lineTo(x, h * (0.5 + 0.08 * Math.sin(x / 60)));
    ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
    ctx.fillStyle = '#1f3b2c'; ctx.fillRect(w * 0.12, h * 0.45, w * 0.02, h * 0.2);
    ctx.beginPath(); ctx.arc(w * 0.13, h * 0.44, h * 0.08, 0, 7); ctx.fill();
  });
  ctx.fillStyle = '#2d2620'; ctx.fillRect(0, h * 0.78, w, h * 0.22);
  layer(blurFg, () => {
    ctx.fillStyle = '#e9c3a0'; ctx.beginPath(); ctx.arc(w * 0.42, h * 0.44, h * 0.07, 0, 7); ctx.fill();
    ctx.fillStyle = '#1677FF'; ctx.fillRect(w * 0.37, h * 0.52, w * 0.1, h * 0.28);
  });
  // Bola em movimento: o borrão cresce com o tempo de exposição.
  const bx = w * 0.66, by = h * 0.7, r = h * 0.045;
  const len = Math.min(w * 0.3, motion);
  for (let i = 0; i <= 12; i++) {
    ctx.globalAlpha = len > 2 ? 0.16 : 1; ctx.fillStyle = '#ff5a3c';
    ctx.beginPath(); ctx.arc(bx + (len * i) / 12, by, r, 0, 7); ctx.fill();
    if (len <= 2) break;
  }
  ctx.globalAlpha = 1; ctx.restore();
  // Exposição e ruído aplicados por pixel.
  const img = ctx.getImageData(0, 0, w, h); const d = img.data; const k = Math.pow(2, exposure);
  for (let i = 0; i < d.length; i += 4) {
    const n = noise ? (Math.random() - 0.5) * noise : 0;
    const c = noise ? (Math.random() - 0.5) * noise * 0.6 : 0;
    d[i] = Math.min(255, d[i] * k + n + c); d[i + 1] = Math.min(255, d[i + 1] * k + n); d[i + 2] = Math.min(255, d[i + 2] * k + n - c);
  }
  ctx.putImageData(img, 0, 0);
}

function canvas(el, ratio = 0.56) {
  const c = el.querySelector('canvas'); const r = c.getBoundingClientRect();
  c.width = Math.max(320, Math.round(r.width)); c.height = Math.round(c.width * ratio);
  return c;
}

// Foto real usada nos simuladores (Wikimedia Commons, licença livre). Foi feita com tudo nítido,
// do primeiro plano às montanhas: os efeitos de exposição, ruído, tremido e desfoque são aplicados por cima.
export const LAB_PHOTO = {
  src: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Teton_Sunset_with_Flowers.jpg/960px-Teton_Sunset_with_Flowers.jpg',
  page: 'https://commons.wikimedia.org/wiki/File:Teton_Sunset_with_Flowers.jpg',
  author: 'John Fowler', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0',
  ratio: 878 / 1280,
  focusY: 0.70, // flores do primeiro plano (plano de foco)
  farY: 0.42, // linha das montanhas e do céu (mais distante)
};
let photoPromise = null;
function loadPhoto() {
  if (!photoPromise) {
    photoPromise = new Promise((resolve) => {
      const i = new Image(); i.crossOrigin = 'anonymous'; i.referrerPolicy = 'no-referrer'; i.decoding = 'async';
      i.onload = () => resolve(i); i.onerror = () => { photoPromise = null; resolve(null); };
      i.src = LAB_PHOTO.src;
    });
  }
  return photoPromise;
}
const offscreen = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// Desfoque por redução e ampliação: funciona em qualquer navegador, inclusive Safari antigo.
function softBlur(src, w, h, r) {
  const k = Math.max(1, r / 1.6);
  const sw = Math.max(4, Math.round(w / k)), sh = Math.max(4, Math.round(h / k));
  const a = offscreen(sw, sh); const actx = a.getContext('2d'); actx.imageSmoothingQuality = 'high'; actx.drawImage(src, 0, 0, sw, sh);
  const b = offscreen(w, h); const bctx = b.getContext('2d'); bctx.imageSmoothingQuality = 'high'; bctx.drawImage(a, 0, 0, w, h);
  return b;
}
const LIN = Array.from({ length: 256 }, (_, i) => Math.pow(i / 255, 2.2));
function renderPhoto(ctx, w, h, img, { exposure = 0, noise = 0, shake = 0, bgBlur = 0 }) {
  const base = offscreen(w, h); const bctx = base.getContext('2d');
  bctx.imageSmoothingQuality = 'high'; bctx.drawImage(img, 0, 0, w, h);
  if (bgBlur > 0.4) {
    const bl = softBlur(base, w, h, bgBlur); const m = bl.getContext('2d');
    const g = m.createLinearGradient(0, h * LAB_PHOTO.farY, 0, h * LAB_PHOTO.focusY);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    m.globalCompositeOperation = 'destination-in'; m.fillStyle = g; m.fillRect(0, 0, w, h);
    bctx.drawImage(bl, 0, 0);
  }
  ctx.clearRect(0, 0, w, h);
  if (shake > 0.6) {
    // Tremido da mão: média de cópias deslocadas ao longo de uma trajetória curta.
    const n = Math.min(14, Math.max(4, Math.round(shake)));
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1) - 0.5;
      ctx.globalAlpha = 1 / (i + 1);
      ctx.drawImage(base, t * shake, t * shake * 0.45 + Math.sin(t * 6) * shake * 0.08);
    }
    ctx.globalAlpha = 1;
  } else ctx.drawImage(base, 0, 0);
  // Exposição em pontos (luz linear) e ruído mais visível nas sombras, como num sensor amplificado.
  const k = Math.pow(2, exposure);
  const lut = new Uint8ClampedArray(256);
  for (let i = 0; i < 256; i++) lut[i] = Math.round(255 * Math.pow(Math.min(1, LIN[i] * k), 1 / 2.2));
  const im = ctx.getImageData(0, 0, w, h); const d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    let r = lut[d[i]], gg = lut[d[i + 1]], b = lut[d[i + 2]];
    if (noise) {
      const lum = (r * 0.3 + gg * 0.59 + b * 0.11) / 255;
      const amp = noise * (1.15 - lum * 0.7);
      const n0 = (Math.random() - 0.5) * amp, c = (Math.random() - 0.5) * amp * 0.7;
      r += n0 + c; gg += n0; b += n0 - c;
    }
    d[i] = r; d[i + 1] = gg; d[i + 2] = b;
  }
  ctx.putImageData(im, 0, 0);
}
const photoCredit = () => `<p class="small muted photo-credit">Foto real: ${LAB_PHOTO.author} · <a href="${LAB_PHOTO.licenseUrl}" target="_blank" rel="noopener">${LAB_PHOTO.license}</a> · <a href="${LAB_PHOTO.page}" target="_blank" rel="noopener">Wikimedia Commons</a>. Os efeitos são simulados sobre ela.</p>`;

const slider = (id, label, max, val) => `<label class="ctl"><span>${label} <b id="${id}-v"></b></span><input type="range" id="${id}" min="0" max="${max}" step="1" value="${val}"></label>`;

export const TOOLS = [
  { id: 'triangulo', title: 'Simulador do triângulo da exposição', kind: 'sim', free: true, desc: 'Altere ISO, velocidade e abertura e veja exposição, ruído, movimento e desfoque mudarem juntos.' },
  { id: 'iso', title: 'Simulador de ISO', kind: 'sim', free: true, desc: 'Veja como o ruído cresce com o ISO.' },
  { id: 'velocidade', title: 'Simulador de velocidade', kind: 'sim', free: true, desc: 'Congele ou borre o movimento.' },
  { id: 'abertura', title: 'Simulador de abertura', kind: 'sim', free: true, desc: 'Abertura, luz e desfoque de fundo.' },
  { id: 'balanco', title: 'Simulador de balanço de branco', kind: 'sim', free: true, desc: 'Escolha a luz da cena e o ajuste em Kelvin da câmera e veja a foto ficar azulada, alaranjada ou neutra.' },
  { id: 'focal', title: 'Simulador de distância focal', kind: 'sim', free: true, desc: 'Compare 0,5x, 1x, 2x, 3x e 5x na mesma cena, com o ângulo de visão calculado.' },
  { id: 'luz', title: 'Simulador de iluminação de retrato', kind: 'sim', free: true, desc: 'Mova a luz ao redor de um rosto, mude a altura e o tamanho da fonte e veja os esquemas clássicos de retrato.' },
  { id: 'dof', title: 'Calculadora de profundidade de campo', kind: 'calc', free: false, desc: 'Fórmulas ópticas reais com distância hiperfocal.' },
  { id: 'exposicao', title: 'Calculadora de exposição (EV)', kind: 'calc', free: true, desc: 'Calcula o EV e combinações equivalentes.' },
  { id: 'paletas', title: 'Gerador de paletas fotográficas', kind: 'tool', free: true, desc: 'Paletas por harmonia de cor para planejar ensaios.' },
  { id: 'composicao', title: 'Guia de composição', kind: 'tool', free: true, desc: 'Sobreposições de terços, proporção áurea, diagonais e centro.' },
  { id: 'glossario', title: 'Glossário fotográfico', kind: 'tool', free: true, desc: 'Termos essenciais explicados.' },
  { id: 'desafios', title: 'Gerador de desafios', kind: 'tool', free: true, desc: 'Combinações aleatórias de tema, técnica e restrição.' },
];

export function mountTool(id, el, { glossary }) {
  const tag = (k) => `<p class="tag ${k}">${k === 'sim' ? 'Simulação didática sobre uma foto real — representa o efeito, não reproduz um sensor real.' : k === 'calc' ? 'Cálculo técnico real — fórmulas ópticas padrão.' : 'Ferramenta editorial.'}</p>`;
  const t = TOOLS.find((x) => x.id === id);
  if (id === 'triangulo' || id === 'iso' || id === 'velocidade' || id === 'abertura') {
    const show = { iso: id !== 'velocidade' && id !== 'abertura', t: id !== 'iso' && id !== 'abertura', n: id !== 'iso' && id !== 'velocidade' };
    el.innerHTML = `${tag('sim')}<div class="sim"><canvas role="img" aria-label="Paisagem real com flores no primeiro plano e montanhas ao fundo, com os efeitos da configuração escolhida"></canvas><p class="loading small muted" id="s-load">Carregando a foto…</p><div class="ctls">
      ${show.iso ? slider('s-iso', 'ISO', STOPS_ISO.length - 1, 1) : ''}
      ${show.t ? slider('s-t', 'Velocidade', STOPS_T.length - 1, 5) : ''}
      ${show.n ? slider('s-n', 'Abertura', STOPS_N.length - 1, 3) : ''}
      <p class="readout" id="s-ev"></p></div></div>${photoCredit()}`;
    const c = canvas(el, LAB_PHOTO.ratio); const ctx = c.getContext('2d', { willReadFrequently: true });
    let photo = null;
    const get = (s, arr, def) => arr[+(el.querySelector('#' + s)?.value ?? def)];
    const render = () => {
      const iso = show.iso ? get('s-iso', STOPS_ISO) : 100;
      const tt = show.t ? get('s-t', STOPS_T) : 1 / 125;
      const n = show.n ? get('s-n', STOPS_N) : 4;
      // Exposição relativa à referência ISO 100, 1/125, f/4 (em pontos).
      let ev = Math.log2(iso / 100) + Math.log2(tt * 125) + Math.log2(16 / (n * n));
      if (!show.t && !show.n) ev = 0; // simulador de ISO isolado: brilho compensado para mostrar só o ruído
      if (id === 'velocidade') ev = 0; // aqui só o movimento
      if (id === 'abertura') ev = Math.log2(16 / (n * n)) * 0.5;
      const noise = show.iso ? Math.max(0, Math.log2(iso / 50)) * 13 : 0;
      // Celular na mão, lente principal sem estabilização: abaixo de ~1/60 s começa o tremido.
      const shake = show.t && tt >= 1 / 60 ? Math.min(c.width * 0.05, (Math.log2(tt * 60) + 1) * c.width * 0.006) : 0;
      const bgBlur = show.n ? c.width * 0.008 * Math.max(0, Math.log2(16 / n)) : 0;
      const expo = Math.max(-4, Math.min(4, ev));
      if (photo) renderPhoto(ctx, c.width, c.height, photo, { exposure: expo, noise, shake, bgBlur });
      else drawScene(ctx, c.width, c.height, { exposure: expo * 0.7, noise, motion: show.t ? tt * 1200 : 0, blurBg: bgBlur / 4 });
      if (show.iso) el.querySelector('#s-iso-v').textContent = iso;
      if (show.t) el.querySelector('#s-t-v').textContent = fmtT(tt);
      if (show.n) el.querySelector('#s-n-v').textContent = 'f/' + n;
      const msg = id === 'triangulo' ? (Math.abs(ev) < 0.5 ? 'Exposição equilibrada' : ev > 0 ? `Superexposta em ${ev.toFixed(1)} pontos` : `Subexposta em ${(-ev).toFixed(1)} pontos`) + ' (referência: ISO 100 · 1/125 s · f/4).' : id === 'iso' ? 'Brilho compensado para você comparar apenas o ruído.' : id === 'velocidade' ? `Brilho compensado para você comparar só o tremido. Celular na mão: ${tt >= 1 / 30 ? 'nessa velocidade a foto treme; apoie o celular ou use tripé.' : tt >= 1 / 60 ? 'limite do seguro, pode haver um leve tremido.' : 'velocidade segura, foto nítida.'}` : 'Foco nas flores do primeiro plano. Aberturas maiores (f/ menor) desfocam mais as montanhas e deixam entrar mais luz.';
      el.querySelector('#s-ev').textContent = msg;
    };
    let raf = 0; const schedule = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(render); };
    el.querySelectorAll('input').forEach((i) => i.addEventListener('input', schedule)); render();
    loadPhoto().then((img) => {
      const l = el.querySelector('#s-load');
      if (img) { photo = img; if (l) l.remove(); render(); } else if (l) l.textContent = 'Foto indisponível no momento; exibindo uma cena ilustrativa.';
    });
    return;
  }
  if (id === 'balanco') {
    // Balanço de branco: a câmera neutraliza a cor da luz que ela "acha" que está na cena.
    // Se o ajuste for menor que a temperatura real da luz, a foto puxa para o azul; se for maior, para o laranja.
    const LIGHTS = [['Vela', 1900], ['Lâmpada incandescente', 2700], ['LED branco quente', 3000], ['Fluorescente / LED neutro', 4000], ['Sol ao meio-dia', 5500], ['Dia nublado', 6500], ['Sombra com céu azul', 7500]];
    el.innerHTML = `${tag('sim')}<div class="sim"><canvas role="img" aria-label="Paisagem real com a cor alterada pelo balanço de branco escolhido"></canvas><p class="loading small muted" id="s-load">Carregando a foto…</p><div class="ctls">
      <label class="ctl"><span>Luz da cena</span><select class="input" id="wb-l">${LIGHTS.map(([n, k], i) => `<option value="${k}" ${i === 1 ? 'selected' : ''}>${n} (~${k} K)</option>`).join('')}</select></label>
      <label class="ctl"><span>Balanço de branco da câmera <b id="wb-k-v"></b></span><input type="range" id="wb-k" min="2000" max="10000" step="100" value="5500"></label>
      <button class="btn ghost" id="wb-auto" type="button">Acertar pela luz da cena</button>
      <p class="readout" id="wb-out"></p></div></div>${photoCredit()}
      <p class="muted small">A temperatura de cada fonte é aproximada: lâmpadas e LEDs variam de modelo para modelo. A simulação desloca as cores em mireds (1.000.000 ÷ K), a escala usada para comparar diferenças de temperatura de cor.</p>`;
    const c = canvas(el, LAB_PHOTO.ratio); const ctx = c.getContext('2d', { willReadFrequently: true });
    let photo = null;
    const render = () => {
      const scene = +el.querySelector('#wb-l').value, cam = +el.querySelector('#wb-k').value;
      const d = 1e6 / cam - 1e6 / scene; // > 0: câmera "acha" a luz mais quente que ela é → foto fria (azul)
      if (photo) renderPhoto(ctx, c.width, c.height, photo, {}); else drawScene(ctx, c.width, c.height, {});
      const k = Math.max(-0.55, Math.min(0.55, d * 0.0016));
      const im = ctx.getImageData(0, 0, c.width, c.height); const px = im.data;
      for (let i = 0; i < px.length; i += 4) { px[i] *= 1 - k; px[i + 1] *= 1 - Math.abs(k) * 0.12; px[i + 2] *= 1 + k; }
      ctx.putImageData(im, 0, 0);
      el.querySelector('#wb-k-v').textContent = `${cam} K`;
      el.querySelector('#wb-out').textContent = Math.abs(d) < 15 ? 'Cores neutras: o ajuste da câmera corresponde à luz da cena.' : d > 0 ? `Foto azulada: a câmera está ajustada para uma luz mais quente (${cam} K) do que a da cena (~${scene} K). Aumente o valor em K para corrigir.` : `Foto alaranjada: a câmera está ajustada para uma luz mais fria (${cam} K) do que a da cena (~${scene} K). Diminua o valor em K para corrigir.`;
    };
    el.querySelector('#wb-auto').addEventListener('click', () => { el.querySelector('#wb-k').value = el.querySelector('#wb-l').value; render(); });
    el.querySelectorAll('input,select').forEach((i) => i.addEventListener('input', render)); render();
    loadPhoto().then((img) => { const l = el.querySelector('#s-load'); if (img) { photo = img; l?.remove(); render(); } else if (l) l.textContent = 'Foto indisponível no momento; exibindo uma cena ilustrativa.'; });
    return;
  }
  if (id === 'focal') {
    // Ângulo de visão real (equivalente 35 mm, lado maior de 36 mm). A foto inteira representa a ultra-angular de 13 mm.
    const FOCALS = [[13, '0,5x (ultra-angular)'], [24, '1x (principal)'], [48, '2x'], [77, '3x'], [120, '5x']];
    el.innerHTML = `${tag('sim')}<div class="sim"><canvas role="img" aria-label="Paisagem real recortada de acordo com a distância focal escolhida"></canvas><p class="loading small muted" id="s-load">Carregando a foto…</p><div class="ctls">
      <label class="ctl"><span>Distância focal equivalente <b id="f-v"></b></span><input type="range" id="f-s" min="0" max="${FOCALS.length - 1}" step="1" value="1"></label>
      <label class="row"><input type="checkbox" id="f-frame"> Mostrar o recorte sobre a foto inteira</label>
      <p class="readout" id="f-out"></p></div></div>${photoCredit()}
      <p class="muted small">Os ângulos são calculados para a medida equivalente em 35 mm (2 × arctan(36 ÷ 2f), na horizontal). Os fatores de cada celular variam; confira os do seu aparelho na Biblioteca. A perspectiva não muda com a lente: muda com a distância até o assunto.</p>`;
    const c = canvas(el, LAB_PHOTO.ratio); const ctx = c.getContext('2d', { willReadFrequently: true });
    let photo = null;
    const fov = (f) => 2 * Math.atan(36 / (2 * f));
    const render = () => {
      const [f, name] = FOCALS[+el.querySelector('#f-s').value]; const frame = el.querySelector('#f-frame').checked;
      const w = c.width, h = c.height; const k = Math.tan(fov(f) / 2) / Math.tan(fov(13) / 2);
      const cw = w * k, ch = h * k, cx = (w - cw) / 2, cy = (h - ch) / 2;
      const draw = (sx, sy, sw, sh) => { if (photo) ctx.drawImage(photo, (sx / w) * photo.naturalWidth, (sy / h) * photo.naturalHeight, (sw / w) * photo.naturalWidth, (sh / h) * photo.naturalHeight, 0, 0, w, h); };
      if (!photo) drawScene(ctx, w, h, {});
      else if (frame) { draw(0, 0, w, h); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, 0, w, cy); ctx.fillRect(0, cy + ch, w, h - cy - ch); ctx.fillRect(0, cy, cx, ch); ctx.fillRect(cx + cw, cy, w - cx - cw, ch); ctx.strokeStyle = '#ffb547'; ctx.lineWidth = 2; ctx.strokeRect(cx, cy, cw, ch); }
      else draw(cx, cy, cw, ch);
      const deg = (fov(f) * 180) / Math.PI;
      el.querySelector('#f-v').textContent = `${f} mm · ${name}`;
      el.querySelector('#f-out').innerHTML = `Ângulo de visão horizontal: <b>${deg.toFixed(0)}°</b>. A área mostrada é <b>${(k * k * 100).toFixed(k < 0.2 ? 1 : 0)}%</b> da cena da ultra-angular. ${f >= 48 ? 'Lentes mais longas “aproximam” sem você andar e são indicadas para retratos de 1,5 a 3 m.' : f <= 13 ? 'A ultra-angular mostra muito do ambiente; mantenha pessoas longe das bordas.' : 'A principal costuma ter o maior sensor e a melhor qualidade em pouca luz.'}`;
    };
    el.querySelectorAll('input').forEach((i) => i.addEventListener('input', render)); render();
    loadPhoto().then((img) => { const l = el.querySelector('#s-load'); if (img) { photo = img; l?.remove(); render(); } else if (l) l.textContent = 'Foto indisponível no momento; exibindo uma cena ilustrativa.'; });
    return;
  }
  if (id === 'luz') {
    // Iluminação de retrato: sombreamento (Lambert) calculado em um busto desenhado em código.
    el.innerHTML = `<p class="tag sim">Simulação didática sobre uma ilustração gerada em código — representa a direção e a qualidade da luz, não um rosto real.</p><div class="sim"><canvas role="img" aria-label="Busto ilustrativo iluminado pela posição de luz escolhida"></canvas><div class="ctls">
      <label class="ctl"><span>Direção da luz (vista de cima) <b id="l-a-v"></b></span><input type="range" id="l-a" min="0" max="180" step="5" value="45"></label>
      <label class="ctl"><span>Altura da luz <b id="l-e-v"></b></span><input type="range" id="l-e" min="-20" max="70" step="5" value="30"></label>
      <label class="ctl"><span>Tamanho da fonte <b id="l-s-v"></b></span><input type="range" id="l-s" min="0" max="100" step="5" value="30"></label>
      <label class="row"><input type="checkbox" id="l-r"> Rebatedor do lado oposto</label>
      <p class="readout" id="l-out"></p></div></div>
      <p class="muted small">Ilustração gerada em código (não é uma fotografia). 0° = luz junto da câmera; 90° = luz ao lado da pessoa; 180° = luz atrás dela.</p>`;
    const c = canvas(el, 0.75); const ctx = c.getContext('2d');
    const render = () => {
      const a = +el.querySelector('#l-a').value, e = +el.querySelector('#l-e').value, s = +el.querySelector('#l-s').value / 100, refl = el.querySelector('#l-r').checked;
      const w = c.width, h = c.height; const ar = (a * Math.PI) / 180, er = (e * Math.PI) / 180;
      // Luz: x para a direita (lado da luz), y para cima, z na direção da câmera.
      const L = [Math.sin(ar) * Math.cos(er), Math.sin(er), Math.cos(ar) * Math.cos(er)];
      const wrap = 0.05 + s * 0.6; const fill = refl ? 0.28 : 0.06;
      const img = ctx.createImageData(w, h); const d = img.data;
      const cx = w / 2, cy = h * 0.42, rx = h * 0.2, ry = h * 0.26;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4; let nx, ny, nz, skin = true;
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) { nx = u; ny = -v; nz = Math.sqrt(1 - u * u - v * v); }
        else {
          const su = (x - cx) / (w * 0.36), sv = (y - h * 1.05) / (h * 0.42);
          const nu = (x - cx) / (rx * 0.45);
          if (y > cy + ry * 0.7 && Math.abs(nu) <= 1 && y < h * 0.8) { nx = nu; ny = 0; nz = Math.sqrt(1 - nu * nu); }
          else if (su * su + sv * sv <= 1) { nx = su * 0.8; ny = -sv * 0.6; nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); skin = false; }
          else { const g = 26 + (y / h) * 14; d[i] = g; d[i + 1] = g + 4; d[i + 2] = g + 12; d[i + 3] = 255; continue; }
        }
        let lam = (nx * L[0] + ny * L[1] + nz * L[2] + wrap) / (1 + wrap);
        lam = Math.max(0, lam);
        const fillL = fill * Math.max(0, -nx * Math.sign(L[0] || 1) * 0.6 + nz * 0.5);
        const lum = Math.min(1.15, lam * 0.95 + fillL + 0.03);
        const base = skin ? [222, 172, 140] : [40, 70, 130];
        d[i] = Math.min(255, base[0] * lum); d[i + 1] = Math.min(255, base[1] * lum); d[i + 2] = Math.min(255, base[2] * lum); d[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      // Traços do rosto (olhos, sobrancelhas, nariz e boca) por cima do sombreamento.
      const lit = (sx) => Math.max(0.25, Math.min(1, (sx * L[0] + 0.6 * L[2] + wrap) / (1 + wrap) + (refl ? 0.2 : 0)));
      ctx.lineCap = 'round';
      [-1, 1].forEach((sd) => {
        const ex = cx + sd * rx * 0.36, ey = cy - ry * 0.12; const k = lit(sd * 0.4);
        ctx.fillStyle = `rgba(245,240,235,${0.55 * k + 0.2})`; ctx.beginPath(); ctx.ellipse(ex, ey, rx * 0.13, ry * 0.05, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#2a1d16'; ctx.beginPath(); ctx.arc(ex, ey, ry * 0.035, 0, 7); ctx.fill();
        if (k > 0.45 && a < 150) { ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(ex + Math.sign(L[0] || 0.01) * ry * 0.012, ey - ry * 0.012, ry * 0.01, 0, 7); ctx.fill(); }
        ctx.strokeStyle = `rgba(60,38,28,${0.55 + 0.3 * (1 - k)})`; ctx.lineWidth = ry * 0.025; ctx.beginPath(); ctx.moveTo(ex - rx * 0.14, ey - ry * 0.13); ctx.quadraticCurveTo(ex, ey - ry * 0.17, ex + rx * 0.14, ey - ry * 0.12); ctx.stroke();
      });
      const nside = -Math.sign(L[0] || 0.01); const nlen = ry * 0.26;
      ctx.strokeStyle = `rgba(90,55,40,${0.35 + 0.4 * (1 - lit(0))})`; ctx.lineWidth = ry * 0.02; ctx.beginPath(); ctx.moveTo(cx, cy - ry * 0.05); ctx.quadraticCurveTo(cx + nside * rx * 0.08, cy + nlen * 0.7, cx + nside * rx * 0.02, cy + nlen); ctx.stroke();
      if (a < 150 && L[1] > -0.2) { ctx.fillStyle = `rgba(40,22,15,${0.18 + 0.3 * (1 - s)})`; ctx.beginPath(); ctx.ellipse(cx + nside * rx * Math.min(0.2, Math.abs(L[0]) * 0.25), cy + nlen + ry * 0.03 * (1 + L[1]), rx * (0.06 + Math.abs(L[0]) * 0.08), ry * (0.025 + Math.max(0, L[1]) * 0.04), 0, 0, 7); ctx.fill(); }
      ctx.strokeStyle = 'rgba(120,55,50,.75)'; ctx.lineWidth = ry * 0.025; ctx.beginPath(); ctx.moveTo(cx - rx * 0.22, cy + ry * 0.42); ctx.quadraticCurveTo(cx, cy + ry * 0.48, cx + rx * 0.22, cy + ry * 0.42); ctx.stroke();
      const name = a >= 150 ? 'Contraluz: o rosto fica escuro e o contorno ganha brilho. Exponha pelo rosto ou use um rebatedor na frente.' : a >= 75 ? 'Luz lateral (split): metade do rosto iluminada e metade na sombra. Dramática; destaca textura.' : a >= 35 ? (e >= 20 ? 'Rembrandt / loop: luz a 45° e acima dos olhos. Volume no rosto e um pequeno triângulo de luz na face em sombra (Rembrandt), ou sombra do nariz em laço (loop).' : 'Luz a 45° na altura dos olhos: volume suave, sombra do nariz curta e lateral.') : e >= 30 ? 'Borboleta (Paramount): luz de frente e alta. Sombra pequena sob o nariz; afina o rosto.' : e < 0 ? 'Luz de baixo: sombras subindo pelo rosto. Efeito de suspense, raramente favorável.' : 'Luz frontal: poucas sombras, rosto mais plano. Comum em ring lights.';
      el.querySelector('#l-a-v').textContent = `${a}°`; el.querySelector('#l-e-v').textContent = `${e}°`; el.querySelector('#l-s-v').textContent = s < 0.3 ? 'pequena (luz dura)' : s < 0.7 ? 'média' : 'grande (luz suave)';
      el.querySelector('#l-out').textContent = name + (refl ? ' O rebatedor clareia as sombras do lado oposto.' : '');
    };
    let raf = 0; const schedule = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(render); };
    el.querySelectorAll('input').forEach((i) => i.addEventListener('input', schedule)); render();
    return;
  }
  if (id === 'dof') {
    el.innerHTML = `${tag('calc')}<form class="calc" onsubmit="return false">
      <label>Distância focal real (mm)<input id="d-f" type="number" step="0.1" value="6.9"></label>
      <label>Abertura (f/)<input id="d-n" type="number" step="0.1" value="1.8"></label>
      <label>Distância do assunto (m)<input id="d-s" type="number" step="0.1" value="1.5"></label>
      <label>Círculo de confusão (mm)<input id="d-c" type="number" step="0.001" value="0.005"></label>
      </form><div class="readout" id="d-out"></div>
      <p class="muted small">Use a distância focal <b>real</b> da lente (não a equivalente 35 mm). O círculo de confusão depende do tamanho do sensor: ~0,030 mm em full frame; valores de 0,004–0,006 mm são comuns para sensores principais de celular. Os valores iniciais são apenas exemplo.</p>`;
    const out = el.querySelector('#d-out');
    const calc = () => {
      const f = +el.querySelector('#d-f').value, N = +el.querySelector('#d-n').value, s = +el.querySelector('#d-s').value * 1000, c = +el.querySelector('#d-c').value;
      if (!(f > 0 && N > 0 && s > f && c > 0)) { out.textContent = 'Preencha valores positivos (distância maior que a distância focal).'; return; }
      const H = (f * f) / (N * c) + f;
      const near = (s * (H - f)) / (H + s - 2 * f);
      const far = s >= H ? Infinity : (s * (H - f)) / (H - s);
      const m = (x) => (x === Infinity ? '∞' : (x / 1000).toFixed(2) + ' m');
      out.innerHTML = `Hiperfocal: <b>${m(H)}</b><br>Nítido de <b>${m(near)}</b> até <b>${m(far)}</b><br>Profundidade total: <b>${far === Infinity ? '∞' : m(far - near)}</b>`;
    };
    el.querySelectorAll('input').forEach((i) => i.addEventListener('input', calc)); calc(); return;
  }
  if (id === 'exposicao') {
    el.innerHTML = `${tag('calc')}<form class="calc" onsubmit="return false">
      <label>Abertura (f/)<input id="e-n" type="number" step="0.1" value="1.8"></label>
      <label>Velocidade (1/x s)<input id="e-t" type="number" step="1" value="120"></label>
      <label>ISO<input id="e-i" type="number" step="1" value="100"></label></form>
      <div class="readout" id="e-out"></div>`;
    const out = el.querySelector('#e-out');
    const calc = () => {
      const N = +el.querySelector('#e-n').value, t = 1 / +el.querySelector('#e-t').value, iso = +el.querySelector('#e-i').value;
      if (!(N > 0 && t > 0 && iso > 0)) { out.textContent = 'Preencha valores positivos.'; return; }
      const ev100 = Math.log2((N * N) / t) - Math.log2(iso / 100);
      const rows = [100, 400, 1600].map((I) => { const tt = (N * N) / Math.pow(2, ev100 + Math.log2(I / 100)); return `ISO ${I} · f/${N} · ${fmtT(+tt.toPrecision(2))}`; });
      out.innerHTML = `EV (normalizado a ISO 100): <b>${ev100.toFixed(2)}</b><br>Combinações equivalentes mantendo f/${N}:<br>${rows.join('<br>')}`;
    };
    el.querySelectorAll('input').forEach((i) => i.addEventListener('input', calc)); calc(); return;
  }
  if (id === 'paletas') {
    el.innerHTML = `${tag('tool')}<div class="calc"><label>Cor base<input id="p-c" type="color" value="#1677ff"></label>
      <label>Harmonia<select id="p-h"><option value="comp">Complementar</option><option value="ana">Análoga</option><option value="tri">Triádica</option><option value="mono">Monocromática</option></select></label></div>
      <div class="palette" id="p-out"></div>`;
    const hexToHsl = (hex) => { const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s * 100, l * 100]; };
    const hsl = (h, s, l) => `hsl(${Math.round((h + 360) % 360)} ${Math.round(s)}% ${Math.round(l)}%)`;
    const render = () => {
      const [h, s, l] = hexToHsl(el.querySelector('#p-c').value); const kind = el.querySelector('#p-h').value;
      const sets = { comp: [[h, s, l], [h, s * 0.5, 18], [h + 180, s, l], [h + 180, s * 0.4, 85], [h, 10, 50]], ana: [[h - 30, s, l], [h, s, l], [h + 30, s, l], [h, s * 0.3, 90], [h, s * 0.5, 15]], tri: [[h, s, l], [h + 120, s, l], [h + 240, s, l], [h, 10, 92], [h, 15, 12]], mono: [[h, s, 15], [h, s, 32], [h, s, l], [h, s, 70], [h, s, 90]] };
      el.querySelector('#p-out').innerHTML = sets[kind].map(([a, b, c]) => `<button class="sw" style="background:${hsl(a, b, c)}" data-c="${hsl(a, b, c)}" aria-label="Copiar ${hsl(a, b, c)}"><span>${hsl(a, b, c)}</span></button>`).join('');
      el.querySelectorAll('.sw').forEach((b) => b.addEventListener('click', () => navigator.clipboard?.writeText(b.dataset.c)));
    };
    el.querySelectorAll('input,select').forEach((i) => i.addEventListener('input', render)); render(); return;
  }
  if (id === 'composicao') {
    el.innerHTML = `${tag('tool')}<div class="calc"><label>Sobreposição<select id="g-k"><option value="tercos">Regra dos terços</option><option value="aurea">Proporção áurea (phi)</option><option value="diag">Diagonais</option><option value="centro">Centro e simetria</option></select></label></div>
      <div class="sim"><canvas role="img" aria-label="Paisagem real com linhas de composição sobrepostas"></canvas></div><p class="muted small" id="g-t"></p>${photoCredit().replace(' Os efeitos são simulados sobre ela.', '')}`;
    const c = canvas(el, LAB_PHOTO.ratio); const ctx = c.getContext('2d', { willReadFrequently: true });
    let photo = null;
    const txt = { tercos: 'Assunto em uma interseção e horizonte em uma linha.', aurea: 'Linhas em 38,2% e 61,8% — variação mais próxima do centro que os terços.', diag: 'Diagonais conduzem o olhar e dão dinamismo.', centro: 'Centralização para simetria, retratos frontais e arquitetura.' };
    const render = () => {
      const k = el.querySelector('#g-k').value; const w = c.width, h = c.height;
      if (photo) ctx.drawImage(photo, 0, 0, w, h); else drawScene(ctx, w, h, {});
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.5; ctx.beginPath();
      const lines = k === 'tercos' ? [1 / 3, 2 / 3] : k === 'aurea' ? [0.382, 0.618] : k === 'centro' ? [0.5] : [];
      lines.forEach((p) => { ctx.moveTo(w * p, 0); ctx.lineTo(w * p, h); ctx.moveTo(0, h * p); ctx.lineTo(w, h * p); });
      if (k === 'diag') { ctx.moveTo(0, 0); ctx.lineTo(w, h); ctx.moveTo(w, 0); ctx.lineTo(0, h); }
      ctx.stroke(); el.querySelector('#g-t').textContent = txt[k];
    };
    el.querySelector('#g-k').addEventListener('input', render); render();
    loadPhoto().then((img) => { if (img) { photo = img; render(); } }); return;
  }
  if (id === 'glossario') {
    el.innerHTML = `${tag('tool')}<input class="input" id="gl-q" placeholder="Filtrar termos…" aria-label="Filtrar glossário"><dl class="gloss" id="gl-l"></dl>`;
    const render = () => {
      const q = el.querySelector('#gl-q').value.toLowerCase();
      const items = glossary.filter(([a, b]) => (a + b).toLowerCase().includes(q));
      el.querySelector('#gl-l').innerHTML = items.length ? items.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('') : '<p class="empty">Nenhum termo encontrado.</p>';
    };
    el.querySelector('#gl-q').addEventListener('input', render); render(); return;
  }
  if (id === 'desafios') {
    const temas = ['sua rua', 'a cozinha', 'mãos', 'uma janela', 'sapatos', 'o céu', 'uma planta', 'um objeto vermelho', 'transporte', 'texturas'];
    const tecnicas = ['regra dos terços', 'contraluz', 'linhas-guia', 'espaço negativo', 'perspectiva de baixo', 'reflexo', 'sombras duras', 'moldura natural'];
    const restr = ['use só a ultra-angular', 'sem zoom', 'em preto e branco', 'em 15 minutos', 'apenas 5 cliques', 'com a câmera frontal', 'somente luz natural', 'formato quadrado'];
    el.innerHTML = `${tag('tool')}<div class="readout big" id="dg-o"></div><button class="btn" id="dg-b">Gerar novo desafio</button>`;
    const pick = (a) => a[Math.floor(Math.random() * a.length)];
    const gen = () => { el.querySelector('#dg-o').innerHTML = `Fotografe <b>${pick(temas)}</b> usando <b>${pick(tecnicas)}</b> — ${pick(restr)}.`; };
    el.querySelector('#dg-b').addEventListener('click', gen); gen(); return;
  }
  el.innerHTML = `<p class="empty">Ferramenta não encontrada: ${t ? t.title : id}</p>`;
}
