# SH✡MER · Hanukkah 2026 reel · treatment and build plan (Hebrew, 9:16, 18–20 s)
Status: BLOCKED until Tue 1 Dec 2026. Grok Imagine (Dave's existing account, the zero-spend route used for the brand film) said on 29 Nov 17:55 IL: "out of video generations, resets December 1". 1080p is not on the plan; 720p is. Never click "Increase usage" (paid).
Publish: Fri 4 Dec 2026, 11:00 IL (before 14:00; Shabbat and the first candle that evening). IG @shomer.app (needs Meta signed in) + the SHOMER.app LinkedIn page.
Bible: ops/content/ig-identity/shomer.app/BIBLE.md. Brand: shomer-app/BRAND.md. Hebrew font: Alef (live site). No fear, no crime drama, red only for SOS.

## Why this angle (CMO, 29 Nov)
On Hanukkah the hanukkiah goes in the window, facing the street, so the street can see the light (hebcal.com/holidays/hanukkah-2026). Every lit window is a neighbour at home. SH✡MER turns "the neighbour is right there" into "the neighbour knows you need a hand". One message: **מאחורי כל נר בחלון יש שכן. השנה, תדליקו גם שומר.**

Better true angle than the old brief's SOS-at-night scene: the live build (shomer-app.co.il/version.json = v442, read 29 Nov) adds a quiet, non-urgent ask to your SHOMERs with a reason ("הרכב לא מניע", "טרמפ", "סתם צריך/ה יד"), a soft tone instead of the alarm, and "אני בדרך" closes it for everyone. A car that won't start on the way to light candles with family is warm, true and fear-free. **Gate on 1 Dec:** open https://www.shomer-app.co.il/shomer.html in the recording sandbox (no backend, no account, nothing sent) and confirm the "עזרה לא-דחופה" flow with the reason "הרכב לא מניע" exists. If it does not show, fall back to plan B below.

## Shots (Grok Imagine, Video, 720p, 6 s, 9:16; 2 takes each, use 2.5–3.5 s)
Style suffix on every prompt: `Anamorphic lens, shallow depth of field, 35mm film grain, deep navy shadows with warm golden candlelight, premium cinematic commercial, realistic people, natural skin texture, no text, no logos, no phone screens visible.`
1. **Street of lights** (0.0–3.2): Early evening blue hour on a quiet Israeli residential street of Jerusalem-stone apartment buildings. In many windows facing the street, small Hanukkah menorahs with lit candles glow warm gold. Slow crane down from the windows to the street.
2. **The car** (3.2–6.2): Blue hour, the same street. A woman in her early 30s in a dark wool coat sits in a small parked hatchback, a white bakery box on the passenger seat. She turns the key, the engine does not start, she exhales and laughs at herself, resting her forehead on the steering wheel for a second. Handheld, through the side window, warm streetlight.
3. **The window** (6.2–9.2): Inside a warm Israeli living room, a man in his 50s in a knitted sweater stands by a window where a hanukkiah burns on the sill. He looks down at the phone in his hand (screen not visible), then out the window at the street, smiles, and reaches for his jacket. Slow push-in from behind the candles.
4. *(real app card, 9.2–12.0, no AI)*: the quiet ask "הרכב לא מניע" and "אני בדרך", recorded from the live web app in the sandbox, flat, inside a hairline gold frame labelled "מסך אמיתי מהאפליקציה".
5. **He arrives** (12.0–15.0): Night, the same street. The neighbour walks up to the car holding jumper cables, knocks on the window, she rolls it down and they both laugh; behind them the windows glow with hanukkiot. Tracking at eye level.
6. **Wide** (15.0–16.6): High wide shot of the street at night: dozens of windows with lit hanukkiot, the hood of the small car up, two figures by it, warm and calm. Slow forward glide.
7. **End card** (16.6–19.5, Playwright): badge blur-in, gold title "השנה, תדליקו גם שומר.", line "חג אורים שמח", small: "SH✡MER · שומרים אחד על השני", "בחירום חייגו 100 · 101 · 102". AI chip top corner on shots 1–3, 5–6: "תמונה שנוצרה ב-AI".

On-screen Hebrew (Alef 700, inside x 60–1020, y 250–1500):
- 0.3–3.0 "בחנוכה מדליקים בחלון."
- 3.4–6.0 "כדי שכל הרחוב יראה את האור."
- 6.4–9.0 "ומאחורי כל נר, יש שכן."
- 9.4–12.0 (on the app card) "בקשת עזרה שקטה לשומרים שבחרת."
- 12.3–15.0 "והוא כבר בדרך."
Plan B (if the quiet ask is not on the build): same shots 1, 3, 5, 6; shot 2 becomes "she twists her ankle on the building steps and sits down, laughing in pain"; app card = the real SOS screen; line 4 = "לחיצה אחת על SOS. השומרים שבחרת מקבלים מיקום חי."

## Finish (ffmpeg, video-making skill)
- lanczos 720→1080x1920, light unsharp, per-shot exposure trim, one grade (navy shadows, gold highlights, gentle S-curve), temporal grain, soft vignette. One encoded file per scene, same settings, crossfades inside the files, concat with `-c copy`, then sound with `-c:v copy`.
- Text and end card drawn with Playwright at 1080x1920, composited per scene.
- Draw 3 full-size frames (2.0 s, 10.5 s, 18.0 s) and look before the full render.

## Sound (bible: warm cinematic, 68–82 BPM, strings, piano, soft frame drum; oud or nylon guitar welcome)
- Original score, D major, ~72 BPM: nylon guitar arpeggio, felt piano, strings pad; a soft frame drum enters at shot 5; stop before the end card, then the account sting (low strings swell + three gold bells F#–A–D, 1.8 s).
- SFX: street air, a starter motor that coughs and dies (shot 2), a match strike and candle crackle (shot 3), knuckles on glass + window motor (shot 5), the app's soft falling tone (shot 4, not the alarm).
- Tools ready in this container: pedalboard, pyloudnorm, tinysoundfont (installed 29 Nov). Needs the GeneralUser GS v2.0.3 SoundFont (free licence) on 1 Dec.
- Targets: −14 LUFS ±1, true peak ≤ −1 dBTP.

## QA before scheduling
ig_audit.py on the mp4 + an independent verifier agent (AUDIT-GATE.md, 15 lines incl. S1–S5). AI chip on AI shots + IG "AI info" label. Dave's standing rule: he reviews reels; under the 25 Nov grant SH✡MER income marketing can go out, but the verifier gate is mandatory.

## Caption (IG @shomer.app, Hebrew)
בחנוכה מדליקים בחלון, כדי שכל הרחוב יראה את האור. ומאחורי כל נר כזה יש שכן, שבדרך כלל לא יודע שצריך אותו.

ב-SH✡MER בוחרים את השומרים שלכם: משפחה, חברים, השכן מהבניין ממול. צריכים יד? הם יודעים. בחירום, לחיצה אחת על SOS והם מקבלים את המיקום שלכם.

השנה, תדליקו גם שומר. חינם לתושבים · הקישור בביו
חג אורים שמח 🕎

SH✡MER הוא כלי עזר קהילתי, לא שירות חירום. בחירום חייגו 100 · 101 · 102.
#חנוכה #שומר #שכנים #ערבותהדדית #קהילה
