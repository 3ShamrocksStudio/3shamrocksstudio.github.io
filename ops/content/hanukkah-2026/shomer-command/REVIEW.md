# REVIEW · SH✡MER Command · Hanukkah 2026 · Post B (SHOMER.app LinkedIn page, single image, Sun 6 Dec 2026 09:30 IL)
Reviewer: independent blind verifier, second pass after fixes (fresh context, 29 Nov 2026). I did not rely on the earlier REVIEW.md. I edited no post, source or COPY.md file.
Looked at: linkedin/command-hanukkah-1200x1500.png at full size, with zoomed crops of the header and clock, the incident list and the logos; src/card.html, build.py and capture_demo.py (line breaks measured in Chromium); COPY.md; shomer-app/BRAND.md; ig-identity/shomer.app/BIBLE.md; the live page https://3shamrocks.com/shomer-command/; the live demo https://www.shomer-app.co.il/shomer-command/?demo=1&terr=yavne, rendered in Playwright at 18:15 IL on 29 Nov 2026; and the guided demo at 3shamrocks.com/shomer-command/demo/.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Brand tokens | PASS | Colours: navy n0/n1/n2 (`#060F1E`, `#0A1628`, `#101E34`), the gold gradient `#C09020→#E0A828→#F5C840` and platinum `#B6C2D6`/`#5C6B82`, all from BRAND.md. There is a double engraved frame, gold 1.5px plus a platinum inner line. Red appears only inside the SOS screen. Font: Alef, with Inter for numbers, as BRAND.md line 66 sets for Command marketing. Nothing is off-palette. |
| 2 | Real PNG logo | PASS | The badge, src/SHOMER_logo_big.png, has the same md5 as /home/claude/shomer-app/SHOMER_logo_big.png (65be3072…). The wordmark, src/SHOMER.APP_WHITE.png, is a raster copy of the brand file shomer-app/Brand/SVG/SHOMER.APP_WHITE.svg and has the same md5 as the guerrilla-ads asset copy. Both are placed as `<img>`, not redrawn. |
| 3 | No AI tells | PASS | The image is a real dashboard capture with a small hand-built SVG menorah. There is no stock or AI imagery. The copy is plain and specific. The closing "ושמונה ערבים שקטים" is a human touch. |
| 4 | Hebrew RTL / typos / overlap / label | PASS | No spelling errors found. RTL order is correct, including "SOS" and "100 · 101 · 102", which are isolated LTR runs. The subline breaks as "…והאירוע / מופיע אצלכם על המפה. בלי שמות.", so no orphan. The label "הדגמה · נתונים לדוגמה" sits above the frame (y≈592–643, while the screen starts at y 656). It does not cover the clock (18:06:15) or the date "יום ראשון, 29 בנובמבר 2026". |
| 5 | Claims true on live pages, no price, "בלי שמות" | **FAIL** | The post text and the subline claims (SOS reaching chosen guardians with live location; location, time and radius on the map; "טופל", log and report; free for residents; complements 100·101·102; 90-second guided demo) are all on 3shamrocks.com/shomer-command/. There is no price in the post or the image. But the headline and subline promise "בלי שמות", and the live Command demo the screen comes from shows a personal name today: the incident row reads **"אדם נעדר · דנה ל."** (live render at 18:15 IL, 29 Nov 2026). The card only shows no name because capture_demo.py rewrote that row to "אדם נעדר · מבוגר" while capturing. So the image backs the "no names" promise with a screen the live product does not show, and a reader who opens the live demo will see a name. The live fix (J8NIX t-cmd-demo-noname) is not deployed. |
| 6 | Voice | PASS | It is in the product page's voice: calm and clear, aimed at רבש"צ, קב"ט and כיתת כוננות, without fear language. The four steps are one flowing paragraph ("תושב לוחץ SOS… מסמנים 'טופל', והכל נשמר ביומן אירוע…"), not a numbered list. |
| 7 | Not alike Post A | PASS | Post B: navy and gold with an engraved frame, Alef, a product screenshot and the badge seal, as a single 4:5 image. Post A: a black and violet line-art carousel in Heebo. They are fully distinct. |
| 8 | Alt text | PASS | It is present in COPY.md and matches the image as rendered: the demo dashboard, an open SOS on the Yavne map, a live incident card with time and location, a list with no names, the headline, the label, and "100, 101, 102" at the bottom. Nit: it leaves out the CTA "להדגמה מודרכת · 90 שניות". |
| 9 | Size | PASS | The PNG is 1200×1500 and 1.07 MB, under 8 MB. |
| 10 | Current screen of the live demo | **FAIL** | The layout is current. It matches the live demo today: the "אירוע חי" panel, the red emergency bar, the KPI row and the Yavne map, with no old SOS panel. The date is 29.11.2026, not 28.10.2026. It carries a demo label both on the card and in the app. But it is not the live demo screen as it is: one incident row was changed in the capture (capture_demo.py swaps "דנה ל." for "מבוגר"). The live demo still shows "אדם נעדר · דנה ל.". The card calls itself the real dashboard ("לוח הבקרה במצב הדגמה"), and COPY.md says "the real Command dashboard in demo mode", without saying the screen was edited. |

## Previously reported issues
- "אדם נעדר · דנה ל." in the screen: hidden in the image only, by rewriting it at capture time. **It is not fixed on the live demo**, which still shows the name today. That is why checks 5 and 10 fail.
- The 28.10.2026 date and the old SOS panel are fixed. The screen is dated 29.11.2026 and shows the current "אירוע חי" layout.
- The label covering the clock and date is fixed. The label now sits above the frame.
- The numbered 1–4 steps are fixed. The steps are now one paragraph.

## Fixes needed
1. Deploy t-cmd-demo-noname, so the live demo shows no personal name. Then recapture the screen without any rewrite and rebuild the card. Alternatively, hold the post until that is deployed (due 3 Dec, before the 6 Dec slot).
2. Never alter live-product UI text in a capture that is presented as the real dashboard.
3. Optional nits: the menorah shows all 8 lit, while 6 Dec is the 3rd night; the screen date will be a week old on 6 Dec (it is labelled demo, so acceptable); add the CTA to the alt text.

RESULT: FAIL
