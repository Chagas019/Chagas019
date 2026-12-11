// Edge Function: recebe notificações do Mercado Pago.
// O corpo da notificação NÃO é confiável: buscamos o pagamento direto na API do
// provedor com o token do servidor e só então ativamos o Premium.
// Publicar com: supabase functions deploy ca-pix-webhook --no-verify-jwt
import { createClient } from 'npm:@supabase/supabase-js@2';

Deno.serve(async (req) => {
  const token = Deno.env.get('MP_ACCESS_TOKEN');
  if (!token) return new Response('not configured', { status: 503 });

  const u = new URL(req.url);
  let id = u.searchParams.get('data.id') || u.searchParams.get('id');
  try { const b = await req.json(); id = String(b?.data?.id ?? id ?? ''); } catch { /* notificação sem corpo */ }
  if (!id || !/^\d+$/.test(id)) return new Response('ignored', { status: 200 });

  const r = await fetch(`https://api.mercadopago.com/v1/payments/${id}`, { headers: { Authorization: `Bearer ${token}` } });
  if (!r.ok) return new Response('lookup failed', { status: 502 });
  const pay = await r.json();

  const service = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data: request } = await service.from('ca_payment_requests').select('*')
    .eq('id', pay.external_reference).eq('provider_payment_id', String(pay.id)).maybeSingle();
  if (!request) return new Response('unknown payment', { status: 200 });

  const paidEnough = Math.round(Number(pay.transaction_amount) * 100) >= request.amount_cents;
  if (pay.status === 'approved' && paidEnough && request.status === 'pending') {
    const { data: changed } = await service.from('ca_payment_requests')
      .update({ status: 'confirmed', reference: `mp:${pay.id}`, reviewed_at: new Date().toISOString() })
      .eq('id', request.id).eq('status', 'pending').select('id');
    // Só ativa uma vez, mesmo que o provedor reenvie a notificação.
    if (changed?.length) await service.rpc('ca_activate_premium', { p_user: request.user_id });
  } else if (['rejected', 'cancelled', 'expired'].includes(pay.status) && request.status === 'pending') {
    await service.from('ca_payment_requests').update({ status: pay.status === 'expired' ? 'expired' : 'rejected', reference: `mp:${pay.status}` }).eq('id', request.id);
  }
  return new Response('ok', { status: 200 });
});
