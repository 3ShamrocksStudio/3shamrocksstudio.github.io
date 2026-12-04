# SH✡MER · Hanukkah 2026 reel v3 · review (NEEDS YOUR EYES)
Built 4 Dec 2026 from Dave's notes on v2 (10:58): new end line, more transitions, a more professional edit, the same simple concept. Not posted anywhere. Dave's OK is needed before anything goes out.

## Files (not tracked; git ignores them)
- `shomer-hanukkah-v3.mp4`: Instagram, 1080x1920, 30 fps, 34.4 s, H.264 + AAC, 85 MB
- `shomer-hanukkah-v3-linkedin.mp4`: LinkedIn, the same cut, 16.5 MB
- `caption-v3.txt`: the v2 caption with the new closing line
- `src/`: build.py (the compositor, rewritten for v3), overlays.py (type), score.py (music and sound), record_app.py (unchanged from v2)

## What changed from v2
1. **End line.** "תבחרו / את השמשים שלכם." is now "בואו נהיה / אור אחד לשני.", Dave's own words. Frank Ruhl Libre 800 in the same gold gradient, on two lines, with no single word picked out.
2. **Caption.** The line now reads "בואו נהיה אור אחד לשני. חג אורים שמח 🕎". The AI line and the not-an-emergency line are kept, and every line starts right to left.
3. **Edit.** Each transition carries the light idea, and the motion stays slow and warm:

| s | transition |
|---|---|
| 0–3.0 | Blur to focus. The hanukkiah starts soft and becomes sharp as the shamash's spark lights each candle. The spark is drawn sharp with a trail, so it reads at phone size. The soft focus also hides the painted-out cups that v2's verifier flagged. A slow pull back shows all eight lights. |
| 4.45–5.65 | The camera pushes into the shamash flame and its warm glow fills the frame. Noa's car shot comes out of that same light, which settles on her face. |
| 8.33 | The sharp car shot melts into a blurred backdrop while her phone rises, then a gentle push brings us into the app (as in v2). |
| 16.95–17.75 | We pull back from her phone and pan left across the street, with the phones moving faster than the backdrop. The ask travels as a small gold spark, which the camera follows. |
| 18.25 | The spark lands on top of Dani's phone, and a moment later his request banner arrives. |
| 22.25–22.75 | The same pan in reverse, back to Noa's phone, where "דני בדרך אליך" lands just after the camera settles. |
| 24.7–25.3 | Her phone pulls back and fades while the street comes into focus on Dani walking up. |
| 29.45–30.3 | A warm light leak sweeps right to left, in reading order, and wipes into the end card. Nine frames of quiet light follow before the badge appears. |

Every shot also has a slow push or drift. Every cut falls on a beat of the 72 BPM score and gets a soft felt-piano note; the bloom and the spark's landing also get a soft bell. The next scene's sound starts a little before its picture: the starter motor plays under the bloom and the street comes in under the rack focus. A short celesta phrase follows the spark. There are no whooshes, only a soft breath of air on the two pans.

## Story (34.4 s, the same beats as v2)
| s | beat | line |
|---|---|---|
| 0–5.0 | The shamash lights the eight | בכל חנוכייה יש נר אחד שכל התפקיד שלו הוא להדליק את האחרים. |
| 5.0–8.3 | Noa in the car that won't start | ערב חנוכה, והרכב לא מניע. |
| 8.3–17.5 | Her phone: menu › עזרה לא-דחופה › "הרכב לא מניע" › בקשה שקטה לשומרים שלי › "✓ נשלחה בקשת עזרה…" | נועה שולחת בקשה שקטה לשומרים שלה. |
| 17.5–22.5 | Dani's phone: the ask arrives, he taps it, "✓ נאמר להם שאת/ה בדרך" | דני מהבניין ממול מקבל את הבקשה. › לחיצה אחת, והוא כבר בדרך. |
| 22.5–25.0 | Her phone: "✓ דני בדרך אליך" | ונועה רואה שדני בדרך אליה. |
| 25.0–30.0 | Dani arrives with jumper cables | חמש דקות אחר כך, דני כבר שם. |
| 30.0–34.4 | End card: badge, "בואו נהיה / אור אחד לשני.", חג אורים שמח, SH✡MER.APP, disclaimer, © | כלי עזר קהילתי, לא שירות חירום. בחירום: 100 / 101 / 102 |

The app is on screen for 16.7 s (8.5–25.2 s), against 15.5 s in v2. The screens are the same live-app recordings as v2, shown pixel for pixel at 2.3x. The only effects that touch them are motion blur during the two half-second pans and the final fade.

## What is real (unchanged from v2)
Every app screen is the live web app (v445), recorded in a sandbox with no account, with writes stubbed and nothing leaving the device. The phone body, the fingertip, the tap ripple and the spark are drawn. The hanukkiah, Noa and Dani are AI footage. The caption says so, and the IG "AI info" label should be turned on when posting. The map is a public street grid. See v2/REVIEW.md for the full detail.

## Brand and quality
- Type follows BRAND.md (reels): Frank Ruhl Libre for the lines and Heebo for small text. The palette is navy and gold; red appears only on the app's own SOS button and danger box. The badge and wordmark are the PNG files, uncropped.
- Safe zones: all overlay text and app text sit between y 250 and 1520. The spark crosses the top band but carries no text.
- Sound: −14.0 LUFS integrated, true peak −4.6 dBTP, LRA 2.7 LU, no silence gaps.
- Self-check: full-size stills at every transition (37 moments) were drawn and viewed before the render. After the render, one frame per second of the final file and full-size frames at 2.5, 13.75, 20.3 and 31.9 s were viewed.

## Independent verifier
Each pass was a fresh `claude -p` run with no memory of the build: every frame in ±0.4 s around each transition, one frame per second, and full-size checks. The reports are in the scratchpad (v3/verifier-out-1.txt and verifier-out-2.txt). Fix-loop cap: 2.

| pass | verdict | what it found | what changed |
|---|---|---|---|
| 1 | **PASS** (9/9) | Nothing blocking. The opener's painted-out cups (v2's open defect) are now soft and clean. Optional: around 29 s a glint in the car footage sat just above the "נ" in "דני" and could read like a mark. | Darkened the caption band in the arrival shot. The glint no longer reaches the line. |
| 2 | **PASS** (9/9) | Nothing blocking. Measured: app on screen 16.6 s, no black frames, no flicker, no seams in the pans, −14.0 LUFS, −4.6 dBTP. | None |

**Final status: PASS. v2's opener defect is closed. NEEDS YOUR EYES: Dave's OK before anything is posted.**

Notes, none blocking:
- At about 21.1 s, for about 4 frames, Dani's map shows without the banner. The live app does this itself (raw frame f_0004770), so the reel shows it as recorded.
- The app's own copy still uses the plural in "נאמר להם שאת/ה בדרך" and "ל-3 שומרים". This is for the app backlog, as noted in v2.
- The IG file is 85 MB because of the film grain, which is within Instagram's limits. The LinkedIn copy is 16.5 MB.

© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
