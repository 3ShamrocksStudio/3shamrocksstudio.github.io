# LickPick · Christmas 2026 reel "New guitar under the tree" · NEEDS YOUR EYES (reel: Dave's OK before posting)
© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.

File: `lickpick-christmas-2026-9x16.mp4` (1080x1920, 30 fps, 17.5 s, H.264 + AAC 48 kHz, −14 LUFS, true peak −4.7 dBFS). Cover: `cover-1080x1920.png`.
Review link (phone): https://3shamrocks.com/media/lickpick-christmas-2026-9x16.mp4
Account: IG @lickpick.app (not signed in on the Mac; see blocker). Audience: guitar players worldwide, English, Christmas run-up.
Publish: after Dave's OK and IG sign-in. Best slot Thu 17 Dec 17:00 Israel (US morning), repeat as a Story Thu 24 Dec 17:00.

## What it shows (one message: you'll film lots of jams; LickPick finds the one worth keeping)
- 0.0 s hook: string lights (each bulb is the LickPick pick, in the amp colours) snap on; sticker "New guitar under the tree?"
- 1.8 s: camera-roll tiles flood in on the beat; sticker "Now your camera roll is all jams." Audio: the flubbed run from the jam.
- 3.7 s: amp-band wipe.
- 4.1–13.7 s: the real app (3shamrocks.com/lickpick/app/, recorded 5 Dec 2026 in Chromium at 390x844): Add jams, "Listening to 1 jam…", "1 needs your ears" with ★ 0:12, A minor, 108 BPM, the waveform with Lick A, the Lick A card "0:12, 0:16 → 0:28". KEEP stamp + "LickPick picks your best lick." Audio: the exact lick the app picked.
- 13.7 s end card: logo, "Record every jam this Christmas.", Comment LICK, "Founding testers get Pro free, for life.", Closed beta, Android + Chrome, © line.

## Caption (EN)
Santa brought the guitar. You brought hours of noodling 🎸

LickPick listens to the whole jam and finds the lick worth keeping. This one: 34 seconds of jam in, a 12-second lick out.

Comment LICK to be a founding tester (Pro free, for life). Android + Chrome.

#guitar #guitarist #newguitar #christmasguitar #guitarpractice #licks #homestudio

Alt text: Animated reel. Christmas string lights shaped like guitar picks switch on over a dark stage; a yellow sticker asks "New guitar under the tree?". Camera-roll tiles of jam videos fill the screen. Then the real LickPick app: a jam is added, LickPick listens, marks it with a star at 0:12 in A minor at 108 BPM, and shows Lick A from 0:16 to 0:28. A check-mark stamp lands, then the LickPick end card asks viewers to comment LICK.

## Fact map
| Claim | Source |
|---|---|
| "LickPick picks your best lick" | lickpick/index.html, BRAND-NOTES (landing hero) |
| Comment LICK, founding testers, Pro free for life | lickpick/beta.html l.61, l.85 |
| Android + Chrome, closed beta | lickpick/beta.html l.90, l.96 |
| 34 s jam, Lick A 0:16 → 0:28 (12 s), A minor, 108 BPM | the live app's own output on the test jam (src/flow5.js, screens/) |
| "Free" in the app header | live app screen |
The test jam is an original synthesised track (src/jam.py, GeneralUser GS soundfont); the app ran on it unmodified. No stock footage, no AI imagery, no copyrighted music.

## Build
`src/`: `reel.html` (scene + timing), `render.js` (frames), `mix.py` (sound; needs the GeneralUser GS v2.0.3 .sf2 path), `jam.py` (test jam), `flow5.js` (records the live app screens), `screens/` (the recorded screens), tokens and fonts copied 1:1 from the Keepers v2 kit.
