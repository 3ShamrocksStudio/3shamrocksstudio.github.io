// SSRF-safe fetch for the Listd guest-list check (listd-guestlist).
// © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
// Only http/https on ports 80/443, public hosts only: every hop (including redirects) is resolved and refused when any
// address is private, loopback, link-local (169.254.x.x cloud metadata), CGNAT, multicast or reserved. Timeouts and a
// byte cap on every read. Same rules as mamlitz-check, generalised for robots.txt and for reading error pages.

export const UA = "Mozilla/5.0 (compatible; ListdCheck/1.0; +https://3shamrocks.com/listd/)";
export const UA_TOKEN = "ListdCheck";

function v4Private(ip: string): boolean {
  const p = ip.split(".").map(Number);
  if (p.length !== 4 || p.some((x) => isNaN(x) || x < 0 || x > 255)) return true;
  const [a, b, c] = p;
  return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 192 && b === 0 && (c === 0 || c === 2)) ||
    (a === 198 && (b === 18 || b === 19)) || (a === 198 && b === 51 && c === 100) || (a === 203 && b === 0 && c === 113);
}
function v6Private(ip: string): boolean {
  const s = ip.toLowerCase().replace(/^\[|\]$/g, "");
  if (s === "::" || s === "::1") return true;
  const m4 = s.match(/^(?:::ffff:|::|64:ff9b::)(\d+\.\d+\.\d+\.\d+)$/);
  if (m4) return v4Private(m4[1]);
  const first = parseInt(s.split(":")[0] || "0", 16);
  if ((first & 0xfe00) === 0xfc00 || (first & 0xffc0) === 0xfe80 || (first & 0xff00) === 0xff00) return true;
  return s.startsWith("2001:db8") || s.startsWith("64:ff9b") || s.startsWith("2002:") || s.startsWith("100::") || s.startsWith("::");
}
const isV4 = (h: string) => /^\d{1,3}(\.\d{1,3}){3}$/.test(h);
const isV6 = (h: string) => h.includes(":");
async function resolveAll(host: string): Promise<string[]> {
  const out: string[] = [];
  for (const t of ["A", "AAAA"] as const) {
    try {
      out.push(...await Deno.resolveDns(host, t));
    } catch { /* none */ }
  }
  if (out.length) return out;
  // Deno.resolveDns can be unavailable in the edge runtime: fall back to DNS-over-HTTPS (same as a11y-scan).
  for (const type of ["A", "AAAA"]) {
    try {
      const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(host)}&type=${type}`, { headers: { accept: "application/dns-json" }, signal: AbortSignal.timeout(4000) });
      const j = await r.json();
      for (const a of j.Answer || []) if (a.type === 1 || a.type === 28) out.push(String(a.data));
    } catch { /* ignore */ }
  }
  return out;
}
export async function checkTarget(u: URL): Promise<string | null> {
  if (u.protocol !== "http:" && u.protocol !== "https:") return "bad_scheme";
  if (u.username || u.password) return "bad_url";
  if (u.port && u.port !== "80" && u.port !== "443") return "bad_port";
  const h = u.hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  if (!h || h === "localhost" || /\.(localhost|local|internal|lan|home|intranet|corp|arpa)$/.test(h) || (!h.includes(".") && !isV6(h))) return "blocked_host";
  if (/^\d+$/.test(h) || /^0x/i.test(h) || /^0\d/.test(h)) return "blocked_host";
  if (h === "metadata.google.internal" || h.endsWith(".supabase.co") || h.endsWith(".supabase.in")) return "blocked_host";
  if (isV4(h)) return v4Private(h) ? "blocked_ip" : null;
  if (isV6(h)) return v6Private(h) ? "blocked_ip" : null;
  const ips = await resolveAll(h);
  if (!ips.length) return "dns_failed";
  for (const ip of ips) if (isV6(ip) ? v6Private(ip) : v4Private(ip)) return "blocked_ip";
  return null;
}

export type Got = { status: number; url: string; text: string; headers: Record<string, string>; error?: string };

// Fetch with manual redirects (max 4), each hop re-checked. Reads at most maxBytes of the body, for any status.
export async function safeGet(start: URL, o: { maxBytes: number; timeoutMs: number; accept: string }): Promise<Got> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), o.timeoutMs);
  let url = start;
  try {
    for (let i = 0; i <= 4; i++) {
      const bad = await checkTarget(url);
      if (bad) return { status: 0, url: url.href, text: "", headers: {}, error: bad };
      const r = await fetch(url.href, {
        redirect: "manual",
        signal: ctrl.signal,
        headers: { "user-agent": UA, accept: o.accept, "accept-language": "he-IL,he;q=0.9,en;q=0.6" },
      });
      const headers: Record<string, string> = {};
      r.headers.forEach((v, k) => { if (headers[k] === undefined && Object.keys(headers).length < 60) headers[k] = v.slice(0, 300); });
      if (r.status >= 300 && r.status < 400 && r.headers.get("location")) {
        await r.body?.cancel();
        url = new URL(r.headers.get("location")!, url);
        continue;
      }
      const ct = (r.headers.get("content-type") || "").toLowerCase();
      if (!r.body) return { status: r.status, url: url.href, text: "", headers };
      const reader = r.body.getReader();
      const chunks: Uint8Array[] = [];
      let total = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.length;
        if (total > o.maxBytes) {
          await reader.cancel();
          break;
        }
        chunks.push(value);
      }
      const buf = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0));
      let off = 0;
      for (const c of chunks) {
        buf.set(c, off);
        off += c.length;
      }
      let cs = (ct.match(/charset=([\w-]+)/) || [])[1];
      if (!cs) cs = (new TextDecoder("latin1").decode(buf.slice(0, 4096)).match(/<meta[^>]+charset=["']?([\w-]+)/i) || [])[1];
      let text: string;
      try {
        text = new TextDecoder(cs || "utf-8").decode(buf);
      } catch {
        text = new TextDecoder("utf-8").decode(buf);
      }
      return { status: r.status, url: url.href, text, headers };
    }
    return { status: 0, url: url.href, text: "", headers: {}, error: "too_many_redirects" };
  } catch (e) {
    return { status: 0, url: url.href, text: "", headers: {}, error: (e as Error).name === "AbortError" ? "timeout" : "fetch_failed" };
  } finally {
    clearTimeout(timer);
  }
}
