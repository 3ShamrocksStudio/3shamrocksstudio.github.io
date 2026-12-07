# Hanukkah Mini-me v2, home page preview · NEEDS YOUR EYES
© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.

Nothing is live. The live `index.html` and `assets/studio/hanukkah/` are untouched. This folder is excluded from the site build.

**Watch:** https://3shamrocks.com/media/3s-hanukkah-minime-preview-v2.mp4 (27 s, the real hero with the new loop in place).

## What he does (one continuous 27 s shot, no cuts)
1. Takes his cap off, puts the paper crown on his bald head, big bite of a sufganiyah.
2. A giant blue dreidel spins in. He spins it, hops on and rides it, arms out.
3. He jumps off. A cartoon Roman emperor struts in; one comic bonk, stars round his head, he spins off dizzy.
4. Crown off, cap back on, and the last half second dissolves into the first frame, so the loop never jumps.

Every scene starts on the previous scene's last frame, so the motion runs through. His size and sole line stay at today's live scale (the generator's zooms are measured and undone frame by frame).

## Still to do
- **Lighting the hanukkiah is not in this cut.** Firefly (Veo 3.1) drew a 7-branch menorah three times, so I left it out instead of showing a wrong count. Next take: Grok (weekly limit resets Tue 8 Dec 13:43) or Firefly (credits reset Wed 9 Dec). Start frame: `src/start/s3-start.png`. Prompt in `src/PROMPTS.md`. It slots in between the bite and the dreidel.
- The old loop's "candle growing in" error is gone with it: v2 has no hanukkiah yet.

## Known flaws
- The dreidel's faces came out with numbers; I painted them back to plain blue, so it has no נ ג ה ש letters. A faint smudge shows on some faces.
- He drops the last bit of the sufganiyah; it rolls off to the left (fades out at the edge).
- His right forearm tattoo turns red in places (the generator's colour, real Mini-me is black and grey).
- The emperor stands about 1.5 body widths left of Mini-me, so on desktop he covers the LickPick phone mockup for about 4 s (16 to 20 s).
- Generated with Firefly's included credits (Veo 3.1), zero spend; those credits are now used up until Wed 9 Dec.
- Loop seam (last half second): a faint double image, because his feet shift in the closing take and that shift isn't tracked yet. Fix is one line in `src/plan.py` (per-frame anchor for t5 frames 100+), not done here (two-fix limit).
- The dreidel tumbles off with a number briefly visible on one face (about 14.5 s).
- Files are heavy: webm 8.6 MB, Safari webp 8.9 MB, iPhone mp4 4.3 MB, phone webm 3.2 MB (v1: 2.2 / 7.0 / 1.6 / 1.1). Trim before go-live.
- It is AI footage (Firefly, Veo 3.1). If it goes live, add the small "Animated with AI" note.

## Files
`src/takes/` (t1 crown and bite, t3 dreidel, t4 emperor, t5 cap back; t2 menorah attempts rejected), `src/start/` (start frames), `src/plan.py` (edit and per-frame camera undo), `src/render.py` (key + edge fades + loop dissolve), `src/dreidel.py` (face clean-up), `src/encode.sh`, `src/hero.sh`, `src/shots.js`.
