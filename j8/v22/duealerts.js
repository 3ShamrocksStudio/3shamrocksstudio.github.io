/* © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
   J8NIX due alerts and re-planning 0.1.1 (22 Dec 2026, staging only, not wired to any phone or schedule).
   Dave Markovich, 22 Dec 11:13: "If actions are time sensitive ... J8NIX must be able to notify user when they
   need to do something so it doesn't fall behind. If fell behind schedule, J8NIX must recalculate, re-evaluate,
   recalibrate and redirect processes in the correct order in the right direction."
   Builds on the existing phone alert rules (j8/alerts.js): at most 3 pushes a day, bundled, quiet 22:00 to 08:00
   and Shabbat (Fri 16:00 to Sat 19:00, Israel time), titles only, a seen alert never comes back.
   Pure functions, no DOM, no network. Shared by the timeline (window.J8DA) and a later server job (module.exports).
   Calm by design (Dave, 29 Nov: J8NIX never stresses users): no countdowns, one plain line per change.
   Hard rules:
   - Only steps that wait on Dave get an alert. One alert per step, plus one repeat if it is still open and unseen.
   - Alerts that fall close together go out as one push.
   - A step marked as an outside deadline (extra.hard_due) is never moved; it is flagged for Dave instead.
   - Re-planning only moves step dates. It never sends, schedules or releases a message to a lead or a public post. */
(function (G) {
  'use strict';
  var TZ = 'Asia/Jerusalem', DAY = 864e5, F = null, W = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var FIRST = 9 * 60, REPEAT = 14 * 60, BUNDLE_MIN = 120, LINK = '/j8/#today/';
  function il(ms) {
    if (!F) F = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    var o = {}; F.formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = p.value; });
    return { day: o.year + '-' + o.month + '-' + o.day, wd: W.indexOf(o.weekday), mins: (+o.hour % 24) * 60 + (+o.minute) };
  }
  function quiet(ms) { var t = il(ms); if ((t.wd === 5 && t.mins >= 960) || (t.wd === 6 && t.mins < 1140)) return 'shabbat'; if (t.mins >= 1320 || t.mins < 480) return 'night'; return ''; }
  function quietEnd(ms) { if (!quiet(ms)) return ms; var x = ms - (ms % 9e5) + 9e5; for (var k = 0; k < 400 && quiet(x); k++) x += 9e5; return x; }
  /* Israel wall-clock time on a day ('YYYY-MM-DD', minutes after midnight) to a timestamp */
  function at(day, mins) {
    var guess = Date.parse(day + 'T00:00:00Z') + mins * 6e4 - 2 * 36e5;
    for (var k = 0; k < 3; k++) { var t = il(guess), d = (Date.parse(t.day + 'T00:00:00Z') - Date.parse(day + 'T00:00:00Z')) / 6e4 + t.mins - mins; if (!d) break; guess -= d * 6e4; }
    return guess;
  }
  function addDays(day, n) { var d = new Date(Date.parse(day + 'T12:00:00Z') + n * DAY); return d.toISOString().slice(0, 10); }
  function wdOf(day) { return new Date(Date.parse(day + 'T12:00:00Z')).getUTCDay(); }
  /* the day a step can really be done: Saturday moves back to Friday */
  function workDay(day) { return wdOf(day) === 6 ? addDays(day, -1) : day; }
  function fmt(day) { return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short' }).format(Date.parse(day + 'T12:00:00Z')); }
  function isDave(x) { return /^dave$/i.test(x.owner || ''); }
  function open(x) { return !x.status || x.status === 'open'; }
  function title(x) { return String(x.title || '').replace(/\s+/g, ' ').trim(); }

  /* When should each waiting step ring? Returns a list of pushes, each with its time, title, link and the steps in it. */
  function planAlerts(tasks, now, sent) {
    sent = sent || {}; var today = il(now).day, slots = [], moved = {};
    replan(tasks, now).moves.forEach(function (m) { moved[m.id] = m.to; }); /* a late step rings on its new date */
    (tasks || []).filter(function (x) { return open(x) && isDave(x) && /^\d{4}-\d{2}-\d{2}/.test(x.due || ''); }).forEach(function (x) {
      var due = moved[x.id] || String(x.due).slice(0, 10), day = workDay(due), s = sent[x.id] || {};
      if (day < today) return; /* an outside deadline that passed: shown as a flag, not rung again */
      if (day > today) return; /* only today's alerts are planned; tomorrow is planned tomorrow */
      if (!s.first) { var f = Math.max(quietEnd(at(day, FIRST)), quietEnd(now)); if (il(f).day === day) slots.push({ t: f, id: x.id, x: x, repeat: false }); } /* too late today: tomorrow's re-plan picks it up */
      else if (!s.repeat && !s.seen) { var r = quietEnd(Math.max(at(day, REPEAT), s.first + 4 * 36e5)); if (il(r).day === day) slots.push({ t: r, id: x.id, x: x, repeat: true }); }
    });
    slots.sort(function (a, b) { return a.t - b.t; });
    var pushes = [];
    slots.forEach(function (s) {
      var p = pushes[pushes.length - 1];
      if (p && s.t - p.t <= BUNDLE_MIN * 6e4) { p.steps.push(s); return; }
      pushes.push({ t: s.t, steps: [s] });
    });
    return pushes.map(function (p) {
      var n = p.steps.length, one = p.steps[0];
      return {
        at: p.t, test: false,
        title: n === 1 ? (one.repeat ? 'Still waiting for you: ' : 'For you today: ') + title(one.x) : n + ' steps wait for you today',
        url: n === 1 ? LINK + encodeURIComponent(one.id) : '/j8/#today',
        tag: 'due-' + il(p.t).day + '-' + p.steps.map(function (s) { return s.id; }).join('.').slice(0, 80),
        ids: p.steps.map(function (s) { return s.id; }), repeat: p.steps.every(function (s) { return s.repeat; })
      };
    });
  }

  /* Re-plan: what slipped, the new dates, and what to do first. Changes nothing itself; returns the changes to apply. */
  function replan(tasks, now) {
    var today = il(now).day, all = (tasks || []).filter(open), byId = {}, unlock = {};
    all.forEach(function (x) { byId[x.id] = x; (x.blocked_by || []).forEach(function (b) { unlock[b] = (unlock[b] || 0) + 1; }); });
    var t0 = il(now), sameDayOk = t0.wd !== 6 && !(t0.wd === 5 && t0.mins >= 13 * 60) && t0.mins < 16 * 60;
    var next = sameDayOk ? today : addDays(today, 1);
    while (wdOf(next) === 6) next = addDays(next, 1); /* never on Saturday; Friday after 13:00 goes to Sunday */
    var late = all.filter(function (x) { return isDave(x) && /^\d{4}-\d{2}-\d{2}/.test(x.due || '') && String(x.due).slice(0, 10) < today; });
    late.sort(function (a, b) { return (unlock[b.id] || 0) - (unlock[a.id] || 0) || String(a.due).localeCompare(String(b.due)); });
    var moves = [], flags = [], lines = [];
    late.forEach(function (x, i) {
      var was = String(x.due).slice(0, 10), hard = !!(x.extra && x.extra.hard_due);
      if (hard) { flags.push({ id: x.id, was: was }); lines.push(title(x) + ': its outside deadline was ' + fmt(was) + '. This date is not moved; it needs your decision.'); return; }
      moves.push({ id: x.id, from: was, to: next, order: i + 1 });
      var shift = Math.round((Date.parse(next) - Date.parse(was)) / DAY);
      all.forEach(function (d) {
        if ((d.blocked_by || []).indexOf(x.id) < 0 || !/^\d{4}-\d{2}-\d{2}/.test(d.due || '') || (d.extra && d.extra.hard_due)) return;
        var dd = String(d.due).slice(0, 10), nd = workDay(addDays(dd, shift)); if (nd <= next) nd = workDay(addDays(next, 1));
        if (nd > dd) moves.push({ id: d.id, from: dd, to: nd, after: x.id });
      });
    });
    var firstUp = moves.filter(function (m) { return !m.after; })[0], main = moves.filter(function (m) { return !m.after; }), deps = moves.length - main.length;
    if (main.length && main.length <= 2) main.forEach(function (m) { lines.push(title(byId[m.id]) + ': slipped from ' + fmt(m.from) + ', new date ' + fmt(m.to) + '.'); });
    else if (main.length) { var froms = main.map(function (m) { return m.from; }).sort(); lines.push(main.length + ' of your steps slipped (from ' + fmt(froms[0]) + (froms[0] === froms[froms.length - 1] ? '' : ' to ' + fmt(froms[froms.length - 1])) + '). New date for all: ' + fmt(main[0].to) + '.'); }
    if (deps) lines.push(deps + (deps === 1 ? ' step that waits on them moves too.' : ' steps that wait on them move too.'));
    if (firstUp) lines.push('Next: ' + title(byId[firstUp.id]) + (unlock[firstUp.id] ? ', because it unlocks ' + unlock[firstUp.id] + (unlock[firstUp.id] === 1 ? ' other step.' : ' other steps.') : '.'));
    return { moves: moves, flags: flags, lines: lines, sends: [] /* re-planning never sends anything */ };
  }

  /* the next push from now, looking up to 3 days ahead (for one calm line on screen) */
  function nextAlert(tasks, now, sent) {
    var p = planAlerts(tasks, now, sent)[0]; if (p) return p;
    var d = il(now).day;
    for (var k = 1; k <= 3; k++) { var t = at(addDays(d, k), 7 * 60); p = planAlerts(tasks, t, sent)[0]; if (p) return p; }
    return null;
  }
  var API = { planAlerts: planAlerts, nextAlert: nextAlert, replan: replan, quiet: quiet, quietEnd: quietEnd, at: at, VER: '0.1.1' };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else G.J8DA = API;
})(typeof self !== 'undefined' ? self : this);
