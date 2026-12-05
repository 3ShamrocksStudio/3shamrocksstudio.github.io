# 3Shamrocks Studio · Hanukkah 2026 · v5 "Lighting up 2027, slowed down" · REVIEW
NEEDS YOUR EYES. This is v3, which Dave liked best, re-cut slower and more playful after his note of Sat 18:27. v4 is dropped. v3 is untouched. Nothing is posted or scheduled.
Watch: https://3shamrocks.com/media/3s-hanukkah-reel-v5.mp4 (9:16 review copy)
© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.

## What changed from v3
- Twice as long (15.0 s to 30.0 s), with the same crafts, the same order, the same peak and the same end line. Rendered at 24 fps, the Grok clips' own frame rate. Every Grok frame plays once at natural speed, so there are no speed ramps, stretched frames or repeated-frame judder. Two deliberate holds: the vector candle outline holds 0.7 s before the pen click, so the vector-to-flame idea reads; and the inked hanukkiah holds with a slow push-in while its nine lights catch.
- The hook now takes a full bar (2.5 s), against 2.0 s in v3. Each craft shot holds 2.5 s and the typography 3.1 s, so the eye can take each one in. Mini-me has two longer beats: raising the wand (2.5 s) and conducting into the drop (1.9 s).
- Transitions are about 3x slower and eased (0.36–0.4 s each side instead of 0.13). Five different effects: a diagonal gold light leak, a whip with motion blur, a lens-streak bloom (a thin horizontal violet-white streak with a soft glow, dimmer than the zooms), a zoom through the flame, and the shamrock fly-through. Whips are never back to back. Bright white is kept to the two branded zooms (now softer) and the drop flash, which is the brightest moment.
- A playful beat in each craft, timed to the music:
  - Colour: the last swatch catches fire with a star burst and pop.
  - Illustration: a sparkle as the oil jug fills.
  - Mini-me: twinkles on his wand.
  - Motion: a bounce and "boing" as the dreidel pops.
  - Identity: a chime as each of the nine lights catches; the fully lit hanukkiah then holds about 0.5 s.
  - 3D: a bounce and pop as the wireframe becomes a sufganiyah.
  - Typography: a chime for each letter of light.
- Brand colours as in v3: night blue, gold and the violet accent. Only 3Shamrocks marks.

## Edit (96 BPM: beat 0.625 s, bar 2.5 s; every cut on a beat)
| Time | Shot | Out |
|---|---|---|
| 0.0–2.5 | Hook: the vector candle holds; the pen clicks the anchor (1.0); a real flame (1.15); the wax fills | zoom through the flame |
| 2.5–5.0 | Colour: a swatch palette catches fire, the last swatch catches with a star burst (4.35) | gold light leak |
| 5.0–7.5 | Illustration: pen lines turn to gold and the oil jug fills (sparkle) | whip |
| 7.5–10.0 | Mini-me raises his stylus like a wand; gold sparks swirl | lens-streak bloom |
| 10.0–12.5 | Motion: a vector dreidel pops (bounce and boing) and spins | whip |
| 12.5–15.0 | Identity: a pencil hanukkiah is inked in gold, then its nine lights catch, shamash first (13.6–14.1) | gold light leak |
| 15.0–17.5 | 3D: a wireframe becomes a jelly sufganiyah (bounce and pop) | lens-streak bloom |
| 17.5–20.6 | Typography: חג אורים שמח set as outlines on type guides, then written in gold light; readable 18.4–20.3 | whip |
| 20.6–22.5 | Mini-me conducts the build | the drop (the one bright flash) |
| 22.5–25.6 | PEAK: shockwave, the hanukkiah lights in one sweep, a light trail draws the shamrock (24.0–25.0), fly-through | zoom through the shamrock |
| 25.6–30.0 | End card (4.4 s): logo, חג אורים שמח 🕎, "I've been lighting up brands since 2007. I'd love to make your 2027 shine.", 3shamrocks.com, © line | |

Small AI note at the top all the way through: "Mini-me and scenes animated with AI (Grok Imagine). Original music."

## Music: "Light it up" (v5 cut, original)
Re-composed for 30 s at 96 BPM (about 100, still upbeat):
- A soft pad holds under the vector outline, and the hook motif opens on music box as the candle lights.
- Ma'oz Tzur's A phrase (traditional, public domain) runs over the groove from 2.5 s, and its B phrase runs lighter from 12.5 s.
- A snare-roll build starts at 20.6 s, under Mini-me.
- The drop lands on the peak at 22.5 s, with the hook on synth-brass lead.
- Bells play while the shamrock is drawn.
- Ma'oz Tzur's closing cadence resolves on the logo hit at 25.6 s.
- The hook returns softly on the end card.

Sound effects are synced to every pop, sparkle, light and letter. Mastered with `master.py` to −14 LUFS; true peak of the delivered files is in QA below. No samples I do not own; instrument sounds come from GeneralUser GS (free for commercial music).

## Files (local, not in git; .gitignore covers them)
- `3s-hanukkah-2026-v5-9x16.mp4` (1080x1920) and `3s-hanukkah-2026-v5-4x5.mp4` (1080x1350), 30.0 s, 24 fps
- `caption-linkedin.txt`: the v3 caption (no timing references; only the file names changed)
- `src/`: scene.html (edit engine), render.py, qa.py, music.py + music.wav, master.py, the v3 Grok frames
- Review copy in git: `media/3s-hanukkah-reel-v5.mp4` (the 9:16)

## Grok
No new generations. Every shot is a v3 take, now played at natural speed.

## QA
- Key stills were checked before each full render: the hook hold, every transition, the lights hold, the typography, the peak and the end card.
- Specs, both files: −14.0 LUFS, true peak −2.2 dBTP, 24 fps (the Grok clips' own rate), 1080x1920 and 1080x1350, 30.0 s, 720 frames. Frame scan: no repeated frames inside any shot and no flicker. The only brightness peaks are the planned transitions and the drop.
- Independent verifier pass 1 (fresh session): FAIL. Pace, story, peak, end card, music sync and specs passed. Must-fix: (1) 24-in-30 repeated-frame judder in every Grok shot; (2) the inked hanukkiah finished lighting under the outgoing leak; (3) no visible playful beat in the colour shot; (4) the hook still ran at v3 speed; (5) REVIEW claims that didn't match the file. Smaller: a misshapen hand in Mini-me's second shot, the AI note's contrast over his cap, the drop flash dimmer than the zooms, quiet pops, and "splashes" in the alt text.
- Fix 1: rendered at 24 fps (one source frame per reel frame); the hook became a full bar with a 0.7 s hold on the outline; the lights finish at 14.1 s and hold before the leak; the colour shot ends on the last swatch catching, with a star burst and a louder pop; zoom whites softened and the drop brightened; Mini-me's second shot moved to cleaner source frames; AI note shadow strengthened; REVIEW and alt text corrected.
- Independent verifier pass 2 (fresh session): FAIL on one item. All of fix 1 was confirmed. Still open: the "soft flare" at 10.0 and 17.5 was the same diagonal wash as the gold leak, and as bright as the zooms.
- Fix 2 (the last allowed): the flare is now a distinct lens-streak bloom (horizontal violet-white streak plus soft glow, peak frame brightness 45–93 (the higher value includes the glowing sufganiyah underneath) against 119–146 for the zooms and the drop), and the colour-shot burst is bigger.
- Independent verifier pass 3 (fresh session, after fix 2): PASS. No must-fix items. Its weakest moment: the streak at 17.5 barely shows over the bright sufganiyah, so that join plays almost like a soft cut into the dark typography frame.
