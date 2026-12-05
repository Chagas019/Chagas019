/* MOBILE CAMERA LAB — cenas fotográficas procedurais.
   Todas as "fotos" da página são desenhadas em canvas: zero download de imagem,
   nitidez em qualquer densidade de tela e controle total para os simuladores. */
(function () {
  'use strict';

  function rng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function ridge(r, octaves, sharp) {
    const comps = [];
    for (let i = 0; i < octaves; i++) {
      comps.push({ f: (1.2 + r() * 1.6) * Math.pow(2, i), a: 1 / Math.pow(1.9, i), p: r() * Math.PI * 2 });
    }
    return function (x) {
      let v = 0, n = 0;
      for (const c of comps) {
        const s = Math.sin(x * c.f * Math.PI + c.p);
        v += c.a * (sharp ? 1 - Math.abs(s) : s * 0.5 + 0.5);
        n += c.a;
      }
      return v / n;
    };
  }

  function vignette(ctx, w, h, strength) {
    const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.hypot(w, h) * 0.6);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,' + (strength == null ? 0.6 : strength) + ')');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  function stars(ctx, w, h, r, count, maxY) {
    for (let i = 0; i < count; i++) {
      const x = r() * w, y = Math.pow(r(), 1.4) * maxY;
      const a = 0.15 + r() * 0.7, s = r() < 0.04 ? 1.6 : 0.4 + r() * 0.8;
      ctx.fillStyle = 'rgba(220,232,255,' + a.toFixed(2) + ')';
      ctx.fillRect(x, y, s, s);
    }
  }

  /* Lago na hora azul: montanhas em camadas, névoa e reflexo. */
  function landscape(ctx, w, h, o) {
    const r = rng(o.seed || 11);
    const hz = h * (o.horizon || 0.6);
    const sunX = w * (o.sunX == null ? 0.62 : o.sunX);

    let g = ctx.createLinearGradient(0, 0, 0, hz);
    g.addColorStop(0, '#02040b');
    g.addColorStop(0.4, '#06163a');
    g.addColorStop(0.75, '#123f9e');
    g.addColorStop(0.93, '#4f86ff');
    g.addColorStop(1, '#ffb08a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, hz + 2);

    stars(ctx, w, h, r, Math.round((w * h) / 2600), hz * 0.6);

    g = ctx.createRadialGradient(sunX, hz, 0, sunX, hz, w * 0.55);
    g.addColorStop(0, 'rgba(255,190,150,0.75)');
    g.addColorStop(0.12, 'rgba(120,170,255,0.45)');
    g.addColorStop(1, 'rgba(40,90,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, hz + 2);

    const layers = [
      { amp: 0.30, col: ['#3a63b8', '#1b3778'], off: 0.0, sharp: true },
      { amp: 0.22, col: ['#1d3a7e', '#0e2050'], off: 0.01, sharp: true },
      { amp: 0.14, col: ['#0d1c42', '#070f26'], off: 0.015, sharp: false },
      { amp: 0.08, col: ['#060c1c', '#03060e'], off: 0.02, sharp: false }
    ];
    layers.forEach(function (L, i) {
      const f = ridge(r, 5, L.sharp);
      const base = hz + h * L.off;
      ctx.beginPath();
      ctx.moveTo(0, base);
      for (let x = 0; x <= w + 4; x += 3) {
        const v = f(x / w + i * 0.37);
        ctx.lineTo(x, base - h * L.amp * (0.35 + v * 0.75) * (0.7 + 0.3 * Math.sin(x / w * 3 + i)));
      }
      ctx.lineTo(w, base);
      ctx.closePath();
      const lg = ctx.createLinearGradient(0, base - h * L.amp, 0, base);
      lg.addColorStop(0, L.col[0]);
      lg.addColorStop(1, L.col[1]);
      ctx.fillStyle = lg;
      ctx.fill();
      // névoa entre camadas
      const fg = ctx.createLinearGradient(0, base - h * 0.06, 0, base);
      fg.addColorStop(0, 'rgba(110,150,255,0)');
      fg.addColorStop(1, 'rgba(110,150,255,' + (0.22 - i * 0.04) + ')');
      ctx.fillStyle = fg;
      ctx.fillRect(0, base - h * 0.06, w, h * 0.06);
    });

    // luzes da margem
    for (let i = 0; i < w / 14; i++) {
      const x = r() * w, warm = r() < 0.6;
      ctx.fillStyle = warm ? 'rgba(255,200,140,0.9)' : 'rgba(160,200,255,0.9)';
      ctx.fillRect(x, hz + h * 0.018 - r() * 3, 1.4, 1.4);
    }

    // reflexo
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.translate(0, hz * 2 + h * 0.04);
    ctx.scale(1, -1);
    ctx.drawImage(ctx.canvas, 0, 0, ctx.canvas.width, ctx.canvas.height * (hz / h), 0, 0, w, hz);
    ctx.restore();
    g = ctx.createLinearGradient(0, hz, 0, h);
    g.addColorStop(0, 'rgba(3,8,22,0.35)');
    g.addColorStop(1, 'rgba(1,3,8,0.92)');
    ctx.fillStyle = g;
    ctx.fillRect(0, hz + h * 0.02, w, h);

    // ondulações
    for (let i = 0; i < 260; i++) {
      const y = hz + h * 0.03 + Math.pow(r(), 1.6) * (h - hz);
      const spread = (y - hz) / (h - hz);
      const x = sunX + (r() - 0.5) * w * (0.15 + spread * 0.9);
      const len = 6 + r() * 60 * (0.4 + spread);
      ctx.fillStyle = 'rgba(170,205,255,' + (0.05 + r() * 0.25 * (1 - spread * 0.6)).toFixed(2) + ')';
      ctx.fillRect(x - len / 2, y, len, 1);
    }
    vignette(ctx, w, h, 0.55);
  }

  /* Cidade noturna com rastros de luz. o.trails 0..1 controla o comprimento. */
  function city(ctx, w, h, o) {
    const r = rng(o.seed || 23);
    const ground = h * (o.ground || 0.66);
    let g = ctx.createLinearGradient(0, 0, 0, ground);
    g.addColorStop(0, '#03050d');
    g.addColorStop(0.6, '#0a1a44');
    g.addColorStop(1, '#2a56c9');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, ground);
    stars(ctx, w, h, r, Math.round((w * h) / 9000), ground * 0.4);

    // prédios em duas profundidades
    [0.55, 1].forEach(function (depth) {
      let x = -10;
      while (x < w + 10) {
        const bw = w * (0.025 + r() * 0.06) * depth;
        const bh = h * (0.12 + Math.pow(r(), 1.5) * 0.5) * (depth === 1 ? 1 : 1.15);
        const top = ground - bh;
        const c = depth === 1 ? 6 + r() * 6 : 18 + r() * 10;
        ctx.fillStyle = 'rgb(' + (c | 0) + ',' + ((c + 4) | 0) + ',' + ((c + 16) | 0) + ')';
        ctx.fillRect(x, top, bw, bh);
        if (depth === 1 && bh > h * 0.4 && r() < 0.5) {
          ctx.fillRect(x + bw / 2 - 1, top - h * 0.05, 2, h * 0.05);
          ctx.fillStyle = '#ff3b4a';
          ctx.fillRect(x + bw / 2 - 1.5, top - h * 0.05, 3, 3);
        }
        const cols = Math.max(2, (bw / 7) | 0), rows = (bh / 9) | 0;
        for (let cx = 0; cx < cols; cx++) for (let ry = 1; ry < rows; ry++) {
          if (r() < (depth === 1 ? 0.28 : 0.18)) {
            const warm = r() < 0.55;
            ctx.fillStyle = warm ? 'rgba(255,214,150,' + (0.35 + r() * 0.6).toFixed(2) + ')' : 'rgba(150,195,255,' + (0.35 + r() * 0.6).toFixed(2) + ')';
            ctx.fillRect(x + 2 + cx * (bw - 3) / cols, top + ry * 9, 2.2 * depth, 3 * depth);
          }
        }
        x += bw + r() * 4;
      }
    });

    // rua molhada + reflexo
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.translate(0, ground * 2);
    ctx.scale(1, -1);
    ctx.drawImage(ctx.canvas, 0, 0, ctx.canvas.width, ctx.canvas.height * (ground / h), 0, 0, w, ground);
    ctx.restore();
    g = ctx.createLinearGradient(0, ground, 0, h);
    g.addColorStop(0, 'rgba(4,8,20,0.45)');
    g.addColorStop(1, 'rgba(2,3,8,0.95)');
    ctx.fillStyle = g;
    ctx.fillRect(0, ground, w, h - ground);

    if (o.trails !== -1) drawTrails(ctx, w, h, o.trails == null ? 0.8 : o.trails, ground, o.seed || 23);
    if (o.vignette !== false) vignette(ctx, w, h, 0.55);
  }

  function drawTrails(ctx, w, h, len, ground, seed) {
    const r = rng(seed * 7 + 3);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    const lanes = 7;
    for (let i = 0; i < lanes; i++) {
      const red = i % 2 === 0;
      const y0 = ground + (h - ground) * (0.12 + i * 0.11);
      const curve = (h - ground) * (0.08 + r() * 0.1);
      const start = r();
      const L = Math.max(0.004, len) * (0.75 + r() * 0.5);
      const color = red ? '255,70,80' : '225,238,255';
      const width = 1.2 + i * 0.5;
      const steps = 48;
      [[width * 5, 0.08], [width * 2.2, 0.25], [width, 0.95]].forEach(function (pass) {
        ctx.strokeStyle = 'rgba(' + color + ',' + pass[1] + ')';
        ctx.lineWidth = pass[0];
        ctx.beginPath();
        for (let s = 0; s <= steps; s++) {
          const t = start - L / 2 + (L * s) / steps;
          const x = (red ? t : 1 - t) * w * 1.3 - w * 0.15;
          const y = y0 + Math.sin(t * Math.PI) * curve;
          if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });
    }
    ctx.restore();
  }

  /* Bokeh: luzes fora de foco. */
  function bokeh(ctx, w, h, o) {
    const r = rng(o.seed || 5);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#020510');
    g.addColorStop(1, '#0a1838');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const n = 70;
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, rad = (0.02 + Math.pow(r(), 2) * 0.12) * Math.min(w, h) * (o.size || 1);
      const hue = r();
      const col = hue < 0.55 ? '70,130,255' : hue < 0.8 ? '120,210,255' : hue < 0.93 ? '255,255,255' : '255,170,120';
      const a = 0.12 + r() * 0.35;
      const rg = ctx.createRadialGradient(x, y, 0, x, y, rad);
      rg.addColorStop(0, 'rgba(' + col + ',' + (a * 0.55) + ')');
      rg.addColorStop(0.82, 'rgba(' + col + ',' + a + ')');
      rg.addColorStop(0.92, 'rgba(' + col + ',' + (a * 1.4) + ')');
      rg.addColorStop(1, 'rgba(' + col + ',0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    vignette(ctx, w, h, 0.5);
  }

  /* Céu noturno com Via Láctea. */
  function astro(ctx, w, h, o) {
    const r = rng(o.seed || 41);
    let g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#01020a');
    g.addColorStop(0.7, '#071233');
    g.addColorStop(0.86, '#1b3a86');
    g.addColorStop(1, '#03060f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    stars(ctx, w, h, r, Math.round((w * h) / 700), h * 0.85);
    // faixa galáctica
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 90; i++) {
      const t = r();
      const x = t * w * 1.2 - w * 0.1, y = h * 0.85 - t * h * 0.8 + (r() - 0.5) * h * 0.12;
      const rad = Math.min(w, h) * (0.04 + r() * 0.1);
      const rg = ctx.createRadialGradient(x, y, 0, x, y, rad);
      const c = r() < 0.6 ? '90,120,255' : r() < 0.7 ? '170,110,255' : '255,200,170';
      rg.addColorStop(0, 'rgba(' + c + ',0.10)');
      rg.addColorStop(1, 'rgba(' + c + ',0)');
      ctx.fillStyle = rg;
      ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    for (let i = 0; i < (w * h) / 300; i++) {
      const t = r();
      const x = t * w * 1.2 - w * 0.1, y = h * 0.85 - t * h * 0.8 + (r() + r() + r() - 1.5) * h * 0.1;
      ctx.fillStyle = 'rgba(230,236,255,' + (r() * 0.6).toFixed(2) + ')';
      ctx.fillRect(x, y, 0.8, 0.8);
    }
    ctx.restore();
    const f = ridge(r, 5, false);
    ctx.fillStyle = '#010205';
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + 3; x += 3) ctx.lineTo(x, h * 0.9 - h * 0.14 * f(x / w));
    ctx.lineTo(w, h);
    ctx.fill();
    vignette(ctx, w, h, 0.5);
  }

  /* Primeiro plano para o simulador: poste e guarda-corpo em silhueta, com luz de contorno. */
  function foreground(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const px = w * 0.2;
    // guarda-corpo
    ctx.fillStyle = '#05070c';
    ctx.fillRect(0, h * 0.78, w * 0.55, h * 0.022);
    for (let i = 0; i < 9; i++) ctx.fillRect(i * w * 0.065, h * 0.78, w * 0.008, h * 0.25);
    ctx.fillRect(0, h * 0.9, w * 0.55, h * 0.012);
    // poste
    ctx.fillRect(px - w * 0.009, h * 0.12, w * 0.018, h * 0.9);
    ctx.beginPath();
    ctx.moveTo(px - w * 0.004, h * 0.13);
    ctx.quadraticCurveTo(px + w * 0.02, h * 0.05, px + w * 0.09, h * 0.075);
    ctx.lineTo(px + w * 0.09, h * 0.088);
    ctx.quadraticCurveTo(px + w * 0.025, h * 0.07, px + w * 0.006, h * 0.14);
    ctx.fill();
    ctx.fillRect(px + w * 0.07, h * 0.08, w * 0.045, h * 0.02);
    // lâmpada
    const lg = ctx.createRadialGradient(px + w * 0.092, h * 0.105, 0, px + w * 0.092, h * 0.105, w * 0.09);
    lg.addColorStop(0, 'rgba(255,236,200,1)');
    lg.addColorStop(0.08, 'rgba(255,214,160,0.85)');
    lg.addColorStop(0.4, 'rgba(255,170,110,0.15)');
    lg.addColorStop(1, 'rgba(255,170,110,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(px - w * 0.05, 0, w * 0.3, h * 0.3);
    // luz de contorno azul
    ctx.fillStyle = 'rgba(90,150,255,0.55)';
    ctx.fillRect(px + w * 0.007, h * 0.16, w * 0.003, h * 0.62);
  }

  const MAP = { landscape: landscape, city: city, bokeh: bokeh, astro: astro };

  function render(type, w, h, opts) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    const ctx = c.getContext('2d');
    if (type === 'foreground') foreground(ctx, c.width, c.height);
    else (MAP[type] || landscape)(ctx, c.width, c.height, opts || {});
    return c;
  }

  /* Desenha a cena num <canvas> visível respeitando o tamanho CSS e a densidade de pixels. */
  function paint(canvas, type, opts) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(2, Math.round(rect.width * dpr)), h = Math.max(2, Math.round(rect.height * dpr));
    if (canvas.width === w && canvas.height === h && canvas.dataset.painted === type) return;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    (MAP[type] || landscape)(ctx, w, h, opts || {});
    canvas.dataset.painted = type;
  }

  window.MCLScenes = { render: render, paint: paint, drawTrails: drawTrails, rng: rng };
})();
