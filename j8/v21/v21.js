/* =====================================================================
   J8NIX 21 · 21.1.1: a step with no draft or page to open gets "Answer here" (opens the note box in place), never a button to the whole queue.
   21.1.0 (13 Dec 2026, Dave Markovich: ""active projects" is unclear ... you want users to go and find shit? no. J8NIX must provide
   links to anything and everything ... always in one window or popup window ... make sure "there's always something to do""):
     - every step and project has an Open button straight to the exact item; J8NIX pages (drafts, site pages) open in a popup, other sites
       in a new tab; a generic "J8NIX opens on Approve" link is resolved to the draft itself (review ?id=) or to that project's drafts (?p=)
     - an active project shows its stage (N of 6 and what comes next), one next step with who does it (You or Team), then Now; notes fold away
     - Today opens on one "Your next step" card; when nothing waits on you it says what the team is pushing, unless the goal is reached
     - one colour per meaning everywhere: Royal = your move, Sky = progress and done, Indigo = the team has it, Red = late. No orange.
     - "This week": your decisions (approved, stopped, done, notes), each saved with its time for the team.
   21.0.3 (13 Dec 2026, Dave Markovich: "the text box resets on me and I don't even know if J8NIX saw what I wrote"): your notes now
   show under the step or project they belong to, with the time saved and the team's answer; a confirmation stays on screen; nothing
   you are typing is ever wiped by a background refresh. 21.0.1 (live 13 Dec 2026; 21.0.0 staging). © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
   Dave Markovich, 13 Dec 2026: the whole layout is "ugly and useless"; he liked the light blue one-decision review screen.
   Five screens in one window, same look as /j8/review/:
     Today     what needs you now: approvals (hero, opens /j8/review/), your top steps, money so far, projects that need you
     Approvals /j8/review/ (one at a time, most urgent first)
     Projects  every project, one line each (status + stage), tap for now / next / your step and a comment box
     Talk      write to the team about any project; your messages with their state and the team's last line
     Team      every routine, on or off, and when it last ran
   Writes, existing paths only: J8.tasks.done / undo, J8.inbox.send(project, text, taskId). No new tables, no new permissions.
   Every number is read live from J8 (j8-data.js). Nothing is invented: an empty list says so.
   ===================================================================== */
(function () {
  'use strict';
  var VER = '21.1.1', TZ = 'Asia/Jerusalem', GOAL = 100000, MILES = [10000, 25000, 50000, 100000], TOP = 3;
  var S = { tab: 'today', open: {}, more: {}, undo: null, ready: false };
  var pg = document.getElementById('pg');

  /* ---------- helpers ---------- */
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"'`]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[c]; }); }
  function safe(fn, d) { try { var v = fn(); return v == null ? d : v; } catch (e) { return d; } }
  function clean(s) {
    return String(s || '').replace(/[\u{1F534}\u{1F7E0}\u{1F7E1}\u{1F7E2}⚪✅❌💰📤📥🎯]️?\s*/gu, '').replace(/\s*\((trig|session|run)_[^)]*\)/gi, '')
      .replace(/(\d)\s*[–—]\s*(?=\d)/g, '$1-').replace(/\s*[–—]\s*/g, ', ').replace(/\s+/g, ' ').trim();
  }
  function cut(s, n) { s = clean(s); return s.length <= n ? s : s.slice(0, n - 1).replace(/[\s,;:.(]+\S*$/, '') + '…'; }
  function noStamp(s) { return clean(s).replace(/^\d{1,2}\s+[A-Z][a-z]{2}(\s+\d{1,2}:\d{2})?:\s*/, ''); }
  function nothing(s) { s = clean(s); return !s || /^(nothing|none|no step|nothing yet|nothing now|nothing from you)\b/i.test(s); }
  function t(v) { if (!v) return NaN; var d = new Date(String(v).length === 10 ? v + 'T23:59:00+02:00' : v); return d.getTime(); }
  function day(ts) { try { return new Date(ts).toLocaleDateString('en-CA', { timeZone: TZ }); } catch (e) { return ''; } }
  function dShort(ts) { try { return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: TZ }); } catch (e) { return ''; } }
  function hhmm(ts) { try { return day(ts) === day(Date.now()) ? new Date(ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TZ }) : dShort(ts); } catch (e) { return ''; } }
  function ils(n) { return '₪' + Math.round(Number(n) || 0).toLocaleString('en-US'); }
  function J() { return window.J8; }
  function projAll() { var o = safe(function () { return J().raw('projects'); }, {}) || {}; return Object.keys(o).map(function (k) { return Object.assign({ id: k }, o[k]); }); }
  function projName(id) { var p = (safe(function () { return J().raw('projects'); }, {}) || {})[id]; return p ? short(p.name) : 'General'; }
  function short(n) { var s = clean(n).replace(/\s*\([^)]*\)\s*/g, ' ').trim(); return s || clean(n); }
  function chev() { return '<svg class="chev" aria-hidden="true"><use href="#i-chev"/></svg>'; }
  function icon(id) { return '<svg class="ic" aria-hidden="true"><use href="#i-' + id + '"/></svg>'; }

  /* ---------- approvals: same rule as /j8/review/ 1.1.0 (a draft you commented on waits with the team until it is redone) ---------- */
  var CHANGED = /\b(fixed|rewr[io]te|rewritten|cut|shortened|now says|changed|updated the|new version|redone|replaced)\b/i;
  function lastL(r) { var L = String(r || '').split('\n').map(function (l) { return l.replace(/^\d{1,2}:\d{2}\s*[—-]\s*/, '').trim(); }).filter(Boolean); return L[L.length - 1] || ''; }
  function openNote(a) {
    var N = (safe(function () { return J().inbox.forApproval(a.id); }, []) || []).filter(function (m) { return m.author && !isNaN(t(m.at)); });
    return N.some(function (m) { if ('revised_at' in a) { var rv = t(a.revised_at); return !(rv > t(m.at)); } return !CHANGED.test(lastL(m.reply)); });
  }
  function queue() {
    var L = (safe(function () { return J().approvals.pending(); }, []) || []).filter(function (a) { return a.kind !== 'template'; });
    var team = L.filter(openNote).length; return { mine: L.length - team, team: team };
  }

  /* ---------- 21.1.0: every step links straight to its item ---------- */
  var GENERIC = /^https:\/\/3shamrocks\.com\/j8\/?(?:#\/?(?:approve|next|today))?$|^https:\/\/3shamrocks\.com\/j8\/review\/?$/i;
  function mineAp(proj) { return (safe(function () { return J().approvals.pending(); }, []) || []).filter(function (a) { return a.kind !== 'template' && !openNote(a) && (!proj || a.product === proj); }); }
  function host(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } }
  function target(link, proj, text) {
    link = String(link || '').trim(); if (!/^https:\/\//i.test(link)) return null;
    var T = text ? clean(text) : '';
    if (GENERIC.test(link)) {
      var A = mineAp(proj);
      if (A.length === 1) return { href: '../review/?id=' + encodeURIComponent(A[0].id) + '&embed=1', pop: true, label: 'Open the draft', id: A[0].id };
      if (A.length > 1) return { href: '../review/?p=' + encodeURIComponent(proj) + '&embed=1', pop: true, label: 'Open ' + A.length + ' drafts' };
      return null;   /* no draft of this project waits: no button that sends you looking */
    }
    var m = /^https:\/\/3shamrocks\.com(\/[^\s"'<>]*)$/i.exec(link);
    if (m) {
      var path = m[1];
      if (/^\/j8\/review\//.test(path)) { var id = (/[?&]id=([^&#]+)/.exec(path) || [])[1]; return { href: path + (path.indexOf('?') < 0 ? '?' : '&') + 'embed=1', pop: true, label: id ? 'Open the draft' : 'Open your approvals', id: id && decodeURIComponent(id) }; }
      if (/^\/j8\//.test(path)) return { href: link, pop: false, label: T || 'Open' };
      return { href: path, pop: true, full: link, label: T || 'Open the page' };
    }
    return { href: link, pop: false, label: T || 'Open ' + host(link) };
  }
  function openBtn(tg, title, cls) {
    if (!tg) return '';
    return tg.pop ? '<a class="btn go ' + (cls || '') + '" href="' + esc(tg.href) + '" data-x="pop" data-t="' + esc(title) + '"' + (tg.full ? ' data-full="' + esc(tg.full) + '"' : '') + '>' + icon('open') + '<span dir="auto">' + esc(cut(tg.label, 40)) + '</span></a>'
      : '<a class="btn go ' + (cls || '') + '" href="' + esc(tg.href) + '" target="_blank" rel="noopener">' + icon('open') + '<span dir="auto">' + esc(cut(tg.label, 40)) + '</span></a>';
  }
  /* a step written as "open J8NIX, then find X" loses those lines once the button opens X itself */
  function tidy(txt, tg) {
    var L = String(txt || '').replace(/[–—]/g, ',').split('\n');
    if (tg && tg.id) L = L.filter(function (l) { return !/open the link:?\s*j8nix opens on approve/i.test(l) && !/^\s*(\d+[.)]\s*)?find\b/i.test(l); });
    var n = 0; return L.map(function (l) { return /^\s*\d+[.)]\s+/.test(l) ? (++n) + '. ' + l.replace(/^\s*\d+[.)]\s+/, '') : l; }).join('\n').trim();
  }
  function openPop(href, title, full) {
    closePop(true);
    var m = document.createElement('div'); m.className = 'pop';
    m.innerHTML = '<div class="pbox" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="pbar"><b dir="auto">' + esc(cut(title, 70)) + '</b>'
      + '<a href="' + esc(full || href.replace(/[?&]embed=1/, '')) + '" target="_blank" rel="noopener">New tab</a><button type="button" class="px">Close</button></div>'
      + '<iframe src="' + esc(href) + '" title="' + esc(title) + '"></iframe></div>';
    document.body.appendChild(m); document.body.classList.add('popped');
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('.px')) closePop(); });
    m.querySelector('.px').focus();
  }
  function closePop(quiet) { var m = document.querySelector('.pop'); if (!m) return; m.remove(); document.body.classList.remove('popped'); if (!quiet) render(true); }
  window.addEventListener('message', function (e) { if (e.origin === location.origin && e.data && e.data.j8 === 'close') closePop(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.querySelector('.pop')) closePop(); });

  /* ---------- your steps: most urgent first ---------- */
  function steps() {
    var me = safe(function () { return J().tasks.open(); }, []) || [];
    var eod = t(day(Date.now()));
    return me.filter(function (k) { return String(k.owner || '').toLowerCase() === 'dave'; }).map(function (k) {
      var d = t(k.due), late = !isNaN(d) && d < eod - 864e5 + 1, today = !isNaN(d) && day(d) === day(Date.now());
      return { k: k, d: d, late: late, today: today, w: (k.sev === 'r' ? 0 : 3) + (late ? 0 : today ? 1 : 2) };
    }).sort(function (a, b) { return a.w - b.w || (isNaN(a.d) ? 1 : isNaN(b.d) ? -1 : a.d - b.d) || (a.k.minutes || 99) - (b.k.minutes || 99); });
  }
  function stepRow(x, ctx) {
    var k = x.k, key = ctx + ':' + k.id, op = !!S.open[key];
    var chip = x.late ? '<span class="chip late">Late since ' + esc(dShort(x.d)) + '</span>' : x.today ? '<span class="chip you">Today</span>' : k.minutes ? '<span class="chip">' + esc(k.minutes) + ' min</span>' : '';
    var tg = op ? target(k.link, k.project_id, k.link_text) : null;
    return '<li><button type="button" class="row" data-x="open" data-id="' + esc(key) + '" aria-expanded="' + op + '"><span class="dot ' + (x.late ? 'late' : 'you') + '"></span><span class="ttl" dir="auto">' + esc(clean(k.title)) + '</span>' + chip + chev() + '</button>'
      + (op ? '<div class="det" dir="auto">' + stepBody(k, tg) + notes('t:' + k.id, 'Note to the team about this step') + '</div>' : '') + '</li>';
  }
  function stepBody(k, tg) {
    var a = tidy(k.action, tg);
    return (a ? '<div class="steps">' + esc(a) + '</div>' : '')
      + '<p>' + esc(projName(k.project_id)) + (k.minutes ? ', about ' + esc(k.minutes) + ' min' : '') + '</p>'
      + '<div class="acts">' + openBtn(tg, clean(k.title), 'pri') + '<button type="button" class="btn ' + (tg ? '' : 'pri') + '" data-x="done" data-id="' + esc(k.id) + '">' + icon('ok') + 'Done</button></div>';
  }
  function notes(key, ph) {   /* 21.1.0: notes fold away under one small toggle */
    var n = mine(key, 99).length, op = !!S.open['n:' + key];
    return '<button type="button" class="ntog" data-x="open" data-id="n:' + esc(key) + '" aria-expanded="' + op + '">' + chev() + (n ? 'Your notes (' + n + ')' : 'Write to the team') + '</button>' + (op ? note(key, ph) : '');
  }
  function mine(key, max) {   /* 21.0.3: your notes on this step (t:ID) or project (p:ID), oldest first */
    var id = key.slice(2), L = safe(function () { return J().inbox.list(); }, []) || [];
    return L.filter(function (m) { return m.author && (key[0] === 't' ? m.task_id === id : m.p === id && !m.task_id && !m.approval_id); }).slice(0, max || 3).reverse();
  }
  function note(key, ph) {
    var N = mine(key);
    return (N.length ? '<ul class="mine">' + N.map(function (m) { var st = msgState(m);
        return '<li dir="auto"><span class="w">You, ' + esc(hhmm(t(m.at))) + '</span>' + esc(cut(m.text, 160)) + '<span class="a ' + st.c + '">' + (st.last ? 'Team: ' + esc(cut(st.last, 160)) : 'Saved. The team usually answers within the hour.') + '</span></li>'; }).join('') + '</ul>' : '')
      + '<form class="note" data-k="' + esc(key) + '"><textarea name="t" placeholder="' + esc(ph) + '" aria-label="' + esc(ph) + '" rows="1"></textarea><button class="btn pri" type="submit" aria-label="Send">' + icon('send') + '</button></form>';
  }

  /* ---------- projects ---------- */
  var GRP = [['active', 'Active'], ['waiting', 'Waiting'], ['parked', 'Paused'], ['killed', 'Stopped'], ['done', 'Done']];
  function grp(p) { var s = String(p.status || 'active'); return GRP.some(function (g) { return g[0] === s; }) ? s : 'active'; }
  function you(p) { return grp(p) === 'active' && !nothing(p.you); }
  function stg(p) { var n = Number(p.stage); if (p.stage == null || p.stage === '' || isNaN(n)) return null; var ST = safe(function () { return J().projects.STAGES; }, null) || ['Concept', 'Build', 'Staged', 'Validate', 'Monetize', 'Paying']; return { i: Math.max(0, Math.min(5, n)), ST: ST }; }
  function stages(p) {
    var g = stg(p); if (!g) return '';
    return '<span class="stg" role="img" aria-label="Stage ' + (g.i + 1) + ' of 6, ' + esc(g.ST[g.i]) + '" title="Stage ' + (g.i + 1) + ' of 6: ' + esc(g.ST[g.i]) + '">' + [0, 1, 2, 3, 4, 5].map(function (j) { return '<i' + (j < g.i ? ' class="on"' : j === g.i ? ' class="now"' : '') + '></i>'; }).join('') + '</span>';
  }
  function stageLine(p) {
    var g = stg(p); if (!g) return '';
    return '<div class="stgl"><span>Stage ' + (g.i + 1) + ' of 6: <b>' + esc(g.ST[g.i]) + '</b></span><span>' + (g.i < 5 ? 'Next stage: ' + esc(g.ST[g.i + 1]) : 'Last stage') + '</span>'
      + '<div class="sbar" aria-hidden="true">' + [0, 1, 2, 3, 4, 5].map(function (j) { return '<i' + (j < g.i ? ' class="on"' : j === g.i ? ' class="now"' : '') + '></i>'; }).join('') + '</div></div>';
  }
  function projTarget(p) {   /* your step's button: its own link, else your open step in this project that has one */
    var tg = target(p.you_link, p.id, p.you_link_text); if (tg || p.you_link) return tg;
    var s = steps().filter(function (x) { return x.k.project_id === p.id && x.k.link; })[0];
    return s ? target(s.k.link, p.id, s.k.link_text) : null;
  }
  function projRow(p, ctx) {
    var key = ctx + ':' + p.id, op = !!S.open[key], y = you(p), g = grp(p);
    var chip = y ? '<span class="chip you">Your step</span>' : g === 'active' ? '<span class="chip act">Team on it</span>' : '<span class="chip ' + (g === 'done' ? 'done' : 'off') + '">' + esc(GRP.filter(function (x) { return x[0] === g; })[0][1]) + '</span>';
    return '<li><button type="button" class="row" data-x="open" data-id="' + esc(key) + '" aria-expanded="' + op + '"><span class="dot ' + (y ? 'you' : g === 'active' ? 'act' : g === 'done' ? 'done' : '') + '"></span><span class="ttl" dir="auto">' + esc(short(p.name)) + '</span>' + stages(p) + chip + chev() + '</button>'
      + (op ? '<div class="det" dir="auto">' + stageLine(p)
        + (y ? '<div class="nx you"><span class="who">Your step</span><p dir="auto">' + esc(clean(p.you)) + '</p>' + (function () { var tg = projTarget(p); return '<div class="acts">' + (tg ? openBtn(tg, short(p.name), 'pri') : S.open['n:p:' + p.id] ? '' : '<button type="button" class="btn pri" data-x="open" data-id="n:p:' + esc(p.id) + '">' + icon('talk') + 'Answer here</button>') + '</div>'; })() + '</div>'
             : g === 'active' ? '<div class="nx team"><span class="who">Team on it</span><p dir="auto">' + esc(nothing(p.next) ? 'The team is working on it.' : clean(p.next)) + '</p><small>Nothing needed from you now.</small></div>' : '')
        + (!nothing(p.now) ? '<p><b>Now:</b> ' + esc(noStamp(p.now)) + '</p>' : '')
        + (y && !nothing(p.next) ? '<p><b>After that:</b> ' + esc(clean(p.next)) + '</p>' : '')
        + (p.milestone ? '<p><b>Milestone:</b> ' + esc(clean(p.milestone)) + (p.milestone_at ? ', ' + esc(dShort(p.milestone_at)) : '') + '</p>' : '')
        + notes('p:' + p.id, 'Note to the team about ' + short(p.name)) + '</div>' : '') + '</li>';
  }
  function byOrder(a, b) { var x = Number(a.order), y = Number(b.order); return (isNaN(x) ? 99 : x) - (isNaN(y) ? 99 : y) || String(a.name).localeCompare(String(b.name)); }

  /* ---------- views ---------- */
  function nextUp() {   /* 21.1.0: the one thing to do now */
    var q = queue(), L = steps(), s = L[0];
    if (s && s.k.sev === 'r' && (s.late || s.today)) return { step: s };
    if (q.mine) return { ap: q.mine };
    if (s) return { step: s };
    return null;
  }
  function vNext(nx) {
    var h = '<section class="sec"><h2>Your next step</h2>';
    if (nx && nx.ap) return h + heroAp(nx.ap) + '</section>';
    if (nx && nx.step) {
      var k = nx.step.k, tg = target(k.link, k.project_id, k.link_text), x = nx.step;
      var when = x.late ? 'Late since ' + dShort(x.d) : x.today ? 'Due today' : '';
      return h + '<div class="next"><p class="nt" dir="auto">' + esc(clean(k.title)) + '</p>' + (when ? '<p class="nw' + (x.late ? ' late' : '') + '">' + esc(when) + '</p>' : '')
        + '<div class="det">' + stepBody(k, tg) + '</div></div></section>';
    }
    var m = safe(function () { return J().money.summary(); }, null);
    if (m && Number(m.booked_ils) >= GOAL) return h + '<div class="next calm2"><p class="nt">Goal reached</p><p class="nw">' + ils(m.booked_ils) + ' collected. Set the next goal with the team in Talk.</p></div></section>';
    var T = projAll().filter(function (p) { return !p.hidden && grp(p) === 'active' && !you(p) && !nothing(p.next); }).sort(byOrder).slice(0, 3);
    return h + '<div class="next calm2"><p class="nt">Nothing waits on you right now</p><p class="nw">The team is pushing these forward:</p>'
      + (T.length ? '<ul class="push">' + T.map(function (p) { return '<li dir="auto"><b>' + esc(short(p.name)) + ':</b> ' + esc(cut(p.next, 120)) + '</li>'; }).join('') + '</ul>' : '') + '</div></section>';
  }
  function heroAp(n) {
    return '<a class="hero" href="../review/?embed=1" data-x="pop" data-t="Your approvals"><span class="big">' + n + '</span><span class="t"><b>' + (n === 1 ? 'draft waits for your OK' : 'drafts wait for your OK') + '</b><span>One at a time. Most urgent first.</span></span><span class="go">Start' + icon('send') + '</span></a>';
  }
  function vWeek() {   /* 21.1.0: your decisions this week, each saved with its time */
    var since = Date.now() - 7 * 864e5, u = safe(function () { return J().user(); }, null), uid = u && u.id;
    var D = (safe(function () { return J().approvals.decided(); }, []) || []).filter(function (a) { return t(a.decided_at) > since && (!uid || !a.decided_by || a.decided_by === uid); });
    var ok = D.filter(function (a) { return /approved|edited|queued|sent/.test(a.status || ''); }).length, no = D.filter(function (a) { return a.status === 'killed'; }).length;
    var dn = (safe(function () { return J().tasks.list(); }, []) || []).filter(function (k) { return k.status === 'done' && t(k.done_at) > since && String(k.owner || '').toLowerCase() === 'dave'; }).length;
    var nt = (safe(function () { return J().inbox.list(); }, []) || []).filter(function (m) { return m.author && (!uid || m.author === uid) && t(m.at) > since; }).length;
    if (!ok && !no && !dn && !nt) return '';
    var P = [[ok, 'approved'], [no, 'stopped'], [dn, 'steps done'], [nt, 'notes']].filter(function (x) { return x[0]; });
    return '<section class="sec"><h2>Your week</h2><div class="week">' + P.map(function (x) { return '<div><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join('') + '</div><p class="sub">Each decision is saved with its time, so the team learns what you want.</p></section>';
  }
  function vHero() {
    var q = queue(), n = q.mine;
    return '<section class="sec"><h2>Approvals</h2>'
      + (n ? heroAp(n)
           : '<div class="hero none"><span class="big">0</span><span class="t"><b>Nothing waits for your OK</b><span>New drafts show up here.</span></span></div>')
      + (q.team ? '<p class="sub">' + q.team + ' more with the team, back after your notes are done.</p>' : '') + '</section>';
  }
  function vGoal() {
    var m = safe(function () { return J().money.summary(); }, null); if (!m || m.booked_ils == null) return '';
    var b = Number(m.booked_ils), nx = MILES.filter(function (x) { return x > b; })[0] || GOAL, pc = Math.min(100, b / nx * 100);
    return '<section class="sec"><h2>Money collected</h2><div class="goal"><div class="top"><b>' + ils(b) + '</b><small>next mark ' + ils(nx) + ', goal ' + ils(GOAL) + '</small></div>'
      + '<div class="track" role="img" aria-label="' + Math.round(pc) + '% of ' + ils(nx) + '"><i style="width:' + pc.toFixed(1) + '%"></i></div></div></section>';
  }
  function vSteps(all, skip) {
    var L = steps().filter(function (x) { return !skip || x.k.id !== skip; }), shown = all || S.more.steps ? L : L.slice(0, TOP);
    return '<section class="sec"><h2>' + (skip ? 'After that' : 'Your steps') + ' <span class="c">' + L.length + '</span></h2>'
      + (L.length ? '<ul class="list">' + shown.map(function (x) { return stepRow(x, 's'); }).join('') + '</ul>' + (!all && L.length > TOP ? '<button type="button" class="more" data-x="more" data-id="steps">' + (S.more.steps ? 'Show fewer' : 'Show all ' + L.length) + '</button>' : '')
         : '<p class="calm">No steps for you right now.</p>') + '</section>';
  }
  function vProjNeed() {
    var A = projAll().filter(function (p) { return !p.hidden && grp(p) === 'active'; }).sort(function (a, b) { return (you(b) - you(a)) || byOrder(a, b); });
    return '<section class="sec"><h2>Active projects <span class="c">' + A.length + '</span></h2>'
      + (A.length ? '<ul class="list">' + A.map(function (p) { return projRow(p, 'tp'); }).join('') + '</ul><a class="more" href="#projects">All projects</a>' : '<p class="calm">No active projects.</p>') + '</section>';
  }
  function hello() {
    var q = queue(), L = steps(), urgent = L.filter(function (x) { return x.late || x.today || x.k.sev === 'r'; }).length, n = q.mine + urgent;
    var d = safe(function () { return new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ }); }, '');
    var h = Number(safe(function () { return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', hour12: false, timeZone: TZ }); }, '12'));
    var hi = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    return '<div class="hello"><h1>' + hi + ', Dave Markovich</h1><p>' + esc(d) + '. ' + (n ? n + (n === 1 ? ' thing needs' : ' things need') + ' you today.' : 'Nothing urgent needs you today.') + '</p></div>';
  }
  function vToday() {
    var nx = nextUp(), q = queue();
    return hello() + '<div class="cols"><div>' + vNext(nx) + (nx && nx.ap ? (q.team ? '<p class="sub">' + q.team + ' more with the team, back after your notes are done.</p>' : '') : q.mine ? vHero() : '')
      + vSteps(false, nx && nx.step ? nx.step.k.id : null) + '</div><div>' + vGoal() + vProjNeed() + vWeek() + '</div></div>';
  }
  function vProjects() {
    var A = projAll().sort(byOrder), h = '<div class="hello"><h1>Projects</h1><p>One line each. Tap a project for where it stands.</p></div>';
    GRP.forEach(function (g) {
      var L = A.filter(function (p) { return grp(p) === g[0] && (g[0] !== 'active' || !p.hidden || S.more['hid']); });
      if (!L.length) return;
      var fold = g[0] !== 'active' && g[0] !== 'waiting', open = !fold || S.more['g:' + g[0]];
      h += '<div class="grp">' + esc(g[1]) + ' · ' + L.length + '</div>' + (open ? '<ul class="list">' + L.map(function (p) { return projRow(p, 'pj'); }).join('') + '</ul>' : '')
        + (fold ? '<button type="button" class="more" data-x="more" data-id="g:' + g[0] + '">' + (open ? 'Hide' : 'Show ' + L.length) + '</button>' : '');
    });
    return h;
  }
  function msgState(m) {
    var real = String(m.reply || '').split('\n').map(function (l) { return l.replace(/^\d{1,2}:\d{2}\s*[—-]\s*/, '').trim(); }).filter(function (l) { return l && !/picks this up within the hour/i.test(l); });
    if (m.status === 'done') return { c: 'done', w: 'Done', last: real[real.length - 1] || '' };
    if (real.length || (m.extra && m.extra.answered_at)) return { c: 'you', w: 'Answered', last: real[real.length - 1] || '' };
    return { c: 'act', w: 'Received', last: '' };
  }
  function vTalk() {
    var u = safe(function () { return J().user(); }, null), L = (safe(function () { return J().inbox.list(); }, []) || []).filter(function (m) { return m.author && (!u || !u.id || m.author === u.id); }).slice(0, S.more.msgs ? 60 : 12);
    var P = projAll().filter(function (p) { return grp(p) === 'active' && !p.hidden; }).sort(byOrder);
    var h = '<div class="hello"><h1>Talk to the team</h1><p>Write anything. The team answers here, usually within the hour.</p></div>'
      + '<section class="sec"><form class="ask" id="ask"><textarea name="t" placeholder="What do you need?" aria-label="Your message" dir="auto"></textarea><div class="ft"><select name="p" aria-label="About">'
      + '<option value="p-general">General</option>' + P.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(short(p.name)) + '</option>'; }).join('')
      + '</select><button class="btn pri" type="submit">' + icon('send') + 'Send</button></div></form></section>'
      + '<section class="sec"><h2>Your messages</h2>' + (L.length ? '<ul class="list">' + L.map(function (m) {
        var st = msgState(m), key = 'm:' + m.id, op = !!S.open[key];
        return '<li><button type="button" class="row" data-x="open" data-id="' + esc(key) + '" aria-expanded="' + op + '"><span class="dot ' + st.c + '"></span><span class="ttl" dir="auto">' + esc(cut(m.text, 90))
          + (st.last && !op ? '<span class="said">Team: ' + esc(cut(st.last, 90)) + '</span>' : '') + '</span><span class="chip ' + st.c + '">' + st.w + '</span>' + chev() + '</button>'
          + (op ? '<div class="det" dir="auto"><p><b>You, ' + esc(hhmm(t(m.at))) + ':</b> ' + esc(clean(m.text)) + '</p>' + (st.last ? '<p><b>Team:</b> ' + esc(clean(st.last)) + '</p>' : '<p>The team has it.</p>') + '<p>' + esc(projName(m.p)) + '</p></div>' : '') + '</li>';
      }).join('') + '</ul><button type="button" class="more" data-x="more" data-id="msgs">' + (S.more.msgs ? 'Show fewer' : 'Show older') + '</button>' : '<p class="calm">No messages yet.</p>') + '</section>';
    return h;
  }
  function vTeam() {
    var R = safe(function () { return J().routines.list(); }, []) || [], last = safe(function () { return J().runs.lastByArm(); }, {}) || {};
    var on = R.filter(function (r) { return r.enabled !== false; }).length;
    return '<div class="hello"><h1>Your team</h1><p>' + on + ' of ' + R.length + ' routines are on.</p></div>'
      + (R.length ? '<ul class="list">' + R.slice().sort(function (a, b) { return (b.enabled !== false) - (a.enabled !== false); }).map(function (r) {
        var run = last[r.arm], ts = run ? t(run.ended || run.started) : NaN, off = r.enabled === false, key = 'r:' + r.id, op = !!S.open[key];
        return '<li><button type="button" class="row" data-x="open" data-id="' + esc(key) + '" aria-expanded="' + op + '"><span class="dot ' + (off ? '' : 'act') + '"></span><span class="ttl" dir="auto">' + esc(clean(r.name || r.arm)) + '</span>'
          + (!isNaN(ts) ? '<span class="chip">' + esc(hhmm(ts)) + '</span>' : '') + '<span class="chip ' + (off ? 'off' : 'act') + '">' + (off ? 'Off' : 'On') + '</span>' + chev() + '</button>'
          + (op ? '<div class="det" dir="auto">' + (run && run.summary ? '<p><b>Last run' + (!isNaN(ts) ? ', ' + esc(hhmm(ts)) : '') + ':</b> ' + esc(cut(run.summary, 260)) + '</p>' : '<p>No run recorded yet.</p>') + '</div>' : '') + '</li>';
      }).join('') + '</ul>' : '<p class="calm">No routines yet.</p>');
  }

  /* ---------- nav ---------- */
  var TABS = [['today', 'Today', 'today'], ['approvals', 'Approvals', 'ok'], ['projects', 'Projects', 'proj'], ['talk', 'Talk', 'talk'], ['team', 'Team', 'team']];
  function nav() {
    var q = S.ready ? queue().mine : 0;
    var a = function (cls) { return TABS.map(function (x) { var href = x[0] === 'approvals' ? '../review/' : '#' + x[0]; return '<a class="' + cls + '" href="' + href + '"' + (S.tab === x[0] ? ' aria-current="page"' : '') + '>' + icon(x[2]) + '<span>' + x[1] + '</span>' + (x[0] === 'approvals' && q ? '<span class="n">' + q + '</span>' : '') + '</a>'; }).join(''); };
    document.getElementById('tabs').innerHTML = a('tab'); document.getElementById('dock').innerHTML = a('');
    var st = safe(function () { return J().status(); }, {}), lv = document.getElementById('live');
    lv.textContent = st.connected ? 'Live' : S.ready ? 'Offline' : ''; lv.className = 'live' + (st.connected ? '' : ' off');
  }
  var last = '';
  function render(force) {
    if (!S.ready) return;
    var a = document.activeElement; if (!force && a && /^(TEXTAREA|INPUT|SELECT)$/.test(a.tagName)) return;
    if (!force && [].some.call(pg.querySelectorAll('textarea'), function (x) { return x.value.trim(); })) return;   /* 21.0.3: never wipe unsent words */
    var h = S.tab === 'projects' ? vProjects() : S.tab === 'talk' ? vTalk() : S.tab === 'team' ? vTeam() : vToday();
    nav(); if (h !== last || force) { last = h; pg.innerHTML = h; }
  }
  function route() { var h = (location.hash || '#today').slice(1); S.tab = TABS.some(function (x) { return x[0] === h; }) ? h : 'today'; last = ''; render(true); window.scrollTo(0, 0); }

  /* ---------- actions ---------- */
  var tt;
  function toast(msg, undo, err, ms) {
    var el = document.getElementById('toast'), ub = document.getElementById('undo');
    el.querySelector('span').textContent = msg; el.className = 'toast show' + (err ? ' err' : ''); ub.hidden = !undo; S.undo = undo || null;
    clearTimeout(tt); tt = setTimeout(function () { el.className = 'toast'; S.undo = null; }, ms || (undo ? 6000 : 3000));
  }
  document.getElementById('undo').addEventListener('click', function () { var u = S.undo; S.undo = null; document.getElementById('toast').className = 'toast'; if (u) u(); });
  pg.addEventListener('click', function (e) {
    var b = e.target.closest('[data-x]'); if (!b) return;
    var x = b.getAttribute('data-x'), id = b.getAttribute('data-id');
    if (x === 'pop') { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); openPop(b.getAttribute('href'), b.getAttribute('data-t') || 'J8NIX', b.getAttribute('data-full')); return; }
    if (x === 'open') { S.open[id] = !S.open[id]; render(true); return; }
    if (x === 'more') { S.more[id] = !S.more[id]; render(true); return; }
    if (x === 'done') {
      b.disabled = true;
      J().tasks.done(id).then(function () { toast('Done. Next step is on top.', function () { J().tasks.undo(id).then(function () { render(true); }); }); render(true); },
        function () { b.disabled = false; toast('Not saved. Try again.', null, true); });
    }
  });
  pg.addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target, txt = f.elements.t.value.trim(); if (!txt) return;
    var btn = f.querySelector('button[type=submit]'); btn.disabled = true;
    var k = f.getAttribute('data-k') || '', proj, task = null;
    if (f.id === 'ask') proj = f.elements.p.value;
    else if (k.indexOf('p:') === 0) proj = k.slice(2);
    else if (k.indexOf('t:') === 0) { task = k.slice(2); var tk = safe(function () { return J().tasks.get(task); }, null); proj = (tk && tk.project_id) || 'p-general'; }
    J().inbox.send(proj, txt, task).then(function () { f.elements.t.value = ''; btn.disabled = false; render(true); toast('Saved at ' + hhmm(Date.now()) + '. Your note is shown above. The team usually answers within the hour.', null, false, 9000); },
      function () { btn.disabled = false; toast('Not sent. Your words are still in the box. Try again.', null, true); });
  });
  window.addEventListener('hashchange', route);

  /* ---------- sign in (same email code as the rest of J8NIX) ---------- */
  function gate(step, msg) {
    var saved = ''; try { saved = localStorage.getItem('j8v4:email') || ''; } catch (e) { }
    pg.innerHTML = '<div class="gate"><img src="mark-8.svg" alt=""><h1>Sign in to J8NIX</h1>'
      + (step === 'code' ? '<p>Type the code from the email we just sent.</p><form id="g"><input name="v" inputmode="numeric" autocomplete="one-time-code" placeholder="Code" aria-label="Code" required>'
        : '<p>We email you a short code. No password.</p><form id="g"><input name="v" type="email" autocomplete="email" placeholder="Your email" aria-label="Your email" value="' + esc(saved) + '" required>')
      + '<button class="btn pri" type="submit">' + (step === 'code' ? 'Sign in' : 'Email me a code') + '</button></form><div class="msg" role="alert">' + esc(msg || '') + '</div></div>';
    var f = document.getElementById('g'); f.elements.v.focus();
    f.onsubmit = function (e) {
      e.preventDefault(); e.stopPropagation(); var v = f.elements.v.value.trim(); f.querySelector('button').disabled = true;
      if (step === 'code') J().auth.verifyCode(null, v).then(function (ok) { if (ok) start(); else gate('code', 'That code did not work. Try again.'); }, function () { gate('code', 'That code did not work. Try again.'); });
      else J().auth.sendLink(v).then(function () { gate('code'); }, function () { gate('email', 'Could not send the email. Check the address.'); });
    };
  }
  /* 21.0.1: a sign-in link from the email lands here (/j8/ forwards its token); finish it, then clean the address */
  function linkIn() {
    var s = location.search, h = location.hash;
    if (!/[?&]token_hash=/.test(s) && h.indexOf('refresh_token=') < 0) return Promise.resolve();
    var go = safe(function () { return J().auth.signInWithLink(location.href); }, null);
    return Promise.resolve(go).catch(function () {}).then(function () { history.replaceState(null, '', location.pathname); });
  }
  var wired = false;
  function start() {
    if (!wired) { wired = true; ['approvals', 'comments', 'projects', 'tasks', 'runs', 'routines', 'money'].forEach(function (c) { J().on(c, function () { render(false); }); }); }
    nav(); pg.innerHTML = '<p class="calm">Loading…</p>';
    linkIn().then(function () { return J().connect(); }).then(function (ok) {
      var st = J().status();
      if (!ok && st.error === 'signed_out') { gate('email'); return; }
      if (!ok && st.error === 'no_org') { pg.innerHTML = '<div class="gate"><h1>No workspace</h1><p>This account is not in the 3Shamrocks workspace.</p></div>'; return; }
      S.ready = true; route();
    }, function () { gate('email', 'Could not connect. Try again.'); });
  }
  window.J8V21 = { VER: VER, start: start };
  if (!window.J8V21_NO_AUTOSTART) start();
})();
