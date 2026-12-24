-- PIN cloud archives are separate from the existing email-account gse_saves.
-- Run as the Supabase project database owner, not as anon/authenticated.
begin;
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create schema if not exists gse_pin_private;
revoke all on schema gse_pin_private from public, anon, authenticated;

create table if not exists gse_pin_private.archives (
  role_key text primary key,
  role_name text not null,
  pin_hash text not null,
  revision bigint not null default 1 check(revision between 1 and 9007199254740991),
  game_state jsonb not null,
  updated_at timestamptz not null default now()
);
create table if not exists gse_pin_private.sessions (
  token_hash bytea primary key,
  role_key text not null references gse_pin_private.archives(role_key) on delete cascade,
  expires_at timestamptz not null
);
create index if not exists gse_pin_sessions_expiry on gse_pin_private.sessions(expires_at);
create table if not exists gse_pin_private.attempts (
  bucket text primary key,
  window_start timestamptz not null,
  attempts integer not null check(attempts>=0)
);
create index if not exists gse_pin_attempt_expiry on gse_pin_private.attempts(window_start);
alter table gse_pin_private.archives enable row level security;
alter table gse_pin_private.sessions enable row level security;
alter table gse_pin_private.attempts enable row level security;
revoke all on all tables in schema gse_pin_private from public, anon, authenticated;

-- Reject control characters (including line breaks) and allow 1–24 printable characters.
-- Trim, collapse whitespace and ignore ASCII/collation-supported letter case.
create or replace function gse_pin_private.canonical_name(p_name text)
returns text language sql immutable set search_path='' as $$
select case when p_name is null or pg_catalog.length(p_name)>96 or p_name ~ '[[:cntrl:]]' then null
when pg_catalog.length(pg_catalog.btrim(pg_catalog.regexp_replace(p_name,'[[:space:]]+',' ','g'))) between 1 and 24
then pg_catalog.lower(pg_catalog.btrim(pg_catalog.regexp_replace(p_name,'[[:space:]]+',' ','g')))
else null end
$$;
create or replace function gse_pin_private.valid_state(p_state jsonb)
returns boolean language sql immutable set search_path='' as $$
select coalesce(
  pg_catalog.jsonb_typeof(p_state)='object'
  and pg_catalog.octet_length(p_state::text)<=1048576
  and pg_catalog.jsonb_typeof(p_state->'version')='number'
  and (p_state->>'version') ~ '^[1-9][0-9]{0,5}$'
  and pg_catalog.jsonb_typeof(p_state->'name')='string'
  and pg_catalog.length(p_state->>'name') between 1 and 96
  and pg_catalog.jsonb_typeof(p_state->'courseStates')='object'
  and p_state->'courseStates'<>'{}'::jsonb
  and pg_catalog.jsonb_typeof(p_state->'cash')='number'
  and pg_catalog.jsonb_typeof(p_state->'energy')='number'
  and pg_catalog.jsonb_typeof(p_state->'actions')='number'
  and (p_state->>'actions') ~ '^[0-9]{1,8}$'
  and pg_catalog.jsonb_typeof(p_state->'rng')='number'
  and pg_catalog.jsonb_typeof(p_state->'log')='array',false)
$$;
-- Atomic fixed-window limiter; returns false after the limit, even with simultaneous requests.
-- An unsuccessful request returns a JSON status (not an exception), so its attempt is committed.
create or replace function gse_pin_private.take_attempt(p_bucket text, p_limit int, p_period interval)
returns boolean language plpgsql volatile set search_path='' as $$
declare n int;
begin
  insert into gse_pin_private.attempts as a(bucket, window_start, attempts)
    values(p_bucket, pg_catalog.clock_timestamp(), 1)
    on conflict(bucket) do update set
      attempts=case when a.window_start<=pg_catalog.clock_timestamp()-p_period then 1 else least(a.attempts+1,p_limit+1) end,
      window_start=case when a.window_start<=pg_catalog.clock_timestamp()-p_period then pg_catalog.clock_timestamp() else a.window_start end
    returning attempts into n;
  return n<=p_limit;
end
$$;
create or replace function gse_pin_private.new_session(p_role text)
returns text language plpgsql volatile set search_path='' as $$
declare t text;
begin
  t:=pg_catalog.encode(extensions.gen_random_bytes(32),'hex');
  insert into gse_pin_private.sessions(token_hash,role_key,expires_at)
  values(extensions.digest(t,'sha256'),p_role,pg_catalog.clock_timestamp()+interval '7 days');
  return t;
end
$$;
create or replace function gse_pin_private.auth_role(p_token text)
returns text language sql stable set search_path='' as $$
select role_key from gse_pin_private.sessions
where p_token ~ '^[0-9a-f]{64}$' and token_hash=extensions.digest(p_token,'sha256') and expires_at>pg_catalog.statement_timestamp()
$$;

-- Use only browser-safe key to call these RPCs. Never add a service role key.
create or replace function public.gse_pin_register(p_name text,p_pin text,p_state jsonb)
returns jsonb language plpgsql volatile security definer set search_path='' as $$
declare k text; t text;
begin
  k:=gse_pin_private.canonical_name(p_name);
  if k is null or p_pin is null or p_pin !~ '^[0-9]{6}$' or not gse_pin_private.valid_state(p_state)
  or gse_pin_private.canonical_name(p_state->>'name') is distinct from k then return pg_catalog.jsonb_build_object('status','invalid'); end if;
  if not gse_pin_private.take_attempt('global:register',30,interval '1 minute') then return pg_catalog.jsonb_build_object('status','limited'); end if;
  if not gse_pin_private.take_attempt('register:'||k,5,interval '15 minutes') then return pg_catalog.jsonb_build_object('status','limited'); end if;
  delete from gse_pin_private.attempts where window_start<pg_catalog.clock_timestamp()-interval '1 day';
  delete from gse_pin_private.sessions where expires_at<=pg_catalog.clock_timestamp();
  insert into gse_pin_private.archives(role_key,role_name,pin_hash,game_state)
  values(k,pg_catalog.btrim(pg_catalog.regexp_replace(p_name,'[[:space:]]+',' ','g')),extensions.crypt(p_pin,extensions.gen_salt('bf',11)),p_state)
  on conflict(role_key) do nothing;
  if not found then return pg_catalog.jsonb_build_object('status','taken'); end if;
  t:=gse_pin_private.new_session(k);
  return pg_catalog.jsonb_build_object('status','ok','token',t,'role_key',k,'role_name',p_name,'revision',1);
end
$$;
create or replace function public.gse_pin_login(p_name text,p_pin text)
returns jsonb language plpgsql volatile security definer set search_path='' as $$
declare k text; h text; n text; t text;
begin
  k:=gse_pin_private.canonical_name(p_name);
  if k is null or p_pin is null or p_pin !~ '^[0-9]{6}$' then return pg_catalog.jsonb_build_object('status','invalid'); end if;
  if not gse_pin_private.take_attempt('global:login',120,interval '1 minute') then return pg_catalog.jsonb_build_object('status','limited'); end if;
  if not gse_pin_private.take_attempt('login:'||k,5,interval '15 minutes') then return pg_catalog.jsonb_build_object('status','limited'); end if;
  delete from gse_pin_private.attempts where window_start<pg_catalog.clock_timestamp()-interval '1 day';
  select pin_hash,role_name into h,n from gse_pin_private.archives where role_key=k;
  -- Dummy bcrypt on unknown names helps avoid obvious timing differences.
  if h is null then
    perform extensions.crypt(p_pin,'$2a$11$abcdefghijklmnopqrstuu');
    return pg_catalog.jsonb_build_object('status','denied');
  end if;
  if extensions.crypt(p_pin,h)<>h then return pg_catalog.jsonb_build_object('status','denied'); end if;
  delete from gse_pin_private.attempts where bucket='login:'||k;
  delete from gse_pin_private.sessions where expires_at<=pg_catalog.clock_timestamp();
  t:=gse_pin_private.new_session(k);
  return pg_catalog.jsonb_build_object('status','ok','token',t,'role_key',k,'role_name',n);
end
$$;
create or replace function public.gse_pin_read(p_token text)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare k text; result jsonb;
begin
  k:=gse_pin_private.auth_role(p_token);
  if k is null then return pg_catalog.jsonb_build_object('status','denied'); end if;
  select pg_catalog.jsonb_build_object('status','ok','revision',revision,'game_state',game_state,'updated_at',updated_at)
    into result from gse_pin_private.archives where role_key=k;
  return coalesce(result,pg_catalog.jsonb_build_object('status','denied'));
end
$$;
create or replace function public.gse_pin_write(p_token text,p_expected_revision bigint,p_state jsonb)
returns jsonb language plpgsql volatile security definer set search_path='' as $$
declare k text; result jsonb;
begin
  k:=gse_pin_private.auth_role(p_token);
  if k is null then return pg_catalog.jsonb_build_object('status','denied'); end if;
  if p_expected_revision is null or p_expected_revision<1 or p_expected_revision>=9007199254740991
    or not gse_pin_private.valid_state(p_state)
    or gse_pin_private.canonical_name(p_state->>'name') is distinct from k
  then return pg_catalog.jsonb_build_object('status','invalid'); end if;
  update gse_pin_private.archives set game_state=p_state,revision=revision+1,updated_at=pg_catalog.clock_timestamp()
  where role_key=k and revision=p_expected_revision
  returning pg_catalog.jsonb_build_object('status','ok','revision',revision,'game_state',game_state,'updated_at',updated_at) into result;
  return coalesce(result,pg_catalog.jsonb_build_object('status','conflict'));
end
$$;
create or replace function public.gse_pin_logout(p_token text)
returns jsonb language plpgsql volatile security definer set search_path='' as $$
begin
  if p_token ~ '^[0-9a-f]{64}$' then delete from gse_pin_private.sessions where token_hash=extensions.digest(p_token,'sha256'); end if;
  return pg_catalog.jsonb_build_object('status','ok');
end
$$;
revoke execute on all functions in schema gse_pin_private from public, anon, authenticated;
revoke execute on function public.gse_pin_register(text,text,jsonb), public.gse_pin_login(text,text),public.gse_pin_read(text),public.gse_pin_write(text,bigint,jsonb),public.gse_pin_logout(text) from public,anon,authenticated;
grant execute on function public.gse_pin_register(text,text,jsonb),public.gse_pin_login(text,text),public.gse_pin_read(text),public.gse_pin_write(text,bigint,jsonb),public.gse_pin_logout(text) to anon,authenticated;
commit;
