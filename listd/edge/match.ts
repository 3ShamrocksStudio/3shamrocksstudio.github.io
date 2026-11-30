// Fuzzy business-name matching for Hebrew and Latin spellings.
// Ignores niqqud, quotes/geresh, punctuation, one- or two-letter Hebrew prefixes (ה, ב, ל, ו, מ, ש, כ ...)
// and compares a consonant skeleton so "3Shamrocks" and "3שמרוקס" or "Vicky" and "ויקי" can meet.

const NIQQUD = /[\u0591-\u05C7]/g;
export function norm(s: string): string {
  return (s || "").normalize("NFKC").replace(NIQQUD, "").toLowerCase()
    .replace(/[\u05F3\u05F4"'`\u2018\u2019\u201C\u201D]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}
const toks = (s: string) => norm(s).split(" ").filter(Boolean);
const isHeb = (t: string) => /[א-ת]/.test(t);

const PREFIXES = ["וכש", "וה", "שה", "בה", "לה", "מה", "כש", "וב", "ול", "ומ", "וש", "ה", "ב", "ל", "ו", "מ", "ש", "כ"];
function variants(t: string): string[] {
  const out = new Set([t]);
  if (/^[א-ת]/.test(t)) for (const p of PREFIXES) if (t.startsWith(p) && t.length - p.length >= 2) out.add(t.slice(p.length));
  return [...out];
}

const HEB: Record<string, string> = {
  "ב": "b", "ג": "g", "ד": "d", "ז": "z", "ח": "h", "ט": "t", "כ": "k", "ך": "k", "ל": "l", "מ": "m", "ם": "m",
  "נ": "n", "ן": "n", "ס": "s", "פ": "p", "ף": "p", "צ": "c", "ץ": "c", "ק": "k", "ר": "r", "ש": "s", "ת": "t",
};
export function skeleton(t: string): string {
  let s = "";
  if (isHeb(t)) {
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (ch === "ו" && i === 0) s += "b";
      else if (HEB[ch]) s += HEB[ch];
      else if (/[0-9]/.test(ch)) s += ch;
      // א ה ו י ע act as vowels here
    }
  } else {
    const x = t.replace(/sch/g, "s").replace(/sh/g, "s").replace(/ch|kh/g, "h").replace(/ph/g, "p").replace(/th/g, "t")
      .replace(/ts|tz/g, "C").replace(/ck/g, "k").replace(/x/g, "ks");
    for (const ch of x) {
      if ("bvw".includes(ch)) s += "b";
      else if ("fp".includes(ch)) s += "p";
      else if ("ckq".includes(ch)) s += "k";
      else if ("gj".includes(ch)) s += "g";
      else if (ch === "C") s += "c";
      else if ("dztlmnrs".includes(ch)) s += ch;
      else if (/[0-9]/.test(ch)) s += ch;
      // vowels, plain h and y are dropped (like א ה ו י ע)
    }
  }
  return s.replace(/(.)\1+/g, "$1");
}

function lev(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
const ratio = (a: string, b: string) => (a.length || b.length ? 1 - lev(a, b) / Math.max(a.length, b.length) : 0);

export function tokenMatch(a: string, b: string): boolean {
  for (const va of variants(a)) {
    for (const vb of variants(b)) {
      if (va === vb) return true;
      const sa = skeleton(va), sb = skeleton(vb);
      if (!sa || !sb) continue;
      if (isHeb(va) !== isHeb(vb)) {
        if (sa === sb && (sa.length >= 2 || Math.abs(va.length - vb.length) <= 1)) return true;
        // relaxed: Latin h/v/w and Hebrew ו/ח are often vowels in transliteration; z is often צ
        const rx = (k: string) => k.replace(/[hb]/g, "").replace(/c/g, "z");
        const ra = rx(sa), rb = rx(sb);
        if (ra && ra === rb && Math.abs(va.length - vb.length) <= 2) return true;
      }
      if (Math.min(sa.length, sb.length) >= 3 && ratio(sa, sb) >= 0.8) return true;
      if (va.length >= 5 && vb.length >= 5 && ratio(va, vb) >= 0.84) return true;
    }
  }
  return false;
}

const GENERIC = new Set([
  "בעמ", "בע", "מ", "ltd", "inc", "llc", "the", "of", "and", "של", "דר", "dr", "עוד", "עו", "ד", "רו", "גב", "מר",
  "סטודיו", "studio", "מרפאה", "מרפאת", "קליניקה", "קליניקת", "clinic", "משרד", "group", "קבוצת", "חברת", "company", "co",
  "את", "ו", "בית", "מרכז", "center", "centre",
]);
export function sigTokens(business: string, extra: string[] = []): string[] {
  const skip = new Set<string>();
  for (const e of extra) for (const t of toks(e)) for (const v of variants(t)) skip.add(v);
  const all = toks(business);
  const sig = all.filter((t) => !GENERIC.has(t) && !variants(t).some((v) => skip.has(v)));
  return sig.length ? sig : all;
}

export function nameMatches(business: string, candidate: string, extra: string[] = []): boolean {
  const bt = sigTokens(business, extra);
  const ct = toks(candidate);
  if (!bt.length || !ct.length) return false;
  const hits = bt.filter((t) => ct.some((c) => tokenMatch(t, c))).length;
  if (hits / bt.length >= 0.6) return true;
  const sb = skeleton(bt.join("")), sc = skeleton(ct.filter((t) => !GENERIC.has(t)).join(""));
  return Math.min(sb.length, sc.length) >= 4 && ratio(sb, sc) >= 0.85;
}

export function mentionedIn(text: string, business: string, extra: string[] = []): boolean {
  const bt = sigTokens(business, extra);
  const tt = toks(text);
  if (!bt.length || !tt.length) return false;
  if (bt.length === 1 && skeleton(bt[0]).length < 3) return tt.some((t) => variants(t).includes(bt[0]));
  const hits = bt.filter((t) => tt.some((c) => tokenMatch(t, c))).length;
  return hits / bt.length >= 0.6;
}
