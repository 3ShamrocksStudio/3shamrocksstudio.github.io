# SH✡MER · Hanukkah 2026 reel v2 · review (NEEDS YOUR EYES)
Built 4 Dec 2026 after Dave rejected v1 (08:51). Not posted anywhere. Dave's OK is needed before anything goes out.

## Files (untracked, ignored by git)
- `shomer-hanukkah-v2.mp4` · Instagram, 1080x1920, 30 fps, 33.5 s, H.264 + AAC, 36 MB
- `shomer-hanukkah-v2-linkedin.mp4` · LinkedIn, the same cut, 17 MB
- `caption-v2.txt` · Hebrew caption (AI note, not-emergency line, 3 hashtags)
- `src/` · record_app.py (live-app recording), overlays.py (type), build.py (scenes), score.py (music and sound)

## Story (33.5 s)
| s | beat | on screen |
|---|---|---|
| 0–5.0 | Hanukkiah in a stone window at blue hour. The shamash burns alone, then the eight lights catch one by one. | בכל חנוכייה יש נר אחד שכל התפקיד שלו הוא להדליק את האחרים. |
| 5.0–8.6 | Noa in the car that won't start. | ערב ראשון של חנוכה, והרכב לא מניע. |
| 8.6–17.2 | Her phone fills the frame: menu › עזרה לא-דחופה › "הרכב לא מניע" › בקשה שקטה לשומרים שלי › "✓ נשלחה בקשת עזרה ל-3 שומרים בקרבת מקום · בלי אזעקה". A fingertip with a gold tap ripple makes each tap. | נועה שולחת בקשה שקטה לשומרים שלה. |
| 17.2–22.2 | Dani's phone, with Dani by his hanukkiah blurred behind it. The ask arrives ("נועה · הרכב לא מניע · לא חירום", with the app's real soft cue). He taps it › "✓ נאמר להם שאת/ה בדרך", and his map flies to her pin. | דני, השכן מהבניין ממול, מקבל אותה. › לחיצה אחת, והיא יודעת שהוא בדרך. |
| 22.2–24.1 | Her phone: "✓ דני בדרך אליך". | (same line) |
| 24.1–29.1 | Dani walks up with jumper cables; they laugh by the car. | חמש דקות אחר כך, דני כבר שם. |
| 29.1–33.5 | End card: badge, "תבחרו את השמשים שלכם.", חג אורים שמח, SH✡MER.APP wordmark, disclaimer, © 3Shamrocks Studio. | כלי עזר קהילתי, לא שירות חירום. בחירום: 100 / 101 / 102 |

App on screen: 15.5 s in total (8.6–24.1).

## What is real, and what is not
- **Real:** every app screen. It is the live web app (shomer-app.co.il/shomer.html, v445), recorded on 4 Dec on an emulated iPhone (390x844 @3x) with a CDP screencast. The taps are real touch taps on the real controls, and assistAsk(), assistShow() and gaHandle() are the app's own code.
- **Sandboxed (nothing left the device):** there was no account. Every non-GET request and every host outside the app's own list was blocked; the blocked list includes a Firebase sign-up POST. The app's writers (gaWrite, fbRestWrite, push) were stubbed. "Noa", "Dani" and her three linked SHOMERs are local sandbox records, not real users. The incoming ask on Dani's phone was delivered by calling the app's own receiver (gaHandle), the same way a push delivers it.
- **Not literally in the app:** no button is labelled "אני בדרך". Dani taps the incoming request; the app confirms "נאמר להם שאת/ה בדרך" and Noa sees "דני בדרך אליך". The reel shows exactly that.
- **Drawn:** the phone body, the fingertip and the gold tap ripple. Nothing inside the screen is drawn or retouched.
- **AI footage:** the hanukkiah (Firefly opener) and the Noa/Dani scenes (Grok takes from 1 Dec). The shamash lighting is a relight of the Firefly frame: the flames are inpainted out and brought back one by one. The disclosure is in the caption, not on screen; turn on the IG "AI info" label when posting.
- **Map:** a public street grid in central Jerusalem (the same area as v1). No real person's location is shown.

## Brand and quality
- Type follows BRAND.md (reels): Frank Ruhl Libre for the lines and Heebo for small text. **This differs from the brief, which said Alef.** BRAND.md (1 Dec) says not to add Alef anywhere new.
- Navy/gold only; red appears only on the app's own SOS button. Badge and wordmark are the PNG files, uncropped.
- Safe zones: all overlay text and app text sit between y 250 and 1520. The phone fades out before the caption band.
- Sound: an original score (D major, 72 BPM, nylon guitar, felt piano, strings, choir pad, soft frame drum; GeneralUser GS samples) plus the brand sting at the end card. SFX: candle catches, a starter motor that dies, glass taps, and the app's real "assist" cue (C5 to G4 falling, rebuilt from playCue()) with a short buzz. The music ducks under the cue. −14.0 LUFS integrated, −4.5 dBFS peak.
- Self-check: one frame per second of the final file viewed, plus full-size frames at 13.8, 15.8, 19.6, 21.4, 22.9 and 31.5 s.

## Independent verifier
VERDICT_PLACEHOLDER

© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
