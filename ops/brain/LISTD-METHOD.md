# The Guest List Method™ (שיטת רשימת האורחים™), Listd scoring method v1 (glm-1)
© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved. Internal: excluded from the site by `_config.yml` (`ops/brain/*.md`).
The repo is public on GitHub, so the exact weights are NOT in this file. They live in Supabase `mamlitz_config` key `glm_weights` (service role only).

## What it answers
Two questions about one business, for one customer question ("who is a good <field> in <city>?"):
1. Does the AI already recommend you, know you and say true things about you? (AI answers)
2. Can the AI read and understand you, so it can recommend you next time? (what is readable on the site)

## Signals (10)
Each check returns PASS / SHOULD FIX / MUST FIX (or NOT CHECKED), the exact evidence (the text, header, robots.txt lines, URL) and the exact fix.

| id | Signal | How it is measured | MUST FIX when | Weight tier | Sources (guide numbering) |
|---|---|---|---|---|---|
| list | On the AI's short list | Gemini asked 3 Hebrew phrasings of the customer question; position per phrasing (1st = full, 2-3, 4-5, 6+ less; named outside the list = small credit); average | not listed or named in any phrasing | highest | 1, 5, 7, 9 |
| knows | Entity knowledge | "מה אתה יודע על <name> ב<city>?"; yes / partial / no, judged by a structured second pass | no | high | 2, 8, 16 |
| facts | Accuracy vs the site | facts in the knowledge answer vs homepage text; a difference counts only if both quotes are verified verbatim | wrong city, phone or name | medium | 12, 14 |
| bots | Crawl access for AI bots | robots.txt (RFC 9309 longest-match) for OAI-SearchBot, ChatGPT-User, GPTBot, Google-Extended, Googlebot, Bingbot, PerplexityBot, ClaudeBot, Claude-SearchBot, Claude-User; Cloudflare managed robots / Content-Signal noted | any search/answer bot blocked | high | 4, 20 + vendor docs below |
| index | Page open to search | homepage status, https, meta robots / X-Robots-Tag noindex, cross-domain canonical, bot challenge pages | noindex or 4xx/5xx | low | 3, 10 |
| schema | Business card in code | JSON-LD (incl. @graph, CDATA-wrapped): LocalBusiness subtype with name, telephone, address; Organization only = partial | no JSON-LD, broken JSON-LD, or no business type | high | 17, 18, 19 |
| nap | Name, phone, city on the page | Israeli phone formats in text or tel: links; city in text; name in title/text; schema phone matches page | no phone or no city in text | medium | 12, 14, 22 |
| hebrew | Clear Hebrew content | lang/dir, title, meta description (≥50 chars), H1, visible words without JS (<150 must, <300 should), Hebrew share, the field named on the page | <150 words or no title | medium | 8, 10, 16 |
| proof | Reviews and profiles | reviews/testimonials text or Review/AggregateRating schema; links/sameAs to Google profile, social, Israeli directories | none at all | medium | 6, 7, 21, 22 |
| share | Share preview | og:title, og:description, og:image | never (SHOULD at most) | lowest | ogp.me |

Weight tiers: highest > high > medium > low > lowest; sum = 100. AI answers ≈ 44%, readable-site signals ≈ 56%. Rationale: being on the list is the outcome the customer sees; crawl access, structured data and entity knowledge are the inputs with the strongest documented link to AI answers (vendor docs and the GEO studies 8, 16); share preview is a weak, indirect signal.

## Formula
`score = round(100 × Σ(wᵢ × cᵢ) / Σ wᵢ)` over checks that ran. `cᵢ` is the check's credit (0 to 1: PASS 1, SHOULD partial by sub-findings, MUST 0 or near 0). NOT CHECKED rows are left out of both sums. Verdict stamp (separate from the score): ברשימה if listed in any phrasing, על הגבול if named but not listed, לא ברשימה otherwise.
Order of the report: MUST FIX, then SHOULD FIX, then PASS, then NOT CHECKED; inside each group the heavier signal first. Free view: the first 3 open items in full; the rest as titles until the email + consent unlock.

## Honesty rules
- Every evidence line is copied from what was fetched or what the model said. Names in AI lists are shown as written, unverified. Names with garbled scripts (Hebrew mixed with Arabic, Cyrillic or Latin inside a word) are dropped, not "fixed".
- "Mentioned" requires the distinctive words of the name verbatim in the answer (Hebrew prefixes allowed). Titles like רו"ח, עו"ד, ד"ר never count.
- Model answers vary run to run; that is why there are 3 phrasings. Re-check before quoting a result to anyone.
- Listd reads only robots.txt and the homepage HTML (no JS), as `ListdCheck/1.0`, and stops if robots.txt disallows it.

## Vendor bot docs (checked 1 Dec 2026)
- OpenAI: developers.openai.com/api/docs/bots (OAI-SearchBot search; GPTBot training; ChatGPT-User user actions, robots.txt may not apply; OAI-AdsBot ads).
- Anthropic: support.claude.com/en/articles/8896518 (ClaudeBot training, Claude-User user requests, Claude-SearchBot search; all honour robots.txt).
- Perplexity: docs.perplexity.ai/docs/resources/perplexity-crawlers.md (PerplexityBot search, not training; Perplexity-User generally ignores robots.txt).
- Google: developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers (Google-Extended is a control token; Gemini Apps and Vertex AI; "does not impact a site's inclusion or ranking in Google Search").
- Cloudflare managed robots.txt and Content Signals: developers.cloudflare.com/bots/additional-configurations/managed-robots-txt, blog.cloudflare.com/content-signals-policy.

## Where it runs
`listd/edge/method.ts` (pure checks + scoring), `listd/edge/guestlist.ts` (edge function `listd-guestlist`), `listd/edge/net.ts` (SSRF-safe fetch). Results: `public.listd_checks`. Page section: `listd/index.html#method` (high level, no weights).
