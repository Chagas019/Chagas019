import { onlyDigits } from "./format";

export type Address = { cep: string; street: string; district: string; city: string; state: string };

/** Consulta pública ViaCEP. Retorna null se o CEP não existir ou a consulta falhar. */
export async function lookupCep(raw: string): Promise<Address | null> {
  const cep = onlyDigits(raw);
  if (cep.length !== 8) return null;
  try {
    const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    if (!res.ok) return null;
    const data = await res.json();
    if (data.erro) return null;
    return { cep, street: data.logradouro ?? "", district: data.bairro ?? "", city: data.localidade ?? "", state: data.uf ?? "" };
  } catch {
    return null;
  }
}
