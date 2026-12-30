/* SH✡MER Command · buyer funnel (staging) — shared config, prices, analytics + A/B harness.
   Nothing here loads a third-party script or sends data until an ID / mode is filled in below. */
(function (W, D) {
  'use strict';

  /* ═══ 1. PAYMENT — the one plug-in point (Morning / Green Invoice) ═══════════════════════════
     mode 'placeholder' : no payment yet — shows "התשלום יופעל בקרוב", sends nothing.
     mode 'link'        : Morning payment link per plan + period (paste the 7 links). Fastest; access is matched by payer email.
     mode 'api'         : POST the order to our Supabase function, which creates a Morning payment form
                          (/payments/form) with a notify URL and returns {url}. Most reliable for automatic access. */
  /* PASTE MORNING LINKS HERE ↓ pilot = one-time · s_m/m_m/l_m = monthly "הוראת קבע" links · s_y/m_y/l_y = annual prepay — then set mode: 'link' */
  var PAY = { mode: 'placeholder', links: { pilot: '', s_m: '', m_m: '', l_m: '', s_y: '', m_y: '', l_y: '' }, endpoint: '' };

  /* ═══ 1b. REQUESTS: demo requests and orders are saved in the studio's own database (table command_requests).
     If the save fails for any reason the caller gets false and falls back to email, so no buyer is lost. */
  var REQ = { url: 'https://otkvebgrdiayjnqrytrn.supabase.co/rest/v1/rpc/command_intake_submit', key: 'sb_publishable_ZSMgkwuVwKwqrMgEIlG4Nw_-CmQ_Yct' };
  /* 'save' = saved to the database, email as fallback · 'email' = the buttons open a ready mail to CONTACT and nothing is saved */
  var REQ_MODE = 'save';
  var EMAIL_ONLY = REQ_MODE === 'email';
  function sendRequest(d) {
    if (EMAIL_ONLY || !REQ.url || !W.fetch) return Promise.resolve(false);
    var ctl = W.AbortController ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 9000);
    return fetch(REQ.url, { method: 'POST', signal: ctl ? ctl.signal : undefined, headers: { 'Content-Type': 'application/json', apikey: REQ.key },
      body: JSON.stringify({ p_kind: d.kind, p_name: d.name, p_org: d.org, p_role: d.role || '', p_email: d.email, p_phone: d.phone || '', p_notes: d.notes || '', p_updates: !!d.updates, p_hp: d.hp || '' }) })
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { clearTimeout(t); return !!(j && j.ok); }, function () { clearTimeout(t); return false; });
  }

  /* ═══ 2. ANALYTICS — empty = off. ga4: existing SH✡MER GA4 id (G-…) · clarity: Microsoft Clarity project id ═══ */
  var ANALYTICS = { ga4: '', clarity: '' };

  /* ═══ 3. A/B — off until traffic allows (see PLAN.md). Arm 0 is always the default. ═══ */
  var AB = { enabled: false, tests: { hero_cta: ['demo', 'pilot'] } };

  /* ═══ Prices (PRICING.md, before VAT) ═══ */
  var VAT = 0.18; /* Israel VAT 18% since 1 Jan 2025 */
  /* One naming + one price table for every page (PRICING.md, revision 2026-10-28). */
  var PILOT_CREDIT = 2500; /* paid pilot is credited against the first licence charges (first months, or the first prepaid year) */
  /* month: monthly licence by standing order (default) · price: annual prepay */
  var PLANS = {
    pilot: { key: 'pilot', name: 'פיילוט "קהילה שומרת" · 90 יום', short: 'פיילוט · 90 יום', price: 2500, period: 'ל־90 יום', residents: 'כל קהילה עד 10,000 תושבים',
      note: 'מקוזז מהרישיון אם ממשיכים. ללא התחייבות להמשך.' },
    s: { key: 's', name: 'רישיון · עד 1,000 תושבים', short: 'עד 1,000 תושבים', month: 890, price: 9900, period: 'לשנה', residents: 'עד 1,000 תושבים', perResident: 10,
      note: 'שילמתם פיילוט? ה־₪2,500 מקוזזים.' },
    m: { key: 'm', name: 'רישיון · עד 5,000 תושבים', short: 'עד 5,000 תושבים', month: 1590, price: 18000, period: 'לשנה', residents: '1,001 עד 5,000 תושבים',
      note: 'שילמתם פיילוט? ה־₪2,500 מקוזזים.' },
    l: { key: 'l', name: 'רישיון · עד 10,000 תושבים', short: 'עד 10,000 תושבים', month: 2190, price: 25000, period: 'לשנה', residents: '5,001 עד 10,000 תושבים',
      note: 'שילמתם פיילוט? ה־₪2,500 מקוזזים.' }
  };
  var COUNCIL = { name: 'רישיון מועצה', perResident: 2, min: 40000 };
  var CONTACT = 'dave@3shamrocks.com';

  function ils(n) { n = Math.round(n); return (n < 0 ? '−' : '') + '₪' + Math.abs(n).toLocaleString('en-US'); }
  /* monthly equivalent of an annual price, rounded to ₪10 (display only; billing stays annual) */
  function monthly(n) { return Math.round(n / 12 / 10) * 10; }
  /* honest annual-prepay saving vs 12 monthly charges: s 780 · m 1,080 · l 1,280 */
  function saving(k) { var p = PLANS[k]; return p && p.month ? p.month * 12 - p.price : 0; }
  function withVat(n) { var v = Math.round(n * VAT); return { net: n, vat: v, total: n + v }; }
  function councilPrice(residents) { return Math.max(COUNCIL.min, Math.round((+residents || 0) * COUNCIL.perResident)); }

  /* ═══ storage (per-viewer convenience only; never required) ═══ */
  function sget(k) { try { return W.localStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { W.localStorage.setItem(k, v); } catch (e) {} }

  /* ═══ analytics ═══ */
  var debug = /[?&]debug=1/.test(W.location.search);
  var buffer = [];
  function loadScript(src) { var s = D.createElement('script'); s.async = true; s.src = src; D.head.appendChild(s); }
  if (ANALYTICS.ga4) {
    W.dataLayer = W.dataLayer || [];
    W.gtag = function () { W.dataLayer.push(arguments); };
    W.gtag('js', new Date());
    W.gtag('config', ANALYTICS.ga4, { anonymize_ip: true });
    loadScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ANALYTICS.ga4));
  }
  if (ANALYTICS.clarity) {
    W.clarity = W.clarity || function () { (W.clarity.q = W.clarity.q || []).push(arguments); };
    loadScript('https://www.clarity.ms/tag/' + encodeURIComponent(ANALYTICS.clarity));
  }
  /* funnel events: view_landing · click_demo · demo_step · demo_complete · view_plans · select_plan ·
     checkout_step · pay_click · quote_created · partner_apply · contact_click · ab_exposure */
  function track(name, props) {
    props = props || {};
    var ev = { e: name, p: props, t: Date.now(), page: W.location.pathname };
    buffer.push(ev);
    if (debug) try { console.debug('[SC track]', name, props); } catch (e) {}
    try { if (W.gtag && ANALYTICS.ga4) W.gtag('event', name, props); } catch (e) {}
    try { if (W.clarity && ANALYTICS.clarity) W.clarity('event', name); } catch (e) {}
  }

  /* ═══ ANONYMOUS COUNTS: how far people get in the page and the demo. One random number per page load, kept only in this
     page's memory. No name, email, cookie or lasting id. Off for our own visits (?own=1 once), for test robots, and for browsers
     that ask not to be tracked. If the save fails, nothing changes for the visitor. Table command_visits, kept 90 days. */
  var CNT = { on: true, url: 'https://otkvebgrdiayjnqrytrn.supabase.co/rest/v1/rpc/command_visit' };
  var V = null, own = (function () { try { var o = /[?&]own=([01])/.exec(W.location.search); if (o) { if (o[1] === '1') W.localStorage.setItem('s3own', '1'); else W.localStorage.removeItem('s3own'); } return W.localStorage.getItem('s3own') === '1'; } catch (e) { return false; } })();
  function cntOff() { return !CNT.on || !W.fetch || own || navigator.webdriver || /^(localhost|127\.)|-preview/.test(W.location.hostname + W.location.pathname); }
  function noTrack() { return navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true; }
  function rid() { var c = W.crypto, a; if (c && c.randomUUID) return c.randomUUID(); a = c.getRandomValues(new Uint8Array(16)); a[6] = a[6] & 15 | 64; a[8] = a[8] & 63 | 128;
    return Array.prototype.map.call(a, function (x, i) { return (i === 4 || i === 6 || i === 8 || i === 10 ? '-' : '') + ('0' + x.toString(16)).slice(-2); }).join(''); }
  function vNew(page) { return { id: rid(), page: page, dev: W.innerWidth < 768 ? 'phone' : 'computer', f: 0, l: 0, s: [0], e: 0, b: [], cur: 0, at: D.hidden ? 0 : Date.now(), h: 0 }; }
  function vTime() { if (!V) return; var n = Date.now(); if (V.at && V.cur !== null) V.s[V.cur] = (V.s[V.cur] || 0) + (n - V.at) / 1000; V.at = D.hidden ? 0 : n; }
  function vSend() {
    if (!V) return Promise.resolve(false); clearTimeout(V.h); V.h = 0; vTime();
    var s = [], i; for (i = 0; i < V.s.length; i++) s.push(Math.min(1800, Math.round(V.s[i] || 0)));
    var d = { f: V.f, l: V.l, s: s, e: V.e, b: V.b.slice(0, 20) }; if (V.q) d.q = V.q; if (V.t) d.t = V.t;
    try { return fetch(CNT.url, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', apikey: REQ.key }, body: JSON.stringify({ p_v: V.id, p_page: V.page, p_dev: V.dev, p_d: d }) })
      .then(function (r) { return r.ok; }, function () { return false; }); } catch (e) { return Promise.resolve(false); }
  }
  function vSoon() { if (V && !V.h) V.h = setTimeout(vSend, 1500); }
  function count(page) { try { if (V || cntOff() || noTrack()) return; V = vNew(page); vSoon(); } catch (e) { V = null; } }
  function countStep(n, finished) { try { if (!V || V.only) return; vTime(); V.cur = n; if (n === null) return; V.l = n; if (n > V.f) V.f = n; if (finished) V.e = 1; vSoon(); } catch (e) {} }
  function countButton(x) { try { x = String(x).toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24); if (!V || V.only || !x || V.b.indexOf(x) >= 0) return; V.b.push(x); vSoon(); } catch (e) {} }
  /* the closing question: the visitor chose to answer, so it is saved also when counting is off for them (then only the answer) */
  function countAnswer(page, q, text) { try { if (own) return Promise.resolve(true); if (cntOff()) return Promise.resolve(false); if (!V) { V = vNew(page); V.cur = null; V.only = V.e = 1; } if (q) V.q = q; if (text) V.t = String(text).slice(0, 200); return vSend(); } catch (e) { return Promise.resolve(false); } }
  D.addEventListener('visibilitychange', function () { if (D.hidden) vSend(); else if (V) V.at = Date.now(); });
  W.addEventListener('pagehide', function () { if (V && !D.hidden) vSend(); });

  /* ═══ A/B: sticky assignment, arm 0 when disabled ═══ */
  function variant(test) {
    var arms = AB.tests[test]; if (!arms) return null;
    if (!AB.enabled) return arms[0];
    var key = 'sc_ab_' + test, v = sget(key);
    if (arms.indexOf(v) < 0) { v = arms[Math.floor(Math.random() * arms.length)]; sset(key, v); }
    track('ab_exposure', { test: test, arm: v });
    try { if (W.clarity && ANALYTICS.clarity) W.clarity('set', 'ab_' + test, v); } catch (e) {}
    return v;
  }
  /* elements: data-ab="test" data-ab-arm="armName" → only the assigned arm stays visible */
  function applyAB() {
    var els = D.querySelectorAll('[data-ab]'), seen = {};
    for (var i = 0; i < els.length; i++) {
      var t = els[i].getAttribute('data-ab');
      if (!(t in seen)) seen[t] = variant(t);
      if (els[i].getAttribute('data-ab-arm') !== seen[t]) els[i].hidden = true;
    }
  }

  /* click tracking: data-track="event" data-track-x="value" */
  D.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-track]');
    if (el) { track(el.getAttribute('data-track'), { x: el.getAttribute('data-track-x') || '' }); countButton(el.getAttribute('data-track-x') ? el.getAttribute('data-track') + '-' + el.getAttribute('data-track-x') : el.getAttribute('data-track')); }
  });

  /* ═══ payment hand-off (checkout calls this) ═══ */
  function startPayment(order) {
    track('pay_click', { plan: order.plan, period: order.period || '', mode: PAY.mode });
    var linkKey = order.plan === 'pilot' ? 'pilot' : order.plan + (order.period === 'month' ? '_m' : '_y');
    /* a fixed-price payment link cannot apply the pilot credit: those orders go through the email/quote path */
    if (PAY.mode === 'link' && PAY.links[linkKey] && !order.credit) {
      W.location.href = PAY.links[linkKey];
      return Promise.resolve('redirect');
    }
    if (PAY.mode === 'api' && PAY.endpoint) {
      return fetch(PAY.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(order) })
        .then(function (r) { if (!r.ok) throw new Error('checkout ' + r.status); return r.json(); })
        .then(function (j) { if (j && j.url) { W.location.href = j.url; return 'redirect'; } throw new Error('no url'); });
    }
    return Promise.resolve('placeholder');
  }

  function toast(msg) {
    var t = D.getElementById('sc-toast');
    if (!t) { t = D.createElement('div'); t.id = 'sc-toast'; t.className = 'toast'; t.setAttribute('role', 'status'); D.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('on'); }, 2400);
  }
  function copy(text) {
    var done = function () { toast('הועתק'); };
    try { if (navigator.clipboard && W.isSecureContext) return navigator.clipboard.writeText(text).then(done, fallback); } catch (e) {}
    fallback();
    function fallback() { var ta = D.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; D.body.appendChild(ta); ta.select(); try { D.execCommand('copy'); done(); } catch (e) {} ta.remove(); }
  }
  function mailto(subject, body) {
    return 'mailto:' + CONTACT + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  function openMail(url) { W.location.href = url; }

  W.SC = { EMAIL_ONLY: EMAIL_ONLY, openMail: openMail, PAY: PAY, PLANS: PLANS, COUNCIL: COUNCIL, PILOT_CREDIT: PILOT_CREDIT, monthly: monthly, saving: saving, VAT: VAT, CONTACT: CONTACT, ils: ils, withVat: withVat,
    councilPrice: councilPrice, track: track, variant: variant, startPayment: startPayment, sendRequest: sendRequest, toast: toast, count: count, countStep: countStep, countButton: countButton, countAnswer: countAnswer,
    copy: copy, mailto: mailto, sget: sget, sset: sset, _buffer: buffer };

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', applyAB); else applyAB();
})(window, document);
