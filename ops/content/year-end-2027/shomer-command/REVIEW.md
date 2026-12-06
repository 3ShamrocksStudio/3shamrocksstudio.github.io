# REVIEW: SH✡MER Command, council 2027 budgets, LinkedIn post (HE)
Independent blind verifier, second pass, 6 Dec 2026. Read from disk: COPY.md, linkedin/command-2027-budget-1200x1500.png (opened, plus a 2x zoom of the dashboard crop), src/build.py, src/card.html, src/dash-live-yavne.png.txt, src/capture_demo.py, shomer-command/index.html and its git diff, /home/claude/shomer-app/BRAND.md, ops/marketing/holidays/PLAYBOOK.md.
© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.

## Post and image
| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Fonts match BRAND.md | PASS | build.py: Frank Ruhl Libre 900 h1 only, Heebo for sub/label/caption/CTA/emergency line, Inter for numerals and Latin. BRAND.md l.69-70: Frank Ruhl Libre for Command marketing headlines, Heebo for text. No Alef. PNG headline renders in the serif |
| 2 | Colours | PASS | Navy --n0/--n1 #0A1628, gold #C09020/#E0A828/#F5C840, CTA gradient exactly as BRAND.md l.37. Red only inside the screenshot's SOS bar and pin |
| 3 | Logos original | PASS | SHOMER_logo_big.png md5 = shomer-app/SHOMER_logo_big.png; SHOMER.APP_WHITE.png same file as the earlier approved Hanukkah set; not redrawn |
| 4 | "הדגמה · נתונים לדוגמה" | PASS | Gold label above the screenshot (card.html l. `.chip`), visible in PNG |
| 5 | "בחירום חייגו 100 · 101 · 102" | PASS | Bottom-left of PNG, numbers in an isolated LTR run, reads correctly in RTL |
| 6 | Never replaces emergency services | PASS | Post: "SH✡MER משלים את 100, 101 ו־102, לא מחליף אותם. בחירום מחייגים קודם." Matches page "משלים את 100, לא מחליף." |
| 7 | No price | PASS | No ₪ or number price in post, image or alt |
| 8 | No names | PASS | Screenshot events are categories only ("קריאת SOS, אישה", "אדם נעדר, אישה"); "מקור: נתוני הדגמה". Founder named as author only, not user data |
| 9 | No precise location visible | PASS | Both coordinate fields (event line and נ.צ.) visibly blurred in the PNG (2x zoom checked). Sample coordinates are demo data, not a person. See nit on the map pin |
| 10 | Screen is the real demo, unedited | PASS | dash-live-yavne.png.txt text matches what the crop shows (19:46:47, 6 Dec 2026, Yavne 58,090 / 1,835 / 31.6 / #41, SOS event 06.12.2026 19:46:41, 42 guardians, 12 volunteers, 5 open events) |
| 11 | Facts vs shomer-command/index.html | PASS | Lead "תושב לוחץ SOS ... מיקום חי ... בלי לחשוף שמות"; step 2 "ישר לשומרים שבחר במעגל שלו"; step 4 "טופל ... יומן תגובה ... דוח מסודר להנהלת היישוב או למועצה"; "מחליטים יחד ביום ה־90"; "אין עדיין סעיף תקציבי? ... תורם, קרן או תקציב אחריות חברתית של חברה"; "להדגמה מודרכת · 90 שניות"; "האפליקציה חינם לכל תושב, תמיד" |
| 12 | Budget date | PASS | Approval by start of fiscal year (1 Jan) per gov.il guide in PLAYBOOK "Dates that drive money"; post wording "צריכה לאשר" is accurate |
| 13 | Hebrew spelling and RTL | PASS | Post, headline, sub, caption, alt read correctly; gershayim used in קב״טים/רבש״צים; html lang="he" dir="rtl"; mixed numerals isolated |
| 14 | Slot | PASS | Sun 13 Dec 2026 (verified Sunday) 09:30 = PLAYBOOK council time; Hanukkah 5787 ends 12 Dec |
| 15 | © line | PASS | Visible bottom-left of PNG; `<meta name="copyright">` in card.html; COPY.md, build.py |
| 16 | Alt text matches image | PASS | Demo dashboard, Yavne, SOS, open events without names, map, headline verbatim, label, CTA, emergency numbers all present |
| 17 | 3SDS bans | PASS | Full-sentence headline, no eyebrow, no triad, no single accented word (numerals same colour), no numbered rows, no card grid, one mandated label only, no fade. Object: a council desk calendar 2027 and the real dashboard |
| 18 | Copy bans | PASS | grep: no long dash, no elevate/seamless/unlock/empower/leverage/journey; no adjective triads ("קב״טים / רבש״צים / מנהלי ביטחון" is a list of roles) |
| 19 | Build sources compile | PASS | `py_compile` build.py and capture_demo.py OK; PNG 1200x1500 |

## Site change (git diff shomer-command/index.html)
| # | Check | Result | Evidence |
|---|---|---|---|
| 20 | Shown 6-31 Dec 2026 Asia/Jerusalem | PASS | Node test of the exact gate: 2026-12-05 23:59 IL off, 2026-12-06 00:01 IL ON, 2026-12-31 23:59 IL ON |
| 21 | Off from 1 Jan 2027 | PASS | 2027-01-01 00:01 IL off (year check); 2027-12-10 off. No JS or Intl error = off (`display:none` default, try/catch) |
| 22 | SVG aria-hidden | PASS | `aria-hidden="true" focusable="false"` |
| 23 | No price in note | PASS | "המועצות מאשרות בימים אלה את תקציב 2027. פיילוט של 90 יום יכול להתחיל כבר בינואר. להדגמה המודרכת"; hero price buttons are pre-existing and untouched |
| 24 | Minimal | PASS | +5 CSS lines, 1 head script, 1 `<p>` after the hero buttons; nothing else changed; links to existing demo/ |

## Fixes needed
None.

## Nits (not blocking)
- NEEDS YOUR EYES: the map still shows the red demo SOS pin on a real Yavne street corner at street zoom. It is sample data, labelled demo three times, and the coordinates are blurred, so not a privacy breach; a softer blur on the pin area would remove any doubt.
- Post: "ביום ה-90" uses a hyphen; the page uses the maqaf "ה־90".
- Post: "דייב מרקוביץ', שבנה את SH✡MER, בנה את SH✡MER Command" repeats "בנה"; "...שבנה את SH✡MER, פיתח את..." reads better.
- Alt text says the SOS call shows "שעה ונ"צ"; the נ"צ is blurred in the image. "נ"צ מטושטש" would match exactly. Alt also omits the sub-line ("פיילוט של 90 יום מינואר...") and the caption.
- CTA "להדגמה מודרכת · 90 שניות" uses a middle dot; it is the page's own CTA wording, so acceptable.

RESULT: PASS
