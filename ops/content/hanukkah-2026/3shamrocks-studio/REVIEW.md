# REVIEW · 3Shamrocks Studio · Hanukkah 2026 · Post A (Dave's LinkedIn, PDF document post, Sun 6 Dec 2026 08:30 IL)
Reviewer: independent blind verifier, second pass after fixes (fresh context, 29 Nov 2026). I did not rely on the earlier REVIEW.md. I edited no post, source or COPY.md file.
Looked at: all 9 slides at full size (ig/slide-01…09.png); the PDF rendered page by page and compared with the PNGs pixel by pixel; src/build.py and src/carousel.html (line breaks measured in Chromium); COPY.md; 3SDS-LIVE.md; 3shamrocks.studio/BIBLE.md; AUDIT-GATE.md; the live page https://3shamrocks.com/sprint/ (fetched 29 Nov 2026).

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Brand tokens | PASS | The colours in the source are all 3SDS tokens: ground `#000`, ink `#f6f4ff`, ink-2/ink-3 at 76%/56%, violet-2 `#b07cff` on the accent line, violet `#8239ea` on the chip rule, hairline `rgba(255,255,255,.12)`, and the green·teal·grape dots. The CTA is a white `#fff` box with `#14102a` text, like the primary button. Fonts: Heebo 400–800 for Hebrew, as 3SDS-LIVE §2 requires, and Instrument Sans for the counter and the URL. All radii are 3px. The grid is a faint 108px hairline grid. Nothing is off-palette on slides 1–9. |
| 2 | Real PNG logo | PASS | Every footer uses `<img src="3shamrocks.png">`. src/3shamrocks.png has the same md5 as assets/studio/3shamrocks.png (784c5a0e…). Zooming in on slide 9 shows the real heart mark and the wordmark, not redrawn. |
| 3 | No AI tells | PASS | The menorah is a hand-built line drawing (SVG in build.py), not stock or AI imagery. The post text reads as a person talking (the cruse-of-oil story, "ועדיין לא מצאתי פך כזה 😅", a named source). Nit: the closing headline on slide 9, "שמונה נרות. שבעה ימים.", is staccato, but it pays off the opening hook and is not filler. |
| 4 | Hebrew RTL / typos / orphans | PASS | No spelling errors found. RTL order is correct, including the mixed runs "ל-AI", "Figma", "Claude" and "(Optimizely/Savanta, 2026)". Measured last lines of body text: s1 "בכל שקופית נדלק עוד נר, ועוד דבר שאתם מקבלים." · s2 "מה מתקנים קודם, ומה יכול לחכות." · s3 "מוכנים לעבודה." · s4 "מערכת אחת, בלי ניחושים." · s5 "שנוצר ב-AI יישאר במותג." · s6 "מהפוסט הראשון." · s7 "מה מקבלים ומתי." · s8 "מהאודיט ועד הנכס האחרון." · s9 "תוך יום עבודה.". No line is a single word, and "יום עבודה" stays together. No text is clipped or overlapping. Candles are added from the right, which is the correct order. |
| 5 | Claims true on live page, no price | PASS | Every claim matches /sprint/ as it is live today: 7 working days; fixed scope with no hourly billing; audit, refined identity, tokens for Figma and code, the AI rulebook (skills for Claude and Figma plus a prompt kit) and 20 launch assets; scope and dates in writing; "כל תוצר עובר אצלי לאישור אישי"; 20 years; a reply within one working day; Cervest CMO, tech.eu, 12–18 months or more; the 25% Optimizely/Savanta 2026 stat. There is no price or deposit amount anywhere. Nothing says "launched". Nit: the slide 5 chip and its alt text shorten the stat to "תוכן AI שאינו מלא במותג". The live wording is "תוכן AI **שהם יודעים** שאינו מלא במותג". "מודים" keeps the sense, but quoting it word for word is safer. |
| 6 | Voice (Dave, first person singular) | PASS | It is in the first person singular throughout ("אני בונה…", "לוקח אצלי", "עובר אצלי לאישור אישי", "ואחזור אליכם"). It never uses "we" toward clients. The tone is warm storytelling with a personal sign-off ("דייב"). |
| 7 | Not alike Post B | PASS | Post A: black gallery wall, violet glow, Heebo, a 9-page document, a line-art menorah as the hero, no product screen. Post B: navy and gold with a double engraved frame, Alef, a single image built around a product screenshot and the badge seal. The layout, colours, typography and identity are all different. |
| 8 | Alt text | PASS | COPY.md has 9 alt texts, one per slide. Each matches what the slide shows now: candle count (shamash only, then 1–7, then all 8), headline and body meaning, the stat on slide 5 and the URL on slide 9. |
| 9 | Size | PASS | All 9 PNGs are 1080×1350. The PDF has 9 pages of 540×675 pt, each embedding a 1080×1350 image. Its pages match the PNGs (mean pixel difference about 2/255, from compression only). The PDF is 4.0 MB, well under 100 MB. |
| 10 | Current / nothing outdated | PASS | There are no product screens. Every dated item is current: the 2026 stat and Hanukkah 2026. The CTA URL 3shamrocks.com/sprint is live. |

## Previously reported issues
- The single words alone on the last body line of slides 3, 7 and 9 are fixed. Those last lines are now "מוכנים לעבודה.", "מה מקבלים ומתי." and "תוך יום עבודה.".
- The "יום / עבודה" split on slide 9 is fixed. "תוך יום עבודה." sits together on one line.
- The COPY.md LinkedIn text is fixed. It now says "מוצר, סבב גיוס, ריברנד או שוק חדש?".

## Fixes needed
None blocking. Optional: on slide 5 (and in its alt text), quote the stat exactly with "שהם יודעים". This means a rebuild and the PDF must be re-exported.

RESULT: PASS
