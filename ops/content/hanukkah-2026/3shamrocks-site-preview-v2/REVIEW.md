# Hanukkah Mini-me v2, home page preview · NEEDS YOUR EYES
© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.

Nothing is live. The live `index.html` and `assets/studio/hanukkah/` are untouched. This folder is excluded from the site build.

**Watch:** https://3shamrocks.com/media/3s-hanukkah-minime-preview-v2.mp4 (41.5 s, the real hero with the new loop in place).

## What he does (one continuous 41.5 s shot, no cuts)
1. Takes his cap off, puts the paper crown on his bald head, big bite of a sufganiyah.
2. Lifts a brass hanukkiah (8 candles in a row + raised shamash, all there from the moment it comes up), lights the eight with the shamash, lowers it, bites again (Grok Imagine take `th`, 8 Dec). It cross-dissolves for 0.5 s into the dreidel take.
3. A giant blue dreidel spins in. He spins it, hops on and rides it, arms out.
4. He jumps off. A cartoon Roman emperor struts in; one comic bonk, stars round his head, he spins off dizzy.
5. Crown off, cap back on, and the last half second dissolves into the first frame, so the loop never jumps.

Every scene starts on the previous scene's last frame, so the motion runs through. His size and sole line stay at today's live scale (the generator's zooms are measured and undone frame by frame).

## Still to do
- Nothing blocking. The hanukkiah take is in (Grok attempt 3 of 3; attempt 1 grew the candles in one by one, attempt 2 had 5 + 1 + 5 candles).

## Known flaws
- The dreidel's faces came out with numbers; I painted them back to plain blue, so it has no נ ג ה ש letters. A faint smudge shows on some faces.
- He drops the last bit of the sufganiyah; it rolls off to the left (fades out at the edge).
- His right forearm tattoo turns red in places (the generator's colour, real Mini-me is black and grey).
- The emperor stands about 1.5 body widths left of Mini-me, so on desktop he covers the LickPick phone mockup for about 4 s (16 to 20 s).
- Generated with Firefly's included credits (Veo 3.1) and Grok's weekly allowance, zero spend; those credits are now used up until Wed 9 Dec.
- Loop seam (last half second): the per-frame shoe anchor for t5 frames 100+ is in, and t5 now eases from zoom 1.07 to 1.18 over its last second so he matches the first frame's size (overlap with the first frame 0.64 -> 0.72 at the dissolve's start). A faint double image of arms and face remains mid-dissolve (the two poses differ), and he shrinks about 10% over that second.
- The hanukkiah swings up from below in about a quarter second; for 2 frames the candles are foreshortened (pointing at the camera) and blurred, so they read short before they straighten.
- Hanukkiah take to dreidel take: 0.5 s cross-dissolve of two moving shots; the sufganiyah and his arm double briefly mid-dissolve.
- The dreidel tumbles off with a number briefly visible on one face (about 14.5 s).
- Files are heavy: webm 11.0 MB, Safari webp 13.1 MB, iPhone mp4 5.4 MB, phone webm 4.0 MB (v1: 2.2 / 7.0 / 1.6 / 1.1). The loop is now 41.5 s; trim before go-live.
- It is AI footage (Firefly Veo 3.1, plus Grok Imagine for the hanukkiah). If it goes live, add the small "Animated with AI" note.

## Files
`src/takes/` (t1 crown and bite, th hanukkiah (Grok), t3 dreidel, t4 emperor, t5 cap back; t2 menorah attempts rejected), `src/start/` (start frames), `src/plan.py` (edit and per-frame camera undo), `src/render.py` (key + edge fades + loop dissolve), `src/dreidel.py` (face clean-up), `src/encode.sh`, `src/hero.sh`, `src/shots.js`.
