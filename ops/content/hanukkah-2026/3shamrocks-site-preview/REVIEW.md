# Hanukkah Mini-me, home page preview · NEEDS YOUR EYES
© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.

Nothing is live. The live `index.html` and `assets/studio/s9` are untouched. This folder is excluded from the site build.

**Watch on your phone:** https://3shamrocks.com/media/3s-hanukkah-minime-preview.mp4 (12 s, the real hero with the new loop in place).

## What he does (11.4 s loop)
1. Paper-cut Hanukkah crown on (gold band, blue paper candles, cut-paper flames). Big happy bite of a jam sufganiyah, powdered sugar puffs onto his beard.
2. A burst of candlelight (the figure blooms gold, cuts on the brightest frame), then he lights the hanukkiah (8 holders + the raised shamash cup) with the shamash, candle by candle.
3. All 8 flames burn and the warm glow lights his face. Another candlelight burst returns to the sufganiyah and the loop starts again.

## Screens
`shots/desktop-1440-*.png`, `shots/iphone-*.png` (1 crown and bite, 2 lighting, 3 warm glow), `shots/live-*.png` for comparison.

## Notes
- One Grok Imagine take (image-to-video, 15 s, start frame = the real Mini-me still with the crown and sufganiyah added by Grok image edit; the hanukkiah frame was a second Grok edit, used as the take's middle frame). Source: `src/grok/take1.mp4`. Grok's weekly limit is now at 99 %, so there are no more takes until Tue 8 Dec 13:43.
- Grok drew one holder too many on the right; it is cut out in every frame, so the hanukkiah reads 4 + shamash + 4 and ends with 8 lights. Small flaw left: one right-hand holder stays empty until about 7.5 s, then its candle appears.
- Grok slowly pushed the camera in during the lighting half (+6 %); that is undone frame by frame, so his size and sole line stay constant.
- Known Grok flaws I could not fix without a new take (independent check, 3rd pass): the jam blob sits on his lip like a red ball during the bite; in the candlelit half his beard reads ginger and the tattoo pattern shifts; from about 9 s the shamash leaves his hand (a short white stub stays at the hanukkiah's left end); the crown's outer paper candles briefly double at 7.5 s and 10 s. A fresh Grok take (from Tue 8 Dec 13:43) is the fix if any of these bother you.
- Same character scale and foot position as the live Mini-me (desktop: soles and scale match; the body sits about 9 px right of today's pose because he now faces forward). The canvas is taller (crown) and wider (hanukkiah): 480x920 instead of 368x776.
- Page changes in the preview copy only: asset paths, loop height 101.2 % → 120 % (same scale, taller canvas), iPhone canvas size 276x582 → 360x690, and on screens ≤ 980 px he sits 36 px lower so the crown clears the "TIME 2023 / Best Inventions" label.
- Files are heavier than today's loop (desktop webm 2.2 MB vs 0.6 MB; Safari animated webp 7.1 MB vs 3 MB). They load after the page, but worth trimming before go-live.
- The Safari animated webp plays at 12 fps (83 ms per frame, read from the file); some tools wrongly show 0 ms.
- It is AI footage. If it goes live, add the small "Animated with AI" note.
- Rebuild: `src/key.py` (green-screen key at the live framing), `src/build.py` (edit + candlelight cuts), `src/measure.py` (camera push-in), `src/encode.sh` (file set), `src/shots.js` (screens), `src/hero.sh` (phone mp4).
