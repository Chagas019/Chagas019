import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Cada imóvel é um arquivo em src/content/imoveis. Para ligar um banco de dados,
 * troque só o `loader` abaixo: as páginas continuam iguais. Ver docs/BANCO-DE-DADOS.md.
 */
const imoveis = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/imoveis' }),
  schema: ({ image }) =>
    z.object({
      nome: z.string(),
      demonstracao: z.boolean().default(true),
      destaque: z.number().optional(),
      finalidade: z.enum(['comprar', 'alugar']),
      tipo: z.enum(['apartamento', 'casa', 'cobertura', 'terreno']),
      cidade: z.string(),
      uf: z.string().length(2),
      bairro: z.string(),
      preco: z.number().positive(),
      condominio: z.number().optional(),
      quartos: z.number().int().min(0),
      suites: z.number().int().min(0).default(0),
      banheiros: z.number().int().min(0),
      vagas: z.number().int().min(0),
      area: z.number().positive(),
      chamada: z.string(),
      descricao: z.array(z.string()).min(1),
      caracteristicas: z.array(z.string()).min(1),
      empreendimento: z.object({
        texto: z.string(),
        ficha: z.array(z.object({ rotulo: z.string(), valor: z.string() })),
      }),
      localizacao: z.string(),
      fotos: z.array(z.object({ src: image(), alt: z.string() })).min(1),
    }),
});

export const collections = { imoveis };
