// Curb: the fix written on the visitor's own code, for the paid report.
// (c) 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
// Pure: takes the element the check stopped at and returns that same tag, corrected. No network, no AI.
// Words the code can't know are left in [brackets] for a person to fill in, or come from the page itself
// (a heading, a file name, a link's address) and are marked "check", never presented as final.
// deno-lint-ignore-file no-explicit-any

export interface OwnFix {
  before: string;
  after: string;
  /** true when a person must read the words before using them */
  check?: boolean;
  /** true when "…" stands for code left as it is: a change to make by hand, not a line to paste */
  part?: boolean;
  /** one more thing to do with this change */
  note?: string;
}
export interface FixCtx {
  doc: any;
  pageUrl: string;
  hebrew: boolean;
  title: string;
  /** ids in the page plus the ones already suggested, so no two fields ever get the same one */
  ids: Set<string>;
  given: Map<any, string>;
  /** names already given to links, and where each one goes: two links to different pages never get the same name */
  names: Map<string, string>;
  /** tags that already have a fix */
  touched: Set<any>;
}

const tag = (el: any) => (el?.nodeName || "").toLowerCase();
const attr = (el: any, n: string): string => el?.getAttribute?.(n) ?? "";
const has = (el: any, n: string) => !!el?.hasAttribute?.(n);
const norm = (s: any) => String(s ?? "").replace(/\s+/g, " ").trim();
const escA = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const escT = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const VOID = new Set(["img", "input", "meta", "br", "hr", "link", "area", "source", "track"]);
const LONG = 160, LONG_TAG = 700;
const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);

type Edit = { set?: Record<string, string>; drop?: string[]; name?: string };
/** the opening tag as it stands in the page, with some attributes changed. Values are never shortened: only when the whole
 *  tag is very long are untouched long attributes left out, and then a "…" shows it and the change is marked as partial */
function open(el: any, e: Edit = {}): string {
  const set = { ...(e.set || {}) }, drop = new Set(e.drop || []);
  const names: string[] = el.getAttributeNames?.() || [];
  const huge = names.reduce((n, k) => n + k.length + attr(el, k).length + 4, 0) > LONG_TAG;
  let s = "<" + (e.name || tag(el)), left = false;
  for (const n of names) {
    if (drop.has(n)) continue;
    let v = attr(el, n);
    if (n in set) {
      v = set[n];
      delete set[n];
    } else if (huge && v.length > LONG) {
      left = true;
      continue;
    }
    s += v === "" && n !== "alt" ? ` ${n}` : ` ${n}="${escA(v)}"`;
  }
  for (const [n, v] of Object.entries(set)) s += v === "" && n !== "alt" ? ` ${n}` : ` ${n}="${escA(v)}"`;
  return s + (left ? " …>" : ">");
}
const words = (el: any) => norm(el?.textContent);
/** the element with its words, when they are short and plain; otherwise only its opening tag (or both ends, when the tag's name changes) */
function whole(el: any, e: Edit = {}, inner?: string): string {
  if (VOID.has(tag(el))) return open(el, e);
  const t = e.name || tag(el), kids = Array.from(el.children || []).length, w = words(el);
  if (inner !== undefined) return `${open(el, e)}${inner}</${t}>`;
  if (!kids && w.length <= 120) return `${open(el, e)}${escT(w)}</${t}>`;
  return e.name ? `${open(el, e)} … </${t}>` : open(el, e);
}
const up = (el: any, pred: (e: any) => boolean): any => {
  for (let e = el?.parentElement; e; e = e.parentElement) if (pred(e)) return e;
  return null;
};

// ---------- words taken from the page ----------
const NOISE = /^(img|image|images|photo|pic|picture|dsc|screenshot|banner|slide|slider|thumb|thumbnail|bg|background|icon|logo|untitled|default|final|copy|new|web|mobile|desktop|scaled|crop|cropped|resized|small|large|medium|big|min|opt|main|hero|header|footer|untitled|file|upload|uploads|asset|item|product|spacer|blank|pixel|transparent|placeholder|dummy|sample|test|whatsapp|shutterstock|istock|istockphoto|adobestock|depositphotos|unsplash|pexels|pixabay|freepik|getty|gettyimages|canva|design|decoration|decorative|section|left|right|top|bottom|at|v\d+|x\d+|\d+x\d+|\d+px|[0-9a-f]{6,}|\d+)$/i;
/** "blue-running-shoe-1024x768.jpg" -> "blue running shoe"; "IMG_2031.jpg" -> "" */
export function nameFromFile(src: string): string {
  let f = "";
  try {
    f = decodeURIComponent((src.split(/[?#]/)[0].split("/").pop() || "").replace(/\.[a-z0-9]{2,5}$/i, ""));
  } catch {
    return "";
  }
  if (/^data:/i.test(src)) return "";
  const parts = f.split(/[-_\s.+]+/).filter((p) => p && !NOISE.test(p) && /[A-Za-z\u05d0-\u05ea]/.test(p));
  // a random name (hash, camera, CDN key) says nothing about the picture
  if (parts.some((p) => !/[\u05d0-\u05ea]/.test(p) && (/[a-z][A-Z].*[a-z][A-Z]|\d[A-Za-z]+\d/.test(p) || /^[^aeiouy]{4,}$/i.test(p)))) return "";
  const s = parts.join(" ");
  return s.length >= 4 && parts.some((p) => p.length >= 3) ? cut(s, 70) : "";
}
// whole words only: "capacity" is not a city and "display" is not a play button
const W = (x: string) => new RegExp(`(^|[\\s_/.:#-])(${x})(?=$|[\\s_/.:#-])`, "i");
const SITES: [RegExp, string, string][] = [
  [/(^|[/.])(facebook|fb)\.com\b/i, "Facebook", "פייסבוק"],
  [/(^|[/.])instagram\.com\b/i, "Instagram", "אינסטגרם"],
  [/(^|[/.])(wa\.me|whatsapp\.com)\b|^whatsapp:/i, "WhatsApp", "וואטסאפ"],
  [/(^|[/.])(youtube\.com|youtu\.be)\b/i, "YouTube", "יוטיוב"],
  [/(^|[/.])linkedin\.com\b/i, "LinkedIn", "לינקדאין"],
  [/(^|[/.])tiktok\.com\b/i, "TikTok", "טיקטוק"],
  [/(^|\/\/|www\.)(twitter|x)\.com\b/i, "X", "X"],
  [/(^|[/.])pinterest\.[a-z.]+/i, "Pinterest", "פינטרסט"],
  [/^(https?:)?\/\/t\.me\//i, "Telegram", "טלגרם"],
  [/(^|[/.])waze\.com\b/i, "Directions in Waze", "ניווט ב-Waze"],
  [/maps\.google|google\.[a-z.]+\/maps|goo\.gl\/maps|maps\.app\.goo/i, "Map", "מפה"],
];
const ICONS: [RegExp, string, string][] = [
  [W("facebook(-[a-z]+)?|fb"), "Facebook", "פייסבוק"],
  [W("instagram|insta"), "Instagram", "אינסטגרם"],
  [W("whatsapp"), "WhatsApp", "וואטסאפ"],
  [W("youtube"), "YouTube", "יוטיוב"],
  [W("linkedin(-in)?"), "LinkedIn", "לינקדאין"],
  [W("tiktok"), "TikTok", "טיקטוק"],
  [W("twitter|x-twitter"), "X", "X"],
  [W("telegram"), "Telegram", "טלגרם"],
  [W("waze"), "Directions in Waze", "ניווט ב-Waze"],
];
const ACTIONS: [RegExp, string, string][] = [
  [W("add[-_]?to[-_]?(cart|bag)"), "Add to cart", "הוספה לעגלה"],
  [W("hamburger|burger|menu-?(toggle|btn|button|trigger|icon|opener)|(toggle|open|mobile)-?menu|nav(bar|igation)?-?(toggle|toggler|trigger)|(fa-)?bars"), "Open menu", "פתיחת התפריט"],
  [W("close|dismiss|times|xmark"), "Close", "סגירה"],
  [W("search|magnifier|magnifying-glass"), "Search", "חיפוש"],
  [W("remove([-_]?from[-_]?(cart|bag))?|delete|trash"), "Remove", "הסרה"],
  [W("cart|basket|shopping-bag|minicart"), "Shopping cart", "עגלת קניות"],
  [W("wishlist|favou?rites?|heart"), "Add to favourites", "הוספה למועדפים"],
  [W("account|login|signin|sign-in"), "My account", "החשבון שלי"],
  [W("prev|previous"), "Previous", "הקודם"],
  [W("next"), "Next", "הבא"],
  [W("pause"), "Pause", "השהיה"],
  [W("play|play-?(btn|button)"), "Play", "הפעלה"],
  [W("scroll-?(to-?)?top|back-?to-?top|to-?top"), "Back to top", "חזרה לראש העמוד"],
  [W("share"), "Share", "שיתוף"],
  [W("phone|call"), "Call us", "חייגו אלינו"],
  [W("mail|email|envelope"), "Email us", "שלחו לנו מייל"],
  [W("subscribe"), "Subscribe", "הרשמה"],
  [W("submit|send"), "Send", "שליחה"],
];
const pick = (list: [RegExp, string, string][], s: string, he: boolean) => {
  const m = list.find((x) => x[0].test(s));
  return m ? (he ? m[2] : m[1]) : "";
};
/** the element's own class, id and icon names: "btn js-menu-toggle fa-bars" */
function hints(el: any): string {
  const out = [attr(el, "class"), attr(el, "id"), attr(el, "name"), attr(el, "data-action")];
  for (const k of Array.from(el?.querySelectorAll?.("i,svg,use,span,img") || []).slice(0, 6) as any[]) out.push(attr(k, "class"), attr(k, "href"), attr(k, "xlink:href"), attr(k, "src").split("/").pop() || "");
  // layout classes say how a thing is shown, not what it does ("elementor-hidden-phone", "display-inline", "d-md-none")
  return out.join(" ").split(/\s+/).filter((x) => x && !/hidden|hide|visible|display|responsive|^(d|col|row|wp-block|elementor-(element|col|size|align|position|view|shape))-/i.test(x)).join(" ");
}
/** the name of the thing around the element: the last heading before it in the same block (never the page's own h1) */
function nearHeading(el: any): string {
  let e = el;
  for (let i = 0; e && i < 5; i++, e = e.parentElement) {
    if (["body", "main", "html"].includes(tag(e))) break;
    const list = Array.from(e.querySelectorAll?.("h2,h3,h4,h5,h6," + tag(el)) || []) as any[];
    const at = list.indexOf(el), isH = (x: any) => /^h[2-6]$/.test(tag(x)) && !!words(x);
    const before = (at < 0 ? [] : list.slice(0, at)).filter(isH), all = list.filter(isH);
    const h = before.length ? before[before.length - 1] : all.length === 1 ? all[0] : null;
    if (h) {
      // several links under one heading ("Our services": Read more, Read more): the heading names none of them
      const from = before.length ? list.indexOf(h) : 0, next = before.length ? list.findIndex((x, i) => i > at && isH(x)) : -1;
      const twins = new Set(list.slice(from, next < 0 ? undefined : next).filter((x) => tag(x) === "a" && words(x) === words(el)).map((x) => attr(x, "href").split("#")[0]));
      return tag(el) === "a" && twins.size > 1 ? "" : cut(words(h), 70);
    }
    if (all.length > 1) break; // the headings around belong to other things
  }
  return "";
}
/** a link to the site's own first page */
function toHome(h: string, c: FixCtx): boolean {
  try {
    const u = new URL(h, c.pageUrl), host = (x: string) => new URL(x, c.pageUrl).hostname.replace(/^www\./, "");
    return !!h && host(h) === host(c.pageUrl) && /^\/?$/.test(u.pathname) && !u.hash;
  } catch {
    return false;
  }
}
const decode = (x: string) => {
  try {
    return decodeURIComponent(x);
  } catch {
    return x;
  }
};
/** what the site calls itself: og:site_name, or the short side of the title */
function siteName(c: FixCtx): string {
  const og = norm(attr(c.doc.querySelector('meta[property="og:site_name"]'), "content"));
  if (og) return cut(og, 60);
  const parts = c.title.split(/\s[|\-\u2013\u2014\u00b7]\s/).map(norm).filter(Boolean);
  // the side of the title that looks like the site's address; without one, a person fills it in
  let host = "";
  try {
    host = new URL(c.pageUrl).hostname.toLowerCase().replace(/^www\./, "").split(".")[0].replace(/[^a-z0-9]/g, "");
  } catch { /* keep empty */ }
  const hit = parts.find((x) => {
    const w = x.toLowerCase().replace(/[^a-z0-9]/g, "");
    return w.length > 2 && host.length > 2 && (w.includes(host) || host.includes(w));
  });
  return hit ? hit.slice(0, 60) : "";
}
function fromSlug(href: string, base: string): string {
  try {
    const u = new URL(href, base);
    if (!/^https?:$/.test(u.protocol)) return "";
    const last = decodeURIComponent(u.pathname.replace(/\/+$/, "").split("/").pop() || "").replace(/\.(html?|php|aspx?)$/i, "");
    return nameFromFile(last + ".html");
  } catch {
    return "";
  }
}

// ---------- form labels ----------
const FIELDS: [RegExp, string, string][] = [
  [/^e-?mail|[_\[-]e-?mail|דוא"?ל|מייל/i, "Email", "דוא\"ל"],
  [/(^|[_\[\s-])(phone|tel|telephone|mobile)([_\]\s-]|\d|$)|טלפון|נייד/i, "Phone", "טלפון"],
  [/first.?name|^fname|שם פרטי/i, "First name", "שם פרטי"],
  [/last.?name|^lname|surname|שם משפחה/i, "Last name", "שם משפחה"],
  [/(^|[_\[\s-])(company|organi[sz]ation)|חברה/i, "Company", "חברה"],
  [/(^|[_\[\s-])subject|נושא/i, "Subject", "נושא"],
  [/(^|[_\[\s-])(message|comments?)([_\]\s-]|$)|הודעה|תגובה/i, "Message", "הודעה"],
  [/^(search|query|q|s)$|(^|[_\[\s-])search([_\]\s-]|$)|חיפוש/i, "Search", "חיפוש"],
  [/(^|[_\[\s-])city([_\]\s-]|$)|^עיר/i, "City", "עיר"],
  [/(^|[_\[\s-])address([_\]\s-]|\d|$)|כתובת/i, "Address", "כתובת"],
  [/(^|[_\[\s-])(zip|zipcode|postcode|postal)([_\]\s-]|$)|מיקוד/i, "Postcode", "מיקוד"],
  [/(^|[_\[\s-])country([_\]\s-]|$)|מדינה/i, "Country", "מדינה"],
  [/(^|[_\[\s-])(quantity|qty)([_\]\s-]|$)|כמות/i, "Quantity", "כמות"],
  [/^password|סיסמ/i, "Password", "סיסמה"],
  [/^(sort|sort.?by|orderby)$|מיון/i, "Sort by", "מיון לפי"],
  [/^(your.?|full.?|contact.?)?name$|^שם( מלא)?$/i, "Name", "שם"],
];

// ---------- colour ----------
type RGB = [number, number, number];
const lum = (c: RGB) => {
  const f = (v: number) => (v /= 255) <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
};
export const ratio = (a: RGB, b: RGB) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
const hex = (c: RGB) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
/** the closest shade of the same colour that passes: mixes toward black or white, whichever the background allows */
export function passing(fg: RGB, bg: RGB, need: number): RGB | null {
  for (const to of (lum(bg) > 0.18 ? [0, 255] : [255, 0])) {
    for (let k = 0.02; k <= 1.0001; k += 0.02) {
      const c = fg.map((v) => Math.round(v + (to - v) * k)) as RGB;
      if (ratio(c, bg) >= need) return c;
    }
  }
  return null;
}

const COMMON: [string, RegExp][] = [
  ["en", /\b(the|and|for|with|you|your|our|from|this|are)\b/gi],
  ["fr", /\b(les|des|une|pour|avec|vous|nous|dans|est|sur)\b/gi],
  ["de", /\b(der|die|und|das|mit|wir|sie|ist|auf|nicht)\b/gi],
  ["es", /\b(los|las|para|con|una|por|que|del|nuestro|como)\b/gi],
  ["it", /\b(gli|della|per|con|una|che|sono|nostro|alla|dei)\b/gi],
];
function langGuess(c: FixCtx): { lang: string; dir: string } {
  if (c.hebrew) return { lang: "he", dir: "rtl" };
  const t = norm(c.doc.body?.textContent).slice(0, 20000);
  const n = (re: RegExp) => (t.match(re) || []).length;
  const ar = n(/[\u0620-\u064a]/g), ru = n(/[\u0400-\u04ff]/g), la = n(/[A-Za-z]/g);
  if (ar > 40 && ar > la) return { lang: "ar", dir: "rtl" };
  if (ru > 40 && ru > la) return { lang: "", dir: "" };
  const best = COMMON.map(([l, re]) => [l, n(re)] as [string, number]).sort((a, b) => b[1] - a[1]);
  return best[0][1] >= 8 && best[0][1] >= best[1][1] * 2 ? { lang: best[0][0], dir: "" } : { lang: "", dir: "" };
}
/** change one property of an inline style and leave the rest exactly as written (urls with ";" inside, !important, order) */
const styleEdit = (el: any, prop: string, val: string) => {
  const css = attr(el, "style"), parts: string[] = [];
  let cur = "", depth = 0, q = "";
  for (const ch of css) {
    if (q) q = ch === q ? "" : q;
    else if (ch === '"' || ch === "'") q = ch;
    else if (ch === "(") depth++;
    else if (ch === ")") depth = Math.max(0, depth - 1);
    if (ch === ";" && !q && !depth) {
      parts.push(cur);
      cur = "";
    } else cur += ch;
  }
  if (cur.trim()) parts.push(cur);
  let done = false;
  const out = parts.map((x) => {
    if (x.split(":")[0].trim().toLowerCase() !== prop) return x;
    done = true;
    return `${/^\s*/.exec(x)![0]}${prop}:${/:\s/.test(x) ? " " : ""}${val}${/!\s*important/i.test(x) ? " !important" : ""}`;
  });
  if (!done) out.push(`${out.length ? " " : ""}${prop}: ${val}`);
  return out.join(";");
};

/** extra facts the check already knows about an element (the level a heading should have, the two colours it measured) */
export interface Meta {
  bad?: string[];
  level?: number;
  /** how many more headings of the same level follow in the same part */
  run?: number;
  fg?: RGB;
  bg?: RGB;
  need?: number;
}

export function ownFix(id: string, el: any, c: FixCtx, meta: Meta = {}): OwnFix | null {
  try {
    const f = make(id, el, c, meta);
    if (!f) return f;
    if (/…/.test(f.after) && !/…/.test(words(el))) f.part = true;
    // two changes to one tag: each starts from the page as it is, so the second must not undo the first
    if (c.touched.has(el) && f.before.startsWith("<" + tag(el))) f.note = (f.note ? f.note + " " : "") + (c.hebrew ? "לתגית הזאת יש עוד תיקון בדוח. עשו את שני השינויים על אותה תגית." : "This tag has another fix in this report. Make both changes on the same tag.");
    c.touched.add(el);
    return f;
  } catch {
    return null; // the general sample code still shows
  }
}

function make(id: string, el: any, c: FixCtx, meta: Meta): OwnFix | null {
  if (!el) return null;
  const he = c.hebrew, t = tag(el);
  const P = (en: string, h: string) => `[${he ? h : en}]`; // a blank a person fills in
  /** an id nobody uses yet; the same field always gets the same one */
  const newId = (x: any, base: string): string => {
    const old = c.given.get(x);
    if (old) return old;
    let b = base.replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "") || "field";
    if (!/^[A-Za-z]/.test(b)) b = "f-" + b;
    let id = b;
    for (let k = 2; c.ids.has(id); k++) id = `${b}-${k}`;
    c.ids.add(id);
    c.given.set(x, id);
    return id;
  };
  /** the first name that no other address on this page already has */
  const own = (el: any, list: string[], wrap = (x: string) => x): string => {
    let to = attr(el, "href").split("#")[0];
    try {
      to = new URL(to, c.pageUrl).href.replace(/\/$/, "");
    } catch { /* compare as written */ }
    for (const x of list.filter(Boolean)) {
      const k = wrap(x).toLowerCase(), had = c.names.get(k);
      if (had !== undefined && had !== to) continue;
      c.names.set(k, to);
      return x;
    }
    return "";
  };
  const same = (before: string, after: string, check = false): OwnFix | null => before === after ? null : { before, after, ...(check ? { check: true } : {}) };
  switch (id) {
    case "html-lang": {
      const g = langGuess(c);
      return same(open(el), open(el, { set: { lang: g.lang || P("language code, for example en", "קוד השפה, למשל en"), ...(g.dir ? { dir: g.dir } : {}) }, drop: ["xml:lang"] }), !g.lang);
    }
    case "html-lang-mismatch":
      return same(open(el), open(el, { set: { lang: "he", dir: "rtl" } }));
    case "html-dir":
      return same(open(el), open(el, { set: { dir: "rtl" } }));
    case "page-title": {
      const h1 = words(c.doc.querySelector("h1")) || words(c.doc.querySelector("h2")), site = attr(c.doc.querySelector('meta[property="og:site_name"]'), "content"), og = attr(c.doc.querySelector('meta[property="og:title"]'), "content");
      let host = "";
      try {
        host = new URL(c.pageUrl).hostname.replace(/^www\./, "");
      } catch { /* keep empty */ }
      const txt = norm(og) || [h1, norm(site) || host].filter(Boolean).join(" | ");
      return { before: he ? "<!-- אין title בעמוד -->" : "<!-- the page has no title -->", after: `<title>${escT(cut(txt || P("What this page is about", "על מה העמוד הזה"), 70))}</title>`, check: true };
    }
    case "meta-viewport": {
      const v = attr(el, "content").split(/[,;]/).map((x) => x.trim()).filter((x) => x && !/^(user-scalable|maximum-scale|minimum-scale)\s*=/i.test(x)).join(", ");
      return same(open(el), open(el, { set: { content: v || "width=device-width, initial-scale=1" } }));
    }
    case "meta-refresh":
      return { before: open(el), after: he ? "<!-- למחוק את השורה הזאת -->" : "<!-- delete this line -->" };
    case "img-alt":
    case "img-alt-suspicious": {
      const link = up(el, (e) => tag(e) === "a" && has(e, "href")) || (t === "area" ? el : null);
      const inLink = link && link !== el ? words(link) : "";
      if (inLink) return same(open(el), open(el, { set: { alt: "" } })); // the link already has words: the picture adds nothing
      const fig = up(el, (e) => tag(e) === "figure");
      const cap = fig ? words(fig.querySelector("figcaption")) : "";
      const file = attr(el, "data-src") || attr(el, "data-lazy-src") || attr(el, "src");
      // on a Hebrew page an English file name is not a description a visitor can use
      const fits = (s: string) => he && !/[\u05d0-\u05ea]/.test(s) ? "" : s;
      const home = !!link && toHome(attr(link, "href"), c), fromFile = nameFromFile(file), site = siteName(c);
      // "acme-logo.png" and "logo.png" are this site's logo; "nike-logo.png" is somebody else's
      const brand = fromFile.toLowerCase().replace(/logo|white|black|dark|light|header|footer|main|site|web|mobile|desktop|small|large|new|final|copy|\d+/g, " ").replace(/[^a-z\u05d0-\u05ea]+/g, "");
      const ours = !brand || site.toLowerCase().replace(/[^a-z\u05d0-\u05ea]+/g, "").includes(brand);
      const social = link ? pick(SITES, attr(link, "href"), he) : "", slug = link ? fits(fromSlug(attr(link, "href"), c.pageUrl)) : "";
      const w = norm(attr(el, "title")) || (cap && !link ? cut(cap, 90) : "") || (home ? site || (he ? "דף הבית" : "Home page") : "") || (!link && /logo/i.test(file + " " + hints(el)) && ours ? site : "") ||
        (link ? own(link, [norm(attr(link, "title")), norm(attr(link, "aria-label")), social, cap ? cut(cap, 90) : "", nearHeading(link), fits(fromFile), slug, social && slug ? `${social}: ${slug}` : ""]) : fits(fromFile));
      const blank = link ? P("Where the link goes", "לאן הקישור מוביל") : P("What the picture shows", "מה רואים בתמונה");
      return same(open(el), open(el, { set: { alt: w || blank } }), true);
    }
    case "input-image-alt": {
      const w = pick(ACTIONS, hints(el) + " " + attr(el, "src"), he);
      return same(open(el), open(el, { set: { alt: w || P("What the button does", "מה הכפתור עושה") } }), true);
    }
    case "svg-img-name": {
      const w = pick(ICONS, hints(el), he) || pick(ACTIONS, hints(el), he);
      return same(open(el), open(el, { set: { "aria-label": w || P("What the drawing shows", "מה רואים בציור") } }), true);
    }
    case "form-label":
    case "select-name":
    case "label-placeholder-only": {
      const ph = norm(attr(el, "placeholder")).replace(/[*:]+$/, "").trim();
      // the words are already there, only not connected: connect them instead of writing them twice
      if (!attr(el, "aria-label") && !["checkbox", "radio"].includes(attr(el, "type").toLowerCase())) {
        const near = el.previousElementSibling;
        if (near && tag(near) === "label" && !has(near, "for") && words(near) && !near.querySelector("input,select,textarea")) {
          const old = attr(el, "id"), fid = old || newId(el, (attr(el, "name") || t) + "-field");
          return { before: `${whole(near)}\n${open(el)}`, after: `${whole(near, { set: { for: fid } })}\n${open(el, old ? {} : { set: { id: fid } })}`, check: true };
        }
      }
      const key = [attr(el, "type"), attr(el, "name"), attr(el, "id"), attr(el, "autocomplete")].join(" ");
      const first = t === "select" ? norm(words(el.querySelector("option"))) : "";
      const w = ph || attr(el, "type") !== "text" && pick(FIELDS, attr(el, "type"), he) || pick(FIELDS, attr(el, "name"), he) || pick(FIELDS, attr(el, "id"), he) || pick(FIELDS, key, he) || (/^(choose|select|בחר)/i.test(first) ? first : "");
      const type = attr(el, "type").toLowerCase(), pickOne = type === "checkbox" || type === "radio";
      const addId = !attr(el, "id"), fid = attr(el, "id") || newId(el, (attr(el, "name").replace(/\[\]$/, "") || t) + (pickOne && attr(el, "value") ? "-" + attr(el, "value") : "-field"));
      const now = open(el, addId ? { set: { id: fid } } : {});
      const said = pickOne && !w ? norm(attr(el, "value")).replace(/^(on|yes|1|true)$/i, "") : w;
      const after = pickOne
        ? `${now}\n<label for="${escA(fid)}">${escT(said || P("What ticking this means", "מה המשמעות של הסימון"))}</label>`
        : `<label for="${escA(fid)}">${escT(w || (t === "select" ? P("What to choose here", "מה בוחרים כאן") : P("What to type here", "מה כותבים כאן")))}</label>\n${now}`;
      return { before: open(el), after, check: true };
    }
    case "button-name": {
      const w = norm(attr(el, "title")) || pick(ACTIONS, hints(el), he) || pick(ICONS, hints(el), he);
      const lab = w || P("What the button does", "מה הכפתור עושה");
      return same(open(el), open(el, { set: t === "input" ? { value: lab } : { "aria-label": lab } }), true);
    }
    case "link-name": {
      // a picture is the whole link: its description names the link too, so one change fixes both
      const pic = (Array.from(el.querySelectorAll?.("img") || []) as any[]).find((x) => !norm(attr(x, "alt")));
      if (pic && !words(el)) return make("img-alt", pic, c, meta);
      const h = attr(el, "href");
      let w = "";
      if (/^tel:/i.test(h)) w = (he ? "חייגו " : "Call ") + decode(h.slice(4)).replace(/[^\d+*-]/g, "");
      else if (/^mailto:/i.test(h)) w = (he ? "מייל אל " : "Email ") + decode(h.slice(7).split("?")[0]);
      else {
        const home = toHome(h, c);
        const slug = fromSlug(h, c.pageUrl);
        const say = he && !/[\u05d0-\u05ea]/.test(slug) ? "" : slug, social = pick(SITES, h, he);
        w = (home ? (he ? "דף הבית" : "Home page") : "") || own(el, [social, pick(ICONS, hints(el), he), pick(ACTIONS, hints(el), he), nearHeading(el), say, social && say ? `${social}: ${say}` : ""]);
      }
      return same(open(el), open(el, { set: { "aria-label": w || P("Where the link goes", "לאן הקישור מוביל") } }), true);
    }
    case "link-vague": {
      const now = words(el);
      if (!now) return null;
      const slug = fromSlug(attr(el, "href"), c.pageUrl), near = own(el, [nearHeading(el), he && !/[\u05d0-\u05ea]/.test(slug) ? "" : slug], (x) => `${now}: ${x}`);
      return same(whole(el), whole(el, { set: { "aria-label": `${now}: ${near || P("about what", "על מה")}` } }), true);
    }
    case "new-window": {
      // a link with a picture or a whole card inside keeps its own words: a label would hide them
      const own = norm(attr(el, "aria-label")), now = words(el), kids = Array.from(el.children || []).length, note = he ? "(נפתח בחלון חדש)" : "(opens in a new window)";
      if (!own && (kids || !now || now.length > 60)) return null;
      return same(whole(el), whole(el, { set: { "aria-label": `${own || now} ${note}` } }));
    }
    case "empty-heading":
      if (Array.from(el.children || []).length) return null; // a logo or a link sits in it: only its own words are missing
      return { before: whole(el, {}, ""), after: whole(el, {}, P("The title of this part, or delete the line", "הכותרת של החלק הזה, או למחוק את השורה")), check: true };
    case "heading-order": {
      if (!meta.level || !/^h[1-6]$/.test(t)) return null;
      const kids = Array.from(el.children || []).length || words(el).length > 120;
      const f = same(kids ? `${open(el)} … </${t}>` : whole(el), whole(el, { name: "h" + meta.level }));
      if (f) f.note = meta.run ? (he ? `אחרי הכותרת הזאת יש באותו חלק עוד כותרות ${t}: ${meta.run}. שנו גם אותן ל-h${meta.level}, ושמרו על העיצוב ב-CSS.` : `Change the other ${t} headings that follow in the same part to h${meta.level} too (${meta.run} more), and keep the look with CSS.`)
        : (he ? "שמרו על המראה ב-CSS: משתנה רק שם התגית." : "Keep the look with CSS: only the tag's name changes.");
      return f;
    }
    case "missing-h1": {
      const side = (x: any) => up(x, (e) => ["footer", "nav", "aside", "dialog"].includes(tag(e)) || /cookie|consent|popup|modal|banner|widget|sidebar|newsletter/i.test(attr(e, "class") + " " + attr(e, "id")) || has(e, "hidden") || attr(e, "aria-hidden") === "true");
      const h = Array.from(c.doc.querySelectorAll("h2,h3")).find((x: any) => words(x) && !/cookie|privacy|עוגיות|פרטיות/i.test(words(x)) && !side(x)) as any;
      if (h) {
        const plain = !Array.from(h.children || []).length && words(h).length <= 120;
        return { before: plain ? whole(h) : `${open(h)} … </${tag(h)}>`, after: whole(h, { name: "h1" }), check: true, note: he ? "אם אחריה באות כותרות h3, הפכו אותן ל-h2. שמרו על המראה ב-CSS." : "If h3 headings come right after it, make them h2. Keep the look with CSS." };
      }
      const ti = norm(c.title.split(/\s[|\-\u2013\u2014]\s/)[0]);
      return { before: he ? "<!-- אין h1 בעמוד -->" : "<!-- the page has no h1 -->", after: `<h1>${escT(cut(ti || P("The main title of the page", "הכותרת הראשית של העמוד"), 80))}</h1>`, check: true };
    }
    case "landmark-main": {
      const no = (x: any) => ["header", "footer", "nav", "aside", "dialog"].includes(tag(x)) || has(x, "hidden") || attr(x, "aria-hidden") === "true" || /popup|modal|offcanvas|sidebar|(^|[\s_-])(menu|bar)([\s_-]|$)/i.test(attr(x, "class") + " " + attr(x, "id"));
      for (const q of ["#main", "#content", "#main-content", "#page-content", "#primary", ".main-content", ".site-content", ".page-content", ".main"]) {
        for (const x of Array.from(c.doc.querySelectorAll(q)) as any[]) {
          if (!["div", "section"].includes(tag(x)) || no(x) || up(x, no) || x.querySelector("header nav, footer, body > nav") || words(x).length < 40) continue;
          return { before: open(x) + " … </" + tag(x) + ">", after: open(x, { name: "main", drop: ["role"] }) + " … </main>", check: true };
        }
      }
      return null;
    }
    case "landmark-nav": {
      const host = new URL(c.pageUrl).hostname.replace(/^www\./, "");
      const mine = (u: any) => (Array.from(u.querySelectorAll("a[href]")) as any[]).filter((a) => !/^(https?:)?\/\//i.test(attr(a, "href")) || attr(a, "href").includes(host)).length;
      const ul = (Array.from(c.doc.querySelectorAll("header ul, ul.menu, ul.nav, ul#menu, ul.navbar-nav, .menu > ul, .main-menu ul")) as any[]).find((u) => !up(u, (e) => tag(e) === "footer") && mine(u) >= 3);
      if (!ul) return null;
      return { before: open(ul) + " … </ul>", after: `<nav aria-label="${he ? "ראשי" : "Main"}">\n  ${open(ul)} … </ul>\n</nav>`, check: true };
    }
    case "skip-link": {
      const m = c.doc.querySelector('main[id], #main, #content, #main-content, #page-content, #primary');
      if (!m) return null; // no place to jump to yet: the general advice explains both steps
      const b = open(c.doc.body || el);
      return { before: b, after: `${b}\n<a class="skip" href="#${escA(attr(m, "id"))}">${he ? "דלגו לתוכן" : "Skip to content"}</a>\n<style>.skip:not(:focus){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}</style>` };
    }
    case "duplicate-id-ref": {
      const id0 = attr(el, "id"), field = ["input", "select", "textarea"].includes(t);
      const labs = (Array.from(c.doc.querySelectorAll("label")) as any[]).filter((l) => attr(l, "for") === id0);
      if (field && labs.length !== 2) return null; // whose label it is can't be told from the code
      const id2 = newId(el, id0);
      if (!field) return { before: open(el), after: open(el, { set: { id: id2 } }), check: true };
      return { before: `${whole(labs[1])}\n${open(el)}`, after: `${whole(labs[1], { set: { for: id2 } })}\n${open(el, { set: { id: id2 } })}`, check: true };
    }
    case "aria-ref-missing": {
      const gone = ["aria-labelledby", "aria-describedby"].filter((a) => attr(el, a) && attr(el, a).split(/\s+/).filter(Boolean).every((x) => !c.doc.getElementById(x)));
      return gone.length ? same(open(el), open(el, { drop: gone })) : null;
    }
    case "tabindex-positive":
      return same(open(el), (["button", "input", "select", "textarea"].includes(t) || t === "a" && has(el, "href")) ? open(el, { drop: ["tabindex"] }) : open(el, { set: { tabindex: "0" } }));
    case "aria-role-invalid":
      return same(open(el), open(el, { drop: ["role"] }));
    case "aria-attr-invalid": {
      const typo: Record<string, string> = { "aria-labeledby": "aria-labelledby", "aria-labelled": "aria-labelledby", "aria-lable": "aria-label", "aria-labled": "aria-label", "aria-role": "role", "aria-expand": "aria-expanded", "aria-discribedby": "aria-describedby", "aria-description": "aria-description" };
      const bad = (el.getAttributeNames?.() || []).filter((n: string) => n.startsWith("aria-") && meta.bad?.includes(n));
      if (!bad.length) return null;
      const set: Record<string, string> = {};
      for (const b of bad) {
        const to = typo[b], v = attr(el, b);
        if (!to || to === b || has(el, to)) continue;
        if (/by$/.test(to) && !v.split(/\s+/).filter(Boolean).every((x) => c.doc.getElementById(x))) {
          // the name points at nothing, or the words themselves were written there
          if (to === "aria-labelledby" && /\s|[\u05d0-\u05ea]/.test(v.trim()) && !has(el, "aria-label")) set["aria-label"] = v;
          continue;
        }
        set[to] = v;
      }
      return same(open(el), open(el, { drop: bad, set }), true);
    }
    case "frame-title": {
      const s = attr(el, "src") || attr(el, "data-src");
      const w = /youtube|youtu\.be|vimeo/i.test(s) ? (he ? "סרטון: " : "Video: ") + (nearHeading(el) || P("what it is about", "על מה הסרטון")) : (pick(SITES, s, he) || pick(ICONS, s, he)) || (/calendly|booking/i.test(s) ? (he ? "קביעת תור" : "Book a time") : "") || (/form/i.test(s) ? (he ? "טופס" : "Form") : "");
      return same(whole(el, {}, ""), whole(el, { set: { title: w || P("What the frame holds", "מה יש במסגרת") } }, ""), true);
    }
    case "autoplay-audio":
      return same(open(el, {}), open(el, { drop: ["autoplay"], set: { controls: "" } }));
    case "autoplay-no-pause":
      return same(open(el, {}), open(el, { set: { controls: "" } }));
    case "video-captions":
      return { before: open(el, {}), after: whole(el, {}, `\n  …\n  <track kind="captions" src="${P("captions file", "קובץ כתוביות")}.vtt" srclang="${he ? "he" : "en"}" label="${he ? "עברית" : "English"}" default>\n`), check: true };
    case "blink-marquee":
      return Array.from(el.children || []).length ? null : { before: whole(el, {}, escT(words(el))), after: whole(el, { name: "p", drop: ["behavior", "direction", "scrollamount", "scrolldelay", "loop", "truespeed", "bgcolor", "width", "height", "hspace", "vspace"] }, escT(words(el))) };
    case "table-headers": {
      const row = el.querySelector("tr"), kids = Array.from(row?.children || []) as any[], cells = kids.filter((x) => tag(x) === "td");
      // only a plain first row can be rewritten safely: no spans, classes or links lost on the way
      if (!cells.length || cells.length !== kids.length || cells.length > 6 || cells.some((k) => (k.getAttributeNames?.() || []).length || Array.from(k.children || []).length || words(k).length > 60) || (row.getAttributeNames?.() || []).length) return null;
      const line = (n: string, x = "") => "<tr>\n" + cells.map((k) => `  <${n}${x}>${escT(words(k))}</${n}>`).join("\n") + "\n</tr>";
      return { before: line("td"), after: line("th", ' scope="col"'), check: true };
    }
    case "list-structure": {
      const all = (Array.from(el.parentElement?.children || []) as any[]).filter((x) => tag(x) === "li");
      if (all[0] !== el || all.length > 6 || (all.length > 1 && all.length !== el.parentElement.children.length)) return null;
      if (all.some((x) => Array.from(x.children || []).length || words(x).length > 120)) return null;
      const lis = all.map((x) => whole(x));
      return { before: lis.join("\n"), after: `<ul>\n${lis.map((x) => "  " + x).join("\n")}\n</ul>` };
    }
    case "small-text":
      if (/font-size\s*:\s*[\d.]+\s*(r?em|%|ex|ch|v[wh])/i.test(attr(el, "style"))) return null; // depends on the text around it
      return same(whole(el), whole(el, { set: { style: styleEdit(el, "font-size", "14px") } }));
    case "color-contrast": {
      if (!meta.fg || !meta.bg) return null;
      const n = passing(meta.fg, meta.bg, meta.need || 4.5);
      if (!n) return null;
      const f = (x: number) => (Math.floor(x * 10) / 10).toFixed(1);
      return { before: whole(el), after: whole(el, { set: { style: styleEdit(el, "color", hex(n)) } }), note: he ? `הניגודיות עולה מ-${f(ratio(meta.fg, meta.bg))}:1 ל-${f(ratio(n, meta.bg))}:1.` : `Contrast goes from ${f(ratio(meta.fg, meta.bg))}:1 to ${f(ratio(n, meta.bg))}:1.` };
    }
    case "autocomplete-valid": {
      const ty = attr(el, "type").toLowerCase(), n = [attr(el, "name"), attr(el, "id")];
      const is = (re: RegExp) => n.some((x) => re.test(x));
      if (is(/card|cc[_-]?(num|exp|cvc|cvv)|cvv|cvc|otp|code|pin|token|search/i)) return same(open(el), open(el, { drop: ["autocomplete"] }), true);
      const v = ty === "email" || is(/^e-?mail$/i) ? "email" : ty === "tel" || is(/^(phone|tel|telephone|mobile)$/i) ? "tel" : is(/^(first[_-]?name|fname)$/i) ? "given-name" : is(/^(last[_-]?name|lname|surname)$/i) ? "family-name" : is(/^(name|full[_-]?name|your[_-]?name)$/i) ? "name" : "";
      return same(open(el), v ? open(el, { set: { autocomplete: v } }) : open(el, { drop: ["autocomplete"] }), true);
    }
    case "required-indicator":
      return same(open(el), open(el, { set: { required: "" } }));
    case "form-errors":
      return same(open(el, {}), open(el, { set: { role: "alert" } }));
    case "a11y-statement":
      return { before: he ? "<!-- אין קישור להצהרת נגישות בקוד העמוד -->" : "<!-- no link to an accessibility statement in the page code -->", after: `<a href="/accessibility-statement">${he ? "הצהרת נגישות" : "Accessibility statement"}</a>`, check: true, note: he ? "קודם פרסמו עמוד עם ההצהרה, ואז קשרו לכתובת שלו. טיוטה מחכה בדוח הזה." : "Publish the statement page first, then link to its address. A draft is in this report." };
  }
  return null; // nested controls, focus styles and the like need a person's judgement: the general advice stays
}

/** other pages of the same site, the ones in the menu first */
export function sitePages(doc: any, pageUrl: string, max = 12): { url: string; text: string }[] {
  let base: URL;
  try {
    base = new URL(pageUrl);
  } catch {
    return [];
  }
  const host = (h: string) => h.toLowerCase().replace(/^www\./, "");
  const key = (u: URL) => u.pathname.replace(/\/+$/, "").toLowerCase() || "/";
  const seen = new Map<string, { url: string; text: string; w: number }>();
  const here = key(base);
  let i = 0;
  for (const a of doc.querySelectorAll("a[href]")) {
    if (++i > 1500) break;
    let u: URL;
    try {
      u = new URL(attr(a, "href").trim(), base);
    } catch {
      continue;
    }
    if (!/^https?:$/.test(u.protocol) || host(u.hostname) !== host(base.hostname) || u.port !== base.port) continue;
    if (u.search && /(add-to-cart|logout|signout|action=|delete|remove|unsubscribe|token|session)/i.test(u.search)) continue;
    if (/\.(pdf|jpe?g|png|gif|webp|svg|zip|docx?|xlsx?|pptx?|mp[34]|ics|xml|rss)$/i.test(u.pathname)) continue;
    if (/(logout|log-out|signout|sign-out|unsubscribe|wp-login|wp-admin|\/cart\/?$|\/feed\/?$|cdn-cgi)/i.test(u.pathname)) continue;
    const k = key(u);
    if (k === here) continue;
    u.search = "";
    u.hash = "";
    const txt = cut(norm(a.textContent) || norm(attr(a, "aria-label")), 60);
    let w = 1;
    for (let e = a.parentElement, d = 0; e && d < 12; e = e.parentElement, d++) {
      if (tag(e) === "nav" || tag(e) === "header" || /(^|[\s_-])(menu|nav)([\s_-]|$)/i.test(attr(e, "class") + " " + attr(e, "id"))) {
        w = 5;
        break;
      }
    }
    if (/contact|checkout|book|pricing|price|shop|product|service|about|צור|קשר|מחיר|חנות|שירות|אודות/i.test(k + " " + txt)) w += 3;
    if (k.split("/").length > 4) w -= 1;
    const old = seen.get(k);
    if (old) {
      old.w = Math.max(old.w, w);
      if (!old.text) old.text = txt;
    } else seen.set(k, { url: u.href, text: txt, w });
  }
  return [...seen.values()].sort((a, b) => b.w - a.w).slice(0, max).map(({ url, text }) => ({ url, text }));
}
