# 3Shamrocks Studio · Hanukkah 2026 · v4 "Make it pop" · REVIEW
NEEDS YOUR EYES. A new, simple concept after Dave's note on v3 (Sat 5 Dec 11:02: too fast, unclear). Nothing is posted or scheduled.
Watch: https://3shamrocks.com/media/3s-hanukkah-reel-v4.mp4 (9:16 review copy)
© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.

## The idea in one line
POV: the client wants the hanukkiah to really "pop". Mini-me takes the brief literally: what he draws on his tablet pops off the screen and becomes real. The message: 3Shamrocks takes an idea off the screen and brings it to life.

## Sound-off test
Frame 1 shows the hook in big text, Hebrew first ("POV: הלקוח ביקש חנוכייה שממש קופצת מהמסך") with a small English line under it. By 3 s he is drawing a candle on the tablet. By about 6 s it pops out of the screen. A stranger gets the joke and the payoff with the sound off.

## Shot list (24.0 s; four calm shots, each 5–6 s, slow eased camera, soft 0.5 s light dissolves, no whips or flash cuts)
| Time | Shot | What happens |
|---|---|---|
| 0.0–5.3 | 1 · the brief | Cosy night studio, desk lamp, moonlit window. The hook text sits on screen from frame 1 to 3.7 s (the shot starts tilted down under the text, then eases up). He leans in and draws a candle on the tablet in one smooth stroke and adds the flame. |
| 4.8–11.3 | 2 · the pop (main WOW) | The drawn candle pushes out through the glass in a burst of sparkles, floats out in slow motion and lands on the desk as a real candle (5.8 pop, 7.5 landing); the screen is left empty. Double-take: candle, empty tablet, candle, then a big grin (10.7). |
| 10.8–15.0 | 3 · the lights | A golden hanukkiah of 8 + shamash on the desk. He sets the shamash in the centre and the lights catch one by one (12.0–14.5). |
| 14.5–20.4 | 4 · the comic beat | Same desk, same fully lit hanukkiah. He taps the tablet once more and a sufganiyah pops out (15.9). He holds it up, grins at the camera and takes a happy bite (19.5). |
| 20.0–24.0 | End card (fully built by 21.0, held 3 s) | 3Shamrocks logo, "I take ideas off the screen and bring them to life.", חג אורים שמח 🕎, "Got one for 2027? 3shamrocks.com", © line. |

Change from the brief's order: the sufganiyah gag comes after the lighting, not before. Shots 3 and 4 are one continuous Grok clip (the lighting take, extended twice), so the hanukkiah, its nine lights and the desk stay the same. Ending on the bite gives the reel a laugh right before the logo.

## Grok (Dave's account, image-to-video, 720p, zero spend)
Four storyboard stills composed in code (`src/storyboard/`: Mini-me cut-out at a desk, tablet, lamp, window, hanukkiah) were pasted into Grok Imagine. Takes used: shot 1 `grok-video-e6290e07…` (10 s); shot 2 `00a830d0…` (10 s re-take; Grok left a faint pink ghost of the candle on the right edge of the tablet screen, painted out in code with the screen's own colour); shots 3–4 `2779e8af…`, the lighting take extended twice with Grok's Extend to 29 s (pull-back, then the sufganiyah gag). Not used: the first shot 2 `1f9485a1…` (ghost second candle) and the separate sufganiyah take `4411a134…` (a different hanukkiah with a stray flying candle). All are in Dave's Downloads. One extra Extend on the lighting shot was started and is not used. Mostly played at 1.15x, which still reads as real time (the look-back in shot 2 and the catch in shot 4 run at about 1.3x). Every hanukkiah frame used was counted: 9 lights (8 + shamash). No paid button touched, and Grok showed no limit. Side effect: the stills went to Grok through the Mac clipboard.

## Music: "Make it pop" (original, written for this reel)
100 BPM in C, warm and relaxed. Ma'oz Tzur (traditional, public domain) opens on music box and pizzicato over a soft pad. A new 4-note "pop" motif (G-C-E-G on bells) lands on the pop, and the groove starts there: soft kick, claps on 2 and 4, round bass, off-beat pizzicato, the A phrase on glockenspiel and harp. Nine rising bells play as the nine lights catch. A comic bassoon "hm?" comes with the sufganiyah and a shrug, and the tune's closing run resolves on a warm C chord on the logo. SFX made in code: stylus on glass, sparkle ding, pop, boing, landing thunk, ignites, chomp. No samples I do not own; instruments come from GeneralUser GS (free for commercial music).

## Files (local, not in git; .gitignore covers them)
- `3s-hanukkah-2026-v4-9x16.mp4` (1080x1920) and `3s-hanukkah-2026-v4-4x5.mp4` (1080x1350), 24.0 s, 30 fps
- `caption-linkedin.txt`: Dave's voice, one emoji, AI and music note, alt text
- `src/`: scene.html (edit), render.py, music.py + music.wav, storyboard stills, `grok/` (the 4 takes)
- Review copy in git: `media/3s-hanukkah-reel-v4.mp4` (the 9:16)

## QA
- Storyboard check before any Grok shot: the 4 stills plus the hook text pass the "stranger, sound off, 3 seconds" test. Key frames were checked before each full render. That caught the hook covering his face (fixed with an opening tilt under the text) and the bite hidden under the end card (fixed by retiming).
- Specs: −14.0 LUFS, true peak −2.2 dBTP (re-mastered with more headroom after AAC encoding showed −1.1), 30 fps, 1080x1920 and 1080x1350, 24.0 s, 720 frames each. Per-frame brightness scan: no black frames or spikes.
- Independent verifier pass 1 (fresh session): FAIL on three items. Hook, pace, story, music, specs and caption passed. (1) A ghost second candle stood behind the landed candle at 7.5–10.9 s. (2) The end card was fully readable for only about 1.75 s. (3) In 4:5 the drawing (1–4.5 s) and the candle's landing were cut off at the bottom.
- Fix 1: (1) shot 2 re-generated in Grok with a single candle, so the screen is empty after the pop (painting the ghost out left artifacts, so it was not used). (2) The end card builds in 0.65 s from 20.0 and is fully up from 21.0 to 24.0; shot 4 is tightened so the bite still plays in full. (3) 4:5 is reframed on the tablet with a compact hook at the top, so the stroke and the landing are fully in frame.
- Independent verifier pass 2 (fresh session): FAIL. The end-card hold and the 4:5 crop passed. Still open: (1) a faint pink ghost candle remained inside the right edge of the tablet screen (7.3–10.7 s); (2) the compact 4:5 hook still crossed his eyes at 0–2.2 s; (3) the cut into the sufganiyah shot switched to a different hanukkiah showing 8 lights, with a candle flying in to make 9.
- Fix 2 (the last allowed, fix cap 2): (1) the ghost is painted out of every frame by repainting the screen's right edge with its own row colour, up to the grey bezel (checked before/after at full size); (2) the 4:5 hook is smaller and the shot starts 45 px lower, so his eyes are clear of the text from frame 1; (3) shots 3–4 are now one continuous Grok clip (Extend), so the same hanukkiah stays fully lit from the lighting to the bite. The music cues were moved to match.
- Independent verifier pass 3 (fresh session, after fix 2): FAIL on two small items. Passed: 4:5 hook (face clear), hanukkiah continuity (same 9 lights from 11.0 to 20.3 s), sound-off test, pace, story, end card (fully built 21.0, held to 24.0), specs, music, caption, no client marks.

## Open items (fix cap reached, so these come to Dave before any third round)
1. **Ghost remnant, 7.8–8.6 s, both formats.** For about 0.8 s a pale pink ghost of the candle still shows on the right edge of the tablet screen, with a small hard-edged notch where the paint-out stops. The paint-out (`src/descreen.py`) skipped those frames. It is clean from 8.75 s on. Likely fix: run the paint-out on those ~20 frames too (about 15 min plus a render).
2. **Bite sound 0.45 s early.** The chomp fires at 19.5 s, but the doughnut reaches his mouth at about 19.95 s. Fix: one line in `music.py`, then remaster and remux the audio (about 5 min, no video render).
Both are mechanical. Say the word and I'll apply them and re-verify.
