// Shared helpers for the Listd edge functions (mamlitz-check, mamlitz-pack, listd-site).
// Supabase project otkvebgrdiayjnqrytrn. No secrets in this file: GEMINI_API_KEY and the
// service role key come from the function environment.
// deno-lint-ignore-file no-explicit-any

export const SB_URL = Deno.env.get("SUPABASE_URL") || "";
export const SB_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
export const geminiKey = () => (Deno.env.get("GEMINI_API_KEY") || "").trim();

export const PRIMARY_MODEL = "gemini-3.8-flash";
export const FALLBACK_MODEL = "gemini-flash-lite-latest";
// Google counts the free allowance per model, so a second light model doubles what a busy day can carry at no cost.
export const RESERVE_MODEL = "gemini-3.1-flash-lite";
const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

// ---------- CORS: only the live site and local development ----------
export function allowedOrigin(origin: string | null): string | null {
  if (!origin) return null;
  if (origin === "https://3shamrocks.com") return origin;
  if (/^http:\/\/localhost(:\d{1,5})?$/.test(origin)) return origin;
  return null;
}
export function responder(req: Request) {
  const origin = allowedOrigin(req.headers.get("origin"));
  const headers: Record<string, string> = {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "vary": "Origin",
  };
  if (origin) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "content-type, authorization, apikey, x-client-info";
    headers["Access-Control-Max-Age"] = "86400";
  }
  return {
    origin,
    json: (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers }),
    preflight: () => new Response(null, { status: origin ? 204 : 403, headers }),
  };
}

// ---------- database (service role, REST) ----------
export async function rest(path: string, init: RequestInit = {}) {
  const r = await fetch(`${SB_URL}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, "content-type": "application/json", ...(init.headers || {}) },
  });
  if (!r.ok) throw new Error(`db ${r.status} ${(await r.text()).slice(0, 200)}`);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}
let cfgCache: { at: number; v: Record<string, string> } | null = null;
export async function config(): Promise<Record<string, string>> {
  if (cfgCache && Date.now() - cfgCache.at < 60_000) return cfgCache.v;
  const rows = await rest("mamlitz_config?select=key,value");
  const v: Record<string, string> = {};
  for (const r of rows || []) v[r.key] = r.value;
  cfgCache = { at: Date.now(), v };
  return v;
}
export async function hit(bucket: string): Promise<number> {
  const n = await rest("rpc/mamlitz_hit", { method: "POST", body: JSON.stringify({ p_bucket: bucket }) });
  return typeof n === "number" ? n : 0;
}
export async function sha256(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
export function newToken() {
  const b = new Uint8Array(24);
  crypto.getRandomValues(b);
  return Array.from(b).map((x) => x.toString(16).padStart(2, "0")).join("");
}
export const isToken = (t: unknown): t is string => typeof t === "string" && /^[0-9a-f]{48}$/.test(t);
// The client can send its own x-forwarded-for, and Supabase passes it through unchanged (seen in the function logs,
// 1 Dec 2026), so it must not key the rate limit. cf-connecting-ip and x-real-ip are set by the platform.
export function clientIp(req: Request) {
  const xff = (req.headers.get("x-forwarded-for") || "").split(",").map((s) => s.trim()).filter(Boolean);
  return (req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || xff[xff.length - 1] || "0").trim();
}

// People behind one address (an office, a phone company) are told apart by browser and language, so one person's
// checks don't use up everyone else's. Only a salted hash of it is kept, like the address itself.
export const clientKind = (req: Request) => `${(req.headers.get("user-agent") || "").slice(0, 300)}|${(req.headers.get("accept-language") || "").slice(0, 60)}`;

// ---------- input cleaning ----------
export function clean(v: unknown, max: number): string {
  if (typeof v !== "string") return "";
  return v.normalize("NFC").replace(/[\u0000-\u001f\u007f\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, " ").replace(/\s+/g, " ").trim().slice(0, max + 1);
}
export const noDash = (s: string) => s.replace(/\s*[\u2014\u2013]\s*/g, ", ").replace(/,\s*,/g, ",");

// ---------- Gemini (no tools: search grounding is not on the free tier) ----------
export type GemOpts = { system?: string; schema?: any; maxTokens?: number; temperature?: number; timeoutMs?: number; fallbackMs?: number; deadline?: number; only?: string; images?: { mime: string; data: string }[] };
export async function gemini(prompt: string, o: GemOpts = {}): Promise<{ text: string; model: string }> {
  const key = geminiKey();
  if (!key) throw new Error("not_ready");
  const generationConfig: any = { maxOutputTokens: o.maxTokens ?? 4096 };
  if (o.temperature !== undefined) generationConfig.temperature = o.temperature;
  if (o.schema) {
    generationConfig.responseMimeType = "application/json";
    generationConfig.responseSchema = o.schema;
  }
  const input: any[] = (o.images || []).map((im) => ({ inline_data: { mime_type: im.mime, data: im.data } }));
  input.push({ text: prompt });
  const body: any = { contents: [{ role: "user", parts: input }], generationConfig };
  if (o.system) body.systemInstruction = { parts: [{ text: o.system }] };
  const errs: string[] = [];
  // busy (500/503): one quick retry of the same model. Used up for this minute or day (429): the next model at once.
  // With a deadline, a check that met a full minute waits for the next one instead of failing.
  const left = () => (o.deadline ? o.deadline - Date.now() : Infinity);
  const plan: [number, string, "" | "retry" | "wait"][] = [[0, PRIMARY_MODEL, ""], [0, PRIMARY_MODEL, "retry"], [1, FALLBACK_MODEL, ""], [1, FALLBACK_MODEL, "retry"], [1, RESERVE_MODEL, ""]];
  if (o.deadline) plan.push([1, FALLBACK_MODEL, "wait"], [1, RESERVE_MODEL, ""]);
  for (const [i, model, how] of o.only ? [[1, o.only, ""] as [number, string, string]] : plan) {
    if (how === "retry") {
      if (!/:(500|503)$/.test(errs[errs.length - 1] || "")) continue;
      await new Promise((res) => setTimeout(res, 1200));
    }
    if (how === "wait") {
      if (!errs.some((e) => e.endsWith(":429")) || left() < 30_000) break;
      await new Promise((res) => setTimeout(res, 16_000 + Math.random() * 6000));
    }
    if (left() < 4000) break;
    let last = "";
    try {
      const r = await fetch(`${GEMINI_BASE}/${model}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(Math.min(left(), i === 0 ? (o.timeoutMs ?? 20_000) : (o.fallbackMs ?? 15_000))),
      });
      if (!r.ok) {
        last = `${model}:${r.status}`;
        await r.body?.cancel();
        errs.push(last);
        continue;
      }
      const j = await r.json();
      const parts = j?.candidates?.[0]?.content?.parts || [];
      const text = parts.filter((p: any) => !p.thought).map((p: any) => p.text || "").join("").trim();
      if (!text) {
        last = `${model}:empty:${j?.candidates?.[0]?.finishReason || j?.promptFeedback?.blockReason || "?"}`;
        errs.push(last);
        continue;
      }
      return { text, model };
    } catch (e) {
      last = `${model}:${(e as Error).name}`;
      errs.push(last);
    }
  }
  throw new Error(`gemini_failed ${errs.join(" ")}`);
}

// ---------- Gumroad license check (public endpoint, no secret) ----------
export async function verifyLicense(key: string, productId: string): Promise<{ ok: boolean; reason?: string }> {
  if (!productId) return { ok: false, reason: "shop_not_ready" };
  try {
    const r = await fetch("https://api.gumroad.com/v2/licenses/verify", {
      method: "POST",
      signal: AbortSignal.timeout(8000),
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ product_id: productId, license_key: key, increment_uses_count: "false" }),
    });
    const j = await r.json().catch(() => null);
    if (r.status === 404 || (j && j.success === false)) return { ok: false, reason: "license_invalid" };
    if (!r.ok || !j || j.success !== true) return { ok: false, reason: "license_check_failed" };
    const p = j.purchase || {};
    if (p.refunded || p.chargebacked || (p.disputed && !p.dispute_won)) return { ok: false, reason: "license_revoked" };
    for (const f of ["subscription_ended_at", "subscription_cancelled_at", "subscription_failed_at"]) {
      if (!p[f]) continue;
      const end = Date.parse(p[f]);
      if (isNaN(end) || end <= Date.now()) return { ok: false, reason: "license_ended" };
    }
    return { ok: true };
  } catch {
    return { ok: false, reason: "license_check_failed" };
  }
}
export const cleanLicense = (v: unknown) => (typeof v === "string" && /^[A-Za-z0-9-]{8,64}$/.test(v.trim()) ? v.trim().toUpperCase() : "");

// One license key belongs to one check token.
export async function bindLicense(row: any, keyHash: string): Promise<string | null> {
  if (row.license_hash && row.license_hash !== keyHash) return "license_other_check";
  const other = await rest(`mamlitz_checks?license_hash=eq.${keyHash}&token=neq.${row.token}&select=id&limit=1`);
  if (other?.length) return "license_used";
  return null;
}
