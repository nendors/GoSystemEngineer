-- Apply in the Supabase SQL Editor of the dedicated GoSystemEngineer project.
-- Public browser keys are allowed only in combination with authenticated RLS.
begin;
create table if not exists public.gse_saves (
  user_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  revision integer not null default 1 check (revision > 0),
  game_state jsonb not null check (jsonb_typeof(game_state) = 'object' and octet_length(game_state::text) <= 1048576),
  updated_at timestamptz not null default now()
);
alter table public.gse_saves enable row level security;
revoke all on table public.gse_saves from anon, authenticated;
grant select, insert, update on table public.gse_saves to authenticated;
drop policy if exists gse_read_own on public.gse_saves;
create policy gse_read_own on public.gse_saves for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists gse_insert_own on public.gse_saves;
create policy gse_insert_own on public.gse_saves for insert to authenticated with check ((select auth.uid()) = user_id and revision = 1);
drop policy if exists gse_update_own on public.gse_saves;
create policy gse_update_own on public.gse_saves for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create or replace function public.gse_save_update_version()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.user_id <> old.user_id or new.revision <> old.revision + 1 then
    raise exception 'Invalid save revision';
  end if;
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists gse_save_update_guard on public.gse_saves;
create trigger gse_save_update_guard before update on public.gse_saves
for each row execute function public.gse_save_update_version();
commit;
