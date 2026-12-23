// Tests for listd/edge/names.ts (business names out of AI answers). Run: node listd/edge/names.test.mjs
// © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
// The first two cases are real Gemini output from 3 Dec 2026 (bshcpa.co.il, smile4life.co.il) that showed wrong names.
import assert from "node:assert/strict";
import { cleanNames, looksLikeName, parseNames, repair } from "./names.ts";

let pass = 0, fail = 0;
const t = (name, fn) => {
  try { fn(); pass++; console.log("PASS", name); } catch (e) { fail++; console.log("FAIL", name, "\n ", e.message); }
};
const G = "״"; // gershayim
const noneOf = (got, bad) => bad.forEach((b) => assert.ok(!got.some((g) => g.includes(b)), `"${b}" should not be a name; got ${JSON.stringify(got)}`));

// ---------- 1. accountant, Tel Aviv (bshcpa.co.il): advice bullets were listed as businesses ----------
const ACC = `בחירת רואה חשבון בתל אביב תלויה מאוד בסוג העסק שלך (עוסק מורשה, חברה בע"מ, פרילנסר, סטארט-אפ) ובתקציב.

### משרדים מובילים ומומלצים בתל אביב (לפי סקירות והמלצות עסקיות):

1. **משרד רו"ח זiv מנור (או משרדים בסדר גודל דומה המתמחים בטק וסטארט-אפים):**
   * **למי מתאים:** חברות סטארט-אפ, יזמים, חברות טכנולוגיה ולקוחות גלובליים.
   * **יתרונות:** התמחות במיסוי בינלאומי, גיוסי הון ועבודה מול משקיעים זרים.

2. **משרדי בוטיק לעוסקים מורשים, חברות קטנות ופ-לאנסרים:**
   * בתל אביב יש עשרות רואי חשבון מעולים שמתמחים בעצמאיים (מעצבים, מפתחים, אנשי שיווק, בעלי חנויות אונליין).
   * **שמות בולטים שעולים הרבה בהמלצות קהילתיות (כמו בפייסבוק):**
     * **משרד רו"ח ליאת פלג** (מתמחה בעצמאיים ועסקים קטנים, שירות בגובה העיניים).
     * **משרד רו"ח גיא גינת** (מתמחה בחברות ונותנים שירות לעסקים דיגיטליים).
     * **משרד רו"ח אהרון אליהו** (מוכר בתחום הנדל"ן ועסקים קטנים-בינוניים).
     * *(הערה: תחום רואי החשבון דינמי מאוד, ולכן מומלץ תמיד לבדוק קבוצות פייסבוק מקומיות כמו "זה לזה תל אביב").*

---

### איך לבחור רואה חשבון בתל אביב? (4 שאלות שחובה לשאול)

1. **מה הגודל והניסיון של המשרד מול הסוג שלך?**
   אם אתה עוסק מורשה קטן, חבל לשכור משרד ענק שגובה ריטיינר גבוה.
2. **האם יש להם התמחות דיגיטלית?**
   בתל אביב רוב העסקים עובדים עם מערכות דיגיטליות.
3. **זמינות ושירות לקוחות:**
   זה אולי הקריטריון החשוב ביותר.
4. **שקיפות במחיר:**
   ודאי שאתה יודע בדיוק מה הריטיינר החודשי כולל.

### איך ממשיכים מכאן?
כדי שאוכל להמליץ לך על מישהו ספציפי יותר, **ספר לי:**
* איזה סוג עסק יש לך (עוסק פטור, מורשה, חברה בע"מ)?
* באיזה תחום אתה עוסק (הייטק, מסחר, נותן שירותים, נדל"ן)?`;
// What the analysis call actually returned for answer A and B that day:
const ACC_AN_A = ["משרדי בוטיק לעוסקים מורשים, חברות קטנות ופ-לאנסרים", "מה הגודל והניסיון של המשרד מול הסוג שלך?", "האם יש להם התמחות דיגיטלית?", "זמינות ושירות לקוחות", "שקיפות במחיר"];
const ACC_AN_B = ["התמחות בתחום שלך", "טכנולוגיה", "זמינות ותקשורת", "שכר טרחה"];
const ACC_BAD = ["האם יש להם", "מה הגודל", "זמינות", "שקיפות", "משרדי בוטיק", "התמחות", "טכנולוגיה", "שכר טרחה", "למי מתאים", "יתרונות", "איזה סוג", "באיזה תחום", "שמות בולטים", "הערה"];

t("accountant: analysis advice bullets are all rejected", () => {
  assert.deepEqual(cleanNames(ACC_AN_A, ACC), []);
  assert.deepEqual(cleanNames(ACC_AN_B, ""), []);
});
t("accountant: fallback parser finds the nested real names, no advice", () => {
  const got = parseNames(ACC);
  noneOf(got, ACC_BAD);
  for (const n of ["ליאת פלג", "גיא גינת", "אהרון אליהו"]) assert.ok(got.some((g) => g.includes(n)), `missing ${n}: ${JSON.stringify(got)}`);
  assert.ok(got.every((g) => !g.includes('"')), "abbreviations use gershayim");
});
t("accountant: real names from answer C pass unchanged", () => {
  const c = ['משרד רו"ח זיו קאסל', "פלג בקר רואי חשבון", "שגיא שביט - משרד רואה חשבון", "א. ברזל ושות' - רואי חשבון", "מורן צור - רואת חשבון (ויועצת מס)"];
  assert.equal(cleanNames(c, "").length, 5);
  assert.equal(cleanNames(c, "")[0], `משרד רו${G}ח זיו קאסל`);
});

// ---------- 2. dentist, Tel Aviv (smile4life.co.il): a name cut to "ד" at the quote in ד"ר ----------
const DEN = `בחירת רופא שיניים בתל אביב היא עניין אינדיבידואלי.

### 1. מרפאות מומחים רב-תחומיות מובילות
* **מרפאת Dr. Smile (דוקטור סמייל):** מרפאה מוכרת מאוד בתל אביב המספקת את כל השירותים תחת קורת גג אחת.
* **מרפאות שDr. Ronen Gabay או דוחיות בסגנון:** שווה לבדוק מרפאות בוטיק.

### 2. כירורגיה והשתלות שיניים (מומחים)
* **ד"ר איתן מידן / פרופסורים למיניהם:** בתחום ההשתלות והכירורגיה חשוב ללכת אך ורק ל**מומחה לפריודונטיה**.

### 3. יישור שיניים (אורתודונטים)
* בתחום זה מומלץ לחפש אך ורק **מומחה ליישור שיניים ואורתודונטיה**.

---

### איך למצוא את הרופא המתאים לך ביותר? (טיפים לבחירה)

1. **הגדר את הצורך שלך:** האם אתה צריך בדיקה שגרתית וסתימות?
2. **בדוק באתר משרד הבריאות:** ודא שלרופא יש רישיון ישראלי תקף.
3. **קרא ביקורות אמיתיות:** חפש בגוגל (Google Maps).
4. **שקיפות מחירים:** מרפאות טובות יתנו לך תוכנית טיפול מסודרת.`;
t('dentist: the "ד" fragment is repaired from the answer, never shown as "ד"', () => {
  const got = cleanNames(["מרפאת Dr. Smile (דוקטור סמייל)", "ד"], DEN);
  assert.ok(!got.includes("ד"), JSON.stringify(got));
  assert.deepEqual(got, ["מרפאת Dr. Smile (דוקטור סמייל)", `ד${G}ר איתן מידן`]);
});
t("dentist: a fragment with no source in the answer is dropped", () => {
  assert.deepEqual(cleanNames(["ד", "ר איתן מידן", "עו", 'ד"'], ""), []);
});
t("dentist: quotes inside names never split them", () => {
  const b = ['ד"ר יואב גרוס / ד"ר טל קליימן', 'ד"ר שמעון זינגר וצוות המרפאה', "מרפאות כללית סמייל / מכבי דנט", "Flash Dental"];
  const got = cleanNames(b, "");
  assert.equal(got.length, 4, JSON.stringify(got));
  assert.equal(got[0], `ד${G}ר יואב גרוס / ד${G}ר טל קליימן`);
});
t("dentist: fallback parser keeps names, drops the tips list", () => {
  const got = parseNames(DEN);
  noneOf(got, ["הגדר את", "בדוק באתר", "קרא ביקורות", "שקיפות", "בתחום זה", "מרפאות שDr"]);
  assert.ok(got.includes("מרפאת Dr. Smile (דוקטור סמייל)"), JSON.stringify(got));
  assert.ok(got.some((g) => g.startsWith(`ד${G}ר איתן מידן`)), JSON.stringify(got));
});
t("repair picks the occurrence after the previous name", () => {
  const a = 'ראשון: **ד"ר אבי כהן** ושני: **ד"ר דנה לוי**';
  assert.equal(repair("ד", a, a.indexOf("ושני")), `ד${G}ר דנה לוי`);
});

// ---------- 3. lawyer, Haifa: names with עו"ד and בע"מ, then a tips list ----------
const LAW = `הנה כמה משרדי עורכי דין מוכרים בחיפה בתחום דיני משפחה:

1. **משרד עו"ד רונית לוי ושות'** – מתמחה בגירושין והסכמי ממון, עם ניסיון של שנים רבות.
2. **אבירם, כהן ושות' עורכי דין** – משרד ותיק בחיפה עם מחלקת משפחה וירושות.
3. **עו"ד מיכאל ברק** – גישור והסכמים, מוכר בעיקר בקריות.
4. **גולד-שפירא משרד עורכי דין בע"מ** – ליטיגציה וירושות.

**טיפים לבחירה:**
- **בדקו ניסיון בתחום הספציפי:** דיני משפחה הם תחום רגיש.
- **שאלו על שכר הטרחה מראש:** חלק עובדים בריטיינר וחלק בתשלום לפי שעה.
- **האם עורך הדין זמין לשיחה?** זמינות חשובה בתיקים כאלה.`;
t("lawyer: four names with abbreviations, no tips", () => {
  const got = parseNames(LAW);
  assert.deepEqual(got, [`משרד עו${G}ד רונית לוי ושות'`, "אבירם, כהן ושות' עורכי דין", `עו${G}ד מיכאל ברק`, `גולד-שפירא משרד עורכי דין בע${G}מ`]);
});
t("lawyer: analysis list with a tip and a question mixed in", () => {
  const got = cleanNames(['משרד עו"ד רונית לוי ושות\'', "בדקו ניסיון בתחום הספציפי", "האם עורך הדין זמין לשיחה?", 'עו"ד מיכאל ברק'], LAW);
  assert.deepEqual(got, [`משרד עו${G}ד רונית לוי ושות'`, `עו${G}ד מיכאל ברק`]);
});

// ---------- 4. electrician, Rishon LeZion: no names at all, only advice ----------
const ELEC = `אין לי מידע עדכני על חשמלאים ספציפיים בראשון לציון, אבל הנה כמה דברים שכדאי לבדוק:

1. **רישיון חשמלאי בתוקף** – בקשו לראות את הרישיון ממשרד העבודה.
2. **ביקורות בגוגל ובאתרי המלצות** – למשל באתר "מידרג".
3. **הצעת מחיר בכתב** – לפני תחילת העבודה.
4. **זמינות לקריאות דחופות?** – חשוב במיוחד בתקלות.
5. **כדאי לשאול שכנים בקבוצת הפייסבוק של השכונה.**`;
t("electrician: an advice-only answer yields no names", () => {
  const got = parseNames(ELEC);
  noneOf(got, ["ביקורות", "זמינות", "כדאי", "הצעת מחיר"]);
  assert.ok(got.length <= 1, JSON.stringify(got)); // "רישיון חשמלאי בתוקף" is the only borderline item
});
t("electrician: an analysis list of tips is emptied", () => {
  assert.deepEqual(cleanNames(["ביקורות בגוגל ובאתרי המלצות", "זמינות לקריאות דחופות?", "כדאי לשאול שכנים בקבוצת הפייסבוק של השכונה"], ELEC), []);
});

// ---------- 5. physiotherapist, Modi'in: bullets with names in plain text, quoted brand ----------
const PHYSIO = `מי פיזיותרפיסטים מומלצים במודיעין? הנה כמה שמות שעולים בהמלצות:

* "פיזיו פלוס מודיעין" – קליניקה פרטית בעזריאלי מודיעין.
* ד"ר נועה אדלר, פיזיותרפיסטית – מתמחה בכאבי גב ופציעות ספורט.
* מכון "תנועה נכונה" – שיקום אחרי ניתוחים.
* מכבי שירותי בריאות, מכון הפיזיותרפיה במודיעין.

חשוב: לפני שבוחרים, בדקו אם המטפל עובד עם הביטוח המשלים שלכם.`;
t("physio: plain bullets, quoted brand and ד\"ר name are kept whole", () => {
  const got = parseNames(PHYSIO);
  assert.equal(got[0], "פיזיו פלוס מודיעין");
  assert.equal(got[1], `ד${G}ר נועה אדלר, פיזיותרפיסטית`);
  assert.ok(got.some((g) => g.includes("תנועה נכונה")), JSON.stringify(got));
  noneOf(got, ["חשוב", "בדקו"]);
});

// ---------- 6. the studio's own check, 23 Dec 2026: advice, groups and sites to search in were shown as businesses ----------
t("advice, groups of people and platforms are not businesses", () => {
  for (const no of ["הסתכלו על תיק העבודות (Portfolio)", "בחרו מעצב מקומי", "התקשרו לשלושה סטודיואים", "הגדרת תקציב וצורך", "תיק עבודות (Portfolio)", "תיק העבודות", "כימיה", "כימיה אישית", "קהל יעד", "קהילות פייסבוק מקומיות", "קבוצת וואטסאפ מקומית", "קבוצות פייסבוק", "קהילה מקצועית", "Behance / Dribbble", "LinkedIn", "Instagram / Behance", "פייסבוק ואינסטגרם", "מעצבי מותגים מובילים באזור (מודיעין והשפלה)", "מעצבים פרילנסרים מוכרים במודיעין", "סטודיוos אחרים", "מורן רเกס"]) assert.ok(!looksLikeName(no), no);
  for (const ok of ["סטודיו לירן מור (Liran Mor Studio)", "קרן שפירא", "דנה בר-און", "סטודיו ג'ינג'ר (Ginger)", "כימיה סטודיו למיתוג", "סגנון שיער", "תיק תק משלוחים", "Google Israel Consulting", "בית קפה גוגל", "Easy Dental", "משרד עורכי דין לוי ואחרים", "פרחי הגליל", "קבוצת לוי", "קבוצת אלון נדל\"ן", "קהילת הצילום"]) assert.ok(looksLikeName(ok), ok);
  assert.deepEqual(cleanNames(["סטודיו פיוז'ן / מעצבים עצמאיים במודיעין"]), ["סטודיו פיוז'ן"]);
});

// ---------- looksLikeName unit rules ----------
t("looksLikeName rules", () => {
  for (const ok of ["Flash Dental", `ד"ר לב ארי רונן`, "פלג בקר רואי חשבון", "SmileTLV", "א. ברזל ושות'"]) assert.ok(looksLikeName(ok), ok);
  for (const no of ["ד", "רו", "האם יש להם התמחות דיגיטלית?", "שקיפות במחיר", "התמחות בתחום שלך", "רופא שיניים", "-", "Tips for choosing", "בתל אביב יש עשרות רואי חשבון מעולים שמתמחים בעצמאיים ובחברות קטנות ובינוניות"]) assert.ok(!looksLikeName(no), no);
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
