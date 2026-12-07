# 3Shamrocks Studio · Hanukkah 2026 · v7 · REVIEW
NEEDS YOUR EYES. Built from v6 after Dave's notes of 7 Dec 13:41. v6 is untouched. Nothing is posted or scheduled.
Watch: https://3shamrocks.com/media/3s-hanukkah-reel-v7.mp4 (9:16 review copy)
© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.

## Dave's notes → what changed
1. **"Why am I waving a wand?"** Both stylus-and-sparks shots are gone.
   - 7.5–9.4 s: Mini-me, in a paper crown, raises the shamash and lights the first candle of a brass hanukkiah. The candle catches on the beat (8.44 s).
   - 15.0–16.9 s: Mini-me bites into a sufganiyah in a puff of sugar, right after the 3D sufganiyah build. The bite lands on the beat (15.94 s).
2. **"The leaf outline is NOT the brand icon."** The drawn shamrock outline and its fly-through are gone. The logo is never redrawn.
   - Only the real files are used: `3shamrocks.png` (the full lockup) and `heart-on-dark.png`, which is the lockup's own heart, pixel for pixel.
   - Out of the drop, the studio colour band (green, teal, purple, white, from 3SDS) sweeps across the screen. Behind it is the starry black field from 3shamrocks.com, built from the same code and colours.
   - Behind that, softly out of focus, Mini-me keeps lighting the candles, and their light grows to the end.
   - The real heart resolves out of the candle light. On the 20.6 s impact, the full lockup opens out of it.
   - The press bar sits under the logo. חג אורים שמח is written in gold light, the same as in v6.
3. **Studio and services.** The craft beats stay: the vector candle to a real flame, the swatches, the olive branch and jug, the dreidel, the inked hanukkiah and the 3D sufganiyah.
4. **"Song is ace!"** The audio is the v6 stream, copied bit for bit (the MD5 is the same for both formats). It is still 24.0 s, every cut sits on a bar downbeat, and both formats are kept.

## Edit (128 BPM, bar 1.875 s)
| Time | Shot |
|---|---|
| 0.0–3.75 | Vector candle ignites (as v6) |
| 3.75–5.63 | Swatches catch fire (as v6) |
| 5.63–7.5 | Olive branch and jug (as v6) |
| 7.5–9.38 | **NEW** Mini-me lights the first candle with the shamash |
| 9.38–11.25 | Dreidel (as v6) |
| 11.25–13.13 | Inked hanukkiah, nine lights (as v6) |
| 13.13–15.0 | Wireframe to sufganiyah (as v6) |
| 15.0–16.88 | **NEW** Mini-me bites the sufganiyah |
| 16.88–18.75 | DROP: the hanukkiah lights in one sweep (as v6) |
| 18.75–20.63 | **NEW** The colour band wipes in. Studio field, soft-focus Mini-me lighting candles, the real heart resolves |
| 20.63–24.0 | **NEW** The real lockup lands and opens, press bar, חג אורים שמח, clean hold to 24.0 |

## Files (local, not in git; .gitignore covers them)
- `3s-hanukkah-2026-v7-9x16.mp4` (1080x1920) and `3s-hanukkah-2026-v7-4x5.mp4` (1080x1350). Both are 24.0 s, 24 fps and 576 frames.
- `caption-linkedin.txt` is updated for v7. The alt text is new, and the AI note and © line are unchanged.
- `src/` holds scene.html, render.py, qa.py, verify.py, key.py and keyframes.py, plus the v6 music files and the keyed Mini-me frames (`a/mm`).
- The Mini-me footage reuses the existing Grok take from `3shamrocks-site-preview` (crown, sufganiyah, lighting). **0 new Grok takes. Zero spend.**
- Review copy in git: `media/3s-hanukkah-reel-v7.mp4` (the 9:16).

## QA (src/verify.py, both files)
- Audio stream MD5 is identical to v6. Loudness is −14.1 LUFS, true peak −1.8 dBTP.
- Logo: the interior pixels match the PNG with a mean difference of about 3/255, which is encoder noise. The logo is centred (539.5 of 1080) and uncropped, with margins of 100 px (9:16) and 170 px (4:5).
- The render now converts colour with the same BT.709 matrix the file is tagged with. v6 used BT.601, which made greens play back darker. The heart's green now matches the brand file.
- No black frames. No repeated frames outside the planned holds.
- Frames were checked every 0.5 s and at every cut (−2, −1, 0 and +1 frames). Mini-me's face is the same throughout. No wand, no leaf outline and no small text.
- Known flaws:
  - The light sweep turns the heart pale for about 0.3 s at 21.0 s (as in v6).
  - In the 9:16 lighting shot, the hanukkiah's far-right candle comes close to the frame edge during the push-in.
  - The crown take's keying leaves a faint edge on the crown's paper candles, visible only on a paused frame.
