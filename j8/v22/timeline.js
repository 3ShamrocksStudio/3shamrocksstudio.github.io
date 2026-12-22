/* © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
   J8NIX Timeline 1.1.0 (22 Dec 2026, staging, not linked from the live J8NIX yet).
   Goal line: J8NIX for Dave Markovich. In a few seconds he sees when the studio started, what is done, where it is today, what to do now,
   what comes next and where it should be today, tomorrow, in 1 week and in 1, 2, 6 and 12 months. One action: tap a stop to open what it means.
   Money: keeps every day on the route to ₪100k collected by 31 Mar 2027 (M1) and the milestones after it.
   Source object: the Trail Map (3SDS 6.1) on J8NIX's mission board. One route from the first pin to the far flag; stops are pins on the path,
   no numbers; the ringed royal pin is "you are here"; the far flags are the milestones (M1, M3, M4, M5).
   Data, all live: j8_plans (the milestones you approved on 20 Dec, plus the 23 Nov cash plan and the 8 Dec proposal), j8_money (cash collected),
   j8_projects (stage, now, next, milestone), j8_tasks and j8_approvals (start and done). Nothing is typed in here. A plan stop is a target,
   never a result. The "plan line" between checkpoints is a straight line between your approved checkpoints: a projection, and labelled so. */
(function () {
  'use strict';
  var TZ = 'Asia/Jerusalem', DAY = 864e5;
  var DST = ['Idea', 'Building', 'Ready to test', 'Testing with users', 'Selling', 'Paying customers'];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function t(x) { if (!x) return NaN; var s = String(x); if (/^\d{4}-\d{2}-\d{2}$/.test(s)) s += 'T12:00:00+02:00'; return Date.parse(s); }
  function dayKey(ms) { return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(ms); }
  function dShort(ms, now) {
    var y = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric' }).format(ms), yn = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, year: 'numeric' }).format(now);
    return new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: 'numeric', month: 'short', year: y === yn ? undefined : 'numeric' }).format(ms);
  }
  function wday(ms) { return new Intl.DateTimeFormat('en-GB', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' }).format(ms); }
  function ils(n) { return '₪' + Math.round(n).toLocaleString('en-US'); }
  function k(n, cur) { cur = cur || '₪'; if (n >= 1e6) return cur + (n / 1e6).toFixed(n % 1e6 ? 1 : 0).replace(/\.0$/, '') + 'M'; if (n >= 1e3) return cur + (n / 1e3).toFixed(n % 1e3 >= 100 ? 1 : 0).replace(/\.0$/, '') + 'k'; return cur + Math.round(n); }
  function addMonths(ms, m) { var d = new Date(ms); d.setMonth(d.getMonth() + m); return d.getTime(); }
  function first(s) {   /* the first whole sentence; common abbreviations do not end it */
    s = String(s || '').trim().replace(/\b(incl|e\.g|etc|vs)\./gi, '$1\u2024');
    var m = /^(.+?[.!?])(\s+[A-Z0-9\u20aa\u0590-\u05ff]|$)/.exec(s); s = (m ? m[1] : s).replace(/\u2024/g, '.');
    return /^[a-z][a-z]/.test(s) ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  }
  function clean(s) { return String(s || '').replace(/\s*\((card|task|id)\s[^)]*\)/gi, '').trim(); }   /* internal card ids stay out of what Dave reads */
  function byWho(b) { b = String(b || ''); if (/J8NIX app/i.test(b)) return 'you, in the J8NIX app'; b = b.replace(/^Dave\b/, 'you'); return b.replace(/\s*\(.*\)$/, '').split('\u00b7')[0].trim() || 'you'; }
  function cut(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; }

  /* ---------- plans: short names, kinds ---------- */
  function mtag(p) { var m = /^M(\d)\b/.exec(p.goal || ''); return m ? 'M' + m[1] : ''; }
  function isCash(p) { return p.unit === 'ILS' && !/month|recurring/i.test(p.goal || ''); }
  function shortOf(p) {   /* a target, worded as a goal so it never reads as a result */
    var n = Number(p.target), g = String(p.goal || ''), pre = /stretch/i.test(g) || (p.extra && p.extra.stretch === true) ? 'Stretch: ' : 'Goal: ';
    if (p.unit === 'ILS' && /month|recurring/i.test(g)) return pre + k(n) + ' a month';
    if (p.unit === 'ILS') { var extra = !mtag(p) && /,\s*([^,]*care plans[^,]*)/i.exec(g); return pre + k(n) + ' collected' + (extra ? ', ' + extra[1].replace(/\s*live$/, '') : ''); }
    if (p.unit === 'USD') return pre + (/exit/i.test(g) ? k(n, '$') + ' or an exit' : k(n, '$') + ' booked');
    if (p.unit === 'councils') return pre + n + ' paying councils';
    return cut(g, 40);
  }
  function approved(p) { return !!p.chosen; }

  function phraseOf(s) {   /* the status line keeps its own date, and "today" in it means that date */
    s = String(s || ''); var m = /^(\d{1,2}\s\w{3}):\s*/.exec(s), d = m ? m[1] : '';
    var body = first(s.replace(/^\d{1,2}\s\w{3}:\s*/, ''));
    if (d) body = body.replace(/\(checked today\)/gi, '(checked ' + d + ')');
    body = cut(body, 100);
    return d ? d + ': ' + body : body;
  }

  /* ---------- the model (same shape live and in the preview) ---------- */
  function model(D, now) {
    now = now || Date.now();
    var today = dayKey(now), P = (D.plans || []).filter(function (p) { return p.status !== 'dropped' && !isNaN(t(p.deadline)); });
    var money = D.money || {}, have = Number(money.booked_ils || 0);
    var m1 = P.filter(function (p) { return mtag(p) === 'M1' && approved(p); })[0] || P.filter(function (p) { return isCash(p) && approved(p); }).sort(function (a, b) { return b.target - a.target; })[0];
    var GOAL = m1 ? Number(m1.target) : null;
    /* the first project start on record, and every step done so far */
    var W0 = D.work || {}, firstStart = NaN, doneAll = 0;
    Object.keys(W0).forEach(function (id) { var x = t(W0[id].started); if (!isNaN(x) && (isNaN(firstStart) || x < firstStart)) firstStart = x; doneAll += Number(W0[id].ndone || 0); });
    var stops = [];
    if (!isNaN(firstStart)) stops.push({ ts: firstStart, kind: 'done', w: 'First project started', pop: { tag: 'Done', title: 'First project started', lines: ['The first step or draft on record in J8NIX.', doneAll + ' steps done across the projects since then.'], src: 'Steps and drafts in J8NIX' } });
    (money.payments || []).forEach(function (x) { stops.push({ ts: t(x.date), kind: 'done', w: ils(x.ils) + ' came in', pop: { tag: 'Done', title: ils(x.ils) + ' came in', lines: [x.source ? 'From ' + x.source + '.' : ''], src: 'Money total in J8NIX' } }); });
    /* when each plan was chosen: one pin per plan name */
    var chosen = {};
    P.forEach(function (p) { if (!p.chosen_at || !p.chosen) return; var key = p.chosen; if (!chosen[key] || t(p.chosen_at) < chosen[key].ts) chosen[key] = { ts: t(p.chosen_at), p: p }; });
    Object.keys(chosen).forEach(function (key) {
      var c = chosen[key], nm = key.length > 2 ? key.replace(/\s+\d{1,2}\s\w{3}$/, '') : 'Cash plan';
      stops.push({ ts: c.ts, kind: 'done', w: nm + (key.length > 2 ? ' approved' : ' chosen'), pop: { tag: 'Done', title: nm + (key.length > 2 ? ' approved' : ' chosen (option ' + key + ')'), lines: ['By ' + byWho(c.p.chosen_by) + '.', key.length > 2 ? 'It set the checkpoints on this route.' : 'Its goal: ' + c.p.goal + '.'], src: 'Plans in J8NIX' } });
    });
    /* the future: every plan with a deadline still ahead, one pin per date and target */
    var seen = {}, fut = P.filter(function (p) { return t(p.deadline) >= t(today); }).sort(function (a, b) { return t(a.deadline) - t(b.deadline) || (mtag(b) ? 1 : 0) - (mtag(a) ? 1 : 0) || (approved(b) ? 1 : 0) - (approved(a) ? 1 : 0); });
    fut.forEach(function (p) {
      var key = p.deadline + '|' + p.target + '|' + p.unit; if (seen[key]) return; seen[key] = 1;
      var ts = t(p.deadline), left = Math.ceil((ts - t(today)) / DAY), lines = [p.goal + '.'];
      if (isCash(p)) lines.push(ils(have) + ' collected today, so ' + ils(Math.max(0, p.target - have)) + ' to go' + (left > 0 ? ' in ' + left + (left === 1 ? ' day.' : ' days.') : '.'));
      if (p.extra && p.extra.stretch && typeof p.extra.stretch === 'number') lines.push('Stretch: ' + ils(p.extra.stretch) + '.');
      if (p.bottleneck) lines.push('What it takes: ' + cut(clean(p.bottleneck), 200));
      stops.push({ ts: ts, kind: approved(p) ? 'plan' : 'proposed', m: mtag(p), w: shortOf(p), plan: p,
        pop: { tag: approved(p) ? 'Target' : 'Proposed', title: (mtag(p) ? mtag(p) + ': ' : '') + shortOf(p), lines: lines, src: approved(p) ? 'Plan you approved ' + dShort(t(p.chosen_at), now) + ' in J8NIX' : 'Proposed ' + (p.updated_at ? dShort(t(p.updated_at), now) : '') + ', not approved yet' } });
    });
    stops.sort(function (a, b) { return a.ts - b.ts; });
    var nextIdx = -1;
    for (var i = 0; i < stops.length; i++) if (stops[i].ts >= t(today) && stops[i].kind !== 'done') { nextIdx = i; break; }
    /* plan line: straight between the approved cash checkpoints, from the baseline of the plan you approved */
    var cash = P.filter(function (p) { return approved(p) && isCash(p); }).sort(function (a, b) { return t(a.deadline) - t(b.deadline); });
    var base = cash.filter(function (p) { return p.chosen_at; }).sort(function (a, b) { return t(b.chosen_at) - t(a.chosen_at); })[0];
    var pts = [];
    if (base) { pts.push([t(dayKey(t(base.chosen_at))), Number(base.baseline || 0)]); cash.forEach(function (p) { if (t(p.deadline) > pts[0][0]) pts.push([t(p.deadline), Number(p.target)]); }); }
    pts.sort(function (a, b) { return a[0] - b[0]; });
    var dedup = []; pts.forEach(function (x) { if (!dedup.length || dedup[dedup.length - 1][0] !== x[0]) dedup.push(x); else dedup[dedup.length - 1] = x; });
    function line(ms) { if (dedup.length < 2 || ms < dedup[0][0] || ms > dedup[dedup.length - 1][0]) return null; for (var j = 1; j < dedup.length; j++) if (ms <= dedup[j][0]) { var a = dedup[j - 1], b = dedup[j]; return a[1] + (b[1] - a[1]) * (ms - a[0]) / (b[0] - a[0]); } return null; }
    var lineNow = line(t(today));
    /* what to do now: today's first step in J8NIX if the team set one, else what the plan says blocks the next goal */
    var ord = D.today && D.today.length ? D.today[0] : null, nxP = nextIdx >= 0 && stops[nextIdx].plan;
    var doNow = ord ? { label: 'Do now', text: cut(clean(ord.t || ord.title || ''), 110) } : nxP && nxP.bottleneck ? { label: 'For the next goal', text: cut(first(clean(nxP.bottleneck)), 110) } : null;
    var nowStop = { ts: t(today), kind: 'now', w: ils(have) + ' collected', pop: { tag: 'Now', title: 'Today: ' + ils(have) + ' collected', lines: [
      GOAL ? ils(have) + ' of ' + ils(GOAL) + ' (' + (have / GOAL * 100).toFixed(1) + '%).' : '',
      lineNow != null ? 'The plan line says about ' + ils(lineNow) + ' by today, so ' + (have >= lineNow ? 'you are on it.' : ils(lineNow - have) + ' behind it.') : '',
      doNow ? doNow.label + ': ' + doNow.text : ''
    ], src: 'Money total in J8NIX, updated ' + (money.updated_at ? dShort(t(money.updated_at), now) : 'not recorded') } };
    var at = stops.findIndex(function (s) { return s.ts > t(today) || (s.ts >= t(today) && s.kind !== 'done'); });
    if (at < 0) at = stops.length;
    stops.splice(at, 0, nowStop);
    if (nextIdx >= 0) { var ni = stops.indexOf(stops.filter(function (s) { return s.kind === 'plan' || s.kind === 'proposed'; })[0]); if (ni >= 0) { stops[ni].next = true; stops[ni].pop.tag = 'Next'; } }

    /* where we want to be: fixed horizons from today */
    var H = [['Today', 0, 'd'], ['Tomorrow', 1, 'd'], ['In 1 week', 7, 'd'], ['In 1 month', 1, 'm'], ['In 2 months', 2, 'm'], ['In 6 months', 6, 'm'], ['In 12 months', 12, 'm']];
    var tgt = fut.filter(function (p, ix, arr) { return arr.findIndex(function (q) { return q.deadline === p.deadline && q.target === p.target && q.unit === p.unit; }) === ix; });
    var horizons = H.map(function (h) {
      var ms = h[2] === 'd' ? t(today) + h[1] * DAY : t(dayKey(addMonths(t(today), h[1]))), v = line(ms);
      var nx = tgt.filter(function (p) { return t(p.deadline) >= ms; })[0], near = nx && t(nx.deadline) - ms <= 45 * DAY;   /* a target counts for a horizon only when it falls within 45 days after it */
      var o = { label: h[0], date: wday(ms), ms: ms, value: v, next: nx };
      o.big = v != null ? 'Should be ' + k(v) : near ? shortOf(nx) : 'No target set';
      o.sub = v != null ? (h[1] === 0 && h[2] === 'd' ? 'you have ' + k(have) : 'on the plan line') : near ? 'by ' + dShort(t(nx.deadline), now) + (approved(nx) ? '' : ', proposed') : nx ? 'next: ' + shortOf(nx).replace(/^(Goal|Stretch): /, '') + ', ' + dShort(t(nx.deadline), now) + (approved(nx) ? '' : ', proposed') : 'nothing set in J8NIX';
      o.kind = v != null ? 'line' : near ? (approved(nx) ? 'plan' : 'proposed') : 'unset';
      var L = [];
      if (v != null) { L.push('About ' + ils(v) + ' collected by ' + dShort(ms, now) + ', on a straight line between your checkpoints.'); if (h[1] === 0) L.push('You have ' + ils(have) + ' today.'); if (nx) L.push('Heading to ' + shortOf(nx) + ' by ' + dShort(t(nx.deadline), now) + '.'); }
      else if (nx) { L.push((near ? 'The closest target is ' : 'The next one is ') + shortOf(nx) + ' by ' + dShort(t(nx.deadline), now) + '.'); if (!approved(nx)) L.push('That target was proposed, and is not approved yet.'); }
      else L.push('No target is set in J8NIX for this date yet.');
      if (v == null && nx && !near) L.unshift('No target is set in J8NIX for this date.');
      o.pop = { tag: v != null ? 'Projection' : near ? (approved(nx) ? 'Target' : 'Proposed') : 'Not set', title: h[0] + ', ' + wday(ms), lines: L, src: v != null ? 'My projection from the plan you approved' : 'Plans in J8NIX' };
      return o;
    });

    /* every project */
    var projects = (D.projects || []).map(function (p) {
      var ST = Array.isArray(p.stages) && p.stages.length ? p.stages : DST, i = p.stage == null || !(Number(p.stage) >= 1) ? -1 : Math.min(ST.length - 1, Number(p.stage) - 1);
      var W = (D.work || {})[p.id] || {}, st = t(W.started), mt = t(p.milestone_at), late = !isNaN(mt) && dayKey(mt) < today, isToday = !isNaN(mt) && dayKey(mt) === today;
      var pins = [];
      pins.push({ kind: isNaN(st) ? 'unset' : 'done', start: true, label: isNaN(st) ? 'Start' : dShort(st, now), pop: { tag: isNaN(st) ? 'Not set' : 'Started', title: isNaN(st) ? 'Start not recorded' : 'Started ' + dShort(st, now), lines: isNaN(st) ? ['J8NIX has no step or draft for this project yet, so its start date is not recorded.'] : ['First step or draft logged in J8NIX.', W.nall ? W.ndone + ' of ' + W.nall + ' steps done so far.' : ''], src: 'Steps and drafts in J8NIX' } });
      ST.forEach(function (s, j) {
        var kd = i < 0 ? 'plan' : j < i ? 'done' : j === i ? 'now' : j === i + 1 ? 'next' : 'plan';
        var L = [];
        if (kd === 'now') { L.push(cut(p.now, 240)); if (p.next) L.push('Next: ' + cut(p.next, 160)); }
        else if (kd === 'done') { L.push('Stage done.'); if (j === i - 1 && W.recent && W.recent.length) L.push('Latest done step: ' + cut(W.recent[0][0], 110) + ' (' + dShort(t(W.recent[0][1]), now) + ').'); }
        else if (kd === 'next') L.push('Comes after ' + ST[i] + '.');
        else L.push(i < 0 ? 'Stage not set in J8NIX.' : 'Later on the route.');
        pins.push({ kind: kd, label: s, pop: { tag: { done: 'Done', now: 'Now', next: 'Next', plan: 'Later' }[kd], title: s, lines: L, src: 'Project stage in J8NIX' } });
      });
      pins.push({ kind: p.milestone ? (late ? 'late' : 'flag') : 'unset', flag: true, label: p.milestone ? (isNaN(mt) ? 'No date' : dShort(mt, now)) : 'Not set',
        pop: { tag: p.milestone ? (late ? 'Late' : isToday ? 'Today' : 'Target') : 'Not set', title: p.milestone || 'No milestone set', lines: p.milestone ? [isNaN(mt) ? 'No date set.' : (late ? 'The date was ' + dShort(mt, now) + ', and it has passed.' : isToday ? 'Due today.' : 'Due ' + dShort(mt, now) + ', in ' + Math.ceil((mt - t(today)) / DAY) + ' days.'), p.milestone_by ? 'Set by ' + (p.milestone_by === 'plan' ? 'the plan' : p.milestone_by) + '.' : ''] : ['This project has no milestone in J8NIX yet.'], src: 'Project milestone in J8NIX' } });
      return { id: p.id, name: p.name, waiting: p.status === 'waiting', stage: i >= 0 ? ST[i] : null, of: (i + 1) + ' of ' + ST.length, phrase: p.status === 'waiting' && p.next ? 'Waiting for ' + cut(first(p.next).replace(/^([A-Z])(?=[a-z])/, function (c) { return c.toLowerCase(); }), 100) : phraseOf(p.now), pins: pins, done: W.ndone || 0, all: W.nall || 0 };
    });

    var fm = (money.payments || []).map(function (x) { return t(x.date); }).filter(function (x) { return !isNaN(x); }).sort()[0];
    return { now: now, today: today, have: have, goal: GOAL, started: firstStart, firstMoney: fm, doneAll: doneAll, doNow: doNow, baseAt: base && base.chosen_at ? t(base.chosen_at) : NaN, stops: stops, horizons: horizons, projects: projects, lineNow: lineNow };
  }

  /* ---------- live adapter: the same input from window.J8 ---------- */
  function fromJ(J) {
    var api = typeof J === 'function' ? J() : J, s = function (f, d) { try { var v = f(); return v == null ? d : v; } catch (e) { return d; } };
    var projects = s(function () { return api.projects.list(); }, []).filter(function (p) { return (p.status === 'active' || p.status === 'waiting') && !p.hidden; })
      .sort(function (a, b) { return (Number(a.order) || 99) - (Number(b.order) || 99); })
      .map(function (p) { return { id: p.id, name: p.name, status: p.status, stage: p.stage, now: p.now, next: p.next, milestone: p.milestone, milestone_at: p.milestone_at, milestone_by: p.milestone_by, stages: p.extra && p.extra.stages }; });
    var work = {}, T = s(function () { return api.tasks.list(); }, []), A = s(function () { return api.approvals.list(); }, []);
    projects.forEach(function (p) { work[p.id] = { started: null, nall: 0, ndone: 0, lastdone: null, recent: [] }; });
    T.forEach(function (x) { var w = work[x.project_id]; if (!w) return; w.nall++; if (x.created_at && (!w.started || x.created_at < w.started)) w.started = x.created_at; if (x.status === 'done') { w.ndone++; if (x.done_at) w.recent.push([x.title, String(x.done_at).slice(0, 10)]); } });
    A.forEach(function (a) { var w = work[a.product], c = a.created; if (!w || !c || !/^\d{4}/.test(c)) return; var iso = new Date(Date.parse(c)).toISOString(); if (!w.started || iso < w.started) w.started = iso; });
    Object.keys(work).forEach(function (k2) { work[k2].recent.sort(function (a, b) { return String(b[1]).localeCompare(String(a[1])); }); work[k2].recent = work[k2].recent.slice(0, 3); });
    var m = s(function () { return api.money.summary(); }, {}) || {};
    var dayRow = s(function () { var d = api.raw('day') || {}, k2 = dayKey(Date.now()); return d[k2]; }, null), order = dayRow && (dayRow.plan || {}).order;
    return { today: Array.isArray(order) ? order : null, projects: projects, work: work, plans: s(function () { return api.plans.list(); }, []), money: { booked_ils: m.booked_ils, updated_at: m.updated_at || m.updated, payments: (m.extra && m.extra.payments) || [] } };
  }

  /* ---------- render ---------- */
  var ICON = {
    done: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.3l2.8 2.8 6.2-6.4" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    flag: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 14V2.5M4 3h7.5l-2 2.6 2 2.6H4" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>'
  };
  function pinHtml(kind, id, aria, extra) { return '<button type="button" class="pin k-' + kind + (extra || '') + '" data-tl="' + id + '" aria-label="' + esc(aria) + '">' + (kind === 'done' ? ICON.done : kind === 'flag' || kind === 'late' ? ICON.flag : '') + '</button>'; }

  function html(M) {
    var POP = [], add = function (p) { POP.push(p); return POP.length - 1; };
    var n = M.stops.length, nowI = M.stops.findIndex(function (s) { return s.kind === 'now'; });
    var o = '<header class="tl-head"><h1>' + (M.goal ? 'Where we are on the way to ' + ils(M.goal) : 'Where we are') + '</h1><p>' + (isNaN(M.started) ? '' : 'Started ' + dShort(M.started, M.now) + '. ') + (isNaN(M.firstMoney) ? '' : 'First money in ' + dShort(M.firstMoney, M.now) + '. ') + M.doneAll + ' steps done. Today ' + ils(M.have) + (M.goal ? ' of ' + ils(M.goal) : '') + ' collected.</p></header>';
    o += '<section class="tl-main" aria-labelledby="tl-m"><h2 id="tl-m">The main goal, from the first pin to the far flag</h2>'
      + '<ol class="route" style="--n:' + n + ';--done:' + ((nowI + 0.5) / n * 100).toFixed(2) + '%">';
    M.stops.forEach(function (s) {
      var id = add(s.pop), kd = s.kind === 'now' ? 'now' : s.next ? 'next' : s.m && s.kind === 'plan' ? 'flag' : s.kind;
      o += '<li class="stop s-' + kd + '">' + pinHtml(kd, id, s.pop.title + ', ' + dShort(s.ts, M.now) + ', ' + s.pop.tag) + '<span class="sd">' + esc(s.kind === 'now' ? 'Today' : (s.plan ? 'by ' : '') + dShort(s.ts, M.now)) + (s.m ? ' <b>' + esc(s.m) + '</b>' : '') + '</span><span class="sw">' + esc(s.w.replace(/^Goal: /, '')) + '</span>' + (s.kind === 'now' ? '<span class="here">You are here</span>' + (M.doNow ? '<span class="dn"><b>' + esc(M.doNow.label) + ':</b> ' + esc(M.doNow.text) + '</span>' : '') : s.next ? '<span class="nx">Next</span>' : '') + '</li>';
    });
    o += '</ol><p class="tlkey" aria-hidden="true"><span><i class="pin k-done"></i>Done</span><span><i class="pin k-now"></i>Now</span><span><i class="pin k-next"></i>Next</span><span><i class="pin k-plan"></i>Target</span><span><i class="pin k-flag"></i>Milestone</span><span><i class="pin k-proposed"></i>Proposed</span></p></section>';
    o += '<section class="tl-hz" aria-labelledby="tl-h"><h2 id="tl-h">Where we want to be</h2><ol class="hz">';
    M.horizons.forEach(function (h) { var id = add(h.pop); o += '<li><button type="button" class="hzb h-' + h.kind + '" data-tl="' + id + '"><span class="hl">' + esc(h.label) + '</span><span class="hd">' + esc(h.date) + '</span><b>' + esc(h.big) + '</b><span class="hs">' + esc(h.sub) + '</span></button></li>'; });
    o += '</ol><p class="fine">The plan line is a straight line between the checkpoints you approved' + (isNaN(M.baseAt) ? '' : ' on ' + dShort(M.baseAt, M.now)) + '. It is my projection, not money in the bank.</p></section>';
    o += '<section class="tl-proj" aria-labelledby="tl-p"><h2 id="tl-p">Every project on its own route</h2><ul class="prs">';
    M.projects.forEach(function (p) {
      var np = p.pins.length, ni = p.pins.findIndex(function (x) { return x.kind === 'now'; });
      o += '<li class="pr' + (p.waiting ? ' wait' : '') + '"><div class="pn"><b>' + esc(p.name) + '</b><em>' + esc(p.stage ? (p.waiting ? 'Waiting, ' : '') + p.of + ': ' + p.stage : 'Stage not set') + '</em><span>' + esc(p.phrase) + '</span></div><ol class="tlmini" style="--n:' + np + ';--done:' + (ni < 0 ? 0 : ((ni + 0.5) / np * 100)).toFixed(2) + '%">';
      p.pins.forEach(function (x) { var id = add(x.pop); o += '<li class="mp mk-' + x.kind + (x.start ? ' m-start' : '') + (x.flag ? ' m-flag' : '') + '">' + pinHtml(x.kind, id, (x.start ? 'Start: ' : x.flag ? 'Milestone: ' : 'Stage: ') + x.pop.title + ', ' + x.pop.tag) + '<span class="ml">' + esc(x.start || x.flag ? x.label : '') + '</span></li>'; });
      o += '</ol></li>';
    });
    o += '</ul></section>';
    o += '<dialog class="tl-pop" id="tl-pop" aria-labelledby="tl-pt"><form method="dialog"><p class="pt"><span class="tag"></span></p><h3 id="tl-pt"></h3><div class="tlpl"></div><p class="ps"></p><button class="x" value="close">Close</button></form></dialog>';
    return { html: '<div class="tl">' + o + '</div>', pops: POP };
  }

  function mount(root, M) {
    var r = html(M); root.innerHTML = r.html;
    var dlg = root.querySelector('#tl-pop');
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tl]'); if (!b) { if (e.target === dlg) dlg.close(); return; }
      var p = r.pops[Number(b.getAttribute('data-tl'))]; if (!p) return;
      var tag = dlg.querySelector('.tag'); tag.textContent = p.tag; tag.className = 'tag t-' + String(p.tag).toLowerCase().replace(/\s+/g, '-');
      dlg.querySelector('h3').textContent = p.title;
      dlg.querySelector('.tlpl').innerHTML = (p.lines || []).filter(Boolean).map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('');
      dlg.querySelector('.ps').textContent = p.src ? 'Source: ' + p.src : '';
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    });
    return r;
  }

  window.J8TL = { VER: '1.1.2', model: model, fromJ: fromJ, html: html, mount: mount };
})();
