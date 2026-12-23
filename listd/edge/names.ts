// Business names out of an AI answer, for the Listd guest list.
// © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
// Pure functions only (no network, no Deno APIs), so the edge function and the Node tests run the same code.
// Two sources feed it: the structured analysis call (names_a/b/c) and, when that call fails, parseNames() on the raw
// answer. Both pass through cleanNames(), which keeps only items that look like a business or professional name.

const HEB = /[א-ת]/;
// Hebrew abbreviations carry a quote mark inside the word: ד"ר, רו"ח, עו"ד, בע"מ, נדל"ן. The model may write them
// with ", ״ (gershayim) or ” and the analysis JSON sometimes cuts a name at that quote ("ד"ר איתן" comes back as "ד").
const QUOTE_IN_WORD = /([א-ת])["״“”]([א-ת])/g;
export const gershayim = (s: string) => s.replace(QUOTE_IN_WORD, "$1״$2");

// First words of advice, criteria, questions and headings, never of a business name.
const ADVICE_START = new Set([
  "האם", "מה", "מהו", "מהי", "איך", "כיצד", "למה", "מדוע", "מי", "מתי", "איפה", "היכן", "כמה", "למי", "אם",
  "כדאי", "מומלץ", "מומלצים", "חשוב", "חובה", "שימו", "שים", "בדקו", "בדוק", "בדקי", "שאלו", "שאל", "ודאו", "ודא", "הגדר",
  "הגדירו", "קרא", "קראו", "חפש", "חפשו", "השוו", "השווה", "התייעצו", "פנו", "בקשו", "בקש", "קבעו", "הכינו", "טיפ", "טיפים",
  "הסתכלו", "הסתכל", "התבוננו", "בחרו", "בחר", "וודאו", "וודא", "השתמשו", "השתמש", "היעזרו", "היכנסו", "היכנס", "כנסו", "התקשרו", "התקשר", "שוחחו", "דברו", "פתחו", "נסו", "קחו", "כתבו", "התחילו", "התמקדו", "הקפידו", "הימנעו", "זכרו", "צפו", "עיינו", "עברו", "הזמינו", "הגיעו", "הצטרפו", "פרסמו",
  "זמינות", "שקיפות", "התמחות", "טכנולוגיה", "ניסיון", "מחיר", "מחירים", "שכר", "עלות", "עלויות", "תמחור", "שירות",
  "שירותים", "המלצות", "המלצה", "ביקורות", "ביקורת", "אמינות", "מיקום", "תקשורת", "איכות", "גודל", "סוג", "תחום", "יתרונות",
  "חסרונות", "הערה", "הערות", "סיכום", "לסיכום", "שלב", "שלבים", "משרדי", "משרדים", "רופאים", "מומחים", "מומחי",
  "עורכי", "רואי", "קליניקות", "עסקים", "חברות", "אפשרויות", "אפשרות", "דוגמאות", "קבוצות", "סוכנויות", "סטודיואים", "או", "אתרי", "אתרים", "פלטפורמות",
  "שמות", "הצעת", "הצעות", "רישיון", "רישוי", "ביטוח", "אחריות", "תחום", "איזה", "איזו", "אילו", "באיזה", "ספר", "ספרו", "ספרי", "לפני", "אחרי", "הכי", "יש", "אין", "ישנם", "ישנן", "הנה", "בנוסף", "לדוגמה", "למשל", "גם", "רוב", "כל", "אני", "אתה", "את", "אתם",
  "how", "what", "why", "when", "where", "who", "which", "is", "are", "do", "does", "tip", "tips", "check", "ask", "look",
  "price", "prices", "pricing", "cost", "availability", "experience", "reviews", "location", "note", "summary",
]);
// Words that make a list item an address to the reader or a description, not a name.
const ADVICE_ANY = /(^|\s)(של[כך]ם?|שלכן|לך|לכם|עבורך|עבורכם|אצלך|למיניהם|בסגנון|בסדר גודל|או משרדים|או מרפאות|וכדומה|וכו)(?=\s|$|[.,;:!)])/;
// Advice and places to look, by their whole opening: a business may well start with one of these words, not with the phrase.
const ADVICE_PHRASE = /^(הגדר[תה]( ה?[א-ת]+)?|תיקי? ה?עבודות|כימיה( אישית)?$|תקציב|קהל ה?יעד|סגנון( ה?עיצוב| אישי)?$|(קהיל(ה|ת|ות)|קבוצ(ה|ת)) (.*\s)?(ב?(פייסבוק|וואטסאפ|טלגרם|לינקדאין)|מקומי(ת|ות)|מקצועי(ת|ות)|מעצבים|בעלי עסקים)(?=\s|$|[),])|נטוורקינג|חיפוש (ב|ממוקד)|portfolio$|networking$)/i;
// "מעצבים עצמאיים במודיעין", "מעצבי מותגים מובילים באזור": a group of people, not one business
const GROUP_OF = /(^|\s)(נוספים|נוספות|אחרים|אחרות|פרילנסרים|פרילנסריות)(?=\s|$|[),])|^[א-ת]+(ים|ות|י)\s(.*\s)?(מובילים|מובילות|עצמאיים|עצמאיות|מקומיים|מקומיות|מומלצים|מומלצות|מוכרים|מוכרות|בולטים|בולטות)(?=\s|$|[),])/;
// Sites to search in, alone or in a row ("Behance / Dribbble"): not a business the AI recommends
const PLATFORM = /^(behance|dribbble|linkedin|instagram|facebook|google|google maps|google my business|pinterest|tiktok|youtube|whatsapp|fiverr|upwork|easy|b144|wolt|tripadvisor|ביהאנס|דריבל|לינקדאין|אינסטגרם|פייסבוק|גוגל|גוגל מפות|פינטרסט|טיקטוק|יוטיוב|וואטסאפ|פייבר|איזי|דפי זהב|מידרג|טריפאדוויזור)$/i;
const onlyPlatforms = (s: string) => s.replace(/\([^)]*\)/g, " ").split(/\s*[/,&|+]\s*|\s+(?:או|and|or)\s+|\s+ו-?(?=[A-Za-zא-ת])/).map((x) => x.trim()).filter(Boolean).every((x) => PLATFORM.test(x));
const GENERIC_ONLY = /^(רופא(ת|י)? שיניים|רואה? חשבון|רואי חשבון|עורכ?י? דין|מרפאה|מרפאת שיניים|משרד|קליניקה|dentist|accountant|lawyer|clinic)$/i;

const letters = (s: string) => (s.match(/\p{L}/gu) || []).length;
// Model glitches sometimes splice Arabic, Cyrillic or Thai letters into Hebrew names; such a name is not shown as written.
export const garbled = (n: string) => (/[\u05D0-\u05EA]/.test(n) && /(?![\p{Script=Hebrew}\p{Script=Latin}])\p{L}/u.test(n)) || /[\u05D0-\u05EA][A-Za-z]|[A-Za-z][\u05D0-\u05EA]/.test(n);

// Tidy one candidate: markdown, wrapping quotes, trailing punctuation, typographic Hebrew quote marks.
export function tidy(n: string): string {
  let s = gershayim(String(n || "")).replace(/[*_#`]/g, "").replace(/\s+/g, " ").trim();
  const w = s.match(/^["“”״']([^"“”״']+)["“”״']$/);
  if (w) s = w[1].trim();
  return s.replace(/[\s:;,.–—-]+$/, "").trim();
}

// True when a list item reads as the name of a business or professional.
export function looksLikeName(n: string): boolean {
  const s = tidy(n);
  if (!s || s.length > 70) return false;
  if (garbled(s)) return false;
  if (letters(s) < 3) return false; // "ד", "רו", "-", "1." are fragments
  if (/[?？؟]/.test(s)) return false; // questions are advice
  if (/!/.test(s)) return false;
  const words = s.split(/\s+/);
  if (words.length > 9) return false; // a sentence, not a name
  const first = words[0].toLowerCase().replace(/^[("'“”״]+|[)"'“”״,.:]+$/g, "");
  if (ADVICE_START.has(first)) return false;
  // the same words behind a one-letter Hebrew prefix ("בתחום", "והמחיר")
  if (/^[בלוהכ][\u05D0-\u05EA]{3,}$/.test(first) && ADVICE_START.has(first.slice(1))) return false;
  if (ADVICE_ANY.test(s)) return false;
  if (GENERIC_ONLY.test(s)) return false;
  if (ADVICE_PHRASE.test(s) || GROUP_OF.test(s) || onlyPlatforms(s)) return false;
  // a lone Hebrew letter then a space ("ר איתן") is the tail of a name cut at its quote mark
  if (/^[א-ת]\s/.test(s)) return false;
  // unbalanced brackets mean a half-cut line
  if ((s.match(/\(/g) || []).length !== (s.match(/\)/g) || []).length) return false;
  // a sentence ending in a full stop after many words is a description
  if (words.length > 6 && /[.]$/.test(String(n).trim())) return false;
  return true;
}

// When the analysis cut a name at its quote mark ("ד" from ד"ר איתן מידן), take the full name from the answer itself.
// The search starts at `from` (just past the previous name), so the right one is found when several share ד"ר.
const flat = (a: string) => gershayim(String(a || "").replace(/\*\*/g, ""));
export function repair(n: string, answer: string, from = 0): string {
  const s = String(n || "").trim();
  if (!answer || !/^[א-ת]{1,3}$/.test(s)) return s;
  const a = flat(answer).slice(from);
  const esc = s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const m = a.match(new RegExp(`(?:^|[\\s(*•\\-])(${esc}״[א-ת][^\\n:()/,*•–—]{1,60})`));
  return m ? m[1].replace(/\s+-\s.*$/, "").trim() : s;
}

// Clean, repair, filter and de-duplicate a list of candidates.
export function cleanNames(list: string[], answer = "", max = 15): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const a = flat(answer);
  let at = 0;
  for (const raw of list) {
    let n = tidy(repair(raw, answer, at));
    // "ד"ר איתן מידן / פרופסורים למיניהם": the name is the part before the alternative
    if (!looksLikeName(n)) n = tidy(n.split(/\s\/\s|\s\(או\s/)[0]);
    // "סטודיו פיוז'ן / מעצבים עצמאיים במודיעין": keep the business, drop the group behind the slash
    const parts = n.split(/\s\/\s/);
    if (parts.length > 1 && parts.some((x) => !looksLikeName(x))) n = tidy(parts.find((x) => looksLikeName(x)) || "");
    if (!looksLikeName(n)) continue;
    const k = n.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(n);
    const i = a.indexOf(n, at);
    if (i >= 0) at = i + n.length;
    if (out.length >= max) break;
  }
  return out;
}

// Fallback when the analysis call fails: list items of the raw answer. Top-level items first; when none of them
// is a name (e.g. a list of tips with the names nested under one of them), nested items too.
export function parseNames(a: string): string[] {
  const lines = String(a || "").split("\n");
  const numbered = lines.some((l) => /^ ?\d+[.)]\s/.test(l));
  const pick = (strict: boolean) => {
    const out: string[] = [];
    for (const line of lines) {
      if (/^\s*[-*_]{3,}\s*$/.test(line)) continue;
      if (/^\s*#/.test(line)) continue; // headings are sections, not names
      if (strict && /^(\s{2,}|\t)/.test(line)) continue;
      const m = line.match(strict && numbered ? /^\s*\d+[.)]\s*(.+)$/ : /^\s*(?:\d+[.)]|[-*•])\s*(.+)$/);
      if (!m) continue;
      let n = gershayim(m[1]);
      const bold = n.match(/^["“״]?\*\*([^*]{2,80})\*\*/); // a name is bold at the start, not mid-sentence
      n = bold ? bold[1] : n.split(/[:–—]| - /)[0];
      n = n.replace(/:\s*$/, "");
      out.push(n);
    }
    return out;
  };
  const strict = cleanNames(pick(true), a);
  return strict.length ? strict : cleanNames(pick(false), a);
}
