# 3Shamrocks Studio · Hanukkah 2026 · "the window, night by night" (IG @3shamrocks.studio)
© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.

One fixed camera on the brass hanukkiah from the approved v3 carousel (same scene renderer, green 3SDS flames). Each night one more candle, so the grid fills with light. Static posts, no video, published nightly by the Marketing desk scheduled task, so they post under Dave's 25 Nov grant (theme approved with the carousel). Each caption ends with one easy question that invites a comment.
Files: `feed/night-N.png` (1080x1350, IG feed) and `story/night-N.png` (1080x1920, Story; text kept inside y 250–1500). Source: `src/build.py` + `src/scene.js` (copy of the carousel renderer, canvas size and flame flicker added). Dates: https://www.hebcal.com/holidays/hanukkah-2026 (night 1 = Fri 4 Dec evening). Facts: https://3shamrocks.com/sprint/ (fact map in `../3shamrocks-studio/COPY.md`).

| Night | Post (Israel) | File |
|---|---|---|
| 2 | Sat 5 Dec 20:15 (after Shabbat) | feed/night-2.png |
| 3 | Sun 6 Dec 20:15 | feed/night-3.png |
| 4 | Mon 7 Dec 20:15 | feed/night-4.png |
| 5 | Tue 8 Dec 20:15 | feed/night-5.png |
| 6 | Wed 9 Dec 20:15 | feed/night-6.png |
| 7 | Thu 10 Dec 20:15 | feed/night-7.png |
| 8 | Fri 11 Dec 20:15 | feed/night-8.png |

## Captions (Hebrew, Dave's voice, first person)
**Night 2**
שני נרות בחלון, ו-2027 כבר מעבר לפינה...
מה אתם רוצים להדליק בשנה הבאה? מוצר חדש, ריברנד, או סוף סוף האתר שמחכה כבר שנה 😅 ספרו לי בתגובה.
חג אורים שמח,
דייב
#חנוכה #מיתוג #עיצובמותג #סטארטאפ

**Night 3**
בנר השלישי אני שואל את השאלה שפותחת אצלי כל אודיט מותג: איפה המותג שלכם נשבר?
באתר, במצגת או ברשתות? מילה אחת בתגובה מספיקה.
#חנוכה #מיתוג #אודיטמותג

**Night 4**
ארבעה נרות, וכולם באותו גוון של ירוק.
אצלכם הצבע של המותג נראה אותו דבר באתר, באפליקציה ובמצגת? כן, לא, או "לא בדקתי" 😅
#חנוכה #מיתוג #מערכתעיצוב

**Night 5**
בנר החמישי ה-AI כבר יודע איך המותג מדבר, כי מישהו כתב לו ספר חוקים.
כמה מהתוכן שלכם נכתב היום עם AI, ומי מוודא שהוא עדיין נשמע כמוכם?
#חנוכה #מיתוג #AI

**Night 6**
שישה נרות, ושפה אחת לכל נכסי ההשקה.
איזה נכס יוצא אצלכם הכי פחות "במותג"? המצגת, המודעה או הפוסט?
#חנוכה #מיתוג #השקה

**Night 7**
שבעה נרות, ושבעה ימי עבודה לספרינט מותג. היקף קבוע ותאריכים בכתב.
אם היה לכם שבוע אחד למותג, מה הייתם מתקנים ראשון?
#חנוכה #מיתוג #ספרינטמותג

**Night 8**
כל שמונת הנרות דולקים, והגיע הזמן להשיק.
משיקים משהו אחרי החג? שלחו לי הודעה, ואחזור אליכם תוך יום עבודה.
3shamrocks.com/sprint
חג אורים שמח ושבת שלום,
דייב
#חנוכה #מיתוג #סטארטאפ #ספרינטמותג

## Alt text
- Night N: "A brass hanukkiah on a windowsill at night, the shamash and N candles burning with green flames, the street's lit windows blurred behind the glass. Hebrew text: <headline + line on the image>. 3Shamrocks Studio logo."

## QA (machine + my frame check, 5 Dec 2026)
Brand tokens 3SDS-LIVE green + Adobe kit fonts (asserted loaded at render) PASS · PNG logo PASS · no AI imagery, procedural scene PASS · Hebrew RTL checked on night 2 headline crop ("ו-2027" order correct) PASS · candle count = night, lit right to left (first candle rightmost) PASS · every fact from the live Sprint page PASS · no price PASS · © on every frame PASS · posting time = Israeli IG 20:00–21:30 PASS.
Independent verifier pass: PENDING (this run had no way to start a separate verifier agent).
