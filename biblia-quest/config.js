/* BÍBLIA QUEST — configuração do servidor online (opcional)
 * Deixe vazio para rodar só no aparelho (modo local).
 * Para ativar contas, ranking global e sincronização:
 *   1) crie um projeto no Supabase e rode supabase/schema.sql
 *   2) cole aqui a URL do projeto e a chave pública "anon"/"publishable"
 *      (essa chave é pública por natureza; a segurança vem das regras RLS do schema)
 */
window.BQ_CONFIG = {
  SUPABASE_URL: '',
  SUPABASE_ANON_KEY: ''
};
