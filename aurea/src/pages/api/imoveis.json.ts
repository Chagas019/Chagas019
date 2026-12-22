import type { APIRoute } from 'astro';
import { listarImoveis } from '../../lib/imoveis';

/** Catálogo em JSON, para integrações e para o futuro painel. */
export const GET: APIRoute = async () => {
  const itens = (await listarImoveis()).map(({ id, data }) => ({ id, ...data, fotos: data.fotos.map((f) => ({ src: f.src.src, alt: f.alt })) }));
  return new Response(JSON.stringify(itens), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
