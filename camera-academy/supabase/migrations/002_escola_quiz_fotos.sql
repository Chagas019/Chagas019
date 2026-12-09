-- Escola reformulada: tentativas de quiz, retomada da última aula e fotos dos alunos.

-- 1) Novos tipos de atividade
alter table public.ca_user_activity drop constraint if exists ca_user_activity_kind_check;
alter table public.ca_user_activity add constraint ca_user_activity_kind_check
  check (kind in ('favorite','lesson','challenge','history','quiz','resume'));
-- "resume" guarda só a última aula; "history" pode repetir. Os demais continuam únicos.
drop index if exists public.ca_user_activity_unique;
create unique index if not exists ca_user_activity_unique on public.ca_user_activity (user_id, kind, ref) where kind not in ('history','resume');

-- 2) Fotos dos alunos (desafios das aulas): bucket privado, 8 MB, só imagens.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ca-student-photos', 'ca-student-photos', false, 8388608, array['image/jpeg','image/png','image/webp','image/heic','image/heif'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Cada aluno lê, envia e apaga apenas arquivos dentro da pasta com o próprio id.
drop policy if exists "ca fotos: ler as proprias" on storage.objects;
create policy "ca fotos: ler as proprias" on storage.objects for select to authenticated
  using (bucket_id = 'ca-student-photos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "ca fotos: enviar na propria pasta" on storage.objects;
create policy "ca fotos: enviar na propria pasta" on storage.objects for insert to authenticated
  with check (bucket_id = 'ca-student-photos' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "ca fotos: apagar as proprias" on storage.objects;
create policy "ca fotos: apagar as proprias" on storage.objects for delete to authenticated
  using (bucket_id = 'ca-student-photos' and (storage.foldername(name))[1] = auth.uid()::text);
