// curb-lead: email lead capture for the Curb free scan (3shamrocks.com/curb). (c) 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
// Supabase project otkvebgrdiayjnqrytrn, deployed with verify_jwt=false: it allows only the 3shamrocks.com origin (CORS),
// validates email + explicit consent, checks that a free scan of that host with that score really ran in the last 6 hours
// (a11y_scans), rate-limits per hashed IP and globally (a11y_hit), and uses the service role only inside.
// Stores the lead in public.curb_leads (RLS on, no policies: service role only). No email provider is set up, so nothing is
// sent from here: it queues the requested report in j8_approvals for the Mac sender (which keeps the no-Shabbat rule), and a j8_runs line.
// deno-lint-ignore-file no-explicit-any
import { CHECK_BY_ID } from "https://raw.githubusercontent.com/3ShamrocksStudio/3shamrocksstudio.github.io/672bcd003de8898629833665f24fa1584bb4e809/a11y/engine/engine.ts";

const SB_URL = Deno.env.get("SUPABASE_URL") || "";
const SB_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const ORG = "fe8bc474-2431-441d-b8f4-272fc7a0f852";
const PER_IP_DAY = 5;
const GLOBAL_DAY = 300;
const SCAN_WINDOW_MS = 6 * 3600_000;
const CONSENT_TEXT = "I agree that Dave Markovich, 3Shamrocks Studio, may email me about my site's accessibility. Unsubscribe anytime.";
const EMAIL_RE = /^[^\s@<>"',;]+@[^\s@]+\.[A-Za-z]{2,}$/; // same rule as the check/ page lead form

function headersFor(origin: string | null) {
  const h: Record<string, string> = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", vary: "Origin" };
  if (origin === "https://3shamrocks.com") {
    h["Access-Control-Allow-Origin"] = origin;
    h["Access-Control-Allow-Methods"] = "POST, OPTIONS";
    h["Access-Control-Allow-Headers"] = "content-type";
    h["Access-Control-Max-Age"] = "86400";
  }
  return h;
}

async function rest(path: string, init: RequestInit = {}) {
  const r = await fetch(`${SB_URL}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, "content-type": "application/json", ...(init.headers || {}) },
  });
  if (!r.ok) { await r.body?.cancel(); throw new Error(`db ${r.status}`); }
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}
async function sha256(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
// x-forwarded-for can be set by the client and is passed through, so the platform-set headers come first.
function clientIp(req: Request) {
  const xff = (req.headers.get("x-forwarded-for") || "").split(",").map((s) => s.trim()).filter(Boolean);
  return (req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || xff[xff.length - 1] || "0").trim();
}
const baseHost = (h: string) => h.toLowerCase().replace(/^www\./, "").replace(/\.$/, "");
const hex = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n))).map((b) => b.toString(16).padStart(2, "0")).join("");
const hit = async (bucket: string, win: string) => {
  const n = await rest("rpc/a11y_hit", { method: "POST", body: JSON.stringify({ p_bucket: bucket, p_window: win }) });
  return typeof n === "number" ? n : 0;
};

function emailBody(domain: string, score: number, counts: Record<string, number>, titles: string[]) {
  const sev = ["critical", "serious", "moderate", "minor"].filter((k) => counts[k]).map((k) => `${counts[k]} ${k}`);
  const lines = [
    "Hi there,",
    "",
    `Thanks for running a Curb check on ${domain}. Here is your report, as promised.`,
    "",
    `Score: ${score} out of 100.`,
    sev.length ? `Issue types found: ${sev.join(", ")}.` : "No failed WCAG checks on the page that was scanned.",
  ];
  if (titles.length) lines.push("", "What I would fix first:", ...titles.map((t) => `- ${t}`));
  lines.push(
    "",
    `The free report is here any time, with fresh results: https://3shamrocks.com/curb/?url=${encodeURIComponent(domain)}#report`,
    "",
    "An automated check finds part of the problems, not all of them. A person testing with a keyboard and a screen reader finds the rest.",
    "",
    "If you have a question about any of it, just reply to this email. And if you'd rather not hear from me again, reply \"remove\".",
    "",
    "Dave Markovich",
    "3Shamrocks Studio",
  );
  return lines.join("\n");
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  const H = headersFor(origin);
  const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: H });
  if (req.method === "OPTIONS") return new Response(null, { status: H["Access-Control-Allow-Origin"] ? 204 : 403, headers: H });
  if (origin !== "https://3shamrocks.com") return json({ ok: false, error: "origin" }, 403);
  if (req.method !== "POST") return json({ ok: false, error: "method" }, 405);

  const raw = await req.text();
  if (raw.length > 3000) return json({ ok: false, error: "bad_request" }, 400);
  let b: any;
  try {
    b = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  const email = typeof b?.email === "string" ? b.email.trim() : "";
  if (email.length > 254 || !EMAIL_RE.test(email)) return json({ ok: false, error: "bad_email" }, 400);
  if (b?.consent !== true) return json({ ok: false, error: "no_consent" }, 400);
  const domain = baseHost(typeof b?.domain === "string" ? b.domain.trim() : "");
  if (!/^[a-z0-9.-]{1,253}\.[a-z0-9-]{2,63}$/.test(domain)) return json({ ok: false, error: "bad_request" }, 400);
  const score = Number(b?.score);
  if (!Number.isInteger(score) || score < 0 || score > 100) return json({ ok: false, error: "bad_request" }, 400);
  const counts: Record<string, number> = {};
  for (const k of ["critical", "serious", "moderate", "minor"]) {
    const v = Number(b?.counts?.[k] ?? 0);
    counts[k] = Number.isInteger(v) && v >= 0 && v < 1000 ? v : 0;
  }
  const ids: string[] = (Array.isArray(b?.ids) ? b.ids : []).filter((x: unknown) => typeof x === "string" && CHECK_BY_ID[x as string]).slice(0, 3);
  const titles = ids.map((id) => CHECK_BY_ID[id].title.en);
  const lang = b?.lang === "he" ? "he" : "en";

  try {
    const cfgRows: any[] = (await rest("a11y_config?key=eq.ip_salt&select=value")) || [];
    const ipHash = (await sha256((cfgRows[0]?.value || "s") + "|curb|" + clientIp(req))).slice(0, 32);
    const day = new Date();
    day.setUTCHours(0, 0, 0, 0);
    if (await hit("curblead:" + ipHash, day.toISOString()) > PER_IP_DAY) return json({ ok: false, error: "rate_limited" }, 429);
    if (await hit("curblead:global", day.toISOString()) > GLOBAL_DAY) return json({ ok: false, error: "rate_limited" }, 429);

    // a free scan of this host with this score must have run recently (a11y-scan logs host + score only)
    const since = encodeURIComponent(new Date(Date.now() - SCAN_WINDOW_MS).toISOString());
    const scans: any[] = (await rest(`a11y_scans?host=eq.${encodeURIComponent(domain)}&score=eq.${score}&created_at=gte.${since}&select=id&limit=1`)) || [];
    if (!scans.length) return json({ ok: false, error: "no_scan" }, 400);

    // same email + site in the last 30 days: already queued, don't queue a second email
    const cut30 = encodeURIComponent(new Date(Date.now() - 30 * 86_400_000).toISOString());
    const dup: any[] = (await rest(`curb_leads?email=eq.${encodeURIComponent(email.toLowerCase())}&domain=eq.${encodeURIComponent(domain)}&created_at=gte.${cut30}&select=id&limit=1`)) || [];
    if (dup.length) return json({ ok: true, repeat: true });

    const now = new Date().toISOString();
    const ua = (req.headers.get("user-agent") || "").replace(/[^\x20-\x7e]/g, "").slice(0, 120);
    const lead = (await rest("curb_leads", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ source: "curb", domain, score, counts, top_ids: ids, email: email.toLowerCase(), consent: true, consent_text: CONSENT_TEXT, consent_at: now, ip_hash: ipHash, ua, lang }),
    }))?.[0];
    const stamp = now.slice(0, 10).replace(/-/g, "");

    // the visitor asked for this report: queue it for the existing sender (Dave, 4 Dec 12:02: no J8NIX approvals; 25 Nov grant)
    let approvalId: string | null = "curb-lead-" + stamp + "-" + hex(3);
    try {
      await rest("j8_approvals", {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({
          org_id: ORG,
          id: approvalId,
          kind: "email",
          status: "queued",
          hold_until: new Date(Date.now() + 30 * 60_000).toISOString(),
          product: "p-a11y",
          label: "Curb lead: send report",
          channel: `Email from dave@3shamrocks.com to ${email.toLowerCase()}`,
          subject: `Your accessibility report for ${domain}`,
          body: emailBody(domain, score, counts, titles),
          created: now,
          source: "curb",
          per_item: false,
          extra: { authorised: "Dave full-control grant 25 Nov (Curb lead: the visitor asked for this report on 3shamrocks.com/curb, with consent)", lead_id: lead.id, domain, score, consent_at: now, source: "curb", email: email.toLowerCase(), lang, by: "curb-lead function" },
        }),
      });
      const lint: any[] = (await rest(`j8_draft_lint?id=eq.${approvalId}&select=hard,flags`)) || [];
      if (lint[0]?.flags?.length) {
        await rest(`j8_approvals?id=eq.${approvalId}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ warn: lint[0].flags.join("; ").slice(0, 500) }) });
      }
    } catch (e) {
      console.log("curb-lead approval not queued", String(e).slice(0, 300));
      approvalId = null;
    }

    // alert line for J8NIX (domain and score only)
    const runId = "curb-lead-" + stamp + "-" + hex(3);
    try {
      await rest("j8_runs", {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({
          org_id: ORG,
          id: runId,
          arm: "Curb lead",
          started: now,
          ended: now,
          status: "ok",
          summary: `🟢 new Curb lead: ${domain} score ${score}` + (approvalId ? "" : " (draft not queued, see curb_leads)"),
          project: "p-a11y",
          extra: { lead_id: lead.id, approval_id: approvalId },
        }),
      });
    } catch (e) {
      console.log("curb-lead run not logged", String(e).slice(0, 300));
    }
    await rest(`curb_leads?id=eq.${lead.id}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ approval_id: approvalId, run_id: runId }) }).catch(() => {});
    return json({ ok: true });
  } catch (e) {
    console.log("curb-lead error", String(e).slice(0, 300));
    return json({ ok: false, error: "unavailable" }, 503);
  }
});
