// Letra em pixel como nas refs 14 e 15: a palavra é desenhada pequena, sem suavizar, e ampliada em quadradinhos.
// <canvas class="px" data-t="texto" data-fonte="700 Poppins" data-tam="200" data-cel="7" data-cor="#1f2fd8" data-w="560">
window.pixel = async () => { for (const c of document.querySelectorAll('canvas.px')) await document.fonts.load(c.dataset.fonte.split(' ')[0] + ' 40px ' + c.dataset.fonte.split(' ').slice(1).join(' ')); document.querySelectorAll('canvas.px').forEach(c => {
  const t = c.dataset.t, cel = +c.dataset.cel, cor = c.dataset.cor;
  let tam = +c.dataset.tam;
  const m = document.createElement('canvas').getContext('2d');
  m.font = `${c.dataset.fonte.split(' ')[0]} ${tam}px ${c.dataset.fonte.split(' ').slice(1).join(' ')}`;
  if (c.dataset.w) { tam = tam * (+c.dataset.w) / m.measureText(t).width; }
  const s = tam / cel, fonte = `${c.dataset.fonte.split(' ')[0]} ${s}px ${c.dataset.fonte.split(' ').slice(1).join(' ')}`;
  const p = document.createElement('canvas'), q = p.getContext('2d'); q.font = fonte;
  const mt = q.measureText(t), W = Math.ceil(mt.width) + 4, H = Math.ceil(s * 1.25) + 4;
  p.width = W; p.height = H; q.font = fonte; q.textBaseline = 'alphabetic'; q.fillText(t, 2, Math.ceil(s * 0.95) + 2);
  const d = q.getImageData(0, 0, W, H).data;
  c.width = W * cel; c.height = H * cel; const g = c.getContext('2d'); g.fillStyle = cor;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 120) g.fillRect(x * cel, y * cel, cel, cel);
}); };
const _aj = window.ajustar; window.ajustar = async () => { _aj && _aj(); await window.pixel(); };
