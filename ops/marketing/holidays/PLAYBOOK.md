# Holiday marketing playbook

How every 3Shamrocks brand turns a holiday or date into a marketing set that brings leads.
Data: `calendar-2027.json` (one row per date per brand). Built 4 Dec 2026.
© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.

## The one rule
A holiday post says one true thing about the product, in that brand's own world.
No empty "happy holidays" cards. If a brand has no true angle for a date, it skips the date.

## Brands in scope (Focus Mode)
3Shamrocks Studio, Curb, 3S Check, the accessibility fix service, SH✡MER, SH✡MER Command.
Frozen, zero work: LickPick, Trashure Hunters, Chore Royale, Milo, FaiRent, Media Network, WH33LZ, R&K.

## How each brand meets a holiday
**3Shamrocks Studio** (`ig-identity/3shamrocks.studio/BIBLE.md`, 3SDS)
- Black gallery wall, violet accent, Bricolage Grotesque + Instrument Sans, PNG logo.
- First person "I". Short, calm lines, light humour. Dave's LinkedIn uses his storytelling voice.
- The holiday becomes a design object: eight candles = eight Sprint deliverables; a costume = a brand wearing someone else's look.
- Greetings to past clients are personal notes from Dave, never a pitch.

**Curb** (`curb/brand/`)
- Asphalt, petrol, kerb-yellow dots, Overpass. The world is the street kerb.
- The holiday arrives as weather or season on the kerb (snow on the dots at Christmas, full colour on GAAD).
- Plain, helpful English for store owners and agencies. Never legal advice, never fear.

**3S Check** (`check/index.html`)
- A lab results sheet with two caps: Listd yellow and Curb teal. Red ink marks what to fix.
- Plain Hebrew written in Hebrew. The holiday becomes a seasonal "test" band on the sheet (year-end check, Pesach clean).

**Accessibility fix service** (`a11y/fix/`)
- Checker look: dark ground, violet, Bricolage + Rubik, real result screens.
- Hebrew, practical: IS 5568, code fixes, accessibility statement, dated re-test, no overlay plugin.
- Holidays are deadlines ("before Pesach", "after the holidays"), not decorations.

**SH✡MER** (`ig-identity/shomer.app/BIBLE.md`, `shomer-app/BRAND.md`)
- Navy, gold, red only for SOS. Frank Ruhl Libre + Heebo. Warm night scenes with people.
- A human moment from the holiday (walking home past lit windows, bonfire night, a first date).
- Always shows "בחירום חייגו 100 · 101 · 102". Never fear, never "replaces emergency services".
- Nothing on Shabbat. No Christmas posts. AI-made people carry the AI chip and Meta's AI label.

**SH✡MER Command** (same brand files)
- Calm and official for council security staff. Real dashboard screens in demo mode, labelled "הדגמה · נתונים לדוגמה".
- Holidays are event nights the council must secure (Purim, Independence Day, Lag BaOmer, school opening).
- The council budget cycle is its biggest calendar (see below).

## Dates that drive money
- **Council budgets:** draft to the council at least two months before the fiscal year (by 31 Oct); approval due by 1 Jan; many approve late (Q1). Source: gov.il local-government finance guide, State Comptroller.
- **"Acharei hachagim":** Israeli firms put decisions off until after Sukkot. 24 Oct to 30 Nov 2027 is the main buying window for 3S, Check and the fix service.
- **Q4 budget close:** B2B teams spend what is left before 31 Dec and plan the next year in December.
- **E-commerce peak:** stores prepare from July to October for Black Friday (26 Nov 2027). Curb pushes "fix before the code freeze" in Sep-Oct.
- **Accessibility days:** GAAD (20 May 2027), EAA anniversary (28 Jun), IDPD (3 Dec). Curb's biggest public moments.

## Sensitivity levels
- `none`: normal campaign.
- `respectful-only`: a greeting or a quiet piece of value. No offer, no call-to-action push.
- `no-marketing`: nothing goes out on Israeli channels. Pause every scheduler.
- No marketing on: Yom HaShoah, Yom HaZikaron, Tisha B'Av, 7 October, Yom Kippur, Swords of Iron Memorial Day, Rabin Memorial Day.
- Respectful only: Independence Day (only after Memorial Day ends), Jerusalem Day, Simchat Torah, International Women's Day.

## Production checklist (per set)
1. **Research.** Re-check the date on hebcal.com or the official source. Read the brand bible and the live product page.
2. **Concept.** One message, one money link, in the brand's own world. CMO kills anything forced or generic.
3. **Assets.** Make only the assets the row lists. Files go to `ops/content/<event>/<brand>/`.
4. **Verifier.** An independent agent checks every slide and frame (marketing-team QA, 10 lines). Fix-loop cap: 2.
5. **Dave's OK.** Reels only. Every reel goes to Dave before it is posted. Posts and carousels go out under the 25 Nov grant.
6. **Publish.** Native schedulers (Meta Business Suite, LinkedIn). Times per audience (below). Save the post URL as proof.
7. **Measure.** After 72 hours, log the result (rule below).

## Site looks end by themselves (Dave, 13 Dec 2026)
Hanukkah 2026 stayed on 3shamrocks.com after it ended, and Dave had to point it out. From now on:
- Every holiday look on a live page carries its last day: `data-hol-until="YYYY-MM-DD"` (Israel calendar day, inclusive), plus `data-hol-from` if it goes up early.
- Mini-me header clip: keep the normal loop in `data-src` / `data-m` / `data-ios` / `data-anim` and put the holiday clip in `data-hol-src`, `data-hol-m`, `data-hol-ios`, `data-hol-anim`, `data-hol-poster`, with `data-hol-wh` (iPhone canvas size, e.g. `360x690`) and `data-hol-h` (clip height, e.g. `120%`). The page plays the holiday clip only inside its dates.
- Any other holiday piece: put `data-hol-until` on the element and load `js/holiday-window.js`. Outside its dates the element is removed.
- Daily check: `.github/workflows/holiday-check.yml` runs `node ops/tools/holiday-check.mjs` at 00:17 Israel time and on every push. It fails, and opens a "Holiday look past its end date" issue, when a look is past its date or has no date.
- After the holiday, the next session takes the holiday attributes and files out; the visitor never sees the old look in the meantime.

## The season layer: one file, every site (23 Dec 2026)
Seasonal looks on the live sites come from `season/season.js`. Do not build preview copies of pages any more.
- Add a season: one entry in `SEASONS` (id, from, until, sign, copy per brand and language). Dates are Israel calendar days, and the look removes itself after the last day.
- Keep a new season as `draft:true` until the independent review gives 90 or more. A draft shows only with `?season=YYYY-MM-DD` on the page.
- Switch off: `ON=false` for every site, or delete the brand's line in the season for one site.
- Each brand is drawn in its own material (studio lights, credits punch cards, accessibility braille, Listd printer paper, Curb tactile paving, check lab plate). Never one design in several colours.
- After a change, raise `?v=` on the script line in the pages, run `node ops/tools/holiday-check.mjs .`, and look at 390, 834, 1024, 1366 and 1920 wide.
- New Year 2027 runs 24 Dec to 4 Jan. Purim and Passover 2027 are in the file as drafts.

## Timing
- Israeli LinkedIn: 08:30, Sunday to Thursday.
- Israeli Instagram: 20:00 to 21:30.
- Global English: 16:00 to 18:00 Israel time.
- Councils: 09:30 on workdays.
- No DMs or emails on Saturday. Friday sends only until 13:00 Israel time.
- Holiday eves: publish at least one day before, never on the evening itself.

## Legal and taste rules
- No fake scarcity, no invented numbers, users or quotes. Every fact links to a live source.
- No prices in first contact or in holiday posts unless Dave approved that price.
- Email: existing contacts and opted-in subscribers only. Israel's Communications Law s.30A bans ad email without prior consent. Command uses 1:1 personal emails to named officials, never bulk.
- WhatsApp group posts: Dave pastes them by hand. The routine only writes the text.
- Meta: photorealistic AI images and video carry the "AI info" label plus the brand's on-image AI chip.
- LinkedIn: no automated comments, likes or connection requests. Dave posts comments himself from the ready text.
- SH✡MER: no user data, names or precise locations in any post. Re-check privacy claims against the published policy the day before.
- Never call a staged product "launched" or "live".

## Measuring
- One `j8_runs` row per published set, arm `Marketing team`, 72 hours after posting.
- Summary (max 200 characters): set id, channels, reach, clicks, leads.
- Put the numbers in `extra` as JSON: `{set_id, reach, clicks, leads, post_urls}`.
- A lead is a free check run, a booked call or a reply that asks a real question.
- After each quarter: keep formats with leads, drop formats with no reach.

## How the routine uses the calendar
- Each day it picks rows where `publish_window.start - lead_time_days` is today or earlier and `status` is `to-produce`.
- It skips brand `all` rows (blackouts) except to pause schedulers inside their window.
- It sets `status` to `in-production`, then `published` (with URLs), and logs the run.
