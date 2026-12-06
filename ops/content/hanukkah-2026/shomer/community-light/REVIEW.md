# SH✡MER Hanukkah 2026 reel "community light": review (NEEDS YOUR EYES)
Built on Sun 6 Dec 2026 from Dave's brief (09:35, corrected 09:42: Hanukkah candles only, Jewish Israelis, Israeli street). For Dave's review only. It has not been posted anywhere, and nothing goes out without his OK.

## Files
- `shomer-community-light-916.mp4`: Instagram / Reels cut, 1080x1920, 24 fps, 29.6 s, H.264 + AAC
- `shomer-community-light-45-linkedin.mp4`: the same cut for LinkedIn, 1080x1350
- `caption-he.txt`: Hebrew caption (holds the AI line and the "not an emergency service" line)
- Phone copy: https://3shamrocks.com/media/shomer-community-light.mp4 (unlisted file, not linked from any page)
- Build scripts: scratchpad `cl/src/` (build.py compositor, score.py music and sound, endcard.py end-card layers)

## The line (on the end card)
- **A (used):** כשאחד מדליק, רואים אותו. כשכולם מדליקים, אף אחד לא לבד.
- B: נר אחד ברחוב חשוך מרגיש לבד. כשהשכנים מצטרפים, כל הרחוב מואר.
- C: אור קטן של אחד, אור גדול של שכונה.

No song lyric anywhere (screen, caption or sound). The music is instrumental only.

## Shot list
| s | beat | Grok take (post ID) | source window |
|---|---|---|---|
| 0.0–2.4 | Night. She stands alone at her building's entrance, a glass-box hanukkiah beside her, the makolet shutter and parked cars behind. Slow push-in. | A `15cafa99-87ac-496f-8a02-1ac0ef4b6806` | 0.20–2.60 |
| 2.4 | Short time dissolve (same framing) | | |
| 2.4–7.2 | She strikes a match, lights the shamash, then one candle. The flame lights her face. | A `15cafa99-…` | 4.10–9.86 at 1.2x |
| 7.2 | Light bloom out of her flame | | |
| 7.2–10.4 | Across the street a door opens. An Ethiopian-Israeli neighbour in a kippah steps out with a lit hanukkiah. | B `768cd88b-efa3-4592-8fe2-4ac2548290ff` | 2.60–5.80 |
| 10.4–13.4 | Close on him and his hanukkiah (4 + shamash + 4). Above him a mother and daughter hold a lit one at their window. | B `768cd88b-…` | 10.5–13.5 |
| 13.4 | Flame dissolve (his flames into theirs, same height in frame) | | |
| 13.4–16.8 | The street fills: a father in a kippah carrying his daughter, a teen in a puffer jacket, a mother in a head scarf, a boy in a kippah, all with lit hanukkiot. | C `16183754-84ca-40ca-9de9-d4eeb7d1145c` | 7.30–10.70 |
| 16.8–21.4 | Crane up from a balcony family holding hanukkiot: the pavement below lined with neighbours holding hanukkiot, stone blocks, a red-and-white kerb. | D `ea6b8cf8-9181-4b84-ac7a-d389b82b025a` | 0.30–5.82 at 1.2x |
| 21.4 | Strong light bloom | | |
| 21.4–26.0 | Her worry turns to relief and a small smile. A neighbour in a colourful head scarf puts a hand on her shoulder; they look at each other and smile. | E `6491e0a3-7d23-48b4-8347-2c5c87d562a0` | 8.0–12.6 |
| 26.0–29.6 | End card: real SH✡MER badge PNG, line A, חג אורים שמח 🕎, shomer-app.co.il, © 2026 3Shamrocks Studio | | |

Takes generated and **not used**:
- `0daf0172-a02f-426a-b0eb-183123c84ac8` (first neighbour take): his menorah had 10 candles plus a shamash; the plates had garbled letters.
- `36ee88c5-f7ba-44dc-b770-1530b38d2980` (first crowd take): "glass box" came out as tealights in clear blocks under the candles.
- `fd5d8b62-dcb1-4b9a-8f8c-c77b88a284f7` (second crowd take): a single tall candle, one 7-branch and one 8-branch menorah.
- `c4b505bc-7c0d-466c-a074-712f060fcf21` (first crane take): many single hand-held candles, a 7-branch menorah, menorahs on car roofs.
- In take C (used), the soldier's and his mother's menorahs have 8 candles and no lit shamash, so that part (3–7 s) is not used. **The off-duty soldier is only glimpsed at the frame edge at 13.4–13.8 s.** If you want him in clearly, it takes one more Grok take (the weekly Grok limit was at about 94% after this run).

## Look and sound
- Footage: Grok Imagine, 720p (704x1280), upscaled to 1080x1920. One grade over all shots: cool blue night in the shadows, candle gold in the highlights, a gentle S-curve, soft vignette, fine grain. Slow push-ins on the close shots.
- Transitions: two light blooms, a flame dissolve, a dissolve into the crane, and a bloom into the end card. No whooshes, no slideshow moves.
- Music: an original instrumental arrangement of the traditional melody "Ma'oz Tzur" (public domain), D major, 72 BPM. Felt piano alone with her; soft strings enter with the door and swell as the street fills; a warm cadence on the payoff; three bells (F#, A, D) on the badge.
- Sound: winter street air, the match strike and flare, the candle catching, a door latch and creak, his footsteps, a soft crowd murmur that rises with the crowd, a sleeve as the hand lands.
- Loudness: −14.0 LUFS integrated, true peak −4.1 dBTP (both files, measured with ffmpeg ebur128).
- 4:5 cut: the same edit, reframed per shot; the neighbour shot tilts up from his hanukkiah to the window above, and the payoff tilts down to keep the hand on her shoulder in frame.

## Honest notes
- All people, the street and the hanukkiot are AI footage. The caption says so, and the Instagram "AI info" label should be on when it is posted.
- The © line on the end card is the studio's standing IP rule. It is the only small text; it can come off if you want the card even cleaner.
- She lights the first night (shamash and one candle), while the neighbours' hanukkiot have all eight lit. It reads as the whole street adding its light to hers, but an observant viewer may notice the nights differ. Her glass box has the shamash in the middle, and she lights the candle next to it rather than the far-right one. Fixing either needs new Grok takes.
- In the wide crane, the far lights are too small to show their branches; the near ones read clearly as hanukkiot.
- Parked cars have yellow plates; at this size their characters are not readable. There is no street sign in the film, so no Hebrew in the footage can be garbled.

## Independent verifier
Each pass was a fresh `claude -p` run with no memory of the build. It read the files from disk, looked at a frame every 0.5 s (and around every transition), zoomed at native resolution to count every hanukkiah, and measured loudness. Fix-loop cap: 2.

| pass | verdict | what it found | what changed |
|---|---|---|---|
| 1 | FAIL | Blockers: (1) in the 4:5 the hand on her shoulder was cropped out; (2) in the crane (then source 1.5–8.9 s at 1.6x) the far lights read like single candles. Minor: a jump cut at 2.4 s, the neighbour's hanukkiah base cut in the 4:5, a too-soft bloom at 21.4 s, and four wrong lines in this table. | Crane now uses the closer part of the take (0.3–5.8 s at 1.2x), where the menorahs read clearly; 4:5 reframes tilt to keep the hand and the menorahs; 2.4 s is a time dissolve; stronger bloom at 21.4 s; table corrected. |
| 2 | **PASS** | All 10 checks pass. Counted 9 lights (4 + shamash + 4) at 4.0, 11.5, 13.5, 16.0 s and 4 + shamash (rest hidden) at 23–24 s; no single candles, tealights or 7-branch menorahs. −14.0 LUFS, −4.1 dBTP on both files. Minor only: the window mother is cut at the top of the 4:5 at 11 s; the two-shot at 22–23.5 s crops both faces at the edges; her night-one vs the street's eight candles; small crane menorahs; the soldier only as an olive jacket at the edge. | Nothing (cap respected; the minor points are listed for you). |


© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
