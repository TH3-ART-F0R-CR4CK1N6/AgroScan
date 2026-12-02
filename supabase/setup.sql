-- Sustituir el UUID de ejemplo por el UID real de Authentication > Users.
create table if not exists public.library_pests (id text primary key, data jsonb not null default '{}'::jsonb);
create table if not exists public.library_symptoms (id text primary key, data jsonb not null default '{}'::jsonb);
alter table public.library_pests enable row level security;
alter table public.library_symptoms enable row level security;
create or replace function public.is_library_admin() returns boolean language sql stable security invoker set search_path = '' as $$ select coalesce(auth.uid() = '00000000-0000-0000-0000-000000000000'::uuid, false) $$;
do $$ declare t text; begin
 foreach t in array array['library_pests','library_symptoms'] loop
 execute format('drop policy if exists public_read on public.%I', t);
 execute format('create policy public_read on public.%I for select to anon, authenticated using (true)', t);
 execute format('drop policy if exists admin_write on public.%I', t);
 execute format('create policy admin_write on public.%I for all to authenticated using (public.is_library_admin()) with check (public.is_library_admin())', t);
 execute format('revoke all on public.%I from anon, authenticated', t);
 execute format('grant select on public.%I to anon, authenticated', t);
 execute format('grant insert, update, delete on public.%I to authenticated', t);
 end loop;
end $$;
create or replace function public.save_library_entry(collection_name text, entry_id text, patch jsonb) returns void language plpgsql security invoker set search_path = '' as $$
begin
 if not public.is_library_admin() then raise exception 'Acceso no autorizado'; end if;
 if collection_name not in ('library_pests','library_symptoms') or collection_name is null then raise exception 'Colección inválida'; end if;
 if entry_id is null or entry_id = '' or jsonb_typeof(patch) is distinct from 'object' then raise exception 'Datos inválidos'; end if;
 execute format('insert into public.%I as existing (id,data) values ($1,$2) on conflict (id) do update set data = existing.data || excluded.data', collection_name) using entry_id, patch;
end $$;
revoke all on function public.save_library_entry(text,text,jsonb) from public, anon;
grant execute on function public.save_library_entry(text,text,jsonb) to authenticated;
