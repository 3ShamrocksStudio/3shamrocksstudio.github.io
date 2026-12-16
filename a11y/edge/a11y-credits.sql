-- Studio credit packs (applied 16 Dec 2026 as migration a11y_credit_domains)
create table if not exists public.a11y_credit_domains (
  key_hash text not null,
  domain text not null check (length(domain) between 1 and 253),
  first_at timestamptz not null default now(),
  primary key (key_hash, domain)
);
alter table public.a11y_credit_domains enable row level security;
revoke all on public.a11y_credit_domains from anon, authenticated;
-- © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
