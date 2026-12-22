create table imoveis (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  publicado boolean not null default false,
  demonstracao boolean not null default false,
  destaque smallint,
  nome text not null,
  finalidade text not null check (finalidade in ('comprar', 'alugar')),
  tipo text not null check (tipo in ('apartamento', 'casa', 'cobertura', 'terreno')),
  cidade text not null,
  uf char(2) not null,
  bairro text not null,
  preco numeric(14, 2) not null check (preco > 0),
  condominio numeric(12, 2),
  quartos smallint not null default 0,
  suites smallint not null default 0,
  banheiros smallint not null default 0,
  vagas smallint not null default 0,
  area numeric(10, 2) not null check (area > 0),
  chamada text not null,
  descricao text[] not null,
  caracteristicas text[] not null,
  empreendimento jsonb not null,
  localizacao text not null,
  atualizado_em timestamptz not null default now()
);

create table fotos (
  id uuid primary key default gen_random_uuid(),
  imovel_id uuid not null references imoveis (id) on delete cascade,
  src text not null,
  alt text not null,
  ordem smallint not null default 0
);

create table interesses (
  id uuid primary key default gen_random_uuid(),
  imovel text,
  nome text not null,
  telefone text not null,
  email text,
  assunto text,
  mensagem text,
  criado_em timestamptz not null default now()
);

create index on imoveis (publicado, finalidade, tipo, cidade, bairro);
create index on fotos (imovel_id, ordem);

-- Leitura pública só do que está publicado. Escrita exige políticas próprias do painel.
alter table imoveis enable row level security;
alter table fotos enable row level security;
alter table interesses enable row level security;
create policy "imoveis publicados" on imoveis for select using (publicado);
create policy "fotos de publicados" on fotos for select using (
  exists (select 1 from imoveis i where i.id = imovel_id and i.publicado)
);
