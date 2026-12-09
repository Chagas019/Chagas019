-- Camera Academy — esquema inicial (Supabase / PostgreSQL)
-- Todos os objetos usam o prefixo ca_ para conviver com outros apps no mesmo projeto.
-- Princípios:
--  * O usuário NUNCA altera o próprio plano. Só funções do servidor (webhook do
--    provedor ou administrador autenticado) mudam profiles.plan.
--  * Pedidos de pagamento sempre nascem "pending".
--  * Conteúdo é público para leitura; escrita só para administradores.


-- ---------------------------------------------------------------- perfis
create table if not exists public.ca_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  name text,
  main_device text,
  prefs jsonb not null default '{}'::jsonb,
  plan text not null default 'free' check (plan in ('free','premium')),
  premium_until timestamptz,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- Perfil criado sob demanda no primeiro acesso (sem gatilho em auth.users,
-- para conviver com outros apps no mesmo projeto Supabase).
create or replace function public.ca_ensure_profile() returns void
language plpgsql security definer set search_path = public as $$
declare u auth.users;
begin
  if auth.uid() is null then raise exception 'Não autenticado.'; end if;
  select * into u from auth.users where id = auth.uid();
  insert into public.ca_profiles (id, email, name)
  values (u.id, u.email, coalesce(u.raw_user_meta_data->>'name', split_part(u.email,'@',1)))
  on conflict (id) do nothing;
end $$;
revoke all on function public.ca_ensure_profile() from public, anon;
grant execute on function public.ca_ensure_profile() to authenticated;

create or replace function public.ca_is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.ca_profiles where id = auth.uid()), false)
$$;

alter table public.ca_profiles enable row level security;
drop policy if exists "perfil: ler o próprio" on public.ca_profiles;
create policy "perfil: ler o próprio" on public.ca_profiles for select using (id = auth.uid() or public.ca_is_admin());
drop policy if exists "perfil: editar o próprio" on public.ca_profiles;
create policy "perfil: editar o próprio" on public.ca_profiles for update using (id = auth.uid()) with check (id = auth.uid());

-- Só estas colunas podem ser alteradas pelo próprio usuário (plano e admin ficam de fora).
revoke update on public.ca_profiles from authenticated, anon;
grant update (name, main_device, prefs) on public.ca_profiles to authenticated;

-- ------------------------------------------------------- atividade do usuário
create table if not exists public.ca_user_activity (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('favorite','lesson','challenge','history')),
  ref text not null,
  created_at timestamptz not null default now()
);
create unique index if not exists ca_user_activity_unique on public.ca_user_activity (user_id, kind, ref) where kind <> 'history';
create index if not exists ca_user_activity_user on public.ca_user_activity (user_id, created_at desc);
alter table public.ca_user_activity enable row level security;
drop policy if exists "atividade: dono" on public.ca_user_activity;
create policy "atividade: dono" on public.ca_user_activity for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ------------------------------------------------------------- pagamentos
create table if not exists public.ca_payment_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.ca_profiles(id) on delete cascade,
  method text not null check (method in ('pix_manual','pix_provider')),
  amount_cents integer not null,
  status text not null default 'pending' check (status in ('pending','confirmed','rejected','expired')),
  provider text,
  provider_payment_id text unique,
  payer_note text,
  reference text,
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists ca_payment_requests_user on public.ca_payment_requests (user_id, created_at desc);
alter table public.ca_payment_requests enable row level security;

drop policy if exists "pagamento: ler os próprios" on public.ca_payment_requests;
create policy "pagamento: ler os próprios" on public.ca_payment_requests for select using (user_id = auth.uid() or public.ca_is_admin());
drop policy if exists "pagamento: criar pedido manual" on public.ca_payment_requests;
create policy "pagamento: criar pedido manual" on public.ca_payment_requests for insert
  with check (user_id = auth.uid() and method = 'pix_manual' and status = 'pending' and provider_payment_id is null and reviewed_by is null);
-- Nenhuma política de UPDATE/DELETE: só funções security definer e o service role mudam status.

-- Valor cobrado é fixado no servidor (o cliente não escolhe o preço).
create or replace function public.ca_payment_requests_guard() returns trigger
language plpgsql set search_path = public as $$
begin
  if tg_op = 'INSERT' and current_user in ('authenticated','anon') then
    new.amount_cents := 3500;
    new.status := 'pending';
    new.reference := null;
    new.reviewed_by := null;
    new.reviewed_at := null;
    if (select count(*) from public.ca_payment_requests where user_id = new.user_id and status = 'pending') >= 3 then
      raise exception 'Você já tem pedidos aguardando confirmação.';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists ca_payment_requests_guard on public.ca_payment_requests;
create trigger ca_payment_requests_guard before insert on public.ca_payment_requests
  for each row execute function public.ca_payment_requests_guard();

-- Duração do Premium: period_days null = acesso VITALÍCIO (sem data de término).
create table if not exists public.ca_app_settings (
  key text primary key,
  value jsonb not null
);
insert into public.ca_app_settings(key, value) values ('premium', '{"price_cents":3500,"period_days":null}')
  on conflict (key) do nothing;
alter table public.ca_app_settings enable row level security;
drop policy if exists "config: leitura pública" on public.ca_app_settings;
create policy "config: leitura pública" on public.ca_app_settings for select using (true);
drop policy if exists "config: admin" on public.ca_app_settings;
create policy "config: admin" on public.ca_app_settings for all using (public.ca_is_admin()) with check (public.ca_is_admin());

-- Ativação do Premium — chamada só pelo servidor (webhook) ou por funções de admin.
create or replace function public.ca_activate_premium(p_user uuid) returns void
language plpgsql security definer set search_path = public as $$
declare days int;
begin
  select (value->>'period_days')::int into days from public.ca_app_settings where key = 'premium';
  update public.ca_profiles
     set plan = 'premium',
         premium_until = case when days is null then null
                              else greatest(coalesce(premium_until, now()), now()) + make_interval(days => days) end
   where id = p_user;
end $$;
revoke all on function public.ca_activate_premium(uuid) from public, anon, authenticated;

-- Confirmação manual (PIX direto na chave): o administrador confere o extrato e confirma.
create or replace function public.ca_admin_confirm_payment(p_request uuid, p_reference text) returns void
language plpgsql security definer set search_path = public as $$
declare r public.ca_payment_requests;
begin
  if not public.ca_is_admin() then raise exception 'Acesso negado.'; end if;
  if coalesce(trim(p_reference),'') = '' then raise exception 'Informe a identificação da transação (ID/E2E do PIX).'; end if;
  select * into r from public.ca_payment_requests where id = p_request for update;
  if r.id is null then raise exception 'Pedido não encontrado.'; end if;
  if r.status <> 'pending' then raise exception 'Pedido já revisado.'; end if;
  update public.ca_payment_requests set status = 'confirmed', reference = p_reference, reviewed_by = auth.uid(), reviewed_at = now() where id = p_request;
  perform public.ca_activate_premium(r.user_id);
end $$;

create or replace function public.ca_admin_reject_payment(p_request uuid, p_reason text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.ca_is_admin() then raise exception 'Acesso negado.'; end if;
  update public.ca_payment_requests set status = 'rejected', reference = p_reason, reviewed_by = auth.uid(), reviewed_at = now()
   where id = p_request and status = 'pending';
end $$;
revoke all on function public.ca_admin_confirm_payment(uuid, text) from public, anon;
revoke all on function public.ca_admin_reject_payment(uuid, text) from public, anon;
grant execute on function public.ca_admin_confirm_payment(uuid, text) to authenticated;
grant execute on function public.ca_admin_reject_payment(uuid, text) to authenticated;

-- --------------------------------------------------------------- conteúdo
-- Itens criados pelo painel (aparelhos, imagens, tutoriais, cursos, aulas, desafios, fabricantes).
create table if not exists public.ca_content_items (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('manufacturer','device','image','tutorial','course','lesson','challenge','source')),
  slug text not null,
  data jsonb not null,
  created_by uuid references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (type, slug)
);
alter table public.ca_content_items enable row level security;
drop policy if exists "conteúdo: leitura pública" on public.ca_content_items;
create policy "conteúdo: leitura pública" on public.ca_content_items for select using (true);
drop policy if exists "conteúdo: admin escreve" on public.ca_content_items;
create policy "conteúdo: admin escreve" on public.ca_content_items for all using (public.ca_is_admin()) with check (public.ca_is_admin());

-- Para tornar alguém administrador (rodar no SQL Editor, como dono do projeto):
--   update public.ca_profiles set is_admin = true where email = 'voce@exemplo.com';

-- ca_is_admin precisa ficar executável por anon: as políticas de leitura pública a
-- avaliam (para anônimos ela retorna false).
grant execute on function public.ca_is_admin() to anon, authenticated;
