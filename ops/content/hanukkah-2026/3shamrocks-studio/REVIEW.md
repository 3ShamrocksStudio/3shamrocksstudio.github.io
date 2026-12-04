# Blind review: Hanukkah 2026 carousel v3 (3Shamrocks Studio, Hebrew)
Reviewer: independent verifier, 4 Dec 2026 (second blind pass, after fix commit 8f5642b8 and proof commit beca6b2d). I did not make this work.
What I read: CLAUDE.md (rules 8, 9), 3SDS-LIVE.md, the IG bible, COPY.md, src/build.py, src/scene.js, and the v2 SLIDES list from commit 4463b09b. I looked at all 9 PNGs at full size and zoomed into the text areas. I extracted all 9 PDF pages to /tmp/verify/ and compared them with the PNGs. I also viewed the LinkedIn proof screenshots and linkedin-state.txt.
Note: the IG bible is older than 3SDS-LIVE (it still uses violet and Bricolage). 3SDS-LIVE (1 Dec 2026) replaces it, so I checked against 3SDS-LIVE.

| # | Check | PASS/FAIL | Evidence |
|---|---|---|---|
| 1 | Copy matches the approved v2 copy word for word | PASS | All 9 headline pairs, bodies and the slide 5 quote are the same as the 4463b09b SLIDES list. The only change is a non-breaking space before the last body word. |
| 2 | No fragment pairs beyond the approved copy | PASS | No new headline lines were added. "שבעה ימי עבודה. / בלי חיוב לפי שעה." and "שמונה נרות. שבעה ימים." were already in the approved copy. |
| 3 | No single accented headline word or line | PASS | v2 had an accent flag on line 2. v3 drops it and both lines are ink #f6f4ff on every slide. |
| 4 | No middle-dot label rows, no eyebrows above headings, no page counters | PASS | carousel.html has 0 "·" characters. Nothing sits above any h1. There is no "n / 9" anywhere. The footer slug is a topic name next to the press bar, below the copy. |
| 5 | Night marker is part of the picture | PASS | The candles lit on the lamp are the night marker. There is no separate number. |
| 6 | Candle count = night | PASS | Slide 1: shamash only. Slide 5: 4 lit on the right plus shamash, 3 unlit on the left. Slide 6: 5 plus shamash. Slide 7: 6 plus shamash, 2 unlit on the left. Slide 9: all 8 plus shamash. Code: litSet(n) = shamash + ORDER.slice(0,n). New candles fill from the right, as they should. |
| 7 | Green flames | PASS | scene.js flame gradient goes teal #2fb7c9, then #8be36a, then a near-white core #fdfff4. Every flame on all 9 slides is green. None is purple. |
| 8 | Festive candlelight craft (core and halo, bloom, grain, drips, uneven candles, glow below, window and room) | PASS | You can see the core, halo and bloom. Film grain is in grain(). There are drips (slide 2) and uneven heights and tilts (tilt ±0.065 rad). Warm glow on the sill is on slides 7 and 9. The street windows and the neighbours' candles are behind the glass. The brass lamp has swags and knops, so its candles are not 9 identical sticks. NEEDS YOUR EYES: "festive" is Dave's call (see Optional). |
| 9 | Each slide composed differently | PASS | 9 cameras: hero front, close flame, low 3/4, along the row, side, low looking up, across the room, shamash focus, full lamp. Text sits at the bottom or the top, full width or in a right column. Slides 1 and 9 share a front view on purpose, as bookends with different light. |
| 10 | Brand fonts | PASS | Omnes Hebrew 700 for headlines and Forma DJR Hebrew Text for body, from the Adobe kit clg6guu. build.py asserts both loaded before rendering. |
| 11 | 3SDS colour tokens and press bar | PASS | ink #f6f4ff, ink-2 .76, ink-3 .56, green #8be36a. Press bar is 114×18, crosshair then green, teal, grape, white (mirrored for RTL). CTA is a green fill with black text, radius 3px and no glow. |
| 12 | Hebrew RTL and mixed runs | PASS | "ה-AI", "ל-AI", "ב-AI", "ל-Claude ול-Figma", "למשתני Figma ולקוד", "25% ממנהלי", "(Optimizely/Savanta, 2026)" and "20 נכסים" all read in the right order. Spelling is correct. |
| 13 | No clipped or overlapping text | PASS | All text is inside 76px margins. No text touches other text. Candle cups and stems pass behind headlines on slides 3 and 8, but the scrim keeps them readable. |
| 14 | No orphan word on a last line | PASS | A non-breaking space joins the last two words of each body. Headlines are fixed two-line pairs. |
| 15 | © line on every slide | PASS | "© 2026 3Shamrocks Studio (Dave Markovich)" is in the footer of all 9 slides. Meta copyright is in carousel.html, PDF Subject has the full line, and the repo has a LICENSE. |
| 16 | PNG logo uncropped | PASS | The src logo is 905×133 RGBA. The heart and wordmark are complete and it renders whole at 34px high on every slide. |
| 17 | CTA URL on slide 9 | PASS | The button on slide 9 reads "3shamrocks.com/sprint". The sign-off "חג שמח, דייב" sits in the footer. |
| 18 | No AI imagery | PASS | The scene is procedural canvas 2D code in scene.js. There is no stock and no AI imagery. |
| 19 | PDF = 9 pages matching the PNGs | PASS | pypdf reads 9 pages at 1080×1350. Mean abs diff against the matching PNG is 2.04–2.10 (JPEG q92), against a different slide 26–65. The title is "חנוכה · ספרינט מותג". |
| 20 | Code syntax | PASS | scene.js parses in node. build.py passes py_compile. |
| 21 | Machine audit | PASS | _audit/report.md now shows machine PASS with no fails. The slide 06 area at x777 y788 is a blurred candle and a reflected flame with no text, so the earlier OCR fail was noise. |
| 22 | LinkedIn: one post on Sun 6 Dec 08:30 with the v3 PDF | PASS | Proof v3-window.jpg (17:52, after the 17:44 final render) shows "Scheduled (2)" and "Posting Sun, Dec 6, 2026 at 8:30 AM". It has the window-scene lamp thumbnail, the title "חנוכה · ספרינט מותג" and 9 Pages. The state file matches the thumbnail colour to the final slide 01 (39.36/31.76/21.11 vs 39.31/31.70/21.22). |
| 23 | LinkedIn post text = COPY.md | PASS (evidence partial) | The preview lines in the proof match COPY.md's opening word for word. I can only see the full text and the lnkd.in short link through the state file's editor read-back, since I cannot open LinkedIn. |
| 24 | Other scheduled posts untouched | PASS | The Wed 9 Dec 08:30 post ("7 תיקונים: איך נכנסים להמלצות של ChatGPT ו-Gemini", 9 Pages) is in both the v2 and v3 proofs. The count stays 2. |
| S1 | Slide 1 (night 0, hero) | PASS | Only the shamash burns. Street windows show behind the glass. The 2-line hero headline fits. The footer slug "החליקו ←" sits by the press bar. |
| S2 | Slide 2 (night 1) | PASS | Close-up of 1 flame with the shamash soft behind it, and a drip is visible. The text is in a right column. |
| S3 | Slide 3 (night 2) | PASS | Low 3/4 view with 2 sharp flames, cups and wax. The headline sits over the cup tops and stays readable. |
| S4 | Slide 4 (night 3) | PASS | View along the row: 3 lit plus the raised shamash. The text is at the top. Extra soft flames in the back are glass reflections and neighbours' candles (see Optional). |
| S5 | Slide 5 (night 4) | PASS | Side view of the lamp with 4 plus shamash. The quote has a green rule, the cite is LTR in brackets, and nothing clips. |
| S6 | Slide 6 (night 5) | PASS | Low view looking up with 5 plus shamash. The text is at the top. The x777 y788 area has no text. |
| S7 | Slide 7 (night 6) | PASS | Wide room shot with the window frame, the sill and the glow on the sill. 6 plus shamash. |
| S8 | Slide 8 (night 7) | PASS | The shamash is sharp and the 7 candles are soft. The shamash stem runs behind "שנה" and stays readable. |
| S9 | Slide 9 (night 8) | PASS | The full lamp burns, 8 plus shamash. The green CTA reads 3shamrocks.com/sprint. The sign-off is "חג שמח, דייב". |

## Fixes needed
None blocking.

## Optional
- NEEDS YOUR EYES (all slides): only Dave can judge "festive". The green flames mixed with amber room light give an olive haze on some slides. Measured hue of the top half: slide 8 is 58° (bright khaki), slides 2, 3 and 6 are 48–52°, slide 1 is 35° and slide 7 is 24°. Pulling slides 2, 3, 6 and 8 toward 35–40° (more amber in the haze, darker) would make them read warmer and more night-like.
- Slides 4 and 8: soft green flames in the back (glass reflection and neighbours' candles) make more flames visible than the night number. A viewer who counts may get confused. Lowering reflect on those two slides, or the brightness of the neighbours' candles, would fix it.
- Slides 3 and 8: candle cups and the shamash stem sit right behind the headline. They are readable, but moving cy up by about 40px would free the type.
- Slide 5: in the footer slug "ספר חוקים ל-AI", the Latin "AI" looks heavier than the Hebrew around it. Check the weight Forma uses for Latin at 500.
- 3SDS says "no full stop at the end of a heading", but that rule is written for the English Neutronic display row. The approved Hebrew copy ends headlines with full stops (unchanged since v1), so I left it.
- The IG bible (violet, Bricolage, "03 / 08" counters) is out of date against 3SDS-LIVE. It should be updated so future reviewers don't get conflicting rules.

RESULT: PASS
