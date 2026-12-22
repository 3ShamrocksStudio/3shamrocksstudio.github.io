/* © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
   J8NIX Timeline 2.8.2 (22 Dec 2026, staging, not linked from the live J8NIX yet).
   Goal line: J8NIX for Dave Markovich. J8NIX is about finishing work: in a few seconds he sees when everything started, what is done,
   where each product, tool and process stands today, what to do now, what comes next, and which milestones should be done today,
   tomorrow, in 1 week and in 1, 2, 6 and 12 months. The $16M destination stays as the far flag. No money totals on this screen.
   One action: tap a dot to open what it means, with the steps and the cards waiting for his OK.
   Source object: the Trail Map (3SDS 6.1) on J8NIX's mission board. One mission line from the first pin to the far flag, then one small
   route per project. Colour logic: temperature means distance from today. What is settled is cool, what is close is warm, today is hottest.
   Data, all live: j8_projects (status, stage, now, next, milestone), j8_tasks (start, steps done, open steps), j8_approvals (cards waiting
   for an OK), j8_plans (only the far goals M3 and M5). Milestones marked "proposed" are J8NIX proposals where a project has none; never approved until Dave says so. */
(function () {
  'use strict';
  var TZ = 'Asia/Jerusalem', DAY = 864e5;
  var MARK = '<svg class="tl-mark" viewBox="131.7125 249.907812 20.684375 45.270313" aria-hidden="true"><path fill="currentColor" d="M 151.675781 291.523438 L 151.675781 286.289062 C 151.675781 282.621094 150.433594 279.007812 148.175781 276.113281 C 147.898438 275.753906 147.425781 275.554688 146.984375 275.671875 C 146.109375 275.90625 145.832031 276.851562 146.269531 277.496094 C 148.019531 280.054688 149.320312 282.894531 149.320312 285.992188 L 149.320312 290.816406 C 146.996094 291.75 144.539062 292.222656 142.003906 292.222656 C 139.46875 292.222656 137.007812 291.75 134.6875 290.816406 L 134.6875 286.53125 C 134.6875 281.125 137.605469 276.03125 142.453125 273.636719 C 148.140625 270.828125 151.675781 265.136719 151.675781 258.796875 L 151.675781 253.757812 C 151.796875 253.222656 151.527344 252.660156 151.007812 252.429688 C 148.167969 251.15625 145.140625 250.507812 142.003906 250.507812 C 138.878906 250.507812 135.859375 251.152344 133.027344 252.414062 C 132.574219 252.617188 132.3125 253.070312 132.332031 253.535156 C 132.332031 253.546875 132.328125 253.554688 132.328125 253.566406 L 132.328125 258.796875 C 132.328125 262.433594 133.550781 266.019531 135.769531 268.898438 C 136 269.199219 136.351562 269.355469 136.703125 269.355469 C 137.109375 269.355469 137.523438 269.148438 137.765625 268.703125 C 137.992188 268.296875 137.890625 267.792969 137.609375 267.421875 C 135.722656 264.960938 134.6875 261.898438 134.6875 258.796875 L 134.6875 254.273438 C 137.007812 253.339844 139.46875 252.867188 142.003906 252.867188 C 144.539062 252.867188 146.996094 253.339844 149.320312 254.273438 L 149.320312 258.558594 C 149.320312 263.960938 146.398438 269.058594 141.550781 271.453125 C 135.867188 274.261719 132.328125 279.953125 132.328125 286.289062 L 132.328125 291.523438 C 132.328125 291.535156 132.332031 291.542969 132.332031 291.550781 C 132.3125 292.019531 132.574219 292.472656 133.027344 292.671875 C 135.859375 293.9375 138.878906 294.578125 142.003906 294.578125 C 145.128906 294.578125 148.148438 293.9375 150.976562 292.671875 C 151.429688 292.472656 151.695312 292.019531 151.675781 291.550781 C 151.675781 291.542969 151.675781 291.53125 151.675781 291.523438"/></svg>';
  var SEV = { r: 0, o: 1, g: 3 };
  var DST = ['Concept', 'Build', 'Staged', 'Validate', 'Monetize', 'Paying'];   /* J8NIX's own stage names (J8.projects.STAGES) */

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function t(x) { if (!x) return NaN; var s = String(x); if (/^\d{4}-\d{2}-\d{2}$/.test(s)) s += 'T12:00:00+02:00'; return Date.parse(s); }
  function dayKey(ms) { return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(ms); }
  function yr(ms) { return new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric' }).format(ms); }
  function dShort(ms, now) { return new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: 'numeric', month: 'short', year: yr(ms) === yr(now) ? undefined : 'numeric' }).format(ms); }
  function mShort(ms) { return new Intl.DateTimeFormat('en-GB', { timeZone: TZ, month: 'short', year: 'numeric' }).format(ms); }
  function addMonths(ms, m) { var d = new Date(ms); d.setMonth(d.getMonth() + m); return d.getTime(); }
  function first(s) {
    s = String(s || '').trim().replace(/\b(incl|e\.g|etc|vs)\./gi, '$1\u2024');
    var m = /^(.+?[.!?])(\s+[A-Z0-9\u20aa\u0590-\u05ff]|$)/.exec(s); s = (m ? m[1] : s).replace(/\u2024/g, '.');
    return /^[a-z][a-z]/.test(s) ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  }
  function cut(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function short(name) { return String(name || '').replace(/\s*\([^)]*\)\s*$/, '').replace(/:.*$/, '').trim(); }
  function dated(s) {   /* "today" inside an old status line means the day it was written */
    s = String(s || ''); var m = /^(\d{1,2}\s\w{3}):/.exec(s); if (!m) return s;
    return s.replace(/\(checked today\)/gi, '(checked ' + m[1] + ')').replace(/\b(sent|checked|added|made|connected) today\b/gi, '$1 on ' + m[1]).replace(/(^\d{1,2}\s\w{3}:\s*|[.;!?]\s+)Today (you|I|we|the team)\b/g, '$1On ' + m[1] + ' $2');
  }
  function msParts(txt) {   /* a milestone, worded as the result it stands for, plus any condition in brackets */
    txt = String(txt || ''); var m = /^(.*?)\s*\(([^)]*)\)\s*$/.exec(txt);
    if (m && /[₪$€]|\d+k\b/i.test(m[1])) return { label: cap(m[2]), cond: '' };
    return m ? { label: cap(m[1]), cond: m[2] } : { label: cap(txt), cond: '' };
  }
  function msLabel(txt) { var q = msParts(txt); return q.label + (q.cond ? ' (' + q.cond + ')' : ''); }
  /* J8NIX's proposed milestones until Dave approves them; shown as proposed only */
  var PROPOSED = {
    'p-j8nix': { text: 'Timeline screen working inside J8NIX', at: '2027-01-15' },
    'p-payments': { text: 'Every sent quote carries its pay link', at: '2026-12-28' },
    'p-site': { text: 'One Brand Sprint page, with the home button that gets more clicks', at: '2027-01-15' },
    'p-3sds': { text: 'Every live J8NIX screen passes the 3SDS check', at: '2027-01-31' },
    'p-joe': { text: 'Go or no-go on the co-op app decided', at: '2026-12-31' },
    'p-expert': { text: 'Keep or stop decided from the research', at: '2026-12-31' },
    'p-posters': { text: 'First venue agrees to show the posters', at: '2027-01-31' }
  };
  var EXTRA_MS = [{ pid: 'p-shomer', text: 'Day-14 launch post out', at: '2027-01-05' }, { pid: 'p-command', text: '5 councils using SH✡MER Command', at: '2027-12-15' }];
  var MULTI = { 'p-services': 1, 'p-a11y': 1 };   /* their cards also sit under other names, so review opens in full */
  var MONEY = /[₪$€]\s?\d|\d[\d,.]*\s?(₪|\$|€|k\b)|\+ VAT|\bper month\b|\/month\b/i;
  function noMoney(s) {   /* no prices on this page: drop every sentence or part that names an amount */
    s = String(s || '').replace(/\s*\([^)]*(₪|\$|€)[^)]*\)/g, '').replace(/,\s*each \+ VAT/g, '');
    var parts = s.split(/(?<=[.;!?])\s+/).filter(function (x) { return !MONEY.test(x); });
    return parts.map(function (x) { return x.split(/,\s+/).filter(function (y) { return !MONEY.test(y); }).join(', '); }).join(' ').trim();
  }
  function you(s) {   /* the page speaks to Dave, so his own name in a step becomes "you" */
    return String(s || '').replace(/^Team:\s*/, '').replace(/\bDave's\b/g, 'your').replace(/\bDave\b(?! Markovich)/g, 'you').replace(/\bfrom his Mac\b/g, 'from your Mac').replace(/\bA11y\b/g, 'Accessibility');
  }
  function isQ(title) { title = String(title || ''); return /\?\s*$/.test(title) || /\bpick\b.*\bor\b/i.test(title); }
  function kindOf(x) {
    if (/^rq-/.test(x.id || '')) return 'req';
    if (x.late && /before then|from \d{1,2}:\d{2}/i.test(x.title)) return 'passed';
    if (!/\?\s*$/.test(x.title || '') && /\bcard|tap approve/i.test(x.action || '')) return 'review';
    if (isQ(x.title)) return 'ask';
    if (/^(approve|ok)\b|:\s*(ok|approve)\b/i.test(x.title)) return 'review';
    return 'do';
  }
  function stageOf(p) {
    var names = Array.isArray(p.stages) && p.stages.length ? p.stages : DST, n = names.length, s = Number(p.stage);
    if (!(s >= 1)) return { set: false, label: 'Stage not set' };
    s = Math.min(s, n);
    return { set: true, i: s, n: n, name: names[s - 1], next: names[s] || null, label: 'Stage ' + s + ' of ' + n + ': ' + names[s - 1] };
  }

  /* ---------- the model (same shape live and in the preview) ---------- */
  function model(D, now) {
    now = now || Date.now();
    var today = dayKey(now), W = D.work || {}, PR = {};
    Object.keys(D.proposed || {}).forEach(function (k) { var q = D.proposed[k]; if (q && !isNaN(t(q.at)) && dayKey(t(q.at)) >= today) PR[k] = q; });
    var all = (D.projects || []).slice().sort(function (a, b) { return (Number(a.order) || 99) - (Number(b.order) || 99); });
    var live = all.filter(function (p) { return p.status === 'active' || p.status === 'waiting'; });
    var frozen = all.filter(function (p) { return p.status === 'parked'; });
    var ended = all.filter(function (p) { return p.status === 'done' || p.status === 'killed'; });
    var w = function (id) { return W[id] || { started: null, nall: 0, ndone: 0, recent: [], open: [], nopen: 0, okwait: 0 }; };

    var started = NaN, startedBy = '', doneAll = 0, recent = [], mine = [], asks = [];
    all.forEach(function (p) {
      var x = w(p.id), s = t(x.started);
      if (!isNaN(s) && (isNaN(started) || s < started)) { started = s; startedBy = short(p.name); }
      doneAll += Number(x.ndone) || 0;
      (x.recent || []).forEach(function (r) { recent.push({ p: short(p.name), title: you(noMoney(r[0])), ts: t(r[1]) }); });
    });
    recent.sort(function (a, b) { return b.ts - a.ts; }); recent = recent.slice(0, 5); if (D.done_all) doneAll = D.done_all;
    var nameOf = {}; all.forEach(function (p) { nameOf[p.id] = short(p.name); });
    (D.mine || []).forEach(function (m) { if (m.length < 5) m = [m[0], null, m[1], m[2], null]; if (/nothing needed from you/i.test(m[2] || '')) return; var dd = m[3] ? String(m[3]).slice(0, 10) : '';
      var it = { dueRaw: m[3] || null, extra: m[5] || {}, blocked_by: m[6] || [], pid: m[0] === '-' ? 'p-general' : m[0], id: m[1], p: nameOf[m[0]] || 'Studio', title: m[2], show: you(m[2]), action: you(noMoney((D.actions || {})[m[1]] || '')), okp: (W[m[0]] || {}).okwait || 0, due: dd || null, late: !!dd && dd < today, sev: m[4], mine: true }; it.kind = kindOf(it); (it.kind === 'req' ? asks : mine).push(it); });
    var sv = function (x) { return x.sev in SEV ? SEV[x.sev] : 2; }, bucket = function (x) { return !x.due ? 2 : x.due < today ? 1 : 0; };
    var rank = function (a, b) { var A = bucket(a), B = bucket(b); if (A !== B) return A - B;
      if (A === 0) return String(a.due).localeCompare(String(b.due)) || sv(a) - sv(b);
      if (A === 1) return sv(a) - sv(b) || String(b.due).localeCompare(String(a.due));
      return sv(a) - sv(b); };
    live.forEach(function (p) { if (/^your decision\b/i.test(p.next || '')) { var q = first(p.next).replace(/^your decision:\s*/i, ''); mine.push({ id: '', pid: p.id, p: short(p.name), title: q, show: cap(q), due: null, late: false, mine: true, kind: 'ask', decision: true, sev: 'o' }); } });
    mine.sort(rank);

    /* milestones of everything that is moving or waiting */
    var MS = [];
    live.forEach(function (p) {
      var ts = t(p.milestone_at);
      if (p.milestone && !isNaN(ts)) MS.push({ p: p, name: short(p.name), label: msLabel(p.milestone), short: msParts(p.milestone).label, cond: msParts(p.milestone).cond, full: p.milestone, ts: ts, key: dayKey(ts), proposed: false });
      else if (PR[p.id] && !isNaN(t(PR[p.id].at))) MS.push({ p: p, name: short(p.name), label: PR[p.id].text, short: PR[p.id].text, cond: '', full: PR[p.id].text, ts: t(PR[p.id].at), key: dayKey(t(PR[p.id].at)), proposed: true });
    });
    (D.extra_ms || []).forEach(function (x) { var ts = t(x.at); if (!isNaN(ts) && dayKey(ts) >= today) MS.push({ p: null, pid: x.pid, name: nameOf[x.pid] || 'Studio', label: x.text, short: x.text, cond: '', full: x.text, ts: ts, key: dayKey(ts), proposed: true }); });
    MS.sort(function (a, b) { return a.ts - b.ts || (a.proposed - b.proposed); });
    var late = MS.filter(function (m) { return m.key < today; }), due = MS.filter(function (m) { return m.key === today; }), ahead = MS.filter(function (m) { return m.key > today; });

    function msLines(list) { return list.map(function (m) { return m.short + ' (' + m.name + (m.proposed ? ', proposed' : '') + ')' + (m.cond ? ', ' + m.cond : ''); }); }

    /* the mission line */
    var stops = [];
    if (!isNaN(started)) stops.push({ kind: 'done', ts: started, top: dShort(started, now), w: 'J8NIX log started', pop: { tag: 'Done', title: 'The J8NIX log started', lines: [dShort(started, now) + ': the first step logged in J8NIX, for ' + startedBy + '.'], src: 'J8NIX steps and cards' } });
    if (doneAll) stops.push({ kind: 'done', ts: recent.length ? recent[0].ts : now - DAY, top: '', w: doneAll + ' steps ticked done', pop: { tag: 'Done', title: doneAll + ' steps ticked done so far', lines: ['Counted from J8NIX ticks, studio-wide steps included. Work finished after the newest tick shows on its route until someone ticks it. The newest ticks:'].concat(recent.map(function (r) { return dShort(r.ts, now) + ', ' + r.p + ': ' + r.title; })), src: 'J8NIX steps marked done' } });
    var nowLines = [];
    if (due.length) nowLines.push('Due today: ' + msLines(due).join('; ') + '.');
    if (late.length) nowLines.push('Past its date: ' + msLines(late).join('; ') + '.');
    var DA = typeof window !== 'undefined' && window.J8DA, rpLines = [], alLine = ''; if (DA) { /* phone reminders and re-planning (duealerts.js), calm: one line each, no countdown */
      var TT = mine.filter(function (m) { return m.id && !m.decision; }).map(function (m) { return { id: m.id, title: m.show, due: m.dueRaw || m.due, owner: 'dave', status: 'open', blocked_by: m.blocked_by || [], extra: m.extra || {} }; });
      (D.team_deps || []).forEach(function (x) { TT.push(x); });
      var rp = DA.replan(TT, now), mv = {}; rp.moves.forEach(function (m) { mv[m.id] = m.to; });
      mine.forEach(function (m) { if (mv[m.id]) { m.movedFrom = m.due; m.due = mv[m.id]; m.late = m.due < today; } }); var TT0 = TT.map(function (x) { return Object.assign({}, x); }); TT.forEach(function (x) { if (mv[x.id]) x.due = mv[x.id]; });
      rpLines = rp.lines;
      var al = DA.nextAlert(TT0, now, D.alerts_sent || {}, D.loud_today || 0), wired = D.alerts_wired === true;
      alLine = !al ? '' : ((function () { var hm = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false }).format(al.at), wd = dayKey(al.at) === today ? '' : new Intl.DateTimeFormat('en-GB', { timeZone: TZ, weekday: 'long' }).format(al.at); if (wired) return al.at <= now + 6e4 ? 'A phone reminder goes now' : 'Next phone reminder: ' + (wd ? wd + ' ' : '') + hm; return 'Phone reminders are not switched on yet. The first would ring ' + (wd ? 'on ' + wd + ' ' : '') + 'at ' + hm; })() + (al.ids.length > 1 ? ', one alert for ' + al.ids.length + ' steps' : ', for ' + (TT.filter(function (x) { return x.id === al.ids[0]; })[0] || {}).title) + (al.ids.length > 1 ? '. It opens your steps in J8NIX.' : '. It opens the step in J8NIX.')); }
    var dueToday = mine.filter(function (m) { return m.due === today; }).length, lateN = mine.filter(function (m) { return m.late; }).length;
    if (mine.length) nowLines.push(mine.length + ' steps wait for you' + (dueToday ? ': ' + dueToday + ' due today' : '') + (lateN ? ', ' + lateN + ' past their date' : '') + (lateN ? '. Today first, then the most urgent of the late ones.' : '. None is past its date.'));
    if (DA) { rpLines.forEach(function (l) { nowLines.push(l); }); if (alLine) nowLines.push(alLine); }
    if (D.okwait_all) { var linked = Object.keys(W).reduce(function (n, k) { return n + (Number(W[k].okwait) || 0); }, 0); nowLines.push(D.okwait_all + ' cards wait in J8NIX review' + (D.okwait_all > linked ? ': ' + linked + ' sit under a project route, ' + (D.okwait_all - linked) + ' are studio-wide.' : '.') + (D.held_all ? ' ' + D.held_all + ' more are scheduled emails that also wait for your OK.' : '')); }
    stops.push({ kind: 'now', ts: now, top: 'Today', w: due.length ? due[0].short : live.length + ' projects moving', sub: due.length ? due[0].name : '', risk: due.length && due[0].cond ? cap(due[0].cond.replace(/^after\s+/i, 'only after ')) : '', here: true,
      doNow: mine.length ? { label: 'Do now', text: mine.length + ' steps wait for you' + (dueToday ? ', ' + dueToday + ' due today' : '') + (lateN ? ', ' + lateN + ' late' : '') } : null,
      pop: { tag: 'Now', title: 'Where we are today', lines: nowLines.length ? nowLines : ['Nothing is due today.'], steps: mine, asks: asks, src: 'J8NIX projects, steps and cards', link: D.okwait_all ? { href: '/j8/review/', text: 'Open J8NIX review' } : null } });
    var groups = {};
    ahead.forEach(function (m) { (groups[m.key] = groups[m.key] || []).push(m); });
    var firstReal = Object.keys(groups).sort().filter(function (k) { return groups[k].some(function (m) { return !m.proposed; }); })[0];
    Object.keys(groups).sort().forEach(function (k, i) {
      var g = groups[k], allProp = g.every(function (m) { return m.proposed; });
      var ld = g.filter(function (m) { return !m.proposed; })[0] || g[0];
      stops.push({ kind: allProp ? 'proposed' : 'flag', ts: g[0].ts, top: 'by ' + dShort(g[0].ts, now), w: ld.short, sub: ld.name + (g.length > 1 ? ', +' + (g.length - 1) + ' more' : ''), next: k === firstReal,
        pop: { tag: allProp ? 'Proposed' : 'Milestone', title: g.length === 1 ? g[0].label : g.length + ' milestones by ' + dShort(g[0].ts, now), lines: msLines(g).concat(g.some(function (m) { return m.proposed; }) ? ['"Proposed" means J8NIX suggests it as the next result. It is not approved.'] : []), src: 'J8NIX project milestones' } });
    });
    (D.plans || []).slice().sort(function (a, b) { return t(a.deadline) - t(b.deadline); }).forEach(function (pl, i, arr) {
      var dest = i === arr.length - 1, goal = String(pl.goal || '').replace(/^M\d:\s*/, '');
      stops.push({ kind: dest ? 'dest' : 'far', ts: t(pl.deadline), top: 'by ' + mShort(t(pl.deadline)), w: dest ? 'The destination: ' + goal : cap(goal),
        pop: { tag: dest ? 'Destination' : 'Far milestone', title: dest ? 'The destination: ' + goal : cap(goal), lines: [(dest ? 'The far goal everything on this page leads to. ' : '') + 'Target date ' + dShort(t(pl.deadline), now) + '.', pl.chosen_at ? 'You approved it on ' + dShort(t(pl.chosen_at), now) + '.' : 'Not approved yet.'], src: 'J8NIX plans' } });
    });

    /* where we want to be */
    var H = [['Today', 0, 'd'], ['Tomorrow', 1, 'd'], ['1 week', 7, 'd'], ['1 month', 1, 'm'], ['2 months', 2, 'm'], ['6 months', 6, 'm'], ['12 months', 12, 'm']];
    var prevKey = null, horizons = H.map(function (h) {
      var end = h[2] === 'd' ? now + h[1] * DAY : addMonths(now, h[1]), endKey = dayKey(end);
      var items = MS.filter(function (m) { return prevKey === null ? m.key <= today : m.key > prevKey && m.key <= endKey; });
      var nextUp = MS.filter(function (m) { return m.key > endKey; })[0];
      prevKey = endKey;
      var real = items.filter(function (m) { return !m.proposed; }), lead = real[0] || items[0];
      var o = { label: h[0], date: dShort(end, now), kind: items.length ? (real.length ? 'set' : 'proposed') : 'none' };
      if (lead) { o.big = lead.short; o.sub = lead.name + (items.length > 1 ? ', +' + (items.length - 1) + ' more' : lead.proposed ? ', proposed' : lead.key < today ? ', past its date' : lead.cond ? ', ' + lead.cond.replace(/^after\s+/i, 'once ') : ''); }
      else if (nextUp) { o.big = 'Nothing due'; o.sub = 'Next: ' + nextUp.name + ', ' + dShort(nextUp.ts, now); }
      else { var far = (D.plans || []).filter(function (pl) { return t(pl.deadline) > end; })[0]; o.big = 'No milestone set yet'; o.sub = far ? 'Next: ' + cut(String(far.goal).replace(/^M\d:\s*/, '').replace(/\s+or\s.*$/, ''), 40) + ', ' + mShort(t(far.deadline)) : ''; }
      o.pop = { tag: h[0], title: items.length ? 'Should be done by ' + dShort(end, now) : 'Nothing due by ' + dShort(end, now), lines: items.length ? msLines(items) : [o.sub ? cap(o.sub) + '.' : 'No milestone is set for this time.'], src: 'J8NIX project milestones' };
      return o;
    });

    /* one route per project */
    var lanes = live.map(function (p) {
      var x0 = w(p.id), myS = mine.filter(function (m) { return m.pid === p.id; }), teamS = (x0.team || []).map(function (q) { var dd = q[2] ? String(q[2]).slice(0, 10) : null; return { id: q[0], pid: p.id, title: q[1], show: you(q[1]), due: dd, late: !!dd && dd < today, who: q[3], sev: q[4], mine: false, kind: /^rq-/.test(q[0]) ? 'req' : 'team' }; }).sort(rank);
      var steps = myS.concat(teamS);
      var x = x0, st = stageOf(p), waiting = p.status === 'waiting', pins = [], GAP = { kind: 'gap' }, s0 = t(x.started), mts = t(p.milestone_at), pr = PR[p.id];
      pins.push(isNaN(s0) ? GAP : { kind: 'done', label: dShort(s0, now), aria: 'Started ' + dShort(s0, now), pop: { tag: 'Done', title: short(p.name) + ' started', lines: ['First step on ' + dShort(s0, now) + '.'], src: 'J8NIX steps and cards' } });
      pins.push(!x.ndone ? GAP : { kind: 'done', label: x.ndone + ' done', aria: x.ndone + (x.ndone === 1 ? ' step done' : ' steps done'), pop: { tag: 'Done', title: x.ndone + (x.ndone === 1 ? ' step done' : ' steps done'), lines: (x.recent || []).map(function (r) { return dShort(t(r[1]), now) + ': ' + you(noMoney(r[0])); }), src: 'J8NIX steps marked done' } });
      var projPop = { tag: waiting ? 'Waiting' : 'Now', title: short(p.name) + ', ' + (st.set ? st.label.charAt(0).toLowerCase() + st.label.slice(1) : 'stage not set'), lines: [you(noMoney(dated(p.now)))], steps: steps, more: x.nopen > steps.length ? x.nopen + ' open steps in all.' : '', src: 'J8NIX project page and steps', link: x.okwait ? { href: '/j8/review/' + (MULTI[p.id] ? '' : '?p=' + encodeURIComponent(p.id)), text: MULTI[p.id] ? 'Open J8NIX review (' + x.okwait + ' of the cards are for this project)' : x.okwait + ' cards to review in J8NIX' } : null };
      var yoursNow = myS.length > 0, teamOn = teamS.some(function (q) { return q.kind !== 'req'; });
      pins.push({ kind: yoursNow ? 'now' : waiting ? 'wait' : teamOn ? 'jnow' : 'idle', label: yoursNow ? 'Your move' : waiting ? 'Waiting' : teamOn ? 'J8NIX on it' : 'No open step', aria: 'Now: ' + st.label, pop: projPop });
      var nextPin = !p.next ? GAP : { kind: 'next', label: st.next || 'Next', aria: 'Next: ' + first(p.next), pop: { tag: 'Next', title: st.next ? 'Next stage: ' + st.next : 'What comes next', lines: [you(noMoney(p.next))], src: 'J8NIX project page' } };
      var mk0 = !isNaN(mts) && p.milestone ? dayKey(mts) : '';
      if (!(mk0 && mk0 <= today)) pins.push(nextPin);
      if (p.milestone && !isNaN(mts)) { var mk = dayKey(mts), k = mk < today ? 'late' : mk === today ? 'today' : 'flag';
        pins.push({ kind: k, label: k === 'today' ? 'Today' : dShort(mts, now), aria: 'Milestone: ' + msLabel(p.milestone), pop: { tag: k === 'late' ? 'Past its date' : 'Milestone', title: msLabel(p.milestone), lines: [(k === 'today' ? 'Due today, ' : k === 'late' ? 'Was due ' : 'Due ') + dShort(mts, now) + '.'], src: 'J8NIX project milestone' } });
        var after = MS.filter(function (m) { return m.pid === p.id && m.key > mk; })[0];
        if (k !== 'flag' && !after) pins.push(nextPin);
        if (k !== 'flag' && after) pins.push({ kind: 'proposed', label: dShort(after.ts, now), aria: 'Proposed next milestone: ' + after.label, pop: { tag: 'Proposed', title: after.label, lines: ['By ' + dShort(after.ts, now) + '.', 'J8NIX proposes this as the next result after ' + msParts(p.milestone).label.toLowerCase() + '. It is not approved.'], src: 'J8NIX proposal, not approved' } }); }
      else if (pr) pins.push({ kind: 'proposed', label: dShort(t(pr.at), now), aria: 'Proposed milestone: ' + pr.text, pop: { tag: 'Proposed', title: pr.text, lines: ['By ' + dShort(t(pr.at), now) + '.', 'J8NIX proposes this because ' + short(p.name) + ' has no milestone yet. It is not approved.'], src: 'J8NIX proposal, not approved' } });
      else pins.push({ kind: 'unset', label: 'Not set', aria: 'No milestone set', pop: { tag: 'Not set', title: 'No milestone set', lines: [waiting ? 'It waits on: ' + first(p.next) : 'J8NIX has no milestone for this project yet.'], src: 'J8NIX project page' } });
      var lead = myS.filter(function (q) { return (!q.late || q.kind === 'ask') && q.kind !== 'passed'; })[0] || myS[0] || teamS.filter(function (q) { return !q.late && q.kind !== 'req'; })[0], nx;
      if (lead && lead.decision) nx = { lbl: 'Your decision', txt: lead.show };
      else if (lead && lead.kind === 'passed') nx = { lbl: 'Its time passed, set a new date', txt: lead.show };
      else if (waiting) nx = { lbl: 'Waiting on', txt: first(p.next) };
      else if (lead) nx = { lbl: lead.mine ? 'Your next step' : 'J8NIX is on', txt: lead.show };
      else if (p.milestone && !isNaN(mts)) nx = { lbl: 'Next milestone', txt: msParts(p.milestone).label + ', ' + dShort(mts, now) };
      else if (pr) nx = { lbl: 'Next milestone, proposed', txt: pr.text };
      else nx = { lbl: 'Next', txt: first(p.next) };
      nx.txt = you(noMoney(nx.txt)); nx.txt = nx.txt.charAt(0).toUpperCase() + nx.txt.slice(1);
      var phrase = nx.lbl + ': ' + nx.txt;
      return { id: p.id, name: p.name, short: short(p.name), waiting: waiting, nMine: myS.length, nx: nx, mineNext: !!(lead && lead.mine), pop: projPop, stage: st, phrase: phrase, pins: pins, okwait: x.okwait || 0, nopen: x.nopen || 0 };
    });
    var fz = frozen.map(function (p) {
      var x = w(p.id), m = /(Parked|Frozen)\s+(?:on\s+|since\s+)?(\d{1,2}\s\w{3})/.exec(p.now || ''), s0 = t(x.started), back = p.next && !/^None/.test(p.next) ? p.next : '';
      var pins = [isNaN(s0) ? { kind: 'gap' } : { kind: 'done', label: dShort(s0, now), aria: 'Started ' + dShort(s0, now), pop: { tag: 'Done', title: short(p.name) + ' started', lines: ['First step on ' + dShort(s0, now) + '.'], src: 'J8NIX steps' } },
        !x.ndone ? { kind: 'gap' } : { kind: 'done', label: x.ndone + ' done', aria: x.ndone + (x.ndone === 1 ? ' step done' : ' steps done'), pop: { tag: 'Done', title: x.ndone + (x.ndone === 1 ? ' step done' : ' steps done'), lines: (x.recent || []).map(function (r) { return dShort(t(r[1]), now) + ': ' + you(noMoney(r[0])); }), src: 'J8NIX steps' } },
        { kind: 'frz', label: m ? 'Frozen ' + m[2] : 'Frozen', aria: 'Frozen', pop: { tag: 'Frozen', title: short(p.name) + ' is frozen', lines: [noMoney(dated(p.now))], src: 'J8NIX project page' } },
        { kind: 'unset', label: 'Comes back', aria: 'What brings it back', pop: { tag: 'Frozen', title: 'What brings ' + short(p.name) + ' back', lines: [noMoney(back) || 'No plan to bring it back yet.'], src: 'J8NIX project page' } }];
      return { name: short(p.name), when: m ? m[2] : '', pins: pins, pop: { tag: 'Frozen', title: p.name, lines: [noMoney(dated(p.now)), back ? 'To bring it back: ' + noMoney(back) : ''], src: 'J8NIX project page' } };
    });
    var fin = ended.filter(function (p) { return p.status === 'done'; }).map(function (p) { return short(p.name); }), stop = ended.filter(function (p) { return p.status === 'killed'; }).map(function (p) { return short(p.name); });
    return { now: now, started: started, startedBy: startedBy, doneAll: doneAll, counts: { moving: live.filter(function (p) { return p.status === 'active'; }).length, waiting: live.filter(function (p) { return p.status === 'waiting'; }).length, frozen: frozen.length, finished: fin.length, stopped: stop.length },
      stops: stops, horizons: horizons, lanes: lanes, frozen: fz, ended: { pop: { tag: 'Ended', title: fin.length + ' finished, ' + stop.length + ' stopped', lines: ['Finished: ' + fin.join(', ') + '.', 'Stopped: ' + stop.join(', ') + '.'], src: 'J8NIX projects' } } };
  }

  /* ---------- live adapter: window.J8 is an object ---------- */
  function fromJ(J) {
    var api = typeof J === 'function' ? J() : J, s = function (f, d) { try { var v = f(); return v == null ? d : v; } catch (e) { return d; } };
    var R = s(function () { return api.raw('projects'); }, null), P = R && typeof R === 'object' ? Object.keys(R).map(function (id) { return Object.assign({ id: id }, R[id]); }).filter(function (p) { return p.id !== 'p-qa'; }) : s(function () { return api.projects.list(); }, []), T = s(function () { return api.tasks.list(); }, []), A = s(function () { return api.approvals.list(); }, []);
    var work = {}, proposed = {};
    P.forEach(function (p) { work[p.id] = { started: null, nall: 0, ndone: 0, recent: [], open: [], nopen: 0, okwait: 0 }; var mp = p.milestone_proposed || (p.extra && p.extra.milestone_proposed) || PROPOSED[p.id]; if (mp) proposed[p.id] = mp; });
    T.forEach(function (x) { var w = work[x.project_id]; if (!w) return; w.nall++; if (x.created_at && (!w.started || x.created_at < w.started)) w.started = x.created_at;
      if (x.status === 'done') { w.ndone++; if (x.done_at) w.recent.push([x.title, String(x.done_at).slice(0, 10)]); }
      else if (!/^(cancelled|killed|dropped)$/.test(x.status || '')) { w.nopen++; } });
    var PEND = s(function () { return api.approvals.pending(); }, null), pendIds = PEND ? PEND.reduce(function (o, a) { o[a.id] = 1; return o; }, {}) : null;
    var doneAllJ = T.filter(function (x) { return x.status === 'done' && x.project_id !== 'p-qa'; }).length;
    var teamDeps = [], okAll = 0, heldAll = 0, ALIAS = { services: 'p-services', 'site-fix': 'p-services', a11y: 'p-a11y' }, mine = [], actions = {};
    T.forEach(function (x) { if (x.status === 'done' || /^(cancelled|killed|dropped)$/.test(x.status || '') || x.project_id === 'p-qa') return; if (/^dave$/i.test(x.owner || '')) { if (x.action) actions[x.id] = String(x.action).slice(0, 400); } if (/^dave$/i.test(x.owner || '')) mine.push([x.project_id || 'p-general', x.id, x.title, x.due || null, x.sev || null, x.extra || {}, x.blocked_by || []]); else if ((x.blocked_by || []).length) teamDeps.push({ id: x.id, title: x.title, due: x.due || null, owner: x.owner || '', status: 'open', blocked_by: x.blocked_by, extra: x.extra || {} }); else if (work[x.project_id]) (work[x.project_id].team = work[x.project_id].team || []).push([x.id, x.title, x.due || null, x.owner || '', x.sev || null]); });
    Object.keys(work).forEach(function (k) { var w = work[k]; if (w.team) w.team = w.team.sort(function (a, b) { return ((a[4] in SEV ? SEV[a[4]] : 2) - (b[4] in SEV ? SEV[b[4]] : 2)) || String(a[2] || '9').localeCompare(String(b[2] || '9')); }).slice(0, 3); });
    A.forEach(function (a) { var held = Date.parse(a.hold_until || '') > Date.now(), pid = work[a.product] ? a.product : ALIAS[a.product];
      if (pendIds ? pendIds[a.id] : (a.status === 'pending' && !held)) { okAll++; if (work[pid]) work[pid].okwait++; } else if (a.status === 'pending' && held && !(a.extra && a.extra.no_send)) heldAll++; var w = work[a.product], c = a.created; if (!w || !c || !/^\d{4}/.test(c)) return; var iso = new Date(Date.parse(c)).toISOString(); if (!w.started || iso < w.started) w.started = iso; });
    Object.keys(work).forEach(function (k) { var w = work[k]; w.recent.sort(function (a, b) { return String(b[1]).localeCompare(String(a[1])); }); w.recent = w.recent.slice(0, 3); });
    var plans = s(function () { return api.plans.list(); }, []).filter(function (p) { return /^M[35]:/.test(p.goal || ''); });
    return { projects: P.map(function (p) { return { id: p.id, name: p.name, status: p.status, stage: p.stage, order: p.order, now: p.now, next: p.next, milestone: p.milestone, milestone_at: p.milestone_at, stages: p.stages || (p.extra && p.extra.stages) }; }), work: work, proposed: proposed, mine: mine, done_all: doneAllJ, plans: plans.map(function (p) { return { id: p.id, goal: p.goal, deadline: p.deadline, chosen_at: p.chosen_at }; }), okwait_all: okAll, held_all: heldAll, team_deps: teamDeps, alerts_wired: !!(api.alerts && api.alerts.wired), alerts_sent: s(function () { return api.alerts.sent(); }, {}), loud_today: s(function () { return api.alerts.loudToday(); }, 0), actions: actions, extra_ms: EXTRA_MS };
  }

  /* ---------- render ---------- */
  var ICON = {
    done: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.3l2.8 2.8 6.2-6.4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    flag: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 14V2.5M4.5 3h7l-2 2.6 2 2.6h-7" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/></svg>',
    wait: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 4.5v7M10.5 4.5v7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>'
  };
  function pinHtml(kind, id, aria) { var ic = kind === 'done' ? ICON.done : /^(flag|late|today|proposed|far|dest)$/.test(kind) ? ICON.flag : /^(wait|frz)$/.test(kind) ? ICON.wait : ''; return '<button type="button" class="pin k-' + kind + '" data-tl="' + id + '" aria-label="' + esc(aria) + '">' + ic + '</button>'; }

  function html(M) {
    var POP = [], add = function (p) { POP.push(p); return POP.length - 1; }, c = M.counts;
    var n = M.stops.length;
    var o = '<header class="tl-head">' + MARK + '<div><h1>Push every mission to done</h1><p>' + (isNaN(M.started) ? '' : 'J8NIX log started ' + dShort(M.started, M.now) + '. ') + M.doneAll + ' steps done. ' + c.moving + ' projects moving, ' + c.waiting + ' waiting, ' + c.frozen + ' frozen.</p></div></header>';
    var nowI = Math.max(0, M.stops.findIndex(function (s) { return s.kind === 'now'; }));
    o += '<section class="tl-main" aria-labelledby="tl-m"><h2 id="tl-m">The mission line</h2><ol class="route" style="--n:' + n + ';--b:' + nowI + ';--a:' + (n - nowI - 1) + '">';
    M.stops.forEach(function (s) {
      var id = add(s.pop), kd = s.kind === 'flag' && s.next ? 'next' : s.kind;
      o += '<li class="stop s-' + kd + '">' + pinHtml(kd === 'next' ? 'flag' : kd, id, s.w + ', ' + s.top) + '<span class="sd">' + esc(s.top) + '</span><span class="sw">' + esc(s.w) + '</span>' + (s.sub ? '<span class="sp">' + esc(s.sub) + '</span>' : '') + (s.risk ? '<span class="risk">' + esc(s.risk) + '</span>' : '')
        + (s.here ? '<span class="here">You are here</span>' + (s.doNow ? '<button type="button" class="dn" data-tl="' + id + '"><b>' + esc(s.doNow.label) + ':</b> ' + esc(s.doNow.text) + '</button>' : '') : s.next ? '<span class="tlnx">' + 'Next' + '</span>' : '') + '</li>';
    });
    o += '</ol><p class="tlkey" aria-hidden="true"><span><i class="pin k-done"></i>Done</span><span><i class="pin k-now"></i>Today</span><span><i class="pin k-flag"></i>Milestone</span><span><i class="pin k-proposed"></i>Proposed</span><span><i class="pin k-far"></i>Far goal</span><span><i class="pin k-dest"></i>Destination</span></p></section>';
    o += '<section class="tl-hz" aria-labelledby="tl-h"><h2 id="tl-h">Where we want to be</h2><ol class="hz">';
    M.horizons.forEach(function (h) { var id = add(h.pop); o += '<li><button type="button" class="hzb h-' + h.kind + '" data-tl="' + id + '"><span class="hl">' + esc(h.label) + '</span><span class="hd">' + esc(h.date) + '</span><b>' + esc(h.big) + '</b><span class="hs">' + esc(h.sub || '') + '</span></button></li>'; });
    o += '</ol></section>';
    o += '<section class="tl-proj" aria-labelledby="tl-p"><h2 id="tl-p">Every project on its own route</h2><p class="tlkey" aria-hidden="true"><span><i class="pin k-now"></i>Your move</span><span><i class="pin k-jnow"></i>J8NIX on it</span><span><i class="pin k-nextst"></i>Next stage</span><span><i class="pin k-wait">' + ICON.wait + '</i>Waiting</span><span><i class="pin k-idle"></i>No open step</span><span><i class="pin k-flag"></i>Milestone</span><span><i class="pin k-proposed"></i>Proposed</span></p><ul class="prs">';
    M.lanes.forEach(function (p) {
      var np = p.pins.length;
      o += '<li class="pr' + (p.waiting ? ' wait' : '') + '"><div class="pn"><button type="button" class="pnb" data-tl="' + add(p.pop) + '">' + esc(p.short) + '</button><span class="nxl' + (p.mineNext ? ' yours' : '') + '"><i>' + esc(p.nx.lbl) + '</i> ' + esc(p.nx.txt) + '</span><em>' + esc((p.waiting ? 'Waiting. ' : '') + p.stage.label) + '</em></div><ol class="tlmini" style="--n:' + np + '">';
      p.pins.forEach(function (x) { if (x.kind === 'gap') { o += '<li class="mp mk-gap" aria-hidden="true"></li>'; return; } var id = add(x.pop); o += '<li class="mp mk-' + x.kind + '">' + pinHtml(x.kind, id, x.aria) + '<span class="ml">' + esc(x.label) + '</span></li>'; });
      o += '</ol></li>';
    });
    o += '</ul></section>';
    o += '<section class="tl-frz" aria-labelledby="tl-f"><h2 id="tl-f">Frozen until you bring them back</h2><details class="fzd"><summary>' + M.frozen.length + ' frozen projects. Open to see each route.</summary><ul class="prs fzs">';
    M.frozen.forEach(function (f) {
      o += '<li class="pr frz"><div class="pn"><button type="button" class="pnb" data-tl="' + add(f.pop) + '">' + esc(f.name) + '</button><em>' + esc(f.when ? 'Frozen since ' + f.when : 'Frozen') + '</em></div><ol class="tlmini">';
      f.pins.forEach(function (x) { if (x.kind === 'gap') { o += '<li class="mp mk-gap" aria-hidden="true"></li>'; return; } var id = add(x.pop); o += '<li class="mp mk-' + x.kind + '">' + pinHtml(x.kind, id, x.aria) + '<span class="ml">' + esc(x.label) + '</span></li>'; });
      o += '</ol></li>';
    });
    o += '</ul></details><button type="button" class="endb" data-tl="' + add(M.ended.pop) + '">' + esc(M.ended.pop.title) + '</button></section>';
    o += '<dialog class="tl-pop" id="tl-pop" aria-labelledby="tl-pt"><form method="dialog"><button class="xt" value="close" aria-label="Close">×</button><p class="pt"><span class="tag"></span></p><h3 id="tl-pt"></h3><div class="tlpl"></div><div class="tlst"></div><p class="pl2"></p><p class="ps"></p><button class="x" value="close">Close</button></form></dialog>';
    return { html: '<div class="tl">' + o + '</div>', pops: POP };
  }

  function stepRow(x, now, extra) {
    var due = x.due ? dShort(t(x.due), now) : '', k = x.kind || (x.mine ? 'do' : 'team');
    var meta = [x.mine && x.p ? x.p : '', !x.mine ? 'J8NIX' : '', k === 'passed' ? 'its time has passed (' + due + ')' : due ? (x.late ? 'was due ' : 'due ') + due : '', k === 'req' ? 'your request' : ''].filter(Boolean).join(', ');
    var B = function (act, label, pri) { return '<button type="button"' + (pri ? ' class="pri"' : '') + ' data-act="' + act + '">' + label + '</button>'; }, acts = '';
    if (k === 'ask' && x.decision) acts = B('answer', 'Decide', 1);
    else if (k === 'ask') acts = B('answer', 'Answer', 1) + B('comment', 'Comment') + B('cancel', 'Cancel');
    else if (k === 'review') acts = '<a class="pri" href="/j8/review/' + (x.okp && x.pid && !MULTI[x.pid] ? '?p=' + encodeURIComponent(x.pid) : '') + '">Review the cards</a>' + B('comment', 'Comment') + B('cancel', 'Cancel');
    else if (k === 'passed') acts = B('change', 'New date or wording', 1) + (/card|tap approve/i.test(x.action || '') ? '<a href="/j8/review/">Review the cards</a>' : '') + B('done', 'Mark done') + B('cancel', 'Cancel');
    else if (k === 'req' || k === 'team') acts = B('comment', 'Comment', k === 'req') + B('change', 'Change') + B('cancel', 'Cancel');
    else acts = B('done', 'Done', 1) + B('change', 'Change') + B('comment', 'Comment') + B('cancel', 'Cancel');
    return '<li class="st k-' + k + (x.sev === 'r' ? ' urgent' : '') + (x.late ? ' late' : '') + (extra ? ' extra' : '') + '"' + (extra ? ' hidden' : '') + ' data-id="' + esc(x.id) + '" data-pid="' + esc(x.pid || 'p-general') + '" data-title="' + esc(x.title) + '"><p><b>' + esc(x.show || x.title) + '</b><span>' + esc(meta) + '</span></p>' + (x.action ? '<details class="how"><summary>What to do</summary><p>' + esc(x.action) + '</p></details>' : '')
      + '<div class="acts">' + acts + '</div><div class="frm" hidden></div><p class="sr" role="status" tabindex="-1"></p></li>';
  }
  function mount(root, M, opts) {
    opts = opts || {}; var api = opts.api || null;
    var r = html(M); root.innerHTML = r.html;
    var dlg = root.querySelector('#tl-pop');
    if (root._tlClick) root.removeEventListener('click', root._tlClick);
    root._tlClick = function (e) {
      var act = e.target.closest('[data-act]');
      if (act) { doAct(act); return; }
      var b = e.target.closest('[data-tl]'); if (!b) { if (e.target === dlg) dlg.close(); return; }
      var p = r.pops[Number(b.getAttribute('data-tl'))]; if (!p) return;
      var tag = dlg.querySelector('.tag'); tag.textContent = p.tag; tag.className = 'tag t-' + String(p.tag).toLowerCase().replace(/[^a-z]+/g, '-');
      dlg.querySelector('h3').textContent = p.title;
      dlg.querySelector('.tlpl').innerHTML = (p.lines || []).filter(Boolean).map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('');
      var S = p.steps || [], mineS = S.filter(function (x) { return x.mine; }), teamS = S.filter(function (x) { return !x.mine; }), h = '';
      if (mineS.length) h += '<h4>Waits for you</h4><ol class="sts">' + mineS.map(function (x, i) { return stepRow(x, M.now, i >= 5); }).join('') + '</ol>' + (mineS.length > 5 ? '<button type="button" class="moreb" data-act="all">Show all ' + mineS.length + '</button>' : '');
      if (teamS.length) h += '<h4>J8NIX is doing</h4><ol class="sts">' + teamS.map(function (x) { return stepRow(x, M.now); }).join('') + '</ol>';
      if ((p.asks || []).length) h += '<h4>Your requests J8NIX is working on</h4><ol class="sts">' + p.asks.map(function (x) { return stepRow(x, M.now); }).join('') + '</ol>';
      if (p.more) h += '<p class="more">' + esc(p.more) + '</p>';
      if (S.length && !api) h += '<p class="pvn">This is a preview, so these buttons change nothing. Inside J8NIX they close, change, cancel or comment on the step. Cards to approve open in J8NIX review.</p>';
      dlg.querySelector('.tlst').innerHTML = h;
      dlg.querySelector('.pl2').innerHTML = p.link ? '<a href="' + esc(p.link.href) + '">' + esc(p.link.text) + '</a>' : '';
      dlg.querySelector('.ps').textContent = p.src ? 'Source: ' + p.src : '';
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    };
    function doAct(btn) {
      var a = btn.getAttribute('data-act');
      if (a === 'all') { var ol = btn.previousElementSibling; Array.prototype.forEach.call(ol.querySelectorAll('.st.extra'), function (el) { el.hidden = false; }); var nx = ol.querySelector('.st.extra button, .st.extra a'); btn.remove(); if (nx) nx.focus(); return; }
      var li = btn.closest('.st'), id = li.getAttribute('data-id'), pid = li.getAttribute('data-pid') || 'p-general', title = li.getAttribute('data-title'), out = li.querySelector('.sr'), frm = li.querySelector('.frm'), acts = li.querySelector('.acts');
      var say = function (m) { out.textContent = m; out.focus(); };
      var busy = function (on) { Array.prototype.forEach.call(li.querySelectorAll('button'), function (b) { b.disabled = on; }); };
      var fail = function () { busy(false); say('That did not go through. Try again in J8NIX.'); };
      if (a === 'back') { frm.hidden = true; frm.innerHTML = ''; acts.querySelector('button, a').focus(); return; }
      if (a === 'answer' || a === 'change' || a === 'comment') {
        var lab = { answer: id ? 'Your answer' : 'Your decision', change: 'New wording or date for this step', comment: 'Your comment for the team' }[a];
        frm.innerHTML = '<label>' + lab + '<textarea rows="2">' + (a === 'change' ? esc(title) : '') + '</textarea></label>' + (a === 'change' && id ? '<label>New date (optional)<input type="date" class="nd"></label>' : '') + '<div class="acts"><button type="button" class="pri" data-act="send-' + a + '">Send</button><button type="button" data-act="back">Back</button></div>';
        frm.hidden = false; frm.querySelector('textarea').focus(); return;
      }
      if (a === 'cancel') { frm.innerHTML = '<p>Cancel this step? You can undo it.</p><div class="acts"><button type="button" class="pri" data-act="send-cancel">Yes, cancel it</button><button type="button" data-act="back">Keep it</button></div>'; frm.hidden = false; frm.querySelector('button').focus(); return; }
      var ta = frm.querySelector('textarea'), txt = ta ? ta.value.trim() : '';
      var nd = frm.querySelector('.nd') ? frm.querySelector('.nd').value : '';
      if (/^send-(answer|comment|change)$/.test(a) && (!txt || (a === 'send-change' && txt === title && !nd))) { say(a === 'send-change' ? 'Change the text first.' : 'Write something first.'); ta.focus(); return; }
      if (!api) { frm.hidden = true; frm.innerHTML = ''; say('Preview only: nothing was changed.'); return; }
      if (!li._acts) li._acts = acts.innerHTML;
      var closed = function (m) { frm.hidden = true; frm.innerHTML = ''; li.classList.add('gone'); acts.innerHTML = '<button type="button" data-act="undo">Undo</button>'; say(m); };
      var kept = function (m) { busy(false); frm.hidden = true; frm.innerHTML = ''; say(m); };
      busy(true);
      if (a === 'undo') api.tasks.undo(id).then(function () { li.classList.remove('gone'); acts.innerHTML = li._acts; say('Back on the list.'); }, fail);
      else if (a === 'done') api.tasks.done(id).then(function () { closed('Marked done.'); }, fail);
      else if (a === 'send-cancel') api.tasks.drop(id).then(function () { closed('Cancelled.'); }, fail);
      else if (a === 'send-change') api.tasks.edit(id, nd ? { title: txt, due: nd } : { title: txt }).then(function () { li.querySelector('b').textContent = txt; li.setAttribute('data-title', txt); kept('Changed.'); }, fail);
      else if (a === 'send-comment') api.inbox.send(pid, txt, id).then(function () { kept('Comment sent to the team.'); }, fail);
      else if (a === 'send-answer' && !id) api.inbox.send(pid, 'Decision: ' + txt).then(function () { closed('Decision sent to the team.'); acts.innerHTML = ''; }, fail);
      else if (a === 'send-answer') api.inbox.send(pid, 'Answer: ' + txt, id).then(function () { return api.tasks.done(id).then(function () { closed('Answer sent, step closed.'); }, function () { busy(false); frm.hidden = true; frm.innerHTML = ''; acts.innerHTML = '<button type="button" class="pri" data-act="done">Close the step</button>'; say('Answer sent. The step is still open: close it here.'); }); }, fail);
      else busy(false);
    }
    root.addEventListener('click', root._tlClick);
    return r;
  }

  window.J8TL = { VER: '2.9.3', model: model, fromJ: fromJ, html: html, mount: mount };
})();
