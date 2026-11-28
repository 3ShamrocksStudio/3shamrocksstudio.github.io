-- b-1125-22 (28 Nov 2026): Receipts, proof for every action. Applied as migration j8_receipts.
--
-- What it does
--   public.j8_receipts: one immutable row per action an agent took: who (actor), action (send | apply | post | change | run),
--     what, to whom (target), under which approval / template, proof text, proof link, cost in USD when the writer reports one
--     (null = unknown, never guessed), ok, and the source row (src = approval | run, src_id). Unique per (org, src, src_id).
--   Immutable: trigger j8_receipts_immutable refuses every UPDATE and DELETE (P0001), for every role; update/delete/truncate
--     revoked from authenticated, nothing for anon. RLS: viewer+ read; no client insert/update/delete policy.
--   Written by the sender and the builder without any change on their side:
--     trigger j8_approvals_receipt (AFTER INSERT/UPDATE): an item that turns 'sent' -> one receipt (application = apply,
--       post = post, anything else = send; actor = extra.sent_by or 'Mac sender'; proof = result; proof link = link).
--     trigger j8_runs_receipt (AFTER INSERT/UPDATE): a run that has ended -> one receipt (J8NIX Builder = change and links its
--       GitHub commit from extra.commit or "commit <sha>" in the summary; every other worker = run). Cost from extra.cost_usd.
--     Both are security definer, catch their own errors (warning only) so a send or a run log never fails because of a receipt.
--   Backfill: real sent items and ended runs of the last 30 days, extra.backfill = true.
--
-- Rollback
--   drop trigger if exists j8_approvals_receipt on public.j8_approvals;
--   drop trigger if exists j8_runs_receipt on public.j8_runs;
--   drop table if exists public.j8_receipts;
--   drop function if exists j8private.receipt_from_approval(); drop function if exists j8private.receipt_from_run();
--   drop function if exists j8private.receipt_immutable(); drop function if exists j8private.receipt_ts(text);

create table public.j8_receipts (
  id bigint generated always as identity primary key,
  org_id uuid not null,
  at timestamptz not null,
  logged_at timestamptz not null default now(),
  actor text not null,
  action text not null check (action in ('send','apply','post','change','run')),
  what text not null,
  target text,
  approval_id text,
  template_id text,
  run_id text,
  proof text,
  proof_url text check (proof_url is null or proof_url ~* '^https://'),
  cost_usd numeric check (cost_usd is null or cost_usd >= 0),
  ok boolean not null default true,
  src text not null check (src in ('approval','run')),
  src_id text not null,
  extra jsonb not null default '{}'::jsonb,
  unique (org_id, src, src_id)
);
create index j8_receipts_org_at on public.j8_receipts (org_id, at desc);
alter table public.j8_receipts enable row level security;
create policy j8_receipts_read on public.j8_receipts for select to authenticated using (j8private.has_role(org_id, 'viewer'));
revoke all on public.j8_receipts from anon, authenticated;
grant select on public.j8_receipts to authenticated;

create function j8private.receipt_immutable() returns trigger language plpgsql set search_path = '' as $$
begin
  raise exception 'Receipts are permanent: they cannot be changed or deleted';
end $$;
create trigger j8_receipts_immutable before update or delete on public.j8_receipts
  for each row execute function j8private.receipt_immutable();

create function j8private.receipt_ts(v text) returns timestamptz language plpgsql stable set search_path = '' as $$
begin
  if v is null or btrim(v) = '' then return null; end if;
  return v::timestamptz;
exception when others then return null;
end $$;

create function j8private.receipt_from_approval() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status = 'sent' and coalesce(new.kind, '') <> 'template' and (tg_op = 'INSERT' or old.status is distinct from 'sent') then
    begin
      insert into public.j8_receipts (org_id, at, actor, action, what, target, approval_id, template_id, proof, proof_url, cost_usd, ok, src, src_id, extra)
      values (new.org_id,
        coalesce(j8private.receipt_ts(new.sent_at), now()),
        left(coalesce(nullif(btrim(new.extra->>'sent_by'), ''), 'Mac sender'), 80),
        case new.kind when 'application' then 'apply' when 'post' then 'post' else 'send' end,
        left(coalesce(nullif(btrim(new.label), ''), nullif(btrim(new.subject), ''), new.id), 300),
        left(nullif(btrim(new."to"), ''), 200),
        new.id, new.template_id,
        left(nullif(btrim(new.result), ''), 500),
        case when new.link ~* '^https://' then left(new.link, 1000) end,
        case when coalesce(new.extra->>'cost_usd', '') ~ '^[0-9]+(\.[0-9]+)?$' then (new.extra->>'cost_usd')::numeric end,
        true, 'approval', new.id,
        jsonb_strip_nulls(jsonb_build_object('channel', left(new.channel, 120), 'authorised', left(new.extra->>'authorised', 200))))
      on conflict (org_id, src, src_id) do nothing;
    exception when others then
      raise warning 'j8 receipt skipped for approval %: %', new.id, sqlerrm;
    end;
  end if;
  return null;
end $$;

create function j8private.receipt_from_run() returns trigger language plpgsql security definer set search_path = '' as $$
declare sha text; bld boolean;
begin
  if nullif(btrim(new.ended), '') is not null and (tg_op = 'INSERT' or old.ended is distinct from new.ended or old.status is distinct from new.status) then
    begin
      bld := new.arm ~* 'builder';
      sha := coalesce(substring(new.extra->>'commit' from '^([0-9a-f]{7,40})$'), substring(coalesce(new.summary, '') from '(?i)commit\s+([0-9a-f]{7,40})\M'));
      insert into public.j8_receipts (org_id, at, actor, action, what, target, run_id, proof, proof_url, cost_usd, ok, src, src_id, extra)
      values (new.org_id,
        coalesce(j8private.receipt_ts(new.ended), j8private.receipt_ts(new.started), now()),
        left(coalesce(nullif(btrim(new.arm), ''), 'Worker'), 80),
        case when bld then 'change' else 'run' end,
        left(coalesce(nullif(btrim(new.summary), ''), coalesce(new.status, 'run')), 300),
        left(coalesce(new.project, array_to_string(new.projects, ', ')), 200),
        new.id,
        case when sha is not null then 'Commit ' || left(sha, 7) end,
        case when new.link ~* '^https://' then left(new.link, 1000)
             when bld and sha is not null then 'https://github.com/3ShamrocksStudio/3shamrocksstudio.github.io/commit/' || sha end,
        case when coalesce(new.extra->>'cost_usd', '') ~ '^[0-9]+(\.[0-9]+)?$' then (new.extra->>'cost_usd')::numeric end,
        coalesce(new.status, '') !~* 'fail|error', 'run', new.id,
        jsonb_strip_nulls(jsonb_build_object('task', left(new.extra->>'task', 40))))
      on conflict (org_id, src, src_id) do nothing;
    exception when others then
      raise warning 'j8 receipt skipped for run %: %', new.id, sqlerrm;
    end;
  end if;
  return null;
end $$;

revoke all on function j8private.receipt_from_approval() from public, anon, authenticated;
revoke all on function j8private.receipt_from_run() from public, anon, authenticated;
revoke all on function j8private.receipt_immutable() from public, anon, authenticated;

create trigger j8_approvals_receipt after insert or update of status on public.j8_approvals
  for each row execute function j8private.receipt_from_approval();
create trigger j8_runs_receipt after insert or update of ended, status on public.j8_runs
  for each row execute function j8private.receipt_from_run();

-- Backfill: the last 30 days of real sent items and ended runs, same rules as the triggers.
insert into public.j8_receipts (org_id, at, actor, action, what, target, approval_id, template_id, proof, proof_url, ok, src, src_id, extra)
select a.org_id, coalesce(j8private.receipt_ts(a.sent_at), a.updated_at),
  left(coalesce(nullif(btrim(a.extra->>'sent_by'), ''), 'Mac sender'), 80),
  case a.kind when 'application' then 'apply' when 'post' then 'post' else 'send' end,
  left(coalesce(nullif(btrim(a.label), ''), nullif(btrim(a.subject), ''), a.id), 300),
  left(nullif(btrim(a."to"), ''), 200), a.id, a.template_id, left(nullif(btrim(a.result), ''), 500),
  case when a.link ~* '^https://' then left(a.link, 1000) end, true, 'approval', a.id,
  jsonb_strip_nulls(jsonb_build_object('channel', left(a.channel, 120), 'authorised', left(a.extra->>'authorised', 200), 'backfill', true))
from public.j8_approvals a
where a.status = 'sent' and coalesce(a.kind, '') <> 'template' and coalesce(j8private.receipt_ts(a.sent_at), a.updated_at) >= now() - interval '30 days'
on conflict (org_id, src, src_id) do nothing;

insert into public.j8_receipts (org_id, at, actor, action, what, target, run_id, proof, proof_url, ok, src, src_id, extra)
select r.org_id, coalesce(j8private.receipt_ts(r.ended), j8private.receipt_ts(r.started), r.updated_at),
  left(coalesce(nullif(btrim(r.arm), ''), 'Worker'), 80),
  case when r.arm ~* 'builder' then 'change' else 'run' end,
  left(coalesce(nullif(btrim(r.summary), ''), coalesce(r.status, 'run')), 300),
  left(coalesce(r.project, array_to_string(r.projects, ', ')), 200), r.id,
  case when s.sha is not null then 'Commit ' || left(s.sha, 7) end,
  case when r.link ~* '^https://' then left(r.link, 1000)
       when r.arm ~* 'builder' and s.sha is not null then 'https://github.com/3ShamrocksStudio/3shamrocksstudio.github.io/commit/' || s.sha end,
  coalesce(r.status, '') !~* 'fail|error', 'run', r.id,
  jsonb_strip_nulls(jsonb_build_object('task', left(r.extra->>'task', 40), 'backfill', true))
from public.j8_runs r
cross join lateral (select coalesce(substring(r.extra->>'commit' from '^([0-9a-f]{7,40})$'), substring(coalesce(r.summary, '') from '(?i)commit\s+([0-9a-f]{7,40})\M')) sha) s
where nullif(btrim(r.ended), '') is not null and coalesce(j8private.receipt_ts(r.ended), j8private.receipt_ts(r.started), r.updated_at) >= now() - interval '30 days'
on conflict (org_id, src, src_id) do nothing;

-- Follow-up migration j8_receipts_what_fix (same run, before the app shipped): an application has no label, so "what" fell back to
-- its id; now label > subject > "to" > id. An email with an empty "to" takes the address from its channel ("Email from a to b").
-- The 30-day backfill rows were corrected once with the immutable trigger switched off inside that one migration, then switched on.
create or replace function j8private.receipt_target(p_to text, p_channel text) returns text language sql immutable set search_path = '' as $$
  select left(coalesce(nullif(btrim(p_to), ''), substring(coalesce(p_channel, '') from '(?i)\mto\s+([^\s@,;]+@[^\s,;]+)')), 200)
$$;
-- receipt_from_approval: what = coalesce(label, subject, "to", id); target = j8private.receipt_target("to", channel)
alter table public.j8_receipts disable trigger j8_receipts_immutable;
update public.j8_receipts r set what = left(coalesce(nullif(btrim(a.label), ''), nullif(btrim(a.subject), ''), nullif(btrim(a."to"), ''), a.id), 300),
  target = j8private.receipt_target(a."to", a.channel)
from public.j8_approvals a where r.src = 'approval' and r.src_id = a.id and r.org_id = a.org_id and r.extra ? 'backfill';
alter table public.j8_receipts enable trigger j8_receipts_immutable;

-- Migration j8_receipts_ts_private: revoke all on function j8private.receipt_ts(text) from public, anon, authenticated;
