# 3Shamrocks Studio · Hanukkah 2026 · v6 (final round) · REVIEW
NEEDS YOUR EYES. Built from v5 after Dave's notes of Sat 22:20. v5 is untouched. Nothing is posted or scheduled.
Watch: https://3shamrocks.com/media/3s-hanukkah-reel-v6.mp4 (9:16 review copy)
© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.

## Dave's notes → what changed
1. **"Remove these tiny text lines everywhere."** The AI note and the © line are gone from every frame. Both now sit in `caption-linkedin.txt`. The only on-screen text in the whole reel is the 3Shamrocks logo and חג אורים שמח on the end card.
2. **"Just a חג אורים שמח is good enough. And logo outro professional."** The outro is only the logo and חג אורים שמח: no English line, no URL, no small print. The logo reveal is a designed moment:
   - The shamrock light trail is drawn over the hanukkiah and the camera flies through it.
   - The logo lands on the downbeat (20.625 s) with an impact, a crash and a camera shake, overshooting and settling.
   - A light sweep crosses the logo (only over the logo's own pixels).
   - חג אורים שמח is written beneath it in gold light, right to left.
   - חג אורים שמח is fully written by 21.4 s, and the finished card then holds clean to 24.0 s (2.6 s).
3. **"Music isn't good, the beat is inverted."** The track is rebuilt as an uplifting festive trance anthem of Ma'oz Tzur: 128 BPM, C major. Every sound is synthesised in code, with no samples and no sound fonts.
   - Four-on-the-floor kick on every beat. Claps on beats 2 and 4 (v5's claps landed on 1 and 3, which is what made it feel inverted). Open hats on the off-beats, and a rolling off-beat bass with a soft attack, so the kick owns the transient.
   - Supersaw chords pump to a sidechain driven by the kick.
   - Plucks carry Ma'oz Tzur in the verse, over a 16th arpeggio with a dotted-8th delay.
   - The build has a snare roll (16ths to 32nds), a riser, a white-noise sweep and the filter opening up.
   - The DROP lands on the peak (16.875 s) with the heroic supersaw lead playing Ma'oz Tzur, plus an impact and a crash.
   - The logo impact on 20.625 s resolves the lead on C.
4. **"Video speed normal."** 24.0 s in total, between v3 (15 s) and v5 (30 s). The hook is 2 bars, each craft and each Mini-me beat is 1 bar (1.875 s), the peak is 2 bars and the outro 3.4 s. Inside each moving shot the Grok clips use speed ramps on the beat: slowest at each cut and fastest mid-bar, never below 1x, so no frame repeats. Three planned holds: the vector candle opens as a still for about 0.75 s before the click (carried by the kick and the click SFX; the push-in starts at 0.95 s), the inked hanukkiah holds with a push-in while its lights catch (12.5–13.1 s), and the shamrock frame holds under the fly-through (20.0–20.6 s).
5. **"SFX, professional edit."**
   - Whooshes into every transition.
   - Impacts on the ignite, the drop and the logo.
   - Sparkles and chimes on the lights and on the letters, and a riser into the drop.
   - The dreidel's spin whirr.
   - Beat-synced cuts and a camera shake on the drop and the logo impacts.
   - Two match cuts: the zoom into the hook's flame comes out in the burning swatches, and the dreidel's spin becomes the wipe into the inked hanukkiah.
   - Transitions are varied and designed, with no crossfades: zoom-through, gold light leak, whip, violet lens streak, spin wipe, flash on the drop, and the shamrock fly-through.

## Edit (128 BPM: beat 0.469 s, bar 1.875 s = 45 frames at 24 fps; every cut on a bar's downbeat)
| Bars | Time | Shot | Out |
|---|---|---|---|
| 1–2 | 0.0–3.75 | Hook: the vector candle holds, the pen clicks, it ignites ON beat 3 (0.94) with an impact, the wax fills | zoom into the flame (match cut) |
| 3 | 3.75–5.63 | Colour: the swatch palette catches fire, the last swatch with a star burst | gold light leak |
| 4 | 5.63–7.5 | Illustration: pen lines turn to gold, the oil jug fills (sparkle) | whip |
| 5 | 7.5–9.38 | Mini-me raises his stylus like a wand, gold sparks | lens streak |
| 6 | 9.38–11.25 | Motion: the vector dreidel pops (bounce) and spins | spin wipe (match cut) |
| 7 | 11.25–13.13 | Identity: a pencil hanukkiah is inked in gold, its nine lights catch (12.5–12.9) | gold light leak |
| 8 | 13.13–15.0 | 3D: a wireframe becomes a sufganiyah (bounce and pop) | whip |
| 9 | 15.0–16.88 | Mini-me conducts the build (snare roll, riser, sweep) | flash: the DROP |
| 10–11 | 16.88–20.63 | DROP: shockwave and camera shake, the hanukkiah lights in one sweep, the shamrock is drawn in light (18.9–19.9), fly-through | zoom through the shamrock |
| 12–13 | 20.63–24.0 | Logo impact, light sweep (20.85–21.45), חג אורים שמח written in gold light (20.93–21.43), clean hold 21.4–24.0 | end |

The typography craft (חג אורים שמח in gold light) now lives in the outro rather than as a separate shot. That saves a bar and says חג אורים שמח once.

## Beat-grid check (onset detection in code: `src/beatcheck.py`)
Method: the band under 220 Hz is matched-filtered against the kick's own waveform, and hits are timed at the correlation peaks. Every hit is then compared to the 128 BPM grid, where bar 1 beat 1 = 0.000 s.
- Kick stem: `music.py` places 52 kicks (beats 0–51); the check counts beats 0–50 and finds 51 of 51; first kick at 0.0 ms; offset from the grid +0.0 ms mean, 0.0 ms max; 0 off-beat kicks.
- Delivered 9:16 and 4:5 (final mix, AAC): 50 kicks detected in each; first kick at −0.7 ms; offset −0.4 ms mean, 12.4 ms max; 0 off-beat kicks. Beats 50 and 51 fall inside the final 1 s fade-out under the logo chord, so they are not detected.
- Downbeat clarity: low-band onsets are 4.2x stronger on the beat than on the 16ths in between.
- Claps sit on beats 2 and 4 by construction (`n % 4 in (1, 3)` in `music.py`). Every scene cut sits on a bar's downbeat: 3.75, 5.625, 7.5, 9.375, 11.25, 13.125, 15.0, 16.875 and 20.625 s.

## Files (local, not in git; .gitignore covers them)
- `3s-hanukkah-2026-v6-9x16.mp4` (1080x1920) and `3s-hanukkah-2026-v6-4x5.mp4` (1080x1350), 24.0 s, 24 fps
- `caption-linkedin.txt`: updated for v6; the AI disclosure (Mini-me, scenes and music) and the © line are now in the caption
- `src/`: scene.html (edit engine), render.py, qa.py, music.py + music.wav, master.py, beatcheck.py, the Grok frames
- Review copy in git: `media/3s-hanukkah-reel-v6.mp4` (the 9:16)
- No new Grok generations. Zero spend.

## QA
- Key stills were checked before each full render. No small text on any frame in either format.
- Specs, both files: −14.1 LUFS, true peak −1.8 dBTP, 24 fps, 1080x1920 and 1080x1350, 24.0 s, 576 frames. Frame scan: no repeated frames inside any moving shot and no black frames.
- Independent verifier pass 1 (fresh session): FAIL on the outro only. Small text, beat grid, cuts on downbeats, pace, transitions, match cuts, shake, SFX, music, specs and brand all passed. Must-fix: (1) the light sweep added the whole logo a second time for 0.7 s, washing the heart pale cyan, and no band was visible; (2) the finished card held only about 1.2 s. Should-fix: the caption's AI note didn't cover the music.
- Fix 1: the sweep now adds only a narrow diagonal band, kept inside the logo's own pixels; the Hebrew is written faster (finished by 21.4 s); the reel is extended to 24.0 s (music re-rendered to match), so the finished card holds 2.6 s; the caption now says the music was also made with AI tools; REVIEW's hold and speed-ramp lines are corrected.
- Independent verifier pass 2 (fresh session, after fix 1): PASS, no must-fix items. The heart keeps its colour, a narrow band crosses the logo in about 0.4 s, and the finished card holds 2.57 s. Small text: none on any frame. Beat grid re-measured with the verifier's own code: 50 kicks, mean +0.1 ms, max 1.0 ms, none off the grid; low-band onsets 26x stronger on the beat than on the off-beat 8ths; claps 2.2x stronger on beats 2 and 4. Its text-only should-fixes (this hold line, the kick count, the caption's music wording) are applied. Its weakest moment: the still first 0.75 s; a push-in from frame 1 would make the hook stronger.
