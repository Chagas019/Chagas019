-- BÍBLIA QUEST — banco de dados (Supabase / PostgreSQL)
-- Rode no SQL Editor do projeto. Pode ser executado mais de uma vez.

-- Jogadores: dados PÚBLICOS usados no ranking global
create table if not exists public.players (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 18),
  avatar text,
  team_id uuid,
  team_name text check (team_name is null or char_length(team_name) <= 24),
  level int not null default 1,
  xp int not null default 0,
  points int not null default 0,
  challenges_done int not null default 0,
  updated_at timestamptz not null default now()
);
create index if not exists players_points_idx on public.players (points desc);

-- Progresso completo do jogador (PRIVADO): sincronização entre aparelhos
create table if not exists public.player_progress (
  player_id uuid primary key references public.players (id) on delete cascade,
  progress jsonb not null,
  updated_at timestamptz not null default now()
);

-- Histórico de partidas
create table if not exists public.matches (
  id bigint generated always as identity primary key,
  player_id uuid not null references public.players (id) on delete cascade,
  game text not null check (game in ('quem','corrida','pistas','versiculo','misterio','sobrevive')),
  points int not null check (points between 0 and 20000),
  correct int not null default 0,
  total int not null default 0,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists matches_player_idx on public.matches (player_id, created_at desc);

-- Equipes (competição entre grupos)
create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 2 and 24),
  created_by uuid references public.players (id) on delete set null,
  created_at timestamptz not null default now()
);
do $$ begin
  alter table public.players add constraint players_team_fk foreign key (team_id) references public.teams (id) on delete set null;
exception when duplicate_object then null; end $$;

-- Salas para partidas entre amigos (estrutura pronta; o jogo em tempo real ainda não usa)
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  host_id uuid not null references public.players (id) on delete cascade,
  game text not null default 'corrida',
  seed bigint not null,
  status text not null default 'waiting' check (status in ('waiting','playing','finished')),
  created_at timestamptz not null default now()
);
create table if not exists public.room_players (
  room_id uuid references public.rooms (id) on delete cascade,
  player_id uuid references public.players (id) on delete cascade,
  points int,
  finished_at timestamptz,
  primary key (room_id, player_id)
);

-- Ranking por equipe
create or replace view public.team_leaderboard with (security_invoker = true) as
  select coalesce(t.name, p.team_name) as team, count(*) as members, sum(p.points) as points, sum(p.challenges_done) as challenges_done
  from public.players p left join public.teams t on t.id = p.team_id
  where coalesce(t.name, p.team_name) is not null
  group by 1;

-- ---------- Segurança (RLS) ----------
alter table public.players enable row level security;
alter table public.player_progress enable row level security;
alter table public.matches enable row level security;
alter table public.teams enable row level security;
alter table public.rooms enable row level security;
alter table public.room_players enable row level security;

drop policy if exists "ranking público" on public.players;
create policy "ranking público" on public.players for select using (true);
drop policy if exists "cada um grava o seu" on public.players;
create policy "cada um grava o seu" on public.players for insert with check (auth.uid() = id);
drop policy if exists "cada um atualiza o seu" on public.players;
create policy "cada um atualiza o seu" on public.players for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "progresso privado" on public.player_progress;
create policy "progresso privado" on public.player_progress for all using (auth.uid() = player_id) with check (auth.uid() = player_id);

drop policy if exists "ver minhas partidas" on public.matches;
create policy "ver minhas partidas" on public.matches for select using (auth.uid() = player_id);
drop policy if exists "registrar minhas partidas" on public.matches;
create policy "registrar minhas partidas" on public.matches for insert with check (auth.uid() = player_id);

drop policy if exists "equipes públicas" on public.teams;
create policy "equipes públicas" on public.teams for select using (true);
drop policy if exists "criar equipe" on public.teams;
create policy "criar equipe" on public.teams for insert with check (auth.uid() = created_by);

drop policy if exists "salas visíveis" on public.rooms;
create policy "salas visíveis" on public.rooms for select using (auth.role() = 'authenticated');
drop policy if exists "criar sala" on public.rooms;
create policy "criar sala" on public.rooms for insert with check (auth.uid() = host_id);
drop policy if exists "anfitrião altera sala" on public.rooms;
create policy "anfitrião altera sala" on public.rooms for update using (auth.uid() = host_id);

drop policy if exists "participantes visíveis" on public.room_players;
create policy "participantes visíveis" on public.room_players for select using (auth.role() = 'authenticated');
drop policy if exists "entrar na sala" on public.room_players;
create policy "entrar na sala" on public.room_players for insert with check (auth.uid() = player_id);
drop policy if exists "gravar meu placar" on public.room_players;
create policy "gravar meu placar" on public.room_players for update using (auth.uid() = player_id);

-- Observação: a pontuação é calculada no navegador. Para competições oficiais,
-- mova a validação para uma Edge Function antes de confiar no ranking.
