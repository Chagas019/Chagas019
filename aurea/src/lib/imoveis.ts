import { getCollection, type CollectionEntry } from 'astro:content';

export type Imovel = CollectionEntry<'imoveis'>;

export const TIPOS = {
  apartamento: 'Apartamento',
  casa: 'Casa',
  cobertura: 'Cobertura',
  terreno: 'Terreno',
} as const;

export const FINALIDADES = { comprar: 'Comprar', alugar: 'Alugar' } as const;

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
export const reais = (v: number) => moeda.format(v);
export const metros = (v: number) => `${new Intl.NumberFormat('pt-BR').format(v)} m²`;
export const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

export const preco = (i: Imovel) => reais(i.data.preco) + (i.data.finalidade === 'alugar' ? ' /mês' : '');
export const lugar = (i: Imovel) => `${i.data.bairro}, ${i.data.cidade}`;

/** Ponto único de leitura dos imóveis em todo o site. */
export async function listarImoveis(): Promise<Imovel[]> {
  const todos = await getCollection('imoveis');
  return todos.sort((a, b) => (a.data.destaque ?? 99) - (b.data.destaque ?? 99) || b.data.preco - a.data.preco);
}

export async function listarDestaques() {
  return (await listarImoveis()).filter((i) => i.data.destaque);
}

/** Mesma finalidade pesa mais, depois tipo, cidade e faixa de preço. */
export function semelhantes(base: Imovel, todos: Imovel[], quantos = 3) {
  const nota = (i: Imovel) =>
    (i.data.finalidade === base.data.finalidade ? 4 : 0) +
    (i.data.tipo === base.data.tipo ? 3 : 0) +
    (i.data.cidade === base.data.cidade ? 2 : 0) -
    Math.abs(Math.log(i.data.preco / base.data.preco));
  return todos
    .filter((i) => i.id !== base.id)
    .sort((a, b) => nota(b) - nota(a))
    .slice(0, quantos);
}

/** Caminho interno respeitando o `base` do Astro. */
export const rota = (caminho: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + caminho;
