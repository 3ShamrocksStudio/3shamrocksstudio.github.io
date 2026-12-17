/* =====================================================================
   J8NIX Today · 20.1.0 (13 Dec 2026: one approvals path, Home links to /j8/review/; blue action colour, no green; plain project words. 20.0.2, 12 Dec 2026; 20.0.2: private review assets, sb://j8-review/<path>, show through a short-lived signed URL (J8.files.sign); 20.0.1: the rail keeps the plate's ticket in view after a repaint). The default home screen: "The Pass" (direction A, approved by Dave Markovich 12 Dec 2026, 22:12).
   © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
   Source object: the kitchen pass, where the head chef checks every plate before it goes out. Order tickets hang on the steel rail in the
   order they must leave (j8_approvals: batch, rank, blocked_by); the one under the heat lamp is the plate on the pass, with the real asset
   inline (image, video, text). Change and Approve sit docked under the thumb. On a picture, Change lets Dave circle the spot in red
   (direction B's proof mark); on a video, pausing pins the change to that second. Both ride inside his comment text.
   Top to bottom: For you (rail + plate), Moving now (the kitchen printer strip: the newest j8_runs rows with moved = true), Projects (one
   line each with the kitchen call, tap to open), then "Rest of Today", which holds every 19.1.0 section unchanged (goal and plan, your steps,
   every approval with OK / No / Edit / Comment, all projects with comment boxes, your messages, crew). All tools = the 17.x app.
   Writes, all existing paths, nothing new: Approve = J8.approvals.approve (same as OK, same two-tap guard on flagged items);
   Change = J8.inbox.send(product, text, null, approvalId) (same as Comment; the approval status is untouched).
   Assets: attach / extra.media / extra.screenshots / extra.preview. A repo path shows only if it answers on 3shamrocks.com (HEAD check);
   otherwise the plate says "Asset not uploaded yet". Never a stand-in picture.
   19.1.0 notes kept below. Revert: git revert.
   ---------------------------------------------------------------------
   19.1.0 (8 Dec 2026). The default home screen.
   © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
   Dave, 8 Dec 2026 14:30: every item needs a comment box; a general picture of every project (on, paused, frozen, killed) and of
   what is running; see that his messages were registered; for the goal, the steps that get there, who does each and where it stands;
   the old screen was "3/10", "Claude-like", walls of text.
   Source object: a restaurant kitchen pass. Projects and steps are order tickets clipped to a rail; a status reads like the kitchen
   calls it: Firing (in progress), On hold (waiting), Frozen (parked), 86'd (killed), Plated (done).
   Top to bottom: The goal (₪ collected vs the next milestone and ₪100,000, j8_money; To get there = the chosen option of each j8_plans
   row, first step first, measured against live counts; if no plan is usable, the active projects' now / your step / next),
   Your steps (Dave's open j8_tasks, most valuable first; Done, link, comment box; waiting approvals with OK / No / Edit / Comment),
   All projects (every j8_projects row, hidden ones too, grouped by status), Your messages (j8_messages by Dave with Received /
   Answered / Done read from reply, extra.answered_at and status), Crew (j8_routines on / off + the latest j8_runs row per arm).
   Writes, all existing paths: J8.approvals.approve / kill / edit / undo, J8.tasks.done / undo, J8.inbox.send(project, text, taskId,
   approvalId). A comment on a step: inbox.send(task.project_id || 'p-general', text, task.id); on a project: inbox.send(project.id, text).
   "All tools" shows the full 17.x app (j30.js, loaded underneath, unchanged); a small "Today" button brings this screen back.
   Styles: j50w.css (shadow root). Revert: git revert (19.0.2 is the previous file).
   ===================================================================== */
(function () {
  'use strict';
  var VER = '20.1.0', TZ = 'Asia/Jerusalem', GOAL = 100000, MILES = [10000, 25000, 50000, 100000], MAX = 5;
  var J = function () { return window.J8 || null; };
  var X = function () { return window.j8x || null; };
  var K = function () { return window.j3 || null; };
  var S = { mode: 'today', ed: {}, open: {}, more: {}, dr: {}, gone: {}, arm: {}, lintAt: 0, fa: '', cur: '', chg: {}, tc: {}, pin: {}, sent: {}, okd: [], rest: false };
  var host, sr, W, C, backBtn = null, toastT = 0, undoFn = null, raf = 0, pend = false, ptrDown = false, lastHtml = '';

  /* ---------- helpers ---------- */
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"'`]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[c]; }); }
  function safe(fn, d) { try { var v = fn(); return v == null ? d : v; } catch (e) { return d; } }
  function cut(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); if (s.length <= n) return s; return s.slice(0, n - 1).replace(/[\s,;:.(\-]+\S*$/, '') + '…'; }
  function words(s, n) { var w = String(s || '').replace(/\s+/g, ' ').trim().split(' '); return w.length <= n ? w.join(' ') : w.slice(0, n).join(' ') + '…'; }
  /* data text: drop leading status emoji and internal ids; never a middle dot on screen */
  function clean(s) { return String(s || '').replace(/^[^\p{L}\p{N}₪$(["'א-ת]+/u, '').replace(/\s*\((trig|session|run)_[^)]*\)/gi, '').replace(/[\u{1F534}\u{1F7E0}\u{1F7E1}\u{1F7E2}⚪✅❌💰📤📥🎯]️?\s*/gu, '').replace(/\s*[·|]\s*/g, ', ').replace(/(\d)\s*[–—]\s*(?=[₪$]?\d)/g, '$1-').replace(/\s*[–—]\s*/g, ', ').replace(/\s+/g, ' ').trim(); }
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
  function loaded() { var j = J(); return !!(j && (Object.keys(safe(function () { return j.raw('approvals'); }, {}) || {}).length || Object.keys(safe(function () { return j.raw('projects'); }, {}) || {}).length)); }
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

  /* ---------- data (read only, all from window.J8) ---------- */
  function tasksAll() { return safe(function () { return J().tasks.list(); }, []) || []; }
  function projAll() { var o = safe(function () { return J().raw('projects'); }, {}) || {}; return Object.keys(o).map(function (k) { return Object.assign({ id: k }, o[k]); }); }
  function projById(id) { var o = safe(function () { return J().raw('projects'); }, {}) || {}; return o[id] ? Object.assign({ id: id }, o[id]) : null; }
  function projName(id) { var p = projById(id); return p ? clean(p.name) : id === 'p-general' ? 'General' : ''; }
  function nothing(s) { s = clean(s); return !s || /^(nothing|none|no step|nothing yet|nothing now|nothing from you)\b/i.test(s); }
  function firstNum(s) { var m = /first\s+(\d[\d,]*)/i.exec(String(s || '')) || /(\d[\d,]*)/.exec(String(s || '')); return m ? Number(m[1].replace(/,/g, '')) : null; }
  function booked() { var m = money(); return m && m.booked_ils != null ? Number(m.booked_ils) : null; }
  function pending() {
    var L = safe(function () { return J().approvals.pending(); }, []) || [];
    L = L.filter(function (a) { return !S.gone[a.id]; });
    return L.map(function (a, i) { return { a: a, i: i }; }).sort(function (x, y) {
      var fx = S.fa && x.a.id === S.fa ? 0 : 1, fy = S.fa && y.a.id === S.fa ? 0 : 1; if (fx !== fy) return fx - fy;
      var rx = liveReply(x.a) ? 0 : 1, ry = liveReply(y.a) ? 0 : 1; if (rx !== ry) return rx - ry;
      return x.i - y.i;
    }).map(function (o) { return o.a; });
  }
  /* Dave's open steps, most valuable first: red first, then late, then soonest due, then the ones with a link, then the quickest, then the newest */
  function myTasks() {
    var now = Date.now(), T = tasksAll().filter(function (k) { return String(k.owner || '').toLowerCase() === 'dave' && (!k.status || k.status === 'open') && !S.gone[k.id]; });
    var sv = function (k) { return k.sev === 'r' ? 0 : k.sev === 'o' ? 1 : 2; };
    var du = function (k) { var d = pd(k.due); return isNaN(d) ? Infinity : d; };
    return T.sort(function (a, b) {
      return sv(a) - sv(b) || ((du(a) < now ? 0 : 1) - (du(b) < now ? 0 : 1)) || (du(a) - du(b)) || ((link(a.link) ? 0 : 1) - (link(b.link) ? 0 : 1))
        || ((a.minutes || 99) - (b.minutes || 99)) || ((pd(b.created_at) || 0) - (pd(a.created_at) || 0));
    });
  }
  /* live counts the plan steps are measured against (all time, from approvals and the deal room) */
  var CALLDEAL = ['demo_booked', 'demo_done', 'proposal', 'procurement', 'paid'], PROPDEAL = ['proposal', 'procurement', 'paid'];
  function counts() {
    var c = { sent: 0, conv: 0, calls: 0, props: 0 }, dc = 0, dp = 0;
    apAll().forEach(function (a) {
      var oc = String(a.outcome || '').toLowerCase(), st = String(a.stage || '');
      if (a.status === 'sent' && a.kind !== 'template') c.sent++;
      if (!isNaN(pd(a.replied_at)) && (HEAT[oc] == null ? 2 : HEAT[oc]) >= 2) c.conv++;
      if (oc === 'meeting' || oc === 'call' || st === 'call_booked' || st === 'meeting_requested') c.calls++;
      if (oc === 'proposal') c.props++;
    });
    (safe(function () { return J().deals.list(); }, []) || []).forEach(function (d) { if (CALLDEAL.indexOf(d.stage) > -1) dc++; if (PROPDEAL.indexOf(d.stage) > -1) dp++; });
    c.calls = Math.max(c.calls, dc); c.props = Math.max(c.props, dp);
    return c;
  }
  function measure(st, c) {
    var d = String(st.done || ''), need = firstNum(st.number);
    if (need == null) return null;
    if (/paid|bank/i.test(d)) { var b = booked(); return b == null ? null : { have: b, need: need, ils: true }; }
    if (/proposal/i.test(d)) return { have: c.props, need: need };
    if (/\bcall/i.test(d)) return { have: c.calls, need: need };
    if (/conversation/i.test(d)) return { have: c.conv, need: need };
    if (/message/i.test(d)) return { have: c.sent, need: need };
    return null;
  }
  function whoStep(st) {
    var t = String(st.if_then || '') + ' ' + String(st.done || ''), crew = /\bJ8\b|\bteam\b|\bcrew\b/i.test(t), you = /\byou\b|\byour\b/i.test(t);
    return crew && you ? 'You + crew' : crew ? 'Crew' : you ? 'You' : 'You + crew';
  }
  /* "To get there": the chosen option of each plan in j8_plans, first step first; every step measured against live counts where one fits */
  function plans() {
    var c = counts(), out = [];
    (safe(function () { return J().plans.list(); }, []) || []).forEach(function (p) {
      if (/^(killed|dropped|done)$/.test(String(p.status || ''))) return;
      var O = Array.isArray(p.options) ? p.options : [], o = O.filter(function (x) { return x && x.key === p.chosen; })[0] || O.filter(function (x) { return x && x.recommended; })[0];
      var ch = o && Array.isArray(o.chain) ? o.chain.slice() : []; if (!ch.length) return;
      ch.sort(function (a, b) { return (a.n || 0) - (b.n || 0); });
      var nowAt = -1, steps = ch.map(function (s, i) { var m = measure(s, c); return { s: s, m: m, done: !!(m && m.have >= m.need), i: i }; });
      steps.forEach(function (x, i) { if (nowAt < 0 && !x.done) nowAt = i; });
      steps.forEach(function (x, i) { x.st = x.done ? 'done' : i === nowAt ? 'now' : i === nowAt + 1 ? 'next' : 'wait'; x.after = i > 0 ? steps[i - 1] : null; });
      out.push({ id: 'pl:' + p.id, title: clean(o.label || p.goal), sub: clean(p.bottleneck || ''), p: p, steps: steps });
    });
    if (out.length) return out;
    /* nothing usable in j8_plans: the steps come from the active projects' own now / your step / next fields */
    projAll().filter(function (p) { return p.status === 'active' && !p.hidden && p.stage != null; }).sort(byOrder).forEach(function (p) {
      var steps = [], own = clean(p.owner) || 'Crew', you = !nothing(p.you);
      if (!nothing(p.now)) steps.push({ s: { done: p.now }, who: own, st: 'now' });
      if (you) steps.push({ s: { done: p.you }, who: 'You', st: 'now' });
      if (!nothing(p.next)) steps.push({ s: { done: p.next }, who: own, st: you ? 'wait' : 'next', after: you ? { s: { done: p.you } } : null });
      if (p.milestone) steps.push({ s: { done: p.milestone }, who: own, st: 'next' });
      if (steps.length) out.push({ id: 'pl:' + p.id, title: clean(p.name), sub: '', steps: steps });
    });
    return out;
  }
  function byOrder(a, b) { var x = Number(a.order), y = Number(b.order); return (isNaN(x) ? 99 : x) - (isNaN(y) ? 99 : y) || String(a.name).localeCompare(String(b.name)); }
  var HEAT = { meeting: 6, interest: 5, interested: 5, call: 5, interview: 5, proposal: 5, won: 6, reply: 4, replied: 4, question: 4, forwarded: 3, redirect: 3, closed: 1, rejection: 0, declined: 0, optout: 0, auto: 0, bounced: 0 };
  /* Dave's own notes (j8_messages, author = the signed-in user) and what happened to each: the database writes an instant
     acknowledgement line into reply; the team's answers follow as more lines; status 'done' when the team closed it; extra.answered_at when answered. */
  var ACK = /^(?:🟢\s*)?got it\s*[,—–-]\s*(?:the team picks this up within the hour|working on it now)\.?$/i;
  function myMsgs() {
    var u = safe(function () { return J().user(); }, null), L = safe(function () { return J().inbox.list(); }, []) || [];
    if (u && u.id && L.some(function (m) { return m.author === u.id; })) L = L.filter(function (m) { return m.author === u.id; });
    return L;
  }
  /* 21.1.0: Dave's chat requests (j8_tasks source 'dave-chat', written by the team) sit in the same list, newest first,
     so nothing he asks in any chat slips: Received (team on it), Your step (waiting on him), Done. */
  function chatReqs() {
    return tasksAll().filter(function (t) { return t && t.source === 'dave-chat'; }).map(function (t) {
      var x = t.extra || {}, st = x.state || 'doing';
      return { id: 'rq-' + t.id, p: t.project_id, text: t.title, at: x.asked_at || t.created_at, reply: x.note || t.action || '', _rq: st, task_id: null };
    });
  }
  function msgState(m) {
    if (m._rq) {
      var n = clean(m.reply || '');
      if (m._rq === 'done') return { w: 'Done', c: 'done', line: n || 'Done.', lines: [] };
      if (m._rq === 'you') return { w: 'Your step', c: 'ans', line: n || 'Waiting on you.', lines: [] };
      return { w: 'Received', c: 'got', line: n || 'The team is working on it.', lines: [] };
    }
    var lines = String(m.reply || '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
      var t = /^(\d{1,2}:\d\d)\s*[—–-]\s*/.exec(l); return { t: t ? t[1] : '', x: t ? l.slice(t[0].length) : l };
    });
    var real = lines.filter(function (l) { return !ACK.test(l.x.trim()); }), last = lines[lines.length - 1], lr = real[real.length - 1];
    if (m.status === 'done') return { w: 'Done', c: 'done', line: lr ? lr.x : 'The team closed it.', lines: lines };
    if (m.answered_at || lr) return { w: 'Answered', c: 'ans', line: lr ? lr.x : 'Answered.', lines: lines };
    if (last) return { w: 'Received', c: 'got', line: /working on it/i.test(last.x) ? 'The team is working on it.' : 'The team has it, no answer yet.', lines: lines };
    return { w: 'Sent', c: 'new', line: 'Not picked up yet.', lines: lines };
  }
  /* crew: every worker arm (j8_routines: on / off) with its latest run (j8_runs) */
  function runT(r) { return pd(r.ended || r.started || r.updated_at); }
  function crew() {
    var by = {};
    (safe(function () { return J().runs.list(); }, []) || []).forEach(function (r) {
      if (!r.arm) return; var t = runT(r); if (isNaN(t)) t = 0;
      if (!by[r.arm] || t > by[r.arm].t) by[r.arm] = { r: r, t: t };
    });
    var R = safe(function () { return J().routines.list(); }, []) || [], rows;
    if (R.length) rows = R.map(function (x) { return { id: x.id, name: clean(x.name || x.arm), arm: x.arm, on: x.enabled !== false, run: by[x.arm] || null }; });
    else rows = Object.keys(by).map(function (k) { return { id: k, name: k, arm: k, on: null, run: by[k] }; });
    return rows.sort(function (a, b) { return ((a.on === false) - (b.on === false)) || ((b.run ? b.run.t : 0) - (a.run ? a.run.t : 0)); });
  }
  function health(r) {
    var s = String(r.summary || ''), st = String(r.status || '').toLowerCase();
    if (st === 'failed' || /^\s*🔴/u.test(s)) return 'bad';
    if (st === 'nothing' || /^\s*🟠/u.test(s) || /^\s*🟡/u.test(s)) return 'meh';
    return 'ok';
  }

  /* ---------- views: a kitchen pass. Projects and steps are order tickets on a rail ---------- */
  var CALL = { done: 'Plated', now: 'Firing', next: 'Next', wait: 'On hold' };
  function chev() { return '<span class="chev" aria-hidden="true"></span>'; }
  function moreBtn(k, n) { return n > MAX ? '<button type="button" class="lnk" data-x="more" data-id="' + esc(k) + '">' + (S.more[k] ? 'Show fewer' : 'Show all ' + n) + '</button>' : ''; }
  function cap(k, L) { return S.more[k] ? L : L.slice(0, MAX); }
  function cbox(k, lab) {
    return '<div class="cm"><textarea class="cmi" data-cm="' + esc(k) + '" rows="1" dir="auto" aria-label="' + esc(lab) + '" placeholder="Comment to the team">' + esc(S.dr[k] || '') + '</textarea>'
      + '<button type="button" class="b ghost sm" data-x="cmt" data-id="' + esc(k) + '">Send</button></div>';
  }
  function vGoal() {
    var b = booked(), nx = MILES.filter(function (m) { return b == null || m > b; })[0] || GOAL, pn = b == null ? 0 : Math.min(100, b / nx * 100), pg = b == null ? 0 : Math.min(100, b / GOAL * 100);
    var h = '<section class="blk goal" aria-labelledby="h-goal"><h2 id="h-goal">The goal</h2>'
      + '<div class="tk cash"><p class="have"><strong>' + (b == null ? '…' : esc(ils(b))) + '</strong> collected</p>'
      + '<div class="ms"><p class="msl"><span>Next: <b>' + esc(ils(nx)) + '</b></span>' + (b != null ? '<span>' + esc(ils(Math.max(0, nx - b))) + ' to go</span>' : '') + '</p>'
      + '<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + nx + '" aria-valuenow="' + Math.round(b || 0) + '" aria-label="Collected toward ' + esc(ils(nx)) + '"><i style="width:' + (b ? Math.max(1, pn).toFixed(1) : 0) + '%"></i></div></div>'
      + (nx !== GOAL ? '<div class="ms far"><p class="msl"><span>Goal: <b>' + esc(ils(GOAL)) + '</b></span><span>' + (b == null ? '' : esc(pg < 1 ? 'under 1%' : Math.round(pg) + '%')) + '</span></p><div class="bar thin" aria-hidden="true"><i style="width:' + (b ? Math.max(0.6, pg).toFixed(1) : 0) + '%"></i></div></div>' : '')
      + '</div>';
    var P = plans();
    h += '<h3>To get there</h3>';
    if (!P.length) return h + '<p class="calm">No plan saved yet.</p></section>';
    return h + P.map(function (pl) {
      var all = S.more[pl.id], L = pl.steps;
      return '<div class="tk plan"><p class="tkh" dir="auto">' + esc(cut(pl.title, 90)) + '</p>' + (pl.sub ? '<p class="tks" dir="auto">' + esc(cut(pl.sub, 80)) + '</p>' : '')
        + '<ul class="lines">' + (all || L.length <= MAX + 1 ? L : L.slice(0, MAX)).map(function (x, i) { return stepLine(pl.id + ':' + i, x); }).join('') + '</ul>' + (L.length > MAX + 1 ? moreBtn(pl.id, L.length) : '') + '</div>';
    }).join('') + '</section>';
  }
  function stepLine(id, x) {
    var s = x.s, op = !!S.open[id], who = x.who || whoStep(s), m = x.m, st = x.st;
    var have = m ? (m.ils ? ils(m.have) + ' of ' + ils(m.need) : m.have + ' of ' + m.need) : '';
    var hold = st === 'wait' && x.after ? 'Waits on: ' + cut(clean(x.after.s.done), 34) : '';
    return '<li class="ln ' + st + '"><button type="button" class="row" data-x="exp" data-id="' + esc(id) + '" aria-expanded="' + op + '">'
      + '<span class="who">' + esc(who) + '</span><span class="t"><span dir="auto">' + esc(op ? clean(s.done) : cut(clean(s.done), 72)) + '</span>'
      + (have || hold ? '<span class="q">' + esc(have ? 'Have ' + have : '') + (have && hold ? '. ' : '') + esc(hold) + '</span>' : '') + '</span>'
      + '<span class="call">' + esc(CALL[st] || '') + '</span></button>'
      + (op ? '<div class="more" dir="auto">' + (s.number ? '<p><b>Target:</b> ' + esc(clean(s.number)) + (s.date ? ', by ' + esc(dShort(s.date)) : '') + '</p>' : '')
        + (s.why ? '<p>' + esc(clean(s.why)) + '</p>' : '') + (s.if_then ? '<p>' + esc(clean(s.if_then)) + '</p>' : '') + (s.risk ? '<p><b>Risk:</b> ' + esc(clean(s.risk)) + '</p>' : '') + '</div>' : '')
      + '</li>';
  }
  function dShort(d) { var t = pd(d); if (isNaN(t)) return String(d); try { return new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: TZ }); } catch (e) { return String(d).slice(0, 10); } }
  function taskTk(k) {
    var id = 'st:' + k.id, op = !!S.open[id], u = link(k.link), act = String(k.action || k.why || '').trim(), inside = u && inApp(u), late = !isNaN(pd(k.due)) && pd(k.due) < Date.now();
    return '<li class="tk it' + (k.sev === 'r' ? ' hot' : '') + '" id="tk-' + esc(k.id) + '"><button type="button" class="row" data-x="exp" data-id="' + esc(id) + '" aria-expanded="' + op + '">'
      + '<span class="t"><b dir="auto">' + esc(cut(clean(k.title), 110)) + '</b>' + (projName(k.project_id) || late ? '<span class="q" dir="auto">' + esc(projName(k.project_id)) + (late ? (projName(k.project_id) ? ', ' : '') + 'was due ' + dShort(k.due) : '') + '</span>' : '') + '</span>'
      + (k.minutes ? '<span class="ago">' + esc(k.minutes) + ' min</span>' : '') + chev() + '</button>'
      + (op && act ? '<div class="more" dir="auto">' + esc(act).replace(/\n/g, '<br>') + '</div>' : '')
      + '<div class="acts">' + (u ? (inside ? '<button type="button" class="b ghost" data-x="towait">Open it</button>' : '<a class="b ghost" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(cut(clean(k.link_text) || 'Open the link', 28)) + '</a>') : '')
      + '<button type="button" class="b go" data-x="done" data-id="' + esc(k.id) + '">Done</button></div>'
      + cbox('t:' + k.id, 'Comment on ' + cut(clean(k.title), 40)) + '</li>';
  }
  function apRow(a) {
    var op = !!S.open[a.id], hard = lintOf(a).hard, hk = 'hb-' + a.id, tx = textOf(a), u = link(a.link), lead = words(whoOf(a), 4), why = words(whyOf(a), Math.max(2, 8 - lead.split(' ').length));
    var h = '<li class="tk it ap' + (op ? ' op' : '') + (S.fa && S.fa === a.id ? ' fa' : '') + '" id="ap-' + esc(a.id) + '">'
      + '<button type="button" class="row" data-x="exp" data-id="' + esc(a.id) + '" aria-expanded="' + op + '"><span class="t"><b dir="auto">' + esc(lead) + '</b> <span class="why" dir="auto">' + esc(why) + '</span></span>' + chev() + '</button>';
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
  function vSteps() {
    var T = myTasks(), A = pending();
    return '<section class="blk steps" aria-labelledby="h-steps"><h2 id="h-steps">Your steps' + (T.length ? ' <span class="n">' + T.length + '</span>' : '') + '</h2>'
      + (T.length ? '<ul class="list">' + cap('tasks', T).map(taskTk).join('') + '</ul>' + moreBtn('tasks', T.length) : '<p class="calm">No open steps for you.</p>')
      + '</section>' + vReview('b');
  }
  var GROUPS = [['active', 'Active', 0], ['waiting', 'Waiting', 0], ['parked', 'Paused', 1], ['killed', 'Stopped', 1], ['done', 'Done', 1]];
  function grpOf(p) { var s = String(p.status || 'active'); return GROUPS.some(function (g) { return g[0] === s; }) ? s : 'active'; }
  function stageMark(p) {
    var n = Number(p.stage); if (p.stage == null || isNaN(n)) return '';
    var ST = safe(function () { return J().projects.STAGES; }, null) || ['Concept', 'Build', 'Staged', 'Validate', 'Monetize', 'Paying'], i = Math.max(0, Math.min(5, n));
    return '<span class="stg" role="img" aria-label="Stage ' + (i + 1) + ' of 6, ' + esc(ST[i]) + '"><span class="tks6" aria-hidden="true">' + [0, 1, 2, 3, 4, 5].map(function (k) { return '<i' + (k <= i ? ' class="on"' : '') + '></i>'; }).join('') + '</span>' + (i + 1) + ' of 6</span>';
  }
  function projTk(p) {
    var id = 'pj:' + p.id, op = !!S.open[id], you = !nothing(p.you), yl = link(p.you_link), bl = (p.blocked_by || []).length;
    return '<li class="tk it pj ' + grpOf(p) + '" id="pj-' + esc(p.id) + '"><button type="button" class="row" data-x="exp" data-id="' + esc(id) + '" aria-expanded="' + op + '">'
      + '<span class="t"><b dir="auto">' + esc(clean(p.name)) + '</b>' + stageMark(p)
      + (!op && !nothing(p.now) ? '<span class="q" dir="auto">' + esc(cut(clean(p.now), 76)) + '</span>' : '')
      + (!op && you ? '<span class="yo" dir="auto"><b>Your step:</b> ' + esc(cut(clean(p.you), 70)) + '</span>' : '') + '</span>' + chev() + '</button>'
      + (op ? '<div class="more" dir="auto">'
        + (!nothing(p.now) ? '<p><b>Now:</b> ' + esc(clean(p.now)) + '</p>' : '')
        + (!nothing(p.next) ? '<p><b>Next:</b> ' + esc(clean(p.next)) + (p.owner ? ' (' + esc(clean(p.owner)) + ')' : '') + '</p>' : '')
        + (you ? '<p><b>Your step:</b> ' + esc(clean(p.you)) + '</p>' : '')
        + (p.milestone ? '<p><b>Milestone:</b> ' + esc(clean(p.milestone)) + (p.milestone_at ? ', ' + esc(dShort(p.milestone_at)) : '') + '</p>' : '')
        + (bl ? '<p><b>Blocked by</b> ' + plural(bl, 'open item', 'open items') + '.</p>' : '')
        + (yl ? '<p><a class="b ghost" href="' + esc(yl) + '" target="_blank" rel="noopener noreferrer">' + esc(cut(clean(p.you_link_text) || 'Open the link', 28)) + '</a></p>' : '')
        + '</div>' + cbox('p:' + p.id, 'Comment on ' + clean(p.name)) : '')
      + '</li>';
  }
  function vRail() {
    var P = projAll().sort(byOrder), by = {};
    P.forEach(function (p) { var g = grpOf(p); (by[g] = by[g] || []).push(p); });
    return '<section class="blk rail" aria-labelledby="h-rail"><h2 id="h-rail">All projects</h2><div class="pass">'
      + GROUPS.filter(function (g) { return (by[g[0]] || []).length; }).map(function (g) {
        var L = by[g[0]], k = 'g:' + g[0], fold = g[2], open = fold ? !!S.more[k] : true;
        var head = '<span class="gn">' + esc(g[1]) + '</span><span class="gc">' + L.length + '</span>';
        return '<div class="grp ' + g[0] + '">' + (fold ? '<button type="button" class="bar2" data-x="more" data-id="' + k + '" aria-expanded="' + open + '">' + head + chev() + '</button>' : '<div class="bar2">' + head + '</div>')
          + (open ? '<ul class="list">' + cap(k + '+', L).map(projTk).join('') + '</ul>' + moreBtn(k + '+', L.length) : '') + '</div>';
      }).join('') + '</div></section>';
  }
  function vMsgs() {
    var L = myMsgs().concat(chatReqs()).sort(function (a, b) { return (pd(b.at) || 0) - (pd(a.at) || 0); });
    return '<section class="blk msgs" aria-labelledby="h-msgs"><h2 id="h-msgs">Your messages and requests</h2>'
      + (L.length ? '<ul class="list slips">' + cap('msgs', L).map(function (m) {
        var id = 'ms:' + m.id, op = !!S.open[id], s = msgState(m), where = projName(m.p) || (m.task_id ? 'A step' : '');
        return '<li class="tk it msg ' + s.c + '"><button type="button" class="row" data-x="exp" data-id="' + esc(id) + '" aria-expanded="' + op + '">'
          + '<span class="t"><span class="said" dir="auto">' + esc(op ? m.text : cut(m.text, 90)) + '</span>'
          + '<span class="q">' + esc(where) + (where ? ', ' : '') + esc(ago(pd(m.at))) + '</span>'
          + '<span class="res" dir="auto">' + esc(op ? clean(s.line) : cut(clean(s.line), 90)) + '</span></span><span class="call">' + esc(s.w) + '</span></button>'
          + (op && s.lines.length ? '<ul class="thread">' + s.lines.map(function (l) { return '<li dir="auto">' + (l.t ? '<b>' + esc(l.t) + '</b> ' : '') + esc(clean(l.x)) + '</li>'; }).join('') + '</ul>' : '') + '</li>';
      }).join('') + '</ul>' + moreBtn('msgs', L.length) : '<p class="calm">You have not sent a message yet.</p>') + '</section>';
  }
  function vCrew() {
    var L = crew();
    return '<section class="blk crew" aria-labelledby="h-crew"><h2 id="h-crew">Crew</h2>'
      + (L.length ? '<ul class="list roster">' + cap('crew', L).map(function (c) {
        var id = 'cr:' + c.id, op = !!S.open[id], r = c.run && c.run.r, s = r ? clean(r.summary || r.status || '') : '', hl = r ? health(r) : '';
        return '<li class="it cw' + (c.on === false ? ' off' : '') + '"><button type="button" class="row" data-x="exp" data-id="' + esc(id) + '" aria-expanded="' + op + '">'
          + '<span class="sw">' + (c.on == null ? '' : c.on ? 'ON' : 'OFF') + '</span><span class="t"><b dir="auto">' + esc(c.name) + '</b>'
          + '<span class="q ' + hl + '" dir="auto">' + esc(r ? (hl === 'bad' ? 'Problem: ' : '') + cut(s || 'Ran', 72) : 'No run yet') + '</span></span>'
          + '<span class="ago">' + esc(r && c.run.t ? ago(c.run.t) : '') + '</span></button>'
          + (op && s ? '<div class="more" dir="auto">' + esc(s) + '</div>' : '') + '</li>';
      }).join('') + '</ul>' + moreBtn('crew', L.length) : '<p class="calm">No crew yet.</p>') + '</section>';
  }
  /* ---------- 20.0.0 The Pass: For you rail + the plate under the heat lamp, Moving now, Projects ---------- */
  var IMG = /\.(png|jpe?g|webp|gif|avif|svg)(\?|#|$)/i, VID = /\.(mp4|webm|mov|m4v)(\?|#|$)/i, PDF = /\.pdf(\?|#|$)/i, PAGE = /\.html?(\?|#|$)/i;
  var REACH = {}, SIGN = {};
  /* 20.0.2: a private asset (sb://bucket/path) gets a signed URL from J8.files.sign, cached 50 minutes (it lives 60) */
  var SBP = /^sb:\/\/([a-z0-9-]{1,40})\/([^\s"'<>`\\]+)$/;
  function signed(p) {
    var m = SBP.exec(p), c = SIGN[p]; if (!m) return { s: 'no' };
    if (c && (c.s === 'wait' || (c.s === 'no' && Date.now() - c.at < 6e4) || (c.s === 'ok' && Date.now() - c.at < 3e6))) return c;
    var f = safe(function () { return J().files.sign; }, null); if (!f) return { s: 'no' };
    SIGN[p] = { s: 'wait', u: c && c.u, at: Date.now() };
    f(m[1], m[2], 3600).then(function (u) { SIGN[p] = /^https:\/\//.test(u) ? { s: 'ok', u: u, at: Date.now() } : { s: 'no', at: Date.now() }; soon(); }, function () { SIGN[p] = { s: 'no', at: Date.now() }; soon(); });
    return c && c.u ? { s: 'ok', u: c.u } : SIGN[p];
  }
  function paths(v) {
    if (v == null || v === '') return [];
    if (Array.isArray(v)) return v.reduce(function (o, x) { return o.concat(paths(x)); }, []);
    if (typeof v === 'object') return paths(v.url || v.src || v.image || v.path);
    var s = String(v).trim(); if (/^\[/.test(s)) { try { return paths(JSON.parse(s)); } catch (e) { return []; } }
    return s ? [s] : [];
  }
  /* a web address for an asset: https stays; a repo path becomes 3shamrocks.com/<path>; a path on a computer (/home, /Users...) has none */
  function webUrl(p) {
    p = String(p || '').trim();
    if (/^https:\/\/[^\s"'<>`\\]+$/i.test(p)) return p;
    if (!p || /^\/(home|root|tmp|mnt|Users|var|private)\//i.test(p) || /\.\.|^[a-z][a-z0-9+.-]*:|[\s"'<>`\\]/i.test(p)) return '';
    return location.origin + '/' + p.replace(/^\.?\/+/, '').split('/').map(encodeURIComponent).join('/');
  }
  function fileName(p) { return String(p || '').split(/[\\/]/).pop(); }
  function sameSite(u) { return u.indexOf(location.origin + '/') === 0; }
  /* is the file really on the web? one HEAD request per address (same site only; the page CSP allows nothing else) */
  function reach(u) {
    if (!u) return 'no'; if (!sameSite(u)) return 'ok';
    if (REACH[u]) return REACH[u]; REACH[u] = 'wait';
    if (!window.fetch) { REACH[u] = 'ok'; return 'ok'; }
    fetch(u, { method: 'HEAD', cache: 'no-store', credentials: 'omit' }).then(function (r) { REACH[u] = r.ok ? 'ok' : 'no'; soon(); }, function () { REACH[u] = 'no'; soon(); });
    return 'wait';
  }
  function assetsOf(a) {
    var seen = {}, L = [], mt = String(a.media_type || '').toLowerCase();
    paths(a.attach).concat(paths(a.media), paths(a.screenshots), paths(a.preview)).forEach(function (p) {
      if (seen[p]) return; seen[p] = 1;
      var t = VID.test(p) ? 'vid' : IMG.test(p) ? 'img' : PDF.test(p) ? 'pdf' : PAGE.test(p) ? 'page' : mt === 'video' ? 'vid' : mt === 'image' ? 'img' : 'file';
      if (SBP.test(p)) { var g = signed(p); L.push({ p: p, u: g.s === 'ok' ? g.u : '', t: t, sb: g.s }); return; }
      L.push({ p: p, u: webUrl(p), t: t });
    });
    return L;
  }
  function tcOf(s) { s = Math.max(0, Math.floor(Number(s) || 0)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  var KIND = { email: 'Email', site: 'Site page', store: 'Store page', brand: 'Brand sheet', image: 'Images', reel_script: 'Reel script', reel_cut: 'Rough cut', reel_final: 'Final reel', whatsapp: 'WhatsApp', press: 'Press note', release: 'Release', template: 'Saved message', application: 'Job application', design: 'Design pick', outreach: 'Message' };
  function whatOf(a) {
    var k = String(a.kind || '').toLowerCase(), ch = String(a.channel || '');
    if (k === 'post') return (/instagram/i.test(ch) ? 'Instagram ' : /linkedin/i.test(ch) ? 'LinkedIn ' : /facebook/i.test(ch) ? 'Facebook ' : '') + 'post';
    if (liveReply(a)) return 'Your reply';
    return KIND[k] || (k ? k.charAt(0).toUpperCase() + k.slice(1).replace(/_/g, ' ') : 'Message');
  }
  var BRAND = { '3s-check': '3S Check', 'shomer': 'SH✡MER', 'shomer-command': 'SH✡MER Command', 'curb': 'Curb', '3s': '3Shamrocks' };
  function ownerOf(a) {
    var k = String(a.kind || '').toLowerCase();
    if (k === 'email' || k === 'application' || k === 'outreach' || liveReply(a)) return words(whoOf(a), 3);
    var pn = projName(a.product).replace(/\s*\([^)]*\)\s*/g, ' ').trim(), b = String(a.brand || '').toLowerCase();
    return pn || BRAND[b] || clean(String(a.brand || '').replace(/[-_]+/g, ' ')) || words(whoOf(a), 3);
  }
  function whenOf(a) {
    var s = String(a.scheduled_for || ''); if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(s)) return ''; var t = pd(s); if (isNaN(t) || t < Date.now()) return '';
    try { return new Date(t).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TZ }).replace(/,(?=\s\d\d:)/, ' at'); } catch (e) { return ''; }
  }
  function openIds() { var o = {}; (safe(function () { return J().approvals.pending(); }, []) || []).forEach(function (a) { if (!S.gone[a.id]) o[a.id] = 1; }); return o; }
  function blockerOf(a, op) {
    var B = Array.isArray(a.blocked_by) ? a.blocked_by : [];
    for (var i = 0; i < B.length; i++) {
      var b = String(B[i]); if (op[b]) return apById(b);
      var t = safe(function () { return J().tasks.get(b); }, null); if (t && (!t.status || t.status === 'open')) return { id: b, label: t.title, kind: 'task' };
    }
    return null;
  }
  /* Dave already sent a change note on this item after its last update: from j8_messages (approval_id), or this session */
  function noteSent(a) {
    if (S.sent[a.id]) return true; var up = pd(a.updated_at);
    return (safe(function () { return J().inbox.list(); }, []) || []).some(function (m) { return m.approval_id === a.id && !isNaN(pd(m.at)) && (isNaN(up) || pd(m.at) > up); });
  }
  /* the rail: open items in release order (batch, then rank), each with its state */
  function passList() {
    var op = openIds(), L = pending().map(function (a, i) { return { a: a, i: i }; });
    L.sort(function (x, y) {
      var bx = x.a.batch ? 0 : 1, by = y.a.batch ? 0 : 1; if (bx !== by) return bx - by;
      if (bx === 0 && x.a.batch !== y.a.batch) return String(x.a.batch).localeCompare(String(y.a.batch));
      var rx = typeof x.a.rank === 'number' ? x.a.rank : 999, ry = typeof y.a.rank === 'number' ? y.a.rank : 999;
      return (bx === 0 ? rx - ry : 0) || x.i - y.i;
    });
    return L.map(function (o) { var bl = blockerOf(o.a, op); return { a: o.a, wait: bl, sent: noteSent(o.a) }; });
  }
  function onPass(L) {
    var by = function (id) { return L.filter(function (x) { return x.a.id === id; })[0]; };
    return (S.cur && by(S.cur)) || (S.fa && by(S.fa)) || L.filter(function (x) { return !x.wait && !x.sent; })[0] || L.filter(function (x) { return !x.wait; })[0] || L[0] || null;
  }
  function vGoalLine() {
    var b = booked(); if (b == null) return '';
    var pg = Math.min(100, b / GOAL * 100);
    return '<div class="goal1"><b>' + esc(ils(b)) + '</b><span class="bar1" role="progressbar" aria-valuemin="0" aria-valuemax="' + GOAL + '" aria-valuenow="' + Math.round(b) + '" aria-label="Collected toward ' + esc(ils(GOAL)) + '"><i style="width:' + (b ? Math.max(0.8, pg).toFixed(1) : 0) + '%"></i></span><span>of ' + esc(ils(GOAL)) + '</span></div>';
  }
  function ticket(x, cur, nextId) {
    var a = x.a, id = a.id, now = cur && cur.a.id === id, st = now ? 'On the pass' : x.wait ? 'Waits' : x.sent ? 'Change sent' : id === nextId ? 'Next' : (whenOf(a) ? whenOf(a).replace(/ at .*/, '') : '');
    var sn = cut(clean(a.subject || textOf(a) || ''), 30);
    return '<li class="tik' + (now ? ' now' : '') + (x.wait ? ' hold' : '') + (x.sent ? ' sent' : '') + '"><button type="button" data-x="pick" data-id="' + esc(id) + '"' + (now ? ' aria-current="true"' : '') + '>'
      + '<b dir="auto">' + esc(cut(ownerOf(a), 26)) + '</b><span class="wk">' + esc(whatOf(a)) + '</span>' + (sn ? '<span class="sn" dir="auto">' + esc(sn) + '</span>' : '') + (st ? '<span class="st">' + esc(st) + '</span>' : '') + '</button></li>';
  }
  function assetHtml(a, chg) {
    var L = assetsOf(a), id = a.id, out = '', miss = [], wait = 0, links = '', pin = S.pin[id], vis = 0;
    L.forEach(function (x, i) {
      var r = x.sb === 'wait' ? 'wait' : x.u ? reach(x.u) : 'no';
      if (r === 'no') { miss.push(fileName(x.p)); return; }
      if (r === 'wait') { wait++; return; }
      if (x.t === 'img') {
        vis++;
        out += '<figure class="shot' + (chg ? ' pinnable' : '') + '"' + (chg ? ' data-x="pin" data-id="' + i + '" role="button" tabindex="0" aria-label="Tap to circle the spot to change"' : '') + '><img src="' + esc(x.u) + '" alt="' + esc(fileName(x.p)) + '" loading="lazy" decoding="async">'
          + (pin && pin.i === i ? '<span class="ring" style="left:' + pin.x.toFixed(1) + '%;top:' + pin.y.toFixed(1) + '%" aria-hidden="true"></span>' : '') + '</figure>';
      } else if (x.t === 'vid' && sameSite(x.u)) {
        vis++;
        var po = webUrl(a.poster || ''), pok = po && reach(po) === 'ok';
        out += '<div class="vid"><video data-v="' + esc(id) + '" src="' + esc(x.u) + '" controls playsinline preload="metadata"' + (pok ? ' poster="' + esc(po) + '"' : '') + '></video></div>';
      } else {
        links += '<a class="lnk ext" href="' + esc(x.u) + '" target="_blank" rel="noopener noreferrer">' + esc(x.t === 'pdf' ? 'Open the PDF' : x.t === 'page' ? 'Open the preview page' : x.t === 'vid' ? 'Open the video' : 'Open ' + cut(fileName(x.p), 30)) + '</a>';
      }
    });
    if (wait) out += '<p class="miss chk">Checking ' + plural(wait, 'file', 'files') + '…</p>';
    if (miss.length) out += '<div class="miss"><b>Asset not uploaded yet.</b> ' + esc(miss.length === 1 ? miss[0] + ' is not on the web yet, so it cannot show here.' : miss.length + ' files are not on the web yet (' + miss.slice(0, 3).join(', ') + (miss.length > 3 ? ', …' : '') + '), so they cannot show here.') + '</div>';
    return { html: out + (links ? '<p class="links">' + links + '</p>' : ''), vis: vis, any: L.length };
  }
  function vPlate(x) {
    var a = x.a, id = a.id, di = esc(id), chg = !!S.chg[id], tx = textOf(a), u = link(a.link), hard = lintOf(a).hard, why = clean(a.why || a.channel || ''), when = whenOf(a);
    var as = assetHtml(a, chg), hasVid = /<video/.test(as.html), pin = S.pin[id], tc = S.tc[id];
    var h = '<article class="plate" id="pl-' + di + '" aria-labelledby="plh"><h3 class="plh" id="plh" dir="auto">' + esc(cut(ownerOf(a), 40)) + ', ' + esc(whatOf(a).toLowerCase()) + '</h3>'
      + (why || when ? '<p class="why" dir="auto">' + esc(cut(why, 110)) + (why && when ? '. ' : '') + (when ? 'Goes out ' + esc(when) + '.' : '') + '</p>' : '')
      + (a.asset_version != null && a.asset_version !== '' ? '<p class="ver"><b>' + esc(/^\d+$/.test(String(a.asset_version)) ? 'Version ' + a.asset_version + '.' : clean(a.asset_version) + '.') + '</b> ' + esc(clean(a.changed_line || '')) + '</p>' : '')
      + (x.wait ? '<p class="gate">Waits on <b dir="auto">' + esc(cut(clean(x.wait.label || x.wait.subject || x.wait.id), 60)) + '</b>. Approve that first.</p>' : '')
      + (x.sent && !chg ? '<p class="gate">You sent a change on this one. The crew is on it.</p>' : '')
      + (hard ? '<p class="warn">The checker flagged this one. Read it before you approve.</p>' : '')
      + as.html
      + (a.subject ? '<p class="sub" dir="auto">' + esc(clean(a.subject)) + '</p>' : '')
      + (tx ? '<div class="txt" dir="auto">' + esc(tx).replace(/\n/g, '<br>') + '</div>' : '')
      + (!as.any && !tx ? '<p class="calm">Nothing attached to look at yet.</p>' : '')
      + (u ? '<a class="lnk" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">Open the link</a>' : '');
    if (chg) {
      var lab = hasVid ? (tc != null ? 'Change at ' + tcOf(tc) : 'Pause the video where it should change') : as.vis && !hasVid ? (pin ? 'Change at the red circle' : 'Tap the picture to circle the spot') : 'What should change?';
      h += '<div class="note"><label for="pcn" id="pcl">' + esc(lab) + '</label><textarea id="pcn" class="ed" data-cm="pc:' + di + '" data-ed="' + di + '" dir="auto" rows="3" placeholder="Write the change for the crew">' + esc(S.dr['pc:' + id] || '') + '</textarea>'
        + (pin ? '<button type="button" class="lnk" data-x="unpin" data-id="' + di + '">Remove the circle</button>' : '') + '</div>';
    } else h += '<button type="button" class="lnk quiet" data-x="openap" data-id="' + di + '">Stop it or edit the text</button>';
    return h + '</article>';
  }
  /* 20.1.0 (13 Dec 2026): one approvals path. Every approval is decided on /j8/review/ (one at a time, money and today first,
     items Dave commented on wait with the team until redone). Home shows only how many and a Start button. Same rule as review.js 1.1.0. */
  var CHANGED = /\b(fixed|rewr[io]te|rewritten|cut|shortened|now says|changed|updated the|new version|redone|replaced)\b/i;
  function tms(v) { var d = new Date(v); return isNaN(d) ? null : d.getTime(); }
  function lastL(r) { var L = String(r || '').split('\n').map(function (l) { return l.replace(/^\d{1,2}:\d{2}\s*[—-]\s*/, '').trim(); }).filter(Boolean); return L[L.length - 1] || ''; }
  function openNote(a) {
    var N = (safe(function () { return J().inbox.forApproval(a.id); }, []) || []).filter(function (m) { return m.author && tms(m.at); });
    return N.some(function (m) { if ('revised_at' in a) { var rv = tms(a.revised_at); return !(rv && rv > tms(m.at)); } return !CHANGED.test(lastL(m.reply)); });
  }
  function queue() {
    var L = (safe(function () { return J().approvals.pending(); }, []) || []).filter(function (a) { return a.kind !== 'template'; });
    var team = L.filter(openNote); return { mine: L.length - team.length, team: team.length };
  }
  function vReview(tag) {
    var q = queue(), n = q.mine;
    return '<section class="blk rvq" aria-labelledby="h-rv' + tag + '"><h2 id="h-rv' + tag + '">Your approvals</h2>'
      + (n ? '<a class="rvc" href="review/"><span class="rvn">' + n + '</span><span class="rvt"><b>' + (n === 1 ? 'draft waits for your OK' : 'drafts wait for your OK') + '</b><span>One at a time. Most urgent first.</span></span><span class="b go">Start</span></a>'
           : '<p class="calm">Nothing waits for your OK.</p>')
      + (q.team ? '<p class="rvs">' + q.team + ' with the team, back after your notes are done.</p>' : '') + '</section>';
  }
  function vPass() {
    var L = passList(), cur = onPass(L), T = myTasks();
    var lab = cur && cur.a.batch_label ? clean(cur.a.batch_label) + ', ' + L.filter(function (x) { return x.a.batch === cur.a.batch; }).length + ' left' : L.length ? plural(L.length, 'waiting', 'waiting') : '';
    var nextId = ''; if (cur) { var ci = L.indexOf(cur); for (var i = ci + 1; i < L.length; i++) if (!L[i].wait) { nextId = L[i].a.id; break; } }
    var done = S.okd.map(function (id) { var a = apById(id); return a ? '<li class="tik done"><span><b dir="auto">' + esc(cut(ownerOf(a), 26)) + '</b><span class="wk">' + esc(whatOf(a)) + '</span><span class="st">Approved ✓</span></span></li>' : ''; }).join('');
    var h = '<section class="blk fy" aria-labelledby="h-fy"><h2 id="h-fy">For you' + (lab ? ' <span class="n">' + esc(lab) + '</span>' : '') + '</h2>';
    if (!L.length) h += '<p class="calm">Nothing on the pass. The crew brings the next one here.</p>';
    else h += '<div class="rail1" id="rail1"><ul class="tix">' + done + L.map(function (x) { return ticket(x, cur, nextId); }).join('') + '</ul></div><div class="lamp" aria-hidden="true"></div>' + vPlate(cur);
    if (T.length) h += '<button type="button" class="yst" data-x="rest" data-id="h-steps"><span><b>Your steps</b> <span dir="auto">' + esc(cut(clean(T[0].title), 46)) + '</span>' + (T.length > 1 ? ', and ' + (T.length - 1) + ' more' : '') + '</span>' + chev() + '</button>';
    return h + '</section>';
  }
  function vYour() {
    var T = myTasks(); if (!T.length) return '';
    return '<button type="button" class="yst" data-x="rest" data-id="h-steps"><span><b>Your steps</b> <span dir="auto">' + esc(cut(clean(T[0].title), 46)) + '</span>' + (T.length > 1 ? ', and ' + (T.length - 1) + ' more' : '') + '</span>' + chev() + '</button>';
  }
  function vDock() {
    return '';   /* 20.1.0: approvals moved to /j8/review/, no dock on Home */
    var cur = onPass(passList()); if (!cur) return '';
    var a = cur.a, di = esc(a.id), hk = 'hb-' + a.id, hard = lintOf(a).hard;
    if (S.chg[a.id]) return '<nav class="dock" aria-label="Your change"><button type="button" class="b ghost" data-x="pcancel" data-id="' + di + '">Cancel</button><button type="button" class="b go" data-x="psend" data-id="' + di + '">Send change</button></nav>';
    if (a.kind === 'design') return '<nav class="dock" aria-label="Your call"><button type="button" class="b go" data-x="tools">Choose in All tools</button></nav>';
    return '<nav class="dock" aria-label="Your call"><button type="button" class="b ghost" data-x="pchg" data-id="' + di + '" id="pchgB">Change</button>'
      + (cur.wait ? '<button type="button" class="b go" disabled>Waits</button>' : '<button type="button" class="b go" data-x="ok" data-id="' + di + '">' + (hard && armed(hk) ? 'Tap again to approve' : 'Approve') + '</button>') + '</nav>';
  }
  function runLine(r) { var t = cut(clean(r.dave_line || String(r.summary || '').replace(/^\s*\[[^\]]{1,40}\]\s*/, '')), 78); return t.charAt(0).toUpperCase() + t.slice(1); }
  function hhmm(t) {
    try { return dayKey(t) === dayKey(Date.now()) ? new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TZ }) : new Date(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', timeZone: TZ }); } catch (e) { return ''; }
  }
  function vMoving() {
    var R = (safe(function () { return J().runs.list(); }, []) || []).filter(function (r) { return r.moved === true && String(r.status || '') !== 'failed'; })
      .map(function (r) { return { r: r, t: runT(r) }; }).filter(function (o) { return !isNaN(o.t); }).sort(function (x, y) { return y.t - x.t; }).slice(0, 3);
    return '<section class="blk mv" aria-labelledby="h-mv"><h2 id="h-mv">Moving now</h2>'
      + (R.length ? '<div class="strip">' + R.map(function (o) { return '<p><time>' + esc(hhmm(o.t)) + '</time><span dir="auto">' + esc(runLine(o.r)) + '</span></p>'; }).join('') + '</div>' : '<p class="calm">Nothing moved yet.</p>')
      + '<button type="button" class="lnk" data-x="rest" data-id="h-crew">Everything the crew did</button></section>';
  }
  var PCALL = { active: 'Active', waiting: 'Waiting', parked: 'Paused', killed: 'Stopped', done: 'Done' }, PORD = { active: 0, waiting: 1, parked: 2, killed: 3, done: 4 };
  function vProjects() {
    var A = projAll(), you = function (p) { return grpOf(p) === 'active' && !nothing(p.you); };
    A.sort(function (x, y) { return (you(y) - you(x)) || (PORD[grpOf(x)] - PORD[grpOf(y)]) || byOrder(x, y); });
    var vis = A.filter(function (p) { return !p.hidden; }), all = !!S.more.pl2, L = all ? A : vis.slice(0, 6);
    return '<section class="blk pj2" aria-labelledby="h-pj2"><h2 id="h-pj2">Projects</h2><ul class="plines">' + L.map(function (p) {
      var k = 'pl2:' + p.id, op = !!S.open[k], y = you(p), yl = link(p.you_link);
      return '<li class="pline' + (y ? ' you' : '') + ' ' + grpOf(p) + '"><button type="button" class="prow" data-x="exp" data-id="' + esc(k) + '" aria-expanded="' + op + '"><span class="nm" dir="auto">' + esc(clean(p.name).replace(/\s*\([^)]*\)\s*/g, ' ').trim() || clean(p.name)) + '</span><span class="call">' + esc(y ? 'Your step' : PCALL[grpOf(p)]) + '</span>' + chev() + '</button>'
        + (op ? '<div class="more" dir="auto">' + (!nothing(p.now) ? '<p><b>Now:</b> ' + esc(clean(p.now)) + '</p>' : '') + (!nothing(p.next) ? '<p><b>Next:</b> ' + esc(clean(p.next)) + '</p>' : '')
          + (y ? '<p><b>Your step:</b> ' + esc(clean(p.you)) + '</p>' : '') + (p.milestone ? '<p><b>Milestone:</b> ' + esc(clean(p.milestone)) + (p.milestone_at ? ', ' + esc(dShort(p.milestone_at)) : '') + '</p>' : '')
          + (yl ? '<p><a class="b ghost" href="' + esc(yl) + '" target="_blank" rel="noopener noreferrer">' + esc(cut(clean(p.you_link_text) || 'Open the link', 28)) + '</a></p>' : '') + stageMark(p) + cbox('p:' + p.id, 'Comment on ' + clean(p.name)) + '</div>' : '') + '</li>';
    }).join('') + '</ul>' + (A.length > vis.slice(0, 6).length ? '<button type="button" class="lnk" data-x="more" data-id="pl2">' + (all ? 'Show fewer' : 'All ' + A.length + ' projects') + '</button>' : '') + '</section>';
  }
  function vRest() {
    return '<section class="blk restb"><button type="button" class="rbar" data-x="restt" aria-expanded="' + S.rest + '"><span>Rest of Today</span><span class="rs">Goal plan, your steps, messages, crew</span>' + chev() + '</button></section>'
      + (S.rest ? '<div class="rest">' + '<div class="cols"><div class="c1">' + vGoal() + '</div><div class="c2">' + vSteps() + '</div></div>' + vRail() + '<div class="cols"><div class="c1">' + vMsgs() + '</div><div class="c2">' + vCrew() + '</div></div></div>' : '');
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
    return '<div class="pass2">' + vGoalLine() + vReview('a') + vYour() + vMoving() + vProjects() + '</div>' + vRest();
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
    var dk = loaded() ? vDock() : '';
    var html = vTop() + '<main class="pg' + (dk ? ' hasdock' : '') + '" id="j5main" tabindex="-1"><div class="in">' + vBody() + vFoot() + '</div></main>' + dk;
    if (html !== lastHtml) { lastHtml = html; C.innerHTML = html; W.classList.toggle('dk', !!dk); afterRender(); }
    window.scrollTo(0, y);
  }
  /* after a new paint: keep the plate's ticket in view on the rail; a re-made video goes back to Dave's paused second */
  function afterRender() {
    var r = sr.getElementById('rail1'), n = r && r.querySelector('.tik.now'), b = n && n.querySelector('[data-id]'), cid = b ? b.getAttribute('data-id') : '';
    /* a new plate: bring its ticket into view; the same plate after a repaint: put the rail back where Dave left it */
    if (r && n) { if (S.railAt !== cid) { S.railAt = cid; S.railX = Math.max(0, n.offsetLeft - 16); } r.scrollLeft = S.railX || 0; }
    sr.querySelectorAll('video[data-v]').forEach(function (v) {
      var t = S.tc[v.getAttribute('data-v')]; if (t == null) return;
      var go = function () { try { v.currentTime = t; } catch (e) {} };
      if (v.readyState >= 1) go(); else v.addEventListener('loadedmetadata', go, { once: true });
    });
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
    S.rest = true; render(true);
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
  function act(x, el, ev) {
    var id = el.getAttribute('data-id') || '', j = J();
    if (x === 'tools') { tools(); return; }
    /* 20.0.0 the pass (screen only; the writes are ok / psend below) */
    if (x === 'pick') { S.cur = id; render(true); return; }
    if (x === 'restt') { S.rest = !S.rest; render(true); return; }
    if (x === 'rest') { S.rest = true; render(true); var tg = sr.getElementById(id); if (tg) try { tg.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { tg.scrollIntoView(); } return; }
    if (x === 'pchg') {
      var pv0 = sr.querySelector('video[data-v="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]');
      if (pv0) { try { pv0.pause(); } catch (e) {} S.tc[id] = pv0.currentTime || 0; }
      S.chg[id] = 1; S.cur = id; render(true); var pt = sr.getElementById('pcn');
      if (pt && pv0) { try { pt.scrollIntoView({ block: 'center' }); } catch (e) {} } else if (pt && !sr.querySelector('.plate .shot')) pt.focus(); return;
    }
    if (x === 'pcancel') { delete S.chg[id]; delete S.pin[id]; render(true); return; }
    if (x === 'unpin') { delete S.pin[id]; render(true); return; }
    if (x === 'pin') {
      var pl = el.closest('.plate'), pid = pl ? pl.id.slice(3) : '', im = el.querySelector('img'), rc = (im || el).getBoundingClientRect();
      if (!pid || !S.chg[pid] || !rc.width || !ev) return;
      var px = Math.max(0, Math.min(100, (ev.clientX - rc.left) / rc.width * 100)), py = Math.max(0, Math.min(100, (ev.clientY - rc.top) / rc.height * 100));
      var fn = im ? String(im.getAttribute('alt') || '') : '';
      S.pin[pid] = { i: Number(id), x: px, y: py, f: fn }; render(true); return;
    }
    if (x === 'exp') { S.open[id] = !S.open[id]; render(true); return; }
    if (x === 'more') { S.more[id] = !S.more[id]; render(true); return; }
    if (x === 'towait') { toWait(''); return; }
    if (x === 'edit' || x === 'note') { S.ed[id] = x; S.open[id] = true; render(true); var t0 = sr.querySelector('textarea[data-ed]'); if (t0) t0.focus(); return; }
    if (x === 'cancel') { delete S.ed[id]; render(true); return; }
    if (x === 'openap') { S.open[id] = true; if (pending().map(function (a) { return a.id; }).indexOf(id) >= MAX) S.more.wait = true; toWait(id); return; }
    if (x === 'undo') { if (undoFn) { var fn = undoFn; undoFn = null; var te = sr.getElementById('j5t'); if (te) te.classList.remove('on'); fn(); } return; }
    if (x === 'retry') { if (!j) { location.reload(); return; } var st0 = safe(function () { return j.status(); }, {}) || {}; (st0.org ? j.reload() : j.connect()).then(function () { render(true); }, function () { render(true); }); return; }
    if (!j || !on()) { say('Not connected. Try again in a moment.'); return; }
    var back = function (ids, how) { return function () { (how === 'task' ? Promise.all(ids.map(function (i) { return j.tasks.undo(i); })) : Promise.all(ids.map(function (i) { return j.approvals.undo(i); }))).then(function () { ids.forEach(function (i) { delete S.gone[i]; }); S.okd = S.okd.filter(function (k) { return ids.indexOf(k) < 0; }); render(true); say('Back on your list.'); }, fail); }; };
    if (x === 'psend') {
      /* Change = the same write as Comment: one j8_messages row tagged to this approval (status untouched). The paused second or the red circle rides in the text. */
      var pta = sr.getElementById('pcn'), pv = String(pta ? pta.value : S.dr['pc:' + id] || '').trim();
      if (!pv) { say('Write the change first.'); if (pta) pta.focus(); return; }
      var pa = apById(id) || {}, pn = S.pin[id], pre = '';
      if (sr.querySelector('.plate video[data-v]') && S.tc[id] != null) pre = 'Change at ' + tcOf(S.tc[id]) + ': ';
      else if (pn) pre = 'Red circle on ' + (pn.f || 'the picture') + ' at ' + Math.round(pn.x) + '% across, ' + Math.round(pn.y) + '% down: ';
      el.disabled = true;
      j.inbox.send(pa.product || 'p-general', pre + pv, null, id).then(function () {
        delete S.chg[id]; delete S.dr['pc:' + id]; delete S.pin[id]; S.sent[id] = Date.now(); if (S.cur === id) S.cur = ''; faClear(id);
        render(true); window.scrollTo(0, 0); say('Change sent to the crew. The next one is on the pass.');
      }, fail); return;
    }
    if (x === 'ok') {
      var a1 = apById(id); if (!a1) return; if (lintOf(a1).hard) { var hk = 'hb-' + id; if (!armed(hk)) { arm(hk); return; } delete S.arm[hk]; }
      el.disabled = true; j.approvals.approve(id).then(function () { S.gone[id] = 1; delete S.open[id]; delete S.chg[id]; if (S.cur === id) S.cur = ''; if (S.okd.indexOf(id) < 0) S.okd.push(id); faClear(id); render(true); say('Approved. It goes out with the next send.', back([id])); }, fail); return;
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
    if (x === 'cmt') {
      /* comment box on a step (t:<task id>) or a project (p:<project id>): one message to the team, tagged to that item */
      var cta = null; sr.querySelectorAll('textarea[data-cm]').forEach(function (t) { if (t.getAttribute('data-cm') === id) cta = t; });
      var cv = String(cta ? cta.value : S.dr[id] || '').trim(); if (!cv) { say('Write a comment first.'); if (cta) cta.focus(); return; }
      var kd = id.slice(0, 2), ki = id.slice(2), pr;
      if (kd === 't:') { var tk = safe(function () { return j.tasks.get(ki); }, null) || {}; pr = j.inbox.send(tk.project_id || 'p-general', cv, ki); }
      else if (kd === 'p:') pr = j.inbox.send(ki, cv);
      else return;
      el.disabled = true;
      pr.then(function () { delete S.dr[id]; if (cta) cta.value = ''; render(true); say('Sent to the team. It shows under Your messages.'); }, fail); return;
    }
    if (x === 'done') { el.disabled = true; j.tasks.done(id).then(function () { S.gone[id] = 1; render(true); say('Done.', back([id], 'task')); }, fail); return; }
  }

  function inGo(u) {
    var x = new URL(u, location.href), ap = x.searchParams.get('approve');
    if (ap && /^[A-Za-z0-9._-]{1,120}$/.test(ap)) { S.fa = ap; S.open[ap] = true; try { sessionStorage.setItem('j8:fa', ap); } catch (e) {} }
    if (S.mode !== 'today') backToday();
    if (ap && apById(ap)) { S.cur = ap; render(true); window.scrollTo(0, 0); } else toWait('');
  }

  function boot() {
    try { var fq = /[?&]approve=([A-Za-z0-9._-]{1,120})(?:&|#|$)/.exec(location.search + location.hash); S.fa = fq ? fq[1] : (sessionStorage.getItem('j8:fa') || ''); if (S.fa) S.open[S.fa] = true; } catch (e) {}
    var st = document.createElement('style'); st.id = 'j5doc';
    st.textContent = 'html.j5,body.j5{background:#FAFAF7!important;height:auto!important;min-height:100%;overflow-y:auto!important;overflow-x:hidden!important;margin:0}'
      + 'body.j5>*:not(#j5):not(script):not(svg):not(style):not(link){display:none!important}body:not(.j5)>#j5{display:none!important}body.j5>#j5{display:block}'
      + '#j5back{display:none;position:fixed;z-index:60;inset-inline-end:16px;bottom:calc(84px + env(safe-area-inset-bottom));min-height:48px;padding:0 20px;border:0;border-radius:3px;background:#111;color:#fff;font:700 16px/1 "Instrument Sans","Heebo",system-ui,sans-serif;box-shadow:0 10px 28px -10px rgba(0,0,0,.5);cursor:pointer;align-items:center}'
      + 'body.j2>#j5back:not([hidden]){display:inline-flex!important}#j5back:focus-visible{outline:3px solid #2563EB;outline-offset:2px}@media (min-width:960px){#j5back{bottom:24px}}';
    document.head.appendChild(st);
    /* 3SDS type (Adobe Fonts kit clg6guu): @font-face must live in the document for the shadow root to use it */
    if (!document.querySelector('link[href*="use.typekit.net/clg6guu"]')) { var tk = document.createElement('link'); tk.rel = 'stylesheet'; tk.href = 'https://use.typekit.net/clg6guu.css'; document.head.appendChild(tk); }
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
    /* comment drafts survive a re-render (realtime updates, show all, another ticket opening) */
    sr.addEventListener('input', function (e) { var t = e.target; if (t && t.getAttribute && t.getAttribute('data-cm') != null) S.dr[t.getAttribute('data-cm')] = t.value; }, true);
    sr.addEventListener('focusout', function () { setTimeout(function () { if (pend && !busyTyping()) render(false); }, 0); }, true);
    sr.addEventListener('click', function (e) { var el = e.target.closest && e.target.closest('[data-x]'); if (!el) return; e.preventDefault(); act(el.getAttribute('data-x'), el, e); });
    /* a paused video pins the change to that second (Frame.io style): the Change button and the note label show it */
    var vstop = function (e) { var v = e.target; if (!v || v.tagName !== 'VIDEO' || !v.paused) return; var id = v.getAttribute('data-v'); if (!id) return; S.tc[id] = v.currentTime || 0;
      var l = sr.getElementById('pcl'), b = sr.getElementById('pchgB'); if (l && S.chg[id]) l.textContent = 'Change at ' + tcOf(v.currentTime); if (b && !S.chg[id]) b.textContent = 'Change at ' + tcOf(v.currentTime); };
    sr.addEventListener('scroll', function (e) { if (e.target && e.target.id === 'rail1') S.railX = e.target.scrollLeft; }, true);
    sr.addEventListener('pause', vstop, true); sr.addEventListener('seeked', vstop, true);
    sr.addEventListener('play', function (e) { var b = sr.getElementById('pchgB'); if (b && e.target && e.target.tagName === 'VIDEO') b.textContent = 'Change'; }, true);
    /* while Today is in front it owns the keyboard, so the 17.x app underneath never acts on a key */
    window.addEventListener('keydown', function (e) { if (S.mode !== 'today' || !document.body.classList.contains('j5')) return; e.stopImmediatePropagation(); }, true);
    var j = J();
    if (j && j.on) ['tasks', 'approvals', 'runs', 'money', 'status', 'projects', 'plans', 'comments', 'routines', 'deals'].forEach(function (c) { try { j.on(c, soon); } catch (e) {} });
    var a = document.getElementById('app');
    if (window.MutationObserver) {
      if (a) new MutationObserver(function () { sync(); if (S.mode === 'today') render(true); }).observe(a, { attributes: true, attributeFilter: ['hidden'] });
      new MutationObserver(function () { var b = document.body; if (S.mode === 'today' && b.classList.contains('j5') && (b.classList.contains('j2') || b.classList.contains('jx'))) sync(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }
    sync(); render(true);
    setInterval(function () { if (!document.hidden && S.mode === 'today' && document.body.classList.contains('j5') && !sr.querySelector('.toast.on')) render(false); }, 60000);
  }
  window.j5 = { version: VER, ui: 5, state: S, render: function () { render(true); }, today: backToday, tools: tools };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
