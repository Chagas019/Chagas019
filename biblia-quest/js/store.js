/* BÍBLIA QUEST — progresso do jogador (salvo no navegador, localStorage)
 * Vários perfis no mesmo aparelho: permite duelos e equipes locais. */
(function () {
  const KEY = 'bibliaquest:v1';
  const D = BQ.DATA;

  const hoje = () => {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };
  const ontem = () => { const d = new Date(); d.setDate(d.getDate() - 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  function novoPerfil(nome, avatar, equipe) {
    return {
      id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      nome: nome || 'Jogador', avatar: avatar || '🦁', equipe: equipe || '',
      criado: Date.now(), xp: 0, moedas: 50, pontos: 0,
      partidas: 0, concluidos: 0, acertos: 0, erros: 0, melhorCombo: 0, deuteroAcertos: 0,
      melhores: {}, jogados: {}, medalhas: { ouro: 0, prata: 0, bronze: 0 },
      conquistas: {}, desbloqueio: { pistas: 1, misterio: 1 },
      resolvidos: { pistas: {}, misterio: {} },
      historico: [], vistos: [], diasSeguidos: 0, ultimoDia: '', diario: null, online: null
    };
  }

  let estado;
  try { estado = JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { estado = null; }
  if (!estado || !Array.isArray(estado.perfis)) estado = { perfis: [], ativo: null, som: true, duelo: null };

  function salvar() { try { localStorage.setItem(KEY, JSON.stringify(estado)); } catch (e) { /* armazenamento indisponível */ } }

  /* ---- níveis ---- */
  const xpParaNivel = (n) => 100 * (n - 1) + 25 * (n - 1) * (n - 2); // XP total para atingir o nível n
  function nivelDe(xp) { let n = 1; while (xp >= xpParaNivel(n + 1)) n++; return n; }
  function infoNivel(xp) {
    const n = nivelDe(xp), base = xpParaNivel(n), prox = xpParaNivel(n + 1);
    return { nivel: n, titulo: D.titulos[Math.min(n - 1, D.titulos.length - 1)], atual: xp - base, necessario: prox - base, pct: Math.round(100 * (xp - base) / (prox - base)) };
  }

  /* ---- desafios do dia (iguais para todos no mesmo dia: semente = data) ---- */
  function rngData(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return BQ.util.rng(h >>> 0); }
  function gerarDiario() {
    const r = rngData(hoje());
    const jogos = D.jogos.slice();
    const pick = () => jogos.splice(Math.floor(r() * jogos.length), 1)[0];
    const j1 = pick(), j2 = pick();
    const metaPontos = [300, 400, 500][Math.floor(r() * 3)];
    const combo = [3, 4, 5][Math.floor(r() * 3)];
    return {
      data: hoje(),
      itens: [
        { id: 'd1', tipo: 'jogar', jogo: j1.id, meta: 1, prog: 0, txt: 'Jogue uma partida de ' + j1.nome, premio: { moedas: 30, xp: 40 }, pego: false },
        { id: 'd2', tipo: 'pontos', jogo: j2.id, meta: metaPontos, prog: 0, txt: 'Faça ' + metaPontos + ' pontos em ' + j2.nome, premio: { moedas: 50, xp: 60 }, pego: false },
        { id: 'd3', tipo: 'combo', meta: combo, prog: 0, txt: 'Acerte ' + combo + ' seguidas em qualquer jogo', premio: { moedas: 40, xp: 50 }, pego: false }
      ]
    };
  }

  const S = {
    get estado() { return estado; },
    salvar,
    hoje,
    infoNivel, nivelDe,
    perfis() { return estado.perfis; },
    ativo() { return estado.perfis.find(p => p.id === estado.ativo) || null; },
    criar(nome, avatar, equipe) {
      const p = novoPerfil(nome, avatar, equipe);
      estado.perfis.push(p); estado.ativo = p.id; salvar(); return p;
    },
    trocar(id) { if (estado.perfis.some(p => p.id === id)) { estado.ativo = id; salvar(); } },
    editar(id, campos) { const p = estado.perfis.find(x => x.id === id); if (p) { Object.assign(p, campos); salvar(); } },
    remover(id) {
      estado.perfis = estado.perfis.filter(p => p.id !== id);
      if (estado.ativo === id) estado.ativo = estado.perfis[0] ? estado.perfis[0].id : null;
      salvar();
    },
    get som() { return estado.som; },
    set som(v) { estado.som = !!v; salvar(); },

    diario(p) {
      p = p || S.ativo();
      if (!p) return null;
      if (!p.diario || p.diario.data !== hoje()) { p.diario = gerarDiario(); salvar(); }
      return p.diario;
    },
    resgatar(itemId) {
      const p = S.ativo(); const d = S.diario(p);
      const it = d.itens.find(i => i.id === itemId);
      if (!it || it.pego || it.prog < it.meta) return null;
      it.pego = true; p.moedas += it.premio.moedas; p.xp += it.premio.xp;
      if (d.itens.every(i => i.pego)) p.conquistas.diario = p.conquistas.diario || Date.now();
      salvar(); return it.premio;
    },

    /* marca perguntas vistas para não repetir logo */
    marcarVisto(ids) {
      const p = S.ativo(); if (!p) return;
      p.vistos = p.vistos.filter(v => !ids.includes(v)).concat(ids).slice(-120);
      salvar();
    },
    vistos() { const p = S.ativo(); return p ? p.vistos : []; },

    gastar(qtd) {
      const p = S.ativo(); if (!p || p.moedas < qtd) return false;
      p.moedas -= qtd; salvar(); return true;
    },

    /* Registra o resultado de uma partida e devolve as recompensas ganhas */
    registrar(res, perfilId) {
      const p = perfilId ? estado.perfis.find(x => x.id === perfilId) : S.ativo();
      if (!p) return null;
      const nivelAntes = nivelDe(p.xp);
      const total = Math.max(res.total || 0, 1);
      const precisao = (res.acertos || 0) / total;
      let medalha = null;
      if (res.concluido) medalha = precisao >= 0.9 ? 'ouro' : precisao >= 0.7 ? 'prata' : precisao >= 0.5 ? 'bronze' : null;

      const xp = Math.round(20 + (res.acertos || 0) * 8 + res.pontos / 40 + (medalha === 'ouro' ? 30 : medalha === 'prata' ? 15 : medalha ? 5 : 0));
      const comboBonus = res.combo >= 10 ? 40 : res.combo >= 5 ? 20 : res.combo >= 3 ? 8 : 0;
      const moedas = Math.round(5 + res.pontos / 50 + comboBonus + (res.moedasExtra || 0));

      p.xp += xp; p.moedas += moedas; p.pontos += res.pontos;
      p.partidas++; if (res.concluido) p.concluidos++;
      p.acertos += res.acertos || 0; p.erros += res.erros || 0;
      p.deuteroAcertos += res.deutero || 0;
      p.melhorCombo = Math.max(p.melhorCombo, res.combo || 0);
      p.jogados[res.jogo] = (p.jogados[res.jogo] || 0) + 1;
      const recorde = res.pontos > (p.melhores[res.jogo] || 0);
      if (recorde) p.melhores[res.jogo] = res.pontos;
      if (medalha) p.medalhas[medalha]++;

      // fases desbloqueáveis
      if (res.jogo === 'pistas' && res.concluido && res.faseId) {
        p.resolvidos.pistas[res.faseId] = true;
        p.desbloqueio.pistas = Math.min(D.cenas.length, Math.max(p.desbloqueio.pistas, res.faseIndice + 2));
      }
      if (res.jogo === 'misterio' && res.concluido && res.faseId) {
        p.resolvidos.misterio[res.faseId] = true;
        p.desbloqueio.misterio = Math.min(D.misterios.length, Math.max(p.desbloqueio.misterio, res.faseIndice + 2));
      }

      // dias seguidos
      const h = hoje();
      if (p.ultimoDia !== h) { p.diasSeguidos = p.ultimoDia === ontem() ? p.diasSeguidos + 1 : 1; p.ultimoDia = h; }

      // desafios do dia
      const d = S.diario(p);
      d.itens.forEach(it => {
        if (it.pego) return;
        if (it.tipo === 'jogar' && it.jogo === res.jogo) it.prog = Math.min(it.meta, it.prog + 1);
        if (it.tipo === 'pontos' && it.jogo === res.jogo) it.prog = Math.min(it.meta, Math.max(it.prog, res.pontos));
        if (it.tipo === 'combo') it.prog = Math.min(it.meta, Math.max(it.prog, res.combo || 0));
      });

      // histórico
      p.historico.unshift({ jogo: res.jogo, pontos: res.pontos, acertos: res.acertos || 0, total: res.total || 0, medalha, data: Date.now(), extra: res.rotulo || '' });
      p.historico = p.historico.slice(0, 40);

      const novas = S.verificarConquistas(p, res);
      const nivelDepois = nivelDe(p.xp);
      salvar();
      return { xp, moedas, medalha, recorde, novas, subiu: nivelDepois > nivelAntes, nivel: nivelDepois };
    },

    verificarConquistas(p, res) {
      const ganhar = [];
      const c = (id, cond) => { if (cond && !p.conquistas[id]) { p.conquistas[id] = Date.now(); ganhar.push(D.conquistas.find(x => x.id === id)); } };
      c('primeira', p.partidas >= 1);
      c('dez', p.partidas >= 10);
      c('cinquenta', p.partidas >= 50);
      c('combo5', p.melhorCombo >= 5);
      c('combo10', p.melhorCombo >= 10);
      c('perfeito', res && res.jogo === 'corrida' && res.acertos === res.total && res.total > 0);
      c('sobrevivente', res && res.jogo === 'sobrevive' && res.concluido);
      c('explorador', Object.keys(p.resolvidos.pistas).length >= D.cenas.length);
      c('detetive', Object.keys(p.resolvidos.misterio).length >= D.misterios.length);
      c('deutero', p.deuteroAcertos >= 10);
      c('eclético', D.jogos.every(j => p.jogados[j.id]));
      c('nivel5', nivelDe(p.xp) >= 5);
      c('nivel10', nivelDe(p.xp) >= 10);
      c('rico', p.moedas >= 1000);
      c('fiel3', p.diasSeguidos >= 3);
      c('fiel7', p.diasSeguidos >= 7);
      c('duelo', res && res.duelo);
      return ganhar;
    },

    exportar() { return JSON.stringify(estado); }
  };

  BQ.store = S;
})();
