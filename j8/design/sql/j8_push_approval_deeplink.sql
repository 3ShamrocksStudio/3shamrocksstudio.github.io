-- b-1125-06 (28 Nov 2026): a new-approval push opens that draft in J8NIX (./?approve=<id>#approve). Applied as migration j8_push_approval_deeplink.
do $m$
declare d text; n text;
begin
  d := pg_get_functiondef('j8private.push_on_change()'::regprocedure);
  n := replace(d, $s$u := './#approve'; tg := 'approve';$s$,
    $s$u := case when new.id::text ~ '^[A-Za-z0-9._-]{1,120}$' then './?approve=' || new.id::text || '#approve' else './#approve' end; tg := 'approve';$s$);
  if n = d then raise exception 'push_on_change: approval url line not found'; end if;
  execute n;
end $m$;
-- Rollback: swap the two $s$ strings above and run it again.
