// Confirmação do agendamento no WhatsApp do cliente, pela API oficial da Meta (WhatsApp Cloud API).
// Só envia quando WHATSAPP_TOKEN e WHATSAPP_PHONE_ID estão cadastrados na Vercel; sem eles, não faz nada.
// A Meta exige um modelo de mensagem aprovado (WHATSAPP_TEMPLATE, padrão "confirmacao_agendamento")
// com 5 variáveis, nesta ordem: {{1}} nome, {{2}} barbeiro, {{3}} dia, {{4}} horário, {{5}} serviço.
import { BARBEIROS, diaSemana } from './dados.js';

const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

// Número no formato internacional, só dígitos (55 + DDD + número)
export function numeroWhats(tel) {
  const d = String(tel || '').replace(/\D/g, '').replace(/^0+/, '');
  if (d.length === 10 || d.length === 11) return '55' + d;
  return d;
}

export async function confirmarNoWhats(reserva, precos) {
  const token = process.env.WHATSAPP_TOKEN, phoneId = process.env.WHATSAPP_PHONE_ID;
  if (!token || !phoneId) return 'desligado';
  const [y, m, d] = reserva.data.split('-');
  const dia = `${SEMANA[diaSemana(reserva.data)]}, ${d}/${m}`;
  const nomes = [reserva.servico, ...(reserva.extras || [])]
    .map(id => (precos.find(s => s.id === id) || {}).nome).filter(Boolean).join(' + ');
  const texto = v => ({ type: 'text', text: String(v).slice(0, 200) });
  const corpo = {
    messaging_product: 'whatsapp',
    to: numeroWhats(reserva.telefone),
    type: 'template',
    template: {
      name: process.env.WHATSAPP_TEMPLATE || 'confirmacao_agendamento',
      language: { code: process.env.WHATSAPP_LANG || 'pt_BR' },
      components: [{ type: 'body', parameters: [
        texto(reserva.nome.split(' ')[0]), texto(BARBEIROS[reserva.barbeiro].nome), texto(dia), texto(reserva.hora), texto(nomes || 'Corte')
      ] }]
    }
  };
  const r = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
    signal: AbortSignal.timeout(5000)
  });
  if (!r.ok) throw new Error(`WhatsApp ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return 'enviado';
}
