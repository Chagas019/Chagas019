// Configuração pública do front-end. NÃO coloque segredos aqui:
// a chave "anon"/publishable do Supabase é pública por natureza e protegida por RLS.
// Sem SUPABASE_URL, a plataforma roda em MODO LOCAL (dados só neste navegador,
// sem confirmação de pagamento e sem Premium).
export const CONFIG = {
  SUPABASE_URL: 'https://txhdwxwqmvxiipwygzvg.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_Vqy214dbsfF2QI9HVvM97w_v4REOsqb',

  // Plano Premium — valor autorizado pelo responsável do produto.
  PREMIUM_PRICE_CENTS: 3500,
  // Duração do acesso após cada pagamento confirmado: MENSAL (30 dias), R$ 35,00 por mês —
  // decisão do responsável pelo produto. Pagar de novo soma mais 30 dias ao prazo atual.
  PREMIUM_PERIOD_DAYS: 30,

  // Chave PIX exibida na página de planos (pagamento manual).
  PIX_KEY: '04439153186',
};
