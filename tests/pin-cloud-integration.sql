-- Run only on an isolated PostgreSQL/Supabase staging database AFTER applying migration.
-- All fixture changes are rolled back.
begin;
do $$
declare
  n text := 'PinFixture'||left(gen_random_uuid()::text,8);
  state jsonb; a jsonb; b jsonb; tok text; tok2 text; i int;
begin
  state:=jsonb_build_object('version',3,'name',n,'cash',100,'energy',70,'actions',4,'rng',1,'log','[]'::jsonb,'courseStates','{"a":{}}'::jsonb);
  if has_table_privilege('anon','gse_pin_private.archives','SELECT') then raise exception 'anonymous direct read allowed'; end if;
  if has_table_privilege('authenticated','gse_pin_private.archives','UPDATE') then raise exception 'authenticated direct write allowed'; end if;
  if has_function_privilege('anon','gse_pin_private.new_session(text)','EXECUTE') then raise exception 'anonymous internal RPC execute allowed'; end if;
  if not has_function_privilege('anon','public.gse_pin_login(text,text)','EXECUTE') then raise exception 'public RPC unavailable'; end if;
  a:=public.gse_pin_register(n,'000012',state);
  if a->>'status'<>'ok' then raise exception 'register failed: %',a; end if;
  tok:=a->>'token';
  if tok is null or length(tok)<>64 then raise exception 'invalid token'; end if;
  if exists(select 1 from gse_pin_private.archives where role_key=lower(n) and (pin_hash='000012' or pin_hash !~ '^\$2a\$11\$')) then raise exception 'incorrect PIN storage'; end if;
  a:=public.gse_pin_register(' '||upper(n)||' ','123456',state);
  if a->>'status'<>'taken' then raise exception 'duplicate allowed: %',a; end if;
  a:=public.gse_pin_read(repeat('a',64));
  if a->>'status'<>'denied' then raise exception 'invalid token accepted'; end if;
  a:=public.gse_pin_login(n,'123456');
  if a->>'status'<>'denied' then raise exception 'incorrect PIN accepted'; end if;
  a:=public.gse_pin_login(n,'000012');
  if a->>'status'<>'ok' then raise exception 'correct PIN refused'; end if;
  tok2:=a->>'token';
  if tok2=tok then raise exception 'duplicate session token'; end if;
  a:=public.gse_pin_read(tok2);
  if a->>'revision'<>'1' or a->'game_state'<>state then raise exception 'incorrect initial state'; end if;
  b:=public.gse_pin_write(tok,1,jsonb_set(state,'{cash}','200'));
  if b->>'revision'<>'2' then raise exception 'first write failed'; end if;
  b:=public.gse_pin_write(tok2,1,jsonb_set(state,'{cash}','999'));
  if b->>'status'<>'conflict' then raise exception 'stale write accepted'; end if;
  b:=public.gse_pin_read(tok2);
  if b->'game_state'->>'cash'<>'200' then raise exception 'CAS conflict lost data'; end if;
  b:=public.gse_pin_write(tok2,2,jsonb_set(state,'{name}','"OtherName"'));
  if b->>'status'<>'invalid' then raise exception 'role mismatch accepted'; end if;
  b:=public.gse_pin_write(tok2,2,'{"version":3}'::jsonb);
  if b->>'status'<>'invalid' then raise exception 'malformed save accepted'; end if;
  perform public.gse_pin_logout(tok);
  if public.gse_pin_read(tok)->>'status'<>'denied' then raise exception 'revoked token accepted'; end if;
  for i in 1..5 loop
    if public.gse_pin_login(n,'123456')->>'status'<>'denied' then raise exception 'unexpected limiter before threshold'; end if;
  end loop;
  if public.gse_pin_login(n,'000012')->>'status'<>'limited' then raise exception 'attempt limiter failed'; end if;
  update gse_pin_private.attempts set window_start=now()-interval '16 minutes' where bucket='login:'||lower(n);
  if public.gse_pin_login(n,'000012')->>'status'<>'ok' then raise exception 'limiter did not reset'; end if;
  raise notice 'PIN integration checks passed';
end $$;
rollback;
