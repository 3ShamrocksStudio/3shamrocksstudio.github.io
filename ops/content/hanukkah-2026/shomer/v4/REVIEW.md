# SH✡MER Hanukkah 2026 reel v4 (final): review (NEEDS YOUR EYES)
Built on 4 Dec 2026 from Dave's notes on v3 (16:14 and 16:31). This final version applies his v4 notes from 19:37: keep the drive-off car as it is, drop "ודני חוזר לנרות שלו", and end on a strong community message and a brand outro. It has not been posted anywhere, and nothing goes out without Dave's OK.

## Files (local only; git ignores them)
- `shomer-hanukkah-v4.mp4`: the Instagram cut, 1080x1920, 30 fps, 46.2 s, H.264 + AAC, 115 MB
- `shomer-hanukkah-v4-linkedin.mp4`: the same cut for LinkedIn, 20.9 MB
- `caption-v4.txt`: the v3 caption with a sentence about the new ending and the community line as its own paragraph
- `GROK-PROMPTS.md`: two optional Grok takes of Dani holding his phone. These are an upgrade only; v4 does not need them.
- `src/`: build.py (the compositor), overlays.py (the type), score.py (the music and sound), record_app.py (the app recording, which now includes Dani's closing screen)

## What changed from v3
0–25 s is v3 as Dave approved it. The only changes there are slightly warmer candlelight and a few small gold glints in the shamash light.

| s | beat | made from | line |
|---|---|---|---|
| 25.0–28.3 | **The arrival, with no knock and no door.** A wide high shot of the street with a lit hanukkiah in every window. The car's hood is up and Dani stands beside it with the cables; Noa is already inside. The v3 shot of the knock on the window and Noa opening the door and getting in has been removed. | Grok take 2, its wide shot (11.0–14.8 s), with a slow push-in | חמש דקות אחר כך, דני כבר שם. |
| 27.9–28.5 | The engine catches: her headlights flare, and the scene passes through that light into the next shot. | a light transition, like the v3 shamash bloom | |
| 28.3–30.4 | **Noa drives off.** (Dave accepts that it is another car model.) Her car, headlights on and red tail lights glowing, pulls out of the stone street and leaves the frame. The street then falls out of focus. | Grok take 1, a still of the street at 5.9 s. The car is cut out and moves in the comp, with drawn lights and motion blur; the street behind it was rebuilt and is only ever seen soft, and the red kerb that blurred into a still red dot was neutralised. | הרכב מניע, ונועה בדרך להדליק נרות. |
| 30.6–31.7 | **Dani's hand lifts his phone with SH✡MER on it.** Seen from his side, the real app shows Noa's pin with the ask still on it. | A free Adobe Stock green-screen hand (AdobeStock_319092471, free licence, no cost), keyed and graded to night. The real app recording is tracked onto the phone in perspective, with its glow on his thumb. | |
| 31.7–36.7 | **Push into the screen.** The phone straightens and the real screen fills the frame. At 33.6 s the ask's dashed ring and "רכב…" badge leave Noa's pin as the app stands the ask down. At 34.8 s his tap lands on ✕ and closes the green note "✓ נאמר להם שאת/ה בדרך". | A new live-app recording (him2, see below) | הבקשה נסגרת אצל כל השומרים. |
| 36.2–37.3 | Noa's gold pin blooms into a lit window on the street, with a few glints. | a light transition | |
| 36.7–40.0 | **Community.** A slow crane over the stone street, a lit hanukkiah in almost every window, at night. (This replaces the Dani-at-the-window beat, per Dave.) | Grok take 1's opening crane (0.05–2.1 s), at 0.6x speed with frame blending, graded to night, with the car kept below frame | מאחורי כל נר בחלון / יש שכן שאפשר לסמוך עליו. |
| 39.45–40.3 | The v3 light leak, sweeping right to left into the end card | as in v3 | |
| 40.0–46.2 | **Logo reveal.** A single flame lights at the badge's star, its light opens the badge outward with a bright rim, and a gold sheen crosses it as the melody lands. Then "בואו נהיה / אור אחד לשני.", "חג אורים שמח", a larger SH✡MER.APP wordmark (480 px), the not-an-emergency line, the 3Shamrocks Studio logo and the ©. | The badge and wordmark PNGs, uncropped | |

## The button (honest note)
The live app (v445) has **no helper-side "event ended" button** for the quiet ask. Dani's tap on the request is his "I'm on my way" (shown at 20.7 s). That answer makes Noa's app stand the ask down for every SHOMER who got it (`assistStandDown`). On Dani's screen, the ring and reason badge then leave her pin (`gaHandle` 'stop' → `assistClearAsking`). The reel shows exactly that. His visible tap is on the app's own ✕ (aria-label "סגור") on the green note "✓ נאמר להם שאת/ה בדרך", which is the closest real button; the touch indicator is drawn, as in v3. In the app, the stand-down comes right after his answer, so the reel compresses that time. The only "האירוע הסתיים" (event ended) button in the app is in the **SOS** responder sheet, so v4 does not use it.
App backlog suggestion: a "✓ הסתדר" button on the helper's side of the quiet ask.

## Recording (him2)
`record_app.py` has a new session called him2, recorded with the same sealed sandbox as before (no account, writes stubbed, only GETs to an allow-list). Noa's ask arrives through the app's own `gaHandle`, and Dani taps the request. The map flies to Noa, where her ring and the "רכב…" badge show. The app's own stand-down message then arrives, and he taps ✕ on the note. It was recorded at a device scale of 2.8, so the full-screen push stays sharp (1092x2364 source, shown at 0.93x). The "מאתר/ת את נועה…" notice was removed about 3 s before the app's own 7 s timeout would have removed it.

## Music
The melody is the traditional Hanukkah tune **"Ma'oz Tzur"**: the Ashkenazi melody, centuries old and public domain. It is instrumental, with nothing sung and no lyrics on screen. The notes were read from the hymnal page "Maoz Tsur Y'shuati (Rock of Ages)", marked "Jewish traditional" and "Traditional Hebrew melody" (The New Century Hymnal 1995, no. 10, page scan on hymnary.org). Hymnary.org lists the tune MAOZ TSUR as public domain, and flutetunes.com notes that the melody comes from an old German folk song that German Jews were singing by about 1450.
The arrangement is original, in D major at 72 BPM so every cut lands on a beat. It plays the sections A, B and C once:
- 0–3.3 s: an intro of nylon guitar and a soft string pad, with the candle "fwoomps"
- 3.3–16.7 s (A): felt piano, with a music-box celesta an octave up over the candles and the car
- 16.7–30 s (B): the high phrase "mat-be-ach" peaks as Dani answers. The strings carry the melody, and from the arrival on there is a soft frame drum and guitar strums.
- 30–43.3 s (C): the joyful lift. Glockenspiel bells double the melody, with a whisper of tambourine. The final cadence lands on the badge's gold sheen.
- 43.3 s on: the held D chord and the three gold bells F#–A–D

Soft bells mark the shamash bloom, the spark landing, the headlight flare, the ask closing, the window and the badge's flame. The SFX are v3's, plus new ones: the engine catches, idles and drives off to the left; a sleeve rustles as the phone comes up; a glass tap lands on ✕. There are no whooshes.
Loudness: −14.0 LUFS integrated, true peak −4.7 dBTP.

## What is real
Every app screen is the live web app, unretouched. The only things drawn are the v3 phone body (0–25 s), the touch indicator and the light effects. The hanukkiah, Noa, Dani, the street and the cars are AI footage (Grok and the Firefly opener), as in v3. The caption says so, and the IG "AI info" label should be turned on. The hand at 30.6–32.9 s is a real stock photo with a free licence.

## Brand and quality
- Type is set per BRAND.md: Frank Ruhl Libre for the lines, Heebo for the small text. The look is navy and gold. Red appears only on the app's own SOS button and the car's tail lights.
- Safe zones: all overlay text sits within y 1010–1460. During the full-screen push, the green note's text is at y about 300 and Noa's pin at y about 1025. The app's own header runs above y 250, which is app UI and not overlay text.
- Before the full render, full-size stills were viewed at 25.6, 27.0, 27.45, 28.2, 28.9, 29.5, 30.4, 31.2, 32.2, 33.1, 34.0, 34.85, 36.55, 37.4, 39.4, 40.6, 41.6, 44.5, 4.8 and 6.0 s.

## Independent verifier
Each pass was a fresh `claude -p` run with no memory of the build. It looked at every frame from 25 to 31 s, every frame within ±0.4 s of each transition, one frame per second, and full-size frames compared against the raw app recordings. The reports are in the scratchpad (v4/verifier-out-1.txt and -2.txt). Fix-loop cap: 2.

| pass | verdict | what it found | what changed |
|---|---|---|---|
| 1 | FAIL | No knock, door or entering anywhere (25–31 s). It found three problems: (1) the car that drives off is a different car on a different street from the arrival; (2) the street left behind had row streaks; (3) the window hanukkiah has red candle wax. | The street fill was redone. The plate was graded to night, and the drive-off is soft from its first frame. I tried recolouring the candle wax but reverted it, because it left artefacts; the wax is physical footage, like the cables and the tail lights. |
| 2 | **FAIL** | App screens, music (Ma'oz Tzur, note for note), loudness, safe zones, Hebrew, caption and transitions all PASS, and the streaks are fixed. Still failing: (1) even soft, the car that leaves is visibly another model (a four-door hatchback, not the two-seater), on another street with a dusk sky; (2) a faint, still red-brown dot at about (1045, 1487) from 29.0 to 30.5 s. | The cap is reached, so this stops for Dave. |

**After v4, Dave's notes (19:37):** he accepts the drive-off car as it is, so no re-shoot. The "ודני חוזר לנרות שלו" beat is replaced by the community beat and the larger brand outro above. The red kerb dot is removed and the caption gains the community line. Two more fresh verifier passes covered the changed section (35.8 s to the end, plus the dot area):

| pass | verdict | what it found | what changed |
|---|---|---|---|
| 3 | FAIL | Dot gone; the community line, outro, audio and files all PASS. It found three problems: (1) the street crane judders, because 0.6x speed by linear cross-fade alternated sharp and soft frames; (2) a flat gold flash at the map-to-street handover; (3) the caption's hashtag line starts with `#`. | (1) The slow-down is now pre-rendered with ffmpeg motion interpolation (`src/crane_slow.mp4`, `setpts=PTS/0.6,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1`). (2) The bloom is capped, with a 0.5 s dissolve. (3) An RLM now starts the hashtag line. |
| 4 | **FAIL** | (2) and (3) are fixed. All other checks PASS: the dot, the community line, the outro, audio at −14.0 LUFS and −4.7 dBTP on both files, file specs and the caption. **Still open:** the crane at 36.9–39.6 s moves unevenly, alternating about 4.1 and 2.2 px per frame with two short stalls; ffmpeg's interpolation falls back to frame blending in stretches. Sharpness no longer alternates. | Cap reached (2 attempts), so this stops for Dave. |

**Third fix (Dave's go-ahead, 4 Dec):** the street shot (36.7–40.0 s) is now one still of the same street (take1 at 0.3 s, graded to night). It has a smooth eased camera move, a slow crane down with a gentle push, and candlelight that breathes gently in the windows. Only files f5 and f6 were re-rendered; f0–f4 are byte-identical, checked by md5. The video was rejoined with `-c copy`, and the audio stream was copied unchanged.

| pass | verdict | what it found |
|---|---|---|
| 5 (35–41 s only) | street shot **PASS** | The motion is smooth and eased: 0.53 → 2.95 → 1.47 px per frame, with no alternation, stalls or jumps, and every frame is evenly sharp. There are no flat flashes (peak mean luma 97.8, in the graded light leak), no stray objects, and the line is correct and inside the safe zone. Audio has no gaps or clicks, and the LinkedIn copy matches at 43–44 dB PSNR. It flagged 35.17 s, where the green note disappears in one frame and the touch indicator shows. That is the live app's own behaviour (its ✕ removes the note instantly, with no exit animation, as pass 1 confirmed against the raw recording), plus the drawn tap indicator, in the section Dave already saw; it was left unchanged by design. It also noted that the end card sits on a softly blurred, navy-graded hanukkiah backdrop, as in v3. |

**Final status: ready for Dave's review.** All of Dave's notes are in, and the street shot passes. Both files are −14.0 LUFS with a true peak of −4.7 dBTP. Nothing has been posted.

© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
