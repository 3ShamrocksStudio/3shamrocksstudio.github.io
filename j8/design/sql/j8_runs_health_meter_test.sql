do $t$
declare o uuid := 'fe8bc474-2431-441d-b8f4-272fc7a0f852'; n int; r record; c0 int; pushes0 int; pushes1 int; upd0 timestamptz;
begin
  perform set_config('j8.no_push','on',true);
  -- 1 all arms map
  select count(*) into n from (select distinct org_id, arm from public.j8_runs) d
   where not exists (select 1 from public.j8_run_arms a where a.org_id=d.org_id and a.arm_key=j8private.wk_nrm(d.arm));
  if n <> 0 then raise exception 'FAIL unmapped arms %', n; end if;
  select count(*) into n from public.j8_run_arms where kind='unmapped'; if n<>0 then raise exception 'FAIL unmapped kind %', n; end if;
  -- key mappings
  if j8private.run_routine(o,'Sender (Mac)') <> 'sender' or j8private.run_routine(o,'Mac sender') <> 'sender' or j8private.run_routine(o,'J8NIX build') <> 'builder'
     or j8private.run_routine(o,'Inbox watcher') <> 'inbox' or j8private.run_routine(o,'income-hunter') <> 'income-hunter' or j8private.run_routine(o,'Council hunter') <> 'client-hunter'
     or j8private.run_routine(o,'Main chat') is not null then raise exception 'FAIL mapping'; end if;
  select count(*) into n from public.j8_runs where org_id=o and arm in ('Inbox watcher','J8NIX Builder','Focus run') and routine_id is null;
  if n<>0 then raise exception 'FAIL backfill routine_id %', n; end if;
  select count(*) into n from public.j8_runs where status='failed' and moved is distinct from false; if n<>0 then raise exception 'FAIL backfill moved'; end if;
  -- 2 fill on insert
  insert into public.j8_runs(org_id,id,arm,started,ended,status,summary) values (o,'t-fill-1','J8NIX Builder','2026-11-28T10:00:00Z','2026-11-28T10:12:30Z','failed','🟠 broke: x');
  select * into r from public.j8_runs where org_id=o and id='t-fill-1';
  if r.routine_id<>'builder' or r.duration_s<>750 or r.moved is distinct from false or r.failure_reason<>'🟠 broke: x' then raise exception 'FAIL fill %', row_to_json(r); end if;
  insert into public.j8_runs(org_id,id,arm,status,items_sent) values (o,'t-fill-2','Mac sender','ok',3);
  select * into r from public.j8_runs where org_id=o and id='t-fill-2'; if r.moved is not true or r.routine_id<>'sender' then raise exception 'FAIL items moved'; end if;
  insert into public.j8_runs(org_id,id,arm,status) values (o,'t-fill-3','Builder','ok');
  select * into r from public.j8_runs where org_id=o and id='t-fill-3'; if r.moved is not null then raise exception 'FAIL unknown moved should be null'; end if;
  -- 3 nothing row skipped for when_work routine, counted in quiet
  insert into public.j8_runs(org_id,id,arm,status) values (o,'t-nothing-1','Client hunter','nothing');
  insert into public.j8_runs(org_id,id,arm,status) values (o,'t-nothing-2','Client hunter','nothing');
  if exists (select 1 from public.j8_runs where org_id=o and id like 't-nothing-%') then raise exception 'FAIL nothing row stored'; end if;
  select n into c0 from public.j8_run_quiet where org_id=o and routine_id='client-hunter' and day=(now() at time zone 'Asia/Jerusalem')::date;
  if c0 <> 2 then raise exception 'FAIL quiet count %', c0; end if;
  -- logs=always keeps nothing rows
  insert into public.j8_runs(org_id,id,arm,status) values (o,'t-nothing-3','Focus run','nothing');
  if not exists (select 1 from public.j8_runs where org_id=o and id='t-nothing-3') then raise exception 'FAIL always routine lost nothing row'; end if;
  -- unmapped arm gets registered
  insert into public.j8_runs(org_id,id,arm,status) values (o,'t-new-arm','Zebra brand new','ok');
  if not exists (select 1 from public.j8_run_arms where org_id=o and arm_key='brand new zebra' and kind='unmapped') then raise exception 'FAIL unmapped registry'; end if;
  -- 4 flag: a fake switchable routine with only quiet runs over 8 days -> switch_off
  insert into public.j8_routines(org_id,id,name,what,schedule,arm,enabled,switchable,extra) values (o,'t-rt','T worker','t','t','T worker',true,true,'{"logs":"when_work"}');
  insert into public.j8_runs(org_id,id,arm,started,ended,status) values (o,'t-old','T worker','2026-11-18T10:00:00Z','2026-11-18T10:05:00Z','failed');
  insert into public.j8_runs(org_id,id,arm,status) values (o,'t-q','T worker','nothing');
  select * into r from public.j8_routine_health where org_id=o and routine_id='t-rt';
  if not r.switch_off or r.quiet_7d<>1 or r.runs_30d<>1 or r.failed_30d<>1 then raise exception 'FAIL flag on %', row_to_json(r); end if;
  insert into public.j8_runs(org_id,id,arm,status,items_sent) values (o,'t-mv','T worker','ok',1);
  select * into r from public.j8_routine_health where org_id=o and routine_id='t-rt'; if r.switch_off then raise exception 'FAIL flag should clear'; end if;
  -- builder (unknown moved) never flagged
  select * into r from public.j8_routine_health where org_id=o and routine_id='builder'; if r.switch_off then raise exception 'FAIL builder flagged'; end if;
  -- 5 FK on delete set null
  delete from public.j8_routines where org_id=o and id='t-rt';
  if exists (select 1 from public.j8_runs where org_id=o and id='t-old' and routine_id is not null) then raise exception 'FAIL fk set null'; end if;
  -- 6 anon / non-member sees nothing
  perform set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000000","role":"authenticated"}',true);
  set local role authenticated;
  select count(*) into n from public.j8_routine_health; if n<>0 then raise exception 'FAIL non-member sees % health rows', n; end if;
  select count(*) into n from public.j8_run_arms; if n<>0 then raise exception 'FAIL non-member sees arms'; end if;
  reset role;
  set local role anon;
  begin perform 1 from public.j8_routine_health limit 1; raise exception 'FAIL anon can read view'; exception when insufficient_privilege then null; end;
  reset role;
  raise exception 'ALL PASS (rolled back)';
end $t$;
