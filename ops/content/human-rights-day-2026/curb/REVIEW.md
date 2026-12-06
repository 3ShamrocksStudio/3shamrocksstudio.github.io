# REVIEW: Curb, Human Rights Day (Thu 10 Dec 2026), LinkedIn post (EN)
Independent blind verifier, second pass, 6 Dec 2026. Read from disk: COPY.md, linkedin/curb-human-rights-day-1200x1500.png (opened and viewed), src/build.py, src/card.html, curb/index.html, curb/free-accessibility-check/index.html, a11y/free-accessibility-check-en.html, assets/brand-v3/curb/BRAND.md, curb/brand/index.html, ops/marketing/holidays/PLAYBOOK.md. GDS blog fetched live.
© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | 2017, GDS, "world's least accessible webpage", 143 barriers, 10 tools | PASS | GDS blog 24 Feb 2017: 143 failures in 19 categories, 10 tools, built by the GDS accessibility team, called "the world's least accessible web page" |
| 2 | Best single tool 41% | PASS | Blog: Asqatasun 41% counting manual-inspection prompts (Tenon 37% on errors/warnings). curb/free-accessibility-check ref 3 gives the same 41% with the 37% caveat |
| 3 | All ten together 71% | PASS | Blog: 71% found by at least one tool; a11y/free-accessibility-check-en.html l.68 and l.103 say the same |
| 4 | 42 missed by every tool; 101 = 143 - 42 | PASS | Blog: 42 (29%) missed by all tools. card.html: 101 `#FFD60A` domes, 42 dashed domes, 13 x 11 grid; build.py asserts 101 |
| 5 | CRPD Art. 9 covers information and the Internet | PASS | Art. 9(1) ICT and 9(2)(g) Internet (known treaty text). The un.org DESA link in the fact map gave a client error to the fetcher (see nits) |
| 6 | Human Rights Day 10 Dec; 10 Dec 2026 is a Thursday | PASS | `date -d 2026-12-10` = Thursday |
| 7 | "about 20 seconds", "free", "score", "I built" | PASS | curb/index.html l.361 "In about 20 seconds you get a score"; l.509 "The scan is free forever." |
| 8 | Tab, VoiceOver/NVDA manual pass | PASS | curb/free-accessibility-check: "Put the mouse away ... Press Tab", "Turn on VoiceOver ... or NVDA" |
| 9 | No price, no legal advice, no fear, no fake scarcity | PASS | None in post, alt or image |
| 10 | Brand: Curb tokens, Overpass, logo PNG | PASS | Petrol #007A82, kerb yellow #FFD60A, asphalt #1B2124, paper #F6F5F1 all in BRAND.md; Overpass + Overpass Mono; src/logo-dark.png byte-identical to assets/brand-v3/curb/logo-dark.png |
| 11 | Image object from brand world | PASS | Tactile warning pad at a kerb cut, kerb-dot band under the header |
| 12 | 3SDS bans in image | PASS | Full-question headline in the brand's own words (curb og: "Can everyone use your product?"); no eyebrow, triad, accented word, numbered row, card grid, pills, middle dots or animation. 101/42 are a legend tied to the pad, not a free-standing stat block |
| 13 | Copy bans | PASS | grep for long dash, elevate/seamless/unlock/empower/leverage/journey, "not just/but rather": 0 hits. No adjective triads |
| 14 | © line | PASS | Visible in image footer; `<meta name="copyright">` in card.html; in COPY.md and build.py |
| 15 | Alt text matches image | PASS | Headline, lead text, key 101/42, action line, Curb and URL all match the rendered PNG |
| 16 | English spelling, image renders | PASS | No typos; PNG 1200x1500; legend wrap fixed ("one tool" stays together); build.py compiles |
| 17 | Posting slot flagged | PASS | COPY.md slot line carries "NEEDS YOUR EYES": 12:30 IL queued vs 16:00 IL in calendar/PLAYBOOK, Dave decides at approval. Not failed per brief |

## Fixes needed
None.

## Nits (not blocking)
- Fact-map link for CRPD Article 9 (un.org/development/desa/...) did not open for the fetcher; swap to the OHCHR CRPD text if it also fails in a browser, so every fact links to a live source.
- "The best single tool found 41%" counts manual-inspection prompts (37% on errors and warnings alone). True to the source and the Curb page gives the caveat.
- Post uses spaced hyphens " - ... - " as a dash substitute; commas would read cleaner.
- Post body has a "1. / 2." list; fine in LinkedIn text, just keep numbered rows out of images.

RESULT: PASS
