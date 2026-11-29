/* BÍBLIA QUEST — os seis minijogos
 * Cada jogo recebe um "ctx" (criado em app.js) com HUD, pontuação, combo,
 * cronômetro e a função fim(resultado). */
(function () {
  const U = BQ.util, D = BQ.DATA, S = BQ.store;
  const { esc } = U;
  const L = ['A', 'B', 'C', 'D'];
  const dTag = d => `<span class="tag d${d}">${['', 'Fácil', 'Médio', 'Difícil'][d]}</span>`;
  const deTag = x => x ? '<span class="tag deut">Deuterocanônico</span>' : '';

  /* Alternativas de múltipla escolha. Devolve a promessa da resposta. */
  function multipla(box, alternativas, correta, opts = {}) {
    return new Promise(resolve => {
      const lista = U.shuffle(alternativas, opts.rng);
      const wrap = U.el(`<div class="opts ${lista.every(a => a.length < 28) ? 'two' : ''}"></div>`);
      lista.forEach((a, i) => {
        const b = U.el(`<button class="opt" style="animation-delay:${i * 60}ms"><span class="k">${L[i]}</span><span>${esc(a)}</span></button>`);
        b.dataset.v = a;
        b.onclick = () => {
          if (wrap.classList.contains('locked')) return;
          wrap.classList.add('locked');
          const ok = a === correta;
          b.classList.add(ok ? 'correct' : 'wrong');
          if (!ok) U.$$('.opt', wrap).forEach(o => { if (o.dataset.v === correta) o.classList.add('correct'); else if (o !== b) o.classList.add('dim'); });
          resolve({ ok, el: b });
        };
        wrap.appendChild(b);
      });
      wrap.revelar = () => { wrap.classList.add('locked'); U.$$('.opt', wrap).forEach(o => o.classList.add(o.dataset.v === correta ? 'correct' : 'dim')); resolve({ ok: false, el: null, tempo: true }); };
      wrap.eliminar = (n) => { U.shuffle(U.$$('.opt', wrap).filter(o => o.dataset.v !== correta && !o.classList.contains('gone'))).slice(0, n).forEach(o => o.classList.add('gone')); };
      box.appendChild(wrap);
      box._opts = wrap;
    });
  }

  function feedback(box, ok, titulo, texto, ref) {
    box.appendChild(U.el(`<div class="feedback ${ok ? 'ok' : 'no'}"><div class="fh">${ok ? '✅' : '❌'} ${esc(titulo)}</div><div>${esc(texto)}</div>${ref ? `<div class="ref">📖 ${esc(ref)}</div>` : ''}</div>`));
  }
  function botaoProximo(box, txt = 'Próxima ➜') {
    return new Promise(r => {
      const row = U.el(`<div class="next-row"><button class="btn btn-gold">${txt}</button></div>`);
      row.firstChild.onclick = () => { BQ.som.clique(); r(); };
      box.appendChild(row); row.firstChild.focus({ preventScroll: true });
      setTimeout(() => row.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
    });
  }
  const timerHTML = s => `<div class="timer"><svg viewBox="0 0 64 64"><circle class="bg" cx="32" cy="32" r="28"/><circle class="fg" cx="32" cy="32" r="28" stroke-dasharray="175.9" stroke-dashoffset="0"/></svg><b>${s}</b></div>`;

  const G = {};

  /* ===================== 1. QUEM SOU EU? ===================== */
  G.quem = async function (ctx) {
    const RODADAS = 5;
    const lista = U.escolher(D.personagens, RODADAS, S.vistos());
    S.marcarVisto(lista.map(p => p.id));
    let acertos = 0, deutero = 0;
    for (let i = 0; i < lista.length; i++) {
      const p = lista[i];
      ctx.hud({ progresso: i / RODADAS, sub: `Personagem ${i + 1}/${RODADAS}` });
      const outros = U.shuffle(D.personagens.filter(x => x.id !== p.id)).slice(0, 3).map(x => x.nome);
      const box = ctx.limpar(`<div class="card qcard gold-edge"><div class="mystery-face">?</div><div class="qtext">Quem sou eu?</div><div class="clues"></div><div class="ans"></div><div class="row" style="margin-top:12px;gap:8px"><button class="btn btn-line btn-sm grow" data-a="pista">🔓 Próxima pista</button><button class="btn btn-ghost btn-sm" data-a="elim">✂️ Eliminar 2 · 20🪙</button></div></div>`);
      const clues = U.$('.clues', box), ans = U.$('.ans', box);
      let mostradas = 0;
      const mostrar = () => {
        clues.innerHTML = p.pistas.map((t, k) => k < mostradas + 1
          ? `<div class="clue ${k === mostradas ? 'show' : ''}"><span class="n">${k + 1}</span><span>${esc(t)}</span></div>`
          : `<div class="clue hidden">🔒 Pista ${k + 1} — vale menos pontos</div>`).join('');
        U.$('[data-a=pista]', box).disabled = mostradas >= 2;
        U.$('[data-a=pista]', box).textContent = mostradas >= 2 ? 'Todas as pistas reveladas' : `🔓 Próxima pista (vale ${[300, 200, 100][mostradas + 1]})`;
      };
      mostrar();
      U.$('[data-a=pista]', box).onclick = () => { BQ.som.clique(); mostradas++; mostrar(); };
      const elim = U.$('[data-a=elim]', box);
      elim.onclick = () => { if (!S.gastar(20)) return ctx.toast('🪙 Moedas insuficientes'); BQ.som.moeda(); box._opts.eliminar(2); elim.disabled = true; ctx.atualizarTopo(); };
      const r = await multipla(ans, [p.nome, ...outros], p.nome);
      U.$$('.row button', box).forEach(b => b.disabled = true);
      U.$('.mystery-face', box).textContent = p.nome[0];
      if (r.ok) {
        const pts = [300, 200, 100][mostradas];
        acertos++; if (p.id === 'judite' || p.id === 'tobias' || p.id === 'macabeu') deutero++;
        ctx.acerto(r.el, pts);
        feedback(box, true, `Isso! É ${p.nome}. +${pts} com ${mostradas + 1} pista${mostradas ? 's' : ''}`, p.exp, p.ref);
      } else {
        ctx.erro(r.el);
        feedback(box, false, `Era ${p.nome}.`, p.exp, p.ref);
      }
      await botaoProximo(box, i === RODADAS - 1 ? 'Ver resultado 🏆' : 'Próximo personagem ➜');
    }
    ctx.fim({ acertos, total: RODADAS, concluido: true, deutero });
  };

  /* ===================== 2. CORRIDA CONTRA O TEMPO ===================== */
  G.corrida = async function (ctx) {
    const N = 10, T = 10;
    const rng = ctx.semente ? U.rng(ctx.semente) : Math.random;
    // mistura dificuldades: 4 fáceis, 4 médias, 2 difíceis
    const por = d => D.perguntas.filter(q => q.d === d);
    const vistos = ctx.semente ? [] : S.vistos();
    let qs = [...U.escolher(por(1), 4, vistos, rng), ...U.escolher(por(2), 4, vistos, rng), ...U.escolher(por(3), 2, vistos, rng)];
    if (!ctx.semente) S.marcarVisto(qs.map(q => q.id));
    let acertos = 0, deutero = 0, congelou = false;
    await ctx.contagem();
    for (let i = 0; i < N; i++) {
      const q = qs[i];
      ctx.hud({ progresso: i / N, sub: `Pergunta ${i + 1}/${N}` });
      const box = ctx.limpar(`<div class="card qcard">${timerHTML(T)}<div class="qmeta">${dTag(q.d)}${deTag(q.deutero)}</div><div class="qtext">${esc(q.q)}</div><div class="ans"></div><div class="row" style="justify-content:center;margin-top:12px"><button class="btn btn-ghost btn-sm" data-a="gelo" ${congelou ? 'disabled' : ''}>❄️ Congelar 5s · 25🪙</button></div></div>`);
      const ans = U.$('.ans', box);
      const p = multipla(ans, q.a, q.a[0], { rng });
      const tm = ctx.cronometro(T, U.$('.timer', box), () => ans._opts.revelar());
      U.$('[data-a=gelo]', box).onclick = (e) => {
        if (!S.gastar(25)) return ctx.toast('🪙 Moedas insuficientes');
        BQ.som.moeda(); congelou = true; e.currentTarget.disabled = true; tm.congelar(5); ctx.atualizarTopo();
      };
      const r = await p; const rest = tm.parar();
      U.$('[data-a=gelo]', box).disabled = true;
      if (r.ok) {
        const pts = 50 + Math.round(rest * 15);
        acertos++; if (q.deutero) deutero++;
        ctx.acerto(r.el, pts);
        feedback(box, true, `Correto! +${pts} (${rest.toFixed(1)}s restantes)`, q.exp, q.ref);
      } else {
        ctx.erro(r.el);
        feedback(box, false, r.tempo ? `Tempo esgotado! Resposta: ${q.a[0]}` : `Resposta: ${q.a[0]}`, q.exp, q.ref);
      }
      await botaoProximo(box, i === N - 1 ? 'Ver resultado 🏆' : 'Próxima ➜');
    }
    ctx.fim({ acertos, total: N, concluido: true, deutero });
  };

  /* ===================== 3. ENCONTRE AS PISTAS ===================== */
  const fundos = {
    chuva: { ceu: ['#4b6cb7', '#9cc3e6'], chao: '#2f6b4f', chao2: '#3f8a5f', sol: '#fff2b3' },
    vale: { ceu: ['#f3a56b', '#ffe0a8'], chao: '#9c7a3c', chao2: '#b8934c', sol: '#fff1c1' },
    noite: { ceu: ['#0b1238', '#2b2f78'], chao: '#3b2f4a', chao2: '#4d3c5c', sol: '#f4f1d0' },
    campo: { ceu: ['#5aa9e6', '#c7ecff'], chao: '#4c9a2a', chao2: '#6dbb3c', sol: '#fff7b0' },
    acampamento: { ceu: ['#2a1b4d', '#c86b4d'], chao: '#6d4c2f', chao2: '#80603c', sol: '#ffd27a' }
  };
  function svgCena(tema, rng) {
    const f = fundos[tema] || fundos.campo;
    const morros = Array.from({ length: 3 }, (_, k) => {
      const y = 170 + k * 28; let d = `M0 ${y}`;
      for (let x = 0; x <= 400; x += 40) d += ` Q${x + 20} ${y - 20 - rng() * 30} ${x + 40} ${y - rng() * 10}`;
      return `<path d="${d} L400 300 L0 300Z" fill="${k % 2 ? f.chao2 : f.chao}" opacity="${0.75 + k * .1}"/>`;
    }).join('');
    const arbustos = Array.from({ length: 14 }, () => `<ellipse cx="${rng() * 400}" cy="${150 + rng() * 140}" rx="${12 + rng() * 26}" ry="${8 + rng() * 14}" fill="${f.chao2}" opacity=".9"/>`).join('');
    const pedras = Array.from({ length: 10 }, () => `<ellipse cx="${rng() * 400}" cy="${190 + rng() * 100}" rx="${5 + rng() * 10}" ry="${4 + rng() * 6}" fill="#8a8170" opacity=".7"/>`).join('');
    const nuvens = tema === 'noite' ? Array.from({ length: 40 }, () => `<circle cx="${rng() * 400}" cy="${rng() * 140}" r="${rng() * 1.3 + .3}" fill="#fff" opacity="${.4 + rng() * .6}"/>`).join('')
      : Array.from({ length: 4 }, () => { const x = rng() * 360, y = 20 + rng() * 70; return `<g fill="#fff" opacity=".7"><ellipse cx="${x}" cy="${y}" rx="34" ry="12"/><ellipse cx="${x + 20}" cy="${y - 8}" rx="22" ry="12"/></g>`; }).join('');
    const extra = tema === 'chuva' ? '<path d="M40 175 h130 l-18 26 h-94z" fill="#6b4423"/><rect x="70" y="150" width="70" height="25" fill="#8b5a2b"/>'
      : tema === 'acampamento' ? '<path d="M290 190 l35-50 l35 50z" fill="#c9a36a"/><path d="M60 200 l25-36 l25 36z" fill="#b58d55"/><rect x="320" y="70" width="60" height="80" fill="#5b4a3a" opacity=".6"/>'
      : tema === 'noite' ? '<path d="M150 230 q50 -60 100 0z" fill="#1a1426"/>' : '';
    return `<svg class="bgsvg" viewBox="0 0 400 300" preserveAspectRatio="none"><defs><linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${f.ceu[0]}"/><stop offset="1" stop-color="${f.ceu[1]}"/></linearGradient></defs><rect width="400" height="300" fill="url(#ceu)"/><circle cx="${300 + rng() * 60}" cy="${40 + rng() * 20}" r="20" fill="${f.sol}" opacity=".9"/>${nuvens}${morros}${extra}${arbustos}${pedras}</svg>`;
  }

  G.pistas = async function (ctx) {
    const p = S.ativo();
    const idx = await ctx.escolherFase('Escolha a cena', D.cenas.map((c, i) => ({
      icone: c.alvos[0].e, titulo: c.titulo, sub: c.ref + (c.deutero ? ' · deuterocanônico' : ''),
      bloqueada: i >= p.desbloqueio.pistas, feita: !!p.resolvidos.pistas[c.id]
    })));
    if (idx == null) return;
    const cena = D.cenas[idx];
    ctx.hud({ sub: `Cena ${idx + 1}/${D.cenas.length} · ${cena.ref}` });
    const TEMPO = 75;
    const box = ctx.limpar(`<div class="card" style="padding:12px"><div class="row" style="margin-bottom:8px"><div class="grow"><b style="font-family:var(--f-title);color:var(--gold-hi)">${esc(cena.titulo)}</b><div class="muted" style="font-size:13px">${esc(cena.intro)}</div></div>${timerHTML(TEMPO)}</div><div class="scene-wrap"></div><div class="targets"></div><div class="row" style="gap:8px"><button class="btn btn-ghost btn-sm grow" data-a="dica">💡 Revelar um objeto · 30🪙</button></div><div class="info"></div></div>`);
    U.$('.timer', box).style.margin = '0';
    const wrap = U.$('.scene-wrap', box), tg = U.$('.targets', box), info = U.$('.info', box);
    const rng = Math.random;
    wrap.innerHTML = svgCena(cena.tema, rng);
    // posições em grade com variação, para não sobrepor
    const cols = 6, rows = 4, slots = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) slots.push([(c + .5) / cols * 100, (r + .55) / rows * 100]);
    const usados = U.shuffle(slots);
    const itens = U.shuffle([...cena.alvos.map(a => ({ ...a, alvo: true })), ...cena.iscas.map(e => ({ e, alvo: false }))]);
    let achados = 0, acertos = 0, erros = 0, acabou = false;
    tg.innerHTML = cena.alvos.map(a => `<span class="target" data-e="${a.e}">${esc(a.n)}</span>`).join('');
    itens.forEach((it, i) => {
      const [x, y] = usados[i];
      const b = U.el(`<button class="hid" aria-label="objeto"></button>`);
      b.textContent = it.e;
      b.style.left = (x + (rng() - .5) * 8) + '%'; b.style.top = (y + (rng() - .5) * 10) + '%';
      b.style.setProperty('--rot', ((rng() - .5) * 70) + 'deg');
      b.style.setProperty('--op', (.55 + rng() * .3).toFixed(2));
      b.onclick = () => {
        if (acabou) return;
        if (it.alvo) {
          b.classList.add('found'); achados++; acertos++;
          U.$(`.target[data-e="${it.e}"]`, tg).classList.add('found');
          ctx.acerto(b, 100);
          info.innerHTML = `<div class="feedback ok"><div class="fh">✅ ${esc(it.n)}</div><div>${esc(it.exp)}</div></div>`;
          if (achados === cena.alvos.length) terminar(true);
        } else {
          erros++; b.classList.remove('miss'); void b.offsetWidth; b.classList.add('miss');
          ctx.erro(b, -20); tm.somar(-5);
          info.innerHTML = `<div class="feedback no"><div class="fh">❌ Esse objeto não faz parte desta história</div><div>−5 segundos</div></div>`;
        }
      };
      wrap.appendChild(b);
    });
    // folhagens semi-transparentes por cima: deixam os objetos "escondidos"
    for (let k = 0; k < 9; k++) {
      const c = document.createElement('div'); c.className = 'cover';
      const s = 40 + rng() * 60;
      Object.assign(c.style, { left: rng() * 92 + '%', top: 30 + rng() * 66 + '%', width: s + 'px', height: s * .7 + 'px', background: `radial-gradient(circle, ${fundos[cena.tema].chao2}cc 30%, transparent 70%)`, transform: 'translate(-50%,-50%)' });
      wrap.appendChild(c);
    }
    U.$('[data-a=dica]', box).onclick = () => {
      const falta = U.$$('.hid', wrap).filter(b => !b.classList.contains('found') && cena.alvos.some(a => a.e === b.textContent));
      if (!falta.length) return;
      if (!S.gastar(30)) return ctx.toast('🪙 Moedas insuficientes');
      BQ.som.moeda(); ctx.atualizarTopo();
      const b = falta[0]; b.classList.remove('hint'); void b.offsetWidth; b.classList.add('hint');
    };
    let resolver;
    const fimP = new Promise(r => resolver = r);
    const tm = ctx.cronometro(TEMPO, U.$('.timer', box), () => terminar(false));
    function terminar(ok) {
      if (acabou) return; acabou = true;
      const rest = tm.parar();
      if (ok) ctx.somar(Math.round(rest * 5));
      U.$('[data-a=dica]', box).disabled = true;
      if (!ok) U.$$('.hid', wrap).forEach(b => { if (cena.alvos.some(a => a.e === b.textContent) && !b.classList.contains('found')) b.classList.add('hint'); });
      setTimeout(resolver, ok ? 900 : 1800, ok);
    }
    const ok = await fimP;
    ctx.fim({ acertos, erros, total: cena.alvos.length, concluido: ok, faseId: cena.id, faseIndice: idx, deutero: cena.deutero && ok ? 1 : 0, rotulo: cena.titulo, msgFase: ok && idx + 1 < D.cenas.length && idx + 1 >= p.desbloqueio.pistas ? `🔓 Nova cena desbloqueada: ${D.cenas[idx + 1].titulo}` : '' });
  };

  /* ===================== 4. COMPLETE O VERSÍCULO ===================== */
  G.versiculo = async function (ctx) {
    const N = 5;
    const lista = U.escolher(D.versiculos, N, S.vistos());
    S.marcarVisto(lista.map(v => v.id));
    let acertos = 0, deutero = 0, total = 0;
    for (let i = 0; i < N; i++) {
      const v = lista[i];
      ctx.hud({ progresso: i / N, sub: `Versículo ${i + 1}/${N}` });
      const partes = v.t.split(/(\[[^\]]+\])/).filter(Boolean);
      const resp = partes.filter(x => x.startsWith('[')).map(x => x.slice(1, -1));
      total += 1;
      const html = partes.map(x => x.startsWith('[') ? `<span class="blank" tabindex="0"> </span>` : esc(x)).join('');
      const box = ctx.limpar(`<div class="card qcard"><div class="qmeta"><span class="tag">${esc(v.ref)}</span>${deTag(v.deutero)}</div><div class="verse">${html}</div><div class="bank"></div><div class="next-row"><button class="btn btn-ghost" data-a="limpar">↺ Limpar</button><button class="btn btn-gold" data-a="ok" disabled>Conferir ✓</button></div><div class="out"></div></div>`);
      const blanks = U.$$('.blank', box), bank = U.$('.bank', box);
      const valores = new Array(resp.length).fill(null);
      let ativo = 0;
      const marcar = () => {
        blanks.forEach((b, k) => { b.textContent = valores[k] ? valores[k].txt : ' '; b.classList.toggle('active', k === ativo); });
        U.$('[data-a=ok]', box).disabled = valores.some(x => !x);
      };
      U.shuffle([...resp, ...v.extra]).forEach((w, k) => {
        const c = U.el(`<button class="chip" style="animation-delay:${k * 40}ms"></button>`); c.textContent = w;
        c.onclick = () => {
          BQ.som.clique();
          if (valores[ativo]) valores[ativo].el.classList.remove('used');
          valores[ativo] = { txt: w, el: c }; c.classList.add('used');
          const prox = valores.findIndex(x => !x); ativo = prox === -1 ? ativo : prox; marcar();
        };
        bank.appendChild(c);
      });
      blanks.forEach((b, k) => b.onclick = () => { if (valores[k]) { valores[k].el.classList.remove('used'); valores[k] = null; } ativo = k; marcar(); });
      U.$('[data-a=limpar]', box).onclick = () => { valores.forEach((x, k) => { if (x) x.el.classList.remove('used'); valores[k] = null; }); ativo = 0; marcar(); };
      marcar();
      await new Promise(r => U.$('[data-a=ok]', box).onclick = r);
      U.$$('.chip, [data-a]', box).forEach(b => b.disabled = true);
      let certas = 0;
      blanks.forEach((b, k) => { const ok = valores[k].txt === resp[k]; if (ok) certas++; b.classList.remove('active'); b.classList.add(ok ? 'ok' : 'no'); if (!ok) b.textContent = resp[k]; });
      const tudo = certas === resp.length;
      const el = U.$('.verse', box);
      if (tudo) { acertos++; if (v.deutero) deutero++; ctx.acerto(el, 150); feedback(U.$('.out', box), true, 'Versículo completo! +150', v.exp, v.ref); }
      else { if (certas) ctx.somar(certas * 30, el); ctx.erro(el, 0); feedback(U.$('.out', box), false, `${certas} de ${resp.length} palavras certas${certas ? ' (+' + certas * 30 + ')' : ''}`, v.exp, v.ref); }
      await botaoProximo(U.$('.out', box), i === N - 1 ? 'Ver resultado 🏆' : 'Próximo versículo ➜');
    }
    ctx.fim({ acertos, total, concluido: true, deutero });
  };

  /* ===================== 5. MISTÉRIO BÍBLICO ===================== */
  G.misterio = async function (ctx) {
    const p = S.ativo();
    const idx = await ctx.escolherFase('Escolha o caso', D.misterios.map((m, i) => ({
      icone: m.icone, titulo: m.titulo, sub: m.ref + (m.deutero ? ' · deuterocanônico' : ''),
      bloqueada: i >= p.desbloqueio.misterio, feita: !!p.resolvidos.misterio[m.id]
    })));
    if (idx == null) return;
    const m = D.misterios[idx];
    ctx.hud({ sub: `Caso ${idx + 1}/${D.misterios.length}`, progresso: 0 });
    let reveladas = 1;
    const box = ctx.limpar(`<div class="card gold-edge"><div class="case-head"><div class="case-ic">${m.icone}</div><div><div class="tag">Caso ${idx + 1} · ${esc(m.ref)}</div><h2 style="font-family:var(--f-title);color:var(--gold-hi);font-size:21px;margin-top:6px">${esc(m.titulo)}</h2></div></div><div class="dossie">${esc(m.intro)}</div><h3 class="h-sec" style="margin-top:18px">🔎 Evidências <small class="pv"></small></h3><div class="evid"></div><div class="q"></div></div>`);
    const ev = U.$('.evid', box), qbox = U.$('.q', box);
    const valor = () => Math.max(50, 250 - (reveladas - 1) * 50);
    let respondendo = false;
    const desenhar = (nova) => {
      U.$('.pv', box).textContent = `cada resposta vale ${valor()} pts`;
      ev.innerHTML = '';
      m.pistas.forEach((t, k) => {
        if (k < reveladas) ev.appendChild(U.el(`<div class="evidence ${k === nova ? 'show' : ''}"><span class="n">${['📜', '🧩', '👣', '💡'][k]}</span><span>${esc(t)}</span></div>`));
        else {
          const b = U.el(`<button class="evidence locked"><span>🔒 Evidência ${k + 1}</span><span class="tag">Revelar · −50 pts</span></button>`);
          b.disabled = respondendo || k !== reveladas;
          b.onclick = () => { BQ.som.clique(); reveladas++; desenhar(reveladas - 1); };
          ev.appendChild(b);
        }
      });
    };
    desenhar(0);
    let acertos = 0;
    for (let k = 0; k < m.perguntas.length; k++) {
      const pq = m.perguntas[k];
      const sub = U.el(`<div class="qcard" style="padding:16px 0 0"><div class="qtext" style="font-size:19px">🕵️ ${esc(pq.q)}</div><div class="ans"></div></div>`);
      qbox.appendChild(sub);
      sub.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      const r = await multipla(U.$('.ans', sub), pq.a, pq.a[0]);
      respondendo = true; desenhar(-1);
      if (r.ok) { acertos++; ctx.acerto(r.el, valor()); } else ctx.erro(r.el);
    }
    const ok = acertos === m.perguntas.length;
    if (ok) ctx.somar(Math.max(0, (m.pistas.length - reveladas) * 40));
    feedback(qbox, ok, ok ? 'Caso resolvido!' + (reveladas < m.pistas.length ? ` Bônus de dedução: +${(m.pistas.length - reveladas) * 40}` : '') : 'Caso não resolvido — veja a solução', m.solucao, m.ref);
    await botaoProximo(qbox, 'Fechar o caso 🏆');
    ctx.fim({ acertos, total: m.perguntas.length, concluido: ok, faseId: m.id, faseIndice: idx, deutero: m.deutero ? acertos : 0, rotulo: m.titulo, msgFase: ok && idx + 1 < D.misterios.length && idx + 1 >= p.desbloqueio.misterio ? `🔓 Novo caso desbloqueado: ${D.misterios[idx + 1].titulo}` : '' });
  };

  /* ===================== 6. SOBREVIVA AO DESAFIO ===================== */
  G.sobrevive = async function (ctx) {
    const ETAPAS = 15;
    let vidas = 3, comprou = false, acertos = 0, erros = 0, deutero = 0;
    const vistos = S.vistos();
    const usados = new Set();
    const tier = i => i < 5 ? 1 : i < 10 ? 2 : 3;
    const pegar = (lista, d) => {
      const op = lista.filter(x => x.d === d && !usados.has(x.id));
      const x = U.escolher(op.length ? op : lista.filter(y => !usados.has(y.id)), 1, vistos)[0];
      usados.add(x.id); return x;
    };
    const tipoDe = i => (i === 3 || i === 8 || i === 13) ? 'ordem' : (i % 3 === 1) ? 'vf' : (i === 6 || i === 11) ? 'quem' : 'mc';
    await ctx.contagem();
    let i = 0;
    while (i < ETAPAS) {
      const d = tier(i), tipo = tipoDe(i);
      ctx.hud({ progresso: i / ETAPAS, sub: `Etapa ${i + 1}/${ETAPAS}`, vidas });
      const T = tipo === 'ordem' ? 30 : tipo === 'quem' ? 20 : 15;
      let r, item, ref, exp, certoTxt;
      const cab = `<div class="qmeta"><span class="tag">Etapa ${i + 1}</span>${dTag(d)}`;
      if (tipo === 'mc') {
        item = pegar(D.perguntas, d);
        const box = ctx.limpar(`<div class="card qcard">${timerHTML(T)}${cab}${deTag(item.deutero)}</div><div class="qtext">${esc(item.q)}</div><div class="ans"></div></div>`);
        const p = multipla(U.$('.ans', box), item.a, item.a[0]);
        const tm = ctx.cronometro(T, U.$('.timer', box), () => U.$('.ans', box)._opts.revelar());
        r = await p; r.rest = tm.parar(); r.box = box; ref = item.ref; exp = item.exp; certoTxt = item.a[0];
      } else if (tipo === 'vf') {
        item = pegar(D.vf, d);
        const box = ctx.limpar(`<div class="card qcard">${timerHTML(T)}${cab}<span class="tag">Verdadeiro ou falso</span>${deTag(item.deutero)}</div><div class="qtext">${esc(item.s)}</div><div class="ans"></div></div>`);
        const certa = item.v ? 'Verdadeiro' : 'Falso';
        const ansEl = U.$('.ans', box);
        const p = new Promise(res => {
          const w = U.el('<div class="opts two"></div>');
          ['Verdadeiro', 'Falso'].forEach(t => { const b = U.el(`<button class="opt" style="justify-content:center;font-size:18px">${t === 'Verdadeiro' ? '👍' : '👎'} ${t}</button>`); b.dataset.v = t; b.onclick = () => { if (w.classList.contains('locked')) return; w.classList.add('locked'); const ok = t === certa; b.classList.add(ok ? 'correct' : 'wrong'); if (!ok) U.$$('.opt', w).forEach(o => o !== b && o.classList.add('correct')); res({ ok, el: b }); }; w.appendChild(b); });
          w.revelar = () => { w.classList.add('locked'); U.$$('.opt', w).forEach(o => o.classList.add(o.dataset.v === certa ? 'correct' : 'dim')); res({ ok: false, tempo: true }); };
          ansEl.appendChild(w); ansEl._opts = w;
        });
        const tm = ctx.cronometro(T, U.$('.timer', box), () => ansEl._opts.revelar());
        r = await p; r.rest = tm.parar(); r.box = box; ref = item.ref; exp = item.exp; certoTxt = certa;
      } else if (tipo === 'ordem') {
        item = pegar(D.ordem, d);
        const box = ctx.limpar(`<div class="card qcard">${timerHTML(T)}${cab}<span class="tag">Linha do tempo</span>${deTag(item.deutero)}</div><div class="qtext">${esc(item.t)}</div><div class="muted" style="font-size:14px;margin-top:4px">Toque na ordem em que aconteceram (toque de novo para desfazer).</div><div class="order-list"></div></div>`);
        const lista = U.$('.order-list', box);
        const escolha = [];
        const p = new Promise(res => {
          let fechou = false;
          const desenhar = () => {
            lista.innerHTML = '';
            embar.forEach(txt => {
              const pos = escolha.indexOf(txt);
              const b = U.el(`<button class="order-item ${pos >= 0 ? 'picked' : ''}"><span class="k">${pos >= 0 ? pos + 1 : ''}</span><span>${esc(txt)}</span></button>`);
              b.onclick = () => {
                if (fechou) return; BQ.som.clique();
                if (pos >= 0) escolha.splice(pos); else escolha.push(txt);
                desenhar();
                if (escolha.length === item.itens.length) { fechou = true; const ok = escolha.every((t, k) => t === item.itens[k]); res({ ok, el: lista }); }
              };
              lista.appendChild(b);
            });
          };
          const embar = U.shuffle(item.itens);
          if (embar.every((t, k) => t === item.itens[k])) embar.reverse();
          desenhar();
          lista.revelar = () => { if (!fechou) { fechou = true; res({ ok: false, tempo: true }); } };
        });
        const tm = ctx.cronometro(T, U.$('.timer', box), () => lista.revelar());
        r = await p; r.rest = tm.parar(); r.box = box; ref = item.ref; exp = item.exp + ' Ordem certa: ' + item.itens.join(' → ') + '.'; certoTxt = '';
      } else {
        item = (() => { const op = D.personagens.filter(x => !usados.has(x.id)); const x = U.escolher(op, 1, vistos)[0]; usados.add(x.id); return x; })();
        const box = ctx.limpar(`<div class="card qcard">${timerHTML(T)}${cab}<span class="tag">Quem sou eu?</span></div><div class="clues">${item.pistas.map((t, k) => `<div class="clue show" style="animation-delay:${k * 150}ms"><span class="n">${k + 1}</span><span>${esc(t)}</span></div>`).join('')}</div><div class="ans"></div></div>`);
        const outros = U.shuffle(D.personagens.filter(x => x.id !== item.id)).slice(0, 3).map(x => x.nome);
        const p = multipla(U.$('.ans', box), [item.nome, ...outros], item.nome);
        const tm = ctx.cronometro(T, U.$('.timer', box), () => U.$('.ans', box)._opts.revelar());
        r = await p; r.rest = tm.parar(); r.box = box; ref = item.ref; exp = item.exp; certoTxt = item.nome;
      }
      const card = r.box.firstElementChild || r.box;
      if (r.ok) {
        acertos++; if (item.deutero) deutero++;
        const pts = 60 * d + Math.round(r.rest * 6);
        ctx.acerto(r.el || card, pts);
        feedback(card, true, `Etapa ${i + 1} superada! +${pts}`, exp, ref);
      } else {
        erros++; vidas--;
        ctx.erro(r.el || card);
        ctx.hud({ vidas });
        feedback(card, false, (r.tempo ? 'Tempo esgotado! ' : '') + (certoTxt ? `Resposta: ${certoTxt}. ` : '') + (vidas > 0 ? `Restam ${vidas} vida${vidas > 1 ? 's' : ''}.` : 'Sem vidas!'), exp, ref);
      }
      if (vidas <= 0 && !comprou) {
        const quer = await new Promise(res => {
          const tem = (S.ativo().moedas || 0) >= 100;
          const row = U.el(`<div class="next-row"><button class="btn ${tem ? 'btn-ghost' : 'btn-gold'}">Encerrar</button><button class="btn ${tem ? 'btn-gold' : 'btn-ghost'}" ${tem ? '' : 'disabled'}>❤️ Continuar · 100🪙${tem ? '' : ' (sem moedas)'}</button></div>`);
          row.children[0].onclick = () => res(false);
          row.children[1].onclick = () => { if (!S.gastar(100)) { ctx.toast('🪙 Você precisa de 100 moedas'); return; } BQ.som.moeda(); res(true); };
          card.appendChild(row); row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
        if (quer) { comprou = true; vidas = 1; ctx.atualizarTopo(); ctx.hud({ vidas }); i++; continue; }
        break;
      }
      if (vidas <= 0) { await botaoProximo(card, 'Ver resultado'); break; }
      await botaoProximo(card, i === ETAPAS - 1 ? 'Ver resultado 🏆' : 'Próxima etapa ➜');
      i++;
    }
    const venceu = vidas > 0 && i >= ETAPAS;
    if (venceu) ctx.somar(vidas * 150);
    ctx.fim({ acertos, erros, total: ETAPAS, concluido: venceu, deutero, rotulo: venceu ? `Sobreviveu com ${vidas} vida(s)` : `Chegou à etapa ${Math.min(i + 1, ETAPAS)}` });
  };

  BQ.games = G;
})();
