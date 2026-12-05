import { NextResponse } from "next/server";
import { validarContribuicao, type Contribuicao } from "@/lib/contribuicao";

/**
 * Recebe relatos de "PASCOM pelo Brasil".
 * Etapa futura: com SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY definidas,
 * grava na tabela `contribuicoes` (veja docs/supabase.sql).
 * Sem elas, responde 503 com motivo "nao-configurado" e o formulário
 * guarda o relato no navegador — nada é perdido nem fingido.
 */
export async function POST(req: Request) {
  let body: Partial<Contribuicao>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, motivo: "json-invalido" }, { status: 400 });
  }
  if (body.site) return NextResponse.json({ ok: true }, { status: 202 }); // armadilha anti-robô

  const erros = validarContribuicao(body);
  if (Object.keys(erros).length) return NextResponse.json({ ok: false, motivo: "validacao", erros }, { status: 422 });

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return NextResponse.json({ ok: false, motivo: "nao-configurado" }, { status: 503 });

  const registro = {
    nome: body.nome!.trim(),
    email: body.email!.trim(),
    comunidade: body.comunidade!.trim(),
    cidade: body.cidade!.trim(),
    uf: body.uf,
    formato: body.formato,
    titulo: body.titulo!.trim(),
    relato: body.relato!.trim(),
    autorizacao: true,
    status: "recebido",
  };
  try {
    const r = await fetch(`${url}/rest/v1/contribuicoes`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(registro),
    });
    if (!r.ok) return NextResponse.json({ ok: false, motivo: "falha-armazenamento" }, { status: 502 });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false, motivo: "falha-armazenamento" }, { status: 502 });
  }
}
