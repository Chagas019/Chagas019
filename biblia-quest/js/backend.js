/* BÍBLIA QUEST — conexão com o servidor (Supabase)
 *
 * Enquanto config.js estiver vazio, o site funciona 100% no aparelho
 * (localStorage) e as áreas online mostram claramente que AINDA NÃO
 * estão ativas. Nada aqui finge dados de outros jogadores.
 *
 * Com SUPABASE_URL e SUPABASE_ANON_KEY preenchidos (e o schema.sql aplicado):
 *  - login por link mágico no e-mail
 *  - envio do perfil para o ranking global (tabela players)
 *  - histórico de partidas (tabela matches)
 *  - sincronização do progresso entre aparelhos (tabela player_progress)
 */
(function () {
  const U = BQ.util, S = BQ.store;
  const { esc, fmt, $ } = U;
  const CFG = window.BQ_CONFIG || {};
  const SDK = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
  let sb = null, usuario = null, ui = {};

  const configurado = () => !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY);

  function carregarSDK() {
    return new Promise((ok, falha) => {
      if (window.supabase) return ok();
      const s = document.createElement('script'); s.src = SDK; s.onload = ok; s.onerror = () => falha(new Error('Não foi possível carregar o SDK do Supabase'));
      document.head.appendChild(s);
    });
  }

  async function iniciar(opts) {
    ui = opts || {};
    if (!configurado()) return;
    try {
      await carregarSDK();
      sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);
      const { data } = await sb.auth.getSession();
      usuario = data.session ? data.session.user : null;
      sb.auth.onAuthStateChange((_e, sessao) => { usuario = sessao ? sessao.user : null; ui.aoMudar && ui.aoMudar(); });
    } catch (e) { console.warn(e); sb = null; }
  }

  function linhaPublica(p) {
    return {
      id: usuario.id, name: p.nome.slice(0, 18), avatar: p.avatar, team_name: (p.equipe || '').slice(0, 24) || null,
      level: S.nivelDe(p.xp), xp: p.xp, points: p.pontos, challenges_done: p.concluidos, updated_at: new Date().toISOString()
    };
  }
  async function enviarPerfil() {
    const p = S.ativo(); if (!sb || !usuario || !p) return;
    const r1 = await sb.from('players').upsert(linhaPublica(p));
    if (r1.error) throw r1.error;
    const r2 = await sb.from('player_progress').upsert({ player_id: usuario.id, progress: p, updated_at: new Date().toISOString() });
    if (r2.error) throw r2.error;
    S.editar(p.id, { online: { uid: usuario.id, em: Date.now() } });
  }
  async function baixarProgresso() {
    const { data, error } = await sb.from('player_progress').select('progress, updated_at').eq('player_id', usuario.id).maybeSingle();
    if (error) throw error;
    if (!data) return false;
    const atual = S.ativo();
    const remoto = Object.assign({}, data.progress, { id: atual.id });
    S.editar(atual.id, remoto);
    return true;
  }

  async function enviarPontuacao(res) {
    if (!sb || !usuario) return;
    try {
      await sb.from('matches').insert({ player_id: usuario.id, game: res.jogo, points: res.pontos, correct: res.acertos || 0, total: res.total || 0, completed: !!res.concluido });
      await enviarPerfil();
    } catch (e) { console.warn('Falha ao enviar pontuação', e); }
  }

  function renderConta(el) {
    if (!configurado()) {
      el.innerHTML = `<div class="notice warn"><b>Contas online ainda não ativadas.</b> Este site está rodando em modo local: seu progresso fica salvo só neste navegador. O servidor (Supabase) já está preparado no código — falta apenas criar o projeto e preencher <code>config.js</code> (veja o README).</div>`;
      return;
    }
    if (!sb) { el.innerHTML = `<div class="notice warn">Não foi possível conectar ao servidor agora. Seu progresso continua salvo neste aparelho.</div>`; return; }
    if (!usuario) {
      el.innerHTML = `<div class="card"><p class="muted" style="margin-top:0">Entre com seu e-mail para aparecer no ranking global e levar seu progresso para outros aparelhos. Você receberá um link de acesso.</p><div class="row" style="gap:8px"><input class="input grow" id="em" type="email" placeholder="seu@email.com" autocomplete="email"><button class="btn btn-gold" id="env">Enviar link</button></div></div>`;
      $('#env', el).onclick = async () => {
        const email = $('#em', el).value.trim();
        if (!/^\S+@\S+\.\S+$/.test(email)) return ui.toast('Digite um e-mail válido');
        const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.href.split('#')[0] } });
        ui.toast(error ? 'Erro: ' + error.message : '📧 Link enviado! Abra seu e-mail neste aparelho.');
      };
      return;
    }
    const p = S.ativo();
    el.innerHTML = `<div class="card"><div class="row"><span class="grow">Conectado como <b>${esc(usuario.email || 'jogador')}</b></span><button class="btn btn-ghost btn-sm" id="out">Sair</button></div>
      <p class="muted" style="font-size:13px">${p.online && p.online.uid === usuario.id ? 'Última sincronização: ' + U.dataRel(p.online.em) : 'Este perfil ainda não foi enviado para a nuvem.'}</p>
      <div class="row" style="gap:8px"><button class="btn btn-gold btn-sm grow" id="up">⬆️ Enviar progresso</button><button class="btn btn-line btn-sm grow" id="down">⬇️ Baixar da nuvem</button></div></div>`;
    $('#out', el).onclick = async () => { await sb.auth.signOut(); ui.toast('Você saiu da conta'); };
    $('#up', el).onclick = async () => { try { await enviarPerfil(); ui.toast('☁️ Progresso enviado!'); renderConta(el); } catch (e) { ui.toast('Erro: ' + e.message); } };
    $('#down', el).onclick = async () => { try { ui.toast(await baixarProgresso() ? '☁️ Progresso baixado!' : 'Nada salvo na nuvem ainda'); BQ.app.ir('perfil'); } catch (e) { ui.toast('Erro: ' + e.message); } };
  }

  async function renderRanking(el) {
    if (!configurado()) {
      el.innerHTML = `<div class="notice warn"><b>Ranking global ainda não ativado.</b> Ele depende do servidor online, que está preparado mas não configurado nesta publicação. Nenhum jogador fictício é exibido aqui.<br><br>Enquanto isso, dispute nos rankings <b>Jogadores</b> e <b>Equipes</b> deste aparelho ou mande um <b>código de desafio</b> para os amigos.</div>`;
      return;
    }
    if (!sb) { el.innerHTML = `<div class="notice warn">Não foi possível conectar ao servidor agora.</div>`; return; }
    const { data, error } = await sb.from('players').select('id,name,avatar,team_name,level,points,challenges_done').order('points', { ascending: false }).limit(50);
    if (error) { el.innerHTML = `<div class="notice warn">Erro ao carregar ranking: ${esc(error.message)}</div>`; return; }
    if (!data.length) { el.innerHTML = `<div class="notice">Ainda não há ninguém no ranking global. Entre na sua conta em <b>Perfil</b> e seja o primeiro!</div>`; return; }
    el.innerHTML = (usuario ? '' : `<div class="notice">Entre na sua conta em <b>Perfil</b> para aparecer aqui.</div>`) + data.map((p, i) => `<div class="rank-row ${usuario && p.id === usuario.id ? 'me' : ''}"><span class="rank-pos">${i + 1}</span><span class="rank-av">${esc(p.avatar || '🙂')}</span><span class="rank-info"><b>${esc(p.name)}</b><span>Nível ${p.level} · ${p.challenges_done} desafios${p.team_name ? ' · ' + esc(p.team_name) : ''}</span></span><span class="rank-pts">${fmt(p.points)}</span></div>`).join('');
  }

  BQ.backend = { iniciar, configurado, renderConta, renderRanking, enviarPontuacao };
})();
