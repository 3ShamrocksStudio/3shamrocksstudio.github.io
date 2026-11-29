-- b-1125-23 · J8NIX "talk" prototype · applied as migrations j8_talk_v1 + j8_talk_v1_wording + j8_talk_v1_no_me_fallback (29 Nov 2026)
-- One read-only brain for any chat or voice channel. Fixed questions only, answers come
-- from fixed SQL, never from a model. Runs as the caller (RLS applies) and refuses anyone
-- who is not at least a viewer of the team. Writes nothing.
-- Roll back: drop function public.j8_talk(uuid, text); drop function j8private.try_ts(text);

create or replace function j8private.try_ts(x text)
returns timestamptz language plpgsql stable set search_path = '' as $$
begin
  if x is null or x !~ '^\d{4}-\d{2}-\d{2}' then return null; end if;
  return x::timestamptz;
exception when others then return null;
end $$;
revoke all on function j8private.try_ts(text) from public, anon;
grant execute on function j8private.try_ts(text) to authenticated;

create or replace function public.j8_talk(o uuid, q text default '')
returns jsonb language plpgsql stable security invoker set search_path = '' as $$
declare
  t text := lower(left(coalesce(q, ''), 200));
  he boolean := coalesce(q, '') ~ '[\u0590-\u05FF]';
  today date := (now() at time zone 'Asia/Jerusalem')::date;
  intent text; n int; m int; first_id text; ans text;
  base text := 'https://3shamrocks.com/j8/';
  lnk text := base;
begin
  if (select auth.uid()) is null or not j8private.has_role(o, 'viewer') then
    raise exception 'j8_talk: sign in as a member of this team' using errcode = '42501';
  end if;

  intent := case
    when t ~ '(help|what can|עזרה|מה אפשר)' then 'help'
    when t ~ '(fail|broke|error|worker|נכשל|תקלה|שגיא)' then 'failed'
    when t ~ '(repl|answer|תגוב|ענו|תשוב)' then 'replies'
    when t ~ '(sent|send|נשלח|שליח)' then 'sent'
    when t ~ '(need|approv|wait|pending|צריך|אישור|ממתין|מחכה)' then 'needs_me'
    when t ~ '(due|late|overdue|today|באיחור|היום|דחוף)' then 'due'
    when t ~ '^\s*$' then 'needs_me'
    else 'unknown' end;

  if intent = 'needs_me' then
    select count(*), (array_agg(a.id order by a.created))[1] into n, first_id
      from public.j8_approvals a where a.org_id = o and a.status = 'pending';
    select count(*) into m from public.j8_tasks k
      where k.org_id = o and k.status = 'open' and k.owner = 'dave'
        and k.due ~ '^\d{4}-\d{2}-\d{2}' and left(k.due, 10)::date <= today;
    if first_id is not null then lnk := base || '?approve=' || first_id; end if;
    ans := case when he then 'ממתינים לאישור שלך: ' || n || ' · משימות שלך להיום או באיחור: ' || m
                else n || ' waiting for your OK · ' || m || ' of your tasks due today or late' end;
  elsif intent = 'due' then
    select count(*), count(*) filter (where left(k.due, 10)::date < today) into n, m from public.j8_tasks k
      where k.org_id = o and k.status = 'open' and k.owner = 'dave'
        and k.due ~ '^\d{4}-\d{2}-\d{2}' and left(k.due, 10)::date <= today;
    ans := case when he then 'משימות שלך עד היום: ' || n || ' · מתוכן באיחור: ' || m
                else n || ' of your tasks due by today · ' || m || ' late' end;
  elsif intent = 'replies' then
    select count(*), count(*) filter (where x.reply_kind = 'rejection') into n, m from public.j8_outcomes x
      where x.org_id = o and x.replied_at > now() - interval '7 days';
    ans := case when he then 'תגובות ב-7 ימים: ' || n || ' · מהן סירוב: ' || m
                else n || ' replies in 7 days · ' || m || ' said no' end;
  elsif intent = 'sent' then
    select count(*) into n from public.j8_approvals a
      where a.org_id = o and (j8private.try_ts(a.sent_at) at time zone 'Asia/Jerusalem')::date = today;
    select count(*) into m from public.j8_approvals a where a.org_id = o and a.status = 'approved';
    ans := case when he then 'נשלחו היום: ' || n || ' · אושרו ועוד לא נשלחו: ' || m
                else n || ' sent today · ' || m || ' approved, not sent yet' end;
  elsif intent = 'failed' then
    select count(*) filter (where r.status = 'failed'), count(*) into n, m from public.j8_runs r
      where r.org_id = o and j8private.try_ts(r.started) > now() - interval '24 hours';
    ans := case when he then 'ריצות שנכשלו ב-24 שעות: ' || n || ' מתוך ' || m
                else n || ' of ' || m || ' worker runs failed in 24 hours' end;
  elsif intent = 'help' then
    ans := case when he then 'אפשר לשאול: מה מחכה לי · מה להיום · תגובות · מה נשלח · מה נכשל'
                else 'Ask: what needs me · what is due · replies · what was sent · what failed' end;
  else
    ans := case when he then 'לא הבנתי. אפשר לשאול: מה מחכה לי · מה להיום · תגובות · מה נשלח · מה נכשל'
                else 'I did not get that. Ask: what needs me · what is due · replies · what was sent · what failed' end;
  end if;

  return jsonb_build_object('intent', intent, 'lang', case when he then 'he' else 'en' end,
    'answer', ans, 'count', n, 'link', lnk, 'at', now());
end $$;
revoke all on function public.j8_talk(uuid, text) from public, anon;
grant execute on function public.j8_talk(uuid, text) to authenticated;
comment on function public.j8_talk(uuid, text) is 'b-1125-23: read-only one-line answers for chat/voice channels. Fixed intents, caller RLS, viewer role required, writes nothing.';
