# SH✡MER Hanukkah 2026 reel v4: review (NEEDS YOUR EYES, verifier FAIL on one open point)
Built on 4 Dec 2026 from Dave's notes on v3 (16:14 and 16:31). It has not been posted anywhere, and nothing goes out without Dave's OK.

## Files (local only; git ignores them)
- `shomer-hanukkah-v4.mp4`: the Instagram cut, 1080x1920, 30 fps, 46.2 s, H.264 + AAC, 115 MB
- `shomer-hanukkah-v4-linkedin.mp4`: the same cut for LinkedIn, 20.9 MB
- `caption-v4.txt`: the v3 caption with one added sentence about the new ending
- `GROK-PROMPTS.md`: two optional Grok takes of Dani holding his phone. These are an upgrade only; v4 does not need them.
- `src/`: build.py (the compositor), overlays.py (the type), score.py (the music and sound), record_app.py (the app recording, which now includes Dani's closing screen)

## What changed from v3
0–25 s is v3 as Dave approved it. The only changes there are slightly warmer candlelight and a few small gold glints in the shamash light.

| s | beat | made from | line |
|---|---|---|---|
| 25.0–28.3 | **The arrival, with no knock and no door.** A wide high shot of the street with a lit hanukkiah in every window. The car's hood is up and Dani stands beside it with the cables; Noa is already inside. The v3 shot of the knock on the window and Noa opening the door and getting in has been removed. | Grok take 2, its wide shot (11.0–14.8 s), with a slow push-in | חמש דקות אחר כך, דני כבר שם. |
| 27.9–28.5 | The engine catches: her headlights flare, and the scene passes through that light into the next shot. | a light transition, like the v3 shamash bloom | |
| 28.3–30.4 | **Noa drives off.** Her car, headlights on and red tail lights glowing, pulls out of the stone street and leaves the frame. The street then falls out of focus. | Grok take 1, a still of the street at 5.9 s. The car is cut out and moves in the comp, with drawn lights and motion blur; the street behind it was rebuilt and is only ever seen soft. | הרכב מניע, ונועה בדרך להדליק נרות. |
| 30.6–31.7 | **Dani's hand lifts his phone with SH✡MER on it.** Seen from his side, the real app shows Noa's pin with the ask still on it. | A free Adobe Stock green-screen hand (AdobeStock_319092471, free licence, no cost), keyed and graded to night. The real app recording is tracked onto the phone in perspective, with its glow on his thumb. | |
| 31.7–36.7 | **Push into the screen.** The phone straightens and the real screen fills the frame. At 33.6 s the ask's dashed ring and "רכב…" badge leave Noa's pin as the app stands the ask down. At 34.8 s his tap lands on ✕ and closes the green note "✓ נאמר להם שאת/ה בדרך". | A new live-app recording (him2, see below) | הבקשה נסגרת אצל כל השומרים. |
| 36.2–37.3 | Noa's gold pin blooms into the candlelight at his window, with a few glints. | a light transition | |
| 36.7–40.0 | **Festive beat.** Dani is back at his window behind the lit hanukkiah. | Grok take 2 at 0.3–3.4 s, at 0.85x speed | ודני חוזר לנרות שלו. |
| 39.45–40.3 | The v3 light leak, sweeping right to left into the end card | as in v3 | |
| 40.0–46.2 | **Logo reveal.** A single flame lights at the badge's star, its light opens the badge outward with a bright rim, and a gold sheen crosses it as the melody lands. Then "בואו נהיה / אור אחד לשני.", "חג אורים שמח", SH✡MER.APP, the not-an-emergency line and the ©. | The badge and wordmark PNGs, uncropped | |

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

**Final status: FAIL, open on one point: the drive-off car.** Everything else passes. NEEDS YOUR EYES. Dave, please choose one:
1. **(Best) Run Grok prompt 1** in `GROK-PROMPTS.md` on your Mac (your existing plan, zero spend). It gives a real take of the car driving off with Dani holding his phone, and I swap it in. This is about 10 minutes of render work.
2. **Zero-spend rebuild:** cut the arrival car (the small two-seater) out of the wide shot, paint its hood closed and drive it out of that same street. It matches, but it is a heavier composite.
3. **Accept v4 as it is.** The drive-off is soft and brief, but a careful viewer can tell it is another car.

© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
