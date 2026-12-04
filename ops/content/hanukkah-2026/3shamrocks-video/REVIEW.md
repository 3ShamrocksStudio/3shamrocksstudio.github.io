# 3Shamrocks Studio · Hanukkah 2026 video · REVIEW
SUPERSEDED: Dave rejected this 34.6 s version on 4 Dec (20:45). The replacement is `v2-vector-to-fire/REVIEW.md`.
NEEDS YOUR EYES. Nothing is posted or scheduled. Dave approves every reel before it goes out.
© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.

## The idea
The shamash is the candle whose whole job is lighting the others, and that has been Dave's job for brands since 2007. Brand-new Mini-me footage made for this reel: he strikes a match in a dark studio, lights the shamash, lights the hanukkiah candle by candle, holds the flame so close it shines in his eyes, spins a dreidel and catches a sufganiyah. On every night the cut lands on a flame, and that light sweeps one real brand Dave made into a hairline gallery frame. It ends on the 3Shamrocks logo, a warm 2027 invite and חג אורים שמח.
Job: founders and marketing leads see 20 years of real brands in 34 seconds, with a face and a smile, and write to Dave about 2027.
Complements the Hebrew carousel on LinkedIn Sun 6 Dec 08:30 (that sells the 7-day sprint; this shows the work and Dave). Suggested slot: Tue 8 Dec 2026, 10:30 Israel time (not scheduled).

## Files (local, not in git)
- `3s-hanukkah-2026-4x5-linkedin.mp4`: 1080x1350, 34.6 s, LinkedIn feed
- `3s-hanukkah-2026-9x16.mp4`: 1080x1920, 34.6 s, IG Reels / Stories (all text inside y 250–1520)
- `caption-linkedin.txt`: post text in Dave's voice + alt text
- `homepage-loop/`: new 8.9 s seamless Hanukkah Mini-me loop (he holds a lit shamash candle; plays forward then back, so there is no blended seam), same framing and file set as the home page's current loop: `minime-hanukkah-loop.webm` (368x776, VP9 alpha), `-m.webm` (276x582 alpha), `-ios.mp4` (276x1164 stacked colour + alpha, like the current iOS file), `.mp4` (368x776 on black), `-poster.webp`. Not wired into index.html (that is a site change for Dave's OK). It is AI footage: show a small "Animated with AI" note if it goes on the page.
- `src/`: scene.html (edit + animation), render.py (Playwright frames → ffmpeg), music.py + melody.py + master.py (score and loudness), qa.py, fonts, artefacts, `grok/` (the 4 Grok takes and loop_build.py), music.wav

## What I saw of last year's work, and how this beats it
1. Last Hanukkah reel found: @3shamrocks.studio, 26 Dec 2024 ("Dave Markovich - Hanukkah guitar solo"): 13.7 s, one slow pastel AI shot (candles on clouds, a sufganiyah), letterboxed inside 9:16, Dave's own guitar solo, the Hebrew blessing as caption, 6 likes. No Hanukkah 2025 post was found on IG (last reel 28 Sep 2025) or in his LinkedIn video tab.
2. His other AI reels follow the same recipe: one hyper-real "satisfying" shot (e.g. Rosh Hashana 2025, honey over an apple), 10–15 s, black bars, a visible CapCut watermark, handle text on top; best result 287 plays. His 2026 LinkedIn videos are 4–6 s loops behind long Hebrew stories.
3. What worked: warm holiday mood, a personal touch (his guitar), the Hebrew blessing. What held it back: one shot and no story, no studio work, no reason to contact him, a generic AI look, no edit.
4. This one is an edit: 10 cuts on the music, Mini-me as a character doing Hanukkah things (match, shamash, candles, flame in his eyes, dreidel, sufganiyah), light-driven transitions on every cut (flash, anamorphic streak, light beam, rack focus), embers, film grain, full-frame 9:16 and 4:5, no watermark.
5. It sells: 8 real brands Dave made, who he is in one line, and a clear 2027 invite with the link. Dave's guitar can come back as a solo over the second half if he wants to record one (open item).

## Grok footage (new, made today for this reel)
Made in Dave's Grok Imagine account (image-to-video, 720p, 15 s, 9:16) from `assets/studio/minime_nobg.png` composed on a dark or green background. No upgrade or paid button touched; Grok showed no limit warning after 4 generations, and it does not display a remaining count.
| Take | Prompt in short | Used |
|---|---|---|
| g1 `grok-video-964c831c…` | strikes a match, lights the shamash, lights the candles one by one | intro, nights 2, 5, 8 |
| g2 `grok-video-3389ba5f…` | close-up, shamash candle at his face, flame reflected in his eyes, embers | nights 1, 4, 7, end card |
| g3 `grok-video-6bb2fff2…` | spins a dreidel, catches a sufganiyah | nights 3, 6 (the parts with the laptop screen and the dreidel letters are not used) |
| loop `grok-video-f4be9d3a…` | green screen, holds a lit shamash candle, idle | home-page loop only |
The 4 files are also in Dave's Downloads folder. On screen: "Mini-me scenes animated with AI (Grok Imagine)." The old Mini-me loop and idle clips are not used anywhere in this reel.

## Timeline (100 BPM, one bar = one night, a cut on every night)
| Time | Picture | Text |
|---|---|---|
| 0.0–2.4 s | Dark studio, he strikes a match (match-strike SFX), lights the shamash | "The shamash is the candle whose whole job is lighting the others." |
| 2.4–4.8 s | The shamash catches and burns | "I've been doing that job for brands since 2007." |
| 4.8–24.0 s | 8 nights × 2.4 s: light flash + streak on the cut to a new Mini-me shot, 0.7 s later the shot racks out of focus and a beam of light sweeps the night's artefact into the hairline frame | one first-person line per night (below) |
| 24.0–34.6 s | Riser and impact, streams of candlelight rise into the 3Shamrocks logo; he looks into the camera behind it, softly out of focus | "If you're building something for 2027, I'd love to help light it." / "Tell me about it at 3shamrocks.com" / "חג אורים שמח" / AI note / © line |

## Artefacts (all real, from the live site)
| Night | Artefact (source file) | Line on screen | Fact source |
|---|---|---|---|
| 1 | VIBRANT brand book cover (`assets/work/vibrant/screen-1.png`) | I designed the app and the brand for VIBRANT, a TIME Best Invention of 2023. | index.html VIBRANT card; work/healthtech.html meta |
| 2 | AposHealth brand sheet (`assets/work/aposhealth/screen-3.png`) | At AposHealth, I led the brand and product marketing. | index.html AposHealth card; work/healthtech.html meta |
| 3 | SH✡MER badge (`assets/work/shomer/badge.webp`) | I built SH✡MER, a safety app where neighbours look out for each other. | work/shomer.html meta ("citizens for citizens") |
| 4 | LickPick icon (`lickpick/app/icon-512-v5.png`) | I built LickPick to find the best licks in your jams. | work/lickpick.html meta |
| 5 | Chore Royale crest (`assets/brand-v3/chore-royale/logo-stacked.png`) | I turned family chores into a game called Chore Royale. | work/chore-royale.html meta |
| 6 | Trashure Hunters logo (`assets/work/trashure-hunters/brand/logo-th26.webp`) | I'm building Trashure Hunters, a game where kids clean up real litter. | work/trashure-hunters.html meta ("in development … clean up real litter") |
| 7 | FaiRent logo (`assets/brand-v3/fairent/logo-stacked-on-dark.png`) | FaiRent is my concept to show renters what's fair where they live. | work/fairent.html meta ("Concept and brand", "see what's fair where you live") |
| 8 | Rookie & King logo (`assets/brand-v3/rk/logo-stacked.png`) | Rookie & King is my concept for networking as a game of chess. | work/rk.html meta |
End: PNG logo `assets/studio/3shamrocks.png` (full, uncropped). Credits: nights 1–2 carry "© VIBRANT. Shown as my in-house work." / "© AposHealth. Shown as my in-house work." from the moment the artefact appears. No client names, results or numbers were invented.

## Sound
- Music: "Maoz Tzur", traditional melody (public domain). Notes from Wikipedia's transcription (en.wikipedia.org/wiki/Ma'oz_Tzur, standard version). Original cinematic arrangement by 3Shamrocks Studio: the opening "Ma-oz" as a lone echoing piano motif over a low drone; phrase A on felt piano over a pizzicato ostinato (nights 1–4); phrase B in piano octaves with strings, cello and a timpani/taiko build (nights 5–8); a riser into a low-brass impact under the logo; the closing phrases on piano, strings and choir; the 3S sting (piano C5–G5–E6 + shimmer) on the last chord.
- SFX (designed in code, all original): match strike with crackle, flame catch and sub thump on every cut, spark whoosh, end riser and impact, a quiet ember crackle bed. Grok's own audio is not used.
- Samples: GeneralUser GS (free for commercial music). No stock audio, no voice.
- Loudness (ffmpeg ebur128 on the final mp4s): see QA. Target −14 LUFS ±1, true peak ≤ −1 dBTP.

## Craft and tools
Edit, graphics and light effects composited in code (Playwright renders each frame of an HTML scene at 30 fps from the Grok frames, ffmpeg adds a vignette and fine film grain, H.264 CRF 15, AAC 256k). Adobe connector was initialised; its tools need files picked from Dave's computer, so nothing ran through it. Zero spend.
3SDS: no eyebrows, no slogan triads, no fragment headlines, no accented single word (violet-2 only on the link), no stat blocks, no pills, no middle dots, first person "I". Type: Bricolage Grotesque 700 / Instrument Sans / Heebo 800 for Hebrew. Hairline gallery frame, radius 3 px.

## QA
- Loudness, both files (ffmpeg ebur128): −14.0 LUFS integrated, true peak −1.7 dBTP. 30 fps, 34.6 s, 1080x1920 and 1080x1350.
- Independent verifiers (fresh `claude -p` sessions, no shared context), on the Grok-footage version:
  - Pass 1: FAIL. Night lines sat on Mini-me's cap for ~0.5 s after cuts; AI note missing in the first 0.9 s; loop key cut holes in the shamrock print. Also flagged the caption's "third candle this year" (invented moment, cut).
  - Fix 1: footage lowered under the text zone in both cuts, AI note from frame 0, loop re-keyed, caption line cut.
  - Pass 2: reel PASS on all 10 lines (frames, real artefacts, every claim sourced, 3SDS, bible, safe zone 271–1516 px, end card, specs, caption, craft). Loop FAIL: green screen left in the arm–torso gap after the re-key.
  - Fix 2 (loop only): hole filling now limited to non-green areas; measured over all 168 frames: max 1 opaque screen-green pixel, shamrock print solid.
  - Pass 3 (loop only): FAIL. The 1 s crossfade at the loop point blended two poses (double candle, see-through arm for ~0.7 s).
  - Fix 3 (loop only): forward-then-back loop, no blending; shirt print held solid.
  - Pass 4 (loop only): PASS. 0 leftover green pixels, print solid, no ghosting spikes, seam within normal frame-to-frame change, all 5 files decode, framing matches the current poster. Note: a faint dark-green hairline on some edges, visible only zoomed in on a dark background.
- Earlier versions (hairline hanukkiah with the old idle Mini-me) were replaced after Dave's notes of 4 Dec 16:42 and 17:19.

## NEEDS YOUR EYES
- Watch both cuts with sound and approve or comment. Nothing is posted or scheduled.
- The flame close-ups light his chin so the beard can read a little like a goatee (4.8 s, 12.0 s, 19.2 s, end card). Keep or ask for another Grok take.
- Weakest moment per the verifier: 24.3–25.4 s, a dark beat before the logo builds.
- Home-page loop: ready in `homepage-loop/`, not wired into the site. Say the word and it goes in for Hanukkah (with a small AI note).
- Optional: record a short guitar take of Maoz Tzur and it goes over nights 5–8, like your 2024 Hanukkah reel.
