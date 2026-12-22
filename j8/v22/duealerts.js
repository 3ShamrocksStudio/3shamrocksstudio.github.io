/* © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
   J8NIX due alerts and re-planning 0.2.0 (22 Dec 2026, staging only, not wired to any phone or schedule).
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
  var FRI_END = 14 * 60, CAP = 3, LINK = '/j8/#today/';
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

  /* Re-plan: what slipped, the new dates and what goes first. Changes nothing itself; returns the changes to apply. */
  function replan(tasks, now) {
    var all = clean(tasks), byId = {}, unlock = {}, t0 = il(now), today = t0.day;
    all.forEach(function (x) { byId[x.id] = x; bb(x).forEach(function (b) { unlock[b] = (unlock[b] || 0) + 1; }); });
    var left = (SLOTS[t0.wd] || []).some(function (m) { return m > t0.mins; }) && !quiet(now);
    var next = left ? today : fwd(addDays(today, 1));
    var late = all.filter(function (x) { return isDave(x) && dated(x) && dueDay(x) < today; });
    late.sort(function (a, b) { return (unlock[b.id] || 0) - (unlock[a.id] || 0) || String(a.due).localeCompare(String(b.due)); });
    var nd = {}, moves = [], flags = [], flagged = {}, n = 0;
    late.forEach(function (x) {
      if (hard(x)) { flags.push({ id: x.id, was: dueDay(x), reason: 'passed' }); flagged[x.id] = 1; return; }
      nd[x.id] = next; moves.push({ id: x.id, from: dueDay(x), to: next, order: ++n });
    });
    /* pass new dates down every chain; each step after a moved step lands at least one working day later */
    var main = {}; moves.forEach(function (m) { main[m.id] = 1; });
    for (var pass = 0, changed = true; changed && pass <= all.length; pass++) {
      changed = false;
      all.forEach(function (d) {
        if (flagged[d.id]) return;
        var bs = bb(d), want = null, blockedByFlag = false;
        bs.forEach(function (b) { if (nd[b]) { var c = fwd(addDays(nd[b], 1)); if (!want || c > want) want = c; } if (flagged[b]) blockedByFlag = true; });
        if (blockedByFlag && !flagged[d.id]) { flags.push({ id: d.id, was: dated(d) ? dueDay(d) : '', reason: 'waits-on-flag' }); flagged[d.id] = 1; changed = true; return; }
        if (!want || !dated(d)) return;
        var cur = nd[d.id] || dueDay(d); if (main[d.id] && want > cur) { nd[d.id] = want; moves.forEach(function (m) { if (m.id === d.id) m.to = want; }); changed = true; return; }
        if (want <= cur) return;
        if (hard(d)) { flags.push({ id: d.id, was: dueDay(d), reason: 'blocker', lands: want }); flagged[d.id] = 1; changed = true; return; }
        nd[d.id] = want; changed = true;
      });
    }
    Object.keys(nd).forEach(function (id) { if (!main[id]) moves.push({ id: id, from: dueDay(byId[id]), to: nd[id], after: true }); });
    var lines = [], mainM = moves.filter(function (m) { return !m.after; }), deps = moves.length - mainM.length;
    if (flags.length === 1) { var f = flags[0], fx = byId[f.id];
      lines.push(label(fx) + (f.reason === 'passed' ? ': its outside deadline was ' + fmt(f.was) : f.reason === 'blocker' ? ': its outside deadline is ' + fmt(f.was) + ', and the step before it now lands on ' + fmt(f.lands) : ': it waits on a step whose outside deadline passed') + '. It stays as it is and needs your decision.'); }
    else if (flags.length > 1) { var ds = flags.map(function (f) { return f.was; }).filter(Boolean).sort(); lines.push(flags.length + ' outside deadlines need your decision' + (ds.length ? ' (earliest ' + fmt(ds[0]) + ')' : '') + '. They stay as they are.'); }
    if (mainM.length) {
      var froms = mainM.map(function (m) { return m.from; }).sort(), to = mainM[0].to;
      var s = mainM.length === 1 ? label(byId[mainM[0].id]) + ' slipped from ' + fmt(froms[0]) : mainM.length + ' of your steps slipped (from ' + fmt(froms[0]) + (froms[0] === froms[froms.length - 1] ? '' : ' to ' + fmt(froms[froms.length - 1])) + ')';
      lines.push(s + '. New date: ' + fmt(to) + (deps ? '; ' + deps + (deps === 1 ? ' step after them moves too.' : ' steps after them move too.') : '.'));
      var up = byId[mainM[0].id];
      lines.push('Next: ' + label(up) + (unlock[up.id] ? ', because it unlocks ' + unlock[up.id] + (unlock[up.id] === 1 ? ' other step.' : ' other steps.') : '.'));
    }
    return { moves: moves, flags: flags, lines: lines.slice(0, 3), sends: [] /* re-planning never sends anything */ };
  }

  /* Today's pushes for steps that wait on Dave. sent: { 'id@due': {first, repeat, seen} }. loudToday: pushes already made today. */
  function planAlerts(tasks, now, sent, loudToday) {
    sent = sent || {}; var all = clean(tasks), t0 = il(now), today = t0.day, slots = SLOTS[t0.wd] || [], moved = {}, unlock = {};
    var rp = replan(all, now); rp.moves.forEach(function (m) { moved[m.id] = m.to; });
    all.forEach(function (x) { bb(x).forEach(function (b) { unlock[b] = (unlock[b] || 0) + 1; }); });
    var free = slots.filter(function (m) { return m >= t0.mins && !quiet(at(today, m)); });
    if (!free.length) return [];
    var bySlot = {};
    function put(m, x, kind) { (bySlot[m] = bySlot[m] || []).push({ x: x, kind: kind }); }
    all.filter(function (x) { return isDave(x) && dated(x); }).forEach(function (x) {
      var due = moved[x.id] || dueDay(x), key = x.id + '@' + due, s = sent[key] || {}, dm = moved[x.id] ? null : dueMins(x);
      if (hard(x) && back(prevWork(due)) === today && !s.heads) { put(free[free.length - 1], x, 'heads'); return; }
      if (dm !== null && due > today) { /* a timed step whose time comes before tomorrow's first slot + 2h: ring today */
        var nextDay = due, firstNext = (SLOTS[wdOf(nextDay)] || [])[0];
        if (back(prevWork(due)) === today && (firstNext === undefined || firstNext > dm - 120) && !s.first) put(free[free.length - 1], x, 'first');
        return;
      }
      if (back(due) !== today) return;
      if (!s.first) {
        var latest = dm !== null ? dm - 120 : 1440, ok = free.filter(function (m) { return m <= latest; });
        put(ok.length ? ok[0] : free[0], x, 'first');
      } else if (!s.repeat && !s.seen) {
        var firstM = il(s.first).day === today ? il(s.first).mins : -1e4, gap = t0.wd === 5 ? 180 : 240;
        var r = free.filter(function (m) { return m >= firstM + gap && !(t0.wd === 5 && m >= FRI_END - 15); })[0];
        if (r !== undefined) put(r, x, 'repeat');
      }
    });
    var keys = Object.keys(bySlot).map(Number).sort(function (a, b) { return a - b; });
    var allow = Math.max(0, CAP - 1 - (loudToday || 0)); /* never take the day's last free push */
    while (keys.length > allow && keys.length > 1) { var last = keys.pop(); bySlot[keys[keys.length - 1]] = bySlot[keys[keys.length - 1]].concat(bySlot[last]); }
    if (!allow) return [];
    return keys.map(function (m) {
      var it = bySlot[m].sort(function (a, b) { return (unlock[b.x.id] || 0) - (unlock[a.x.id] || 0) || String(a.x.due).localeCompare(String(b.x.due)); });
      var ids = it.map(function (i) { return i.x.id; }), rep = it.every(function (i) { return i.kind === 'repeat'; }), n = it.length;
      return {
        at: at(today, m), test: false,
        title: rep ? 'Still waiting for you: ' + (n === 1 ? label(it[0].x) : n + ' steps') : it.some(function (i) { return i.kind === 'heads'; }) && n === 1 ? 'Tomorrow is the outside deadline: ' + label(it[0].x) : n === 1 ? 'For you today: ' + label(it[0].x) : n + ' steps wait for you today',
        url: LINK + encodeURIComponent(ids[0]), /* the first step opens; the rest sit just below it in Today */
        tag: (rep ? 'due-r-' : 'due-') + today + '-' + hash(ids.join(',')),
        ids: ids, keys: it.map(function (i) { return { key: i.x.id + '@' + (moved[i.x.id] || dueDay(i.x)), kind: i.kind }; })
      };
    });
  }
  /* the next push from now, looking up to 3 days ahead (for one calm line on screen) */
  function nextAlert(tasks, now, sent, loudToday) {
    var p = planAlerts(tasks, now, sent, loudToday)[0]; if (p) return p;
    var d = il(now).day;
    for (var k = 1; k <= 3; k++) { p = planAlerts(tasks, at(addDays(d, k), 7 * 60), sent, 0)[0]; if (p) return p; }
    return null;
  }
  var API = { planAlerts: planAlerts, nextAlert: nextAlert, replan: replan, quiet: quiet, quietEnd: quietEnd, at: at, VER: '0.2.0' };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else G.J8DA = API;
})(typeof self !== 'undefined' ? self : this);
