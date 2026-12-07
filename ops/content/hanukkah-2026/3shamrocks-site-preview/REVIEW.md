# Hanukkah Mini-me, home page preview · NEEDS YOUR EYES
© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.

Nothing is live. The live `index.html` and `assets/studio/s9` are untouched. This folder is excluded from the site build.

**Watch on your phone:** https://3shamrocks.com/media/3s-hanukkah-minime-preview.mp4 (12 s, the real hero with the new loop in place).

## What he does (11.4 s loop)
1. Paper-cut Hanukkah crown on (gold band, blue paper candles, cut-paper flames). Big happy bite of a jam sufganiyah, powdered sugar puffs onto his beard.
2. A warm light sweep, then he lights the hanukkiah (8 candles + empty raised shamash cup) with the shamash, candle by candle.
3. All 8 flames burn and the warm glow lights his face. A light sweep falls back to the sufganiyah and the loop starts again.

## Screens
`shots/desktop-1440-*.png`, `shots/iphone-*.png` (1 crown and bite, 2 lighting, 3 warm glow), `shots/live-*.png` for comparison.

## Notes
- One Grok Imagine take (image-to-video, 15 s, start frame = the real Mini-me still with the crown and sufganiyah added by Grok image edit; the hanukkiah frame was a second Grok edit, used as the take's middle frame). Source: `src/grok/take1.mp4`. Grok's weekly limit is now at 99 %, so there are no more takes until Tue 8 Dec 13:43.
- Same character scale and foot position as the live Mini-me (desktop: soles, centre and scale match to the pixel). The canvas is taller (crown) and wider (hanukkiah): 480x920 instead of 368x776.
- Page changes in the preview copy only: asset paths, loop height 101.2 % → 120 % (same scale, taller canvas), iPhone canvas size 276x582 → 360x690, and on screens ≤ 980 px he sits 36 px lower so the crown clears the "TIME 2023 / Best Inventions" label.
- Files are heavier than today's loop (desktop webm 2.3 MB vs 0.6 MB; Safari animated webp 7.4 MB vs 3 MB). They load after the page, but worth trimming before go-live.
- It is AI footage. If it goes live, add the small "Animated with AI" note.
- Rebuild: `src/key.py` (green-screen key at the live framing), `src/build.py` (edit + light sweeps), `src/encode.sh` (file set), `src/shots.js` (screens), `src/hero.sh` (phone mp4).
