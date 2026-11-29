/* BÍBLIA QUEST — telas, navegação e motor das partidas */
(function () {
  const U = BQ.util, D = BQ.DATA, S = BQ.store;
  const { esc, fmt, $, $$ } = U;
  const app = () => document.getElementById('view');
  let telaAtual = 'inicio';
  let partidaAtiva = null; // impede duas partidas ao mesmo tempo

  /* Ícone próprio: livro aberto com "rosto" de controle (+ e botões) */
  const BOOK = 'M8 34 Q8 21 21 19 Q38 17 50 28 Q62 17 79 19 Q92 21 92 34 V73 Q92 82 83 81 Q64 78 50 88 Q36 78 17 81 Q8 82 8 73 Z';
  const DET = (c, w) => `<path d="M29 43 V61 M20 52 H38" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><circle cx="71" cy="45.5" r="3.6" fill="${c}"/><circle cx="71" cy="58.5" r="3.6" fill="${c}"/><circle cx="64.5" cy="52" r="3.6" fill="${c}"/><circle cx="77.5" cy="52" r="3.6" fill="${c}"/><path d="M50 30 V84" stroke="${c}" stroke-width="2.6"/><path d="M46.5 85 L50 93 L53.5 85" fill="${c}"/>`;
  const icone = (corpo, det, gloss = '#ffffff') => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${BOOK}" fill="${corpo}"/><path d="M17 30 Q24 25.5 33 26" stroke="${gloss}" stroke-width="3.2" stroke-linecap="round" fill="none" opacity=".9"/>${DET(det, 5.5)}</svg>`;
  const iconeLinha = (c) => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${BOOK}" fill="none" stroke="${c}" stroke-width="4.5" stroke-linejoin="round"/><path d="M17 30 Q24 25.5 33 26" stroke="${c}" stroke-width="3" stroke-linecap="round" fill="none"/>${DET(c, 5)}</svg>`;
  const LOGO = icone('#0b0b0b', '#ea6a2f', '#ea6a2f');
  const POSTER = (extra) => `<div class="poster">
      <div class="panel p-main">${icone('#0b0b0b', '#ea6a2f', '#ea6a2f')}<div class="wordmark">BÍBLIA QUEST<sup>™</sup></div></div>
      <div class="panel p-tag"><div class="icons">${iconeLinha('#0b0b0b')}${icone('#0b0b0b', '#ea6a2f', '#ea6a2f')}</div><p>Sua aventura pela Palavra começa agora</p></div>
      <div class="panel p-play"><div class="lockup">${iconeLinha('#0b0b0b')}<span>BÍBLIA<br>QUEST</span></div>${extra}</div>
    </div>`;

  /* ---------- utilidades de interface ---------- */
  function toast(msg) {
    const w = document.getElementById('toasts');
    while (w.children.length >= 3) w.firstChild.remove();
    const t = U.el(`<div class="toast"></div>`); t.textContent = msg; w.appendChild(t);
    setTimeout(() => t.remove(), 3500);
  }
  function modal(html, aoMontar) {
    const bg = U.el(`<div class="modal-bg"><div class="card modal gold-edge">${html}</div></div>`);
    const fechar = () => bg.remove();
    bg.addEventListener('click', e => { if (e.target === bg) fechar(); });
    document.body.appendChild(bg);
    if (aoMontar) aoMontar(bg.firstElementChild, fechar);
    return fechar;
  }
  function atualizarTopo() {
    const p = S.ativo(); if (!p) return;
    const n = S.infoNivel(p.xp);
    $('#top-coins').textContent = fmt(p.moedas);
    $('#top-level').textContent = 'Nv ' + n.nivel;
    $('#btn-som').textContent = S.som ? '🔊' : '🔇';
  }
  const jogo = id => D.jogos.find(j => j.id === id);

  /* ---------- cadastro / troca de perfil ---------- */
  function formPerfil(p, aoSalvar) {
    let av = p ? p.avatar : D.avatares[0];
    modal(`<h3>${p ? 'Editar perfil' : 'Crie seu herói'}</h3>
      ${p ? '' : '<p class="muted" style="margin-top:-6px">Seu progresso fica salvo neste aparelho.</p>'}
      <div class="field"><label>Nome do jogador</label><input class="input" id="f-nome" maxlength="18" placeholder="Ex.: Ana" value="${p ? esc(p.nome) : ''}"></div>
      <div class="field"><label>Escolha seu emblema</label><div class="av-pick">${D.avatares.map(a => `<button data-av="${a}" class="${a === av ? 'on' : ''}">${a}</button>`).join('')}</div></div>
      <div class="field"><label>Equipe (opcional — ex.: grupo de jovens, crisma, turma)</label><input class="input" id="f-eq" maxlength="24" placeholder="Ex.: Jovens São José" value="${p ? esc(p.equipe) : ''}"></div>
      <button class="btn btn-gold btn-full" id="f-ok">${p ? 'Salvar' : 'Começar a aventura ✨'}</button>`, (m, fechar) => {
      $$('[data-av]', m).forEach(b => b.onclick = () => { av = b.dataset.av; $$('[data-av]', m).forEach(x => x.classList.toggle('on', x === b)); BQ.som.clique(); });
      const ok = () => {
        const nome = $('#f-nome', m).value.trim();
        if (!nome) { $('#f-nome', m).focus(); return toast('Digite um nome'); }
        const eq = $('#f-eq', m).value.trim();
        if (p) S.editar(p.id, { nome, avatar: av, equipe: eq }); else S.criar(nome, av, eq);
        fechar(); atualizarTopo(); aoSalvar && aoSalvar();
      };
      $('#f-ok', m).onclick = ok;
      $('#f-nome', m).addEventListener('keydown', e => e.key === 'Enter' && ok());
      setTimeout(() => $('#f-nome', m).focus(), 50);
    });
  }
  function trocarPerfil() {
    const ps = S.perfis();
    modal(`<h3>Jogadores neste aparelho</h3><div class="grid-ps" style="display:grid;gap:8px">${ps.map(p => `<button class="rank-row ${p.id === S.estado.ativo ? 'me' : ''}" data-id="${p.id}" style="width:100%;text-align:left"><span class="rank-av">${p.avatar}</span><span class="rank-info"><b>${esc(p.nome)}</b><span>Nível ${S.nivelDe(p.xp)} · ${fmt(p.pontos)} pts${p.equipe ? ' · ' + esc(p.equipe) : ''}</span></span>${p.id === S.estado.ativo ? '<span class="tag deut">Ativo</span>' : ''}</button>`).join('')}</div>
      <button class="btn btn-line btn-full" id="np" style="margin-top:10px">➕ Novo jogador</button>`, (m, fechar) => {
      $$('[data-id]', m).forEach(b => b.onclick = () => { S.trocar(b.dataset.id); fechar(); atualizarTopo(); ir(telaAtual); toast('Jogando como ' + S.ativo().nome); });
      $('#np', m).onclick = () => { fechar(); formPerfil(null, () => ir('inicio')); };
    });
  }

  /* ---------- navegação ---------- */
  function ir(tela, arg) {
    if (partidaAtiva && tela !== 'partida') { partidaAtiva.abortar(); }
    telaAtual = tela;
    document.body.classList.toggle('in-game', tela === 'partida');
    $$('.bottomnav button').forEach(b => b.classList.toggle('on', b.dataset.go === tela));
    const v = app(); v.innerHTML = '';
    scrollTo({ top: 0 });
    (Telas[tela] || Telas.inicio)(v, arg);
    atualizarTopo();
  }

  /* ---------- telas ---------- */
  const Telas = {};

  Telas.inicio = function (v) {
    const p = S.ativo(); const n = S.infoNivel(p.xp); const d = S.diario(p);
    const icTipo = { jogar: '🎮', pontos: '🎯', combo: '🔥' };
    v.innerHTML = `<section class="screen">
      ${POSTER('<button class="btn btn-gold btn-big pulse" data-go="jogos">▶ Jogar agora</button>')}
      <h3 class="h-sec">🛡️ Seu perfil <small><button class="btn btn-ghost btn-sm" id="trocar">Trocar jogador</button></small></h3>
      <div class="card gold-edge"><div class="profile-card"><div class="avatar">${p.avatar}<span class="lv">${n.nivel}</span></div>
        <div class="grow"><div class="pname">${esc(p.nome)}</div><div class="ptitle">${n.titulo}${p.equipe ? ' · ' + esc(p.equipe) : ''}</div>
        <div class="xpbar"><i style="width:0%"></i></div><div class="muted" style="font-size:12px;margin-top:4px">${fmt(n.atual)} / ${fmt(n.necessario)} XP para o nível ${n.nivel + 1}</div></div></div>
        <div class="stats-row"><div class="stat"><b>${fmt(p.pontos)}</b><span>Pontuação</span></div><div class="stat"><b>${fmt(p.moedas)}</b><span>🪙 Moedas</span></div><div class="stat"><b>${p.diasSeguidos || 0}🔥</b><span>Dias seguidos</span></div></div>
        <div class="quick"><button class="btn btn-ghost btn-sm" data-go="ranking">🏆 Ranking</button><button class="btn btn-ghost btn-sm" data-go="amigos">🤝 Amigos</button><button class="btn btn-ghost btn-sm" data-go="perfil">🎖️ Conquistas</button></div></div>
      <h3 class="h-sec">📅 Desafios do dia <small>renovam à meia-noite</small></h3>
      <div class="daily">${d.itens.map(it => {
        const pct = Math.round(100 * it.prog / it.meta), feito = it.prog >= it.meta;
        return `<div class="card daily-item ${feito ? 'done' : ''}"><span class="ic">${icTipo[it.tipo]}</span><div class="grow"><div class="t">${esc(it.txt)}</div><div class="bar"><i style="width:${pct}%"></i></div><div class="reward">${it.tipo === 'pontos' ? fmt(it.prog) + '/' + fmt(it.meta) : it.prog + '/' + it.meta} · prêmio: ${it.premio.moedas}🪙 + ${it.premio.xp} XP</div></div>
          ${it.pego ? '<span class="tag deut">✓ Resgatado</span>' : feito ? `<button class="btn btn-gold btn-sm" data-claim="${it.id}">Resgatar</button>` : it.jogo ? `<button class="btn btn-line btn-sm" data-play="${it.jogo}">Jogar</button>` : `<button class="btn btn-line btn-sm" data-go="jogos">Jogar</button>`}</div>`;
      }).join('')}</div>
      <h3 class="h-sec">⚡ Jogos rápidos</h3>
      <div class="games-grid">${D.jogos.slice(0, 3).map(cardJogo).join('')}</div>
      <p class="footer-note">Conteúdo segundo a Bíblia Católica (73 livros, com os deuterocanônicos). Progresso salvo neste navegador.</p>
    </section>`;
    requestAnimationFrame(() => { const i = $('.xpbar i', v); if (i) i.style.width = n.pct + '%'; });
    $('#trocar', v).onclick = trocarPerfil;
    $$('[data-claim]', v).forEach(b => b.onclick = () => {
      const pr = S.resgatar(b.dataset.claim);
      if (pr) { BQ.som.moeda(); BQ.fx.faisca(...BQ.fx.centro(b)); toast(`🎁 +${pr.moedas} moedas e +${pr.xp} XP!`); ir('inicio'); }
    });
    ligarCards(v);
  };

  function cardJogo(j, i) {
    const p = S.ativo();
    const melhor = p.melhores[j.id];
    const extra = j.id === 'pistas' ? `${Object.keys(p.resolvidos.pistas).length}/${D.cenas.length} cenas` : j.id === 'misterio' ? `${Object.keys(p.resolvidos.misterio).length}/${D.misterios.length} casos` : '';
    return `<button class="card game-card" style="--c:${j.cor}" data-play="${j.id}"><span class="num">0${D.jogos.indexOf(j) + 1}</span><span class="gi">${j.icone}</span><span class="gn">${j.nome}</span><span class="gd">${j.desc}</span><span class="gb">${melhor ? '🏅 Recorde ' + fmt(melhor) : '✨ Novo'}${extra ? ' · ' + extra : ''}</span></button>`;
  }
  function ligarCards(v) {
    $$('[data-play]', v).forEach(b => b.onclick = () => { BQ.som.clique(); iniciar(b.dataset.play); });
    $$('[data-go]', v).forEach(b => b.onclick = () => { BQ.som.clique(); ir(b.dataset.go); });
  }

  Telas.partida = function () { /* conteúdo montado por iniciar() */ };

  Telas.jogos = function (v) {
    v.innerHTML = `<section class="screen"><h2 class="h-sec" style="font-size:24px;margin-top:8px">🎮 Central de Minijogos</h2>
      <p class="muted" style="margin-top:-6px">Seis modalidades. Perguntas sorteadas de um banco com referências bíblicas e explicações.</p>
      <div class="games-grid">${D.jogos.map(cardJogo).join('')}</div>
      <div class="card" style="margin-top:16px"><b>🪙 Use suas moedas</b><p class="muted" style="margin:6px 0 0;font-size:14px">Eliminar alternativas (20), congelar o tempo (25), revelar objetos (30) e continuar no Sobreviva (100).</p></div></section>`;
    ligarCards(v);
  };

  Telas.ranking = function (v, aba = 'jogadores') {
    const ps = S.perfis().slice().sort((a, b) => b.pontos - a.pontos);
    const ativo = S.estado.ativo;
    const linha = (p, i) => `<div class="rank-row ${p.id === ativo ? 'me' : ''}" style="animation-delay:${i * 40}ms"><span class="rank-pos">${i + 1}</span><span class="rank-av">${p.avatar}</span><span class="rank-info"><b>${esc(p.nome)}</b><span>Nível ${S.nivelDe(p.xp)} · ${p.concluidos} desafios concluídos${p.equipe ? ' · ' + esc(p.equipe) : ''}</span></span><span class="rank-pts">${fmt(p.pontos)}<br><span class="muted" style="font-size:11px;font-weight:500">pts</span></span></div>`;
    let corpo = '';
    if (aba === 'jogadores') {
      corpo = `<div class="notice"><b>Ranking deste aparelho.</b> Mostra os jogadores cadastrados aqui — ótimo para disputar com amigos e família no mesmo celular ou computador.</div>${ps.map(linha).join('')}
        <button class="btn btn-line btn-full" id="add">➕ Adicionar jogador</button>`;
    } else if (aba === 'equipes') {
      const eq = {};
      ps.forEach(p => { const k = p.equipe || 'Sem equipe'; eq[k] = eq[k] || { nome: k, pontos: 0, membros: 0, desafios: 0, nivel: 0 }; eq[k].pontos += p.pontos; eq[k].membros++; eq[k].desafios += p.concluidos; eq[k].nivel = Math.max(eq[k].nivel, S.nivelDe(p.xp)); });
      const lista = Object.values(eq).sort((a, b) => b.pontos - a.pontos);
      corpo = `<div class="notice">As equipes somam os pontos dos jogadores deste aparelho. Defina a equipe de cada um em <b>Perfil → Editar</b>.</div>${lista.map((e, i) => `<div class="rank-row" style="animation-delay:${i * 40}ms"><span class="rank-pos">${i + 1}</span><span class="rank-av">🛡️</span><span class="rank-info"><b>${esc(e.nome)}</b><span>${e.membros} jogador(es) · ${e.desafios} desafios · maior nível ${e.nivel}</span></span><span class="rank-pts">${fmt(e.pontos)}</span></div>`).join('')}`;
    } else {
      corpo = `<div id="global"><div class="notice">Carregando…</div></div>`;
    }
    v.innerHTML = `<section class="screen"><h2 class="h-sec" style="font-size:24px;margin-top:8px">🏆 Ranking</h2>
      <div class="tabs"><button data-t="jogadores" class="${aba === 'jogadores' ? 'on' : ''}">Jogadores</button><button data-t="equipes" class="${aba === 'equipes' ? 'on' : ''}">Equipes</button><button data-t="global" class="${aba === 'global' ? 'on' : ''}">Global 🌐</button></div>${corpo}</section>`;
    $$('[data-t]', v).forEach(b => b.onclick = () => { BQ.som.clique(); app().innerHTML = ''; Telas.ranking(app(), b.dataset.t); });
    if ($('#add', v)) $('#add', v).onclick = () => formPerfil(null, () => ir('ranking'));
    if (aba === 'global') BQ.backend.renderRanking($('#global', v), { toast });
  };

  Telas.perfil = function (v) {
    const p = S.ativo(); const n = S.infoNivel(p.xp);
    const prec = p.acertos + p.erros ? Math.round(100 * p.acertos / (p.acertos + p.erros)) : 0;
    v.innerHTML = `<section class="screen">
      <div class="card gold-edge" style="margin-top:8px"><div class="profile-card"><div class="avatar">${p.avatar}<span class="lv">${n.nivel}</span></div><div class="grow"><div class="pname">${esc(p.nome)}</div><div class="ptitle">${n.titulo}</div><div class="muted" style="font-size:13px">${p.equipe ? '🛡️ ' + esc(p.equipe) : 'Sem equipe'}</div><div class="xpbar"><i style="width:${n.pct}%"></i></div></div></div>
        <div class="stats-row"><div class="stat"><b>${fmt(p.xp)}</b><span>XP total</span></div><div class="stat"><b>${p.partidas}</b><span>Partidas</span></div><div class="stat"><b>${prec}%</b><span>Precisão</span></div><div class="stat"><b>${p.melhorCombo}</b><span>Melhor sequência</span></div><div class="stat"><b>${p.concluidos}</b><span>Concluídos</span></div><div class="stat"><b>${p.deuteroAcertos}</b><span>Acertos deutero</span></div></div>
        <div class="row" style="margin-top:12px;gap:8px"><button class="btn btn-ghost btn-sm grow" id="ed">✏️ Editar</button><button class="btn btn-ghost btn-sm grow" id="tr">👥 Trocar</button><button class="btn btn-ghost btn-sm" id="del">🗑️</button></div></div>
      <h3 class="h-sec">🏅 Medalhas</h3>
      <div class="medals"><div class="medal"><div class="m">🥇</div><b>${p.medalhas.ouro}</b><span class="muted" style="font-size:12px">90%+ de acerto</span></div><div class="medal"><div class="m">🥈</div><b>${p.medalhas.prata}</b><span class="muted" style="font-size:12px">70%+</span></div><div class="medal"><div class="m">🥉</div><b>${p.medalhas.bronze}</b><span class="muted" style="font-size:12px">50%+</span></div></div>
      <h3 class="h-sec">🏆 Conquistas <small>${Object.keys(p.conquistas).length}/${D.conquistas.length}</small></h3>
      <div class="ach-grid">${D.conquistas.map(c => `<div class="ach ${p.conquistas[c.id] ? 'on' : 'off'}"><div class="ai">${c.ic}</div><b>${c.n}</b><span>${c.d}</span></div>`).join('')}</div>
      <h3 class="h-sec">🔓 Fases desbloqueadas</h3>
      <div class="card"><div class="row"><span class="grow">🔍 Encontre as Pistas</span><b>${p.desbloqueio.pistas}/${D.cenas.length}</b></div><div class="row" style="margin-top:8px"><span class="grow">🕵️ Mistério Bíblico</span><b>${p.desbloqueio.misterio}/${D.misterios.length}</b></div></div>
      <h3 class="h-sec">🕘 Histórico de partidas</h3>
      <div class="card" style="padding:4px 4px">${p.historico.length ? p.historico.map(h => { const j = jogo(h.jogo); return `<div class="hist-row"><span class="hi">${j.icone}</span><div class="grow"><b>${j.nome}</b><div class="muted" style="font-size:12px">${h.acertos}/${h.total} acertos${h.extra ? ' · ' + esc(h.extra) : ''} · ${U.dataRel(h.data)}</div></div><span>${h.medalha ? { ouro: '🥇', prata: '🥈', bronze: '🥉' }[h.medalha] : ''}</span><b style="color:var(--gold-hi)">${fmt(h.pontos)}</b></div>`; }).join('') : '<p class="muted" style="padding:12px">Nenhuma partida ainda. Que tal começar agora?</p>'}</div>
      <h3 class="h-sec">☁️ Conta online</h3>
      <div id="conta"></div>
    </section>`;
    $('#ed', v).onclick = () => formPerfil(p, () => ir('perfil'));
    $('#tr', v).onclick = trocarPerfil;
    $('#del', v).onclick = () => modal(`<h3>Apagar ${esc(p.nome)}?</h3><p class="muted">Todo o progresso deste jogador neste aparelho será apagado. Não dá para desfazer.</p><div class="row"><button class="btn btn-ghost grow" id="n">Cancelar</button><button class="btn grow" style="background:var(--bad)" id="s">Apagar</button></div>`, (m, f) => {
      $('#n', m).onclick = f;
      $('#s', m).onclick = () => { S.remover(p.id); f(); if (!S.ativo()) formPerfil(null, () => ir('inicio')); else ir('perfil'); };
    });
    BQ.backend.renderConta($('#conta', v), { toast });
  };

  Telas.amigos = function (v) {
    const ps = S.perfis();
    v.innerHTML = `<section class="screen"><h2 class="h-sec" style="font-size:24px;margin-top:8px">🤝 Jogar com amigos</h2>
      <div class="card gold-edge"><b style="font-size:18px">⚔️ Duelo no mesmo aparelho</b><p class="muted" style="font-size:14px">Dois jogadores respondem às <b>mesmas 10 perguntas</b> da Corrida Contra o Tempo, um depois do outro. Quem fizer mais pontos vence.</p>
        ${ps.length < 2 ? `<div class="notice warn">Cadastre pelo menos 2 jogadores neste aparelho.</div><button class="btn btn-line btn-full" id="add">➕ Adicionar jogador</button>` :
        `<div class="row" style="gap:8px"><select class="input" id="pa">${ps.map(p => `<option value="${p.id}">${p.avatar} ${esc(p.nome)}</option>`).join('')}</select><b style="color:var(--gold)">VS</b><select class="input" id="pb">${ps.map((p, i) => `<option value="${p.id}" ${i === 1 ? 'selected' : ''}>${p.avatar} ${esc(p.nome)}</option>`).join('')}</select></div><button class="btn btn-gold btn-full" id="duelo" style="margin-top:12px">Começar duelo</button>`}</div>
      <div class="card" style="margin-top:14px"><b style="font-size:18px">🔑 Código de desafio</b><p class="muted" style="font-size:14px">Gere um código e mande para um amigo. Quem digitar o mesmo código recebe <b>exatamente as mesmas perguntas</b>, em qualquer aparelho. Depois comparem as pontuações.</p>
        <div class="row" style="gap:8px"><button class="btn btn-line grow" id="gerar">Gerar código</button></div>
        <div id="cod"></div>
        <div class="row" style="gap:8px;margin-top:12px"><input class="input grow" id="cin" placeholder="Digite um código: BQ-XXXXX" maxlength="12" style="text-transform:uppercase"><button class="btn btn-gold" id="jogar-cod">Jogar</button></div></div>
      <div class="card" style="margin-top:14px"><b style="font-size:18px">🛡️ Competição entre equipes</b><p class="muted" style="font-size:14px">Cada jogador pode pertencer a uma equipe (grupo de jovens, catequese, turma). Os pontos de todos somam no ranking de equipes.</p><button class="btn btn-line btn-full" id="eq">Ver ranking de equipes</button></div>
      <div class="card" style="margin-top:14px"><b style="font-size:18px">🌐 Salas online em tempo real</b><div class="notice warn" style="margin:8px 0 0">${BQ.backend.configurado() ? 'Servidor conectado. As tabelas de salas estão criadas (<code>rooms</code>, <code>room_players</code>), mas a partida em tempo real ainda não foi implementada nesta versão.' : '<b>Recurso ainda não disponível:</b> precisa do servidor online (Supabase). A estrutura do banco já está pronta em <code>biblia-quest/supabase/schema.sql</code>. Até lá, use o duelo local ou o código de desafio — esses funcionam de verdade.'}</div></div></section>`;
    if ($('#add', v)) $('#add', v).onclick = () => formPerfil(null, () => ir('amigos'));
    if ($('#duelo', v)) $('#duelo', v).onclick = () => {
      const a = $('#pa', v).value, b = $('#pb', v).value;
      if (a === b) return toast('Escolha dois jogadores diferentes');
      const semente = Math.floor(Math.random() * 1e9);
      S.estado.duelo = { a, b, semente, pontos: {}, voltar: S.estado.ativo }; S.salvar();
      S.trocar(a); iniciar('corrida', { semente, duelo: true });
    };
    $('#gerar', v).onclick = () => {
      const n = Math.floor(Math.random() * 36 ** 5);
      const cod = 'BQ-' + n.toString(36).toUpperCase().padStart(5, '0');
      $('#cod', v).innerHTML = `<div class="code-box" style="margin-top:12px">${cod}</div><div class="row" style="gap:8px;margin-top:8px"><button class="btn btn-ghost btn-sm grow" id="cp">📋 Copiar</button><button class="btn btn-gold btn-sm grow" id="jg">Jogar este código</button></div>`;
      $('#cp', v).onclick = () => { (navigator.clipboard ? navigator.clipboard.writeText(cod) : Promise.reject()).then(() => toast('Código copiado!'), () => toast('Copie: ' + cod)); };
      $('#jg', v).onclick = () => jogarCodigo(cod);
    };
    $('#jogar-cod', v).onclick = () => jogarCodigo($('#cin', v).value);
    $('#eq', v).onclick = () => { ir('ranking'); app().innerHTML = ''; Telas.ranking(app(), 'equipes'); };
  };
  function jogarCodigo(c) {
    c = String(c || '').trim().toUpperCase().replace(/\s/g, '');
    const m = c.match(/^BQ-?([0-9A-Z]{5})$/);
    if (!m) return toast('Código inválido. Formato: BQ-XXXXX');
    iniciar('corrida', { semente: parseInt(m[1], 36) + 7919, codigo: 'BQ-' + m[1] });
  }

  /* ---------- motor das partidas ---------- */
  function iniciar(id, opts = {}) {
    const j = jogo(id); if (!j) return;
    ir('partida');
    const v = app();
    v.innerHTML = `<section class="screen"><div class="hud"><button class="icon-btn" id="sair" aria-label="Voltar ao menu">✕</button><div class="title">${j.icone} ${j.nome}<div class="muted" id="hsub" style="font-family:var(--f-ui);font-size:12px;font-weight:500"></div></div><span class="combo" id="combo">🔥 x1</span><span class="lives hide" id="vidas"></span><span class="score" id="score">0</span></div><div class="progress"><i id="prog" style="width:0%"></i></div><div id="stage"></div></section>`;
    let pontos = 0, combo = 0, melhorCombo = 0, abortado = false, timers = [];
    const stage = $('#stage', v);
    const ctx = {
      semente: opts.semente,
      toast, atualizarTopo,
      limpar(html) { stage.innerHTML = html; return stage; },
      hud({ progresso, sub, vidas } = {}) {
        if (progresso != null) $('#prog', v).style.width = Math.round(progresso * 100) + '%';
        if (sub != null) $('#hsub', v).textContent = sub + (opts.codigo ? ' · ' + opts.codigo : '') + (opts.duelo ? ' · Duelo: ' + S.ativo().nome : '');
        if (vidas != null) { const el = $('#vidas', v); el.classList.remove('hide'); el.innerHTML = [0, 1, 2].map(k => `<span class="${k >= vidas ? 'lost' : ''}">❤️</span>`).join(''); }
      },
      somar(n, el) {
        if (!n) return; pontos = Math.max(0, pontos + n);
        const sc = $('#score', v); sc.textContent = fmt(pontos); sc.classList.add('bump'); setTimeout(() => sc.classList.remove('bump'), 200);
        if (el) BQ.fx.flutuar((n > 0 ? '+' : '') + n, ...BQ.fx.centro(el), n < 0 ? 'bad' : '');
      },
      acerto(el, pts) {
        combo++; melhorCombo = Math.max(melhorCombo, combo);
        const mult = combo >= 10 ? 2 : combo >= 5 ? 1.5 : combo >= 3 ? 1.2 : 1;
        const total = Math.round(pts * mult);
        BQ.som.certo(); if (combo >= 3) BQ.som.combo(combo);
        if (el) BQ.fx.faisca(...BQ.fx.centro(el));
        ctx.somar(total, el);
        const c = $('#combo', v); c.textContent = `🔥 ${combo} seguidas${mult > 1 ? ' · x' + mult : ''}`; c.classList.toggle('on', combo >= 2);
        if (combo === 3 || combo === 5 || combo === 10) toast(`🔥 Sequência de ${combo}! Multiplicador x${mult}`);
        return total;
      },
      erro(el, pen = 0) {
        combo = 0; $('#combo', v).classList.remove('on');
        BQ.som.errado(); BQ.fx.tremer(stage);
        if (pen) ctx.somar(pen, el);
      },
      contagem() {
        return new Promise(r => {
          const c = U.el('<div class="countdown"></div>'); document.body.appendChild(c);
          let n = 3; const passo = () => { if (abortado) { c.remove(); return; } if (n === 0) { c.innerHTML = '<span>JÁ!</span>'; BQ.som.combo(5); setTimeout(() => { c.remove(); r(); }, 600); return; } c.innerHTML = `<span>${n}</span>`; BQ.som.tique(); n--; setTimeout(passo, 750); };
          passo();
        });
      },
      cronometro(seg, el, aoAcabar) {
        let resta = seg, ultimo = performance.now(), parado = false, gelo = 0, tiqueAnt = Math.ceil(seg);
        const fg = el && $('.fg', el), num = el && $('b', el);
        const tick = (t) => {
          if (parado || abortado) return;
          const dt = (t - ultimo) / 1000; ultimo = t;
          if (gelo > 0) gelo -= dt; else resta -= dt;
          if (resta <= 0) { resta = 0; desenha(); parado = true; aoAcabar(); return; }
          desenha();
          const s = Math.ceil(resta); if (s !== tiqueAnt) { tiqueAnt = s; if (s <= 3) BQ.som.tique(); }
          requestAnimationFrame(tick);
        };
        const desenha = () => { if (!el) return; num.textContent = gelo > 0 ? '❄️' : Math.ceil(resta); fg.style.strokeDashoffset = 175.9 * (1 - resta / seg); el.classList.toggle('warn', resta <= 3 && gelo <= 0); };
        requestAnimationFrame(tick);
        const h = { parar() { parado = true; return resta; }, congelar(s) { gelo += s; }, somar(s) { resta = Math.max(0.01, Math.min(seg, resta + s)); } };
        timers.push(h); return h;
      },
      escolherFase(titulo, fases) {
        return new Promise(res => {
          ctx.hud({ sub: titulo });
          const box = ctx.limpar(`<h3 class="h-sec" style="margin-top:4px">${titulo}</h3><div class="phase-list">${fases.map((f, i) => `<button class="card phase ${f.bloqueada ? 'lock' : ''}" data-i="${i}" style="animation:entra .4s ${i * 50}ms both"><span class="pi">${f.bloqueada ? '🔒' : f.icone}</span><span><b>${esc(f.titulo)}</b><br><span class="muted" style="font-size:13px">${f.bloqueada ? 'Conclua a fase anterior para desbloquear' : esc(f.sub)}</span></span><span class="st">${f.feita ? '✅' : f.bloqueada ? '' : '▶'}</span></button>`).join('')}</div>`);
          $$('[data-i]', box).forEach(b => b.onclick = () => { const f = fases[+b.dataset.i]; if (f.bloqueada) { BQ.som.errado(); return toast('🔒 Fase bloqueada — conclua a anterior'); } BQ.som.clique(); res(+b.dataset.i); });
          ctx._cancelarFase = () => res(null);
        });
      },
      fim(res) {
        if (abortado) return;
        partidaAtiva = null;
        const resultado = Object.assign({ jogo: id, pontos, combo: melhorCombo, erros: (res.total || 0) - (res.acertos || 0), duelo: !!opts.duelo }, res);
        resultado.pontos = pontos;
        const ganho = S.registrar(resultado);
        BQ.backend.enviarPontuacao(resultado);
        telaResultado(j, resultado, ganho, opts);
      }
    };
    partidaAtiva = { abortar() { abortado = true; timers.forEach(t => t.parar()); partidaAtiva = null; } };
    $('#sair', v).onclick = () => {
      modal(`<h3>Sair da partida?</h3><p class="muted">O progresso desta partida será perdido.</p><div class="row"><button class="btn btn-ghost grow" id="n">Continuar jogando</button><button class="btn btn-gold grow" id="s">Voltar ao menu</button></div>`, (m, f) => {
        $('#n', m).onclick = f;
        $('#s', m).onclick = () => { f(); if (opts.duelo) { const d = S.estado.duelo; if (d) S.trocar(d.voltar); S.estado.duelo = null; S.salvar(); } ir('jogos'); };
      });
    };
    ctx.hud({ progresso: 0, sub: '' });
    BQ.games[id](ctx).catch(e => { console.error(e); toast('Ops, algo deu errado. Tente de novo.'); });
  }

  function telaResultado(j, r, g, opts) {
    const v = app();
    const venceu = r.concluido && (r.acertos / Math.max(r.total, 1)) >= 0.5;
    const titulo = !r.concluido ? (j.id === 'sobrevive' ? 'Fim da jornada' : j.id === 'pistas' ? 'O tempo acabou!' : 'Caso em aberto') : g.medalha === 'ouro' ? 'Glória a Deus!' : g.medalha === 'prata' ? 'Muito bem!' : g.medalha === 'bronze' ? 'Bom trabalho!' : 'Continue tentando!';
    const icone = !r.concluido ? '🕯️' : { ouro: '🥇', prata: '🥈', bronze: '🥉' }[g.medalha] || '📖';
    let dueloHTML = '';
    const d = S.estado.duelo;
    if (opts.duelo && d) {
      d.pontos[S.estado.ativo] = r.pontos; S.salvar();
      const pa = S.perfis().find(p => p.id === d.a), pb = S.perfis().find(p => p.id === d.b);
      if (d.pontos[d.b] == null) {
        dueloHTML = `<div class="unlock">📱 Agora passe o aparelho para <b>${esc(pb.avatar + ' ' + pb.nome)}</b>. As perguntas serão as mesmas!</div><button class="btn btn-gold btn-full" id="vezB" style="margin-top:8px">Vez de ${esc(pb.nome)} ▶</button>`;
      } else {
        const pA = d.pontos[d.a], pB = d.pontos[d.b];
        const ven = pA === pB ? null : pA > pB ? pa : pb;
        dueloHTML = `<div class="vs"><div class="side"><div class="avatar">${pa.avatar}</div><b>${esc(pa.nome)}</b><div class="pts" style="font-size:28px">${fmt(pA)}</div></div><div class="x">VS</div><div class="side"><div class="avatar">${pb.avatar}</div><b>${esc(pb.nome)}</b><div class="pts" style="font-size:28px">${fmt(pB)}</div></div></div><div class="unlock">${ven ? '🏆 ' + esc(ven.nome) + ' venceu o duelo!' : '🤝 Empate!'}</div>`;
      }
    }
    v.innerHTML = `<section class="screen"><div class="card result gold-edge ${venceu ? '' : 'lose'}" style="margin-top:12px;isolation:isolate"><div class="rays"></div>
      <div class="big">${icone}</div><h2>${titulo}</h2><div class="muted">${j.icone} ${j.nome}${r.rotulo ? ' · ' + esc(r.rotulo) : ''}${opts.codigo ? ' · Código ' + opts.codigo : ''}</div>
      <div class="pts" id="pts">0</div><div class="muted">${r.acertos}/${r.total} acertos · melhor sequência ${r.combo}</div>
      <div class="rewards"><span class="pill gold" style="animation-delay:.2s">+${g.xp} XP</span><span class="pill gold" style="animation-delay:.35s">+${g.moedas} 🪙</span>${g.recorde && r.pontos ? '<span class="pill" style="animation-delay:.5s;border-color:#4ade80;color:#bbf7d0">🏅 Novo recorde!</span>' : ''}</div>
      ${g.subiu ? `<div class="unlock">⭐ Você subiu para o nível ${g.nivel} — ${S.infoNivel(S.ativo().xp).titulo}!</div>` : ''}
      ${r.msgFase ? `<div class="unlock">${esc(r.msgFase)}</div>` : ''}
      ${g.novas.map(c => `<div class="unlock">${c.ic} Conquista desbloqueada: <b>${esc(c.n)}</b></div>`).join('')}
      ${dueloHTML}
      ${opts.duelo && d && d.pontos[d.b] == null ? '' : `<div class="next-row"><button class="btn btn-ghost" id="menu">🏠 Menu</button><button class="btn btn-gold" id="denovo">↻ Jogar novamente</button></div>`}
    </div></section>`;
    // contagem animada dos pontos
    const el = $('#pts', v); const alvo = r.pontos; const t0 = performance.now();
    const anima = t => { const k = Math.min(1, (t - t0) / 1200); el.textContent = fmt(Math.round(alvo * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(anima); };
    requestAnimationFrame(anima);
    if (venceu) { BQ.som.vitoria(); setTimeout(() => BQ.fx.confete(), 200); } else BQ.som.derrota();
    if (g.subiu) setTimeout(() => { BQ.som.nivel(); BQ.fx.confete(80); }, 900);
    atualizarTopo();
    if ($('#vezB', v)) $('#vezB', v).onclick = () => { S.trocar(d.b); iniciar('corrida', { semente: d.semente, duelo: true }); };
    const encerrarDuelo = () => { if (opts.duelo && d) { S.trocar(d.voltar); S.estado.duelo = null; S.salvar(); } };
    if ($('#menu', v)) $('#menu', v).onclick = () => { encerrarDuelo(); ir('jogos'); };
    if ($('#denovo', v)) $('#denovo', v).onclick = () => { encerrarDuelo(); iniciar(j.id, opts.codigo ? { semente: opts.semente, codigo: opts.codigo } : {}); };
  }

  /* ---------- inicialização ---------- */
  function boot() {
    BQ.fx.setup();
    $('#brand').innerHTML = icone('#ea6a2f', '#0b0b0b', '#0b0b0b') + '<span>BÍBLIA QUEST<sup>™</sup></span>';
    $$('.bottomnav [data-go]').forEach(b => b.onclick = () => { BQ.som.clique(); ir(b.dataset.go); });
    $('#btn-som').onclick = () => { S.som = !S.som; atualizarTopo(); if (S.som) BQ.som.clique(); toast(S.som ? '🔊 Sons ligados' : '🔇 Sons desligados'); };
    $('#top-level').onclick = () => ir('perfil');
    $('#top-coins-pill').onclick = () => ir('perfil');
    if (S.estado.duelo) { const d = S.estado.duelo; if (d.voltar) S.trocar(d.voltar); S.estado.duelo = null; S.salvar(); }
    BQ.backend.iniciar({ toast, aoMudar: () => { if (telaAtual === 'perfil' || telaAtual === 'ranking') ir(telaAtual); } });
    if (!S.ativo()) { Telas.boasVindas(app()); return; }
    ir('inicio');
  }
  Telas.boasVindas = function (v) {
    document.body.classList.add('in-game');
    v.innerHTML = `<section class="screen" style="padding-top:8px">${POSTER('<button class="btn btn-gold btn-big pulse" id="comecar">▶ Jogar agora</button>')}<p class="tagline">Seis desafios, centenas de descobertas. Ganhe XP, moedas e medalhas enquanto conhece melhor as Escrituras.</p><div style="text-align:center;margin-top:18px"><span class="sticker" style="font-size:30px">desafios bíblicos<small>católicos · 73 livros</small></span></div></section>`;
    $('#comecar', v).onclick = () => { BQ.som.clique(); formPerfil(null, () => { document.body.classList.remove('in-game'); ir('inicio'); toast('🎉 Bem-vindo(a), ' + S.ativo().nome + '! Você ganhou 50 moedas.'); }); };
  };

  BQ.app = { ir, toast, atualizarTopo };
  document.addEventListener('DOMContentLoaded', boot);
})();
