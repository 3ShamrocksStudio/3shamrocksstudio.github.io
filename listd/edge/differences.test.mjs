// Tests for realDifference in listd/edge/match.ts. Run: node listd/edge/differences.test.mjs
// © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
// The first case is the real result of 23 Dec 2026 on the studio's own site: the right city was shown as a mistake.
import assert from "node:assert/strict";
import { realDifference as r, recQuestion as q } from "./match.ts";
const you = { business: "3Shamrocks Studio", city: "מודיעין" }, d = (field, ai_claim, site_text = "x") => ({ field, ai_claim, site_text });
const cases = [
  ["right city, page names none", false, d("city", "הממוקם במודיעין-מכבים-רעות.", "Dave Markovich, Product Design Director at 3Shamrocks Studio"), you, ""],
  ["other city", true, d("city", "הסטודיו נמצא בחיפה", "סטודיו במודיעין"), you, ""],
  ["short city name", false, d("city", "ממוקם בתל אביב-יפו", "רחוב דיזנגוף 1"), { ...you, city: 'ת"א' }, ""],
  ["city spelled with one vav", false, d("city", "בפתח תקוה", "פתח תקווה"), { ...you, city: "פתח תקווה" }, ""],
  ["same city, other street", true, d("address", "רחוב עמק זבולון 12, מודיעין", "רחוב נחל צלמון 3, מודיעין"), you, ""],
  ["same city, no street", false, d("address", "במודיעין", "רחוב נחל צלמון 3"), you, ""],
  ["same phone, written with +972", false, d("phone", "+972-3-555-0123", "03-5550123"), you, "טלפון 03-5550123"],
  ["other phone", true, d("phone", "08-5550199", "03-5550123"), you, "טלפון 03-5550123"],
  ["second phone that is on the page", false, d("phone", "08-5550199", "03-5550123"), you, "03-5550123, 08-555-0199"],
  ["phone line with no number", false, d("phone", "לא ידוע לי טלפון", "03-5550123"), you, ""],
  ["same name", false, d("name", "3Shamrocks Studio", "3Shamrocks"), you, ""],
  ["services stay as they were", true, d("services", "פיתוח משחקי וידאו", "Brand, product design"), you, ""],
];
let bad = 0;
for (const [name, want, x, y, page] of cases) { try { assert.equal(r(x, y, page), want); console.log("PASS", name); } catch { bad++; console.log("FAIL", name); } }
for (const [f, want] of [["מעצבי מותגים", "מי מעצבי מותגים מומלצים במודיעין?"], ["רופאי שיניים", "מי רופאי שיניים מומלצים במודיעין?"], ["צלמים", "מי הצלמים המומלצים במודיעין?"], ["קוסמטיקאיות", "מי הקוסמטיקאיות המומלצות במודיעין?"], ["סטודיו למיתוג", "אני מחפש סטודיו למיתוג במודיעין. על מי אתה ממליץ?"], ["חשמלאי", "אני מחפש חשמלאי במודיעין. על מי אתה ממליץ?"], ["חנות פרחים", "אני מחפש חנות פרחים במודיעין. על מי אתה ממליץ?"], ["עיצוב פנים", "אני מחפש עיצוב פנים במודיעין. על מי אתה ממליץ?"], ["עורכי דין", "מי עורכי דין מומלצים במודיעין?"]]) { const got = q(f, "מודיעין"); if (got === want) console.log("PASS question", f); else { bad++; console.log("FAIL question", f, got); } }
process.exit(bad ? 1 : 0);
