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
}
export interface FixCtx {
  doc: any;
  pageUrl: string;
  hebrew: boolean;
  title: string;
}

const tag = (el: any) => (el?.nodeName || "").toLowerCase();
const attr = (el: any, n: string): string => el?.getAttribute?.(n) ?? "";
const has = (el: any, n: string) => !!el?.hasAttribute?.(n);
const norm = (s: any) => String(s ?? "").replace(/\s+/g, " ").trim();
const escA = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const escT = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const VOID = new Set(["img", "input", "meta", "br", "hr", "link", "area", "source", "track"]);
const MAX_VAL = 160;
const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);

type Edit = { set?: Record<string, string>; drop?: string[]; name?: string };
/** the opening tag as it stands in the page, with some attributes changed */
function open(el: any, e: Edit = {}): string {
  const set = { ...(e.set || {}) }, drop = new Set(e.drop || []);
  let s = "<" + (e.name || tag(el));
  for (const n of el.getAttributeNames?.() || []) {
    if (drop.has(n)) continue;
    let v = attr(el, n);
    if (n in set) {
      v = set[n];
      delete set[n];
    } else if (v.length > MAX_VAL) v = cut(v, MAX_VAL); // very long values (srcset, inline data) are shown shortened
    s += v === "" && n !== "alt" ? ` ${n}` : ` ${n}="${escA(v)}"`;
  }
  for (const [n, v] of Object.entries(set)) s += v === "" && n !== "alt" ? ` ${n}` : ` ${n}="${escA(v)}"`;
  return s + ">";
}
const words = (el: any) => norm(el?.textContent);
function whole(el: any, e: Edit = {}, inner?: string): string {
  const t = e.name || tag(el);
  if (VOID.has(tag(el))) return open(el, e);
  const kids = Array.from(el.children || []).length;
  const body = inner ?? (kids ? "…" : escT(cut(words(el), 80)));
  return `${open(el, e)}${body}</${t}>`;
}
const up = (el: any, pred: (e: any) => boolean): any => {
  for (let e = el?.parentElement; e; e = e.parentElement) if (pred(e)) return e;
  return null;
};

// ---------- words taken from the page ----------
const NOISE = /^(img|image|images|photo|pic|picture|dsc|screenshot|banner|slide|slider|thumb|thumbnail|bg|background|icon|logo|untitled|default|final|copy|new|web|mobile|desktop|scaled|crop|cropped|resized|small|large|medium|big|min|opt|main|hero|header|footer|untitled|file|upload|uploads|asset|item|product|v\d+|x\d+|\d+x\d+|\d+px|[0-9a-f]{6,}|\d+)$/i;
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
const KNOWN: [RegExp, string, string][] = [
  [/facebook|fb\.com|\bfb\b/i, "Facebook", "פייסבוק"],
  [/instagram|\binsta\b/i, "Instagram", "אינסטגרם"],
  [/wa\.me|whatsapp/i, "WhatsApp", "וואטסאפ"],
  [/youtube|youtu\.be/i, "YouTube", "יוטיוב"],
  [/linkedin/i, "LinkedIn", "לינקדאין"],
  [/tiktok/i, "TikTok", "טיקטוק"],
  [/twitter|\/\/x\.com|x-twitter/i, "X", "X"],
  [/pinterest/i, "Pinterest", "פינטרסט"],
  [/telegram|t\.me/i, "Telegram", "טלגרם"],
  [/waze/i, "Directions in Waze", "ניווט ב-Waze"],
  [/maps\.google|google\.[a-z.]+\/maps|goo\.gl\/maps|maps\.app/i, "Map", "מפה"],
];
const ACTIONS: [RegExp, string, string][] = [
  [/hamburger|burger|menu|navbar-toggle|nav-toggle|offcanvas/i, "Open menu", "פתיחת התפריט"],
  [/close|dismiss|fa-times|icon-x\b/i, "Close", "סגירה"],
  [/search|magnif/i, "Search", "חיפוש"],
  [/cart|basket|bag\b/i, "Shopping cart", "עגלת קניות"],
  [/wish|favou?rite|heart/i, "Add to favourites", "הוספה למועדפים"],
  [/account|login|signin|sign-in|user\b/i, "My account", "החשבון שלי"],
  [/prev|arrow-left|chevron-left/i, "Previous", "הקודם"],
  [/next|arrow-right|chevron-right/i, "Next", "הבא"],
  [/pause/i, "Pause", "השהיה"],
  [/play/i, "Play", "הפעלה"],
  [/scroll-?top|back-?to-?top|totop|to-top/i, "Back to top", "חזרה לראש העמוד"],
  [/share/i, "Share", "שיתוף"],
  [/phone|\bcall\b|fa-phone/i, "Call us", "חייגו אלינו"],
  [/mail|envelope/i, "Email us", "שלחו לנו מייל"],
  [/subscribe|newsletter/i, "Subscribe", "הרשמה"],
  [/submit|send/i, "Send", "שליחה"],
];
const pick = (list: [RegExp, string, string][], s: string, he: boolean) => {
  const m = list.find((x) => x[0].test(s));
  return m ? (he ? m[2] : m[1]) : "";
};
/** the element's own class, id and icon names: "btn js-menu-toggle fa-bars" */
function hints(el: any): string {
  const out = [attr(el, "class"), attr(el, "id"), attr(el, "name"), attr(el, "data-action")];
  for (const k of Array.from(el?.querySelectorAll?.("i,svg,use,span,img") || []).slice(0, 6) as any[]) out.push(attr(k, "class"), attr(k, "href"), attr(k, "xlink:href"), attr(k, "src").split("/").pop() || "");
  return out.join(" ");
}
/** the name of the thing around the element: the nearest heading in the same card */
function nearHeading(el: any): string {
  let e = el;
  for (let i = 0; e && i < 5; i++, e = e.parentElement) {
    if (["body", "main", "html"].includes(tag(e))) break;
    const hs = Array.from(e.querySelectorAll?.("h1,h2,h3,h4,h5,h6") || []) as any[];
    if (hs.length > 3) break; // a list of cards: the nearest heading would be a guess
    const h = hs.find((x) => words(x));
    if (h) return cut(words(h), 70);
  }
  return "";
}
/** what the site calls itself: og:site_name, or the short side of the title */
function siteName(c: FixCtx): string {
  const og = norm(attr(c.doc.querySelector('meta[property="og:site_name"]'), "content"));
  if (og) return cut(og, 60);
  const parts = c.title.split(/\s[|\-\u2013\u2014\u00b7]\s/).map(norm).filter(Boolean);
  return parts.length > 1 ? parts.sort((a, b) => a.length - b.length)[0].slice(0, 60) : "";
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
  [/e-?mail|דוא"?ל|מייל/i, "Email", "דוא\"ל"],
  [/phone|tel\b|mobile|טלפון|נייד/i, "Phone", "טלפון"],
  [/first.?name|fname|שם פרטי/i, "First name", "שם פרטי"],
  [/last.?name|lname|surname|שם משפחה/i, "Last name", "שם משפחה"],
  [/company|business|חברה|עסק/i, "Company", "חברה"],
  [/subject|נושא/i, "Subject", "נושא"],
  [/message|comment|textarea|הודעה|תגובה/i, "Message", "הודעה"],
  [/search|query|^q$|^s$|חיפוש/i, "Search", "חיפוש"],
  [/city|עיר/i, "City", "עיר"],
  [/address|כתובת/i, "Address", "כתובת"],
  [/zip|postal|מיקוד/i, "Postcode", "מיקוד"],
  [/country|מדינה/i, "Country", "מדינה"],
  [/quantity|qty|כמות/i, "Quantity", "כמות"],
  [/password|סיסמ/i, "Password", "סיסמה"],
  [/sort|orderby/i, "Sort by", "מיון לפי"],
  [/date|תאריך/i, "Date", "תאריך"],
  [/name|שם/i, "Name", "שם"],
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

const EN_WORDS = /\b(the|and|for|with|you|your|our|from|this|are)\b/gi;
function langGuess(c: FixCtx): { lang: string; dir: string; sure: boolean } {
  if (c.hebrew) return { lang: "he", dir: "rtl", sure: true };
  const old = attr(c.doc.documentElement, "lang").toLowerCase();
  const fixCode: Record<string, string> = { heb: "he", eng: "en", ara: "ar", rus: "ru", fra: "fr", fre: "fr", deu: "de", ger: "de", spa: "es", ita: "it" };
  const m = Object.keys(fixCode).find((k) => old.startsWith(k));
  if (m) return { lang: fixCode[m], dir: m === "ara" || m === "heb" ? "rtl" : "", sure: true };
  const og = attr(c.doc.querySelector('meta[property="og:locale"]'), "content").slice(0, 2).toLowerCase();
  if (/^[a-z]{2}$/.test(og)) return { lang: og, dir: og === "he" || og === "ar" ? "rtl" : "", sure: true };
  const t = norm(c.doc.body?.textContent).slice(0, 20000);
  if ((t.match(EN_WORDS) || []).length >= 8) return { lang: "en", dir: "", sure: true };
  return { lang: "en", dir: "", sure: false };
}
const styleEdit = (el: any, prop: string, val: string) => {
  const parts = attr(el, "style").split(";").map((x) => x.trim()).filter(Boolean);
  const i = parts.findIndex((p) => p.split(":")[0].trim().toLowerCase() === prop);
  if (i >= 0) parts[i] = `${prop}: ${val}`;
  else parts.push(`${prop}: ${val}`);
  return parts.join("; ");
};

/** extra facts the check already knows about an element (the level a heading should have, the two colours it measured) */
export interface Meta {
  bad?: string[];
  level?: number;
  fg?: RGB;
  bg?: RGB;
  need?: number;
}

export function ownFix(id: string, el: any, c: FixCtx, meta: Meta = {}): OwnFix | null {
  try {
    return make(id, el, c, meta);
  } catch {
    return null; // the general sample code still shows
  }
}

function make(id: string, el: any, c: FixCtx, meta: Meta): OwnFix | null {
  if (!el) return null;
  const he = c.hebrew, t = tag(el);
  const P = (en: string, h: string) => `[${he ? h : en}]`; // a blank a person fills in
  const same = (before: string, after: string, check = false): OwnFix | null => before === after ? null : { before, after, ...(check ? { check: true } : {}) };
  switch (id) {
    case "html-lang": {
      const g = langGuess(c);
      return same(open(el), open(el, { set: { lang: g.lang, ...(g.dir ? { dir: g.dir } : {}) }, drop: ["xml:lang"] }), !g.sure);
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
      const w = norm(attr(el, "title")) || (link ? norm(attr(link, "title")) || norm(attr(link, "aria-label")) || pick(KNOWN, attr(link, "href"), he) : "") || (cap ? cut(cap, 90) : "") ||
        (/logo/i.test(file + " " + hints(el)) && siteName(c) || "") || (link ? nearHeading(link) : "") || fits(nameFromFile(file)) || (link ? fits(fromSlug(attr(link, "href"), c.pageUrl)) : "");
      const blank = link ? P("Where the link goes", "לאן הקישור מוביל") : P("What the picture shows", "מה רואים בתמונה");
      return same(open(el), open(el, { set: { alt: w || blank } }), true);
    }
    case "input-image-alt": {
      const w = pick(ACTIONS, hints(el) + " " + attr(el, "src"), he);
      return same(open(el), open(el, { set: { alt: w || P("What the button does", "מה הכפתור עושה") } }), true);
    }
    case "svg-img-name": {
      const w = pick(KNOWN, hints(el), he) || pick(ACTIONS, hints(el), he);
      return same(whole(el, {}, "…"), whole(el, { set: { "aria-label": w || P("What the drawing shows", "מה רואים בציור") } }, "…"), true);
    }
    case "form-label":
    case "select-name":
    case "label-placeholder-only": {
      const ph = norm(attr(el, "placeholder")).replace(/[*:]+$/, "").trim();
      const key = [attr(el, "type"), attr(el, "name"), attr(el, "id"), attr(el, "autocomplete")].join(" ");
      const first = t === "select" ? norm(words(el.querySelector("option"))) : "";
      const w = ph || attr(el, "type") !== "text" && pick(FIELDS, attr(el, "type"), he) || pick(FIELDS, attr(el, "name"), he) || pick(FIELDS, attr(el, "id"), he) || pick(FIELDS, key, he) || (/^(choose|select|בחר)/i.test(first) ? first : "");
      let fid = attr(el, "id");
      const addId = !fid;
      if (addId) {
        fid = (attr(el, "name").replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "") || t) + "-field";
        if (!/^[A-Za-z]/.test(fid)) fid = "f-" + fid;
      }
      const type = attr(el, "type").toLowerCase();
      const after = type === "checkbox" || type === "radio"
        ? `${open(el, addId ? { set: { id: fid } } : {})}\n<label for="${escA(fid)}">${escT(w || P("What ticking this means", "מה המשמעות של הסימון"))}</label>`
        : `<label for="${escA(fid)}">${escT(w || P("What to type here", "מה כותבים כאן"))}</label>\n${open(el, addId ? { set: { id: fid } } : {})}`;
      return { before: open(el), after, check: true };
    }
    case "button-name": {
      const w = norm(attr(el, "title")) || pick(ACTIONS, hints(el), he) || pick(KNOWN, hints(el), he);
      const lab = w || P("What the button does", "מה הכפתור עושה");
      return same(whole(el, {}, VOID.has(t) ? "" : "…"), whole(el, { set: t === "input" ? { value: lab } : { "aria-label": lab } }, "…"), true);
    }
    case "link-name": {
      // a picture is the whole link: its description names the link too, so one change fixes both
      const pic = (Array.from(el.querySelectorAll?.("img") || []) as any[]).find((x) => !norm(attr(x, "alt")));
      if (pic && !words(el)) return make("img-alt", pic, c, meta);
      const h = attr(el, "href");
      let w = pick(KNOWN, h + " " + hints(el), he);
      if (/^tel:/i.test(h)) w = (he ? "חייגו " : "Call ") + h.slice(4).replace(/[^\d+*-]/g, "");
      else if (/^mailto:/i.test(h)) w = (he ? "מייל אל " : "Email ") + h.slice(7).split("?")[0];
      else if (!w) {
        const home = (() => {
          try {
            const u = new URL(h, c.pageUrl);
            return u.origin === new URL(c.pageUrl).origin && /^\/?$/.test(u.pathname) && !u.hash;
          } catch {
            return false;
          }
        })();
        const slug = fromSlug(h, c.pageUrl);
        w = (home ? (he ? "דף הבית" : "Home page") : "") || pick(ACTIONS, hints(el), he) || nearHeading(el) || (he && !/[\u05d0-\u05ea]/.test(slug) ? "" : slug);
      }
      return same(whole(el, {}, "…"), whole(el, { set: { "aria-label": w || P("Where the link goes", "לאן הקישור מוביל") } }, "…"), true);
    }
    case "link-vague": {
      const now = cut(words(el), 40), slug = fromSlug(attr(el, "href"), c.pageUrl), near = nearHeading(el) || (he && !/[\u05d0-\u05ea]/.test(slug) ? "" : slug);
      return same(whole(el, {}, escT(now)), whole(el, { set: { "aria-label": `${now}: ${near || P("about what", "על מה")}` } }, escT(now)), true);
    }
    case "new-window": {
      const now = cut(words(el), 60), name = norm(attr(el, "aria-label")) || now, note = he ? "(נפתח בחלון חדש)" : "(opens in a new window)";
      return name ? same(whole(el, {}, escT(now) || "…"), whole(el, { set: { "aria-label": `${name} ${note}` } }, escT(now) || "…")) : null;
    }
    case "empty-heading":
      return { before: whole(el, {}, Array.from(el.children || []).length ? "…" : ""), after: whole(el, {}, P("The title of this part, or delete the line", "הכותרת של החלק הזה, או למחוק את השורה")), check: true };
    case "heading-order": {
      if (!meta.level || !/^h[1-6]$/.test(t)) return null;
      const txt = escT(cut(words(el), 80));
      return same(whole(el, {}, txt), whole(el, { name: "h" + meta.level }, txt));
    }
    case "missing-h1": {
      const h = Array.from(c.doc.querySelectorAll("h2,h3")).find((x: any) => words(x)) as any;
      if (h) return { before: whole(h, {}, escT(cut(words(h), 80))), after: whole(h, { name: "h1" }, escT(cut(words(h), 80))), check: true };
      const ti = norm(c.title.split(/\s[|\-\u2013\u2014]\s/)[0]);
      return { before: he ? "<!-- אין h1 בעמוד -->" : "<!-- the page has no h1 -->", after: `<h1>${escT(cut(ti || P("The main title of the page", "הכותרת הראשית של העמוד"), 80))}</h1>`, check: true };
    }
    case "landmark-main": {
      const cand = c.doc.querySelector('#main, #content, #main-content, #page-content, #primary, .main-content, .site-content, .page-content, .main');
      if (!cand || tag(cand) !== "div" && tag(cand) !== "section") return null;
      return { before: open(cand) + " … </" + tag(cand) + ">", after: open(cand, { name: "main" }) + " … </main>" };
    }
    case "landmark-nav": {
      const ul = (Array.from(c.doc.querySelectorAll("header ul, #menu, .menu, .nav, ul")) as any[]).find((u) => tag(u) === "ul" && u.querySelectorAll("a[href]").length >= 3);
      if (!ul) return null;
      return { before: open(ul) + " … </ul>", after: `<nav aria-label="${he ? "ראשי" : "Main"}">\n  ${open(ul)} … </ul>\n</nav>` };
    }
    case "skip-link": {
      const m = c.doc.querySelector('main[id], #main, #content, #main-content, #page-content, #primary');
      const bodyEl = c.doc.body || el;
      return { before: open(bodyEl), after: `${open(bodyEl)}\n<a class="skip" href="#${escA(attr(m, "id") || "main")}">${he ? "דלגו לתוכן" : "Skip to content"}</a>`, check: !m };
    }
    case "duplicate-id-ref":
      return same(open(el), open(el, { set: { id: attr(el, "id") + "-2" } }));
    case "aria-ref-missing": {
      const gone = ["aria-labelledby", "aria-describedby"].filter((a) => attr(el, a) && attr(el, a).split(/\s+/).filter(Boolean).every((x) => !c.doc.getElementById(x)));
      return gone.length ? same(open(el), open(el, { drop: gone })) : null;
    }
    case "tabindex-positive":
      return same(open(el), ["a", "button", "input", "select", "textarea"].includes(t) ? open(el, { drop: ["tabindex"] }) : open(el, { set: { tabindex: "0" } }));
    case "aria-role-invalid":
      return same(open(el), open(el, { drop: ["role"] }));
    case "aria-attr-invalid": {
      const typo: Record<string, string> = { "aria-labeledby": "aria-labelledby", "aria-labelled": "aria-label", "aria-lable": "aria-label", "aria-labled": "aria-label", "aria-role": "role", "aria-expand": "aria-expanded", "aria-discribedby": "aria-describedby", "aria-description": "aria-description" };
      const bad = (el.getAttributeNames?.() || []).filter((n: string) => n.startsWith("aria-") && meta.bad?.includes(n));
      if (!bad.length) return null;
      const set: Record<string, string> = {};
      for (const b of bad) if (typo[b] && typo[b] !== b) set[typo[b]] = attr(el, b);
      return same(open(el), open(el, { drop: bad, set }));
    }
    case "aria-hidden-focus":
      return same(open(el), open(el, { set: { tabindex: "-1" } }));
    case "frame-title": {
      const s = attr(el, "src") || attr(el, "data-src");
      const w = /youtube|youtu\.be|vimeo/i.test(s) ? (he ? "סרטון: " : "Video: ") + (nearHeading(el) || P("what it is about", "על מה הסרטון")) : pick(KNOWN, s, he) || (/calendly|booking/i.test(s) ? (he ? "קביעת תור" : "Book a time") : "") || (/form/i.test(s) ? (he ? "טופס" : "Form") : "");
      return same(whole(el, {}, ""), whole(el, { set: { title: w || P("What the frame holds", "מה יש במסגרת") } }, ""), true);
    }
    case "autoplay-audio":
      return same(whole(el, {}, "…"), whole(el, { drop: ["autoplay"], set: { controls: "" } }, "…"));
    case "autoplay-no-pause":
      return same(whole(el, {}, "…"), whole(el, { set: { controls: "" } }, "…"));
    case "video-captions":
      return { before: whole(el, {}, "…"), after: whole(el, {}, `\n  …\n  <track kind="captions" src="${P("captions file", "קובץ כתוביות")}.vtt" srclang="${he ? "he" : "en"}" label="${he ? "עברית" : "English"}" default>\n`), check: true };
    case "blink-marquee":
      return { before: whole(el, {}, escT(cut(words(el), 80))), after: `<p>${escT(cut(words(el), 80))}</p>` };
    case "table-headers": {
      const row = el.querySelector("tr"), cells = (Array.from(row?.children || []) as any[]).filter((x) => tag(x) === "td").slice(0, 6);
      if (!cells.length) return null;
      const line = (n: string, x = "") => "<tr>\n" + cells.map((k) => `  <${n}${x}>${escT(cut(words(k), 40))}</${n}>`).join("\n") + "\n</tr>";
      return { before: line("td"), after: line("th", ' scope="col"'), check: true };
    }
    case "list-structure": {
      const li = whole(el, {}, escT(cut(words(el), 60)));
      return { before: li, after: `<ul>\n  ${li}\n</ul>` };
    }
    case "small-text":
      return same(whole(el), whole(el, { set: { style: styleEdit(el, "font-size", "14px") } }));
    case "color-contrast": {
      if (!meta.fg || !meta.bg) return null;
      const n = passing(meta.fg, meta.bg, meta.need || 4.5);
      if (!n) return null;
      const now = escT(cut(words(el), 60));
      const f = (x: number) => (Math.floor(x * 10) / 10).toFixed(1);
      return { before: whole(el, {}, now) + `  <!-- ${f(ratio(meta.fg, meta.bg))}:1 -->`, after: whole(el, { set: { style: styleEdit(el, "color", hex(n)) } }, now) + `  <!-- ${f(ratio(n, meta.bg))}:1 -->` };
    }
    case "autocomplete-valid": {
      const ty = attr(el, "type").toLowerCase(), n = attr(el, "name") + " " + attr(el, "id");
      const v = ty === "email" || /e-?mail/i.test(n) ? "email" : ty === "tel" || /phone|tel/i.test(n) ? "tel" : /first/i.test(n) ? "given-name" : /last|family/i.test(n) ? "family-name" : /name/i.test(n) ? "name" : "";
      return same(open(el), v ? open(el, { set: { autocomplete: v } }) : open(el, { drop: ["autocomplete"] }));
    }
    case "required-indicator":
      return same(open(el), open(el, { set: { required: "" } }));
    case "form-errors":
      return same(whole(el, {}, "…"), whole(el, { set: { role: "alert" } }, "…"));
    case "a11y-statement":
      return { before: he ? "<!-- אין קישור להצהרת נגישות בקוד העמוד -->" : "<!-- no link to an accessibility statement in the page code -->", after: `<a href="/accessibility-statement">${he ? "הצהרת נגישות" : "Accessibility statement"}</a>`, check: true };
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
