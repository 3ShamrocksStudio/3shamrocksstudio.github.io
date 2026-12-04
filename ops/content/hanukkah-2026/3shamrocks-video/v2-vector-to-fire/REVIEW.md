# 3Shamrocks Studio · Hanukkah 2026 · "Vector to fire" · REVIEW
NEEDS YOUR EYES. Rebuilt from scratch after Dave's note of 4 Dec 20:45. Nothing is posted or scheduled.
© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.

## The idea
A designer's pen tool clicks one anchor point on a vector candle and it bursts into real fire. From there every beat is a design artefact turning into Hanukkah: swatches become flames, the layout grid becomes the hanukkiah, a drawn dreidel spins out as a real one, a pen-drawn doughnut becomes a sufganiyah dripping jelly, and four of Dave's real brand marks burn from outline to the real mark. Mini-me lights the last candle with a flaming stylus. Full hanukkiah, flare, logo hit.

## Files (local, not in git)
- `3s-hanukkah-2026-vector-to-fire-9x16.mp4` (1080x1920) and `3s-hanukkah-2026-vector-to-fire-4x5.mp4` (1080x1350), 15.0 s, −14.0 LUFS, true peak −1.5 dBTP
- `caption-linkedin.txt`: Dave's voice, one emoji, AI note, alt text
- `src/`: scene.html (edit engine), render.py, qa.py, music.py + music.wav, stills.js (the vector stills), `grok/` (the 6 takes), frames and marks

## Edit (120 BPM, a cut every 0.5–1 s)
| Time | Shot | Transition out |
|---|---|---|
| 0.0–2.0 | Vector candle, pen click on the top anchor (0.3), ignites into a real flame (0.45) with anamorphic streak; wax fills the outline in a 3.8x speed ramp | zoom through the flame |
| 2.0–3.0 | Colour swatches ignite into flames (3x) | whip pan |
| 3.0–3.5 | VIBRANT mark: outline → line of fire → real mark ("© VIBRANT, shown as my in-house work") | light-leak wipe |
| 3.5–4.5 | Layout grid morphs into a silver hanukkiah | whip pan |
| 4.5–5.5 | Drawn dreidel pops off the artboard and spins (ramp) | whip pan |
| 5.5–6.0 | SH✡MER badge burns in | zoom through the badge |
| 6.0–7.0 | Pen-drawn doughnut → real sufganiyah (ramp), hard light cut to the jelly dripping | whip pan |
| 7.0–7.5 | Mini-me with the flaming stylus by his face | light-leak wipe |
| 7.5–8.0 | LickPick pick burns in | whip pan |
| 8.0–9.0 | Hanukkiah candles ignite in a wave | light-leak wipe |
| 9.0–9.5 | Trashure Hunters logo burns in | whip pan |
| 9.5–11.5 | Mini-me: stylus tip catches fire → he reaches over and the candle catches → quick smile (3 cuts) | whip pan |
| 11.5–13.0 | Full hanukkiah blazes, push-in | flare wipe |
| 13.0–15.0 | Music hit: 3Shamrocks logo, חג אורים שמח, "If you're launching something in 2027, I'd love to help light it up.", 3shamrocks.com, © line | |

## Grok (Dave's account, image-to-video, 720p, 6 s, zero spend)
Stills composed in code (vector candle, swatches, layout grid, dreidel, doughnut; Mini-me from `assets/studio/minime_nobg.png`) and pasted into Grok Imagine. 6 new takes, all used: `grok-video-eadb5775…` (candle), `5c1167ca…` (swatches), `207e5f2f…` (grid → hanukkiah), `3b5d1160…` (dreidel), `c66bddcd…` (sufganiyah), `dd303c1c…` (Mini-me stylus). No older Mini-me footage is used. All in Dave's Downloads. On screen, small at the top: "Mini-me and scenes animated with AI (Grok Imagine)". No paid button touched; Grok shows no remaining count and gave no limit warning.

## Real brand marks
VIBRANT (`assets/studio/marks/vibrant-white.png`, client, credited), SH✡MER (`assets/work/shomer/badge.webp`), LickPick (`lickpick/app/icon-512-v5.png`), Trashure Hunters (`assets/work/trashure-hunters/brand/logo-th26.webp`). End: PNG logo `assets/studio/3shamrocks.png`, uncropped.

## Sound
Original trap / orchestral-hybrid edit of Ma'oz Tzur (traditional, public domain): pizzicato + celesta motif after the ignite, the A phrase on brass and saw lead over 808, kicks, claps and hat rolls from the drop (2.0), a snare-roll and riser build under Mini-me, the closing phrase landing its last note on the logo hit (13.0) with brass, choir, timpani and the 3S sting. SFX made in code: UI click, ignite, sizzle, whooshes on every whip, dreidel whirr, flare shimmer. Samples: GeneralUser GS (free for commercial music).

## Self-check before the full render
Hook frame (0.3 click, 0.6 ignition) and the transitions at 1.85, 2.95, 5.8 and 9.5 were looked at full size: the click → real flame reads in under a second; one fix made before rendering (whip pans left a black frame at the cut; now both shots overlap under the motion blur). Brand marks first showed as fire-filled silhouettes and lost their identity; they now burn from outline to the real mark.

## QA
- Specs: −14.0 LUFS, true peak −1.5 dBTP, 30 fps, 1080x1920 and 1080x1350, 15.0 s, 450 frames each.
- Independent verifier pass 1 (fresh session): FAIL. Hook, pace, text, specs and the VIBRANT/SH✡MER/LickPick marks passed. Must-fix: Chore Royale mark lost its faint teal disc (swapped for the Trashure Hunters logo); a Grok ghost on the sufganiyah at 6.6 s (now a hard light cut past it); the Mini-me lighting beat was out of order (re-cut: stylus catches fire, then he reaches and the candle catches); one 0.5 s beat reused older footage (replaced with the new take); end hold too long (now 15.0 s total, 2 s end card); caption said "a dreidel I drew" (fixed) and the end line said "let's" (now first person). Also moved the AI note to the top so it no longer crosses the candle.
- Verifier pass 2: FAIL on three items: Trashure Hunters and SH✡MER marks clipped at the bottom (a reveal-mask bug), and the Mini-me candle never visibly caught (and 7.0 s gave away lit candles). Fix 2: mask fixed; 7.0 s now the flaming stylus by his face; 10.0–11.0 s re-timed so the candle catches on screen.
- Verifier pass 3: the three fixes passed, but the 9:16 render strobed black frames at 6.0–7.5 s (a GPU memory fault after the 10x zoom-through). Zoom capped at 4.2x under the white bloom, both cuts re-rendered; per-frame brightness scan clean (only single deliberate frames at whip/leak cuts).
- Final independent check: PASS (no strobe in either file, all earlier fixes hold, hook and end card intact, 15.0 s, 30 fps).
