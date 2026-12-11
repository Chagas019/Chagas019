// Edge Function: cria uma cobrança PIX no provedor de pagamentos e devolve o QR Code.
// Provedor preparado: Mercado Pago (API de Pagamentos, payment_method_id "pix").
// Segredos (definir com `supabase secrets set`): MP_ACCESS_TOKEN, MP_WEBHOOK_URL (opcional).
// Sem MP_ACCESS_TOKEN responde 503 { configured:false } — nada é simulado.
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const token = Deno.env.get('MP_ACCESS_TOKEN');
  if (!token) return json({ configured: false, error: 'Provedor de pagamento não configurado.' }, 503);

  const url = Deno.env.get('SUPABASE_URL')!;
  const service = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const jwt = (req.headers.get('Authorization') || '').replace('Bearer ', '');
  const { data: { user } } = await service.auth.getUser(jwt);
  if (!user) return json({ error: 'Entre na sua conta.' }, 401);

  const { data: setting } = await service.from('ca_app_settings').select('value').eq('key', 'premium').single();
  const cents = Number(setting?.value?.price_cents ?? 3500);

  const { data: request, error } = await service.from('ca_payment_requests')
    .insert({ user_id: user.id, method: 'pix_provider', amount_cents: cents, provider: 'mercadopago' })
    .select().single();
  if (error) return json({ error: error.message }, 400);

  const resp = await fetch('https://api.mercadopago.com/v1/payments', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'X-Idempotency-Key': request.id },
    body: JSON.stringify({
      transaction_amount: cents / 100,
      description: 'Camera Academy — Plano Premium',
      payment_method_id: 'pix',
      external_reference: request.id,
      notification_url: Deno.env.get('MP_WEBHOOK_URL') || `${url}/functions/v1/ca-pix-webhook`,
      payer: { email: user.email },
    }),
  });
  const pay = await resp.json();
  if (!resp.ok) {
    await service.from('ca_payment_requests').update({ status: 'rejected', reference: 'erro ao criar cobrança' }).eq('id', request.id);
    return json({ error: 'O provedor recusou a criação da cobrança.' }, 502);
  }
  await service.from('ca_payment_requests').update({ provider_payment_id: String(pay.id) }).eq('id', request.id);
  const td = pay.point_of_interaction?.transaction_data ?? {};
  return json({ request_id: request.id, qr_code: td.qr_code ?? null, qr_code_base64: td.qr_code_base64 ?? null, ticket_url: td.ticket_url ?? null, amount_cents: cents });
});
