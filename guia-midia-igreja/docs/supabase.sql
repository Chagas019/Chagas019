-- Etapa futura: armazenamento dos relatos de "PASCOM pelo Brasil".
create table if not exists public.contribuicoes (
  id uuid primary key default gen_random_uuid(),
  criado_em timestamptz not null default now(),
  nome text not null,
  email text not null,
  comunidade text not null,
  cidade text not null,
  uf char(2) not null,
  formato text not null,
  titulo text not null check (char_length(titulo) between 5 and 120),
  relato text not null check (char_length(relato) between 80 and 4000),
  autorizacao boolean not null check (autorizacao),
  status text not null default 'recebido' check (status in ('recebido', 'em-leitura', 'aprovado', 'arquivado'))
);

-- Somente o servidor (service role) escreve e lê. Nada é público.
alter table public.contribuicoes enable row level security;
