-- Shortlisted (working name at build time: Mamlitz). Supabase project otkvebgrdiayjnqrytrn.
-- Applied as migrations mamlitz_tables, mamlitz_lockdown, mamlitz_cleanup_cron (30 Nov 2026).
-- Deployed edge functions keep their first names: mamlitz-check (check.ts) and mamlitz-pack (pack.ts),
-- both verify_jwt=false, sharing shared.ts (+ match.ts for the check).
--
-- What is stored, and why:
--   mamlitz_checks: business name, city, category, website, the check result (AI answers, score),
--     a SHA-256 of (salt + IP) for rate limiting, an optional plan, a random token for the personal
--     link, a SHA-256 of the Gumroad license key that unlocked it, and the generated fix pack.
--     email exists but is never collected by the page.
--   mamlitz_hits: daily counters (per hashed IP, per license hash, global). No personal data.
--   mamlitz_config: Gumroad product ids, buy URLs (empty = buying shows "coming soon"), IP salt.
-- Retention: pg_cron job mamlitz_cleanup (03:17 UTC daily) deletes unpaid checks 90 days after last use
--   (updated_at; a check with a paid pack stays) and counters older than 3 days.
-- Access: RLS on, no policies, all grants revoked from anon/authenticated; functions use the service role.

CREATE TABLE IF NOT EXISTS public.mamlitz_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  business text NOT NULL CHECK (length(business) BETWEEN 2 AND 80),
  city text NOT NULL CHECK (length(city) BETWEEN 2 AND 40),
  category text NOT NULL CHECK (length(category) BETWEEN 2 AND 40),
  website text CHECK (website IS NULL OR length(website) <= 300),
  result jsonb NOT NULL DEFAULT '{}'::jsonb,
  email text CHECK (email IS NULL OR length(email) <= 254),
  ip_hash text CHECK (ip_hash IS NULL OR ip_hash ~ '^[0-9a-f]{64}$'),
  plan text CHECK (plan IS NULL OR plan IN ('pack','watch')),
  token text NOT NULL UNIQUE CHECK (token ~ '^[0-9a-f]{48}$'),
  license_hash text CHECK (license_hash IS NULL OR license_hash ~ '^[0-9a-f]{64}$'),
  pack jsonb,
  pack_at timestamptz
);
ALTER TABLE public.mamlitz_checks ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS mamlitz_checks_license ON public.mamlitz_checks (license_hash) WHERE license_hash IS NOT NULL;
CREATE INDEX IF NOT EXISTS mamlitz_checks_updated ON public.mamlitz_checks (updated_at);

CREATE TABLE IF NOT EXISTS public.mamlitz_hits (
  bucket text NOT NULL CHECK (length(bucket) <= 100),
  day date NOT NULL,
  n integer NOT NULL DEFAULT 0,
  PRIMARY KEY (bucket, day)
);
ALTER TABLE public.mamlitz_hits ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.mamlitz_config (key text PRIMARY KEY, value text NOT NULL DEFAULT '');
ALTER TABLE public.mamlitz_config ENABLE ROW LEVEL SECURITY;
INSERT INTO public.mamlitz_config(key, value) VALUES
  ('gumroad_pack_product_id', ''), ('gumroad_watch_product_id', ''), ('pack_buy_url', ''), ('watch_buy_url', ''),
  ('ip_salt', encode(extensions.gen_random_bytes(32), 'hex'))
ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION public.mamlitz_hit(p_bucket text)
RETURNS integer LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO public.mamlitz_hits(bucket, day, n)
  VALUES (p_bucket, (now() AT TIME ZONE 'Asia/Jerusalem')::date, 1)
  ON CONFLICT (bucket, day) DO UPDATE SET n = public.mamlitz_hits.n + 1
  RETURNING n;
$$;

REVOKE ALL ON public.mamlitz_checks FROM anon, authenticated;
REVOKE ALL ON public.mamlitz_hits FROM anon, authenticated;
REVOKE ALL ON public.mamlitz_config FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.mamlitz_hit(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mamlitz_hit(text) TO service_role;

SELECT cron.schedule('mamlitz_cleanup', '17 3 * * *',
  $c$DELETE FROM public.mamlitz_checks WHERE updated_at < now() - interval '90 days' AND license_hash IS NULL;
     DELETE FROM public.mamlitz_hits WHERE day < (now() AT TIME ZONE 'Asia/Jerusalem')::date - 3;$c$);

-- ---------- listd-site: the door check for a website (site.ts + site-he.ts + shared.ts) ----------
-- Applied as migration listd_sites (30 Nov 2026). Deployed edge function: listd-site, verify_jwt=false.
--   listd_sites: the checked URL, the result (scores, fixes, first-screen screenshot), a SHA-256 of
--     (salt + IP) and a random token. Rate limits reuse mamlitz_hits (buckets site:ip:<hash>, site:global).
-- Retention: pg_cron job listd_sites_cleanup (03:27 UTC daily) deletes rows 90 days after created_at.
-- Access: RLS on, no policies, all grants revoked from anon/authenticated; the function uses the service role.
CREATE TABLE IF NOT EXISTS public.listd_sites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  url text NOT NULL CHECK (length(url) <= 600),
  result jsonb NOT NULL DEFAULT '{}'::jsonb,
  ip_hash text CHECK (ip_hash IS NULL OR ip_hash ~ '^[0-9a-f]{64}$'),
  token text NOT NULL UNIQUE CHECK (token ~ '^[0-9a-f]{48}$')
);
ALTER TABLE public.listd_sites ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS listd_sites_created ON public.listd_sites (created_at);
REVOKE ALL ON public.listd_sites FROM anon, authenticated;
SELECT cron.schedule('listd_sites_cleanup', '27 3 * * *',
  $c$DELETE FROM public.listd_sites WHERE created_at < now() - interval '90 days';$c$);

-- ---------- listd-guestlist: The Guest List Method™ check (guestlist.ts + method.ts + net.ts + shared.ts + match.ts) ----------
-- Applied as migration listd_checks (1 Dec 2026). Deployed edge function: listd-guestlist, verify_jwt=false.
-- The deployed index.ts imports guestlist.ts from raw GitHub at a pinned commit.
--   listd_checks: domain, business, city, field, score, the full check list (jsonb), the link to the fix-pack row
--     (pack_token), and lead_email only with explicit consent (consent + consent_at, enforced by a CHECK).
--   The function also writes a v1-shaped row to mamlitz_checks so the existing fix pack works from the same link.
--   Weights: mamlitz_config key 'glm_weights' (JSON), read by the function; never in this public repo.
-- Retention: pg_cron job listd_checks_cleanup (03:37 UTC daily): rows without an email after 90 days, all rows after 365.
-- Access: RLS on, no policies, all grants revoked from anon/authenticated/PUBLIC; only the function (service role) writes.
CREATE TABLE IF NOT EXISTS public.listd_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  domain text NOT NULL CHECK (length(domain) BETWEEN 3 AND 253),
  business text NOT NULL CHECK (length(business) BETWEEN 2 AND 80),
  city text NOT NULL CHECK (length(city) BETWEEN 2 AND 40),
  field text NOT NULL CHECK (length(field) BETWEEN 2 AND 40),
  score smallint NOT NULL CHECK (score BETWEEN 0 AND 100),
  checks jsonb NOT NULL DEFAULT '{}'::jsonb,
  lead_email text CHECK (lead_email IS NULL OR (length(lead_email) <= 254 AND lead_email ~ '^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$')),
  consent boolean NOT NULL DEFAULT false,
  consent_at timestamptz,
  pack_token text CHECK (pack_token IS NULL OR pack_token ~ '^[0-9a-f]{48}$'),
  method_v text NOT NULL DEFAULT 'glm-1' CHECK (length(method_v) <= 20),
  CONSTRAINT listd_checks_email_needs_consent CHECK (lead_email IS NULL OR (consent AND consent_at IS NOT NULL))
);
ALTER TABLE public.listd_checks ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.listd_checks FROM anon, authenticated, PUBLIC;
CREATE INDEX IF NOT EXISTS listd_checks_created ON public.listd_checks (created_at);
CREATE INDEX IF NOT EXISTS listd_checks_domain ON public.listd_checks (domain);
SELECT cron.schedule('listd_checks_cleanup', '37 3 * * *',
  $c$DELETE FROM public.listd_checks WHERE (lead_email IS NULL AND created_at < now() - interval '90 days') OR created_at < now() - interval '365 days';$c$);
