// The Guest List Method™ (Listd scoring method v1, 1 Dec 2026).
// © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
// Pure functions only (no network, no Deno APIs), so the same code runs in the edge function and in local tests.
// The method itself is documented in ops/brain/LISTD-METHOD.md (internal). Weights stay server-side: they are never
// sent to the browser.
// deno-lint-ignore-file no-explicit-any
import { mentionedIn, norm } from "./match.ts";

export const METHOD_V = "glm-1";
export type Status = "pass" | "should" | "must" | "na";
export type Check = { id: string; title: string; status: Status; credit: number; summary: string; evidence: string[]; fix: string };

// Weights live in the database (mamlitz_config key 'glm_weights', service role only), never in this public repo.
// The edge function loads them with setWeights() before scoring. Without them every signal weighs the same.
export const SIGNALS = ["list", "knows", "facts", "bots", "index", "schema", "nap", "hebrew", "proof", "share"];
let WEIGHTS: Record<string, number> = Object.fromEntries(SIGNALS.map((k) => [k, 10]));
export function setWeights(w: unknown): boolean {
  if (!w || typeof w !== "object") return false;
  const o = w as Record<string, unknown>;
  if (!SIGNALS.every((k) => typeof o[k] === "number" && (o[k] as number) >= 0 && (o[k] as number) <= 100)) return false;
  WEIGHTS = Object.fromEntries(SIGNALS.map((k) => [k, o[k] as number]));
  return true;
}
export const TITLES: Record<string, string> = {
  list: "ברשימה של ה-AI",
  knows: "ה-AI מכיר אתכם בשם",
  facts: "ה-AI אומר עליכם פרטים נכונים",
  bots: "הבוטים של ה-AI יכולים להיכנס",
  index: "דף הבית פתוח לחיפוש",
  schema: "כרטיס עסק בקוד של האתר",
  nap: "שם, טלפון ועיר כתובים בדף",
  hebrew: "טקסט ברור בעברית",
  proof: "ביקורות ופרופילים",
  share: "תצוגה כשמשתפים את האתר",
};
const credit = (s: Status) => (s === "pass" ? 1 : s === "should" ? 0.5 : 0);
const cut = (s: string, n = 140) => {
  s = String(s || "").replace(/\s+/g, " ").trim();
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
};
const mk = (id: string, status: Status, summary: string, evidence: string[], fix: string, c?: number): Check => ({
  id,
  title: TITLES[id],
  status,
  credit: status === "na" ? 0 : Math.max(0, Math.min(1, c ?? credit(status))),
  summary,
  evidence: evidence.filter(Boolean).map((e) => cut(e, 600)).slice(0, 12),
  fix,
});

// ---------------------------------------------------------------- HTML helpers
export function decodeEntities(s: string) {
  return s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, d) => { const n = +d; return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : " "; })
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => { const n = parseInt(h, 16); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : " "; });
}
function attr(tag: string, name: string): string | null {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return m ? decodeEntities(m[2] ?? m[3] ?? m[4] ?? "").trim() : null;
}
function metaContent(html: string, key: string, by = "name"): string | null {
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const t = m[0];
    const k = attr(t, by);
    if (k && k.toLowerCase() === key.toLowerCase()) return attr(t, "content");
  }
  return null;
}
export function visibleText(html: string) {
  return decodeEntities(
    html.replace(/<(script|style|noscript|svg|template|iframe|head)\b[\s\S]*?<\/\1>/gi, " ").replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<br\s*\/?>|<\/(p|div|li|h[1-6]|section|tr|td|a|span|button)>/gi, " \n").replace(/<[^>]+>/g, " "),
  ).replace(/[ \t ]+/g, " ").replace(/\s*\n\s*/g, "\n").replace(/\n{2,}/g, "\n").trim();
}
function snippet(text: string, needle: string, r = 50) {
  const i = text.indexOf(needle);
  if (i < 0) return "";
  return "…" + text.slice(Math.max(0, i - r), i + needle.length + r).replace(/\s+/g, " ").trim() + "…";
}
const hebShare = (t: string) => {
  const heb = (t.match(/[א-ת]/g) || []).length, lat = (t.match(/[A-Za-z]/g) || []).length;
  return heb + lat ? heb / (heb + lat) : 0;
};

// Israeli phone numbers: landline 02-09, mobile 05x, 07x, +972, and *1234 star numbers.
const PHONE_RX = /(?:\+?972[-\s.]?|\b0)(?:5\d|7\d|[23489])[-\s.]?\d{3}[-\s.]?\d{4}\b|\*\d{4}\b|\b1-?[78]00-?\d{2,3}-?\d{3,4}\b/g;
export function normPhone(p: string) {
  let d = p.replace(/[^\d*]/g, "");
  if (d.startsWith("972")) d = "0" + d.slice(3);
  return d;
}

// ---------------------------------------------------------------- robots.txt (RFC 9309)
type Group = { agents: string[]; rules: { allow: boolean; path: string }[]; raw: string[] };
export function parseRobots(txt: string): { groups: Group[]; signals: string[]; cloudflare: boolean } {
  const groups: Group[] = [];
  const signals: string[] = [];
  let cur: Group | null = null, lastWasAgent = false;
  for (const line0 of txt.split(/\r?\n/)) {
    const line = line0.replace(/#.*$/, "").trim();
    if (!line) continue;
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const key = m[1].toLowerCase(), val = m[2].trim();
    if (key === "user-agent") {
      if (!cur || !lastWasAgent) { cur = { agents: [], rules: [], raw: [] }; groups.push(cur); }
      cur.agents.push(val.toLowerCase());
      cur.raw.push(`User-agent: ${val}`);
      lastWasAgent = true;
    } else if ((key === "allow" || key === "disallow") && cur) {
      cur.rules.push({ allow: key === "allow", path: val });
      if (cur.raw.length < 10) cur.raw.push(`${key === "allow" ? "Allow" : "Disallow"}: ${val}`);
      lastWasAgent = false;
    } else if (key === "content-signal") {
      signals.push(`Content-Signal: ${val}`);
      lastWasAgent = false;
    } else lastWasAgent = false;
  }
  return { groups, signals, cloudflare: /BEGIN Cloudflare Managed/i.test(txt) || signals.length > 0 };
}
function ruleMatches(pattern: string, path: string): boolean {
  const re = new RegExp("^" + pattern.replace(/[.+?^{}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$|\$$/, "$"));
  return re.test(path);
}
// Is `path` allowed for product token `ua`? Groups naming the token win over "*". Longest match wins, ties allow.
export function robotsAllows(r: { groups: Group[] }, ua: string, path = "/"): { allowed: boolean; group: Group | null } {
  const t = ua.toLowerCase();
  let gs = r.groups.filter((g) => g.agents.includes(t));
  if (!gs.length) gs = r.groups.filter((g) => g.agents.includes("*"));
  if (!gs.length) return { allowed: true, group: null };
  let best: { allow: boolean; len: number } | null = null;
  for (const g of gs) {
    for (const rule of g.rules) {
      if (!rule.path) continue; // empty Disallow = allow all
      if (!ruleMatches(rule.path, path)) continue;
      const len = rule.path.length;
      if (!best || len > best.len || (len === best.len && rule.allow)) best = { allow: rule.allow, len };
    }
  }
  return { allowed: best ? best.allow : true, group: gs[0] };
}

// Current bot names, checked 1 Dec 2026 against each vendor's own docs (see LISTD-METHOD.md).
export const BOTS: { ua: string; who: string; role: "search" | "user" | "train" }[] = [
  { ua: "OAI-SearchBot", who: "ChatGPT, חיפוש", role: "search" },
  { ua: "ChatGPT-User", who: "ChatGPT, כשמשתמש שואל", role: "user" },
  { ua: "GPTBot", who: "OpenAI, אימון מודלים", role: "train" },
  { ua: "Google-Extended", who: "Gemini, אימון ו-grounding", role: "train" },
  { ua: "Googlebot", who: "Google, חיפוש ו-AI Overviews", role: "search" },
  { ua: "Bingbot", who: "Bing ו-Copilot", role: "search" },
  { ua: "PerplexityBot", who: "Perplexity, חיפוש", role: "search" },
  { ua: "ClaudeBot", who: "Claude, אימון מודלים", role: "train" },
  { ua: "Claude-SearchBot", who: "Claude, חיפוש", role: "search" },
  { ua: "Claude-User", who: "Claude, כשמשתמש שואל", role: "user" },
];

// ---------------------------------------------------------------- site checks
export type SiteInput = {
  business: string;
  city: string;
  field: string;
  finalUrl: string;
  status: number; // homepage HTTP status (0 = not fetched)
  html: string;
  headers: Record<string, string>;
  robots: { status: number; text: string } | null; // null = robots.txt could not be fetched
  fetchError?: string; // why the homepage was not read
};

export function checkBots(s: SiteInput): Check {
  const rb = s.robots;
  if (!rb) return mk("bots", "na", "לא הצלחתי לקרוא את robots.txt", [], "");
  const host = (() => { try { return new URL(s.finalUrl).origin; } catch { return ""; } })();
  if (rb.status === 404 || rb.status === 410 || (rb.status >= 200 && rb.status < 300 && /<html/i.test(rb.text.slice(0, 500)))) {
    return mk("bots", "pass", "אין חסימה: אין קובץ robots.txt, אז כל הבוטים מורשים", [`${host}/robots.txt החזיר ${rb.status === 404 || rb.status === 410 ? rb.status : "דף HTML ולא קובץ robots"}. בלי קובץ, כל בוט רשאי לקרוא את האתר.`], "");
  }
  if (rb.status >= 500 || rb.status === 401 || rb.status === 403) {
    return mk("bots", "should", `robots.txt מחזיר שגיאה ${rb.status}`, [`${host}/robots.txt החזיר ${rb.status}. גוגל מתייחס לשגיאת שרת ב-robots.txt כאילו כל האתר חסום, עד שהיא נפתרת.`], "ודאו ש-robots.txt נפתח בדפדפן ומחזיר קוד 200 (או 404 אם אין קובץ). בוויקס ובוורדפרס זה קורה לבד; אם לא, זו בעיית שרת אצל מי שמאחסן את האתר.", 0.4);
  }
  const r = parseRobots(rb.text);
  const blocked = BOTS.map((b) => ({ ...b, ...robotsAllows(r, b.ua) })).filter((b) => !b.allowed);
  const ev: string[] = [];
  for (const b of blocked) ev.push(`${b.ua} (${b.who}) חסום. השורות ב-robots.txt: ${b.group ? b.group.raw.join(" | ") : "?"}`);
  if (r.signals.length) ev.push(`נמצא ב-robots.txt: ${r.signals.slice(0, 2).join(" | ")}`);
  if (r.cloudflare) ev.push("הקובץ נראה כמו robots.txt מנוהל של Cloudflare. שם יש גם מתג נפרד שחוסם בוטים של AI, גם כשהקובץ פתוח.");
  else if (/cloudflare/i.test(s.headers["server"] || "")) ev.push("האתר יושב מאחורי Cloudflare (כותרת server: cloudflare). שווה לבדוק שם את ההגדרה AI Crawl Control, שיכולה לחסום בוטים של AI בלי קשר ל-robots.txt.");
  const search = blocked.filter((b) => b.role === "search"), other = blocked.filter((b) => b.role !== "search");
  if (!blocked.length) {
    return mk("bots", "pass", `כל ${BOTS.length} הבוטים שבדקתי מורשים להיכנס`, [`בדקתי ב-${host}/robots.txt את ${BOTS.map((b) => b.ua).join(", ")}. אף אחד לא חסום מדף הבית.`, ...ev], "");
  }
  const lines = blocked.map((b) => `User-agent: ${b.ua}\nAllow: /`).join("\n\n");
  const fix = `ב-robots.txt, פתחו את הבוטים שחסומים. להעתקה, מעל שאר הכללים:\n\n${lines}\n\n` +
    (other.some((b) => b.role === "train") ? "בוטים של אימון (GPTBot, ClaudeBot, Google-Extended) הם החלטה עסקית שלכם. בוטים של חיפוש ותשובות (OAI-SearchBot, Claude-SearchBot, PerplexityBot, Googlebot, Bingbot) צריכים להיות פתוחים אם אתם רוצים להופיע בתשובות. " : "") +
    "בוויקס: הגדרות, SEO, robots.txt. בוורדפרס: Yoast או Rank Math, עורך קבצים.";
  const c = Math.max(0, 1 - 0.3 * search.length - 0.1 * other.length);
  if (search.length) return mk("bots", "must", `${search.map((b) => b.ua).join(", ")} חסום${search.length > 1 ? "ים" : ""}: ה-AI לא יכול לקרוא אתכם כשהוא מחפש`, ev, fix, c);
  return mk("bots", "should", `${other.map((b) => b.ua).join(", ")} חסום${other.length > 1 ? "ים" : ""}`, ev, fix, c);
}

export function checkIndex(s: SiteInput): Check {
  if (!s.status) return mk("index", "should", "לא הצלחתי לפתוח את דף הבית", [`ניסיתי לפתוח את ${s.finalUrl}: ${s.fetchError || "אין תשובה"}.`], "ודאו שדף הבית נפתח לכל אחד, בלי סיסמה, ושאין חומת אבטחה שחוסמת כלים אוטומטיים. אם האתר חוסם אותי, סביר שהוא חוסם גם בוטים של AI.", 0.3);
  if (s.status >= 400 && /<title>\s*Just a moment|cf-chl|challenge-platform|cf_chl_opt/i.test(s.html)) {
    return mk("index", "should", `דף הבית מחזיר ${s.status} עם דף אימות של Cloudflare`, [`${s.finalUrl} החזיר ${s.status} ודף "Just a moment...", שמבקש מהקורא להוכיח שהוא לא בוט.`, "בוטים מאומתים (כמו Googlebot) עשויים לעבור את המחסום. כלים אחרים, וחלק מהבוטים של AI, נעצרים בו ולא קוראים את האתר."], "ב-Cloudflare: Security, Bots. ודאו ש-Verified Bots מורשים, ובדקו ב-AI Crawl Control שהבוטים של חיפוש AI (OAI-SearchBot, PerplexityBot, Claude-SearchBot) לא חסומים. אם Bot Fight Mode פועל, שקלו לכבות אותו או להחריג את דף הבית.", 0.3);
  }
  if (s.status >= 400) return mk("index", "must", `דף הבית החזיר שגיאה ${s.status}`, [`${s.finalUrl} החזיר קוד ${s.status} לבדיקה אוטומטית.`], s.status === 403 || s.status === 429 ? "השרת או חומת האבטחה (Cloudflare, Wordfence, Imperva) חוסמים כלים אוטומטיים. בקשו ממי שמנהל את האתר לאשר בוטים מוכרים של חיפוש ו-AI." : "דף הבית לא נפתח. בדקו את האתר בדפדפן פרטי ובקשו ממי שמנהל אותו לתקן.");
  const ev: string[] = [], must: string[] = [], should: string[] = [];
  let mr: string | null = null;
  for (const n of ["robots", "googlebot"]) { const v = metaContent(s.html, n); if (v && /noindex|none/i.test(v)) mr = `<meta name="${n}" content="${v}">`; }
  const xr = s.headers["x-robots-tag"] || "";
  if (mr) must.push(`בדף יש ${mr}, כלומר "אל תכניסו אותי לחיפוש".`);
  if (/noindex|none/i.test(xr)) must.push(`השרת שולח כותרת X-Robots-Tag: ${xr}.`);
  let fu: URL | null = null;
  try { fu = new URL(s.finalUrl); } catch { /* */ }
  if (fu && fu.protocol !== "https:") should.push(`האתר נפתח ב-${fu.protocol.replace(":", "")} ולא ב-https.`);
  const can = (s.html.match(/<link\b[^>]*rel\s*=\s*["']?canonical["']?[^>]*>/i) || [])[0];
  const href = can ? attr(can, "href") : null;
  if (href && fu) {
    try {
      const cu = new URL(href, fu);
      if (cu.hostname.replace(/^www\./, "") !== fu.hostname.replace(/^www\./, "")) should.push(`הקישור הקנוני מפנה לדומיין אחר: ${cu.href}.`);
      else ev.push(`קישור קנוני: ${cu.href}`);
    } catch { /* */ }
  }
  ev.unshift(`${s.finalUrl} נפתח עם קוד ${s.status}.`);
  if (must.length) return mk("index", "must", "דף הבית מבקש לא להופיע בחיפוש (noindex)", [...must, ...should, ...ev], "הסירו את noindex מדף הבית. בוויקס: הגדרות SEO של הדף, \"אפשר למנועי חיפוש לאנדקס\". בוורדפרס: הגדרות, קריאה, הורידו את הסימון \"בקשו ממנועי חיפוש לא לאנדקס\".");
  if (should.length) return mk("index", "should", should[0], [...should, ...ev], "העבירו את האתר ל-https (תעודת SSL חינמית אצל רוב המארחים), וודאו שהקישור הקנוני מצביע על הכתובת של האתר שלכם.");
  return mk("index", "pass", "נפתח ב-https, בלי noindex", ev, "");
}

const LOCAL_TYPES = new Set(["localbusiness", "professionalservice", "dentist", "physician", "medicalbusiness", "medicalclinic", "attorney", "legalservice", "notary", "accountingservice", "financialservice", "homeandconstructionbusiness", "generalcontractor", "electrician", "plumber", "hvacbusiness", "roofingcontractor", "housepainter", "locksmith", "movingcompany", "healthandbeautybusiness", "beautysalon", "dayspa", "hairsalon", "nailsalon", "healthclub", "realestateagent", "educationalorganization", "school", "store", "restaurant", "foodestablishment", "cafeorcoffeeshop", "bakery", "autorepair", "automotivebusiness", "childcare", "emergencyservice", "employmentagency", "entertainmentbusiness", "insuranceagency", "lodgingbusiness", "hotel", "travelagency", "veterinarycare", "sportsactivitylocation", "optician", "pharmacy", "physiotherapy", "psychologist", "selfstorage", "tattooparlor", "photographer", "gym", "yogastudio", "drycleaningorlaundry"]);
const ORG_TYPES = new Set(["organization", "corporation", "ngo", "onlinebusiness", "onlinestore", "medicalorganization"]);
export function jsonLdNodes(html: string): { nodes: any[]; blocks: number; errors: string[] } {
  const nodes: any[] = [], errors: string[] = [];
  let blocks = 0;
  const walk = (v: any, d = 0) => {
    if (!v || d > 6) return;
    if (Array.isArray(v)) { v.forEach((x) => walk(x, d + 1)); return; }
    if (typeof v !== "object") return;
    if (v["@type"]) nodes.push(v);
    if (v["@graph"]) walk(v["@graph"], d + 1);
    for (const k of ["mainEntity", "publisher", "provider", "author", "about", "itemReviewed"]) if (v[k] && typeof v[k] === "object") walk(v[k], d + 1);
  };
  for (const m of html.matchAll(/<script\b[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi)) {
    blocks++;
    // WordPress and Wix often wrap JSON-LD in //<![CDATA[ ... //]]>; parsers that matter skip the wrapper, so do we.
    const raw = m[1].trim().replace(/^(\/\/\s*)?<!\[CDATA\[/, "").replace(/(\/\/\s*)?\]\]>$/, "").trim();
    try { walk(JSON.parse(raw)); } catch (e) { errors.push(`${(e as Error).message.slice(0, 80)}: ${cut(raw, 80)}`); }
  }
  return { nodes, blocks, errors };
}
const types = (n: any): string[] => (Array.isArray(n["@type"]) ? n["@type"] : [n["@type"]]).map((t: any) => String(t).replace(/^.*[/#]/, ""));
const addrText = (a: any): string => (typeof a === "string" ? a : a && typeof a === "object" ? [a.streetAddress, a.addressLocality, a.addressRegion].filter((x) => typeof x === "string").join(", ") : "");
const SCHEMA_GUESS: [RegExp, string][] = [
  [/שיניים|שן|dentist/i, "Dentist"], [/עורכ|עו"ד|משפט|lawyer|attorney/i, "Attorney"], [/רואי? חשבון|הנהלת חשבונות|יועצי? מס|accountant/i, "AccountingService"],
  [/שיפוצ|קבלנ|בנייה|contractor/i, "GeneralContractor"], [/חשמלא/i, "Electrician"], [/אינסטלט/i, "Plumber"], [/קוסמטיק|יופי|ציפורניים|beauty/i, "BeautySalon"],
  [/מספר|ספרים|hair/i, "HairSalon"], [/נדל"ן|נדלן|מתווכ|real estate/i, "RealEstateAgent"], [/מורים|מורות|שיעורים|tutor/i, "EducationalOrganization"], [/פיזיותרפ/i, "Physiotherapy"],
  [/צלמ/i, "Photographer"], [/פסיכולוג|מטפל|טיפול רגשי/i, "Psychologist"],
];
export const schemaGuess = (field: string) => (SCHEMA_GUESS.find(([re]) => re.test(field)) || [null, "LocalBusiness"])[1];

export function checkSchema(s: SiteInput, pagePhone: string): Check {
  const { nodes, blocks, errors } = jsonLdNodes(s.html);
  const local = nodes.find((n) => types(n).some((t) => LOCAL_TYPES.has(t.toLowerCase())));
  const org = nodes.find((n) => types(n).some((t) => ORG_TYPES.has(t.toLowerCase())));
  const faq = nodes.some((n) => types(n).some((t) => t.toLowerCase() === "faqpage"));
  const all = [...new Set(nodes.flatMap(types))].slice(0, 12);
  const snippetFix = () => {
    let url = s.finalUrl;
    try { url = new URL(s.finalUrl).origin + "/"; } catch { /* */ }
    const ld: any = { "@context": "https://schema.org", "@type": schemaGuess(s.field), name: s.business, url, telephone: pagePhone || "טלפון", address: { "@type": "PostalAddress", streetAddress: "רחוב ומספר", addressLocality: s.city, addressCountry: "IL" }, areaServed: s.city, sameAs: ["קישור לפרופיל העסק בגוגל", "קישור לפייסבוק"] };
    return `הדביקו בדף הבית, בתוך <head>, ומלאו את מה שבעברית:\n\n<script type="application/ld+json">\n${JSON.stringify(ld, null, 2)}\n</script>\n\nבוויקס: הגדרות SEO של הדף, נתונים מובנים. בוורדפרס: Rank Math, Local SEO. אחרי ההדבקה בדקו ב-validator.schema.org.`;
  };
  if (!blocks) return mk("schema", "must", "אין נתונים מובנים בכלל", [`לא נמצא אף <script type="application/ld+json"> בקוד של ${s.finalUrl}.`], snippetFix());
  if (!nodes.length && errors.length) return mk("schema", "must", "יש נתונים מובנים, אבל הקוד שבור", errors.map((e) => `JSON-LD לא תקין: ${e}`), "הקוד לא נקרא בכלל, אז הוא לא עוזר. החליפו אותו בגרסה תקינה:\n\n" + snippetFix());
  const ev = [`סוגים שנמצאו ב-JSON-LD: ${all.join(", ") || "אין"}.`];
  if (errors.length) ev.push(`גם בלוק שבור: ${errors[0]}`);
  if (faq) ev.push("נמצא FAQPage (שאלות נפוצות בקוד).");
  if (!local) {
    if (org) {
      ev.push(`נמצא ${types(org).join("/")} בשם "${cut(String(org.name || ""), 60)}", בלי סוג של עסק מקומי.`);
      return mk("schema", "should", "יש Organization, אבל אין LocalBusiness עם עיר וטלפון", ev, snippetFix(), 0.4);
    }
    return mk("schema", "must", "אין כרטיס עסק (LocalBusiness או Organization)", ev, snippetFix(), 0.1);
  }
  const missing: string[] = [];
  if (!local.name) missing.push("name (שם)");
  if (!local.telephone) missing.push("telephone (טלפון)");
  const at = addrText(local.address);
  if (!at) missing.push("address (כתובת ועיר)");
  if (!local.url) missing.push("url");
  if (!local.sameAs) missing.push("sameAs (קישורים לפרופילים)");
  ev.push(`${types(local).join("/")}: name="${cut(String(local.name || ""), 60)}", telephone="${cut(String(local.telephone || ""), 30)}", address="${cut(at, 80)}".`);
  const core = missing.filter((m) => /^(name|telephone|address)/.test(m));
  if (core.length) return mk("schema", "should", `כרטיס העסק בקוד חסר: ${core.join(", ")}`, ev, `השלימו בקוד הקיים את השדות החסרים: ${missing.join(", ")}. דוגמה מלאה:\n\n` + snippetFix(), 0.6);
  if (missing.length) return mk("schema", "pass", `${types(local)[0]} עם שם, טלפון וכתובת`, [...ev, `אפשר להוסיף: ${missing.join(", ")}.`], "");
  return mk("schema", "pass", `${types(local)[0]} מלא: שם, טלפון, כתובת וקישורים`, ev, "");
}

export function pagePhones(s: SiteInput, text: string): { list: string[]; tel: string[] } {
  const tel = [...new Set([...s.html.matchAll(/href\s*=\s*["']tel:([^"']{4,30})["']/gi)].map((m) => normPhone(decodeURIComponent(m[1]))))].filter((p) => p.length >= 5);
  const found = [...new Set((text.match(PHONE_RX) || []).map(normPhone))];
  return { list: [...new Set([...tel, ...found])].slice(0, 8), tel };
}
export function checkNap(s: SiteInput, text: string): Check {
  const head = `${(s.html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || ""} ${text}`;
  const ph = pagePhones(s, text);
  const nt = norm(text), nc = norm(s.city);
  const cityFound = nc.length >= 2 && nt.includes(nc);
  const nameFound = mentionedIn(decodeEntities(head), s.business, [s.field, s.city]);
  const { nodes } = jsonLdNodes(s.html);
  const ldPhones = nodes.map((n) => n.telephone).filter((x) => typeof x === "string").map(normPhone);
  const must: string[] = [], should: string[] = [], ev: string[] = [];
  if (ph.list.length) ev.push(`טלפונים שמצאתי: ${ph.list.join(", ")}${ph.tel.length ? ` (בקישור לחיצה: ${ph.tel.join(", ")})` : " (אף אחד לא בקישור tel: ללחיצה)"}.`);
  else must.push("לא מצאתי מספר טלפון ישראלי בטקסט של דף הבית, וגם לא קישור tel:.");
  if (ph.list.length > 3) should.push(`${ph.list.length} מספרי טלפון שונים בדף. ל-AI קשה לדעת מה המספר של העסק.`);
  if (ph.list.length && !ph.tel.length) should.push("הטלפון לא בקישור tel:, אז בנייד אי אפשר ללחוץ עליו.");
  if (cityFound) ev.push(`העיר "${s.city}" כתובה בדף${text.includes(s.city) ? `: ${snippet(text, s.city)}` : "."}`);
  else must.push(`העיר "${s.city}" לא כתובה בשום מקום בטקסט של דף הבית.`);
  if (nameFound) ev.push(`שם העסק "${s.business}" מופיע בכותרת או בטקסט.`);
  else should.push(`השם "${s.business}" לא מופיע בכותרת או בטקסט של דף הבית, כמו שכתבתם אותו.`);
  for (const lp of ldPhones) if (ph.list.length && !ph.list.includes(lp)) should.push(`בנתונים המובנים כתוב טלפון ${lp}, ובדף הוא לא מופיע.`);
  const c = Math.max(0, 1 - 0.4 * must.length - 0.15 * should.length);
  const fix = `כתבו בכותרת התחתונה של כל דף, כטקסט רגיל (לא בתמונה), שורה אחת קבועה: ${s.business}, ${s.field} ב${s.city}, ${ph.list[0] || "מספר הטלפון"}. אותו נוסח בדיוק כמו בפרופיל העסק בגוגל.` + (ph.list.length && !ph.tel.length ? ` עטפו את הטלפון בקישור: <a href="tel:${ph.list[0]}">${ph.list[0]}</a>.` : "") + (ph.list.length > 3 ? " השאירו מספר ראשי אחד בולט." : "");
  if (must.length) return mk("nap", "must", must[0], [...must, ...should, ...ev], fix, c);
  if (should.length) return mk("nap", "should", should[0], [...should, ...ev], fix, c);
  return mk("nap", "pass", "שם, טלפון ועיר כתובים בדף", ev, "");
}

export function checkShare(s: SiteInput): Check {
  const t = metaContent(s.html, "og:title", "property") ?? metaContent(s.html, "og:title");
  const d = metaContent(s.html, "og:description", "property") ?? metaContent(s.html, "og:description");
  const i = metaContent(s.html, "og:image", "property") ?? metaContent(s.html, "og:image");
  const ev = [t ? `og:title = "${cut(t, 90)}"` : "אין og:title", d ? `og:description = "${cut(d, 120)}"` : "אין og:description", i ? `og:image = ${cut(i, 120)}` : "אין og:image"];
  const n = [t, d, i].filter(Boolean).length;
  const fix = `הוסיפו בתוך <head>:\n<meta property="og:title" content="${s.business} | ${s.field} ב${s.city}">\n<meta property="og:description" content="משפט אחד: מה אתם עושים, למי ואיפה.">\n<meta property="og:image" content="https://כתובת-תמונה-1200x630.jpg">\nבוויקס ובוורדפרס (Yoast/Rank Math) יש לזה שדות "שיתוף ברשתות" בהגדרות SEO.`;
  if (n === 3) return mk("share", "pass", "יש כותרת, תיאור ותמונה לשיתוף", ev, "");
  return mk("share", "should", n ? `חסר: ${["og:title", "og:description", "og:image"].filter((_, k) => ![t, d, i][k]).join(", ")}` : "אין תצוגה מוכנה לשיתוף", ev, fix, n / 3 * 0.8);
}

export function checkHebrew(s: SiteInput, text: string): Check {
  const htmlTag = (s.html.match(/<html\b[^>]*>/i) || [""])[0];
  const lang = attr(htmlTag, "lang"), dir = attr(htmlTag, "dir");
  const title = decodeEntities((s.html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "").replace(/\s+/g, " ").trim();
  const desc = metaContent(s.html, "description");
  const h1raw = (s.html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i) || [])[1];
  const h1 = h1raw ? decodeEntities(h1raw.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim() : "";
  const words = (text.match(/[\p{L}\p{N}][\p{L}\p{N}'"׳״-]*/gu) || []).length;
  const hs = hebShare(text);
  const fieldToks = norm(s.field).split(" ").filter((w) => w.length >= 3).map((w) => w.replace(/(ים|ות|אים|יות)$/, ""));
  const fieldFound = fieldToks.some((w) => w.length >= 2 && norm(text + " " + title).includes(w));
  const ev = [`<html lang="${lang ?? ""}" dir="${dir ?? ""}">`, title ? `כותרת הדף: "${cut(title, 90)}"` : "אין <title>", desc ? `תיאור: "${cut(desc, 140)}"` : "אין meta description", h1 ? `H1: "${cut(h1, 90)}"` : "אין כותרת H1", `${words} מילים גלויות בדף הבית, ${Math.round(hs * 100)}% מהאותיות בעברית.`];
  const must: string[] = [], should: string[] = [];
  if (words < 150) must.push(`בדף הבית רק ${words} מילים שאפשר לקרוא בלי להריץ JavaScript. ל-AI כמעט אין מה לקרוא.`);
  else if (words < 300) should.push(`בדף הבית ${words} מילים בלבד. זה מעט מדי כדי להסביר מה אתם עושים ולמי.`);
  if (!title) must.push("לדף אין כותרת (<title>).");
  if (!h1) should.push("אין כותרת H1 בדף.");
  if (!desc) should.push("אין תיאור דף (meta description).");
  else if (desc.replace(/\s+/g, " ").trim().length < 50) should.push(`תיאור הדף קצר מדי ולא אומר מה אתם עושים: "${cut(desc, 60)}".`);
  if (hs >= 0.3 && (!lang || !/^he|^iw/i.test(lang))) should.push(`הדף בעברית, אבל מוגדר כ-lang="${lang ?? "ריק"}".`);
  if (hs < 0.3) should.push("רוב הטקסט בדף אינו בעברית, והלקוחות שואלים את ה-AI בעברית.");
  if (fieldToks.length && !fieldFound) should.push(`המילה "${s.field}" (או השורש שלה) לא מופיעה בדף. ה-AI לא מחבר אתכם לתחום.`);
  const c = Math.max(0, 1 - 0.45 * must.length - 0.12 * should.length);
  const fix = `תנו לדף הבית כותרת ופסקה שאומרות בדיוק מה אתם, איפה ולמי, במילים שהלקוח משתמש בהן. למשל כותרת: "${s.business}: ${s.field} ב${s.city}". אחריה פסקה של 3 עד 4 משפטים: השירותים העיקריים, האזורים, ולמי זה מתאים. כתבו את זה כטקסט אמיתי בדף, לא בתוך תמונה או סליידר.` + (hs >= 0.3 && (!lang || !/^he|^iw/i.test(lang)) ? ' הגדירו בתגית ה-html: lang="he" dir="rtl".' : "") + (!desc ? " הוסיפו meta description של משפט אחד באותו נוסח." : "");
  if (must.length) return mk("hebrew", "must", must[0], [...must, ...should, ...ev], fix, c);
  if (should.length) return mk("hebrew", "should", should[0], [...should, ...ev], fix, c);
  return mk("hebrew", "pass", "כותרת, H1, תיאור ו-" + words + " מילים בעברית", ev, "");
}

const PROFILE_HOSTS: [RegExp, string][] = [
  [/(^|\.)google\.[a-z.]+\/maps|maps\.google\.|maps\.app\.goo\.gl|goo\.gl\/maps|g\.page\/|business\.google\.com|g\.co\/kgs/i, "Google"],
  [/(^|\/\/|\.)facebook\.com\//i, "Facebook"], [/(^|\/\/|\.)instagram\.com\//i, "Instagram"], [/(^|\/\/|\.)linkedin\.com\//i, "LinkedIn"],
  [/easy\.co\.il/i, "easy"], [/b144\.co\.il/i, "B144"], [/(^|\/\/|\.)d\.co\.il/i, "דפי זהב"], [/midrag\.co\.il/i, "מדרג"], [/zap\.co\.il/i, "זאפ"],
  [/waze\.com/i, "Waze"], [/tiktok\.com\//i, "TikTok"], [/youtube\.com\/|youtu\.be\//i, "YouTube"], [/wolt\.com/i, "Wolt"], [/doctors\.co\.il|infomed\.co\.il/i, "אתר רופאים"], [/lawyers\.co\.il|psakdin|dun\.co\.il/i, "מדריך עורכי דין"],
];
export function checkProof(s: SiteInput, text: string): Check {
  const hrefs = [...s.html.matchAll(/href\s*=\s*["']([^"']{8,300})["']/gi)].map((m) => decodeEntities(m[1]));
  const { nodes } = jsonLdNodes(s.html);
  const same = nodes.flatMap((n) => (Array.isArray(n.sameAs) ? n.sameAs : n.sameAs ? [n.sameAs] : [])).filter((x: any) => typeof x === "string");
  const found = new Map<string, string>();
  for (const h of [...hrefs, ...same]) for (const [re, name] of PROFILE_HOSTS) if (re.test(h) && !found.has(name)) found.set(name, h);
  const reviewLd = nodes.some((n) => types(n).some((t) => /^(aggregaterating|review)$/i.test(t)) || n.aggregateRating || n.review);
  const rw = text.match(/המלצות|ביקורות|חוות דעת|לקוחות (מספרים|ממליצים|כותבים)|מה אומרים עלינו|testimonials?|reviews?/i);
  const ev: string[] = [];
  if (found.size) ev.push(`קישורים לפרופילים: ${[...found.entries()].map(([k, v]) => `${k} (${cut(v, 70)})`).join(", ")}.`);
  else ev.push("לא מצאתי בדף הבית קישור לפרופיל בגוגל, ברשתות או במדריכים.");
  if (rw) ev.push(`בדף כתוב "${rw[0]}": ${snippet(text, rw[0], 60)}`);
  else ev.push("לא מצאתי בדף הבית ביקורות או המלצות של לקוחות.");
  if (reviewLd) ev.push("יש ביקורות או דירוג בנתונים המובנים (Review / AggregateRating).");
  const pts = (rw || reviewLd ? 0.4 : 0) + (found.has("Google") ? 0.3 : 0) + (found.size - (found.has("Google") ? 1 : 0) >= 2 ? 0.3 : found.size - (found.has("Google") ? 1 : 0) === 1 ? 0.15 : 0);
  const fix = `ה-AI ממליץ על מי שאחרים מדברים עליו. בדף הבית: 3 המלצות אמיתיות של לקוחות, עם שם פרטי ועיר, כטקסט. בכותרת התחתונה: קישור לפרופיל העסק בגוגל (שם נמצאות הביקורות) ולפרופילים שלכם ב${s.field.match(/עורכ|רואי|חשבון/) ? "LinkedIn ובמדריכים המקצועיים" : "פייסבוק, אינסטגרם ובאתרי מדריך כמו easy ו-B144"}. בקשו מלקוחות מרוצים ביקורת בגוגל שמזכירה את השירות והעיר במילים שלהם.`;
  if (pts >= 0.7) return mk("proof", "pass", `יש המלצות ו-${found.size} פרופילים מקושרים`, ev, "", pts);
  if (pts === 0) return mk("proof", "must", "אין המלצות ואין קישורים לפרופילים", ev, fix, 0);
  return mk("proof", "should", !rw && !reviewLd ? "אין המלצות של לקוחות בדף הבית" : !found.has("Google") ? "אין קישור לפרופיל העסק בגוגל" : "מעט פרופילים מקושרים", ev, fix, pts);
}

export function siteChecks(s: SiteInput): Check[] {
  const bots = checkBots(s), index = checkIndex(s);
  if (!s.html || s.status < 200 || s.status >= 400) {
    const why = s.fetchError === "robots_disallow" ? "robots.txt שלכם מבקש מכלים אוטומטיים לא לקרוא את האתר, אז לא קראתי אותו" : "לא הצלחתי לקרוא את דף הבית";
    return [bots, index, ...["schema", "nap", "hebrew", "proof", "share"].map((id) => mk(id, "na", why, [], ""))];
  }
  const text = visibleText(s.html);
  const ph = pagePhones(s, text);
  return [bots, index, checkSchema(s, ph.list[0] || ""), checkNap(s, text), checkHebrew(s, text), checkProof(s, text), checkShare(s)];
}

// ---------------------------------------------------------------- AI checks
export type AiInput = {
  business: string;
  city: string;
  field: string;
  phrasings: { q: string; answer: string; names: { name: string; you: boolean }[]; position: number | null; mentioned: boolean }[];
  knowQ: string;
  knowAnswer: string;
  knows: "yes" | "partial" | "no" | "unknown";
  knowledgeSummary: string;
  siteRead: boolean;
  differences: { field: string; ai_claim: string; site_text: string }[];
};
const FIELD_HE: Record<string, string> = { city: "עיר", address: "כתובת", services: "שירותים", phone: "טלפון", name: "שם", other: "פרט" };
const posCredit = (p: number | null, mentioned: boolean) => (p === null ? (mentioned ? 0.25 : 0) : p === 1 ? 1 : p <= 3 ? 0.85 : p <= 5 ? 0.7 : 0.5);

export function aiChecks(a: AiInput): Check[] {
  const out: Check[] = [];
  const ran = a.phrasings.filter((p) => p.answer);
  const ev = ran.map((p) => `שאלתי: "${p.q}". ${p.position ? `אתם במקום ${p.position} מתוך ${p.names.length}.` : p.mentioned ? "הזכיר את השם, לא ברשימה." : p.names.length ? `לא ברשימה. הוא המליץ על: ${p.names.slice(0, 6).map((n) => n.name).join(", ")}.` : "לא נתן רשימת שמות."}`);
  const c = ran.length ? ran.reduce((n, p) => n + posCredit(p.position, p.mentioned), 0) / ran.length : 0;
  const hits = ran.filter((p) => p.position).length;
  const listFix = `ה-AI בונה את הרשימה ממה שהוא מצליח לקרוא ולאמת עליכם. שלושה דברים מזיזים את זה: (1) כל בדיקה באתר שסומנה כאן "לתקן". (2) פרופיל עסק מלא בגוגל, עם הקטגוריה "${a.field}" והעיר ${a.city}. (3) ביקורות ואזכורים באתרים אחרים שמחברים את ${a.business} ל${a.field} ב${a.city}. אחרי התיקונים, הריצו את הבדיקה שוב בעוד 4 עד 6 שבועות. אף אחד לא יכול להבטיח מקום ברשימה.`;
  if (!ran.length) out.push(mk("list", "na", "ה-AI לא ענה על השאלות", [], ""));
  else if (c >= 0.6) out.push(mk("list", "pass", `ברשימה ב-${hits} מתוך ${ran.length} ניסוחים של השאלה`, ev, "", c));
  else if (c > 0) out.push(mk("list", "should", hits ? `ברשימה רק ב-${hits} מתוך ${ran.length} ניסוחים` : "הוזכרתם, אבל לא ברשימת ההמלצות", ev, listFix, c));
  else out.push(mk("list", "must", `לא ברשימה באף אחד מ-${ran.length} הניסוחים`, ev, listFix, 0));

  const kev = [`שאלתי: "${a.knowQ}".`, a.knowledgeSummary ? `לפי התשובה: ${a.knowledgeSummary}` : "", a.knowAnswer ? `התשובה כמו שהיא: "${cut(a.knowAnswer, 420)}"` : ""];
  const kfix = `ה-AI צריך מקור אחד ברור שאומר מי זה ${a.business}. בדף הבית ובדף "אודות": השם המלא, "${a.field} ב${a.city}", השירותים, ומי עומד מאחורי העסק. אותו נוסח בפרופיל העסק בגוגל, בפייסבוק ובמדריכים. ובנתונים המובנים (ראו "כרטיס עסק בקוד").`;
  if (a.knows === "yes") out.push(mk("knows", "pass", "מכיר את העסק ויודע לספר עליו פרטים", kev, ""));
  else if (a.knows === "partial") out.push(mk("knows", "should", "מכיר רק במעורפל, בלי פרטים ברורים", kev, kfix));
  else if (a.knows === "no") out.push(mk("knows", "must", "לא מכיר את העסק לפי השם", kev, kfix));
  else out.push(mk("knows", "na", "לא הצלחתי לנתח את התשובה", kev, ""));

  if (!a.siteRead) out.push(mk("facts", "na", "לא קראתי את האתר, אז אין למה להשוות", [], ""));
  else if (a.knows !== "yes" && a.knows !== "partial") out.push(mk("facts", "na", "ה-AI לא אמר עליכם פרטים, אז אין מה להשוות", [], ""));
  else if (!a.differences.length) out.push(mk("facts", "pass", "מה שה-AI אמר לא סותר את האתר", ["השוויתי עיר, כתובת, טלפון, שירותים ושם בין התשובה של ה-AI לבין הטקסט של דף הבית. לא מצאתי סתירה."], ""));
  else {
    const hard = a.differences.some((d) => ["city", "phone", "name"].includes(d.field));
    const dev = a.differences.map((d) => `${FIELD_HE[d.field] || "פרט"}: ה-AI אמר "${d.ai_claim}". באתר כתוב "${d.site_text}".`);
    const ffix = `ה-AI לומד גם ממקורות ישנים. עדכנו את ${a.differences.map((d) => FIELD_HE[d.field] || "הפרט").join(", ")} בכל מקום שבו העסק מופיע: פרופיל העסק בגוגל, פייסבוק, easy, B144 ודפי זהב. כתבו בדף הבית את הנוסח הנכון בצורה מפורשת, ומחקו דפים ישנים עם הפרט הישן.`;
    out.push(mk("facts", hard ? "must" : "should", a.differences.length === 1 ? `טעות ב${FIELD_HE[a.differences[0].field] || "פרט"}` : `${a.differences.length} פרטים שגויים`, dev, ffix, Math.max(0, 1 - 0.4 * a.differences.length)));
  }
  return out;
}

// ---------------------------------------------------------------- score
const RANK: Record<Status, number> = { must: 0, should: 1, pass: 2, na: 3 };
export function score(checks: Check[]): number {
  let w = 0, got = 0;
  for (const c of checks) {
    if (c.status === "na") continue;
    w += WEIGHTS[c.id] || 0;
    got += (WEIGHTS[c.id] || 0) * c.credit;
  }
  return w ? Math.round((100 * got) / w) : 0;
}
// MUST FIX first, then SHOULD FIX, then PASS; inside each, the heavier signal first.
export function ordered(checks: Check[]): Check[] {
  return [...checks].sort((a, b) => RANK[a.status] - RANK[b.status] || (WEIGHTS[b.id] || 0) - (WEIGHTS[a.id] || 0));
}
// What the free view shows in full: the top 3 open items (MUST first, then SHOULD to fill).
export function publicView(checks: Check[], unlocked: boolean) {
  const o = ordered(checks);
  const open = o.filter((c) => c.status === "must" || c.status === "should").slice(0, 3).map((c) => c.id);
  return o.map((c) => {
    const full = unlocked || open.includes(c.id);
    return { id: c.id, title: c.title, status: c.status, summary: c.summary, locked: !full, evidence: full ? c.evidence : [], fix: full ? c.fix : "" };
  });
}
