# LickPick Christmas reel · QA (5 Dec 2026)
Frame audit every 0.5 s: `_audit/contact-sheet-0.5s.jpg` (35 frames, looked at by me). Automated overflow check on stickers, captions, button and stamp at 10 key times: all inside x 24–1056 (render.js test mode log).

| Check | Result |
|---|---|
| 1 Brand tokens (stage, volt, hot, cyan, blaze; Dela Gothic One + Archivo) | PASS |
| 2 Logo is the PNG pick / logo SVG from the app's own path | PASS |
| 3 Screens are current (recorded from the live app today) | PASS |
| 4 No AI tells (no generated people, no stock) | PASS |
| 5 Text: no typos, nothing cropped (first draft cropped the hook sticker and zoomed text off the screen edge; both fixed) | PASS |
| 6 Every claim sourced (fact map in COPY.md) | PASS |
| 7 Audience fit (English, guitar culture, says "licks", never "takes") | PASS |
| 8 Unlike the other accounts (LickPick sticker world, not 3S or SH✡MER) | PASS |
| 9 Alt text written | PASS |
| 10 Sound: original, −14 LUFS, TP −4.7 dBFS, no silent gaps (RMS per 0.5 s −15 to −28 dB) | PASS |
| 3SDS: no eyebrow labels, no triads, no single accented word (removed the volt "one lick"), no numbered steps | PASS |
Independent verifier (fresh agent, file from disk): PENDING; this run could not start one. Fix-loop count: 1 of 2 used (sticker size + zoom).
