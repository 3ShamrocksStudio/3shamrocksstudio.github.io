# Blind review: Hanukkah 2026 carousel v3 (3Shamrocks Studio, Hebrew)
Reviewer: independent verifier, 4 Dec 2026. I did not make this work. I read CLAUDE.md (rules 8, 9), 3SDS-LIVE.md, the IG bible, COPY.md, src/build.py, src/scene.js and git HEAD~1 build.py. I looked at all 9 PNGs at full size, extracted all PDF pages and checked the LinkedIn proof.

| # | Check | PASS/FAIL | Evidence |
|---|---|---|---|
| 1 | Copy matches approved copy | PASS | Headlines, body, chip and CTA in new SLIDES match HEAD~1 word for word. The only change is a no-break space before the last body word, which stops orphans. |
| 2 | No single accented headline word or line | PASS | Old accent flags are gone. Both headline lines are the same ink colour on every slide. |
| 3 | No fragment pairs added | PASS | No new headline text. Footer slugs reuse the old approved labels. Slide 1 "החליקו ←" and slide 9 "חג שמח, דייב" are a swipe cue and the sign-off. |
| 4 | No middle-dot label rows, no eyebrows, no page counters | PASS | No text above any headline on any slide. No "1/9" counters. The only "·" is in the PDF title metadata, which is the approved document title. |
| 5 | Candle count = night | PASS | scene.js line 68: lit = shamash (k=4) + ORDER.slice(0, night), ORDER starts at the rightmost candle. Seen in images: S1 shamash only, S5 shamash + 4 right, S6 shamash + 4 right + 1 left, S7 shamash + 6 (2 left unlit), S9 all 8 + shamash. Extra soft flames on S2, S3, S4, S8 are the glass reflection and the neighbours' windows, as the brief asks. |
| 6 | Green flames | PASS | Flames are mint green with a teal base and a near-white core on all slides. No purple flames. |
| 7 | Festive candlelight craft | PASS | Core and halo, bloom, film grain, wax drips (S2, S3), small height and tilt variation (scene.js lines 26-29), sill glow (S7), lit street windows behind glass. Brass hanukkiah has swags and beads. See Optional for taste notes. |
| 8 | Each slide composed differently | PASS | Nine cameras: hero front, flame close-up, low angle on two candles, along the row, side view, low angle up, across the room, shamash in focus, full lamp. Text sits top or bottom, full or right column. |
| 9 | Hebrew spelling and RTL order | PASS | Read every line. Mixed runs render right: "ל-AI:", "ה-AI", "ל-Claude ול-Figma", "ב-AI", "למשתני Figma ולקוד", "(Optimizely/Savanta, 2026)" in LTR, "20 נכסים", "20 שנה". No spelling errors found. |
| 10 | No clipped or overlapping text, no orphan words | PASS | No clipping. Every last line has 2+ words. Text sits over soft image parts only, readable on all slides. |
| 11 | © line on every slide | PASS | "© 2026 3Shamrocks Studio (Dave Markovich)" bottom left on S1-S9. `<meta name="copyright">` in carousel.html. PDF subject holds the full line. |
| 12 | PNG logo uncropped | PASS | src/3shamrocks.png is 905x133 RGBA, alpha bbox = full image. Rendered at 34px height, width auto. Heart and full "3Shamrocks.Studio" wordmark visible on all slides. |
| 13 | No AI imagery | PASS | scene.js draws on canvas 2D. No image loads besides the logo. Header says "no imagery, no AI". |
| 14 | Brand fonts | PASS | Adobe kit clg6guu, Omnes Hebrew display, Forma DJR Hebrew Text body. build.py asserts both loaded before render. Glyphs in PNGs match these faces. |
| 15 | 3SDS colour and type tokens | FAIL | Ink, green #8be36a, press bar and radius 3px are right. But the slide 9 CTA has `box-shadow:0 0 60px -6px rgba(139,227,106,.55)`. 3SDS §5 says the primary button has no glow. |
| 16 | CTA URL on slide 9 | PASS | Green button "3shamrocks.com/sprint", black text, LTR. |
| 17 | Machine audit fail S6 x777 y788 | PASS (noise) | I cropped x620-940, y680-900 on S6. It holds two blurred candle bodies and bokeh only. No text. The OCR hit "יה." is noise. |
| 18 | PDF = 9 pages matching PNGs | PASS | pypdf: 9 pages, 540x675 pt, each page one 1080x1350 image. Mean pixel diff vs PNG 2.0-2.1 per page (JPEG q92 of a grainy image). Title "חנוכה · ספרינט מותג". |
| 19 | LinkedIn: one post Sun 6 Dec 08:30 | PASS | Proof shows "Scheduled (2)": Sun Dec 6 2026 8:30 AM and Wed Dec 9 2026 8:30 AM. Only one on Dec 6. |
| 20 | LinkedIn: v3 PDF attached | PASS | Proof card: "חנוכה · ספרינט מותג", 9 Pages. I enlarged the thumbnail next to slide 1: same window scene, same hanukkiah, same headline block. Not the v2 line lamp. |
| 21 | LinkedIn: post text identical | PASS | Script compare of the read-back text in linkedin-state.txt vs COPY.md, whitespace normalised, lnkd.in/diCMW_TE mapped to the sprint URL: identical. |
| 22 | LinkedIn: other posts untouched | PASS | Dec 9 post (ChatGPT/Gemini, 9 pages, yellow cover) still scheduled. I cannot open LinkedIn, so this is from the proof only. |
| S1 | Slide 1 (night 0, hero) | PASS | Shamash only lit, centred lamp, street bokeh, headline + body bottom, swipe cue. |
| S2 | Slide 2 (night 1) | PASS | Flame close-up with drips, headline right column, body fine. |
| S3 | Slide 3 (night 2) | PASS | Low angle, two sharp flames, cups behind headline but text stays readable. |
| S4 | Slide 4 (night 3) | PASS | Along the row, text top, "Figma" run correct. |
| S5 | Slide 5 (night 4) | PASS | Side view, shamash + 4. Quote with green rule, source LTR. Lamp base sits behind headline, still readable. |
| S6 | Slide 6 (night 5) | PASS | Low angle up, shamash + 5, text top right column. |
| S7 | Slide 7 (night 6) | PASS | Window from across the room, sill glow, shamash + 6. |
| S8 | Slide 8 (night 7) | PASS | Shamash sharp, others soft. Logic gives 7 + shamash. |
| S9 | Slide 9 (night 8) | FAIL | Full lamp, all 9 lit, sign-off and URL. CTA glow breaks 3SDS (row 15). |

## Fixes needed
- Slide 9: remove the glow from the CTA button in src/build.py (`.cta` rule, delete the `box-shadow`). Re-run build.py, which rebuilds the PNGs and the PDF. Then the scheduled LinkedIn post must be swapped to the new PDF (delete Dec 6 post, re-schedule same text, title, time), keeping the Dec 9 post untouched.

## Optional
- NEEDS YOUR EYES (Dave): the look is moody, with an olive haze from the green bloom over warm brown. Slide 1 is the darkest and the brass reads beige-grey there. A touch more warm amber in the room light and gold on the brass on S1 would make the first frame feel more festive.
- Candle wax reads flat grey-white on S1 and S9. Tilt variation is small (about ±2.4°), so the row still looks fairly even on S9.
- Small token drift: ink-2 is .8 (3SDS .76), ink-3 is .6 (3SDS .56), h1 line-height 1.1 (3SDS 1-1.04).
- Headlines end with a full stop; 3SDS says no full stop at the end of a heading. The approved copy has them, so I did not block on it.
- S6: the brass stem knob sits behind "(Dave Markovich)" in the © line. Still readable.
- The IG bible (17 Nov) still lists violet and Bricolage; 3SDS-LIVE (1 Dec) supersedes it. Update the bible.
- COPY.md change and the v3 proof JPG are not committed yet.

RESULT: FAIL
