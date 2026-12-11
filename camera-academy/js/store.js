// Camada de dados com dois backends:
//  - "supabase": autenticação real, banco com RLS, pagamentos confirmados no servidor.
//  - "local": conta e progresso apenas neste navegador. Não confirma pagamentos
//    e nunca libera Premium (Premium exige confirmação no servidor).
import { CONFIG } from './config.js';

const LS = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};
// quiz: tentativas [{ ref:'modulo/aula', score, total, at }] · resume: última aula aberta ('modulo/aula')
const emptyState = () => ({ favorites: [], history: [], lessons: [], challenges: [], quiz: [], resume: null });
const quizRef = (a) => `${a.ref}|${a.score}|${a.total}|${a.at}`;
const parseQuiz = (ref) => { const [r, score, total, at] = ref.split('|'); return { ref: r, score: Number(score), total: Number(total), at: Number(at) }; };
const listeners = new Set();
const emit = () => listeners.forEach((f) => f());

async function pbkdf2(password, salt) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 120000, hash: 'SHA-256' }, key, 256);
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));
const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

// ------------------------------------------------------------------ LOCAL
function localBackend() {
  let user = null;
  const sessionUser = () => {
    const id = LS.get('ca.session', null);
    const acc = LS.get('ca.accounts', []).find((a) => a.id === id);
    return acc ? { id: acc.id, email: acc.email, name: acc.name, mainDevice: acc.mainDevice || null, prefs: acc.prefs || {}, plan: 'free', isAdmin: false } : null;
  };
  const key = () => `ca.state.${user ? user.id : 'guest'}`;
  return {
    mode: 'local',
    async init() { user = sessionUser(); },
    user: () => user,
    async signUp(email, password, name) {
      email = email.trim().toLowerCase();
      if (!validEmail(email)) throw new Error('E-mail inválido.');
      if (password.length < 8) throw new Error('A senha precisa ter pelo menos 8 caracteres.');
      const accs = LS.get('ca.accounts', []);
      if (accs.some((a) => a.email === email)) throw new Error('Já existe uma conta local com este e-mail neste navegador.');
      const salt = uid();
      const acc = { id: uid(), email, name: name.trim() || email.split('@')[0], salt, hash: await pbkdf2(password, salt), createdAt: new Date().toISOString() };
      accs.push(acc); LS.set('ca.accounts', accs);
      // Leva o progresso de visitante para a conta nova.
      const guest = LS.get('ca.state.guest', null);
      if (guest) { LS.set(`ca.state.${acc.id}`, guest); localStorage.removeItem('ca.state.guest'); }
      LS.set('ca.session', acc.id); user = sessionUser(); emit();
      return { needsConfirmation: false };
    },
    async signIn(email, password) {
      const acc = LS.get('ca.accounts', []).find((a) => a.email === email.trim().toLowerCase());
      if (!acc || (await pbkdf2(password, acc.salt)) !== acc.hash) throw new Error('E-mail ou senha incorretos.');
      LS.set('ca.session', acc.id); user = sessionUser(); emit();
    },
    async signOut() { localStorage.removeItem('ca.session'); user = null; emit(); },
    async resetPassword() { throw new Error('No modo local não há envio de e-mail. A recuperação de senha funciona quando o servidor (Supabase) estiver configurado.'); },
    async updateProfile(patch) {
      const accs = LS.get('ca.accounts', []);
      const acc = accs.find((a) => a.id === user?.id);
      if (!acc) throw new Error('Entre na sua conta.');
      Object.assign(acc, patch); LS.set('ca.accounts', accs); user = sessionUser(); emit();
    },
    async getState() { return { ...emptyState(), ...LS.get(key(), {}) }; },
    async mutate(fn) { const s = { ...emptyState(), ...LS.get(key(), {}) }; fn(s); LS.set(key(), s); emit(); return s; },
    async createPaymentRequest() { throw new Error('Pagamentos só podem ser confirmados com o servidor configurado. Neste modo local nenhuma cobrança é registrada e o Premium não é liberado.'); },
    async listPayments() { return []; },
    async createPixCharge() { return { configured: false }; },
    async content() { return LS.get('ca.content', []); },
    uploads: null, // envio de fotos exige o servidor (Supabase)
    admin: null,
  };
}

// --------------------------------------------------------------- SUPABASE
function supabaseBackend() {
  let sb = null; let user = null;
  async function loadProfile(sessionUser) {
    if (!sessionUser) { user = null; return; }
    await sb.rpc('ca_ensure_profile'); // cria o perfil no primeiro acesso
    const { data: p } = await sb.from('ca_profiles').select('*').eq('id', sessionUser.id).maybeSingle();
    const premiumActive = p?.plan === 'premium' && (!p.premium_until || new Date(p.premium_until) > new Date());
    user = { id: sessionUser.id, email: sessionUser.email, name: p?.name || sessionUser.email, mainDevice: p?.main_device || null, prefs: p?.prefs || {}, plan: premiumActive ? 'premium' : 'free', premiumUntil: p?.premium_until || null, isAdmin: !!p?.is_admin };
  }
  const need = () => { if (!user) throw new Error('Entre na sua conta.'); };
  const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
  return {
    mode: 'supabase',
    async init() {
      const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
      sb = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
      const { data } = await sb.auth.getSession();
      await loadProfile(data.session?.user);
      sb.auth.onAuthStateChange(async (_e, session) => { await loadProfile(session?.user); emit(); });
    },
    user: () => user,
    async signUp(email, password, name) {
      const data = ok(await sb.auth.signUp({ email, password, options: { data: { name }, emailRedirectTo: location.origin + location.pathname } }));
      return { needsConfirmation: !data.session };
    },
    async signIn(email, password) { ok(await sb.auth.signInWithPassword({ email, password })); },
    async signOut() { await sb.auth.signOut(); },
    async resetPassword(email) { ok(await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname + '#/perfil' })); },
    async updatePassword(password) { ok(await sb.auth.updateUser({ password })); },
    async updateProfile(patch) {
      need();
      const row = {};
      if ('name' in patch) row.name = patch.name;
      if ('mainDevice' in patch) row.main_device = patch.mainDevice;
      if ('prefs' in patch) row.prefs = patch.prefs;
      ok(await sb.from('ca_profiles').update(row).eq('id', user.id));
      await loadProfile({ id: user.id, email: user.email }); emit();
    },
    async getState() {
      if (!user) return LS.get('ca.state.guest', emptyState());
      const rows = ok(await sb.from('ca_user_activity').select('kind,ref,created_at').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1000));
      const s = emptyState();
      for (const r of rows) {
        if (r.kind === 'favorite') s.favorites.push(r.ref);
        if (r.kind === 'lesson') s.lessons.push(r.ref);
        if (r.kind === 'challenge') s.challenges.push(r.ref);
        if (r.kind === 'history' && !s.history.includes(r.ref)) s.history.push(r.ref);
        if (r.kind === 'quiz') s.quiz.push(parseQuiz(r.ref));
        if (r.kind === 'resume' && !s.resume) s.resume = r.ref;
      }
      s.quiz.sort((a, b) => a.at - b.at);
      return s;
    },
    async mutate(fn) {
      const before = await this.getState();
      const after = structuredClone(before); fn(after);
      if (!user) { LS.set('ca.state.guest', after); emit(); return after; }
      for (const kind of ['favorites', 'lessons', 'challenges']) {
        const k = kind === 'favorites' ? 'favorite' : kind.slice(0, -1);
        const added = after[kind].filter((x) => !before[kind].includes(x));
        const removed = before[kind].filter((x) => !after[kind].includes(x));
        if (added.length) ok(await sb.from('ca_user_activity').insert(added.map((ref) => ({ user_id: user.id, kind: k, ref }))));
        for (const ref of removed) ok(await sb.from('ca_user_activity').delete().eq('user_id', user.id).eq('kind', k).eq('ref', ref));
      }
      if (after.history[0] && after.history[0] !== before.history[0]) ok(await sb.from('ca_user_activity').insert({ user_id: user.id, kind: 'history', ref: after.history[0] }));
      const known = new Set(before.quiz.map(quizRef));
      const newQuiz = after.quiz.filter((a) => !known.has(quizRef(a)));
      if (newQuiz.length) ok(await sb.from('ca_user_activity').insert(newQuiz.map((a) => ({ user_id: user.id, kind: 'quiz', ref: quizRef(a) }))));
      if (after.resume && after.resume !== before.resume) {
        ok(await sb.from('ca_user_activity').delete().eq('user_id', user.id).eq('kind', 'resume'));
        ok(await sb.from('ca_user_activity').insert({ user_id: user.id, kind: 'resume', ref: after.resume }));
      }
      emit(); return after;
    },
    // Registra a intenção de pagamento. Status SEMPRE começa "pending" (garantido no banco).
    async createPaymentRequest({ note }) {
      need();
      return ok(await sb.from('ca_payment_requests').insert({ user_id: user.id, method: 'pix_manual', amount_cents: CONFIG.PREMIUM_PRICE_CENTS, payer_note: note || null }).select().single());
    },
    async listPayments() {
      if (!user) return [];
      return ok(await sb.from('ca_payment_requests').select('*').eq('user_id', user.id).order('created_at', { ascending: false }));
    },
    // Cobrança PIX com QR Code gerada pelo provedor (Edge Function). Sem provedor configurado: { configured:false }.
    async createPixCharge() {
      need();
      const { data, error } = await sb.functions.invoke('ca-pix-charge', { body: {} });
      if (error) {
        const ctx = error.context; let body = null;
        try { body = await ctx?.json?.(); } catch { /* sem corpo */ }
        if (body?.configured === false) return { configured: false };
        throw new Error(body?.error || 'Não foi possível gerar a cobrança PIX agora.');
      }
      return { configured: true, ...data };
    },
    // Fotos dos alunos (desafios das aulas): bucket privado, cada aluno só acessa a própria pasta.
    uploads: {
      async list(lessonRef) {
        if (!user) return [];
        const dir = `${user.id}/${lessonRef.replace('/', '__')}`;
        const { data, error } = await sb.storage.from('ca-student-photos').list(dir, { sortBy: { column: 'created_at', order: 'desc' } });
        if (error) throw new Error(error.message);
        const files = (data || []).filter((f) => f.name && !f.name.startsWith('.'));
        if (!files.length) return [];
        const { data: signed, error: e2 } = await sb.storage.from('ca-student-photos').createSignedUrls(files.map((f) => `${dir}/${f.name}`), 3600);
        if (e2) throw new Error(e2.message);
        return signed.map((x, i) => ({ name: files[i].name, path: `${dir}/${files[i].name}`, url: x.signedUrl }));
      },
      async add(lessonRef, file) {
        need();
        if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(file.type)) throw new Error('Envie uma foto em JPEG, PNG, WebP ou HEIC.');
        if (file.size > 8 * 1024 * 1024) throw new Error('A foto pode ter no máximo 8 MB.');
        const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
        const path = `${user.id}/${lessonRef.replace('/', '__')}/${Date.now()}.${ext}`;
        const { error } = await sb.storage.from('ca-student-photos').upload(path, file, { contentType: file.type, upsert: false });
        if (error) throw new Error(error.message);
      },
      async remove(path) { need(); const { error } = await sb.storage.from('ca-student-photos').remove([path]); if (error) throw new Error(error.message); },
    },
    async refreshUser() { const { data } = await sb.auth.getSession(); await loadProfile(data.session?.user); emit(); },
    async content() { return ok(await sb.from('ca_content_items').select('*').order('created_at')); },
    admin: {
      async pendingPayments() { return ok(await sb.from('ca_payment_requests').select('*, ca_profiles(name,email)').order('created_at', { ascending: false }).limit(200)); },
      async confirmPayment(id, ref) { return ok(await sb.rpc('ca_admin_confirm_payment', { p_request: id, p_reference: ref })); },
      async rejectPayment(id, reason) { return ok(await sb.rpc('ca_admin_reject_payment', { p_request: id, p_reason: reason })); },
      async users() { return ok(await sb.from('ca_profiles').select('id,name,email,plan,premium_until,is_admin,created_at').order('created_at', { ascending: false }).limit(500)); },
      async saveContent(type, slug, data) { return ok(await sb.from('ca_content_items').upsert({ type, slug, data }, { onConflict: 'type,slug' }).select().single()); },
      async deleteContent(id) { return ok(await sb.from('ca_content_items').delete().eq('id', id)); },
    },
  };
}

// ?modo-local força o modo local (usado pelos testes automáticos, para não criar contas reais).
const forceLocal = new URLSearchParams(location.search).has('modo-local');
export const store = !forceLocal && CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY ? supabaseBackend() : localBackend();
export const onChange = (f) => { listeners.add(f); return () => listeners.delete(f); };
