# 3Shamrocks Studio · Hanukkah 2026 · v3 "Lighting up 2027" · REVIEW
NEEDS YOUR EYES. Built from the v2 "vector to fire" base after Dave's note of Sat 5 Dec 10:12. Nothing is posted or scheduled.
Watch: https://3shamrocks.com/media/3s-hanukkah-reel-v3.mp4 (9:16 review copy)
© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.

## What changed from v2
- Every client and product mark and screen is gone: no VIBRANT, AposHealth, SH✡MER, LickPick, Trashure Hunters, FaiRent or R&K. The only brand on screen is 3Shamrocks (the logo, and the shamrock on Mini-me's shirt).
- The reel now shows what I do in general, each craft turning into Hanukkah magic in one night-blue and gold world: colour, illustration, motion, identity, 3D, typography, with Mini-me as the magician conducting it.
- A new jaw-drop peak at 10–12.3 s: the drop hits, all the hanukkiah lights catch in one sweep, a light trail draws the 3Shamrocks shamrock, and the camera flies through it into the logo.
- A new original upbeat track (funk-pop / electro-orchestral twist on Ma'oz Tzur plus a new hook motif), with a real drop on the peak.
- A sharper end line in Dave's voice: "I've been lighting up brands since 2007. I'd love to make your 2027 shine." (studio since 2007 is from `ops/clients/linkedin-profile-2026-12-01.md` and the site).

## Files (local, not in git; .gitignore covers them)
- `3s-hanukkah-2026-v3-9x16.mp4` (1080x1920) and `3s-hanukkah-2026-v3-4x5.mp4` (1080x1350), 15.0 s, 30 fps
- `caption-linkedin.txt`: Dave's voice, one emoji, AI and music note, alt text, no invented claims
- `src/`: scene.html (edit engine), render.py, qa.py, music.py + music.wav, stills3.js (the stills fed to Grok), `grok/` (the 4 new takes)
- Review copy in git: `media/3s-hanukkah-reel-v3.mp4` (the 9:16)

## Edit (120 BPM; every cut is a whip, zoom-through, light-trail leak, flash or flare, no crossfades)
| Time | Craft | Shot | Out |
|---|---|---|---|
| 0.0–2.0 | Hook | Vector candle, pen click on the anchor (0.3), real flame (0.45), wax fills in a speed ramp | zoom through the flame |
| 2.0–3.0 | Colour | A swatch palette catches fire, swatch by swatch | whip pan |
| 3.0–4.0 | Illustration | Pen-line olive branch turns to gold, the oil jug fills and splashes (ramp) | light-trail leak |
| 4.0–4.6 | Mini-me | Raises his stylus like a wand, gold sparks swirl | whip pan |
| 4.6–5.6 | Motion | A dreidel pops and spins (ramp) | whip pan |
| 5.6–6.75 | Identity | A pencil hanukkiah sketch is inked in gold (slow-down ramp), then its nine lights catch: shamash first, then the eight, left to right | flare |
| 6.75–7.65 | 3D | A wireframe mesh becomes a jelly sufganiyah (ramp) | whip pan |
| 7.65–9.0 | Typography | חג אורים שמח set as outlines on type guides, then written in gold light right to left, shimmer | light-trail leak |
| 9.0–10.0 | Mini-me | Conducts the build, push-in | flash (the drop) |
| 10.0–12.3 | PEAK | Shockwave and spark burst, the hanukkiah lights in one sweep, a light trail draws the shamrock (three heart leaves and a stem), fly-through | zoom through the shamrock |
| 12.3–15.0 | End | Logo hit, חג אורים שמח 🕎, the line, 3shamrocks.com, © line | |

Small AI note at the top all the way through: "Mini-me and scenes animated with AI (Grok Imagine). Original music."

## Grok (Dave's account, image-to-video, 720p, 6 s, zero spend)
Four new takes this round, from stills composed in code (`stills3.js`) and the Mini-me cut-out (`assets/studio/minime_nobg.png`): olive `grok-video-b6db626b…`, wireframe sufganiyah `9184d998…`, sketch to hanukkiah `68f2e172…`, Mini-me conducting `36aa3ef4…`. All are in Dave's Downloads. Only the first 2.1 s of the sketch take is used (after that Grok grew 11 candles); the nine flames are drawn in code. Kept from v2 (neutral craft shots, no marks): candle, swatches, layout grid → hanukkiah, dreidel. No older Mini-me footage. No paid button touched. Grok showed no remaining count and gave no limit warning. Side effect: images were passed to Grok through the Mac clipboard.

## Music: "Light it up" (original, written for this reel)
120 BPM in C. A new syncopated hook motif on music box and glockenspiel over the ignite, then Ma'oz Tzur's A phrase (traditional, public domain) on glockenspiel and harp over four-on-the-floor kicks, claps on 2 and 4, funk synth-slap bass and off-beat brass stabs. A snare-roll and riser build under Mini-me, the DROP at 10.0 with the hook on a bright synth-brass lead, a bell arpeggio while the shamrock is drawn, and Ma'oz Tzur's closing cadence landing on the logo hit (12.3) with brass, choir and timpani. SFX made in code: click, ignite, whooshes on every cut, pops and sparkles on each reveal, chimes on each letter of light, boom and shockwave on the drop. No samples I do not own; instrument sounds come from GeneralUser GS (free for commercial music). Sevivon was not used: its lyrics are still under copyright and its melody's origin is unclear.

## QA
- Self-check before the full render: hook frames 0.3–0.7, the typography beat (first version overflowed the width at 9:16; now two lines, fitted), the peak and the end card were looked at full size.
- Specs: −14.0 LUFS, true peak −1.5 dBTP, 30 fps, 1080x1920 and 1080x1350, 15.0 s, 450 frames each. Per-frame brightness scan: no black or strobe frames; only the planned flashes at 2.0, 10.0 and 12.3.
- Independent verifier pass 1 (fresh session): FAIL on one item. At 6.27–6.75 s the gold hanukkiah from Grok had 11 candles (a hanukkiah has 9) and did not match the 9-branch sketch. Everything else passed: hook, no client marks or screens, cuts, pace, six crafts in one world, peak, Mini-me, text, specs, music originality, caption. Its nits: the end card left the lower half empty; Mini-me's cap is cut at the top in 4:5 during the push-in (kept).
- Fix 1: the identity shot now stops at the inked 9-branch hanukkiah and its nine lights are lit in code (shamash, then left to right), with an ignite and chime for each; the end card block moved down to sit centred.
- Independent verifier pass 2 (fresh session, full re-check of the re-rendered reel): PASS. Nine branches and nine lights confirmed in both formats, flames on the candle tips, the lighting order right, no black or strobe frames, specs −14.0 LUFS and −1.5 dBTP. Nits left as they are: a whip lands on about 4 near-empty frames before the type outlines appear (7.67 s), and a sparkle can drift between the Hebrew words on the end card for a moment.
