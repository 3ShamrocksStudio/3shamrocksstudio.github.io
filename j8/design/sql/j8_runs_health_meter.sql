-- b-1125-07 Agent health and cost meter (28 Nov 2026).
-- j8_runs gets duration_s, moved, items_sent, failure_reason and routine_id (FK to j8_routines; the arm text stays so writers keep working).
-- public.j8_run_arms: every arm name ever written -> a routine, or manual / retired / unmapped (new names are added by the trigger).
-- 'nothing' runs of a routine that is not logs=always are no longer stored; they only bump public.j8_run_quiet (per routine per Israel day).
-- public.j8_routine_health: per routine results per run, failures, last success, minutes, and a switch_off flag.
-- Rollback: drop trigger j8_runs_fill on public.j8_runs; drop view public.j8_routine_health; drop table public.j8_run_quiet, public.j8_run_arms;
--           drop function j8private.run_fill(), j8private.run_routine(uuid,text); alter table public.j8_runs drop constraint j8_runs_routine_fk,
--           drop column routine_id, drop column duration_s, drop column moved, drop column items_sent, drop column failure_reason;

alter table public.j8_runs
  add column if not exists duration_s integer check (duration_s is null or duration_s >= 0),
  add column if not exists moved boolean,
  add column if not exists items_sent integer check (items_sent is null or items_sent >= 0),
  add column if not exists failure_reason text,
  add column if not exists routine_id text;
alter table public.j8_runs add constraint j8_runs_routine_fk foreign key (org_id, routine_id)
  references public.j8_routines (org_id, id) on delete set null (routine_id);
create index if not exists j8_runs_routine_idx on public.j8_runs (org_id, routine_id);

create table public.j8_run_arms (
  org_id uuid not null references public.j8_orgs (id) on delete cascade,
  arm_key text not null,
  arm text not null,
  routine_id text,
  kind text not null check (kind in ('routine', 'manual', 'retired', 'unmapped')),
  updated_at timestamptz not null default now(),
  primary key (org_id, arm_key),
  constraint j8_run_arms_routine_fk foreign key (org_id, routine_id) references public.j8_routines (org_id, id) on delete set null (routine_id)
);
alter table public.j8_run_arms enable row level security;
create policy j8_run_arms_read on public.j8_run_arms for select to authenticated using (j8private.has_role(org_id, 'viewer'));
revoke all on public.j8_run_arms from anon;
grant select on public.j8_run_arms to authenticated;

create table public.j8_run_quiet (
  org_id uuid not null references public.j8_orgs (id) on delete cascade,
  routine_id text not null,
  day date not null,
  n integer not null default 0 check (n >= 0),
  last_at timestamptz not null default now(),
  primary key (org_id, routine_id, day),
  constraint j8_run_quiet_routine_fk foreign key (org_id, routine_id) references public.j8_routines (org_id, id) on delete cascade
);
alter table public.j8_run_quiet enable row level security;
create policy j8_run_quiet_read on public.j8_run_quiet for select to authenticated using (j8private.has_role(org_id, 'viewer'));
revoke all on public.j8_run_quiet from anon;
grant select on public.j8_run_quiet to authenticated;

-- arm name -> routine id: the alias map first, then the routine's own arm / name / id (same word match as j8_worker_days)
create or replace function j8private.run_routine(p_org uuid, p_arm text)
returns text language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select a.routine_id from public.j8_run_arms a where a.org_id = p_org and a.arm_key = j8private.wk_nrm(p_arm) and a.kind <> 'unmapped'),
    (select r.id from public.j8_routines r where r.org_id = p_org and j8private.wk_nrm(p_arm) <> ''
        and j8private.wk_nrm(p_arm) in (j8private.wk_nrm(r.arm), j8private.wk_nrm(r.name), j8private.wk_nrm(r.id))
      order by (j8private.wk_nrm(p_arm) = j8private.wk_nrm(r.arm)) desc, r.sort limit 1))
$$;
revoke all on function j8private.run_routine(uuid, text) from public, anon, authenticated;

-- seed: every arm already in j8_runs (both orgs)
insert into public.j8_run_arms (org_id, arm_key, arm, routine_id, kind)
select x.org_id, j8private.wk_nrm(x.arm), min(x.arm), null, 'retired' from public.j8_runs x
 where j8private.wk_nrm(x.arm) <> '' group by x.org_id, j8private.wk_nrm(x.arm)
on conflict do nothing;
update public.j8_run_arms a set routine_id = r.id, kind = 'routine'
  from public.j8_routines r
 where r.org_id = a.org_id and a.arm_key in (j8private.wk_nrm(r.arm), j8private.wk_nrm(r.name), j8private.wk_nrm(r.id));
update public.j8_run_arms a set routine_id = m.rid, kind = 'routine'
  from (values ('builder j8nix', 'builder'), ('council hunter', 'client-hunter')) m(k, rid)
 where a.arm_key = m.k and exists (select 1 from public.j8_routines r where r.org_id = a.org_id and r.id = m.rid);
update public.j8_run_arms set kind = 'manual'
 where kind <> 'routine' and arm_key in (select j8private.wk_nrm(v) from unnest(array['Main chat', 'Main chat send', 'Gmail check', 'Security change', 'Reminder', 'Payments', 'J8 voice bootstrap']) v);

create or replace function j8private.run_fill()
returns trigger language plpgsql security definer set search_path = '' as $$
declare k text := j8private.wk_nrm(new.arm); lg text; s timestamptz; e timestamptz;
begin
  if new.routine_id is null or (tg_op = 'UPDATE' and new.arm is distinct from old.arm) then
    new.routine_id := j8private.run_routine(new.org_id, new.arm);
  end if;
  if k <> '' then
    insert into public.j8_run_arms (org_id, arm_key, arm, routine_id, kind)
    values (new.org_id, k, new.arm, new.routine_id, case when new.routine_id is null then 'unmapped' else 'routine' end)
    on conflict (org_id, arm_key) do nothing;
  end if;
  if new.duration_s is null then
    s := j8private.ts(new.started); e := j8private.ts(new.ended);
    if s is not null and e is not null and e >= s and e - s < interval '2 days' then
      new.duration_s := extract(epoch from e - s)::integer;
    end if;
  end if;
  if new.moved is null then
    new.moved := case when new.items_sent is not null then new.items_sent > 0
                      when lower(coalesce(new.status, '')) in ('nothing', 'failed') then false end;
  end if;
  if new.failure_reason is null and lower(coalesce(new.status, '')) = 'failed' then
    new.failure_reason := nullif(left(btrim(coalesce(new.summary, '')), 200), '');
  end if;
  -- stop writing nothing rows: a routine that must log every run (logs=always) keeps them for the missed-run check
  if tg_op = 'INSERT' and lower(coalesce(new.status, '')) = 'nothing' and new.routine_id is not null then
    select r.extra->>'logs' into lg from public.j8_routines r where r.org_id = new.org_id and r.id = new.routine_id;
    if coalesce(lg, '') <> 'always' then
      insert into public.j8_run_quiet as q (org_id, routine_id, day, n, last_at)
      values (new.org_id, new.routine_id, (now() at time zone 'Asia/Jerusalem')::date, 1, now())
      on conflict (org_id, routine_id, day) do update set n = q.n + 1, last_at = now();
      return null;
    end if;
  end if;
  return new;
end $$;
revoke all on function j8private.run_fill() from public, anon, authenticated;

-- backfill old rows without pushes and without moving updated_at (missed-run checks read it)
alter table public.j8_runs disable trigger j8_runs_bump;
alter table public.j8_runs disable trigger j8_runs_push;
update public.j8_runs x set
  routine_id = j8private.run_routine(x.org_id, x.arm),
  duration_s = case when j8private.ts(x.ended) >= j8private.ts(x.started) and j8private.ts(x.ended) - j8private.ts(x.started) < interval '2 days'
                    then extract(epoch from j8private.ts(x.ended) - j8private.ts(x.started))::integer end,
  moved = case when lower(coalesce(x.status, '')) in ('nothing', 'failed') then false end,
  failure_reason = case when lower(coalesce(x.status, '')) = 'failed' then nullif(left(btrim(coalesce(x.summary, '')), 200), '') end;
alter table public.j8_runs enable trigger j8_runs_bump;
alter table public.j8_runs enable trigger j8_runs_push;

create trigger j8_runs_fill before insert or update on public.j8_runs for each row execute function j8private.run_fill();

create or replace view public.j8_routine_health with (security_invoker = true) as
with k as (
  select r.org_id, r.id rid, r.name, r.enabled, r.switchable,
         array_remove(array[j8private.wk_nrm(r.arm), j8private.wk_nrm(r.name), j8private.wk_nrm(r.id)], '') ks
    from public.j8_routines r),
ru as (
  select x.org_id, x.routine_id rid, coalesce(j8private.ts(nullif(x.ended, '')), j8private.ts(x.started), x.updated_at) t,
         lower(coalesce(x.status, '')) st, x.moved, x.duration_s
    from public.j8_runs x where x.routine_id is not null),
ap as (
  select x.org_id, x.id, j8private.wk_nrm(x.source) sk, j8private.wk_nrm(x.extra->>'sent_by') bk,
         coalesce(j8private.ts(x.created), x.updated_at) mt, case when x.status = 'sent' then j8private.ts(x.sent_at) end stt
    from public.j8_approvals x),
td as (select (now() at time zone 'Asia/Jerusalem')::date d)
select k.org_id, k.rid as routine_id, k.name, k.enabled, k.switchable,
  a.runs_7d, a.failed_7d, a.moved_7d, a.unknown_7d, a.runs_30d, a.failed_30d,
  q.quiet_7d, q.quiet_30d, p.results_7d, p.results_30d,
  case when a.runs_30d + q.quiet_30d > 0 then round(p.results_30d::numeric / (a.runs_30d + q.quiet_30d), 1) end as results_per_run_30d,
  a.last_success, a.last_run, a.avg_minutes_30d, least(a.first_run, q.first_quiet) as first_seen,
  coalesce(k.enabled and k.switchable and least(a.first_run, q.first_quiet) < now() - interval '7 days'
    and a.runs_7d + q.quiet_7d > 0 and a.moved_7d = 0 and a.unknown_7d = 0 and p.results_7d = 0, false) as switch_off
from k
cross join td
cross join lateral (
  select count(*) filter (where ru.t >= now() - interval '7 days')::int runs_7d,
         count(*) filter (where ru.t >= now() - interval '7 days' and ru.st ~ '(fail|error)')::int failed_7d,
         count(*) filter (where ru.t >= now() - interval '7 days' and ru.moved)::int moved_7d,
         count(*) filter (where ru.t >= now() - interval '7 days' and ru.moved is null)::int unknown_7d,
         count(*) filter (where ru.t >= now() - interval '30 days')::int runs_30d,
         count(*) filter (where ru.t >= now() - interval '30 days' and ru.st ~ '(fail|error)')::int failed_30d,
         max(ru.t) filter (where ru.st = 'ok') last_success, max(ru.t) last_run,
         round(avg(ru.duration_s) filter (where ru.t >= now() - interval '30 days') / 60.0)::int avg_minutes_30d,
         min(ru.t) first_run
    from ru where ru.org_id = k.org_id and ru.rid = k.rid) a
cross join lateral (
  select coalesce(sum(n) filter (where day > td.d - 7), 0)::int quiet_7d, coalesce(sum(n) filter (where day > td.d - 30), 0)::int quiet_30d,
         (min(day)::timestamp at time zone 'Asia/Jerusalem') first_quiet
    from public.j8_run_quiet z where z.org_id = k.org_id and z.routine_id = k.rid) q
cross join lateral (
  select count(distinct ap.id) filter (where ap.mt >= now() - interval '7 days' or ap.stt >= now() - interval '7 days')::int results_7d,
         count(distinct ap.id) filter (where ap.mt >= now() - interval '30 days' or ap.stt >= now() - interval '30 days')::int results_30d
    from ap where ap.org_id = k.org_id and (ap.sk = any(k.ks) or ap.bk = any(k.ks))) p;
revoke all on public.j8_routine_health from anon;
grant select on public.j8_routine_health to authenticated;
