/* =====================================================================
   J8NIX Today · 19.0.0 (8 Dec 2026). The default home screen.
   © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
   Dave, 8 Dec 2026: "make sure J8NIX system is SIMPLIFIED AND EASY TO USE" (it became too complex, confusing, hard to follow).
   One screen, top to bottom, nothing else: the score (₪ collected vs ₪100,000, emails sent today, real replies in 7 days, calls in 30
   days), your one step, waiting for your OK (OK / No), people who answered (14 days), crew today (latest run per arm).
   Every number is read from the live data (window.J8, j8-data.js; same sign-in, shell.js). OK and No call J8.approvals.approve(id) and
   J8.approvals.kill(id), the same calls the 17.x and 18 screens make; Undo calls J8.approvals.undo(id). "Done" on your step calls
   J8.tasks.done(id). No new reads or writes.
   "All tools" shows the full 17.x app (j30.js, loaded underneath, unchanged); a small "Today" button brings this screen back.
   Styles: j50w.css (shadow root). Revert: drop j50 from the index.html loader (17.x becomes the default again).
   ===================================================================== */
(function () {
  'use strict';
  var VER = '19.0.2', TZ = 'Asia/Jerusalem', GOAL = 100000, MAXW = 5, MAXC = 6;
  var J = function () { return window.J8 || null; };
  var X = function () { return window.j8x || null; };
  var K = function () { return window.j3 || null; };
  var S = { mode: 'today', ed: {}, open: {}, all: false, noAll: false, gone: {}, arm: {}, lintAt: 0, fa: '' };
  var host, sr, W, C, backBtn = null, toastT = 0, undoFn = null, raf = 0, pend = false, ptrDown = false, lastHtml = '';

  /* ---------- helpers ---------- */
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"'`]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[c]; }); }
  function safe(fn, d) { try { var v = fn(); return v == null ? d : v; } catch (e) { return d; } }
  function cut(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); if (s.length <= n) return s; return s.slice(0, n - 1).replace(/[\s,;:.(\-]+\S*$/, '') + '…'; }
  function words(s, n) { var w = String(s || '').replace(/\s+/g, ' ').trim().split(' '); return w.length <= n ? w.join(' ') : w.slice(0, n).join(' ') + '…'; }
  /* data text: drop leading status emoji and internal ids; never a middle dot on screen */
  function clean(s) { return String(s || '').replace(/^[^\p{L}\p{N}₪$(["'א-ת]+/u, '').replace(/\s*\((trig|session|run)_[^)]*\)/gi, '').replace(/[\u{1F534}\u{1F7E0}\u{1F7E1}\u{1F7E2}⚪✅❌💰📤📥🎯]️?\s*/gu, '').replace(/\s*[·|]\s*/g, ', ').replace(/\s*[–—]\s*/g, ', ').replace(/\s+/g, ' ').trim(); }
  function link(u) { u = String(u || '').trim(); return /^https:\/\/[^\s"'<>`\\]+$/i.test(u) ? u : ''; }
  function pd(s) {
    if (!s) return NaN; if (typeof s === 'number') return s;
    var x = String(s).trim();
    if (/^\d{4}-\d\d-\d\d$/.test(x)) return Date.parse(x + 'T12:00:00Z');
    x = x.replace(' ', 'T').replace(/(\.\d{3})\d+/, '$1').replace(/(T[\d:.]+[+-]\d\d)$/, '$1:00');
    return Date.parse(x);
  }
  function dayKey(ts) { try { return new Date(ts).toLocaleDateString('en-CA', { timeZone: TZ }); } catch (e) { return new Date(ts).toISOString().slice(0, 10); } }
  function ago(ts) {
    if (isNaN(ts)) return ''; var h = (Date.now() - ts) / 36e5;
    if (h < 1) return Math.max(1, Math.round(h * 60)) + ' min ago';
    if (h < 48) return Math.round(h) + ' h ago';
    return Math.round(h / 24) + ' days ago';
  }
  function dateLine() { try { return new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ }); } catch (e) { return ''; } }
  function ils(n) { return '₪' + Math.round(Number(n) || 0).toLocaleString('en-US'); }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }
  function on() { var j = J(); return !!(j && safe(function () { return j.status().connected; }, false)); }
  function loaded() { var j = J(); return !!(j && Object.keys(safe(function () { return j.raw('approvals'); }, {}) || {}).length); }
  function apAll() { var o = safe(function () { return J().raw('approvals'); }, {}) || {}; return Object.keys(o).map(function (k) { return Object.assign({ id: k }, o[k]); }); }
  function apById(id) { var o = safe(function () { return J().raw('approvals'); }, {}) || {}; return o[id] ? Object.assign({ id: id }, o[id]) : null; }
  function textOf(a) { return String(safe(function () { return J().approvals.textOf(a); }, '') || ''); }
  function lintOf(a) { var L = X() && X().state && X().state.lint; return (L && a && L[a.id]) || { flags: [], hard: false }; }
  function money() { return safe(function () { return J().money.summary(); }, null); }
  function armed(k) { var a = S.arm[k]; return a && Date.now() - a < 5000; }
  function arm(k) { S.arm[k] = Date.now(); render(true); setTimeout(function () { if (S.arm[k] && Date.now() - S.arm[k] >= 5000) { delete S.arm[k]; render(true); } }, 5100); }
  function inApp(u) { try { var x = new URL(u, location.href); return x.origin === location.origin && /^\/j8\/?(index\.html)?$/i.test(x.pathname); } catch (e) { return false; } }

  /* who an item is for, in a few words: the part before " · " in "to", else subject, label or id */
  function whoOf(a) {
    var to = clean(String(a.to || '').split(' · ')[0]), m = /^([^\s@]+)@/.exec(to);
    if (a.kind === 'template') return 'Saved message';
    if (a.kind === 'post') { var ch = String(a.channel || ''); return /instagram/i.test(ch) ? 'Instagram' : /linkedin/i.test(ch) ? 'LinkedIn' : 'Post'; }
    if (m) { var inner = /\(([^)]+?)(?: · |\)|,)/.exec(String(a.to || '')); return clean(inner ? inner[1] : to); }
    return to || clean(a.company || a.label || a.subject || a.id);
  }
  function whyOf(a) {
    var k = String(a.kind || '').toLowerCase(), lab = clean(a.label || ''), sub = clean(a.subject || '');
    if (k === 'template') return 'one OK, used for many people';
    if (k === 'post') return sub || lab || 'post';
    if (/^reply/i.test(a.id) || /^reply/i.test(lab)) return 'your reply to them';
    if (k === 'application') { var role = clean(String(a.to || '').split(' · ').slice(1).join(' ')); return 'job application' + (role ? ', ' + role : ''); }
    if (k === 'design') return 'pick a design';
    return (k === 'email' ? 'email' : k || 'message') + (lab && !/^(template|page post)$/i.test(lab) ? ', ' + lab : '');
  }
  function liveReply(a) { return /^reply/i.test(String(a.id || '')) || /^reply/i.test(String(a.label || '')); }

  /* ---------- the numbers (same definitions as the SQL in the brief) ---------- */
  function score() {
    var L = apAll(), now = Date.now(), td = dayKey(now), sent = 0, rep = 0, calls = 0;
    L.forEach(function (a) {
      var k = String(a.kind || '');
      if (a.status === 'sent' && (k === 'email' || k === 'application')) { var s = pd(a.sent_at); if (!isNaN(s) && s <= now + 6e4 && dayKey(s) === td) sent++; }
      var oc = String(a.outcome || ''), r = pd(a.replied_at);
      if (!isNaN(r) && r > now - 7 * 864e5 && (oc === 'reply' || oc === 'interest' || oc === 'meeting')) rep++;
      var st = String(a.stage || ''), u = pd(a.updated_at);
      if ((oc === 'meeting' || st === 'call_booked' || st === 'meeting_requested') && !isNaN(u) && u > now - 30 * 864e5) calls++;
    });
    var m = money();
    return { booked: m && m.booked_ils != null ? Number(m.booked_ils) : null, sent: sent, rep: rep, calls: calls };
  }
  function pending() {
    var L = safe(function () { return J().approvals.pending(); }, []) || [];
    L = L.filter(function (a) { return !S.gone[a.id]; });
    return L.map(function (a, i) { return { a: a, i: i }; }).sort(function (x, y) {
      var fx = S.fa && x.a.id === S.fa ? 0 : 1, fy = S.fa && y.a.id === S.fa ? 0 : 1; if (fx !== fy) return fx - fy;
      var rx = liveReply(x.a) ? 0 : 1, ry = liveReply(y.a) ? 0 : 1; if (rx !== ry) return rx - ry;
      return x.i - y.i;
    }).map(function (o) { return o.a; });
  }
  function myStep() {
    /* Dave 8 Dec 2026: the step must be doable right here, in one tap. A waiting approval comes first, shown in full with OK and No. */
    var P = pending();
    if (P[0]) return { a: P[0] };
    var T = safe(function () { return J().tasks.list(); }, []) || [];
    T = T.filter(function (k) { return String(k.owner || '').toLowerCase() === 'dave' && (!k.status || k.status === 'open') && !S.gone[k.id]; });
    T.sort(function (a, b) { return (pd(b.created_at) || 0) - (pd(a.created_at) || 0); });
    if (T[0]) return { t: T[0] };
    var r = pending().filter(liveReply)[0];
    return r ? { a: r } : null;
  }
  var HEAT = { meeting: 6, interest: 5, interested: 5, call: 5, interview: 5, proposal: 5, won: 6, reply: 4, replied: 4, question: 4, forwarded: 3, redirect: 3, closed: 1, rejection: 0, declined: 0, optout: 0 };
  var SAID = { meeting: 'wants a meeting', interest: 'is interested', interested: 'is interested', reply: 'replied', replied: 'replied', forwarded: 'passed it on', question: 'asked a question',
    closed: 'closed it', rejection: 'said no', declined: 'said no', optout: 'asked not to be contacted', redirect: 'sent us to someone else', interview: 'invited you to an interview', won: 'said yes' };
  function answered() {
    var now = Date.now(), hot = [], no = [];
    apAll().forEach(function (a) {
      var r = pd(a.replied_at), oc = String(a.outcome || 'reply').toLowerCase(); if (isNaN(r) || r < now - 14 * 864e5 || r > now + 864e5) return;
      if (oc === 'auto' || oc === 'bounced') return; /* machines, not people */
      var o = { a: a, r: r, oc: oc, h: HEAT[oc] != null ? HEAT[oc] : 2 };
      (o.h >= 2 ? hot : no).push(o);
    });
    var by = function (x, y) { return y.h - x.h || y.r - x.r; };
    return { hot: hot.sort(by), no: no.sort(by) };
  }
  function crew() {
    var by = {};
    (safe(function () { return J().runs.list(); }, []) || []).forEach(function (r) {
      if (!r.arm) return; var t = pd(r.ended || r.started); if (isNaN(t)) return;
      if (!by[r.arm] || t > by[r.arm].t) by[r.arm] = { r: r, t: t };
    });
    return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return b.t - a.t; }).slice(0, MAXC);
  }
  function dot(r) {
    var s = String(r.summary || ''), st = String(r.status || '').toLowerCase();
    if (st === 'failed' || /^\s*🔴/u.test(s)) return 'red';
    if (st === 'nothing' || /^\s*🟠/u.test(s) || /^\s*🟡/u.test(s)) return 'orange';
    return 'green';
  }

  /* ---------- views ---------- */
  var PRESS = ''; /* Dave 8 Dec 2026: no print crosshair or colour bar */
  function vScore() {
    var s = score(), b = s.booked, p = b == null ? 0 : Math.max(0, Math.min(100, b / GOAL * 100));
    return '<section class="score" aria-label="Score">'
      + '<p class="money"><strong>' + (b == null ? '…' : esc(ils(b))) + '</strong> collected of ' + esc(ils(GOAL)) + '</p>'
      + '<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + GOAL + '" aria-valuenow="' + (b == null ? 0 : Math.round(b)) + '" aria-label="Money collected toward ₪100,000"><i style="width:' + (b ? Math.max(0.8, p).toFixed(2) : 0) + '%"></i></div>'
      + '<ul class="nums">'
      + '<li><b>' + s.sent + '</b> ' + (s.sent === 1 ? 'email' : 'emails') + ' sent today</li>'
      + '<li><b>' + s.rep + '</b> real ' + (s.rep === 1 ? 'reply' : 'replies') + ' this week</li>'
      + '<li><b>' + s.calls + '</b> ' + (s.calls === 1 ? 'call or demo' : 'calls or demos') + ' in 30 days</li>'
      + '</ul></section>';
  }
  function vStep() {
    var m = myStep(), body;
    if (!m) body = '<p class="calm">Nothing needs you right now.</p>';
    else if (m.t) {
      var k = m.t, id = 'st:' + k.id, op = !!S.open[id], u = link(k.link), act = clean(k.action || k.why || '');
      var inside = u && inApp(u);
      body = '<div class="step"><button type="button" class="row" data-x="exp" data-id="' + esc(id) + '" aria-expanded="' + op + '"><span class="t" dir="auto">' + esc(cut(clean(k.title), 110)) + '</span><span class="chev" aria-hidden="true"></span></button>'
        + (op && act ? '<div class="more" dir="auto">' + esc(String(k.action || k.why || '').trim()).replace(/\n/g, '<br>') + '</div>' : '')
        + '<div class="acts">'
        + (u ? (inside ? '<button type="button" class="b go" data-x="towait">Open it</button>' : '<a class="b go" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(cut(clean(k.link_text) || 'Open it', 28)) + '</a>') : '')
        + '<button type="button" class="b ' + (u ? 'ghost' : 'go') + '" data-x="done" data-id="' + esc(k.id) + '">Done</button>'
        + '</div></div>';
    } else {
      var a = m.a; S.open[a.id] = true; body = '<ul class="list">' + apRow(a) + '</ul>';
    }
    return '<section class="blk one" aria-labelledby="h-one"><h2 id="h-one">Your one step</h2>' + PRESS + body + '</section>';
  }
  function apRow(a) {
    var op = !!S.open[a.id], hard = lintOf(a).hard, hk = 'hb-' + a.id, tx = textOf(a), u = link(a.link), lead = words(whoOf(a), 4), why = words(whyOf(a), Math.max(2, 8 - lead.split(' ').length));
    var h = '<li class="it' + (op ? ' op' : '') + (S.fa && S.fa === a.id ? ' fa' : '') + '" id="ap-' + esc(a.id) + '">'
      + '<button type="button" class="row" data-x="exp" data-id="' + esc(a.id) + '" aria-expanded="' + op + '"><span class="t"><b dir="auto">' + esc(lead) + '</b> <span class="why" dir="auto">' + esc(why) + '</span></span><span class="chev" aria-hidden="true"></span></button>';
    if (op) {
      h += '<div class="more">'
        + (a.subject ? '<p class="sub" dir="auto">' + esc(clean(a.subject)) + '</p>' : '')
        + (a.channel ? '<p class="via" dir="auto">' + esc(cut(clean(a.channel), 160)) + '</p>' : '')
        + (tx ? '<div class="txt" dir="auto">' + esc(tx).replace(/\n/g, '<br>') + '</div>' : '')
        + (u ? '<p class="via"><a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">Open the link</a></p>' : '')
        + (hard ? '<p class="warn">The checker flagged this one. Read it before you OK.</p>' : '')
        + '</div>';
    }
    if (a.kind === 'design') h += '<div class="acts"><button type="button" class="b ghost" data-x="tools">Choose in All tools</button></div>';
    else {
      var md = S.ed[a.id], di = esc(a.id);
      /* Dave 8 Dec 2026: approve, stop, edit or comment in one click, right here */
      if (md === 'edit') h += '<textarea class="ed" data-ed="' + di + '" dir="auto" aria-label="Edit the text">' + esc(tx) + '</textarea><div class="acts"><button type="button" class="b go" data-x="saveed" data-id="' + di + '">Save and OK</button><button type="button" class="b ghost" data-x="cancel" data-id="' + di + '">Cancel</button></div>';
      else if (md === 'note') h += '<textarea class="ed" data-ed="' + di + '" dir="auto" aria-label="Your comment" placeholder="Your comment to the team about this one"></textarea><div class="acts"><button type="button" class="b go" data-x="sendnote" data-id="' + di + '">Send comment</button><button type="button" class="b ghost" data-x="cancel" data-id="' + di + '">Cancel</button></div>';
      else h += '<div class="acts"><button type="button" class="b go" data-x="ok" data-id="' + di + '">' + (hard && armed(hk) ? 'Tap again to OK' : 'OK') + '</button><button type="button" class="b ghost" data-x="no" data-id="' + di + '">No</button><button type="button" class="b ghost" data-x="edit" data-id="' + di + '">Edit</button><button type="button" class="b ghost" data-x="note" data-id="' + di + '">Comment</button></div>';
    }
    return h + '</li>';
  }
  function vWait() {
    var L = pending().slice(1) /* the first one is Your one step */, show = S.all ? L : L.slice(0, MAXW);
    return '<section class="blk" id="wait" aria-labelledby="h-wait"><h2 id="h-wait">Waiting for your OK' + (L.length ? ' <span class="n">' + L.length + '</span>' : '') + '</h2>'
      + (L.length ? '<ul class="list">' + show.map(apRow).join('') + '</ul>' + (L.length > MAXW ? '<button type="button" class="lnk" data-x="all">' + (S.all ? 'Show fewer' : 'Show all ' + L.length) + '</button>' : '')
        : '<p class="calm">Nothing is waiting for you.</p>') + '</section>';
  }
  function ansRow(o) {
    var a = o.a, id = 'an:' + a.id, op = !!S.open[id], said = clean(a.answer_summary || a.last_inbound_summary || a.reply_note || '');
    var who = cut(whoOf(a), 40), what = SAID[o.oc] || 'replied';
    return '<li class="it' + (op ? ' op' : '') + '"><button type="button" class="row" data-x="exp" data-id="' + esc(id) + '" aria-expanded="' + op + '"><span class="t"><b dir="auto">' + esc(who) + '</b> <span class="why">' + esc(what) + '</span>'
      + (said && !op ? '<span class="q" dir="auto">' + esc(cut(said, 80)) + '</span>' : '') + '</span><span class="ago">' + esc(ago(o.r)) + '</span></button>'
      + (op && said ? '<div class="more" dir="auto">' + esc(said) + '</div>' : '') + '</li>';
  }
  function vAns() {
    var R = answered(), h = R.hot.map(ansRow).join('');
    var no = R.no.length ? '<li class="it fold"><button type="button" class="row" data-x="noall" aria-expanded="' + S.noAll + '"><span class="t"><b>' + plural(R.no.length, 'said no', 'said no') + '</b> <span class="why">in 14 days</span></span><span class="chev" aria-hidden="true"></span></button>'
      + (S.noAll ? '<ul class="sub-list">' + R.no.map(function (o) { return '<li><span dir="auto">' + esc(cut(whoOf(o.a), 48)) + '</span><span class="ago">' + esc(ago(o.r)) + '</span></li>'; }).join('') + '</ul>' : '') + '</li>' : '';
    return '<section class="blk" aria-labelledby="h-ans"><h2 id="h-ans">People who answered</h2>' + PRESS
      + (h || no ? '<ul class="list">' + h + no + '</ul>' : '<p class="calm">No one answered in the last 14 days.</p>') + '</section>';
  }
  function vCrew() {
    var L = crew();
    return '<section class="blk" aria-labelledby="h-crew"><h2 id="h-crew">Crew today</h2>' + PRESS
      + (L.length ? '<ul class="list crew">' + L.map(function (o) {
        var r = o.r, id = 'cr:' + r.arm, op = !!S.open[id], s = clean(r.summary || r.status || ''), d = dot(r);
        return '<li class="it' + (op ? ' op' : '') + '"><button type="button" class="row" data-x="exp" data-id="' + esc(id) + '" aria-expanded="' + op + '"><span class="dot ' + d + '" role="img" aria-label="' + (d === 'red' ? 'Problem' : d === 'orange' ? 'Needs a look' : 'Fine') + '"></span><span class="t"><b dir="auto">' + esc(r.arm) + '</b>'
          + (!op ? '<span class="q" dir="auto">' + esc(cut(s, 70)) + '</span>' : '') + '</span><span class="ago">' + esc(ago(o.t)) + '</span></button>'
          + (op ? '<div class="more" dir="auto">' + esc(s) + '</div>' : '') + '</li>';
      }).join('') + '</ul>' : '<p class="calm">No crew runs yet.</p>') + '</section>';
  }
  function vTop() {
    return '<header class="top"><div class="in"><img class="logo" src="brand/j8nix-wordmark-2026-11-17.svg" alt="J8NIX" width="63" height="22"><span class="date">' + esc(dateLine()) + '</span>'
      + '<button type="button" class="tools" data-x="tools">All tools</button></div></header>';
  }
  function vFoot() { return '<footer class="foot"><button type="button" class="lnk" data-x="tools">All tools</button><p>© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.</p></footer>'; }
  function vBody() {
    if (!loaded()) {
      var st = J() ? safe(function () { return J().status(); }, {}) : {};
      return st.error === 'offline' ? '<p class="calm">Could not load. <button type="button" class="lnk" data-x="retry">Try again</button></p>' : '<p class="calm">Loading…</p>';
    }
    return vScore() + vStep() + vWait() + vAns() + vCrew();
  }

  /* ---------- render (only when the HTML changes; never while typing or while a pointer is down) ---------- */
  function busyTyping() { var a = sr && sr.activeElement; return !!(a && /^(TEXTAREA|INPUT)$/.test(a.tagName)); }
  function pull() {
    var j = J(), x = X(); if (!j || !x || !on()) return;
    if (j.lint && Date.now() - S.lintAt > 6e4) { S.lintAt = Date.now(); j.lint().then(function (L) { if (L && typeof L === 'object') { x.state.lint = L; soon(); } }, function () {}); }
  }
  function render(force) {
    if (!W || S.mode !== 'today') return;
    if (!force && (busyTyping() || ptrDown)) { pend = true; return; }
    pend = false; pull();
    var y = window.scrollY;
    var html = vTop() + '<main class="pg" id="j5main" tabindex="-1"><div class="in">' + vBody() + vFoot() + '</div></main>';
    if (html !== lastHtml) { lastHtml = html; C.innerHTML = html; }
    window.scrollTo(0, y);
  }
  function soon() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; render(false); }); }
  function say(msg, undo) {
    undoFn = undo || null; var el = sr.getElementById('j5t'); if (!el) return;
    el.innerHTML = '<span>' + esc(msg) + '</span>' + (undo ? '<button type="button" data-x="undo">Undo</button>' : '');
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { var e2 = sr.getElementById('j5t'); if (e2) e2.classList.remove('on'); undoFn = null; }, undo ? 7000 : 4000);
  }
  function fail(e) { render(true); say('Could not save. Nothing changed.' + (e && (e.message || e.code) ? ' (' + cut(e.message || e.code, 60) + ')' : '')); }
  function faClear(id) { if (S.fa && String(S.fa) === String(id)) { S.fa = ''; try { sessionStorage.removeItem('j8:fa'); } catch (e) {} } }
  function toWait(id) {
    render(true);
    var el = sr.getElementById(id ? 'ap-' + id : 'wait'); if (el) try { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { el.scrollIntoView(); }
  }

  /* ---------- All tools: the 17.x app (j30) stays loaded underneath and is shown in place of Today until "Today" ---------- */
  function tools() {
    var k = K(); if (!k || !k.go) { location.href = './?ui=3'; return; }
    S.mode = 'tools'; lastHtml = ''; sync();
    try { history.pushState({ j5: 'tools' }, ''); } catch (e) {}
    try { k.go('home'); } catch (e) {} window.scrollTo(0, 0);
  }
  function backToday() { if (S.mode === 'today') return; S.mode = 'today'; sync(); render(true); window.scrollTo(0, 0); }
  function appShown() { var a = document.getElementById('app'); return !!(a && !a.hidden); }
  function sync() {
    var b = document.body, h = document.documentElement, show = appShown();
    if (S.mode === 'today') { b.classList.toggle('j5', show); h.classList.toggle('j5', show); ['j2', 'jx'].forEach(function (c) { if (show && b.classList.contains(c)) b.classList.remove(c); if (show && h.classList.contains(c)) h.classList.remove(c); }); }
    else { b.classList.remove('j5'); h.classList.remove('j5'); if (show) { b.classList.add('j2'); h.classList.add('j2'); b.classList.remove('jx'); h.classList.remove('jx'); } }
    if (backBtn) backBtn.hidden = !(S.mode === 'tools' && show);
  }

  /* ---------- actions ---------- */
  function act(x, el) {
    var id = el.getAttribute('data-id') || '', j = J();
    if (x === 'tools') { tools(); return; }
    if (x === 'exp') { S.open[id] = !S.open[id]; render(true); return; }
    if (x === 'all') { S.all = !S.all; render(true); return; }
    if (x === 'noall') { S.noAll = !S.noAll; render(true); return; }
    if (x === 'towait') { toWait(''); return; }
    if (x === 'edit' || x === 'note') { S.ed[id] = x; S.open[id] = true; render(true); var t0 = sr.querySelector('textarea[data-ed]'); if (t0) t0.focus(); return; }
    if (x === 'cancel') { delete S.ed[id]; render(true); return; }
    if (x === 'openap') { S.open[id] = true; if (pending().map(function (a) { return a.id; }).indexOf(id) >= MAXW) S.all = true; toWait(id); return; }
    if (x === 'undo') { if (undoFn) { var fn = undoFn; undoFn = null; var te = sr.getElementById('j5t'); if (te) te.classList.remove('on'); fn(); } return; }
    if (x === 'retry') { if (!j) { location.reload(); return; } var st0 = safe(function () { return j.status(); }, {}) || {}; (st0.org ? j.reload() : j.connect()).then(function () { render(true); }, function () { render(true); }); return; }
    if (!j || !on()) { say('Not connected. Try again in a moment.'); return; }
    var back = function (ids, how) { return function () { (how === 'task' ? Promise.all(ids.map(function (i) { return j.tasks.undo(i); })) : Promise.all(ids.map(function (i) { return j.approvals.undo(i); }))).then(function () { ids.forEach(function (i) { delete S.gone[i]; }); render(true); say('Back on your list.'); }, fail); }; };
    if (x === 'ok') {
      var a1 = apById(id); if (!a1) return; if (lintOf(a1).hard) { var hk = 'hb-' + id; if (!armed(hk)) { arm(hk); return; } delete S.arm[hk]; }
      el.disabled = true; j.approvals.approve(id).then(function () { S.gone[id] = 1; delete S.open[id]; faClear(id); render(true); say('OK. It goes out with the next send.', back([id])); }, fail); return;
    }
    if (x === 'no') {
      el.disabled = true; j.approvals.kill(id).then(function () { S.gone[id] = 1; delete S.open[id]; faClear(id); render(true); say('Stopped. It will not be sent.', back([id])); }, fail); return;
    }
    if (x === 'saveed' || x === 'sendnote') {
      var ta = null; sr.querySelectorAll('textarea[data-ed]').forEach(function (t) { if (t.getAttribute('data-ed') === id) ta = t; });
      var v = ta ? String(ta.value || '').trim() : ''; if (!v) { say(x === 'saveed' ? 'The text is empty.' : 'Write a comment first.'); return; }
      el.disabled = true;
      if (x === 'saveed') { j.approvals.edit(id, v).then(function () { delete S.ed[id]; S.gone[id] = 1; delete S.open[id]; faClear(id); render(true); say('Saved with your edits. It goes out with the next send.', back([id])); }, fail); return; }
      var ap0 = apById(id) || {}; j.inbox.send(ap0.product || 'p-general', v, null, id).then(function () { delete S.ed[id]; render(true); say('Comment sent to the team.'); }, fail); return;
    }
    if (x === 'done') { el.disabled = true; j.tasks.done(id).then(function () { S.gone[id] = 1; render(true); say('Done.', back([id], 'task')); }, fail); return; }
  }

  function inGo(u) {
    var x = new URL(u, location.href), ap = x.searchParams.get('approve');
    if (ap && /^[A-Za-z0-9._-]{1,120}$/.test(ap)) { S.fa = ap; S.open[ap] = true; try { sessionStorage.setItem('j8:fa', ap); } catch (e) {} }
    if (S.mode !== 'today') backToday();
    toWait(ap && apById(ap) ? ap : '');
  }

  function boot() {
    try { var fq = /[?&]approve=([A-Za-z0-9._-]{1,120})(?:&|#|$)/.exec(location.search + location.hash); S.fa = fq ? fq[1] : (sessionStorage.getItem('j8:fa') || ''); if (S.fa) S.open[S.fa] = true; } catch (e) {}
    var st = document.createElement('style'); st.id = 'j5doc';
    st.textContent = 'html.j5,body.j5{background:#FAFAF7!important;height:auto!important;min-height:100%;overflow-y:auto!important;overflow-x:hidden!important;margin:0}'
      + 'body.j5>*:not(#j5):not(script):not(svg):not(style):not(link){display:none!important}body:not(.j5)>#j5{display:none!important}body.j5>#j5{display:block}'
      + '#j5back{display:none;position:fixed;z-index:60;inset-inline-end:16px;bottom:calc(84px + env(safe-area-inset-bottom));min-height:48px;padding:0 20px;border:0;border-radius:3px;background:#111;color:#fff;font:700 16px/1 "Instrument Sans","Heebo",system-ui,sans-serif;box-shadow:0 10px 28px -10px rgba(0,0,0,.5);cursor:pointer;align-items:center}'
      + 'body.j2>#j5back:not([hidden]){display:inline-flex!important}#j5back:focus-visible{outline:3px solid #2563EB;outline-offset:2px}@media (min-width:960px){#j5back{bottom:24px}}';
    document.head.appendChild(st);
    host = document.createElement('div'); host.id = 'j5';
    sr = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    sr.innerHTML = '<link rel="stylesheet" href="j50w.css?v=' + VER + '"><div class="w" id="j5w" lang="en"><div id="j5c"></div><div class="toast" id="j5t" role="status" aria-live="polite"></div></div>';
    W = sr.getElementById('j5w'); C = sr.getElementById('j5c');
    document.body.appendChild(host);
    backBtn = document.createElement('button'); backBtn.type = 'button'; backBtn.id = 'j5back'; backBtn.hidden = true; backBtn.textContent = 'Today';
    backBtn.addEventListener('click', function () { if (history.state && history.state.j5 === 'tools') history.back(); else backToday(); });
    document.body.appendChild(backBtn);
    window.addEventListener('popstate', function () { if (S.mode === 'tools') backToday(); });
    sr.addEventListener('pointerdown', function () { ptrDown = true; }, true);
    var ptrUp = function () { setTimeout(function () { ptrDown = false; if (pend && !busyTyping()) render(false); }, 0); };
    window.addEventListener('pointerup', ptrUp, true); window.addEventListener('pointercancel', ptrUp, true);
    sr.addEventListener('click', function (e) { var a0 = e.target.closest && e.target.closest('a[href]');
      if (a0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && inApp(a0.href)) { e.preventDefault(); e.stopPropagation(); inGo(a0.href); } }, true);
    sr.addEventListener('click', function (e) { var el = e.target.closest && e.target.closest('[data-x]'); if (!el) return; e.preventDefault(); act(el.getAttribute('data-x'), el); });
    /* while Today is in front it owns the keyboard, so the 17.x app underneath never acts on a key */
    window.addEventListener('keydown', function (e) { if (S.mode !== 'today' || !document.body.classList.contains('j5')) return; e.stopImmediatePropagation(); }, true);
    var j = J();
    if (j && j.on) ['tasks', 'approvals', 'runs', 'money', 'status'].forEach(function (c) { try { j.on(c, soon); } catch (e) {} });
    var a = document.getElementById('app');
    if (window.MutationObserver) {
      if (a) new MutationObserver(function () { sync(); if (S.mode === 'today') render(true); }).observe(a, { attributes: true, attributeFilter: ['hidden'] });
      new MutationObserver(function () { var b = document.body; if (S.mode === 'today' && b.classList.contains('j5') && (b.classList.contains('j2') || b.classList.contains('jx'))) sync(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }
    sync(); render(true);
    if (S.fa) setTimeout(function () { if (apById(S.fa)) toWait(S.fa); }, 800);
    setInterval(function () { if (!document.hidden && S.mode === 'today' && document.body.classList.contains('j5') && !sr.querySelector('.toast.on')) render(false); }, 60000);
  }
  window.j5 = { version: VER, ui: 5, state: S, render: function () { render(true); }, today: backToday, tools: tools };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
