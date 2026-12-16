// Cliente reserva um horário. Devolve um código secreto que fica no aparelho do cliente
// para ele ver e desmarcar a própria reserva depois.
import { json, lerPrecos, validarPedido, criarReserva, novoCodigo, hashCodigo } from './_lib/dados.js';
import { confirmarNoWhats } from './_lib/whatsapp.js';

export async function POST(request) {
  let pedido;
  try { pedido = await request.json(); } catch { return json({ erro: 'Pedido inválido.' }, 400); }
  try {
    const precos = await lerPrecos();
    const v = validarPedido(pedido, precos);
    if (v.erro) return json({ erro: v.erro }, 400);
    const codigo = novoCodigo();
    const r = await criarReserva(v.id, { ...v.reserva, chaveHash: hashCodigo(codigo) });
    if (r === 'ocupado') return json({ erro: 'Esse horário acabou de ser reservado. Escolha outro.', ocupado: v.id }, 409);
    // Confirmação no WhatsApp do cliente: se falhar, a reserva continua valendo
    const whats = await confirmarNoWhats(v.reserva, precos).catch(e => { console.error('whatsapp', e); return 'falhou'; });
    return json({ ok: true, id: v.id, codigo, total: v.reserva.total, whats }, 201);
  } catch (e) {
    console.error('agendar', e);
    return json({ erro: 'Não foi possível reservar agora. Tente de novo em instantes.' }, 500);
  }
}
