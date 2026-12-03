// Linha da ref 15: letra normal e algumas letras [assim] em pixel (a mesma fonte desenhada pequena e ampliada).
// <canvas class="mx" data-t="[U]sar z[o]om" data-fonte="500 Arimo" data-tam="140" data-cel="14" data-cor="#1d3aa3" data-ls="-0.03">
window.misto = async () => {
  for (const c of document.querySelectorAll('canvas.mx')) {
    const [peso, ...fam] = c.dataset.fonte.split(' '); const familia = fam.join(' ');
    await document.fonts.load(`${peso} 40px ${familia}`);
    const tam = +c.dataset.tam, cel = +c.dataset.cel, ls = (+c.dataset.ls || 0) * tam, cor = c.dataset.cor;
    const partes = []; c.dataset.t.replace(/\[(.)\]|(.)/gu, (_, p, n) => partes.push(p ? [p, 1] : [n, 0]));
    const m = document.createElement('canvas').getContext('2d'); m.font = `${peso} ${tam}px ${familia}`;
    const larg = partes.reduce((s, [ch]) => s + m.measureText(ch).width + ls, 0);
    c.width = Math.ceil(larg + tam * 0.3); c.height = Math.ceil(tam * 1.3);
    const g = c.getContext('2d'); g.font = m.font; g.fillStyle = cor; const base = Math.round(tam * 1.0);
    let x = 0; g.imageSmoothingEnabled = false;
    for (const [ch, px] of partes) {
      const w = m.measureText(ch).width;
      if (!px) g.fillText(ch, x, base);
      else {
        // a letra em tamanho real, depois cada quadrado de cel x cel vira cheio ou vazio (cobertura > 45%)
        const p = document.createElement('canvas'), q = p.getContext('2d');
        p.width = Math.ceil(w + cel * 2); p.height = c.height; q.font = g.font; q.fillText(ch, cel, base);
        const d = q.getImageData(0, 0, p.width, p.height).data;
        for (let yy = 0; yy + cel <= p.height; yy += cel) for (let xx = 0; xx + cel <= p.width; xx += cel) {
          let soma = 0; for (let j = 0; j < cel; j++) for (let i = 0; i < cel; i++) soma += d[((yy + j) * p.width + xx + i) * 4 + 3];
          if (soma / (cel * cel * 255) > 0.5) g.fillRect(Math.round(x - cel + xx), yy, cel + 1, cel + 1);
        }
      }
      x += w + ls;
    }
  }
};
const _am = window.ajustar; window.ajustar = async () => { _am && await _am(); await window.misto(); };
