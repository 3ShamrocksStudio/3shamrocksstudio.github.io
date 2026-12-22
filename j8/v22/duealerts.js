/* © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
   J8NIX due alerts and re-planning 0.3.1 (22 Dec 2026, staging only, not wired to any phone or schedule).
   Dave Markovich, 22 Dec 11:13: "If actions are time sensitive ... J8NIX must be able to notify user when they
   need to do something so it doesn't fall behind. If fell behind schedule, J8NIX must recalculate, re-evaluate,
   recalibrate and redirect processes in the correct order in the right direction."
   Builds on the phone alert rules in j8/alerts.js: at most 3 pushes a day shared by every J8NIX alert, bundled,
   quiet 22:00 to 08:00 and Shabbat (Fri 16:00 to Sat 19:00 Israel time), titles only, a seen alert never returns.
   Adds: Friday work ends 14:00, so due alerts stop then; due alerts ring only at fixed times
   (Sun to Thu 09:00, 14:00, 18:00; Fri 09:00, 12:00; none on Saturday) and never take the day's last free push.
   Pure functions, no DOM, no network. Shared by the timeline (window.J8DA) and a later server job (module.exports).
   Calm by design (Dave, 29 Nov: J8NIX never stresses users): no countdowns, at most 3 plain lines.
   Hard rules:
   - Only steps that wait on Dave get an alert: one per step and date, plus one repeat if still open and unseen.
   - A step marked as an outside deadline (extra.hard_due) is never moved; it is flagged, with a heads-up the working day before.
   - Re-planning only moves step dates. It never sends, schedules or releases a message to a lead or a public post. */
(function (G) {
  'use strict';
  var TZ = 'Asia/Jerusalem', DAY = 864e5, F = null, W = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var SLOTS = { 0: [540, 840, 1080], 1: [540, 840, 1080], 2: [540, 840, 1080], 3: [540, 840, 1080], 4: [540, 840, 1080], 5: [540, 720], 6: [] };
  var FRI_END = 14 * 60, CAP = 3, GRACE = 60, LINK = '/j8/#today/';
  function il(ms) {
    if (!F) F = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    var o = {}; F.formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = p.value; });
    return { day: o.year + '-' + o.month + '-' + o.day, wd: W.indexOf(o.weekday), mins: (+o.hour % 24) * 60 + (+o.minute) };
  }
  function quiet(ms) {
    var t = il(ms);
    if ((t.wd === 5 && t.mins >= 960) || (t.wd === 6 && t.mins < 1140)) return 'shabbat';
    if (t.wd === 5 && t.mins >= FRI_END) return 'friday';
    if (t.mins >= 1320 || t.mins < 480) return 'night';
    return '';
  }
  function quietEnd(ms) { if (!quiet(ms)) return ms; var x = ms - (ms % 9e5) + 9e5; for (var k = 0; k < 400 && quiet(x); k++) x += 9e5; return x; }
  /* Israel wall-clock time on a day ('YYYY-MM-DD', minutes after midnight) to a timestamp */
  function at(day, mins) {
    var guess = Date.parse(day + 'T00:00:00Z') + mins * 6e4 - 2 * 36e5;
    for (var k = 0; k < 3; k++) { var t = il(guess), d = (Date.parse(t.day + 'T00:00:00Z') - Date.parse(day + 'T00:00:00Z')) / 6e4 + t.mins - mins; if (!d) break; guess -= d * 6e4; }
    if (il(guess).mins !== mins % 1440) guess += 36e5; /* a time skipped by the clock change */
    return guess;
  }
  function addDays(day, n) { return new Date(Date.parse(day + 'T12:00:00Z') + n * DAY).toISOString().slice(0, 10); }
  function wdOf(day) { return new Date(Date.parse(day + 'T12:00:00Z')).getUTCDay(); }
  function back(day) { return wdOf(day) === 6 ? addDays(day, -1) : day; } /* when it rings: Saturday rings Friday */
  function fwd(day) { return wdOf(day) === 6 ? addDays(day, 1) : day; }   /* where it moves: never onto Saturday */
  function prevWork(day) { var d = addDays(day, -1); return wdOf(d) === 6 ? addDays(d, -1) : d; }
  function fmtW(day) { return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }).format(Date.parse(day + 'T12:00:00Z')); }
  function fmt(day) { return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short' }).format(Date.parse(day + 'T12:00:00Z')); }
  function isDave(x) { return /^dave$/i.test(x.owner || ''); }
  function bb(x) { return Array.isArray(x.blocked_by) ? x.blocked_by : x.blocked_by ? [x.blocked_by] : []; }
  function hard(x) { return !!(x.extra && x.extra.hard_due); }
  function dated(x) { return /^\d{4}-\d{2}-\d{2}/.test(x.due || ''); }
  function dueDay(x) { return String(x.due).slice(0, 10); }
  function dueMins(x) { var m = /T(\d{2}):(\d{2})/.exec(String(x.due || '')); return m ? +m[1] * 60 + +m[2] : null; }
  function title(x) { return String(x.title || '').replace(/\s+/g, ' ').trim(); }
  function label(x) { return title(x).replace(/\s*\(?\b(to go|goes|out|for)?\s*(Sun|Mon|Tue|Wed|Thu|Fri|Sat)\s+\d{1,2}\s+[A-Z][a-z]{2}(\s+(from|at)\s+\d{1,2}:\d{2})?\)?/g, '').replace(/\s+([,;:.])/g, '$1').trim(); }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); }
  function clean(tasks) { var seen = {}, out = []; (tasks || []).forEach(function (x) { if (x && x.id && !seen[x.id] && (!x.status || x.status === 'open')) { seen[x.id] = 1; out.push(x); } }); return out; }

  /* steps that sit in a blocked_by loop: they never move on their own (a loop would push dates out forever) */
  function loops(all, byId) {
    var bad = {};
    all.forEach(function (x) {
      var seen = {}, stack = bb(x).slice();
      while (stack.length) { var b = stack.pop(); if (b === x.id) { bad[x.id] = 1; break; } if (seen[b] || !byId[b]) continue; seen[b] = 1; stack = stack.concat(bb(byId[b])); }
    });
    return bad;
  }
  /* how many steps wait on this one, down the whole chain */
  function reach(all, byId) {
    var kids = {}; all.forEach(function (x) { bb(x).forEach(function (b) { (kids[b] = kids[b] || []).push(x.id); }); });
    var out = {}; all.forEach(function (x) { var seen = {}, st = (kids[x.id] || []).slice(), n = 0; while (st.length) { var k = st.pop(); if (seen[k] || k === x.id) continue; seen[k] = 1; n++; st = st.concat(kids[k] || []); } out[x.id] = n; });
    return out;
  }
  function slotLeft(day, mins) { var wd = wdOf(day); return (SLOTS[wd] || []).some(function (m) { return m > mins - GRACE && !quiet(at(day, m)); }); }

  /* Re-plan: what slipped, the new dates and what goes first. Changes nothing itself; returns the changes to apply. */
  function replan(tasks, now) {
    var all = clean(tasks), byId = {}, t0 = il(now), today = t0.day;
    all.forEach(function (x) { byId[x.id] = x; });
    var loop = loops(all, byId), unlock = reach(all, byId);
    var next = slotLeft(today, t0.mins) ? today : fwd(addDays(today, 1));
    var late = all.filter(function (x) { return isDave(x) && dated(x) && dueDay(x) < today && !loop[x.id]; });
    late.sort(function (a, b) { return (unlock[b.id] || 0) - (unlock[a.id] || 0) || String(a.due).localeCompare(String(b.due)); });
    var nd = {}, flags = [], flagged = {}, main = {};
    late.forEach(function (x) { if (hard(x)) { flags.push({ id: x.id, was: dueDay(x), reason: 'passed' }); flagged[x.id] = 'passed'; } });
    late.forEach(function (x) { if (!flagged[x.id]) { nd[x.id] = next; main[x.id] = 1; } });
    /* pass new dates down every chain; each step after a moved step lands at least one working day later */
    for (var pass = 0, changed = true; changed && pass <= all.length; pass++) {
      changed = false;
      all.forEach(function (d) {
        if (flagged[d.id] || loop[d.id]) return;
        var want = null, onFlag = null;
        bb(d).forEach(function (b) { if (nd[b]) { var c = fwd(addDays(nd[b], 1)); if (!want || c > want) want = c; } if (flagged[b] === 'passed' || flagged[b] === 'blocker') onFlag = onFlag || b; });
        if (onFlag) { flagged[d.id] = 'waits'; flags.push({ id: d.id, was: dated(d) ? dueDay(d) : '', reason: 'waits', on: onFlag }); delete nd[d.id]; delete main[d.id]; changed = true; return; }
        if (!want || !dated(d)) return;
        var cur = nd[d.id] || dueDay(d); if (want <= cur) return;
        if (hard(d)) { flagged[d.id] = 'blocker'; flags.push({ id: d.id, was: dueDay(d), reason: 'blocker', lands: want }); changed = true; return; }
        nd[d.id] = want; changed = true;
      });
    }
    var moves = [], n = 0;
    late.forEach(function (x) { if (main[x.id] && nd[x.id]) moves.push({ id: x.id, from: dueDay(x), to: nd[x.id], order: ++n }); });
    Object.keys(nd).forEach(function (id) { if (!main[id]) moves.push({ id: id, from: dueDay(byId[id]), to: nd[id], after: true }); });
    var lines = [], hardF = flags.filter(function (f) { return f.reason !== 'waits'; }), waitF = flags.length - hardF.length;
    if (hardF.length === 1) { var f = hardF[0], fx = byId[f.id];
      lines.push(label(fx) + (f.reason === 'passed' ? ': its outside deadline was ' + fmt(f.was) : ': its outside deadline is ' + fmt(f.was) + ', and the step before it now lands on ' + fmt(f.lands)) + '. It stays as it is and needs your decision' + (waitF ? '; ' + waitF + (waitF === 1 ? ' step waits on it.' : ' steps wait on it.') : '.')); }
    else if (hardF.length > 1) { var ds = hardF.map(function (f) { return f.was; }).sort(); lines.push(hardF.length + ' outside deadlines need your decision (earliest ' + fmt(ds[0]) + '). They stay as they are' + (waitF ? '; ' + waitF + (waitF === 1 ? ' step waits on them.' : ' steps wait on them.') : '.')); }
    var mainM = moves.filter(function (m) { return !m.after; }), deps = moves.length - mainM.length;
    if (mainM.length) {
      var froms = mainM.map(function (m) { return m.from; }).sort(), tos = mainM.map(function (m) { return m.to; }).sort(), one = mainM.length === 1;
      var sx = one ? label(byId[mainM[0].id]) + ' slipped from ' + fmt(froms[0]) : mainM.length + ' of your steps slipped (from ' + fmt(froms[0]) + (froms[0] === froms[froms.length - 1] ? '' : ' to ' + fmt(froms[froms.length - 1])) + ')';
      lines.push(sx + '. ' + (tos[0] === tos[tos.length - 1] ? 'New date: ' + fmt(tos[0]) : 'New dates from ' + fmt(tos[0])) + (deps ? '; ' + deps + (deps === 1 ? ' step' : ' steps') + ' after ' + (one ? 'it' : 'them') + (deps === 1 ? ' moves too.' : ' move too.') : '.'));
      var up = byId[mainM[0].id];
      lines.push('Next: ' + label(up) + (unlock[up.id] ? ', because it unlocks ' + unlock[up.id] + (unlock[up.id] === 1 ? ' other step.' : ' other steps.') : '.'));
    }
    return { moves: moves, flags: flags, lines: lines.slice(0, 3), sends: [] /* re-planning never sends anything */ };
  }

  /* Today's pushes for steps that wait on Dave. sent: { 'id@due': {first, repeat, seen, heads} }. loudToday: pushes already made today. */
  function planAlerts(tasks, now, sent, loudToday) {
    sent = sent || {}; var all = clean(tasks), t0 = il(now), today = t0.day, slots = SLOTS[t0.wd] || [], moved = {}, byId = {};
    all.forEach(function (x) { byId[x.id] = x; });
    var unlock = reach(all, byId), rp = replan(all, now); rp.moves.forEach(function (m) { moved[m.id] = m.to; });
    var free = slots.filter(function (m) { return m > t0.mins - GRACE && !quiet(at(today, m)); });
    var tick = function (m) { return Math.ceil(m / 15) * 15; }, bySlot = {};
    function put(m, x, kind) { (bySlot[m] = bySlot[m] || []).push({ x: x, kind: kind }); }
    all.filter(function (x) { return isDave(x) && dated(x); }).forEach(function (x) {
      var due = moved[x.id] || dueDay(x), key = x.id + '@' + due, s = sent[key] || {}, dm = moved[x.id] ? null : dueMins(x);
      if (hard(x) && !s.heads && due > today && back(prevWork(due)) === today) { if (free.length) put(free[free.length - 1], x, due === addDays(today, 1) ? 'heads1' : 'heads'); return; }
      if (dm !== null && due > today) { /* a timed step whose time comes before tomorrow's first slot + 2h rings today */
        var firstNext = (SLOTS[wdOf(due)] || [])[0];
        if (!s.first && !s.heads && back(prevWork(due)) === today && (firstNext === undefined || firstNext > dm - 120) && free.length) put(free[free.length - 1], x, 'first');
        return;
      }
      if (back(due) !== today) return;
      if (!s.first) {
        if (dm === null) { if (free.length) put(free[0], x, 'first'); return; }
        var ok = free.filter(function (m) { return m <= dm - 120; });
        if (ok.length) put(ok[0], x, 'first');
        else if (t0.mins < dm && !quiet(now)) put(free.length && free[0] <= t0.mins ? free[0] : t0.mins, x, 'first'); /* no slot early enough: ring now, while its time is still ahead */
      } else if (!s.repeat && !s.seen && !moved[x.id]) { /* a moved step gets one new alert, no repeat */
        var firstM = il(s.first).day === today ? il(s.first).mins : -1e4, gap = t0.wd === 5 ? 120 : 180;
        var r = free.filter(function (m) { return m >= firstM + gap && !(t0.wd === 5 && m >= FRI_END - 15) && (dm === null || m < dm); })[0];
        if (r !== undefined) put(r, x, 'repeat');
      }
    });
    var keys = Object.keys(bySlot).map(Number).sort(function (a, b) { return a - b; });
    while (keys.length > 1 && keys[1] <= t0.mins) { bySlot[keys[1]] = bySlot[keys[0]].concat(bySlot[keys[1]]); keys.shift(); }
    var allow = Math.max(0, CAP - 1 - (loudToday || 0)); /* never take the day's last free push */
    if (!allow) return [];
    while (keys.length > allow) { var last = keys.pop(); bySlot[keys[keys.length - 1]] = bySlot[keys[keys.length - 1]].concat(bySlot[last]); }
    function dOf(x) { return moved[x.id] || dueDay(x); }
    function forWhen(x) { var d = dOf(x), dm2 = moved[x.id] ? null : dueMins(x), hm = dm2 === null ? '' : ' ' + ('0' + Math.floor(dm2 / 60)).slice(-2) + ':' + ('0' + dm2 % 60).slice(-2);
      return d === today ? 'For you today' + hm + ': ' : 'For you ' + (d === addDays(today, 1) ? 'tomorrow' : fmtW(d)) + hm + ': '; }
    return keys.map(function (m) {
      var it = bySlot[m].sort(function (a, b) { return (unlock[b.x.id] || 0) - (unlock[a.x.id] || 0) || String(a.x.due).localeCompare(String(b.x.due)); });
      var ids = it.map(function (i) { return i.x.id; }), rep = it.every(function (i) { return i.kind === 'repeat'; }), n = it.length;
      var heads = it.filter(function (i) { return /^heads/.test(i.kind); }), h0 = heads[0];
      var title = rep ? 'Still waiting for you: ' + (n === 1 ? label(it[0].x) : n + ' steps')
        : n === 1 && h0 ? (h0.kind === 'heads1' ? 'Tomorrow is the outside deadline: ' : 'Outside deadline ' + fmtW(dueDay(h0.x)) + ': ') + label(h0.x)
        : n === 1 ? forWhen(it[0].x) + label(it[0].x)
        : n + ' steps wait for you' + (heads.length ? ', one outside deadline next' : it.every(function (i) { return dOf(i.x) === today; }) ? ' today' : '');
      return {
        at: Math.max(at(today, m), now), test: false, title: title,
        url: LINK + encodeURIComponent(ids[0]), /* the first step opens; the rest sit just below it in Today */
        tag: (rep ? 'due-r-' : 'due-') + today + '-' + hash(ids.join(',')),
        ids: ids, keys: it.map(function (i) { return { key: i.x.id + '@' + (moved[i.x.id] || dueDay(i.x)), kind: /^heads/.test(i.kind) ? 'heads' : i.kind }; })
      };
    });
  }
  /* the next push from now, looking up to 3 days ahead (for one calm line on screen) */
  function nextAlert(tasks, now, sent, loudToday) {
    var p = planAlerts(tasks, now, sent, loudToday)[0]; if (p) return p;
    var d = il(now).day;
    for (var k = 1; k <= 3; k++) { p = planAlerts(tasks, at(addDays(d, k), 480), sent, 0)[0]; if (p) return p; }
    return null;
  }
  var API = { planAlerts: planAlerts, nextAlert: nextAlert, replan: replan, quiet: quiet, quietEnd: quietEnd, at: at, VER: '0.3.1' };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else G.J8DA = API;
})(typeof self !== 'undefined' ? self : this);
