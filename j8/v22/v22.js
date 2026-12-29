/* =====================================================================
   J8NIX 22.0.0 (14 Dec 2026, staging). Dave Markovich: "3S management of all projects and processes is getting away from me on a daily
   basis ... users must have a clear, easy to follow visually stunning and well crafted UXUI layout modernized dashboard of progress to
   show users where they are in the process of things." Nothing is removed (J8NIX keeps its powers); it is regrouped around three places:
     Progress  the home: money collected toward 100k, what waits for you, this week's sending, your next step, and a board of every
               active project on its stage track with how long since it really moved and who it waits on. Tap a project for the rest.
     Approve   /j8/review/ in the popup, unchanged.
     Talk      write to the team.
   Old routes still open (#today, #projects, #team) so no link breaks. © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
   ===================================================================== */
/* =====================================================================
   J8NIX 21 · 21.2.0 (13 Dec 2026, Dave Markovich: "J8NIX ... must also upgrade to a >97/100 rate and grade"): fixes from an independent
   review against a 20-point scorecard built from Dave's own rules: everything opens inside J8NIX (Approvals in the popup, other sites
   in a small popup window), a draft waits for Dave as soon as the team marks his note done, stale steps say the team is checking them,
   one primary action per screen, answer buttons on questions, plain words (no ids, no role codes), notes on every item, 44px targets,
   a colour key, a plain status for each helper.
   21.1.1: a step with no draft or page to open gets "Answer here" (opens the note box in place), never a button to the whole queue.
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
  var VER = '27.2.0', TZ = 'Asia/Jerusalem', GOAL = 100000, MILES = [10000, 25000, 50000, 100000], TOP = 3;
  var S = { tab: 'home', open: {}, more: {}, undo: null, ready: false, typed: {} };
  /* 22.3.1 (22 Dec 2026): unsent words are kept on this device until sent, so a refresh, a crash or a new visit never loses them */
  try { var ty0 = JSON.parse(localStorage.getItem('j8v22:typed') || '{}'); if (ty0 && typeof ty0 === 'object') S.typed = ty0; } catch (e0) { }
  function saveTyped() { try { localStorage.setItem('j8v22:typed', JSON.stringify(S.typed)); } catch (e1) { } }   /* typed: what you wrote and have not sent, per box */
  var pg = document.getElementById('pg');

  /* ---------- helpers ---------- */
  function esc(v) { return maskTxt(String(v == null ? '' : v)).replace(/[&<>"'`]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[c]; }); }
  function safe(fn, d) { try { var v = fn(); return v == null ? d : v; } catch (e) { return d; } }
  function clean(s) { return cap(clean0(s)); }
  var MASKW = null;
  function maskTxt(x) {   /* staging only (window.J8MASK): no names or amounts on a page that opens without a sign-in */
    if (!window.J8MASK || (MASKW && MASKW.busy === 2)) return x; x = String(x || '');
    if (!MASKW) { MASKW = []; MASKW.busy = 1; safe(function () { (J().deals.list() || []).forEach(function (d) { var b = d.brief || {}, e = d.extra || {}; String([e.name, b.who].filter(Boolean).join(' ')).split(/[\s,()\-]+/).forEach(function (w) { w = w.replace(/^ד["״]ר$|^Dr\.?$/i, ''); if (w.length >= 3 && !/^(the|and|for|של|מועצה|אזורית|המרכז|לרפואה|טבעית|מודיעין)$/i.test(w)) MASKW.push(w); }); }); }, null); MASKW.push('Rita', 'Shapiro', 'Tal', 'Rotem', 'Eldari', 'Freeman', 'Doron', 'Klinger', 'Yafit', 'Mario', 'Hanan', 'Talia', 'Aviva', 'Tiltan'); MASKW.busy = 0; }
    x = x.replace(/₪\s?[\d,.]+|[\d,.]+\s?₪|\b\d[\d,.]*\s?(?:ILS|NIS)\b/g, 'the amount');
    MASKW.forEach(function (w) { x = x.replace(new RegExp('(^|[^\\p{L}])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}])', 'gu'), '$1a lead'); });
    return x;
  }
  function cap(s) { return s.replace(/^\s+/, '').replace(/^[a-z]/, function (c) { return c.toUpperCase(); }); }
  function clean0(s) {
    return String(s || '').replace(/[\u{1F534}\u{1F7E0}\u{1F7E1}\u{1F7E2}⚪✅❌💰📤📥🎯]️?\s*/gu, '').replace(/\s*\((trig|session|run)_[^)]*\)/gi, '')
      .replace(/(\d)\s*[–—]\s*(?=\d)/g, '$1-').replace(/\s*[–—]\s*/g, ', ')
      .replace(/\s*\((?:J8NIX approvals,\s*)?[a-z]{2,8}-\d{3,4}-[\w-]+\)/g, '').replace(/\b(?:commit|sha)\s+[0-9a-f]{7,40}\b/gi, '').replace(/\s*\(?\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{7,40}\b\)?/g, '').replace(/\s*\bv\d+\.\d+(?:\.\d+)?\b/g, '').replace(/\s*·?\s*\blane\s+[\w|-]+(\s+paused)?/gi, '')
      .replace(/^[A-Z][A-Z' !]{5,}[A-Z][,:!]\s*/, '').replace(/\b(?:is |was )?a file in (?:the repo|our files)\b/gi, 'is not on a link yet').replace(/\b(?:Income hunter|Mac sender|Reply desk|Council hunter|Focus run|Comment desk|Holiday desk|Startup hunter|Agency hunter|Inbox watcher)\b/g, 'the team').replace(/([.!?]\s+)([a-z])/g, function (m0, a0, b0) { return a0 + b0.toUpperCase(); }).replace(/\bThe 404\b/g, 'The broken link').replace(/\b404\b/g, 'broken link').replace(/\s+:(?=\s)/g, ':').replace(/\bA\/B tests?\b/g, 'page tests').replace(/\s*(?:at |on )?(?:https?:\/\/)?(?:www\.)?3shamrocks\.com\/[^\s,;)]*/g, '').replace(/\brows? retimed\b/gi, 'send times moved').replace(/\b(\d+)\s*cold\s*\/\s*day\b/gi, '$1 new contacts a day').replace(/\bcold\s*\/\s*day\b/gi, 'new contacts a day').replace(/\bbatches\b/g, 'groups of emails').replace(/\bbatch\b/g, 'group').replace(/\bCRO\b/g, 'sales lead').replace(/\bCMO\b/g, 'marketing lead').replace(/\bCTO\b/g, 'tech lead').replace(/\bCOO\b/g, 'operations lead')
      .replace(/^(Change request|Pinned comments) on "[^"]*"[^:]*:\s*/i, '').replace(/\s*\((?:task|approval|id)\s+[\w-]+\)/gi, '').replace(/^About (?:post|draft) [\w-]+ \([^)]*\):\s*/i, '').replace(/\b(?:post|prop|hol|ap)-\d{3,4}-[\w-]+\b/gi, 'this draft').replace(/\b(?:on|to) staging\b/gi, 'on a private test page').replace(/\bstaging\b/gi, 'private test page').replace(/\b(?:in )?the repo\b/gi, 'in our files').replace(/,?\s*\bbuild \d+\b/gi, '').replace(/\bv2\b,?\s*/g, '').replace(/\byou killed it\b/gi, 'you stopped it').replace(/\bsame-thread\b/gi, 'same email thread').replace(/\s*→\s*/g, ', then ').replace(/\s+/g, ' ').trim();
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
  function short(n) {   /* drop (notes) from names; a code-like name such as "Project3I (Gateway guide app)" shows the plain words instead */
    var c = clean(n), m = c.match(/\(([^)]+)\)/), s = c.replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+:/g, ':').replace(/\s+/g, ' ').trim();
    if (m && /^[A-Za-z]*\d[A-Za-z0-9]*$/.test(s) && !/^N?\d+$/.test(m[1])) return cap(m[1]);
    return s || c;
  }
  function chev() { return '<svg class="chev" aria-hidden="true"><use href="#i-chev"/></svg>'; }
  function icon(id) { return '<svg class="ic" aria-hidden="true"><use href="#i-' + id + '"/></svg>'; }

  /* ---------- approvals: same rule as /j8/review/ 1.1.0 (a draft you commented on waits with the team until it is redone) ---------- */
  var CHANGED = /\b(fixed|rewr[io]te|rewritten|cut|shortened|now says|changed|updated the|new version|redone|replaced)\b/i;
  function lastL(r) { var L = String(r || '').split('\n').map(function (l) { return l.replace(/^\d{1,2}:\d{2}\s*[—-]\s*/, '').trim(); }).filter(Boolean); return L[L.length - 1] || ''; }
  /* 21.2.0: a note on a draft is open until the team marks it done (or the draft is revised after it). No guessing from the reply's words. */
  function openNote(a) {
    var N = (safe(function () { return J().inbox.forApproval(a.id); }, []) || []).filter(function (m) { return m.author && !isNaN(t(m.at)); });
    return N.some(function (m) { var rv = t(a.revised_at); return m.status !== 'done' && !(rv > t(m.at)); });
  }
  var MEMO = null;   /* one render pass: queue() and steps() are worked out once, not once per project and per sort comparison */
  function memo(k, f) { if (!MEMO) return f(); return k in MEMO ? MEMO[k] : (MEMO[k] = f()); }
  function queue() { return memo('queue', queue0); }
  function queue0() {
    var L = (safe(function () { return J().approvals.pending(); }, []) || []).filter(function (a) { return a.kind !== 'template' && !(a.extra || {}).no_send; });   /* 23.0.1: a draft marked do-not-send can't go, so it doesn't wait on him */
    var team = L.filter(openNote).length; return { mine: L.length - team, team: team };
  }

  /* ---------- 21.1.0: every step links straight to its item ---------- */
  var GENERIC = /^https:\/\/3shamrocks\.com\/j8\/?(?:#\/?(?:approve|next|today))?$|^https:\/\/3shamrocks\.com\/j8\/review\/?$/i;
  function mineAp(proj) { var A = memo('mineAp', function () { return (safe(function () { return J().approvals.pending(); }, []) || []).filter(function (a) { return a.kind !== 'template' && !openNote(a); }); }); return A.filter(function (a) { return !proj || a.product === proj; }); }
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
      if (/^\/j8\/review\//.test(path)) { var id = (/[?&]id=([^&#]+)/.exec(path) || [])[1]; return { href: /[?&]embed=1\b/.test(path) ? path : path + (path.indexOf('?') < 0 ? '?' : '&') + 'embed=1', pop: true, label: id ? 'Open the draft' : 'Open your approvals', id: id && decodeURIComponent(id) }; }
      if (/^\/j8\//.test(path)) return { href: path, pop: true, label: T || 'Open' };
      return { href: path, pop: true, full: link, label: T || 'Open the page' };
    }
    if (/^https:\/\/mail\.google\.com\//i.test(link)) return { href: link, pop: false, label: 'Open the email in Gmail' };
    return { href: link, pop: false, label: !T ? 'Open ' + host(link) : VERB.test(T) ? T : 'Open ' + (/^(the|your|a|an)\b/i.test(T) ? '' : 'the ') + T };
  }
  var VERB = /^(ask|get|stuck|open|read|see|view|go|sign|call|reply|send|watch|check|pick|add|fill|start|join|book|apply|answer|approve|try|copy|download|finish|review|tap|write|upload|look|listen|play|edit|choose|post)\b/i;
  function openBtn(tg, title, cls) {
    if (!tg) return '';
    return tg.pop ? '<a class="btn go ' + (cls || '') + '" href="' + esc(tg.href) + '" data-x="pop" data-t="' + esc(title) + '"' + (tg.full ? ' data-full="' + esc(tg.full) + '"' : '') + '>' + icon('open') + '<span dir="auto">' + esc(cut(tg.label, 40)) + '</span></a>'
      : '<a class="btn go ' + (cls || '') + '" href="' + esc(tg.href) + '" data-x="sheet" data-t="' + esc(title) + '" rel="noopener">' + icon('open') + '<span dir="auto">' + esc(cut(tg.label, 40)) + '</span></a>';
  }
  /* a step written as "open J8NIX, then find X" loses those lines once the button opens X itself */
  function tidy(txt, tg) {
    var L = String(txt || '').replace(/[–—]/g, ',')
      .replace(/\(\s*(?:https?:\/\/|www\.)[^\s)]+\s*\)/g, '').replace(/(?:https?:\/\/|www\.)[^\s),]+/g, 'the link').replace(/\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+){1,}\b/g, 'the key').replace(/\b(?:run|id|#)\s*\d{6,}\b/gi, '').replace(/\b\d{8,}\b/g, '')   /* 23.3.3: no links, keys or run ids on screen */
      .replace(/\s+\((\d)\)\s+/g, '\n$1. ').replace(/(?:^|\s)(\d)\)\s+(?=[A-Z])/g, '\n$1. ').split('\n');
    if (tg && tg.id) L = L.filter(function (l) { return !/open the link:?\s*j8nix opens on approve/i.test(l) && !/^\s*(\d+[.)]\s*)?find\b/i.test(l); });
    var n = 0; return L.map(function (l) { return /^\s*\d+[.)]\s+/.test(l) ? (++n) + '. ' + l.replace(/^\s*\d+[.)]\s+/, '') : l; }).join('\n').replace(/[ \t]+([,.;:])/g, '$1').replace(/\(\s*\)/g, '').trim();
  }
  function openPop(href, title, full) {
    closePop(true);
    var m = document.createElement('div'); m.className = 'pop';
    m.innerHTML = '<div class="pbox" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="pbar"><b dir="auto">' + esc(clean(title)) + '</b>'
      + '<button type="button" class="px">Close</button></div>'
      + '<iframe src="' + esc(href) + '" title="' + esc(title) + '"></iframe></div>';
    document.body.appendChild(m); document.body.classList.add('popped');
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('.px')) tryClose(); });
    m.querySelector('.px').focus();
  }
  /* 21.2.0: a step on another site opens as a card inside J8NIX (what to do, the link, Done); the site itself is the second button */
  function PHONE() { try { return matchMedia('(max-width: 700px)').matches || matchMedia('(display-mode: standalone)').matches; } catch (e) { return false; } }
  function openSheet(href, title, tid) {
    closePop(true);
    var k = tid ? safe(function () { return J().tasks.get(tid); }, null) : null, a = k ? tidy(k.action, null) : '';
    var m = document.createElement('div'); m.className = 'pop';
    m.innerHTML = '<div class="pbox sheet" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="pbar"><b dir="auto">' + esc(clean(title)) + '</b><button type="button" class="px">Close</button></div>'
      + '<div class="sbody"><p class="sh">This step is on ' + esc(host(href)) + '. That site cannot open inside J8NIX, so it opens in a small window on top. On a phone it may open that site\'s app. Come back here and tap Done.</p>'
      + (a ? '<div class="steps" dir="auto">' + esc(a) + '</div>' : '')
      + '<div class="acts"><a class="btn pri" href="' + esc(href) + '" data-w="1">' + icon('open') + 'Open ' + esc(host(href)) + '</a>'
      + '<button type="button" class="btn" data-cp="' + esc(href) + '">' + icon('ok') + 'Copy link</button>'
      + (tid ? '<button type="button" class="btn" data-d="' + esc(tid) + '">' + icon('ok') + 'Done</button>' : '') + '</div>'
      + '<p class="sh small">Link: <span dir="ltr">' + esc(href) + '</span></p></div></div>';
    document.body.appendChild(m); document.body.classList.add('popped');
    m.addEventListener('click', function (e) {
      if (e.target === m || e.target.closest('.px')) { closePop(); return; }
      var cp = e.target.closest('[data-cp]'); if (cp) { try { navigator.clipboard.writeText(cp.getAttribute('data-cp')).then(function () { cp.textContent = 'Link copied'; }); } catch (e3) { } return; }
      var w = e.target.closest('[data-w]'); if (w) { e.preventDefault(); openWin(w.getAttribute('href')); return; }
      var d = e.target.closest('[data-d]'); if (d) { d.disabled = true; var id = d.getAttribute('data-d');
        J().tasks.done(id).then(function () { closePop(); toast('Done. Next step is on top.', function () { J().tasks.undo(id).then(function () { render(true); }); }); }, function () { d.disabled = false; toast('Not saved. Try again.', null, true); }); }
    });
    m.querySelector('.px').focus();
  }
  function openWin(href) {   /* other sites refuse to show inside J8NIX: a small popup window on top, never a new tab */
    var w = Math.min(980, screen.availWidth - 40), h = Math.min(900, screen.availHeight - 60);
    window.open(href, 'j8win', 'popup=yes,width=' + w + ',height=' + h + ',left=' + Math.round((screen.availWidth - w) / 2) + ',top=30,noopener');
  }
  function unsent(m) { var fr = m.querySelector('iframe'); try { return [].some.call(fr.contentDocument.querySelectorAll('input[name=t],textarea'), function (x) { return x.value.trim(); }); } catch (e) { return false; } }
  function tryClose() { var m = document.querySelector('.pop'); if (!m) return; if (unsent(m)) { toast('You have a note that is not sent yet. Send it or clear it, then close.', null, true, 5000); return; } closePop(); }
  function closePop(quiet) { var m = document.querySelector('.pop'); if (!m) return; m.remove(); document.body.classList.remove('popped'); if (!quiet) render(true); }
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin || !e.data) return;
    if (e.data.j8 === 'close') tryClose();
    if (e.data.j8 === 'go' && /^#[a-z]+(\/[\w-]{1,80})?$/.test(e.data.to || '')) { closePop(); location.hash = e.data.to; }
    if (e.data.j8 === 'decided') Promise.resolve(safe(function () { return J().reload(); }, null)).catch(function () {}).then(function () { if (!document.querySelector('.pop')) render(true); });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.querySelector('.pop')) tryClose(); });

  /* ---------- your steps: most urgent first ---------- */
  function qAsk() {   /* 21.11.0: the newest open question with answer buttons; Approve shows it first, before the drafts */
    if (!queue().mine) return null;
    return (safe(function () { return J().tasks.open(); }, []) || []).filter(function (k) { return String(k.owner || '').toLowerCase() === 'dave' && k.extra && k.extra.ask && k.extra.ask.options && !k.extra.routine && !k.extra.home_hide; })
      .sort(function (a, b) { return String(b.created || b.updated_at || '').localeCompare(String(a.created || a.updated_at || '')); })[0] || null;
  }
  /* 24.2.0 (23 Dec 2026): a step marked extra.home_hide (dropped, stopped or done elsewhere) is left out of every list, and a step that lists
     extra.steps counts as one step per line, so the full home and the morning screen tell the same story. */
  function tasksL() { return memo('tasksL', function () { return [].concat.apply([], (safe(function () { return J().tasks.list(); }, []) || []).filter(function (k) { return !(k.extra || {}).home_hide; }).map(splitSteps)); }); }
  function splitSteps(k) {
    var x = k.extra || {}; if (!x.steps || !x.steps.length) return [k];
    var yn = x.steps.filter(function (st) { return /^Say yes or no to /.test(st.t); });
    var L = yn.length > 1 ? x.steps.filter(function (st) { return yn.indexOf(st) < 0; }) : x.steps.slice();
    if (yn.length > 1) L.push({ blocks: false, id: 'answers', t: 'Answer ' + yn.length + ' yes-or-no questions in the SH\u2721MER chat', min: yn.length, due: yn.map(function (st) { return st.due; }).filter(Boolean).sort()[0] || null, why: 'The SH\u2721MER launch and the first Command sales wait on these answers.', about: yn.map(function (st) { return st.t.replace(/^Say yes or no to /, '').replace(/ going live$/, ''); }), link: yn[0].link, lt: 'Open the SH\u2721MER chat' });
    return L.map(function (st) { return { id: k.id + ':' + st.id, project_id: k.project_id, title: st.t, minutes: st.min, sub: st.sub || null, how: st.how || null, link: st.link, link_text: st.lt, why: st.why, owner: k.owner, status: k.status, due: st.due, sev: k.sev, extra: { step_of: k.id, about: st.about || null, blocks: !!st.blocks } }; });
  }
  function steps() { return memo('steps', steps0); }
  function steps0() {
    var me = [].concat.apply([], (safe(function () { return J().tasks.open(); }, []) || []).filter(function (k) { return !(k.extra || {}).home_hide; }).map(splitSteps)), qa0 = qAsk();
    var eod = t(day(Date.now()));
    var AP = safe(function () { return J().raw('approvals'); }, {}) || {};
    return me.filter(function (k) {
      if (String(k.owner || '').toLowerCase() !== 'dave' || (qa0 && k.id === qa0.id)) return false;
      var id = (/\/j8\/review\/\?(?:[^#\s]*&)?id=([^&#\s]+)/.exec(String(k.link || '')) || [])[1], a = id && AP[decodeURIComponent(id)];
      return !(a && a.status && a.status !== 'pending');   /* its draft was decided: the step is finished */
    }).map(function (k) {
      var d = t(k.due), late = !isNaN(d) && d < eod - 864e5 + 1, today = !isNaN(d) && day(d) === day(Date.now()), old = late && d < eod - 7 * 864e5;
      return { k: k, d: d, late: late && !old, old: old, today: today, w: (old ? 10 : 0) + (k.sev === 'r' ? 0 : 3) + (late ? 0 : today ? 1 : 2) };
    }).sort(function (a, b) { return a.w - b.w || (isNaN(a.d) ? 1 : isNaN(b.d) ? -1 : a.d - b.d) || (a.k.minutes || 99) - (b.k.minutes || 99); });
  }
  var WGRP = false;   /* 23.4.4: inside Waiting for you the rows sit under Late / Today / Coming up headings, so the row repeats no pill */
  function wGroup(x) { return x.late || x.old ? 'Late' : x.today ? 'Today' : 'Coming up'; }
  function whenChip(x) {
    if (WGRP && (x.late || x.old || x.today)) return '';
    var tm = !isNaN(x.d) && day(x.d) === day(Date.now() + 864e5);
    return x.old ? '<span class="chip off">Due ' + esc(dShort(x.d)) + '</span>' : x.late ? '<span class="chip late">Late ' + esc(dShort(x.d)) + '</span>' : x.today ? '<span class="chip you">Today</span>'
      : tm ? '<span class="chip plain">Tomorrow</span>' : !isNaN(x.d) ? '<span class="chip plain">Due ' + esc(dShort(x.d)) + '</span>' : '<span class="chip plain">Any time</span>';
  }
  function stepRow(x, ctx) {
    var k = x.k, key = ctx + ':' + k.id, op = !!S.open[key];
    var chip = whenChip(x);   /* 23.4.0: every row has the same kind of badge: when it is due */
    var tg = op ? target(k.link, k.project_id, k.link_text) : null;
    return '<li><button type="button" class="row" data-x="open" data-id="' + esc(key) + '" aria-expanded="' + op + '"><span class="dot ' + (x.old ? 'late' : x.late ? 'late' : x.today ? 'you' : 'up') + '"></span><span class="ttl" dir="auto">' + esc(tShow(k)) + '</span>' + chip + chev() + '</button>'
      + (op ? '<div class="det" dir="auto">' + (x.old ? '<p class="oldq">This was due on ' + esc(dShort(x.d)) + '. Still needed? Do it, tap Done, or ask the team to drop it.</p>' : '') + stepBody(k, tg) + notes('t:' + k.id, 'Note to the team about this step') + '</div>' : '') + '</li>';
  }
  /* 21.2.0: a question gets its answers as buttons (from the task's own options, or the quoted words in "Reply "a", "b" or "c"") */
  function opts(k) {
    var ex = k.extra || {}, a = ex.ask && ex.ask.options; if (a && a.length) return { q: clean(ex.ask.q || ''), o: a.map(String) };
    var m = /^\s*reply\s+((?:"[^"]+"(?:\s*(?:,|or)\s*)?)+)/i.exec(String(k.action || ''));
    if (m) { var o = (m[1].match(/"[^"]+"/g) || []).map(function (x) { var v = x.slice(1, -1); return v.charAt(0).toUpperCase() + v.slice(1); }); if (o.length) return { q: '', o: o, reply: true }; }
    return null;
  }
  function optLabel(v) { if (/github/i.test(v)) return 'Online, in a private space the team sets up (free)'; if (/^My Google Drive/i.test(v)) return String(v).replace(/^My/, 'In my'); if (/^Hold for now$/i.test(v)) return 'Not now'; return String(v).replace(/\bTeam creates a free private GitHub repo\b[\w\s-]*/i, 'A free private GitHub space (the team sets it up)').replace(/\s+\b[a-z0-9]+(?:-[a-z0-9]+)+\b(?![@.])/g, '').replace(/\brepo(?:sitory)?\b/gi, 'storage'); }
  function stepBody(k, tg, fold) {
    var O = opts(k), a = tidy(k.action, tg); if (a.length > 220) fold = true;   /* 23.3.3: a long how-to folds */
    if (O && O.reply) a = a.replace(/^\s*reply\s+(?:"[^"]+"(?:\s*(?:,|or)\s*)?)+/i, '').trim();
    if (O && !O.reply) a = '';
    if (a && a.indexOf('\n') < 0 && a.length > 220) a = a.split(/(?<=[.!?])\s+(?=[A-Z0-9(\u05D0-\u05EA])/).join('\n');
    if (a) { var AL = a.split('\n'), dn = AL.filter(function (l) { return /^\s*(?:\d+\.\s*)?(?:DONE|done:|already done)\b/.test(l); }).length; a = AL.filter(function (l) { return !/^\s*(?:\d+\.\s*)?(?:DONE|done:|already done)\b/.test(l); }).join('\n') + (dn ? '\n(' + dn + (dn === 1 ? ' part is' : ' parts are') + ' already done.)' : ''); }
    var stepsHtml = function (txt) {   /* 24.0.3: numbered parts show as a short list, numbered in order */
      var Ls = String(txt).split('\n').map(function (l) { return l.trim(); }).filter(Boolean), num = Ls.filter(function (l) { return /^\d+[.)]\s/.test(l); }).length;
      if (num < 2) return '<div class="steps">' + esc(txt) + '</div>';
      var head = [], items = []; Ls.forEach(function (l) { if (/^\d+[.)]\s/.test(l)) items.push(l.replace(/^\d+[.)]\s+/, '')); else if (items.length) items[items.length - 1] += ' ' + l; else head.push(l); });
      return (head.length ? '<p class="hhead">' + esc(head.join(' ')) + '</p>' : '') + '<ol class="hsteps">' + items.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ol>';
    };
    var how = a ? (fold ? '<button type="button" class="ntog" data-x="open" data-id="h:' + esc(k.id) + '" aria-expanded="' + !!S.open['h:' + k.id] + '">' + chev() + 'How to do it</button>' + (S.open['h:' + k.id] ? stepsHtml(a) : '') : stepsHtml(a)) : '';
    var acts;
    if (O) acts = (O.q ? '<p class="q" dir="auto">' + esc(O.q) + '</p>' : '') + '<div class="acts opts">' + O.o.map(function (v) { return '<button type="button" class="btn opt" data-x="answer" data-id="' + esc(k.id) + '" data-v="' + esc(v) + '">' + esc(cut(optLabel(v), 60)) + '</button>'; }).join('') + '</div>'
      + (tg ? '<div class="acts">' + openBtn(tg, clean(k.title), '') + '</div>' : '');
    else if (tg) acts = '<div class="acts">' + openBtn(tg, clean(k.title), 'pri').replace('data-x="sheet"', 'data-x="sheet" data-k="' + esc(k.id) + '"') + '<button type="button" class="btn txt" data-x="done" data-id="' + esc(k.id) + '">' + icon('ok') + 'Mark done</button></div>';
    else acts = '<div class="acts">' + (S.open['n:t:' + k.id] ? '' : '<button type="button" class="btn pri" data-x="open" data-id="n:t:' + esc(k.id) + '">' + icon('talk') + 'Answer here</button>') + '<button type="button" class="btn txt" data-x="done" data-id="' + esc(k.id) + '">' + icon('ok') + 'Mark done</button></div>';
    if ((k.extra || {}).step_of) acts = acts.replace(/<button type="button" class="btn[^"]*" data-x="done"[\s\S]*?<\/button>/g, '');   /* 24.2.0: a step from a list clears where it is answered, not here */
    var tel = /(?:\+972|0)[\d\s-]{8,13}\d/.exec(String(k.action || '') + ' ' + String(k.title || '')), x = '';
    if (tel) x += '<a class="btn" href="tel:' + esc(tel[0].replace(/[\s-]/g, '')) + '">' + icon('talk') + 'Call ' + esc(tel[0]) + '</a>';
    if (/^\s*(approve|tap ok|ok)\b/i.test(clean(k.title)) && !(tg && tg.pop)) { var D = mineAp(k.project_id); if (D.length) x += openBtn({ href: '../review/?p=' + encodeURIComponent(k.project_id) + '&embed=1', pop: true, label: D.length === 1 ? 'Open the draft' : 'Open ' + D.length + ' drafts' }, clean(k.title), ''); }
    if (x) acts += '<div class="acts">' + x + '</div>';
    return '<p class="meta">' + esc(projName(k.project_id)) + (k.minutes ? ', about ' + esc(k.minutes) + ' min' : '') + '</p>' + acts + how;
  }
  function notes(key, ph, lb) {   /* 21.1.0: notes fold away under one small toggle */
    var n = mine(key, 99).length, op = !!S.open['n:' + key] || !!S.typed[key];
    return '<button type="button" class="ntog" data-x="open" data-id="n:' + esc(key) + '" aria-expanded="' + op + '">' + chev() + (lb || (n ? 'Write to the team \u00b7 ' + n + (n === 1 ? ' earlier note' : ' earlier notes') : 'Write to the team')) + '</button>' + (op ? note(key, ph) : '');
  }
  function mine(key, max) {   /* 21.0.3: your notes on this step (t:ID) or project (p:ID), oldest first */
    var id = key.slice(2).replace(/@.*$/, ''), L = safe(function () { return J().inbox.list(); }, []) || [];   /* 23.3.4: t:ID@part is the same step, asked from one part of a screen */
    if (key[0] === 'r') { var r = (safe(function () { return J().routines.list(); }, []) || []).filter(function (x) { return x.id === id; })[0], pre = r ? clean(r.name || r.arm) + ': ' : '\u0000';
      return L.filter(function (m) { return m.author && String(m.text || '').indexOf(pre) === 0; }).slice(0, max || 3).reverse(); }
    return L.filter(function (m) { return m.author && (key[0] === 't' ? m.task_id === id : m.p === id && !m.task_id && !m.approval_id); }).slice(0, max || 3).reverse();
  }
  var NOTOPIC = /^(OK|Okay|The|Team|You|Your|I|We|It|This|That|These|There|Done|Yes|No|Proof|Dave|J8NIX|AI|ML|US|UK|CV|IL|Mon|Tue|Wed|Thu|Fri|Sat|Sun|Dec|Nov|Jan|Next|Now|Today|Nothing|Sure|Thanks|Good|Got|Saved|All|Both|One|Two)$/;
  function about(x) {   /* 21.13.0: the name a team answer is about (Guesty, Massive), so it never reads as about the step above */
    var m, re = /(^|[^.!?:]\s)([A-Z][a-zA-Z]{2,})\b/g, s0 = clean(x);
    while ((m = re.exec(s0))) { if (!NOTOPIC.test(m[2]) && m.index + m[1].length > 0) return m[2]; }
    return '';
  }
  function note(key, ph) {
    var N = mine(key, 99);
    return (N.length ? '<ul class="mine">' + N.map(function (m) { var st = msgState(m);
        return '<li dir="auto"><span class="w">You, ' + esc(hhmm(t(m.at))) + '</span>' + esc(cut(m.text, 160)) + '<span class="a ' + st.c + '">' + (st.last ? 'Team' + (st.at ? ', ' + esc(hhmm(st.at)) : '') + (about(st.last) ? ', about ' + esc(about(st.last)) : '') + ': ' + esc(clean(st.last)) : 'Saved. The team usually answers within the hour.') + '</span></li>'; }).join('') + '</ul>' : '')
      + '<form class="note" data-k="' + esc(key) + '"><textarea name="t" placeholder="' + esc(ph) + '" aria-label="' + esc(ph) + '" rows="1"></textarea><button class="btn" type="submit" aria-label="Send">' + icon('send') + '</button></form>';
  }

  /* ---------- projects ---------- */
  var GRP = [['active', 'Moving now'], ['check', 'Needs check'], ['waiting', 'Waiting'], ['parked', 'Paused or frozen'], ['killed', 'Stopped'], ['done', 'Done']];
  function grp(p) { var s = String(p.status || 'active'); return s !== 'check' && GRP.some(function (g) { return g[0] === s; }) ? s : 'active'; }
  /* 21.2.0: a "your step" older than 3 days, or one whose draft no longer waits, is shown as the team checking it, never as your move */
  function stale(p) {
    if (grp(p) !== 'active' || nothing(p.you)) return false;
    if (oldUp(p)) return true;
    var L = String(p.you_link || '').trim(), id = (/[?&]id=([^&#]+)/.exec(L) || [])[1];
    if (id) return !mineAp().some(function (a) { return a.id === decodeURIComponent(id); });
    if (GENERIC.test(L)) return !mineAp(p.id).length;
    return false;
  }
  function you(p) { return grp(p) === 'active' && !nothing(p.you) && !stale(p); }
  /* a team project whose own text asks something of Dave: that line, so it never says "nothing needed" next to it */
  function asks(p) {
    var you0 = String(p.you || '').trim(); if (you0) return '';   /* the team's own "you" line wins, an explicit Nothing included */
    if (false) { var R2 = /\b(?:still )?waits? (?:on|for) your (?:\d+ |two |three )?(?:answers?|ok|reply|decision|pick)\b/i;
      return [p.now, p.next].map(noStamp).join('. ').split(/(?<=[.!?])\s+/).filter(function (x) { return R2.test(x); })[0] || ''; }
    var R = /\b(waits? (?:on|for) (?:you|your|dave)|your (?:answers?|ok|call|pick|reply|decision)|needs? (?:you|your|dave)|dave (?:to|picks|decides|answers)|you (?:contact|send|call|reply|write|sign|check|pick|decide|answer)\b[^.]*yourself|you (?:contact|call|write to) )\b/i;
    var L = [p.next, p.now].map(noStamp).join('. ').split(/(?<=[.!?])\s+/);
    return L.filter(function (x) { return R.test(x); })[0] || '';
  }
  /* 21.5.0: a "needs check" mark from a data check keeps the real last-update date until the team updates the project again */
  function chk(p) { var c = p.extra && p.extra.check; if (!c || !c.at) return null; var u = t(p.updated_at || p.updated), a = t(c.at); return isNaN(a) || isNaN(u) || u < a + 2 * 864e5 ? c : null; }
  function realUp(p) { var c = chk(p); return c && c.since ? t(c.since) : t(p.updated_at || p.updated); }
  function oldUp(p) { var up = realUp(p); return !!chk(p) || (!isNaN(up) && Date.now() - up > 3 * 864e5); }
  function frozen(p) { return grp(p) === 'parked' && p.extra && p.extra.frozen_at ? String(p.extra.frozen || 'Frozen') : ''; }
  function first(x) { var c = clean(x), m = /^(.{12,140}?)(?:[;.!?](?:\s|$)|\s+then\s)/.exec(c); return m ? m[1].replace(/[,:\s]+$/, '') + '.' : cut(c, 140); }
  function slW(p) { return oldUp(p) ? 'Needs check: no update since ' + upd(p) : 'Draft answered'; }
  function upd(p) { var u = realUp(p); return isNaN(u) ? '' : dShort(u); }
  var SNAME = { Concept: 'Idea', Build: 'Building', Staged: 'Ready to test', Validate: 'Testing with users', Monetize: 'Selling', Paying: 'Paying customers' };
  function stg(p) {   /* 21.7.0: stages are 1-based in the data (1 = first stage); a project may bring its own stage list */
    var n = Number(p.stage); if (p.stage == null || p.stage === '' || isNaN(n)) return null;
    var own = p.extra && Array.isArray(p.extra.stages) && p.extra.stages.length > 1 ? p.extra.stages : null;
    var ST = (own || safe(function () { return J().projects.STAGES; }, null) || ['Concept', 'Build', 'Staged', 'Validate', 'Monetize', 'Paying']).map(function (x) { return SNAME[x] || x; });
    return { i: Math.max(0, Math.min(ST.length - 1, n - 1)), ST: ST, N: ST.length };
  }
  function bars(g) { var o = ''; for (var j = 0; j < g.N; j++) o += '<i' + (j < g.i ? ' class="on"' : j === g.i ? ' class="now"' : '') + '></i>'; return o; }
  function stages(p) {
    var g = stg(p); if (!g) return '<span class="stgn none">Not started</span>';
    return '<span class="stgn">' + (g.i + 1) + '/' + g.N + '</span><span class="stg" role="img" aria-label="Stage ' + (g.i + 1) + ' of ' + g.N + ', ' + esc(g.ST[g.i]) + '" title="Stage ' + (g.i + 1) + ' of ' + g.N + ': ' + esc(g.ST[g.i]) + '">' + bars(g) + '</span>';
  }
  function stageLine(p) {
    var g = stg(p); if (!g) return '<div class="stgl"><span>Not started yet. Work begins when it leaves the pause.</span></div>';
    return '<div class="stgl"><span>Stage ' + (g.i + 1) + ' of ' + g.N + ': <b>' + esc(g.ST[g.i]) + '</b></span><span>' + (g.i < g.N - 1 ? 'Next stage: ' + esc(g.ST[g.i + 1]) : 'Last stage') + '</span>'
      + '<div class="sbar" aria-hidden="true" style="grid-template-columns:repeat(' + g.N + ',1fr)">' + bars(g) + '</div></div>';
  }
  function projTarget(p) {   /* your step's button: its own link, else your open step in this project that has one */
    var tg = target(p.you_link, p.id, p.you_link_text); if (tg || p.you_link) return tg;
    var s = steps().filter(function (x) { return x.k.project_id === p.id && x.k.link; })[0];
    return s ? target(s.k.link, p.id, s.k.link_text) : null;
  }
  function projRow(p, ctx) {
    var key = ctx + ':' + p.id, op = !!S.open[key], y = you(p), g = grp(p), ms = !y && g === 'active' ? myStep(p) : null;
    var sl = stale(p), ak = !y && !sl && g === 'active' && !!asks(p), mt = t(p.milestone_at), mlate = !isNaN(mt) && mt < Date.now() && g === 'active';
    var chip = y || ms ? '<span class="chip you">Your step</span>' : ak ? '<span class="chip you">Your answer</span>' : g === 'active' && oldUp(p) ? '<span class="chip off">Needs check</span><span class="lu">last ' + esc(upd(p)) + '</span>' : g === 'active' ? '<span class="chip act">Team on it</span>' : '<span class="chip ' + (g === 'done' ? 'done' : 'wait') + '">' + esc(frozen(p) ? 'Frozen' : g === 'parked' ? 'Paused' : GRP.filter(function (x) { return x[0] === g; })[0][1]) + '</span>';
    return '<li><button type="button" class="row" data-x="open" data-id="' + esc(key) + '" aria-expanded="' + op + '"><span class="dot ' + (y || ms || ak ? 'you' : g === 'active' && oldUp(p) ? '' : g === 'active' ? 'act' : g === 'done' ? 'done' : 'wait') + '"></span><span class="ttl" dir="auto">' + esc(short(p.name)) + '</span>' + stages(p) + chip + chev() + '</button>'
      + (op ? '<div class="det" dir="auto">' + stageLine(p)
        + (y ? '<div class="nx you"><span class="who">Your step</span><p dir="auto">' + esc(clean(p.you)) + '</p>' + (function () { var tg = projTarget(p); return '<div class="acts">' + (tg ? openBtn(tg, short(p.name), S.nextHref && tg.href === S.nextHref ? '' : 'pri') : S.open['n:p:' + p.id] ? '' : '<button type="button" class="btn pri" data-x="open" data-id="n:p:' + esc(p.id) + '">' + icon('talk') + 'Answer here</button>') + '</div>'; })() + '</div>'
             : ms ? '<div class="nx you"><span class="who">Your step' + (ms.n > 1 ? ', 1 of ' + ms.n : '') + '</span><p dir="auto"><b>' + esc(clean(ms.s.k.title)) + '</b></p><div class="det">' + stepBody(ms.s.k, target(ms.s.k.link, ms.s.k.project_id, ms.s.k.link_text)).replace(/<p class="meta">[^<]*<\/p>/, '') + notes('t:' + ms.s.k.id, 'Note to the team about this step', 'Write to the team about this step') + '</div>'
               + (ms.n > 1 ? '<p class="sub2">Also yours here:</p><ul class="list sub">' + ms.L.slice(1).map(function (x) { return stepRow(x, 'ps'); }).join('') + '</ul>' : '') + '</div>'
             : sl && oldUp(p) ? '<div class="nx old"><span class="who">' + esc(slW(p)) + '</span><p dir="auto">The team is checking where this stands. Nothing from you until then.</p></div>'
             : g === 'active' && asks(p) ? '<div class="nx you"><span class="who">Your answer</span><p dir="auto">' + esc(cut(asks(p), 200)) + '</p><div class="acts">' + (S.open['n:p:' + p.id] || S.typed['p:' + p.id] ? '' : '<button type="button" class="btn pri" data-x="open" data-id="n:p:' + esc(p.id) + '">' + icon('talk') + 'Answer here</button>') + '</div></div>'
             : g === 'active' ? '<div class="nx team"><span class="who">Team on it</span><p dir="auto">' + esc(nothing(p.next) ? 'The team is working on it.' : clean(p.next)) + '</p><small>' + esc(nothing(p.you) && clean(p.you).length > 12 ? clean(p.you).replace(/^nothing( (from you|yet|now))?[:.,]?\s*/i, 'Nothing from you. ').replace(/^(Nothing from you\. )(\w)/, function (m0, a0, b0) { return a0 + b0.toUpperCase(); }) : 'Nothing needed from you now.') + '</small></div>'
             : frozen(p) ? '<div class="nx frz"><span class="who">Frozen</span><p dir="auto">' + esc(clean(frozen(p))) + '</p><small>Nothing needed from you.</small></div>'
             : g === 'waiting' ? '<div class="nx team"><span class="who">Waiting</span><p dir="auto">' + esc(nothing(p.next) ? 'Waiting for an outside answer. The team checks on it.' : clean(p.next)) + '</p><small>Last update ' + esc(upd(p) || 'not recorded') + '.' + (chk(p) ? ' Needs check.' : '') + '</small></div>' : '')
        + (!nothing(p.now) ? '<p><b>' + (frozen(p) ? 'Before the freeze' : 'Now' + (upd(p) ? ' (' + esc(upd(p)) + ')' : '')) + ':</b> ' + esc(noStamp(p.now)) + '</p>' : '')
        + (y && !nothing(p.next) ? '<p><b>After that:</b> ' + esc(clean(p.next)) + '</p>' : '')
        + (p.milestone ? '<p' + (mlate ? ' class="late"' : '') + '><b>Milestone:</b> ' + esc(clean(p.milestone)) + (p.milestone_at ? (mlate ? ', late since ' : ', ') + esc(dShort(mt)) : '') + (p.milestone_by ? ' (owner: ' + esc(String(p.milestone_by).toLowerCase() === 'dave' ? 'you' : 'the team') + ')' + (mlate && String(p.milestone_by).toLowerCase() === 'dave' ? '. The date passed, so the team checks if it still matters.' : '') : mlate ? ' (the team owns it)' : '') + '</p>' : '')
        + notes('p:' + p.id, 'Note to the team about ' + short(p.name)) + '</div>' : '') + '</li>';
  }
  function myStep(p) { var L = steps().filter(function (x) { return x.k.project_id === p.id && !x.old; }); return L.length ? { s: L[0], n: L.length, L: L } : null; }
  function need(p) { return you(p) || (grp(p) === 'active' && myStep(p)) || (grp(p) === 'active' && !stale(p) && !!asks(p)) ? 1 : 0; }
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
    S.nextHref = nx && nx.ap ? '../review/?embed=1' : null;
    var h = '<section class="sec"><h2>Your next step</h2>';
    if (nx && nx.ap) return h + heroAp(nx.ap) + '</section>';
    if (nx && nx.step) {
      var k = nx.step.k, tg = target(k.link, k.project_id, k.link_text), x = nx.step; S.nextHref = tg && tg.href;
      var when = x.late ? 'Late since ' + dShort(x.d) : x.today ? 'Due today' : '';
      return h + '<div class="next"><p class="nt" dir="auto">' + esc(clean(k.title)) + '</p>' + (when ? '<p class="nw' + (x.late ? ' late' : '') + '">' + esc(when) + '</p>' : '')
        + '<div class="det">' + stepBody(k, tg, true) + notes('t:' + k.id, 'Note to the team about this step') + '</div></div></section>';
    }
    var m = safe(function () { return J().money.summary(); }, null);
    if (m && Number(m.booked_ils) >= GOAL) return h + '<div class="next calm2"><p class="nt">Goal reached</p><p class="nw">' + ils(m.booked_ils) + ' collected. Set the next goal with the team in Talk.</p></div></section>';
    var T = projAll().filter(function (p) { return !p.hidden && grp(p) === 'active' && !you(p) && !nothing(p.next); }).sort(byOrder).slice(0, 3);
    return h + '<div class="next calm2"><p class="nt">Nothing waits on you right now</p><p class="nw">The team is pushing these forward:</p>'
      + (T.length ? '<ul class="push">' + T.map(function (p) { return '<li dir="auto"><b>' + esc(short(p.name)) + ':</b> ' + esc(cut(p.next, 120)) + '</li>'; }).join('') + '</ul>' : '') + '</div></section>';
  }
  function anyOpen() {   /* 21.19.0: the next-step box goes quiet only when what you opened has your own step in it */
    return Object.keys(S.open).some(function (k) {
      if (!S.open[k] || /^(n|h|m|r):/.test(k)) return false;
      if (k.indexOf('pj:') === 0) { var id = k.slice(3); return steps().some(function (x) { return x.k.project_id === id; }) || !!mineAp(id).length; }
      return true;
    });
  }
  function heroAp(n) {
    return '<a class="hero' + (anyOpen() ? ' quiet' : '') + '" href="../review/?embed=1" data-x="pop" data-t="Your approvals"><span class="big">' + (n + (qAsk() ? 1 : 0)) + '</span><span class="t"><b>' + (qAsk() ? '1 question and ' + n + (n === 1 ? ' draft wait for you' : ' drafts wait for you') : n === 1 ? 'draft waits for your OK' : 'drafts wait for your OK') + '</b><span>' + (qAsk() ? 'The question first, then one draft at a time.' : 'One at a time. Most urgent first.') + '</span></span><span class="go">Start' + icon('send') + '</span></a>';
  }
  function vWeek() {   /* 21.1.0: your decisions this week, each saved with its time */
    var since = Date.now() - 7 * 864e5, u = safe(function () { return J().auth.user(); }, null), uid = u && u.id;
    var D = (safe(function () { return J().approvals.decided(); }, []) || []).filter(function (a) { return uid && a.decided_by === uid && t(a.decided_at) > since; });
    var ok = D.filter(function (a) { return /approved|edited|queued|sent/.test(a.status || ''); }).length, no = D.filter(function (a) { return a.status === 'killed'; }).length;
    var dn = (safe(function () { return J().tasks.list(); }, []) || []).filter(function (k) { return k.status === 'done' && t(k.done_at) > since && String(k.owner || '').toLowerCase() === 'dave'; }).length;
    var nt = (safe(function () { return J().inbox.list(); }, []) || []).filter(function (m) { return uid && m.author === uid && t(m.at) > since; }).length;
    if (!ok && !no && !dn && !nt) return '';
    var P = [[ok, 'approved'], [no, 'stopped'], [dn, 'steps done'], [nt, 'notes']].filter(function (x) { return x[0]; });
    return '<section class="sec"><h2>Your week</h2><div class="week">' + P.map(function (x) { return '<div><b>' + x[0] + '</b><span>' + x[1] + '</span></div>'; }).join('') + '</div><p class="sub">Each decision is saved with its time, so the team learns what you want.</p></section>';
  }
  function vHero() {
    var q = queue(), n = q.mine;
    return '<section class="sec"><h2>Approvals</h2>'
      + (n ? heroAp(n)
           : '<div class="hero none"><span class="big">0</span><span class="t"><b>Nothing waits for your OK</b><span>New drafts show up here.</span></span></div>')
      + (q.team ? '<p class="sub">' + q.team + (q.team === 1 ? ' more draft is' : ' more drafts are') + ' being redone after your notes. They come back here.</p>' : '') + '</section>';
  }
  function apRow(n) {
    return '<section class="sec"><h2>Approvals</h2><ul class="list"><li><a class="row" href="../review/?embed=1" data-x="pop" data-t="Your approvals"><span class="dot you"></span><span class="ttl">'
      + (n === 1 ? '1 draft waits for your OK' : n + ' drafts wait for your OK') + '</span><span class="chip you">' + n + '</span>' + chev() + '</a></li></ul></section>';
  }
  function legend() { return '<p class="key" aria-label="Colour key"><span><i class="dot you"></i>Your step</span><span><i class="dot act"></i>Team on it</span><span><i class="dot done"></i>Done</span><span><i class="dot late"></i>Late</span><span><i class="dot"></i>Needs check</span><span><i class="dot wait"></i>Waiting, paused or frozen</span></p>'; }
  function vGoal() {
    var m = safe(function () { return J().money.summary(); }, null); if (!m || m.booked_ils == null) return '';
    var b = Number(m.booked_ils), nx = MILES.filter(function (x) { return x > b; })[0] || GOAL, pc = Math.min(100, b / nx * 100), ut = t(m.updated_at), age = isNaN(ut) ? 0 : Math.floor((Date.now() - ut) / 864e5);
    if (age > 7) return '<section class="sec"><h2>Money collected</h2><div class="goal old"><p class="nt">The money figure is ' + age + ' days old. The team is checking it.</p><p class="asof">Last figure: ' + ils(b) + ' on ' + esc(dShort(ut)) + '. Goal ' + ils(GOAL) + '.</p></div></section>';
    return '<section class="sec"><h2>Money collected</h2><div class="goal"><div class="top"><b>' + ils(b) + '</b><small>next mark ' + ils(nx) + ', goal ' + ils(GOAL) + '</small></div>' + (t(m.updated_at) ? '<p class="asof">Last checked ' + esc(dShort(t(m.updated_at))) + (Date.now() - t(m.updated_at) > 3 * 864e5 ? ' (' + Math.floor((Date.now() - t(m.updated_at)) / 864e5) + ' days ago). The team updates it when money comes in.' : '') + '</p>' : '')
      + '<div class="track" role="img" aria-label="' + Math.round(pc) + '% of ' + ils(nx) + '"><i style="width:' + pc.toFixed(1) + '%"></i></div></div></section>';
  }
  function vSteps(all, skip) {
    var L = steps().filter(function (x) { return !skip || x.k.id !== skip; }), shown = all || S.more.steps ? L : L.slice(0, TOP);
    return '<section class="sec"><h2>' + (skip ? 'After that' : 'Your steps') + ' <span class="c">' + L.length + '</span></h2>'
      + (L.length ? '<ul class="list">' + shown.map(function (x) { return stepRow(x, 's'); }).join('') + '</ul>' + (!all && L.length > TOP ? '<button type="button" class="more" data-x="more" data-id="steps">' + (S.more.steps ? 'Show fewer' : 'Show all ' + L.length) + '</button>' : '')
         : '<p class="calm">No steps for you right now.</p>') + '</section>';
  }
  function vProjNeed() {
    var A = projAll().filter(function (p) { return !p.hidden && grp(p) === 'active' && !(oldUp(p) && !you(p)); }).sort(function (a, b) { return (need(b) - need(a)) || byOrder(a, b); });
    return '<section class="sec"><h2>Projects moving now <span class="c">' + A.length + '</span></h2>'
      + (A.length ? '<ul class="list">' + A.map(function (p) { return projRow(p, 'tp'); }).join('') + '</ul><a class="more" href="#projects">All projects</a>' : '<p class="calm">No active projects.</p>') + '</section>';
  }
  function hello() {
    var q = queue(), L = steps(), linked = {};
    L.forEach(function (x) { var id = (/[?&]id=([^&#\s]+)/.exec(String(x.k.link || '')) || [])[1]; if (id) linked[decodeURIComponent(id)] = 1; });
    var ids = {}; mineAp().forEach(function (a) { ids[a.id] = 1; });
    var dr = q.mine; L = L.filter(function (x) { var id = (/[?&]id=([^&#\s]+)/.exec(String(x.k.link || '')) || [])[1]; return !(id && ids[decodeURIComponent(id)]); }); var qn0 = qAsk() ? 1 : 0, n = L.length + dr + qn0;   /* a step that is only "approve this draft" counts once, as the draft */
    var d = safe(function () { return new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ }); }, '');
    var h = Number(safe(function () { return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', hour12: false, timeZone: TZ }); }, '12'));
    var hi = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    return '<div class="hello"><h1>' + hi + ', Dave</h1><p>' + esc(d) + '. ' + (n ? n + (n === 1 ? ' thing waits' : ' things wait') + ' for you: ' + (function (P0) { return P0.length > 1 ? P0.slice(0, -1).join(', ') + ' and ' + P0[P0.length - 1] : P0[0]; })([qn0 ? '1 question' : '', dr ? dr + (dr === 1 ? ' draft' : ' drafts') : '', L.length ? L.length + (L.length === 1 ? ' step' : ' steps') : ''].filter(Boolean)) + '. Start at the top.' : 'Nothing waits for you today.') + '</p></div>';
  }
  function vToday() {
    var nx = nextUp(), q = queue();
    return hello() + '<div class="cols"><div>' + vNext(nx) + (nx && nx.ap ? '' : q.mine ? apRow(q.mine) : '')
      + legend() + vSteps(false, nx && nx.step ? nx.step.k.id : null) + '</div><div>' + vGoal() + vProjNeed() + vWeek() + '</div></div>';
  }
  function vProjects() {
    var A = projAll().sort(function (a, b) { return (need(b) - need(a)) || byOrder(a, b); }), h = '<div class="hello"><h1>Projects</h1><p>Your steps first. Tap a project for where it stands.</p></div>' + vNext(nextUp()) + legend();
    GRP.forEach(function (g) {
      var L = A.filter(function (p) { var gg = grp(p) === 'active' && oldUp(p) && !you(p) ? 'check' : grp(p); return gg === g[0] && ((gg !== 'active' && gg !== 'check') || !p.hidden || S.more['hid']); });
      if (!L.length) return;
      var fold = g[0] !== 'active' && g[0] !== 'waiting' && g[0] !== 'check', open = !fold || S.more['g:' + g[0]];
      h += '<div class="grp">' + esc(g[1]) + ' · ' + L.length + '</div>' + (open ? '<ul class="list">' + L.map(function (p) { return projRow(p, 'pj'); }).join('') + '</ul>' : '')
        + (fold ? '<button type="button" class="more" data-x="more" data-id="g:' + g[0] + '">' + (open ? 'Hide' : 'Show ' + L.length) + '</button>' : '');
    });
    return h;
  }
  function msgState(m) {
    var real = String(m.reply || '').split('\n').map(function (l) { return l.replace(/^\d{1,2}:\d{2}\s*[—-]\s*/, '').trim(); }).filter(function (l) { return l && !/picks this up within the hour/i.test(l); });
    var lw = real[real.length - 1] || '';
    if (lw && /\b(waits? for your (ok|answer|pick)|(back )?in your approvals|your approvals)\b/i.test(lw) && queue().mine) return { c: 'you', w: 'Waits for your OK', last: lw, at: t(m.extra && m.extra.answered_at), ok: 1 };
    if (m.status === 'done') return { c: 'done', w: 'Done', last: real[real.length - 1] || '', at: t(m.extra && m.extra.answered_at) };
    if (real.length) { var lq = real[real.length - 1]; return /\?|\b(your (answer|pick|ok|call|decision)|tap one|pick one|choose|which do you|can you|could you|please (send|tell|confirm|pick|check))\b/i.test(lq) ? { c: 'you', w: 'Your answer', last: lq } : { c: 'ans', w: 'Team answered', last: lq, at: t(m.extra && m.extra.answered_at) }; }
    return { c: 'act', w: 'Received', last: '' };
  }
  function msgBtn(m, st) {   /* a message about a draft or step opens it; a reply that points to your approvals opens them */
    var tg = m.approval_id ? target('https://3shamrocks.com/j8/review/?id=' + encodeURIComponent(m.approval_id), m.p) : null;
    if (!tg && m.task_id) { var k = safe(function () { return J().tasks.get(m.task_id); }, null); tg = k && target(k.link, k.project_id, k.link_text); }
    if (!tg && /\b(approvals?|drafts?)\b/i.test(st.last || '') && queue().mine) tg = { href: '../review/?embed=1', pop: true, label: 'Open your approvals' };
    return tg ? '<div class="acts">' + openBtn(tg, st.c === 'you' ? 'Your approvals' : cut(m.text, 60), st.c === 'you' && !st.ok ? 'pri' : '') + '</div>' : '';   /* 21.21.0: drafts that wait for your OK share the one main button at the top */
  }
  function wcut(x, n) { x = clean(x).replace(/\s+/g, ' '); return x.length > n ? x.slice(0, n).replace(/[\s,.;:!?]+\S*$/, '') + '\u2026' : x; }
  function vTalk() {
    var u = safe(function () { return J().auth.user(); }, null), L = (safe(function () { return J().inbox.list(); }, []) || []).filter(function (m) { return m.author && (!u || !u.id || m.author === u.id); }).slice(0, S.more.msgs ? 60 : 12);
    L = L.filter(function (m) { return msgState(m).c === 'you'; }).concat(L.filter(function (m) { return msgState(m).c !== 'you'; }));   /* 21.19.0: what waits for you comes first */
    var wy = L.filter(function (m) { return msgState(m).ok; }).length;
    var P = projAll().filter(function (p) { return grp(p) === 'active' && !p.hidden; }).sort(byOrder);
    var h = '<div class="hello"><h1>Talk to the team</h1><p>Write anything. The team answers here, usually within the hour.</p></div>'
      + (wy && queue().mine ? '<section class="sec"><div class="nx you"><span class="who">Waits for you</span><p dir="auto">' + (queue().mine === 1 ? '1 draft waits for your OK.' : queue().mine + ' drafts wait for your OK.') + ' The answers below say what changed.' + '</p><div class="acts">' + openBtn({ href: '../review/?embed=1', pop: true, label: 'Open your approvals' }, 'Your approvals', 'pri') + '</div></div></section>' : '')
      + '<section class="sec"><form class="ask" id="ask"><textarea name="t" placeholder="What do you need?" aria-label="Your message" dir="auto"></textarea><div class="ft"><select name="p" aria-label="About">'
      + '<option value="p-general">General</option>' + P.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(short(p.name)) + '</option>'; }).join('')
      + '</select><button class="btn pri" type="submit">' + icon('send') + 'Send</button></div></form></section>'
      + '<section class="sec"><h2>Your messages</h2><p class="key" aria-label="Colour key"><span><i class="dot you"></i>Waits for you</span><span><i class="dot act"></i>Received, the team has it</span><span><i class="dot ans"></i>Team answered</span><span><i class="dot done"></i>Done</span></p>' + (L.length ? '<ul class="list">' + L.map(function (m) {
        var st = msgState(m), key = 'm:' + m.id, op = !!S.open[key];
        return '<li><button type="button" class="row" data-x="open" data-id="' + esc(key) + '" aria-expanded="' + op + '"><span class="dot ' + st.c + '"></span><span class="ttl" dir="auto">' + (st.last ? '' : 'You: ') + esc((st.last ? clean(st.last) : clean(m.text)).replace(/\s+/g, ' '))
          + '</span>' + (st.last ? '<span class="yw" dir="auto">You, ' + esc(hhmm(t(m.at))) + ': ' + esc(clean(m.text).replace(/\s+/g, ' ')) + '</span>' : '') + '<span class="dt">' + esc(hhmm(t(m.at))) + '</span><span class="chip ' + st.c + '">' + st.w + '</span>' + chev() + '</button>'
          + (op ? '<div class="det" dir="auto">' + (st.last ? '' : '<p>The team has it.</p>') + '<p>' + esc(projName(m.p)) + '</p>' + msgBtn(m, st) + (m.task_id ? notes('t:' + m.task_id, 'Reply to the team', 'Reply') : notes('p:' + (m.p || 'p-general'), 'Reply to the team', 'Reply')) + '</div>' : '') + '</li>';
      }).join('') + '</ul><button type="button" class="more" data-x="more" data-id="msgs">' + (S.more.msgs ? 'Show fewer' : 'Show older') + '</button>' : '<p class="calm">No messages yet.</p>') + '</section>';
    return h;
  }
  function health(sum, ts) {   /* 21.2.0: a plain status from the helper's own colour mark */
    var x = String(sum || '');
    if (/\u{1F534}|❌/u.test(x)) return { c: 'late', w: 'Problem found' };
    if (/\u{1F7E0}|\u{1F7E1}/u.test(x)) return { c: 'chk', w: 'Note for the team' };
    if (/\u{1F7E2}|✅/u.test(x)) return { c: 'done', w: 'All fine' };
    return { c: 'done', w: 'Worked ' + hhmm(ts) };
  }
  function tellBox() {   /* the box first, labelled Send; only your newest note under it, older ones on request */
    var N = mine('p:p-general', S.more.tn ? 20 : 1).reverse().filter(function (m) { return S.more.tn || Date.now() - t(m.at) < 7 * 864e5; });
    return '<form class="note tell" data-k="p:p-general"><textarea name="t" placeholder="For example: stop the holiday desk, or check messages twice a day" aria-label="Tell the team what to change" rows="2"></textarea><button class="btn pri" type="submit">' + icon('send') + 'Send</button></form>'
      + (N.length ? '<ul class="mine">' + N.map(function (m) { var st = msgState(m);
          return '<li dir="auto"><span class="w">You, ' + esc(hhmm(t(m.at))) + '</span>' + esc(cut(m.text, 160)) + '<span class="a ' + st.c + '">' + (st.last ? 'Team: ' + esc(cut(st.last, 160)) : 'Saved. The team usually answers within the hour.') + '</span></li>'; }).join('') + '</ul>'
          + '<button type="button" class="more" data-x="more" data-id="tn">' + (S.more.tn ? 'Show only the newest' : 'Show older notes') + '</button>' : mine('p:p-general', 1).length ? '<p class="calm">No notes from the last 7 days.</p><button type="button" class="more" data-x="more" data-id="tn">Show older notes</button>' : '');
  }
  var RN = { sender: 'Sends approved posts and emails', 'mac-sender': 'Sends approved posts and emails' }, RN2 = { builder: 'Builds J8NIX', 'rating-panel': 'Rates J8NIX screens', 'task-replies': 'Answers your notes on steps', focus: 'Moves your projects forward every day', 'income-hunter': 'Applies for jobs for you, 3 a day', 'client-hunter': 'Finds councils for SH✡MER Command', 'reply-desk': 'Answers replies to your emails', 'holiday-desk': 'Plans holiday posts', 'comment-desk': 'Answers your comments on drafts', inbox: 'Checks your messages', 'learn-study': 'Learns from your decisions', health: 'Checks that everything runs', 'ai-answers': 'Checks how AI tools describe you', backup: 'Backs up your data every week', 'inbox-keeper': 'Cleans your inboxes', 'startup-hunter': 'Finds startups for the accessibility check', 'agency-hunter': 'Finds web studios to work with', 'email-sender': 'Sends emails', 'a11y-prospector': 'Finds shops for the accessibility check', 'social-desk': 'Writes social posts' };
  function rname(r) { if (RN2[r.arm] || RN2[r.id]) return RN2[r.arm] || RN2[r.id]; var n = clean(r.name || r.arm); return RN[r.arm] && /^(send|sender)$/i.test(n) ? RN[r.arm] : /^send$/i.test(n) ? 'Sends approved posts and emails' : n; }
  function davePick(arm) { return (safe(function () { return J().tasks.list(); }, []) || []).filter(function (k) { return k.status === 'open' && String(k.owner || '').toLowerCase() === 'dave' && k.extra && k.extra.ask && String(k.extra.routine || '').toLowerCase() === String(arm || '').toLowerCase(); })[0] || null; }
  function teamFix(arm) { return (safe(function () { return J().tasks.list(); }, []) || []).filter(function (k) { return k.status === 'open' && k.extra && String(k.extra.fix_routine || '').toLowerCase() === String(arm || '').toLowerCase(); })[0] || null; }
  function teamCheck(arm) { var a0 = String(arm || '').toLowerCase(); return (safe(function () { return J().tasks.list(); }, []) || []).filter(function (k) { return k.status === 'open' && k.extra && Array.isArray(k.extra.check_routines) && k.extra.check_routines.some(function (x) { return String(x).toLowerCase() === a0; }); })[0] || null; }
  function vTeam() {
    var R = safe(function () { return J().routines.list(); }, []) || [], last = safe(function () { return J().runs.lastByArm(); }, {}) || {};
    var on = R.filter(function (r) { return r.enabled !== false; }), offN = R.length - on.length;
    var idle = on.filter(function (r) { var run = last[r.arm], ts = run ? t(run.ended || run.started || run.updated_at) : NaN; return !isNaN(ts) && Date.now() - ts > 2 * 864e5; }).length;
    var never = on.filter(function (r) { var run = last[r.arm]; return !run || isNaN(t(run.ended || run.started || run.updated_at)); }).length;
    var bad = on.filter(function (r) { var run = last[r.arm], ts = run ? t(run.ended || run.started || run.updated_at) : NaN; return !isNaN(ts) && Date.now() - ts <= 2 * 864e5 && health(run.summary, ts).c === 'late'; });
    var mineBad = bad.filter(function (r) { return !teamFix(r.arm) && !teamFix(r.id); }), fixed = bad.filter(function (r) { return teamFix(r.arm) || teamFix(r.id); });
    var pickR = bad.filter(function (r) { return davePick(r.arm) || davePick(r.id); })[0], pk = pickR && (davePick(pickR.arm) || davePick(pickR.id)), fx = pickR && (teamFix(pickR.arm) || teamFix(pickR.id));
    var top = pk ? '<div class="nx you"><span class="who">Your step</span><div class="det">' + stepBody(pk, null).replace(/<p class="meta">[^<]*<\/p>/, '').replace('<p class="q" dir="auto">', '<p class="q" dir="auto"><b>').replace(/(<p class="q" dir="auto"><b>[^<]*)<\/p>/, '$1</b></p>') + '</div><small>' + esc((/backup/i.test(pickR.arm + ' ' + pickR.id) ? 'Your weekly safe copy starts once you pick.' : rname(pickR) + ' starts once you pick.') + (fx ? ' The team sets it up' + (fx.due ? ' by ' + dShort(t(fx.due)) : '') + '.' : '')) + '</small>' + notes('t:' + pk.id, 'Something else? Tell the team.', 'Something else? Tell the team') + '</div>'
      : mineBad.length ? '<div class="nx you"><span class="who">Your step</span><p dir="auto">' + esc(mineBad.length === 1 ? rname(mineBad[0]) + ' found a problem, and nobody is fixing it yet.' : mineBad.length + ' helpers found a problem, and nobody is fixing them yet.') + '</p><div class="acts">' + (S.typed['r:' + mineBad[0].id] ? '<p class="calm">Sent. The team fixes it.</p>' : '<button type="button" class="btn pri" data-x="fix" data-id="r:' + esc(mineBad[0].id) + '" data-n="' + esc(rname(mineBad[0])) + '">' + icon('talk') + 'Ask the team to fix it</button>') + '</div></div>'
      : fixed.length ? '<div class="nx team"><span class="who">Team on it</span><p dir="auto">' + esc(fixed.map(function (r) { var k = teamFix(r.arm) || teamFix(r.id); return clean(k.title) + (k.due ? ', by ' + dShort(t(k.due)) : ''); }).join('. ')) + '.</p><small>Nothing needed from you.</small>' + (function () { var k0 = teamFix(fixed[0].arm) || teamFix(fixed[0].id); return notes('t:' + k0.id, 'Note to the team about this fix', 'Write to the team about this fix'); })() + '</div>'
      : '<div class="nx team"><span class="who">Nothing needs you here</span><p dir="auto">Every helper reports to the team. Tap one to see its last run or write about it.</p></div>';
    if (!mineBad.length && !pk) { var qn = queue().mine; if (qn) top += '<div class="tnext"><h2>Your next step</h2>' + heroAp(qn) + '</div>'; }
    var rank = { you: 0, late: 1, chk: 2, done: 3, wait: 4, off: 5 };
    var rows = R.map(function (r) {
      var run = last[r.arm], ts = run ? t(run.ended || run.started || run.updated_at) : NaN, off = r.enabled === false;
      var quiet = !off && (isNaN(ts) || Date.now() - ts > 2 * 864e5), h = off ? { c: 'off', w: 'Off' } : quiet ? (isNaN(ts) ? { c: 'wait', w: 'Not started yet' } : { c: 'chk', w: 'No run since ' + dShort(ts) + (teamCheck(r.arm) ? ', team checking' : ''), q: 1 }) : health(run && run.summary, ts);
      if (h.c === 'late' && (davePick(r.arm) || davePick(r.id))) h = { c: 'you', w: 'Waits for your pick' };
      else if (h.c === 'late' && (teamFix(r.arm) || teamFix(r.id))) h = { c: 'late', w: 'Being fixed' };
      return { r: r, run: run, ts: ts, h: h };
    }).sort(function (a, b) { return rank[a.h.c] - rank[b.h.c] || (a.r.sort || 99) - (b.r.sort || 99); });
    function row(x) {
      var r = x.r, key = 'r:' + r.id, op = !!S.open[key], why = x.run && x.run.summary ? clean(cut(x.run.summary, 220)) : '';
      var dc = x.h.c === 'chk' ? '' : x.h.c === 'off' ? 'wait' : x.h.c;
      return '<li><button type="button" class="row" data-x="open" data-id="' + esc(key) + '" aria-expanded="' + op + '"><span class="dot ' + dc + '"></span><span class="ttl" dir="auto">' + esc(rname(r)) + '</span>'
        + '<span class="chip ' + (x.h.c === 'chk' ? 'off' : x.h.c) + '">' + esc(x.h.w) + '</span>' + chev() + '</button>'
        + (op ? '<div class="det" dir="auto">' + (x.h.c === 'late' && x.h.w !== 'Being fixed' && !S.typed[key] ? '<div class="acts"><button type="button" class="btn pri" data-x="fix" data-id="' + esc(key) + '" data-n="' + esc(rname(r)) + '">' + icon('talk') + 'Ask the team to fix it</button></div>' : '')
          + (why ? '<p><b>Last report, ' + esc(hhmm(x.ts)) + ':</b> ' + esc(why) + '</p>' : r.enabled === false ? '<p>This helper is switched off.</p>' : '<p>It has not run yet.</p>') + notes('r:' + r.id, 'Write to the team about this helper', 'Write to the team about this helper') + '</div>' : '') + '</li>';
    }
    var A = rows.filter(function (x) { return x.h.c !== 'off'; }), O = rows.filter(function (x) { return x.h.c === 'off'; });
    return '<div class="hello"><h1>Your team</h1><p>' + (function () { var c = function (f) { return rows.filter(f).length; }, ok = c(function (x) { return x.h.c === 'done'; }), nt = c(function (x) { return x.h.c === 'chk' && !x.h.q; }), nr = c(function (x) { return x.h.q; }), pb = c(function (x) { return x.h.c === 'late' || x.h.c === 'you'; });
        var yp = c(function (x) { return x.h.c === 'you'; }), rd = c(function (x) { return x.h.c === 'late'; }), rest = never + offN;
        if (yp && !rd) return (yp === 1 ? '1 pick waits for you.' : yp + ' picks wait for you.') + ' Everything else is with the team.';
        return (yp ? yp + (yp === 1 ? ' helper waits' : ' helpers wait') + ' for your pick. ' : '') + (rd ? rd + (rd === 1 ? ' has a problem the team is fixing. ' : ' have a problem the team is fixing. ') : '') + ok + ' all fine' + (nt ? ', ' + nt + ' left a note' : '') + (nr ? ', ' + nr + (nr === 1 ? ' has' : ' have') + ' not run lately' : '') + '.' + (rest ? ' ' + rest + ' not started or off.' : ''); })() + '</p></div>'
      + '<section class="sec">' + top + '</section>'
      + '<p class="key" aria-label="Colour key"><span><i class="dot late"></i>Problem</span><span><i class="dot"></i>Note for the team or not run lately</span><span><i class="dot done"></i>All fine</span><span><i class="dot wait"></i>Not started or off</span></p>' + '<p class="hint">Tap a helper to read its last report or write to the team.</p>'
      + (A.length ? '<ul class="list">' + A.map(row).join('') + '</ul>' : '<p class="calm">No helpers yet.</p>')
      + (O.length ? '<div class="grp">Off · ' + O.length + '</div>' + (S.more.toff ? '<ul class="list">' + O.map(row).join('') + '</ul>' : '') + '<button type="button" class="more" data-x="more" data-id="toff">' + (S.more.toff ? 'Hide' : 'Show ' + O.length) + '</button>' : '')
      ;
  }

  /* ---------- 22.0.0 (14 Dec 2026, Dave Markovich: "users must have a clear, easy to follow, visually stunning ... dashboard of progress
     to show users where they are in the process of things"): Progress is the home. One board, every project on its stage track,
     how long since it really moved (worked out from the data: a step done, a message sent, a team run that moved it),
     who it waits on, and this week's sending. Tap a project for the full story and your step. Nothing typed in by hand is shown
     as progress; an empty value says so. ---------- */
  var DAY = 864e5;
  /* last 7 days, worked out from the drafts themselves: sent = sent_at in the window; answers = a real person wrote back in the window
     (auto-replies and bounces left out); interested = the answer was a reply or interest. j8_funnel is not used here: its 7-day
     window counts by the day a draft was written, not the day it was sent. */
  var WK = { t: 0, v: null };
  function week() {
    if (Date.now() - WK.t < 3e4 && WK.v) return WK.v;
    var L = safe(function () { return J().approvals.list(); }, null); if (!L) return null;
    var from = Date.now() - 7 * DAY, o = {};
    L.forEach(function (a) {
      if (a.status !== 'sent') return; var k = a.product || '', x = o[k] || (o[k] = { sent: 0, ans: 0, warm: 0 }), ex = a.extra || {}, r = t(ex.replied_at);
      if (t(a.sent_at) >= from) x.sent++;
      if (r >= from && !/^(auto|bounced)$/.test(String(ex.outcome || ''))) { x.ans++; if (/^(reply|interest)$/.test(String(ex.outcome || ''))) x.warm++; }
    });
    WK = { t: Date.now(), v: o }; return o;
  }
  function flow(id) {   /* id null = whole studio; null when the drafts could not be read */
    var W = week(); if (!W) return null; var o = { sent: 0, ans: 0, warm: 0 };
    Object.keys(W).forEach(function (k) { if (id && k !== id) return; o.sent += W[k].sent; o.ans += W[k].ans; o.warm += W[k].warm; });
    return o;
  }
  function flowTxt(f) { return f.ans + (f.ans === 1 ? ' answer' : ' answers') + ', ' + f.warm + ' interested'; }
  var MV = {};
  function moved(p) { if (!MV[p.id]) MV[p.id] = moved0(p); return MV[p.id]; }
  function moved0(p) {   /* the last real move: newest of a step done, a message sent, a team run that moved it. Lead cards are left out: the daily
     due-date check rewrites them every morning, which is not progress. */
    var best = { ts: NaN, what: '', label: '' };
    function take(ts, what, label) { if (!isNaN(ts) && ts <= Date.now() + 6e4 && (isNaN(best.ts) || ts > best.ts)) best = { ts: ts, what: what, label: label || '' }; }
    tasksL().forEach(function (k) { if (k.project_id === p.id && k.status === 'done') take(t(k.done_at), 'step done', tShow(k).replace(/\?\s*$/, '')); });
    var ld = (p.extra || {}).last_done; if (ld && ld.at) take(t(ld.at), 'last done', clean(ld.what || ''));   /* 24.3.0: the newest real step, kept up to date from the chat and channel records */
    memo('apL', function () { return safe(function () { return J().approvals.list(); }, []) || []; }).forEach(function (a) { if (a.product === p.id && a.status === 'sent') take(t(a.sent_at), 'message sent', a.kind === 'post' ? 'Post published' : a.kind === 'application' ? 'Job form sent' : 'Email sent'); });
    memo('runsL', function () { return safe(function () { return J().runs.list(); }, []) || []; }).forEach(function (r) { if (r.moved && (r.project === p.id || (r.projects || []).indexOf(p.id) >= 0)) take(t(r.ended || r.started), 'team moved it', r.name ? 'Team run: ' + clean(r.name) : 'Team moved it'); });
    return best;
  }
  function ago(ts) {
    if (isNaN(ts)) return 'No move recorded';
    var m = Math.max(0, Date.now() - ts), h = Math.floor(m / 36e5), d = Math.floor(m / DAY);
    return h < 1 ? 'Moved just now' : h < 24 ? 'Moved ' + h + 'h ago' : d === 1 ? 'Moved yesterday' : 'Moved ' + d + ' days ago';
  }
  function pace(p, mv) {   /* sky = moving (2 days), indigo = slow (3 to 6), red = stuck (7+ or never) */
    if (grp(p) !== 'active') return 'wait';
    var d = isNaN(mv.ts) ? 99 : Math.floor((Date.now() - mv.ts) / DAY); return d <= 2 ? 'go' : d < 7 ? 'slow' : 'stuck';   /* same whole days as the words */
  }
  function waits(p) {
    var a = mineAp(p.id).length, s = steps().filter(function (x) { return x.k.project_id === p.id; }).length, n = a + s;   /* the same drafts and steps the total counts */
    if (n || you(p) || (grp(p) === 'active' && !stale(p) && asks(p))) return { c: 'you', w: 'You', n: n, a: a, s: s };
    if (grp(p) === 'waiting') return { c: 'out', w: 'Outside answer' };
    if (grp(p) === 'active') return { c: 'team', w: 'Team' };
    return { c: 'off', w: frozen(p) ? 'Frozen' : grp(p) === 'done' ? 'Done' : 'Paused' };
  }
  function work(p) {   /* steps done of all steps in this project (dropped steps left out) */
    var L = (safe(function () { return J().tasks.list(); }, []) || []).filter(function (k) { return k.project_id === p.id; });
    return { done: L.filter(function (k) { return k.status === 'done'; }).length, all: L.length };
  }
  function STN() { return safe(function () { return stg({ stage: 1 }).ST; }, ['Idea', 'Building', 'Ready to test', 'Testing with users', 'Selling', 'Paying customers']); }
  function trackHtml(p) {
    var g = stg(p), ST = g ? g.ST : STN(), o = '';
    for (var j = 0; j < ST.length; j++) o += '<i class="' + (!g ? '' : j < g.i ? 'on' : j === g.i ? 'now' : '') + '"></i>';
    return '<span class="trk"><span class="bars" aria-hidden="true" style="grid-template-columns:repeat(' + ST.length + ',1fr)">' + o + '</span><span class="sl">' + esc(g ? (g.i + 1) + ' of ' + g.N + ': ' + g.ST[g.i] : 'Not started') + '</span></span>';
  }
  function boardRow(p) {
    var key = 'pg:' + p.id, op = !!S.open[key], mv = moved(p), pc = pace(p, mv), w = waits(p), g = stg(p), ph = nothing(p.next) ? '' : first(p.next);
    var det = op ? boardDet(p, mv, g) : '';
    return '<li class="brow ' + pc + (op ? ' open' : '') + '"><button type="button" class="bline" data-x="open" data-id="' + esc(key) + '" aria-expanded="' + op + '">'
      + '<span class="bn"><span class="pdot"></span><span class="nm" dir="auto">' + esc(short(p.name)) + '</span>' + (ph ? '<span class="ph" dir="auto">' + esc(cut(ph, 70)) + '</span>' : '') + '</span>'
      + trackHtml(p)
      + '<span class="mv">' + esc(grp(p) === 'active' ? ago(mv.ts) : 'Last update ' + (upd(p) || 'not recorded')) + '</span>'
      + '<span class="wo ' + w.c + '">' + (w.c === 'you' ? (w.n ? 'You (' + w.n + ')' : 'You') : esc(w.w)) + '</span>' + chev() + '</button>' + det + '</li>';
  }
  function boardDet(p, mv, g) {   /* 23.2.0: the opened project, shared by the board and the home's Projects */
    var det = '';
    {
      var wk = work(p), f = flow(p.id), full;
      S.open['pgx:' + p.id] = true; full = projRow(p, 'pgx'); delete S.open['pgx:' + p.id];
      var inner = (/<div class="det"[\s\S]*<\/div><\/li>$/.exec(full) || [''])[0].replace(/<\/li>$/, '').replace(stageLine(p), '')
      inner = inner.replace(/\s*\((?:batch|group)\s+[a-z0-9]+(?:-[a-z0-9]+)+\)/gi, '').replace(/\b(batch|group)\s+[a-z0-9]*\d[a-z0-9]*(?:-[a-z0-9]+)+\b/gi, '$1');   /* 23.2.0: no internal ids on screen */
      det = '<div class="drill">'
        + '<div class="facts">'
        + '<div><span>Stage</span><b>' + (g ? (g.i + 1) + ' of ' + g.N + ', ' + esc(g.ST[g.i]) : 'Not set') + '</b>' + (g && g.i < g.N - 1 ? '<small>Next: ' + esc(g.ST[g.i + 1]) + '</small>' : '') + '</div>'
        + '<div><span>Steps done</span><b>' + (wk.all ? wk.done + ' of ' + wk.all : 'None listed') + '</b>' + (wk.all ? '<em class="mini"><i style="width:' + Math.round(wk.done / wk.all * 100) + '%"></i></em>' : '') + '</div>'
        + '<div><span>Last real move</span><b>' + (isNaN(mv.ts) ? 'None recorded' : esc(dShort(mv.ts))) + '</b>' + (mv.what ? '<small>' + esc(mv.what) + '</small>' : '') + '</div>'
        + '<div><span>Last 7 days</span><b>' + (!f ? 'Not available' : f.sent ? f.sent + ' sent' : 'Nothing sent') + '</b>' + (f && (f.sent || f.ans) ? '<small>' + flowTxt(f) + '</small>' : '') + '</div>'
        + '</div>' + inner + '</div>';
    }
    return det;
  }

  /* ---------- 22.2.0 (17 Dec 2026, Dave Markovich: "I have no "lead" follow up, I'm blind to all processes and need to know what's happening,
     for what project where what why how when"): two lists on Progress, above the board.
     Your decisions: every step that waits on you, most money first (task extra.money_rank, then due date), each with its link and minutes.
     Leads: every open deal (j8_deals, lost and paid left out): who, where it stands, the next step, who it waits on and when. Read live. ---------- */
  var DST = { reply: 'Answered', demo_booked: 'Meeting set', demo_done: 'Met', proposal: 'Offer sent', procurement: 'Deciding', paid: 'Paid' };
  function decisions() {   /* 22.2.1: the open question (qAsk) is kept out of steps(); put it back here so every decision shows */
    var L = steps().slice(), qa = qAsk();
    if (qa) { var dq = t(qa.due), eod = t(day(Date.now())), lt = !isNaN(dq) && dq < eod - 864e5 + 1, od = lt && dq < eod - 7 * 864e5; L.push({ k: qa, d: dq, late: lt && !od, old: od, today: !isNaN(dq) && day(dq) === day(Date.now()), w: 0 }); }
    return L.sort(function (a, b) {
      var ra = Number((a.k.extra || {}).money_rank), rb = Number((b.k.extra || {}).money_rank);
      ra = isNaN(ra) ? 999 : ra; rb = isNaN(rb) ? 999 : rb; return ra - rb || (isNaN(a.d) ? 1 : isNaN(b.d) ? -1 : a.d - b.d);
    });
  }
  function vDecisions() {
    var L = decisions(); if (!L.length) return '';
    var mins = L.reduce(function (n, x) { return n + (Number(x.k.minutes) || 0); }, 0);
    return '<section class="sec"><h2>Your decisions, most money first <span class="c">' + L.length + '</span></h2>'
      + '<p class="sum">' + (mins ? 'About ' + mins + ' minutes in all. ' : '') + 'Tap one to see it and act.</p>'
      + '<ul class="list">' + L.map(function (x) { return stepRow(x, 'dc'); }).join('') + '</ul></section>';
  }
  function leadWho(d) { if (window.J8MASK) return clean((d.extra || {}).plain || 'A lead'); var b = d.brief || {}, x = d.extra || {}; return clean(x.name || [b.who, b.org].filter(Boolean).join(', ') || 'Lead'); }
function leadRow(d) {   /* 23.1.0: shared by the old Leads list and Leads moving */
    var key = 'ld:' + d.id, op = !!S.open[key], x = d.extra || {}, due = t(d.next_due_at), late = !isNaN(due) && due < Date.now() - 36e5;
    var w = x.waits === 'you' ? ['you', late ? 'Yours since' : 'Yours by'] : x.waits === 'team' ? ['team', 'Team by'] : ['out', 'Check back'];
    var lk = x.link ? target(x.link, d.product, '') : null;
    return '<li><button type="button" class="row" data-x="open" data-id="' + esc(key) + '" aria-expanded="' + op + '"><span class="dot ' + (late ? 'late' : w[0] === 'you' ? 'you' : '') + '"></span><span class="ttl" dir="auto"><bdi dir="auto">' + esc(leadWho(d)) + '</bdi></span>'
      + '<span class="chip ' + (w[0] === 'you' ? (late ? 'yours' : 'by') : 'off') + '">' + (isNaN(due) ? esc(w[0] === 'you' ? 'Yours' : w[0] === 'team' ? 'Team' : 'Waiting on them') : esc(w[1]) + ' ' + esc(dShort(due))) + '</span>' + chev() + '</button>'
      + (op ? '<div class="det" dir="auto"><p><b>Where it stands:</b> ' + esc(DST[d.stage] || d.stage) + '.</p>'
        + (d.next_step ? '<p><b>Next:</b> ' + esc(clean(d.next_step)) + '</p>' : '')
        + (x.why ? '<p><b>Why it matters:</b> ' + esc(clean(x.why)) + '</p>' : '')
        + (lk ? '<div class="acts">' + openBtn(lk, leadWho(d), w[0] === 'you' ? 'pri' : '') + '</div>' : '') + '</div>' : '') + '</li>';
  }

  /* ---------- 23.1.0 (22 Dec 2026, home piece 2): Leads moving. Every stage a lead passes, with its live count; tap a stage to see who is in it.
     Leads that answered and wait on him come first. No money anywhere. Stages and their sources:
     checked, held back = email drafts with extra.no_send (checked against the business's site, waiting for their send day or his tick);
     waiting for your OK = email drafts ready to approve; sent this week = drafts sent in the last 7 days; answered, offer out, clients = j8_deals by stage. */
  var LST = [['ans', 'In follow-up'], ['off', 'Offer out'], ['cli', 'Clients']];   /* 24.2.0: draft and send counts left out, they did not match the mail sent by hand */
  function leadsData() { return memo('leadsD', function () {
    var AL = safe(function () { return J().approvals.list(); }, []) || [];
    var em = AL.filter(function (a) { return (!a.status || a.status === 'pending') && a.kind === 'email' && a.source !== 'j8nix-app'; });
    var D = (safe(function () { return J().deals.list(); }, []) || []).filter(function (d) { return !(d.extra || {}).hide; });
    var by = function (L) { return D.filter(function (d) { return L.indexOf(d.stage) >= 0; }); };
    var f = flow(null);
    return {
      chk: em.filter(function (a) { return (a.extra || {}).no_send; }).length,
      ok: queue0().mine,   /* 23.3.3: the same number as the Approve tab */
      sent: AL.length ? AL.filter(function (a) { return a.status === 'sent' && (a.kind === 'email' || a.kind === 'other') && t(a.sent_at) >= Date.now() - 7 * DAY; }).length : null, f: f,   /* 23.1.1: emails and hand-sent notes to leads, not posts, pages or job forms */
      ans: by(['reply', 'demo_booked', 'demo_done']), off: by(['proposal', 'procurement']), cli: by(['paid']),
      you: D.filter(function (d) { return d.stage !== 'lost' && d.stage !== 'paid' && (d.extra || {}).waits === 'you'; })
    };
  }); }
  function vPipe() {
    var L = leadsData(), n = function (k) { var v = L[k]; return v == null ? null : typeof v === 'number' ? v : v.length; };
    var you = L.you.slice().sort(function (a, b) { var r = function (d) { return d.stage === 'reply' ? 0 : 1; }; return r(a) - r(b) || (t(a.next_due_at) || 0) - (t(b.next_due_at) || 0); });
    var h = '<section class="sec pipe"><h2>Leads moving</h2>';
    h += '<p class="sum">' + (you.length ? you.length + (you.length === 1 ? ' lead waits' : ' leads wait') + ' on you, answers first.' : 'No lead waits on you.') + ' Tap a stage to see who is in it.</p>';
    h += '<ol class="stages">' + LST.map(function (x) {
      var v = n(x[0]), op = !!S.open['lst:' + x[0]];
      return '<li><button type="button" class="stg2' + (op ? ' on' : '') + (x[0] === 'ans' && L.ans.some(function (d) { return (d.extra || {}).waits === 'you'; }) ? ' hot' : '') + '" data-x="open" data-id="lst:' + x[0] + '" aria-expanded="' + op + '"><b>' + (v == null ? '?' : v) + '</b><span>' + x[1] + '</span></button></li>';
    }).join('') + '</ol>';
    LST.forEach(function (x) {
      if (!S.open['lst:' + x[0]]) return;
      var k = x[0], body;
      if (k === 'ok') body = '<p class="calm">' + L.ok + ' drafts are ready for your OK. <a class="lnk" href="../review/?embed=1" data-x="pop" data-t="Your approvals">Open them</a></p>';
      else if (k === 'chk') body = '<p class="calm">' + L.chk + ' emails to new leads are written and checked, and wait for their send day.</p>';
      else if (k === 'sent') body = '<p class="calm">' + (L.sent == null ? 'Not available right now.' : L.sent + ' emails went out in the last 7 days.' + (L.f ? ' Answers to everything sent: ' + flowTxt(L.f) + '.' : '')) + '</p>';
      else body = L[k].length ? '<ul class="list">' + L[k].map(leadRow).join('') + '</ul>' : '<p class="calm">Nobody here yet.</p>';
      h += '<div class="stlist"><h3>' + x[1] + '</h3>' + body + '</div>';
    });
    var anyOpen = LST.some(function (x) { return S.open['lst:' + x[0]]; });
    if (you.length && !anyOpen) h += '<h3 class="wyh">Waiting on you</h3><ul class="list wyou">' + you.map(leadRow).join('') + '</ul>';
    return h + notes('t:rq-1222-home@Leads-moving', 'What should change in Leads moving?', 'Tell me what to change') + '</section>';
  }
  function vLeads() {
    var D = (safe(function () { return J().deals.list(); }, []) || []).filter(function (d) { return d.stage !== 'lost' && d.stage !== 'paid' && !(d.extra || {}).hide; });
    if (!D.length) return '';
    D.sort(function (a, b) { var x = t(a.next_due_at), y = t(b.next_due_at); return (isNaN(x) ? 1 : isNaN(y) ? -1 : x - y); });
    var you = D.filter(function (d) { return (d.extra || {}).waits === 'you'; }).length;
    return '<section class="sec"><h2>Leads <span class="c">' + D.length + '</span></h2>'
      + '<p class="sum">' + (you ? you + ' wait on you. ' : 'None waits on you. ') + 'Soonest step first.</p>'
      + '<ul class="list">' + D.map(leadRow).join('') + '</ul></section>';
  }
  /* 22.3.0 (20 Dec 2026, Dave Markovich: "in j8nix also provide all necessary links and steps to follow, for best, quickest, easiest and fastest processes"):
     "Today, in order" on top of Progress. The list lives in j8_day.plan.order for today, so the team updates it without a new build:
     [{t, line, min, href, label, href2, label2, ap:[draft ids], prod:'p-x', task:'task id', manual:true}]. A step leaves the list by itself
     once its drafts are decided or its task is done; a step with nothing to check gets a Done tap (saved on this phone and told to the team). */
  function todayKey() { try { return new Date().toLocaleDateString('en-CA', { timeZone: TZ }); } catch (e) { return ''; } }
  function tMark(i) { try { return localStorage.getItem('j8today:' + todayKey() + ':' + i) === '1'; } catch (e) { return false; } }
  function orderList() {
    var D = safe(function () { return J().raw('day'); }, {}) || {}, row = D[todayKey()], plan = row && (row.plan || (row.extra && row.extra.plan));
    var L = plan && Array.isArray(plan.order) ? plan.order : [];
    if (!L.length) return [];
    var AP = {}; memo('apL', function () { return safe(function () { return J().approvals.list(); }, []) || []; }).forEach(function (a) { AP[a.id] = a; });
    var open = function (a) { return a && (!a.status || a.status === 'pending'); };
    return L.map(function (x, i) {
      if (!x || !x.t) return null;
      var left = null, done = false;
      if (Array.isArray(x.ap) && x.ap.length) { left = x.ap.filter(function (id) { return open(AP[id]); }).length; done = !left; }
      if (x.prod) { var n = Object.keys(AP).filter(function (k) { var a = AP[k]; return open(a) && a.product === x.prod && a.kind !== 'template'; }).length; left = (left || 0) + n; done = !left; }
      if (x.task) { var tk = safe(function () { return J().tasks.get(x.task); }, null), tOpen = !!tk && (!tk.status || tk.status === 'open'); done = (x.ap || x.prod) ? done && !tOpen : !tOpen; }
      if (x.manual && !x.ap && !x.prod && !x.task) done = tMark(i);
      return done ? null : { x: x, i: i, left: left };
    }).filter(Boolean);
  }
  function oLink(href, label, title, cls) {
    href = String(href || ''); if (!href) return '';
    if (href.charAt(0) === '#') return '<a class="btn go ' + (cls || '') + '" href="' + esc(href) + '">' + icon('open') + '<span>' + esc(label || 'Open') + '</span></a>';
    var tg = target(href, null, label); if (!tg) return '';
    if (label) tg.label = label;
    return openBtn(tg, title, cls);
  }
  function vOrder() {
    var L = orderList(); if (!L.length) return '';
    var mins = L.reduce(function (s, o) { return s + (Number(o.x.min) || 0); }, 0);
    return '<section class="sec today-order"><h2>Today, in order <span class="c">' + L.length + '</span></h2><p class="sub">Most money first' + (mins ? ', about ' + mins + ' minutes in all' : '') + '. Tap a step to see what to do.</p><ol class="list">'
      + L.map(function (o, n) {
        var x = o.x, key = 'to:' + o.i, op = !!S.open[key];
        var chip = o.left != null && o.left > 1 ? '<span class="chip you">' + o.left + ' left</span>' : x.min ? '<span class="chip min">' + esc(x.min) + ' min</span>' : '';
        return '<li><button type="button" class="row" data-x="open" data-id="' + esc(key) + '" aria-expanded="' + op + '"><span class="dot you"></span><span class="ttl" dir="auto">' + (n + 1) + '. ' + esc(clean(x.t)) + '</span>' + chip + chev() + '</button>'
          + (op ? '<div class="det" dir="auto">' + (x.line ? '<p>' + esc(clean(x.line)) + '</p>' : '') + (x.min && o.left != null && o.left > 1 ? '<p class="meta">About ' + esc(x.min) + ' min</p>' : '')
            + '<div class="acts">' + oLink(x.href, x.label, clean(x.t), 'pri') + oLink(x.href2, x.label2, clean(x.t), '')
            + (x.manual && !x.ap && !x.prod && !x.task ? '<button type="button" class="btn txt" data-x="tdone" data-id="' + o.i + '" data-t="' + esc(clean(x.t)) + '">' + icon('ok') + 'Done</button>' : '') + '</div></div>' : '')
          + '</li>';
      }).join('') + '</ol></section>';
  }

  /* ---------- 23.2.0 (22 Dec 2026, home piece 3): Projects. One line per project: its logo, the next step, the stage, the last real thing done,
     and whether it is on time or behind, with the reason. Projects that wait on him come first, then the ones behind. Six lines, the rest one tap away.
     Behind = a step past its due date, or no real move for 7 days or more. No money anywhere. The old board stays on the old Progress screen. */
  var LOGO = { 'p-a11y': 'curb', 'p-listd': 'listd', 'p-shomer': 'shomer', 'p-command': 'shomer', 'p-tnufa': 'shomer', 'p-services': 'studio', 'p-site': 'studio', 'p-gumroad': 'studio', 'p-payments': 'studio', 'p-j8nix': 'j8nix' };
  function logoHtml(p) {
    var f = LOGO[p.id];
    if (f) return '<img class="plogo" src="logos/' + f + '.png?v=1" alt="" width="32" height="32" loading="lazy">';
    var nm = short(p.name), ini = (nm.match(/[A-Za-z\u0590-\u05FF0-9]/) || ['?'])[0].toUpperCase();
    return '<span class="plogo mono" aria-hidden="true">' + esc(ini) + '</span>';
  }
  function apPending(k) {   /* 23.4.8: a team step whose card waits for your OK is not the team being late */
    var x = k.extra || {}, id = x.approval_id || x.approval; if (!id) return false;
    var A = memo('apL', function () { return safe(function () { return J().approvals.list(); }, []) || []; });
    for (var i = 0; i < A.length; i++) if (A[i].id === id) return !A[i].status || A[i].status === 'pending';
    return false;
  }
  function overdue(p) { var now = Date.now(); return tasksL().filter(function (k) {
      if (k.project_id !== p.id || k.status === 'done' || k.status === 'dropped') return false; var d = t(k.due); return !isNaN(d) && d + DAY < now; }); }
  function lateStep(p) {   /* the oldest open step of this project past its due day; steps waiting on your OK, or recorded as done and only needing a tick, are left out */
    var L = overdue(p).filter(function (k) { return !apPending(k) && !/^Looks done/.test((k.extra || {}).check_1223 || ''); });
    L.sort(function (a, b) { return t(a.due) - t(b.due); }); return L[0] || null;
  }
  function onTime(p, mv) {
    var pc = pace(p, mv), ls = lateStep(p), d = isNaN(mv.ts) ? null : Math.floor((Date.now() - mv.ts) / DAY);
    if (grp(p) === 'waiting') return { c: 'out', w: 'Outside answer', why: 'Waits for an answer from outside.' };
    if (!ls) { var wa = overdue(p).filter(apPending); if (wa.length) return { c: 'you', w: 'Waits on your OK', why: wa.length + (wa.length === 1 ? ' card waits' : ' cards wait') + ' for your OK, for example: ' + cut(tShow(wa[0]), 70) }; }
    if (ls) { var dl = Math.max(1, Math.round((Date.parse(ilp(Date.now()).day + 'T12:00:00Z') - Date.parse(String(ls.due).slice(0, 10) + 'T12:00:00Z')) / DAY)); return { c: 'bad', d: dl, w: 'Team catching up', why: 'A team step was planned for ' + dShort(t(ls.due)) + ': ' + cut(tShow(ls), 70) }; }
    if (pc === 'stuck') return { c: 'bad', d: d == null ? 0 : d, w: d == null ? 'No move yet' : 'Quiet ' + d + ' days', why: d == null ? 'No real move recorded yet.' : 'No real move for ' + d + ' days.' };
    if (pc === 'slow') return { c: 'slow', w: 'Quiet ' + d + ' days', why: 'Quiet for ' + d + ' days.' };
    return { c: 'ok', w: 'On time', why: 'Moved in the last 2 days.' };
  }
  var PUSHBTN = false;   /* live copy keeps this false until the 3-a-day alert cap is in the database */
  var HOT = {};   /* 23.4.0: only the 2 projects furthest behind show red; the others behind show amber */
  function mySteps(p) {
    var td = function (k) { var d = t(k.due); return isNaN(d) ? 9e15 : d; };
    return tasksL().filter(function (k) { return k.project_id === p.id && k.status === 'open' && /^dave$/i.test(k.owner || ''); }).sort(function (a, b) { return td(a) - td(b); });
  }
  function nextStep(p) {   /* the next real step: yours first, then the team's oldest open one; the project's own line when none */
    var L = tasksL().filter(function (k) { return k.project_id === p.id && k.status !== 'done' && k.status !== 'dropped'; });
    var Y = mySteps(p); if (Y.length) return { t: tShow(Y[0]).replace(/\?\s*$/, ''), you: true, n: Y.length, k: Y[0] };   /* 23.4.7: a step of yours comes first */
    var ls = lateStep(p); if (ls) return { t: tShow(ls).replace(/\?\s*$/, ''), you: /^dave$/i.test(ls.owner || '') };   /* 23.4.3: the late badge and the Next line name the same step */
    var td = function (k) { var d = t(k.due); return isNaN(d) ? 9e15 : d; };
    L.sort(function (a, b) { return (/^dave$/i.test(b.owner || '') ? 1 : 0) - (/^dave$/i.test(a.owner || '') ? 1 : 0) || td(a) - td(b); });
    return L[0] ? { t: tShow(L[0]).replace(/\?\s*$/, ''), you: /^dave$/i.test(L[0].owner || '') } : { t: nothing(p.next) ? '' : first(p.next), you: false };
  }
  function projLine(p) {
    var key = 'hp:' + p.id, op = !!S.open[key], mv = moved(p), g = stg(p), w = waits(p), ot = onTime(p, mv), ns = nextStep(p), nx = ns.t;
    if (ot.c === 'bad') ot = { c: 'slow', w: ot.w, why: ot.why };
    if (ns.you && ns.k) {   /* 23.4.10: when your step is next, the badge is about your step; the team's lateness stays in the opened line */
      var yd = String(ns.k.due || '').slice(0, 10), td0 = ilp(Date.now()).day, why0 = ot.c === 'bad' || ot.c === 'slow' ? ' The team also has a step behind: ' + ot.why : '';
      ot = !yd ? { c: 'you', w: 'Your step', why: 'Your step is next, with no date set.' + why0 } : yd < td0 ? { c: 'bad', w: (function () { var n = Math.max(1, Math.round((Date.parse(td0 + 'T12:00:00Z') - Date.parse(yd + 'T12:00:00Z')) / DAY)); return 'Yours, ' + n + (n === 1 ? ' day late' : ' days late'); })(), why: 'Your step was due ' + dShort(Date.parse(yd + 'T12:00:00Z')) + '.' + why0 } : { c: 'you', w: yd === td0 ? 'Your step today' : 'Your step ' + dShort(Date.parse(yd + 'T12:00:00Z')), why: 'Your step is next.' + why0 };
    }   /* 23.4.4: red means 2 weeks or more behind, amber less */
    var last = isNaN(mv.ts) ? 'Nothing done yet on record' : 'Done ' + dShort(mv.ts) + ': ' + (mv.label || mv.what);
    return '<li class="pl2 ' + ot.c + (op ? ' open' : '') + '"><button type="button" class="pline" data-x="open" data-id="' + esc(key) + '" aria-expanded="' + op + '">'
      + logoHtml(p)
      + '<span class="pn"><span class="nm" dir="auto">' + esc(short(p.name)) + (nx ? (ns.you ? ' <em class="yb">You next</em>' : ' <em class="yb tm">Team next</em>') : '') + '</span>'
      + '<span class="pnx" dir="auto">' + (nx ? 'Next: ' + esc(cut(nx, 90)) : 'Next step not set') + '</span></span>'
      + '<span class="ps">' + (g ? esc(g.ST[g.i]) + ' <small>' + (g.i + 1) + ' of ' + g.N + '</small>' : 'Stage not set') + '</span>'
      + '<span class="pd" dir="auto" title="' + esc(last) + '">' + esc(cut(last, 90)) + '</span>'
      + '<span class="pt ' + ot.c + '" title="' + esc(ot.why) + '">' + esc(ot.w) + '</span>' + chev() + '</button>'
      + (op ? '<div class="pwhy"><b>' + esc(ot.w) + ':</b> ' + esc(you2(ot.why)) + '</div>' + homeDet(p, mv, g) : '') + '</li>';
  }

  /* 23.2.0: phone reminders reach only devices that turned them on; this line shows on a device that has not */
  function pushLine() {
    var P = safe(function () { return J().push; }, null);
    if (!P || !safe(function () { return P.supported(); }, false)) return '';
    if (S.pushOn === undefined) { S.pushOn = null; P.enabled().then(function (v) { S.pushOn = !!v; if (!v) render(); }, function () { S.pushOn = true; }); return ''; }
    if (S.pushOn !== false) return '';
    return '<p class="pushl"><span>Get a reminder on this phone when a step is yours. At most 3 a day, never at night.</span><button type="button" class="pri2" data-x="push">Turn on reminders</button></p>';
  }

  /* ---------- 23.3.0 (22 Dec 2026, home pieces 4 and 5): J8NIX is doing, and Today and next. Real rows only: helper runs from the run log,
     helper schedules from their saved times, your dated steps, lead steps that wait on you, project milestones. Re-planned steps come from
     duealerts.js (J8DA): when one of your steps slips, it shows the new date and the reason; nothing is sent and no date is written. */
  function ilp(ms) { var o = {}; safe(function () { new Intl.DateTimeFormat('en-GB', { timeZone: TZ, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', day: '2-digit', month: '2-digit', year: 'numeric' }).formatToParts(new Date(ms)).forEach(function (q) { o[q.type] = q.value; }); }, null); return { wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday), h: +o.hour % 24, m: +o.minute, day: o.year + '-' + o.month + '-' + o.day }; }
  function cronList(f, lo, hi) {   /* one cron field: *, a, a-b, a,b, star slash n */
    var out = []; String(f).split(',').forEach(function (x) { var st = 1, m = /^(.*)\/(\d+)$/.exec(x); if (m) { x = m[1]; st = +m[2]; }
      var a = lo, b = hi; if (x !== '*') { var r = /^(\d+)(?:-(\d+))?$/.exec(x); if (!r) return; a = +r[1]; b = r[2] != null ? +r[2] : (m ? hi : a); }
      for (var i = a; i <= b; i += st) out.push(i); }); return out;
  }
  function nextFire(cron, now) {   /* the next run of "CRON_TZ=Asia/Jerusalem M H * * DOW" after now, Israel time; null when it cannot be read */
    var f = String(cron || '').replace(/^CRON_TZ=\S+\s+/, '').trim().split(/\s+/); if (f.length < 5) return null;
    var M = cronList(f[0], 0, 59), H = cronList(f[1], 0, 23), W = cronList(f[4], 0, 6); if (!M.length || !H.length || !W.length) return null;
    var base = Math.floor(now / 36e5) * 36e5;
    for (var k = 0; k < 24 * 8; k++) { var hr = base + k * 36e5, q = ilp(hr); if (H.indexOf(q.h) < 0 || W.indexOf(q.wd) < 0) continue;
      for (var j = 0; j < M.length; j++) { var at = hr + M[j] * 6e4; if (at > now) return at; } }
    return null;
  }
  function whenCap(ms) {   /* Today 23:07, Tomorrow 08:17, Wed 09:41 */
    var q = ilp(ms), td = ilp(Date.now()).day, tm = ilp(Date.now() + DAY).day, hm = String(q.h).padStart(2, '0') + ':' + String(q.m).padStart(2, '0');
    return (q.day === td ? 'Today ' : q.day === tm ? 'Tomorrow ' : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][q.wd] + ' ') + hm;
  }
  function plainRun(arm, x) {   /* 23.3.3: one plain phrase per helper run */
    var s0 = String(x || ''), n = function (re) { var m = re.exec(s0); return m ? +m[1] : null; }, out = [];
    if (/sender/i.test(arm)) { var se = n(/\bsent (\d+)/i), hd = n(/gate refused (\d+)/i), hw = (/hold moved to ([^)]+)\)/i.exec(s0) || [])[1];
      out.push(se === 0 ? 'Sent nothing' : se != null ? 'Sent ' + se + (se === 1 ? ' email' : ' emails') : ''); if (hd) out.push('held ' + hd + (hw ? ' until ' + hw : ' for later')); var rp = n(/replies (\d+)/i); if (rp) out.push(rp + (rp === 1 ? ' reply came in' : ' replies came in')); }
    else if (/health/i.test(arm)) { var up = /sites (\d+)\/(\d+) up/i.exec(s0); if (up) out.push(up[1] === up[2] ? 'All ' + up[2] + ' sites are up' : up[1] + ' of ' + up[2] + ' sites are up'); out.push(/sending ok/i.test(s0) ? 'sending works' : ''); }
    else if (/repl/i.test(arm)) { var an = n(/answered (\d+)/i), hw2 = n(/handed to workers (\d+)/i), q = n(/questions to Dave (\d+)/i); if (an != null) out.push(an ? 'Answered ' + an + (an === 1 ? ' of your notes' : ' of your notes') : 'No new notes from you'); if (hw2) out.push('passed ' + hw2 + ' on to the team'); if (q) out.push(q + (q === 1 ? ' question for you' : ' questions for you')); }
    out = out.filter(Boolean); return out.length ? out.join(', ') + '.' : cut(runTxt(s0).split(/[,.]/)[0], 80) + '.';
  }
  function runTxt(x) { return clean(String(x || '').replace(/[\u{1F300}-\u{1FAFF}]\uFE0F?/gu, '').replace(/\s*\u00B7\s*/g, ', ').replace(/\s+/g, ' ')).replace(/^[,\s]+/, ''); }
  function vDoing() {
    var now = Date.now(), R = safe(function () { return J().routines.list(); }, []) || [], RU = safe(function () { return J().runs.list(); }, []) || [];
    var nm = function (r) { return safe(function () { return rname(r); }, '') || clean(r.name || r.arm || 'A helper'); };
    var nx = R.filter(function (r) { return r.enabled && (r.extra || {}).cron; }).map(function (r) { return { r: r, at: nextFire(r.extra.cron, now) }; }).filter(function (x) { return x.at; }).sort(function (a, b) { return a.at - b.at; }).slice(0, 3);
    var seen = {}, done = RU.filter(function (x) { var tt = t(x.ended || x.started); if (isNaN(tt) || now - tt > DAY || seen[x.arm]) return false; seen[x.arm] = 1; return true; }).slice(0, 4);
    var lastRun = {}; RU.forEach(function (x) { var tt = t(x.ended || x.started); if (x.arm && !isNaN(tt) && !(lastRun[x.arm] > tt)) lastRun[x.arm] = tt; });
    var bad = R.filter(function (r) { var M = (r.extra || {}).missed; return r.enabled && Array.isArray(M) && M.some(function (m) { return !(lastRun[r.arm] > t(m)); }); });   /* 23.3.5: a miss counts only if no run came after it */
    var AN = {}; R.forEach(function (r) { if (r.arm) AN[r.arm] = nm(r); });   /* a helper's plain name, never the team's internal label */
    var failed = RU.filter(function (x) { var tt = t(x.ended || x.started); return x.status === 'failed' && now - tt < DAY; });
    var h = '<section class="sec doing"><h2>J8NIX is doing</h2>';
    if (bad.length || failed.length) h += '<p class="dwarn">' + esc((bad.length ? (bad.length === 1 ? 'One helper did not run on time (' : bad.length + ' helpers did not run on time (') + bad.map(nm).slice(0, 3).join(', ') + ')' : '') + (bad.length && failed.length ? '. ' : '') + (failed.length ? failed.length + (failed.length === 1 ? ' run failed today' : ' runs failed today') : '') + '. The team is checking.') + '</p>';
    h += '<h3>Next runs</h3>' + (nx.length ? '<ul class="dl">' + nx.map(function (x) { return '<li><b>' + esc(whenCap(x.at)) + '</b><span>' + esc(nm(x.r)) + '</span></li>'; }).join('') + '</ul>' : '<p class="calm">No helper runs on a schedule right now.</p>');
    h += '<h3>Done in the last 24 hours</h3>' + (done.length ? '<ul class="dl">' + done.map(function (x) { return '<li><b>' + esc(whenCap(t(x.ended || x.started)).replace(/^Today /, '')) + '</b><span><em>' + esc(AN[x.arm] || clean0(x.arm || 'A helper')) + ':</em> ' + esc(plainRun(x.arm || '', x.summary)) + '</span></li>'; }).join('') + '</ul>' : '<p class="calm">No helper run logged in the last 24 hours.</p>');
    return h + notes('t:rq-1222-home@J8NIX-is-doing', 'What should change in J8NIX is doing?', 'Tell me what to change') + '</section>';
  }
  function vSoon() {
    var now = Date.now(), td = ilp(now).day, end = ilp(now + 7 * DAY).day, items = [];
    var TK = tasksL();
    var mine = TK.filter(function (k) { return k.status === 'open' && /^dave$/i.test(k.owner || '') && /^\d{4}-\d{2}-\d{2}/.test(k.due || ''); });
    /* re-planning: your late steps get a new date and the reason (computed here, nothing written) */
    var rp = { moves: [], lines: [] }, DA = window.J8DA;
    if (DA) rp = safe(function () { return DA.replan(mine.map(function (k) { return { id: k.id, title: tShow(k), due: k.due, owner: 'dave', status: 'open', blocked_by: k.blocked_by || [], extra: k.extra || {} }; }), now); }, rp) || rp;
    var mv = {}; rp.moves.forEach(function (m) { mv[m.id] = m; });
    var WL = waitList().L, inW = {}; WL.forEach(function (w) { inW[w.x.k.id] = 1; });
    var todayN = WL.filter(function (w) { return w.x.today || w.x.late; }).length;   /* 23.4.0: the same rows Waiting for you marks */
    mine.forEach(function (k) { var d = mv[k.id] ? mv[k.id].to : String(k.due).slice(0, 10); if (d <= td || inW[k.id]) return; if (d <= end) items.push({ d: d, w: tShow(k), tag: mv[k.id] ? 'Moved from ' + dShort(t(mv[k.id].from + 'T12:00:00Z')) : 'Your step', you: 1 }); });
    if (false) (safe(function () { return J().deals.list(); }, []) || []).forEach(function (dl) { var x = dl.extra || {}; if (dl.stage === 'lost' || dl.stage === 'paid' || x.hide || x.waits !== 'you') return; var due = t(dl.next_due_at); if (isNaN(due)) return; var d = ilp(due).day; if (d <= td) return; if (d <= end) items.push({ d: d, w: leadWho(dl) + ': ' + cut(clean(dl.next_step || 'next step'), 70), tag: 'Lead', you: 1 }); });
    TK.filter(function (k) { return k.status === 'open' && !/^dave$/i.test(k.owner || '') && /^\d{4}-\d{2}-\d{2}/.test(k.due || ''); }).forEach(function (k) { var d = String(k.due).slice(0, 10); if (d > td && d <= end) items.push({ d: d, w: tShow(k), tag: cut(short(projName(k.project_id)).replace(/^Accessibility checker$/, 'Curb').replace(/^3S design services$/, '3S services'), 16) }); });
    projAll().forEach(function (p) { if (p.hidden || !p.milestone || !p.milestone_at) return; var d = String(p.milestone_at).slice(0, 10); if (d > td && d <= end) items.push({ d: d, w: short(p.name) + ': ' + cut(clean(p.milestone), 70), tag: 'Milestone' }); });
    items.sort(function (a, b) { return a.d.localeCompare(b.d) || (b.you || 0) - (a.you || 0); });
    var lab = function (d) { var tm = ilp(now + DAY).day; return d <= td ? 'Today' : d === tm ? 'Tomorrow' : safe(function () { return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }).format(Date.parse(d + 'T12:00:00Z')); }, d); };
    var all = !!S.more['soon:all'], L = all ? items : items.slice(0, 6), h = '<section class="sec soon"><h2>Today and next</h2>';
    if (rp.lines.length && rp.moves.some(function (m) { return m.to > td; })) h += '<div class="replan"><b>Re-planned:</b> ' + esc(rp.lines.join(' ')) + '</div>';
    h += '<p class="stoday"><b>Today:</b> ' + (todayN ? 'what is due or late is marked in Waiting for you above.' : 'nothing of yours is due.') + '</p>';
    if (!items.length) return h + '<p class="calm">Nothing dated for the next 7 days.</p>' + notes('t:rq-1222-home@Today-and-next', 'What should change in Today and next?', 'Tell me what to change') + '</section>';
    var cur = '';
    h += '<ul class="dl soonl">' + L.map(function (x) { var g = lab(x.d), hd = g !== cur ? (cur = g, '<li class="dh">' + esc(g) + '</li>') : ''; return hd + '<li>' + (x.tag ? '<b class="tg' + (x.you ? ' you' : '') + '">' + esc(x.tag) + '</b>' : '<b class="tg none"></b>') + '<span dir="auto">' + esc(x.w) + '</span></li>'; }).join('') + '</ul>';
    if (items.length > 6) h += '<button type="button" class="more" data-x="more" data-id="soon:all">' + (all ? 'Show fewer' : 'Show all ' + items.length) + '</button>';
    return h + notes('t:rq-1222-home@Today-and-next', 'What should change in Today and next?', 'Tell me what to change') + '</section>';
  }
  function plainP(x) { return you2(String(x || '').replace(/\b[vV]\d{2,4}\b|\b\d+\.\d+\.\d+\b/g, '').replace(/\.{2,}[\d.]*/g, '.').replace(/\s+([,.;])/g, '$1').replace(/\(\s*\)/g, '').replace(/\s{2,}/g, ' ').trim()); }
  function homeDet(p, mv, g) {   /* 23.3.3: the opened project on the home, in plain lines */
    var wk = work(p), st0 = (/^(\d{1,2}\s+[A-Z][a-z]{2})(?:\s+\d{1,2}:\d{2})?:/.exec(clean(p.now || '')) || [])[1], nw = nothing(p.now) ? '' : plainP(noStamp(p.now)), nx = nothing(p.next) ? '' : plainP(p.next);
    if (st0 && st0 !== dShort(Date.now())) nw = nw.replace(/\bToday\b/g, 'That day').replace(/\btoday\b/g, 'that day');
    return '<div class="drill"><div class="facts">'
      + '<div><span>Stage</span><b>' + (g ? (g.i + 1) + ' of ' + g.N + ', ' + esc(g.ST[g.i]) : 'Not set') + '</b>' + (g && g.i < g.N - 1 ? '<small>Next: ' + esc(g.ST[g.i + 1]) + '</small>' : '') + '</div>'
      + '<div><span>Steps done</span><b>' + (wk.all ? wk.done + ' of ' + wk.all : 'None listed') + '</b>' + (wk.all ? '<em class="mini"><i style="width:' + Math.round(wk.done / wk.all * 100) + '%"></i></em>' : '') + '</div>'
      + '</div>'
      + (function () { var Y = mySteps(p); return Y.length ? '<p dir="auto"><b>Your ' + (Y.length === 1 ? 'step' : Y.length + ' steps') + ' here:</b> ' + esc(Y.slice(0, 3).map(function (k) { return cut(tShow(k), 80); }).join('; ')) + (Y.length > 3 ? '; and ' + (Y.length - 3) + ' more in Waiting for you' : '') + '.</p>' : ''; })()
      + (nw ? '<p dir="auto"><b>Where it stands' + (st0 ? ', ' + esc(st0) : '') + ':</b> ' + esc(cut(clean(tidy(nw)), 260)) + '</p>' : '')
      + (nx ? '<p dir="auto"><b>Plan:</b> ' + esc(cut(clean(tidy(nx)), 200)) + '</p>' : '')
      + notes('p:' + p.id, 'What should change on ' + short(p.name) + '?', 'Write to the team about this project') + '</div>';
  }
  function vProjHome() {
    var A = projAll(), act = A.filter(function (p) { return !p.hidden && (grp(p) === 'active' || grp(p) === 'waiting'); });
    var rk = function (p) { var o = onTime(p, moved(p)); return (nextStep(p).you ? 0 : waits(p).c === 'you' ? 2 : 4) + (o.c === 'bad' ? 0 : o.c === 'slow' ? 1 : o.c === 'out' ? 3 : 2); };
    act.sort(function (a, b) { return rk(a) - rk(b) || byOrder(a, b); });
    HOT = {}; act.map(function (p) { return { id: p.id, o: onTime(p, moved(p)) }; }).filter(function (x) { return x.o.c === 'bad'; }).sort(function (a, b) { return (b.o.d || 0) - (a.o.d || 0); }).slice(0, 2).forEach(function (x) { HOT[x.id] = 1; });
    var rest = A.filter(function (p) { return !p.hidden && act.indexOf(p) < 0; });
    var O = act.map(function (p) { return onTime(p, moved(p)).c; }), bad = O.filter(function (c) { return c === 'bad'; }).length, ok = O.filter(function (c) { return c === 'ok'; }).length, yo = O.filter(function (c) { return c === 'you'; }).length;
    var all = !!S.more['hp:all'], L = all ? act : act.slice(0, 6);
    var h = '<section class="sec projs"><h2>Projects <span class="c">' + act.length + '</span></h2>'
      + '<p class="sum">' + [ok ? ok + ' on time' : '', bad ? bad + ' with the team catching up' : '', yo ? yo + ' waiting on your OK' : '', act.length - ok - bad - yo ? (act.length - ok - bad - yo) + ' quiet or waiting outside' : ''].filter(Boolean).join(', ') + '. Projects with a step of yours come first.</p>'
      + '<div class="phead" aria-hidden="true"><span></span><span>Project and next step</span><span>Stage</span><span>Last thing done</span><span>On time?</span><span></span></div>'
      + (L.length ? '<ul class="plist' + (all ? '' : ' cap3') + '">' + L.map(projLine).join('') + '</ul>' : '<p class="calm">No active projects.</p>');
    if (act.length > 6) h += '<button type="button" class="more" data-x="more" data-id="hp:all">' + (all ? 'Show fewer' : 'Show all ' + act.length) + '</button>';
    if (rest.length) {
      var o2 = !!S.more['g:rest'];
      h += '<button type="button" class="more" data-x="more" data-id="g:rest">' + (o2 ? 'Hide paused and finished' : 'Paused, frozen and finished: ' + rest.length) + '</button>'
        + (o2 ? '<ul class="list">' + rest.sort(byOrder).map(function (p) { return projRow(p, 'pr'); }).join('') + '</ul>' : '');
    }
    return h + notes('t:rq-1222-home@Projects', 'What should change in Projects?', 'Tell me what to change') + '</section>';
  }
  function vBoard() {   /* 23.0.0: the board, shared by the new home and the old Progress screen */
    var A = projAll(), act = A.filter(function (p) { return !p.hidden && (grp(p) === 'active' || grp(p) === 'waiting'); }).sort(function (a, b) { return (need(b) - need(a)) || byOrder(a, b); });
    var rest = A.filter(function (p) { return !p.hidden && act.indexOf(p) < 0; });
    var P = act.map(function (p) { return pace(p, moved(p)); }), go = P.filter(function (x) { return x === 'go'; }).length, slow = P.filter(function (x) { return x === 'slow'; }).length, stuck = P.filter(function (x) { return x === 'stuck'; }).length;
    var h = '';
    h += '<section class="sec board"><h2>Where every project stands <span class="c">' + act.length + '</span></h2>'
      + '<p class="sum">' + [go ? go + ' moving' : '', slow ? slow + ' slow' : '', stuck ? stuck + ' stuck' : ''].filter(Boolean).join(', ') + '</p>'
      + '<div class="bhead" aria-hidden="true"><span>Project</span><span>Stage</span><span>Last move</span><span>Waits on</span><span></span></div>'
      + (act.length ? '<ul class="blist">' + act.map(boardRow).join('') + '</ul>' : '<p class="calm">No active projects.</p>')
      + '<p class="bkey">' + [['go', 'Moved in the last 2 days', go], ['slow', 'Quiet 3 to 6 days', slow], ['stuck', 'Quiet a week or more', stuck], ['wait', 'Waiting for an outside answer', P.filter(function (x) { return x === 'wait'; }).length]].filter(function (k) { return k[2]; }).map(function (k) { return '<span class="brow ' + k[0] + '"><i class="pdot"></i>' + k[1] + '</span>'; }).join('') + '</p>';
    if (rest.length) {
      var o2 = !!S.more['g:rest'];
      h += '<button type="button" class="more" data-x="more" data-id="g:rest">' + (o2 ? 'Hide paused and finished' : 'Paused, frozen and finished: ' + rest.length) + '</button>'
        + (o2 ? '<ul class="list">' + rest.sort(byOrder).map(function (p) { return projRow(p, 'pr'); }).join('') + '</ul>' : '');
    }
    h += '</section>';
    return h;
  }
  function vProgress() {
    MV = {}; WK.t = 0;
    var A = projAll(), act = A.filter(function (p) { return !p.hidden && (grp(p) === 'active' || grp(p) === 'waiting'); }).sort(function (a, b) { return (need(b) - need(a)) || byOrder(a, b); });
    var rest = A.filter(function (p) { return !p.hidden && act.indexOf(p) < 0; });   /* hidden projects stay hidden, as on Projects */
    var P = act.map(function (p) { return pace(p, moved(p)); }), go = P.filter(function (x) { return x === 'go'; }).length, slow = P.filter(function (x) { return x === 'slow'; }).length, stuck = P.filter(function (x) { return x === 'stuck'; }).length;
    var q = queue(), mine = steps().length, waitN = q.mine + mine + (qAsk() ? 1 : 0);
    var d = safe(function () { return new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ }); }, '');
    var hr = Number(safe(function () { return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', hour12: false, timeZone: TZ }); }, '12'));
    var h = '<div class="hello"><h1>' + (hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening') + ', Dave</h1><p>' + esc(d) + '</p></div>';
    h += vOrder();   /* 22.3.0: today's steps in order, on top */
    /* pulse: three plain facts, each one tap from its detail */
    var m = safe(function () { return J().money.summary(); }, null), b = m && m.booked_ils != null ? Number(m.booked_ils) : null, f = flow(null);
    h += '<div class="pulse">'
      + '<div class="pm"><span class="pl">Money collected</span>' + (b == null ? '<b>Not recorded</b>' : '<b>' + ils(b) + '</b><small>of ' + ils(GOAL) + '</small>'
        + '<span class="rail" role="img" aria-label="' + ils(b) + ' of ' + ils(GOAL) + '"><i style="width:' + Math.max(0.6, Math.min(100, b / GOAL * 100)).toFixed(2) + '%"></i>' + MILES.map(function (x) { return '<u style="left:' + (x / GOAL * 100) + '%"' + (b >= x ? ' class="hit"' : '') + '><span>' + (x >= 1000 ? (x / 1000) + 'k' : x) + '</span></u>'; }).join('') + '</span>') + '</div>'
      + '<a class="pw' + (waitN ? ' you' : '') + '" href="../review/?embed=1" data-x="pop" data-t="Your approvals"><span class="pl">Waits for you</span><b>' + waitN + '</b><small>' + (waitN ? [q.mine ? q.mine + (q.mine === 1 ? ' draft' : ' drafts') : '', mine ? mine + (mine === 1 ? ' step' : ' steps') : '', qAsk() ? '1 question' : ''].filter(Boolean).join(', ') : 'Nothing right now') + '</small></a>'
      + '<div class="pf"><span class="pl">Last 7 days, all projects</span>' + (!f ? '<b>Not available</b>' : '<b>' + f.sent + ' sent</b><small>' + flowTxt(f) + '</small>') + '</div>'
      + '</div>';
    /* the one thing to do now (was Today) */
    h += vNext(nextUp());
    h += vDecisions() + vLeads();
    h += vBoard();
    /* helpers, one line (was the Team tab) */
    var R = safe(function () { return J().routines.list(); }, []) || [], on = R.filter(function (r) { return r.enabled; }).length;
    h += '<p class="team1"><a href="#team">Helpers: ' + on + ' of ' + R.length + ' on</a><a href="#talk">Write to the team</a></p>';
    return h;
  }

  /* ---------- 23.0.0 (22 Dec 2026, Dave Markovich: "j8nix home page must be an operational overview as a coherent screen showing what, where,
     when, which, relevant sections and actionable items"; "Always put J8NIX changes live so I can test them and we refine the system together").
     The new home, built and put live in working pieces. Source object: a kitchen pass. Now is the one ticket on the pass (the step that unlocks
     the most: why, how long, by when, one button); Waiting for you is the rail behind it, every step and email batch that waits on him,
     answered in place. Below them, for now: leads and the project board as they were, without the money line. The old Progress screen
     stays at #progress. Revert: send 'home' back to vProgress in render(). */
  var HOMEV = 'Home 1';
  function batchOf(k, has) {   /* the batch the step's own words name first (extra.batch can be an older batch), and only one with drafts ready */
    var L = [], re = /\bbatch\s+([a-z0-9]+(?:-[a-z0-9]+)+)\b/ig, m, txt = String(k.title || '') + ' ' + String(k.action || '');
    while ((m = re.exec(txt))) if (/\d/.test(m[1])) L.push(m[1]);
    if ((k.extra || {}).batch) L.push(String(k.extra.batch));
    for (var i = 0; i < L.length; i++) if (!has || has[L[i]]) return L[i];
    return null;
  }
  function you2(x) { return String(x || '').replace(/\bDave Markovich's\b|\bDave's\b/g, 'your').replace(/\b(?:to|for|by|from|with|without|ask|asks|tell|tells) Dave Markovich\b/g, function (m0) { return m0.replace(/Dave Markovich/, 'you'); }).replace(/\b(to|for|by|from|with|without|ask|asks|tell|tells|ping|pings) Dave\b/g, '$1 you').replace(/^Dave\b/, 'You').replace(/\bDave(?: Markovich)?\b/g, 'you'); }   /* 23.3.4: he reads it, so "you" */
  function tShow(k) { return you2(clean(String((k.extra || {}).short || k.title || '').replace(/\s*\u00B7\s*/g, ', ').replace(/\s*\((?:about\s+|~)?\d+\s*min(?:utes)?\)/ig, '').replace(/,\s*(?:about\s+|~)?\d+\s*min(?:utes)?\b(?!\s*each)/ig, '').replace(/\s*\((?:batch|group)\s+[\w-]+\)/ig, '').replace(/\s+(?:batch|group)\s+[a-z0-9]+(?:-[a-z0-9]+)+\b/ig, ''))); }   /* no internal ids on screen */
  function whenTxt(ts) {
    var d0 = day(Date.now()), d1 = day(ts), hm = safe(function () { return new Date(ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TZ }); }, '');
    if (d1 === d0) return 'today ' + hm;
    if (d1 === day(Date.now() + 864e5)) return 'tomorrow ' + hm;
    return safe(function () { return new Date(ts).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: TZ }); }, '') + ' ' + hm;
  }
  function waitList() { return memo('waitL', function () {
    var AL = safe(function () { return J().approvals.list(); }, []) || [];
    var ready = function (a) { return (!a.status || a.status === 'pending') && a.source !== 'j8nix-app' && a.kind !== 'template' && !(a.extra || {}).no_send && !openNote(a); };
    var byB = {}; AL.forEach(function (a) { if (a.batch && ready(a)) (byB[a.batch] = byB[a.batch] || []).push(a); });
    var used = {};
    var seenB = {}, linked = {};
    var L = decisions().filter(function (x) {
      var ex = x.k.extra || {};
      if (/^rq-/.test(x.k.id)) return ex.state === 'you' && Date.now() - t(ex.asked_at) < 1.5 * 864e5;   /* a logged request shows only while it asks something of him now */
      return true;
    }).filter(function (x) {
      var id = (/[?&]id=([^&#\s]+)/.exec(String(x.k.link || '')) || [])[1], ex = x.k.extra || {};
      if (id) linked[decodeURIComponent(id)] = 1; if (ex.approval_id) linked[ex.approval_id] = 1;
      var b = batchOf(x.k, byB); if (b) { if (seenB[b]) return false; seenB[b] = 1; }   /* one row per batch */
      return true;
    }).map(function (x) {
      var b = batchOf(x.k, byB), B = b && byB[b], go = NaN;
      if (B) { used[b] = 1; B.forEach(function (a) { var h = t(a.hold_until); if (!isNaN(h) && h > Date.now() && (isNaN(go) || h < go)) go = h; }); }
      var mr = Number((x.k.extra || {}).money_rank);
      return { x: x, b: B ? b : null, n: B ? B.length : 0, go: go, r: [x.late ? 0 : x.today ? 1 : x.old ? 3 : 2, x.k.sev === 'r' ? 0 : 1, isNaN(mr) ? 999 : mr, -(B ? B.length : 0)] };
    }).sort(function (a, b) { for (var i = 0; i < 4; i++) if (a.r[i] !== b.r[i]) return a.r[i] - b.r[i]; return 0; });
    var other = (safe(function () { return J().approvals.pending(); }, []) || []).filter(function (a) { return ready(a) && !(a.batch && used[a.batch]) && !linked[a.id]; }).length;
    return { L: L, other: other };
  }); }
  function wWhy(w) {
    var k = w.x.k, ex = k.extra || {}, y = clean(k.why || ex.why || '');
    if (w.n) y = (y ? y + ' ' : '') + w.n + (w.n === 1 ? ' email is' : ' emails are') + ' ready' + (!isNaN(w.go) ? ' and go out ' + whenTxt(w.go) + ' once you approve.' : ' once you approve.');
    return y;
  }
  function wWhen(x) { return x.late ? 'It was due ' + dShort(x.d) : x.today ? 'Due today' : x.old ? 'It was due ' + dShort(x.d) : !isNaN(x.d) ? 'Due ' + dShort(x.d) : ''; }
  function batchBtn(w, cls) { return '<a class="btn go ' + (cls || '') + '" href="../review/?embed=1&amp;batch=' + encodeURIComponent(w.b) + '" data-x="pop" data-t="' + esc(tShow(w.x.k)) + '">' + icon('open') + '<span>Open the ' + w.n + (w.n === 1 ? ' email' : ' emails') + '</span></a>'; }
  function vNow(w, other) {
    if (!w && other) return '<section class="now"><h2>Now</h2><p class="nt">' + other + (other === 1 ? ' draft waits' : ' drafts wait') + ' for your OK</p><p class="nm">One at a time, most urgent first.</p><div class="det"><div class="acts"><a class="btn go pri" href="../review/?embed=1" data-x="pop" data-t="Your approvals">' + icon('open') + '<span>Open the drafts</span></a></div></div></section>';
    if (!w) return '<section class="now calm"><h2>Now</h2><p class="nt">Nothing waits on you right now.</p><p class="nm">J8NIX keeps the projects moving. Leads and projects are below.</p></section>';
    var x = w.x, k = x.k, tg = target(k.link, k.project_id, k.link_text), why = w.b ? you2(clean(k.why || (k.extra || {}).why || '')) : wWhy(w), when = wWhen(x);   /* 23.3.4: the count and send time sit in their own lines */
    var meta = [k.minutes ? 'About ' + k.minutes + ' min' : '', when, w.b && !isNaN(w.go) ? 'Goes out ' + whenTxt(w.go) + ' after your OK' : ''].filter(Boolean);
    var tot = queue0().mine, share = w.b && tot > w.n ? '<p class="nshare">' + w.n + ' of the ' + tot + ' drafts waiting for your OK. The rest are in Waiting for you and on Approve.</p>' : '';
    return '<section class="now' + (x.late ? ' late' : '') + '"><h2>Now</h2><p class="nt" dir="auto">' + esc(tShow(k)) + '</p>'
      + (why ? '<p class="ny" dir="auto">' + esc(why) + '</p>' : '')
      + (meta.length ? '<p class="nm">' + esc(meta.join('. ')) + '</p>' : '') + share
      + '<div class="det">' + (w.b ? '<div class="acts">' + batchBtn(w, 'pri') + '</div>' : stepBody(k, tg, true)) + notes('t:' + k.id, 'Note to the team about this step') + '</div></section>';
  }
  function wRow(w) {
    if (!w.b) return stepRow(w.x, 'hw');
    var x = w.x, k = x.k, key = 'hw:' + k.id, op = !!S.open[key];
    return '<li><button type="button" class="row" data-x="open" data-id="' + esc(key) + '" aria-expanded="' + op + '"><span class="dot ' + (x.late || x.old ? 'late' : x.today ? 'you' : 'up') + '"></span><span class="ttl" dir="auto">' + esc(tShow(k)) + ' <small class="cnt">' + w.n + (w.n === 1 ? ' email' : ' emails') + '</small></span>' + whenChip(x) + chev() + '</button>'
      + (op ? '<div class="det" dir="auto"><p>' + esc(wWhy(w)) + '</p>' + (wWhen(x) ? '<p class="meta">' + esc(wWhen(x)) + '</p>' : '') + '<div class="acts">' + batchBtn(w, 'pri') + '</div>' + notes('t:' + k.id, 'Note to the team about this step') + '</div>' : '') + '</li>';
  }
  function vWait(W, rest, dr) {   /* dr: the other drafts already sit in Now */
    var o = dr ? 0 : W.other, n = rest.length + (o ? 1 : 0), all = !!S.more['hw:all'], CAP = 5;
    var h = '<section class="wait"><h2>Waiting for you <span class="c">' + n + '</span></h2>';
    if (!n) return h + '<p class="calm">Nothing else waits on you.</p></section>';
    var R = all ? rest : rest.slice(0, CAP), cnt = {}; rest.forEach(function (w) { var g = wGroup(w.x); cnt[g] = (cnt[g] || 0) + 1; });
    var cur = ''; WGRP = true;
    h += '<ul class="list' + (all ? '' : ' cap3') + '">' + R.map(function (w) { var g = wGroup(w.x), hd = g !== cur ? (cur = g, '<li class="wgh ' + g.toLowerCase().replace(' ', '') + '">' + g + ' <span>' + cnt[g] + '</span></li>') : ''; return hd + wRow(w); }).join('');
    WGRP = false;
    if (o && (all || rest.length < CAP)) h += '<li><a class="row" href="../review/?embed=1" data-x="pop" data-t="Your approvals"><span class="dot you"></span><span class="ttl">Other drafts ready for your OK <small class="cnt">' + o + '</small></span><span class="chip plain">Any time</span>' + chev() + '</a></li>';
    h += '</ul>';
    if (n > CAP) h += '<button type="button" class="more" data-x="more" data-id="hw:all">' + (all ? 'Show fewer' : 'Show all ' + n) + '</button>';
    return h + notes('t:rq-1222-home@Waiting-for-you', 'What should change in Waiting for you?', 'Tell me what to change') + '</section>';
  }
  function vHome() {
    MV = {}; WK.t = 0;
    var back = S.tab === 'full' ? '<p class="back2"><a href="#home">' + chev() + 'Back to the morning screen</a></p>' : '';
    var d = safe(function () { return new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ }); }, '');
    var hr = Number(safe(function () { return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', hour12: false, timeZone: TZ }); }, '12'));
    var W = waitList(), now = W.L[0] || null, rest = W.L.slice(1);
    W = { L: W.L.filter(function (w) { return !w.b; }), other: 0 }; now = W.L[0] || null; rest = W.L.slice(1);   /* 24.2.0: no draft batches or counts here, approvals stay in the chat */
    var dr = !now && W.other;
    var h = back + '<div class="hello"><h1>' + (hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening') + ', Dave</h1><p>' + esc(d) + '</p></div>';
    var NEWT = 'when your step is next, the project badge is about your step.', hid = safe(function () { return localStorage.getItem('j8new') === NEWT; }, false);
    var chg = '';
    if (false) chg += '<div class="chg"><button type="button" class="chgx" data-x="hidenew" data-v="' + esc(NEWT) + '" aria-label="Hide this note">Hide</button><p><b>New:</b> when your step is next, the project badge is about your step.</p>' + notes('t:rq-1222-home', 'What should change on this home?', 'Tell me what to change') + '</div>';
    if (PUSHBTN) h += pushLine();
    var ops = '<div class="ops">' + vNow(now, W.other) + vWait(W, rest, dr) + '</div>';   /* 23.4.1: one tap turns reminders on for this phone; shown only where they are off */
    h += ops + chg;
    h += vPipe() + vProjHome() + '<div class="ops2">' + vDoing() + vSoon() + '</div>';   /* pushLine() waits: the older approval alerts send about 200 a day and must follow the 3-a-day rule first */
    h += '<p class="team1"><a href="#talk">Write to the team</a></p>';
    return h;
  }


  /* ---------- 24.0.0 (23 Dec 2026, Dave Markovich: "gradually start using J8NIX again, but she must improve"; he stopped because it was too complex
     and unclear what is where, why and how). One screen for the morning: what earns money today, what waits for him (3 at most), what is moving.
     Each line names the project and why it matters, with one tap to open it. Everything else sits one tap deeper. Approvals stay in the chat:
     J8NIX shows and links. The full home stays at #full. Revert: send 'home' back to vHome in render(). */
  /* 24.1.0 (23 Dec 2026, the coordinator after Dave's 16:15 message): every line on this screen must be true today.
     A step marked extra.home_hide stays in the data but not here; a step with extra.steps shows one line per step;
     a date shows only while it is still a real deadline (today or later); no batch of drafts asks here, approvals stay in the chat. */
  function h2Chip(d, k) {
    var bl = k && k.extra && k.extra.blocks;
    if (bl) { var dd0 = isNaN(d) ? NaN : day(d), td1 = day(Date.now()); return isNaN(d) || dd0 < td1 ? '' : '<span class="chip late">' + (dd0 === td1 ? 'Today' : dd0 === day(Date.now() + 864e5) ? 'Tomorrow' : 'By ' + esc(dShort(d))) + '</span>'; }
    if (isNaN(d)) return '';
    var td = day(Date.now()), dd = day(d);
    if (dd < td) return '';
    if (dd === td) return '<span class="chip you">Today</span>';
    if (dd === day(Date.now() + 864e5)) return '<span class="chip plain">Tomorrow</span>';
    return '<span class="chip plain">By ' + esc(dShort(d)) + '</span>';
  }
  function h2Expand(L) {
    var out = [];
    L.forEach(function (w) {
      var k = w.x.k, x = k.extra || {};
      if (x.home_hide || w.b) return;
      if (x.steps && x.steps.length) {
        var yn = x.steps.filter(function (st) { return /^Say yes or no to /.test(st.t); });
        var rest = yn.length > 1 ? x.steps.filter(function (st) { return yn.indexOf(st) < 0; }) : x.steps;
        if (yn.length > 1) rest = rest.concat([{ id: 'answers', t: yn.length + ' answers wait for you in the SH\u2721MER chat', min: yn.length, due: yn.map(function (st) { return st.due; }).filter(Boolean).sort()[0] || null, why: 'They are about: ' + yn.map(function (st) { return st.t.replace(/^Say yes or no to /, '').replace(/ going live$/, ''); }).join(', ') + '.', link: yn[0].link, lt: 'Answer in the SH\u2721MER chat' }]);
        rest.forEach(function (st, i) {
          var d = t(st.due);
          out.push({ x: { k: { id: k.id + ':' + st.id, project_id: k.project_id, title: st.t, minutes: st.min, link: st.link, link_text: st.lt, why: st.why, owner: k.owner, extra: { step_of: k.id } }, d: d, today: !isNaN(d) && day(d) === day(Date.now()) }, n: 0, b: null, i: i });
        });
        return;
      }
      out.push(w);
    });
    var dv = function (w) { var d = w.x.d; return isNaN(d) || day(d) < day(Date.now()) ? 9e15 : d; };
    return out.map(function (w, j) { w.j = j; return w; }).sort(function (a, b) { var sv = function (w) { var k = w.x.k; return k.extra && k.extra.step_of ? 1 : k.sev === 'r' ? 0 : 2; }; return dv(a) - dv(b) || sv(a) - sv(b) || a.j - b.j; });
  }
  function h2Next(p) {   /* 24.1.1: the Moving line names a step that is still true: your first shown step, then your project line, then the team's line */
    var W = memo('h2W', function () { return h2Expand(waitList().L); }), w = W.filter(function (x) { return x.x.k.project_id === p.id; })[0];
    if (w) return { t: tShow(w.x.k), you: true };
    var y = clean(p.you || ''); if (y && !/^nothing\b/i.test(y)) return { t: y.replace(/\s*\(\d+\s*min\)\.?$/i, ''), you: true };
    return { t: nothing(p.next) ? '' : first(p.next), you: false };
  }
  function det3(next, why, btn, nl, wl) { return '<div class="det d3" dir="auto">' + (next ? '<div class="d3n"><b>' + (nl || 'Next') + '</b>' + next + '</div>' : '') + (why ? '<p class="d3w"><b>' + (wl || 'Why it matters') + '</b>' + esc(why) + '</p>' : '') + (btn ? '<div class="acts">' + btn + '</div>' : '') + '</div>'; }
  function subLine(pj, why) { var a = [pj, why].filter(Boolean); return a.length ? '<span class="sub" dir="auto">' + esc(cut(a.join(': '), 110)) + '</span>' : ''; }
  function h2Lead(d) {   /* a lead that answered and waits on you: who, the project, why, one tap */
    var key = 'ml:' + d.id, op = !!S.open[key], x = d.extra || {}, due = t(d.next_due_at), late = !isNaN(due) && day(due) < day(Date.now());
    var lk = x.link ? target(x.link, d.product, '') : null, pj = short(projName(d.product) || ''), why0 = d.next_step ? cut(clean(d.next_step).split(/(?<=[.!?])\s/)[0], 70) : 'they answered, your reply keeps it moving';
    return '<li><button type="button" class="row r2" data-x="open" data-id="' + esc(key) + '" aria-expanded="' + op + '"><span class="dot you"></span><span class="ttl" dir="auto"><bdi dir="auto">' + esc(leadWho(d)) + '</bdi>' + subLine(pj, why0) + '</span>'
      + (isNaN(due) || late ? '<span class="chip yours">Yours</span>' : day(due) === day(Date.now()) ? '<span class="chip you">Reply today</span>' : '<span class="chip by">Reply by ' + esc(dShort(due)) + '</span>') + chev() + '</button>'
      + (op ? det3(d.next_step ? '<p>' + esc(clean(d.next_step)) + '</p>' : '', x.why ? clean(x.why) : 'They answered. A reply while it is fresh is the shortest way to a paying client.', lk ? openBtn(lk, leadWho(d), 'pri') : '<a class="btn pri" href="#full">Open the lead</a>') : '') + '</li>';
  }
  function h2Offers(L) {   /* the offers that are out: one line, the list one tap deeper */
    var OF = L.off.filter(function (d) { return (d.extra || {}).waits !== 'you'; }), n = OF.length; if (!n) return '';
    var key = 'mo:off', op = !!S.open[key];
    return '<li><button type="button" class="row r2" data-x="open" data-id="' + key + '" aria-expanded="' + op + '"><span class="dot up"></span><span class="ttl">' + n + (n === 1 ? ' offer is out' : ' offers are out') + subLine('', 'waiting for their answers, any answer is handled the same day') + '</span><span class="chip plain">Waiting</span>' + chev() + '</button>'
      + (op ? '<div class="det d3" dir="auto"><ul class="list">' + OF.map(h2Off).join('') + '</ul><p class="d3w">The team watches for their answers and checks in on the date shown.</p></div>' : '') + '</li>';
  }
  function h2Ans(L) {   /* 24.2.2: leads that answered earlier and wait on the team, one line, the list one tap deeper */
    var AN = L.ans.filter(function (d) { return (d.extra || {}).waits !== 'you'; }), n = AN.length; if (!n) return '';
    var key = 'mo:ans', op = !!S.open[key];
    return '<li><button type="button" class="row r2" data-x="open" data-id="' + key + '" aria-expanded="' + op + '"><span class="dot up"></span><span class="ttl">' + n + (n === 1 ? ' lead in follow-up' : ' leads in follow-up') + subLine('', 'the team keeps in touch until they answer') + '</span><span class="chip plain">Team</span>' + chev() + '</button>'
      + (op ? '<div class="det d3" dir="auto"><ul class="list">' + AN.map(h2Off).join('') + '</ul></div>' : '') + '</li>';
  }
  function h2Off(d) {
    var x = d.extra || {}, due = t(d.next_due_at), pj = short(projName(d.product) || '');
    return '<li><div class="row r2 static"><span class="dot up"></span><span class="ttl" dir="auto"><bdi dir="auto">' + esc(leadWho(d)) + '</bdi>' + (d.next_step ? '<span class="sub wrap" dir="auto">' + esc(clean(d.next_step)) + '</span>' : subLine('', 'Offer sent. Waiting for an answer.')) + '</span><span class="chip plain">' + (isNaN(due) || day(due) < day(Date.now()) ? 'Waiting' : 'Team checks ' + esc(dShort(due))) + '</span></div></li>';
  }
  function h2Wait(w) {   /* a step or batch that waits on you, with its project and why */
    var x = w.x, k = x.k, key = 'h2:' + k.id, op = !!S.open[key];
    var why = w.b ? w.n + (w.n === 1 ? ' email to a lead, ready to read' : ' emails to leads, ready to read') : (k.sub || (k.extra || {}).sub) ? (k.sub || k.extra.sub) : k.extra && k.extra.blocks && k.minutes ? 'about ' + k.minutes + ' min. The launch waits on this' : k.minutes ? 'about ' + k.minutes + ' min of yours' : '';
    var tg = op ? target(k.link, k.project_id, k.link_text) : null;
    return '<li><button type="button" class="row r2" data-x="open" data-id="' + esc(key) + '" aria-expanded="' + op + '"><span class="dot ' + (x.today ? 'you' : 'up') + '"></span><span class="ttl" dir="auto">' + esc(tShow(k)) + subLine(short(projName(k.project_id) || ''), why) + '</span>' + h2Chip(x.d, k) + chev() + '</button>'
      + (op ? (w.b ? det3('<p>Read the ' + w.n + (w.n === 1 ? ' email' : ' emails') + (!isNaN(w.go) ? '. They go out ' + esc(whenTxt(w.go)) + ' once you approve.' : ' and approve the ones that fit.') + '</p>', h2WhyT(k) || 'These emails bring new leads. Nothing goes out until you approve.', batchBtn(w, 'pri')) : det3(k.extra && k.extra.step_of ? (k.how ? '<ol class="hsteps">' + k.how.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ol>' : k.extra.about ? '<ul class="abl">' + k.extra.about.map(function (a) { return '<li>' + esc(a.charAt(0).toUpperCase() + a.slice(1)) + '</li>'; }).join('') + '</ul>' : '') : h2How(k, tg), h2WhyT(k) || 'Only you can do this, and ' + (short(projName(k.project_id) || '') || 'the project') + ' waits on it.', h2Btn(k, tg), k.how ? 'How' : k.extra && k.extra.about ? 'About' : '')) : '') + '</li>';
  }
  function h2WhyT(k) { var y = clean(k.why || (k.extra || {}).why || '').split(/(?<=[.!?])\s/)[0]; return y && y.length < 160 && !/audit|Duet task/i.test(y) ? y : ''; }
  function h2How(k, tg) {   /* the step's parts, as a numbered list when it has them */
    var a = tidy(k.action, tg); if (!a) return '';
    if (a.indexOf('\n') < 0 && a.length > 220) a = a.split(/(?<=[.!?])\s+(?=[A-Z0-9(\u05D0-\u05EA])/).join('\n');
    var Ls = a.split('\n').map(function (l) { return l.trim(); }).filter(Boolean).filter(function (l) { return !/^\s*(?:\d+\.\s*)?(?:DONE|done:|already done)\b/.test(l); });
    var num = Ls.filter(function (l) { return /^\d+[.)]\s/.test(l); }).length;
    if (num >= 2) { var items = []; Ls.forEach(function (l) { if (/^\d+[.)]\s/.test(l)) items.push(l.replace(/^\d+[.)]\s+/, '')); else if (items.length) items[items.length - 1] += ' ' + l; }); return '<ol class="hsteps">' + items.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ol>'; }
    return '<p>' + esc(cut(Ls.join(' '), 320)) + '</p>';
  }
  function h2Btn(k, tg) { return tg ? openBtn(tg, clean(k.title), 'pri') : ''; }
  function h2Why(k) { var y = clean(k.why || (k.extra || {}).why || '').split(/(?<=[.!?])\s/)[0]; return y && y.length < 160 && !/audit|Duet task/i.test(y) ? '<p class="h2why"><b>Why it matters:</b> ' + esc(y) + '</p>' : ''; }
  function h2Moving() {
    var now = Date.now(), RU = safe(function () { return J().runs.list(); }, []) || [], R = safe(function () { return J().routines.list(); }, []) || [];
    var AN = {}; R.forEach(function (r) { if (r.arm) AN[r.arm] = safe(function () { return rname(r); }, '') || clean(r.name || r.arm); });
    var seen = {}, done = RU.filter(function (x) { var tt = t(x.ended || x.started); if (isNaN(tt) || now - tt > DAY || seen[x.arm] || x.status === 'failed') return false; seen[x.arm] = 1; return true; }).slice(0, 2);
    var nx = R.filter(function (r) { return r.enabled && (r.extra || {}).cron; }).map(function (r) { return { r: r, at: nextFire(r.extra.cron, now) }; }).filter(function (x) { return x.at; }).sort(function (a, b) { return a.at - b.at; })[0];
    var L = done.map(function (x) { return '<li><b>' + esc(whenCap(t(x.ended || x.started)).replace(/^Today /, '')) + '</b><span><em>' + esc(AN[x.arm] || 'A helper') + ':</em> ' + esc(plainRun(x.arm || '', x.summary)) + '</span></li>'; });
    var PS = projAll().filter(function (p) { return !p.hidden && grp(p) === 'active' && stg(p); }).map(function (p) { return { p: p, g: stg(p), you: h2Next(p).you }; }).sort(function (a, b) { var ra = Number((a.p.extra || {}).moving_rank) || 99, rb = Number((b.p.extra || {}).moving_rank) || 99; return ra - rb || (b.g.i / b.g.N) - (a.g.i / a.g.N); }).slice(0, 3);
    if (PS.length) return '<ul class="list mov">' + PS.map(function (o) { return (function () { var key = 'mv:' + o.p.id, op = !!S.open[key], mv = moved(o.p); return '<li class="mv1"><button type="button" class="row r2" data-x="open" data-id="' + esc(key) + '" aria-expanded="' + op + '"><span class="dot up"></span><span class="ttl" dir="auto">' + esc(short(o.p.name)) + (op ? '' : subLine('', cut(clean(plainP(noStamp(o.p.now || ''))).split(/(?<=[.!?])\s/)[0] || you2(h2Next(o.p).t), 90))) + '</span>' + chev() + '</button>'
      + (op ? det3('<p>' + esc(nothing(o.p.now) ? '' : cut(clean(tidy(plainP(noStamp(o.p.now)))), 220)) + '</p>' + (h2Next(o.p).t && !h2Next(o.p).you ? '<p class="d3s">' + ('Team next: ') + esc(you2(h2Next(o.p).t)) + '</p>' : ''), '', '<a class="btn" href="#full" data-x="goproj" data-id="' + esc(o.p.id) + '">Open the project</a>', 'Status') : '') + '</li>'; })(); }).join('') + '</ul>';
    var PM = projAll().filter(function (p) { return !p.hidden && (grp(p) === 'active' || grp(p) === 'waiting'); }).map(function (p) { return { p: p, m: moved(p) }; }).filter(function (o) { return !isNaN(o.m.ts) && now - o.m.ts < 3 * DAY; }).sort(function (a, b) { return b.m.ts - a.m.ts; }).slice(0, 2);
    L = PM.map(function (o) { return '<li><b>' + esc(dShort(o.m.ts)) + '</b><span><em>' + esc(short(o.p.name)) + ':</em> ' + esc(cut(o.m.label || o.m.what, 90)) + '</span></li>'; }).concat(L).slice(0, 3);
    if (nx) L.push('<li><b>' + esc(whenCap(nx.at)) + '</b><span><em>Next:</em> ' + esc(AN[nx.r.arm] || clean(nx.r.name || 'A helper')) + '</span></li>');
    return L.length ? '<ul class="dl">' + L.join('') + '</ul>' : '<p class="calm">No helper run in the last 24 hours.</p>';
  }
  function vHome2() {
    MV = {}; WK.t = 0;
    var d = safe(function () { return new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ }); }, '');
    var hr = Number(safe(function () { return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', hour12: false, timeZone: TZ }); }, '12'));
    var L = leadsData(), you = L.you.slice().sort(function (a, b) { return (t(a.next_due_at) || 0) - (t(b.next_due_at) || 0); }).slice(0, 2);
    var lid = function (u) { return decodeURIComponent((/[?&]id=([^&#\s]+)/.exec(String(u || '')) || [])[1] || ''); }, LA = {};
    you.forEach(function (d) { var x = d.extra || {}; [d.approval_id, x.approval_id, lid(x.link)].forEach(function (a) { if (a) LA[a] = 1; }); });
    var W = h2Expand(waitList().L.filter(function (w) { var k = w.x.k, x = k.extra || {}; return !(LA[lid(k.link)] || LA[x.approval_id]); })), w3 = W.length > 5 ? W.slice(0, 3) : W, restN = W.length - w3.length;
    var h = '<div class="hello"><h1>' + (hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening') + ', Dave</h1><p>' + esc(d) + '</p></div>';
    if (PUSHBTN) h += pushLine();
    h += '<div class="h2g">';
    var LH = safe(function () { return window.J8LISTS.home(chev); }, '');   /* 27.1.0: Home and Lists say the same thing: the same records, one tap to the lead */
    if (LH) h += '<section class="sec h2s money"><h2>Leads and jobs</h2>' + LH + '</section>';
    else h += '<section class="sec h2s money"><h2>Clients and leads</h2>' + (you.length ? '' : '<p class="h2cnt">No client waits on your answer right now.</p>') + (you.length || L.off.length || L.ans.length ? '<ul class="list">' + you.map(h2Lead).join('') + h2Offers(L) + h2Ans(L) + '</ul>' : '') + '</section>';
    h += '<section class="sec h2s waits"><h2>Waits for you</h2>' + (W.length > 5 ? '<p class="h2cnt">' + (S.more['h2:wall'] ? 'All ' + W.length : 'The first 3 of ' + W.length) + '</p>' : '') + (w3.length ? '<ul class="list">' + (S.more['h2:wall'] ? W : w3).map(h2Wait).join('') + '</ul>' : '<p class="calm">Nothing waits on you.</p>')
      + (restN > 0 ? '<button type="button" class="more2" data-x="more" data-id="h2:wall">' + (S.more['h2:wall'] ? 'Show the first 3' : 'Show the other ' + restN) + '</button>' : '') + '</section>';
    h += '<section class="sec h2s moving"><h2>Moving</h2>' + h2Moving() + '</section>';
    h += '</div>';
    h += '<a class="more h2more" href="#timeline"><span>Product levels: where each product is</span>' + chev() + '</a>';
    h += '<a class="more h2more" href="#full"><span>All leads, projects and your week</span>' + chev() + '</a>';
    h += notes('t:rq-1223-home2', 'What should change on this screen?', 'Tell me what to change');
    return h;
  }

  /* ---------- nav ---------- */
  var TABS = [['home', 'Home', 'today'], ['lists', 'Lists', 'proj'], ['timeline', 'Levels', 'route'], ['talk', 'Talk', 'talk']];   /* 24.2.3: no Approve tab while approvals are asked in the chat; the review page still opens by link */
  var ROUTES = ['home', 'full', 'today', 'projects', 'talk', 'team', 'timeline', 'progress', 'lists'];   /* 22.0.0: older screens still open by link */
  function nav() {
    var q = S.ready ? queue().mine + (qAsk() ? 1 : 0) : 0;
    var a = function (cls) { return TABS.map(function (x) { var ap = x[0] === 'approvals'; return '<a class="' + cls + '" href="' + (ap ? '../review/?embed=1" data-x="pop" data-t="Your approvals' : '#' + x[0]) + '"' + (S.tab === x[0] || (x[0] === 'home' && S.tab === 'full') ? ' aria-current="page"' : '') + '>' + icon(x[2]) + '<span>' + x[1] + '</span>' + '' + '</a>'; }).join(''); };
    document.getElementById('tabs').innerHTML = S.ready ? a('tab') : ''; document.getElementById('dock').innerHTML = S.ready ? a('') : ''; document.body.classList.toggle('out', !S.ready);
    var st = safe(function () { return J().status(); }, {}), lv = document.getElementById('live');
    lv.textContent = st.connected ? 'Up to date' : S.ready ? 'Offline' : ''; lv.className = 'live' + (st.connected ? '' : ' off');
  }
  var last = '';
  function render(force) {
    if (!S.ready) return;
    if (S.tab === 'lists') { nav(); last = ''; if (window.J8LISTS) J8LISTS.mount(pg, S.sub || ''); return; }   /* 27.0.0: Lists draws itself (lists.js): leads, jobs, projects and files, run by hand */
    var a = document.activeElement; if (!force && a && /^(TEXTAREA|INPUT|SELECT)$/.test(a.tagName)) return;
    if (!force && [].some.call(pg.querySelectorAll('textarea'), function (x) { return x.value.trim(); })) return;   /* 21.0.3: never wipe unsent words */
    MEMO = {}; MASKW = null; var h; try { h = S.tab === 'projects' ? vProjects() : S.tab === 'talk' ? vTalk() : S.tab === 'team' ? vTeam() : S.tab === 'today' ? vToday() : S.tab === 'timeline' ? vLevels() : S.tab === 'progress' ? vProgress() : S.tab === 'full' ? vHome() : vHome2(); } finally { MEMO = null; }
    h = keyFit(h); nav(); if (h !== last || force) { last = h; pg.innerHTML = h; restore(); if (S.tab === 'timeline') tlMount(true); } else if (S.tab === 'timeline') tlMount(false);
  }
  /* 22.4.0 (22 Dec 2026, Dave Markovich in J8NIX: "Put it live"): the timeline screen (timeline.js 2.9.x, J8TL) on live J8NIX data.
     Every project on its own route, steps split into his and J8NIX's, the $16M destination as the far flag, no money totals.
     Phone reminders (duealerts.js) are not loaded here yet. Revert: git revert, or drop 'timeline' from ROUTES and TABS. */
  var TLAT = 0;

  /* ---------- 25.0.0: product levels, an XP path per product (Dave, 23 Dec 21:09). XP only for passed, proven levels. ---------- */
  var XPL = ['Start', 'Idea', 'Concept', 'Structure and R&D', 'Build', 'Design', 'Branding and identity', 'Design systems', 'Marketing', 'Launch', 'Sell'];
  var XPN = { 'p-rk': 'R&K', 'p-nope': 'NOPE', 'p-a11y': 'Curb', 'p-j8nix': 'J8NIX', 'p-gumroad': '3S Shop', 'p-services': '3S design services', 'p-th': 'Trashure Hunters', 'p-posters': 'Living posters', 'p-n1-care': 'Care Helper' };
  var CP_RULE = false;   /* 24 Dec: Concept = idea, audience and promise written down with proof. The outside-person check is now the first move of Sell. */
  var XPT = ['It has a name and a line on who it is for.', 'The problem it solves is written down.', CP_RULE ? 'A demo exists, and someone outside the studio wants it or used it.' : 'Its idea, audience and promise are written down with proof.',
    'A prototype proved the way to build it.', 'A working version runs on a phone or the web.', 'Its screens are designed and checked.', 'Name, logo, colours and words are set and used on it.',
    'Its colours, type and parts are written down and followed.', 'Something public brings people to it.', 'Anyone can get it or buy it.', 'First someone outside the studio uses it, then someone pays.'];
  var XPW = [50, 50, 100, 100, 150, 100, 100, 100, 150, 200, 300], XPMAX = 1400;   /* later stages are worth more; all 11 make 1,400 XP */
  function xpOf(p) {
    var x = (p.extra || {}).xp; if (!x) return null;
    var ok = {}; (x.passed || []).forEach(function (q) { ok[q.i] = q; });
    var lvl = 0; while (ok[lvl] && lvl < XPL.length) lvl++; var top = -1; Object.keys(ok).forEach(function (k) { top = Math.max(top, Number(k)); });
    var ah = {}; (x.ahead || []).forEach(function (q) { if (!ok[q.i]) ah[q.i] = q; });
    var gaps = []; for (var i = 0; i < top; i++) if (!ok[i]) gaps.push(i);
    var xp = 0; Object.keys(ok).forEach(function (k) { xp += XPW[Number(k)] || 0; });
    var goal = top < 10 ? top + 1 : 11, now = (typeof x.target === 'number' && !ok[x.target]) ? x.target : goal;   /* goal: the front of the road; now: the stage the next move serves (a side quest when it was skipped) */   /* you are here: the next stop on the main road; skipped stages behind it are side quests */
    return { lvl: lvl, top: top, gaps: gaps, goal: goal, now: now, alsoShort: x.also_short || '', xp: xp, ok: ok, ah: ah, n: Object.keys(ok).length, next: x.next || '', who: x.who === 'you' ? 'you' : 'team', also: x.also || '', tests: x.tests || null, t10: x.t10 || '', short: x.short || '', paused: !!x.paused || p.status === 'parked', link: x.link || '', linkText: x.link_text || '' };
  }
  function xpNx(z) { var n = clean(z.next).replace(/^When [^,]+ is unfrozen, /i, '').replace(/^When it is unfrozen, /i, ''); if (z.who === 'team') n = n.replace(/^the team /i, ''); return n.replace(/^./, function (m) { return m.toUpperCase(); }); }
  function xpWho(w) { return '<span class="xpw ' + w + '">' + (w === 'you' ? 'You' : 'Team') + '</span>'; }
  function xpTest(z, i) { return (z.tests && z.tests[i]) || (i === 10 && z.t10) || XPT[i]; }
  function xpState(z, i) { return z.ok[i] ? 'ok' : i === z.goal ? 'qx' : i < z.top ? 'gap' : z.ah[i] ? 'ah' : 'lock'; }
  function xpHi(z) { return z.goal <= 10 ? z.goal : -1; }   /* you are here: the first stage on the road that is really open (never a cleared stop, never a skipped one behind cleared stops) */
  function xpPin(x, y, k) { return '<path class="pin" d="M' + x + ' ' + (y + 7.5) + 'c-3.6-4.2-5.6-7.3-5.6-9.8a5.6 5.6 0 0 1 11.2 0c0 2.5-2 5.6-5.6 9.8z"/><circle class="pind' + (k ? ' ' + k : '') + '" cx="' + x + '" cy="' + (y - 2.3) + '" r="2.1"/>'; }
  function xpPl(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function xpTrail(z) {   /* a winding road of 11 stops; cleared stops are joined by a solid line */
    var P = [], h = '<svg class="qroad" viewBox="0 0 340 86" aria-hidden="true">';
    for (var i = 0; i < 11; i++) P.push([18 + i * 30.4, i % 2 ? 56 : 30]);
    for (i = 0; i < 10; i++) h += '<line class="rl' + (z.ok[i] && z.ok[i + 1] ? ' on' : '') + '" x1="' + P[i][0] + '" y1="' + P[i][1] + '" x2="' + P[i + 1][0] + '" y2="' + P[i + 1][1] + '"/>';
    var hi = xpHi(z);
    for (i = 0; i < 11; i++) { var c = xpState(z, i); if (i === hi && !z.paused && c !== 'ok') c = 'qx'; else if (c === 'qx' && i !== hi && !z.paused) c = 'nx2'; var r = c === 'qx' || (i === hi && !z.paused) ? 14 : 11;
      if (c === 'qx' && xpState(z, i) === 'gap') c = 'qx qd';
      var fr = XPUP[z.pid] && XPUP[z.pid].indexOf(i) >= 0 ? ' fresh' : '';
      var shape = c === 'gap' || c === 'qx qd' ? '<rect x="' + (P[i][0] - 9.5) + '" y="' + (P[i][1] - 9.5) + '" width="19" height="19" rx="3" transform="rotate(45 ' + P[i][0] + ' ' + P[i][1] + ')"/>' : '<circle cx="' + P[i][0] + '" cy="' + P[i][1] + '" r="' + r + '"/>';
      var here = i === hi && !z.paused && hi >= 0;
      h += '<g class="rn ' + c + (here ? ' here' : '') + fr + '">' + (here ? '<circle class="halo" cx="' + P[i][0] + '" cy="' + P[i][1] + '" r="18"/>' : '') + shape + (here ? xpPin(P[i][0], P[i][1], c === 'ok' ? 'ok' : '') : '<text x="' + P[i][0] + '" y="' + (P[i][1] + 4) + '">' + (c === 'ok' ? '&#10003;' : i + 1) + '</text>') + '</g>'; }
    var SH = ['Start', 'Idea', 'Concept', 'R&D', 'Build', 'Design', 'Brand', 'Design set', 'Market', 'Launch', 'Sell'];
    for (i = 0; i < 11; i++) { var st = xpState(z, i), lx = Math.min(Math.max(P[i][0], 16), 324);   /* every stop has its name: even stops above, odd below */
      var hh = i === hi && !z.paused && hi >= 0;
      h += '<text class="rlab ' + (hh && st !== 'ok' ? 'qx' : st === 'qx' ? 'ah' : st) + '" x="' + lx + '" y="' + (i % 2 ? 82 : 9) + '">' + SH[i] + (hh && st !== 'ok' ? ' +' + XPW[i] : '') + '</text>'; }
    return h + '</svg>';
  }
  function xpFor(z) { return z.now > 10 ? 'for the next sale' : (z.now < z.top && !z.ok[z.now] ? 'side quest ' : 'for ') + esc(XPL[z.now]); }
  function xpGo(z) { return z.link ? '<a class="btn go qgo" href="' + esc(z.link) + '" data-x="win">' + icon('open') + '<span>' + esc(z.linkText || 'Open it') + '</span></a>' : ''; }
  function xpMove(z, inPath) {
    if (z.paused) return '<div class="qmove pz"><p class="qm2"><b>' + (z.who === 'you' ? 'You' : 'Team') + ', to restart:</b> ' + esc(cut(xpNx(z).replace(/^./, function (m) { return m.toLowerCase(); }), 110)) + '</p></div>';
    var mine = z.who === 'you' || z.also;
    if (!mine && !inPath) return '<div class="qmove tm"><p class="qm2"><b>Team:</b> ' + esc(z.short || cut(xpNx(z), 90)) + '</p></div>';
    return '<div class="qmove">' + (z.also ? '<div class="qm1">' + xpWho('you') + '<p>' + esc(clean(z.also)) + '</p></div>' : '')
      + '<div class="qm1">' + xpWho(z.who) + '<p>' + esc(cut(xpNx(z), 160)) + '</p></div>' + xpGo(z) + '</div>';
  }
  function xpStage(z, i) {
    var c = xpState(z, i), body, tag;
    tag = c === 'ok' ? '<span class="qtag ok">+' + XPW[i] + ' XP</span>' : c === 'qx' ? '<span class="qtag qnw">' + (z.paused ? 'Paused here' : 'Next stage: +' + XPW[i] + ' XP') + '</span>' : c === 'gap' ? '<span class="qtag opn">' + (i === z.now ? 'Side quest, team on it now' : z.ah[i] ? 'Side quest, started' : 'Side quest') + ': +' + XPW[i] + ' XP</span>' : c === 'ah' ? '<span class="qtag ah">Started</span>' : '<span class="qtag lk">+' + XPW[i] + ' XP</span>';
    if (c === 'ok') body = '<p>' + esc(clean(z.ok[i].proof)) + '</p>';
    else if (c === 'qx') body = '<p class="qt"><b>Cleared when:</b> ' + esc(xpTest(z, i)) + '</p>' + (z.ah[i] ? '<p class="qe"><b>Started:</b> ' + esc(clean(z.ah[i].what)) + '</p>' : '');
    else body = (z.ah[i] ? '<p class="qe"><b>Started:</b> ' + esc(clean(z.ah[i].what)) + '</p>' : '') + '<p class="qt">Cleared when: ' + esc(xpTest(z, i)) + '</p>';
    return '<li class="' + c + '"><span class="qn" aria-hidden="true">' + (c === 'gap' ? '<i>' + (i + 1) + '</i>' : c === 'ok' ? '&#10003;' : c === 'lock' ? '<svg viewBox="0 0 16 16" width="14" height="14"><path d="M4.5 7V5.2a3.5 3.5 0 0 1 7 0V7M3.5 7h9v7h-9z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>' : i + 1) + '</span><div class="qb"><h3><span>' + (i + 1) + '. ' + esc(XPL[i]) + '</span>' + tag + '</h3>' + body + '</div></li>';
  }
  function xpPath(p, z) {   /* the next move, then where you are, side quests, the road ahead, and the cleared stages folded */
    var side = [], ahead = [], done = [];
    for (var i = 0; i < 11; i++) { if (i === z.goal) continue; if (z.ok[i]) done.push(i); else if (i < z.top) side.push(i); else ahead.push(i); }
    var showDone = !!S.more['xpd:' + p.id];
    var h = '<div class="qpw"><div class="qnow qtop"><p class="qsub0">' + (z.paused ? 'To restart' : 'Next move, ' + xpFor(z)) + '</p>' + xpMove(z, true).replace(/^<div class="qmove( pz)?">/, '').replace(/<\/div>$/, '') + '</div>';
    var sq = z.now < z.top && !z.ok[z.now], gl = z.goal <= 10 ? '<ol class="qpath">' + xpStage(z, z.goal) + '</ol>' : '';   /* a side quest that is the next move comes first */
    if (!sq) h += gl;
    if (side.length) h += '<p class="qsub">' + 'Side quests: stages skipped on the way' + '</p><ol class="qpath">' + side.map(function (i) { return xpStage(z, i); }).join('') + '</ol>';
    if (sq && gl) h += '<p class="qsub">Then the next stage on the road</p>' + gl;
    if (ahead.length) h += '<p class="qsub">The road ahead</p><ol class="qpath">' + ahead.map(function (i) { return xpStage(z, i); }).join('') + '</ol>';
    if (done.length) h += '<button type="button" class="qfold" data-x="more" data-id="xpd:' + esc(p.id) + '" aria-expanded="' + showDone + '"><span class="t ok">&#10003;</span>' + xpPl(done.length, 'stage') + ' cleared, ' + done.reduce(function (n, i) { return n + XPW[i]; }, 0).toLocaleString('en-US') + ' XP<span class="qfx">' + (showDone ? 'Hide' : 'Show') + '</span></button>'
      + (showDone ? '<ol class="qpath">' + done.map(function (i) { return xpStage(z, i); }).join('') + '</ol>' : '');
    return h + '</div>';
  }
  function xpRow(p, z, compact) {
    var id = 'xp:' + p.id, open = !!S.open[id], name = XPN[p.id] || projName(p.id), up = XPUP[p.id] ? ' levelup' : '';
    var other = z.gaps, sk = other.reduce(function (n, i) { return n + XPW[i]; }, 0);
    var side = z.now < z.top && !z.ok[z.now];   /* one next per card: the stage the next move serves */
    var mineQ = z.who === 'you' || !!z.also, lab = mineQ ? '<b>Do next:</b> ' : '<b class="tmq">Team is on:</b> ';
    var line = z.paused ? '<b>Paused before:</b> ' + esc(XPL[Math.min(z.goal, 10)])
      : z.goal > 10 ? lab + (mineQ ? 'win the next paying client' : 'winning the next paying client') + '. Sell is cleared' + (other.length ? ', and ' + other.map(function (i) { return esc(XPL[i]) + ' (+' + XPW[i] + ' XP)'; }).join(' and ') + (other.length === 1 ? ' is' : ' are') + ' still open.' : '.')
      : lab + esc(XPL[z.goal]) + ', +' + XPW[z.goal] + ' XP.' + (side ? ' First the side quest ' + esc(XPL[z.now]) + '.' : z.now > z.goal && z.now <= 10 ? ' The team is also starting on ' + esc(XPL[z.now]) + '.' : '');
    return '<li class="qc' + (z.paused ? ' pz' : '') + (z.who === 'you' || z.also ? '' : ' tq') + (z.who === 'you' || z.also ? ' mine' : '') + (open ? ' open' : '') + up + '"><button type="button" class="qrow" data-x="open" data-id="' + esc(id) + '" aria-expanded="' + open + '">'
      + '<span class="medal" aria-hidden="true"><b>' + z.n + '</b><small>of 11</small><small>cleared</small></span>'
      + '<span class="qmain"><span class="qname">' + esc(name) + '</span><span class="qline">' + line + '</span>'
      + (other.length && z.goal <= 10 ? '<span class="qsq">' + xpPl(other.length, 'side quest') + ' open, +' + sk + ' XP</span>' : '')
      + '<span class="sr">' + (z.paused ? 'Paused. ' : '') + xpPl(z.n, 'stage') + ' of 11 cleared, ' + z.xp.toLocaleString('en-US') + ' XP.' + (z.paused ? '' : (xpHi(z) >= 0 ? ' You are here: ' + esc(XPL[xpHi(z)]) + '.' : '')) + '</span>' + (compact && !open ? '' : '</span>')
      + (compact && !open ? '<span class="qmini"><span class="qbar" aria-hidden="true"><i style="width:' + Math.round(z.xp / XPMAX * 100) + '%"></i></span><span class="qxpn">' + z.xp.toLocaleString('en-US') + ' / ' + XPMAX.toLocaleString('en-US') + ' XP</span></span></span>' : '')
      + (XPUP[p.id] ? '<span class="qburst" aria-hidden="true">+' + XPUP[p.id].reduce(function (n, i) { return n + XPW[i]; }, 0) + ' XP</span>' : '')
      + (compact && !open ? '' : '<span class="qwide">' + xpTrail(z) + '<span class="qxp"><span class="qbar" aria-hidden="true"><i style="width:' + Math.round(z.xp / XPMAX * 100) + '%"></i></span><span class="qxpn">' + z.xp.toLocaleString('en-US') + ' / ' + XPMAX.toLocaleString('en-US') + ' XP</span></span></span>')
      + chev() + '</button>'
      + (open ? xpPath(p, z) : compact ? '' : xpMove(z)) + '</li>';
  }
  var XPUP = {};
  function xpSeen(all, rank) {   /* a stage cleared since this phone last looked gets a celebration, once: the card pops, +XP rises, the new stop glows */
    XPUP = {}; var gain = [];
    all.forEach(function (q) { var k = 'j8xp4:' + q[0].id, ids = Object.keys(q[1].ok).map(Number), raw = safe(function () { return localStorage.getItem(k); }, null);
      if (raw !== null) { var was = raw ? raw.split(',').map(Number) : [], nw = ids.filter(function (i) { return was.indexOf(i) < 0; });
        if (nw.length) { XPUP[q[0].id] = nw; gain.push((XPN[q[0].id] || projName(q[0].id)) + ' ' + nw.map(function (i) { return XPL[i]; }).join(' and ') + ', +' + nw.reduce(function (n, i) { return n + XPW[i]; }, 0) + ' XP'); } }
      safe(function () { localStorage.setItem(k, ids.join(',')); }, null); });
    var rk = Number(safe(function () { return localStorage.getItem('j8xprank'); }, null)); safe(function () { localStorage.setItem('j8xprank', String(rank)); }, null);
    S.xpWin = gain.length ? 'Stage cleared: ' + gain.join('. ') + '.' + (rk && rank > rk ? ' Studio level ' + rank + ' reached.' : '') : rk && rank > rk ? 'Studio level ' + rank + ' reached.' : '';
  }
  function vLevels() {
    var all = safe(function () { return J().projects.list(); }, []) || [], A = [], P = [];
    all.forEach(function (p) { var z = xpOf(p); if (!z || p.status === 'done' || (p.status === 'killed' && !z.paused)) return; (z.paused ? P : A).push([p, z]); });
    var rk = function (p) { return Number((p.extra || {}).moving_rank) || 50 + (Number(p.order) || 50); }, yy = function (z) { return z.who === 'you' || z.also ? 0 : 1; };
    A.sort(function (a, b) { return yy(a[1]) - yy(b[1]) || b[1].n - a[1].n || b[1].xp - a[1].xp || rk(a[0]) - rk(b[0]); }); P.sort(function (a, b) { return b[1].xp - a[1].xp; });
    A.concat(P).forEach(function (q) { q[1].pid = q[0].id; });
    var xp = A.reduce(function (n, q) { return n + q[1].xp; }, 0), rank = Math.floor(xp / 1000) + 1, into = xp % 1000;
    if (!S.xpSeen) { S.xpSeen = 1; xpSeen(A.concat(P), rank); }
    var mv = []; A.forEach(function (q) { var nm = esc(XPN[q[0].id] || projName(q[0].id)); if (q[1].also) mv.push('<li><b>' + nm + ':</b> ' + esc(q[1].alsoShort || cut(clean(q[1].also), 150)) + '</li>'); if (q[1].who === 'you') mv.push('<li><b>' + nm + ':</b> ' + esc(q[1].short || cut(xpNx(q[1]), 150)) + '</li>'); });
    var h = (S.xpWin ? '<p class="qwin" role="status"><span class="qws" aria-hidden="true">&#9733;</span>' + esc(S.xpWin) + '</p>' : '') + '<div class="qhero"><div class="qhx"><h1>Product levels</h1><p>11 stages from Start to Sell. Every proven stage earns XP.</p></div>'
      + '<div class="qrank"><span class="qrk"><small>Studio level</small><b>' + rank + '</b></span><span class="qrx"><b>' + xp.toLocaleString('en-US') + ' XP</b><span class="qbar big" aria-hidden="true"><i style="width:' + Math.round(into / 10) + '%"></i></span><small>' + (1000 - into).toLocaleString('en-US') + ' XP to studio level ' + (rank + 1) + '. Paused products are not counted.</small></span></div>'
      + (function () { var need = rank * 1000 - xp, C = A.filter(function (q) { return q[1].goal <= 10; }).map(function (q) { return [XPN[q[0].id] || projName(q[0].id), XPL[q[1].goal], XPW[q[1].goal], q[1].who === 'you' || q[1].also ? 0 : 1]; }).sort(function (a, b) { return a[3] - b[3] || b[2] - a[2]; }), pick = [], sum = 0;
          C.forEach(function (c) { if (sum < need) { pick.push(c); sum += c[2]; } });
          return sum >= need && pick.length ? '<p class="qlvl"><b>Studio level ' + (rank + 1) + ' is ' + need.toLocaleString('en-US') + ' XP away.</b> Clear ' + (function (L) { return L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0]; })(pick.map(function (c) { return esc(c[0]) + ' ' + esc(c[1]) + ' (+' + c[2] + ')'; })) + ' to get there.</p>' : ''; })()
      + (mv.length ? '<div class="qquest"><b>Your moves today</b><ol>' + mv.join('') + '</ol></div>' : '<p class="qquest"><b>Nothing waits on you.</b> The team is moving every product.</p>')
      + '<p class="qkey"><span><i class="k ok">&#10003;</i>Cleared</span><span><i class="k qx pinw"><svg viewBox="0 0 16 16" width="10" height="10"><path d="M8 15c-3.6-4.2-5.6-7.3-5.6-9.8a5.6 5.6 0 0 1 11.2 0c0 2.5-2 5.6-5.6 9.8z" fill="#fff"/></svg></i>You are here</span><span><i class="k gap dia"></i>Side quest</span><span><i class="k ah"></i>Started</span><span><i class="k lock"></i>Locked</span></p></div>';
    var M = A.filter(function (q) { return yy(q[1]) === 0; }), T = A.filter(function (q) { return yy(q[1]) === 1; });
    if (M.length) h += '<h2 class="qh2">Needs you</h2><ul class="qlist">' + M.map(function (q) { return xpRow(q[0], q[1]); }).join('') + '</ul>';
    if (T.length) h += '<h2 class="qh2">The team is on these</h2><p class="qh2s">Tap one to see its road.</p><ul class="qlist">' + T.map(function (q) { return xpRow(q[0], q[1], true); }).join('') + '</ul>';
    if (P.length) h += '<button type="button" class="more2 qmore" data-x="more" data-id="xp:paused" aria-expanded="' + !!S.more['xp:paused'] + '">' + (S.more['xp:paused'] ? 'Hide the ' : 'Show the ') + P.length + ' paused products</button>'
      + (S.more['xp:paused'] ? '<ul class="qlist">' + P.map(function (q) { return xpRow(q[0], q[1], true); }).join('') + '</ul>' : '');
    h += '<p class="xpfoot">Job search, payments and the grant are not products, so they stay on Home. <a href="#home">Back to Home</a></p>';
    h += notes('t:rq-1217-j8timelines', 'What should change on the levels?', 'Tell me what to change');
    return h;
  }
  function vTimeline() {
    return '<p class="tlnew">New in J8NIX: the timeline. Tell me what to change and I fix it next.</p>'
      + note('t:rq-1217-j8timelines', 'What should change on the timeline?')
      + '<div id="tlroot"><p class="tl">Opening the timeline…</p></div>';
  }
  function tlMount(fresh) {   /* redraws only when nothing is open or being typed in it, at most every 30 seconds unless the screen was just drawn */
    var root = document.getElementById('tlroot'); if (!root || !window.J8TL) return;
    if (!fresh) { if (Date.now() - TLAT < 3e4) return; var dl = root.querySelector('dialog[open]'), a = document.activeElement; if (dl || (a && root.contains(a) && /^(TEXTAREA|INPUT|SELECT)$/.test(a.tagName))) return; if ([].some.call(root.querySelectorAll('textarea'), function (x) { return x.value.trim(); })) return; }
    TLAT = Date.now();
    try { window.J8TL.mount(root, window.J8TL.model(window.J8TL.fromJ(J), Date.now()), { api: J() }); }
    catch (e) { root.innerHTML = '<p class="tl">The timeline could not open: ' + esc(String(e.message || e)) + '</p>'; }
  }
  function keyFit(h) {   /* 21.8.0: a colour key shows only the colours used on this screen */
    var body = h.replace(/<p class="key"[\s\S]*?<\/p>/g, ''), used = {};
    body.replace(/class="dot ?([a-z]*)"/g, function (m0, c) { used[c || 'none'] = 1; return m0; });
    return h.replace(/<p class="key"([^>]*)>([\s\S]*?)<\/p>/g, function (m0, at, inner) {
      var L = inner.match(/<span><i class="dot ?[a-z]*"><\/i>[^<]*<\/span>/g) || [];
      L = L.filter(function (x) { var c = (/class="dot ?([a-z]*)"/.exec(x) || [])[1] || 'none'; return used[c]; });
      return L.length > 1 ? '<p class="key"' + at + '>' + L.join('') + '</p>' : '';
    });
  }
  function restore() {   /* 21.2.0: every redraw puts back what you were typing, so no tap ever wipes it */
    var sp = pg.querySelector('#ask select'); if (sp && S.typed.askP) sp.value = S.typed.askP;
    [].forEach.call(pg.querySelectorAll('form'), function (f) { var k = f.id === 'ask' ? 'ask' : f.getAttribute('data-k'), v = k && S.typed[k]; if (v && f.elements.t && !f.elements.t.value) f.elements.t.value = v; });
  }
  document.addEventListener('input', function (e) {
    var f = e.target.closest && e.target.closest('form'); if (f && f.id === 'ask' && e.target.name === 'p') { S.typed.askP = e.target.value; return; } if (!f || e.target.name !== 't' || f.closest('.pop')) return;
    var k = f.id === 'ask' ? 'ask' : f.getAttribute('data-k'); if (!k) return;
    if (e.target.value.trim()) S.typed[k] = e.target.value; else delete S.typed[k];
    saveTyped();
  });
  function route() { var h = (location.hash || '#home').slice(1), ls = /^lists(?:\/([a-z]+)(?:\/([\w-]{1,80}))?)?$/.exec(h); if (ls) { h = 'lists'; S.sub = ls[1] || 'today'; if (ls[2] && window.J8LISTS) J8LISTS.show(ls[1], ls[2]); } var sid = (/^today\/([\w-]{1,80})$/.exec(h) || [])[1]; if (sid) { h = 'today'; S.open['s:' + sid] = true; S.more.steps = true; }
    if (h === 'home' || ROUTES.indexOf(h) < 0) { Object.keys(S.open).forEach(function (q) { if (/^(h2|ml|mo|mv|h):/.test(q)) delete S.open[q]; }); delete S.more['h2:more']; }
    S.tab = ROUTES.indexOf(h) >= 0 ? h : 'home'; last = ''; var to = document.getElementById('toast'); if (to) to.className = 'toast'; render(true); var el = sid && document.querySelector('[data-id="s:' + sid + '"]'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); else window.scrollTo(0, 0); }

  /* ---------- actions ---------- */
  var tt;
  function toast(msg, undo, err, ms) {
    var el = document.getElementById('toast'), ub = document.getElementById('undo');
    el.querySelector('span').textContent = msg; el.className = 'toast show' + (err ? ' err' : ''); ub.hidden = !undo; S.undo = undo || null;
    clearTimeout(tt); tt = setTimeout(function () { el.className = 'toast'; S.undo = null; }, ms || (undo ? 6000 : 3000));
  }
  document.getElementById('undo').addEventListener('click', function () { var u = S.undo; S.undo = null; document.getElementById('toast').className = 'toast'; if (u) u(); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-x]'); if (!b || b.closest('.pop')) return;
    var x = b.getAttribute('data-x'), id = b.getAttribute('data-id');
    if (x === 'open') { clearTimeout(tt); document.getElementById('toast').className = 'toast'; S.undo = null; }
    if (x === 'win') { e.preventDefault(); openWin(b.getAttribute('href')); return; }
    if (x === 'sheet') { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); openSheet(b.getAttribute('href'), b.getAttribute('data-t') || 'Step', b.getAttribute('data-k')); return; }
    if (x === 'answer') {
      var v = b.getAttribute('data-v'), tk = safe(function () { return J().tasks.get(id); }, null), pr = (tk && tk.project_id) || 'p-general';
      [].forEach.call(b.parentNode.querySelectorAll('button'), function (z) { z.disabled = true; });
      J().inbox.send(pr, v, id).then(function () { return J().tasks.done(id); }).then(function () {
        toast('Saved: "' + cut(v, 40) + '". The team takes it from here.', function () { J().tasks.undo(id).then(function () { render(true); }); }, false, 8000); render(true);
      }, function () { [].forEach.call(b.parentNode.querySelectorAll('button'), function (z) { z.disabled = false; }); toast('Not saved. Try again.', null, true); });
      return;
    }
    if (x === 'pop') { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); openPop(b.getAttribute('href'), b.getAttribute('data-t') || 'J8NIX', b.getAttribute('data-full')); return; }
    if (x === 'open') { var was = !!S.open[id], top0 = b.getBoundingClientRect ? b.getBoundingClientRect().top : null; if (/^(h2|ml|mo|mv|xp):/.test(id)) Object.keys(S.open).forEach(function (q) { if (/^(h2|ml|mo|mv|xp):/.test(q) && q.slice(0, 3) === id.slice(0, 3)) delete S.open[q]; }); S.open[id] = !was; render(true);
      var el2 = pg.querySelector('[data-id="' + id.replace(/"/g, '') + '"]'); if (el2 && el2.getBoundingClientRect && top0 != null) { var r = el2.getBoundingClientRect(); window.scrollBy(0, r.top - top0); r = el2.getBoundingClientRect(); if (r.top < 56) window.scrollBy(0, r.top - 72);
        var dd = el2.nextElementSibling; if (dd && dd.getBoundingClientRect) { var db = dd.getBoundingClientRect().bottom, rt = el2.getBoundingClientRect().top; if (db > window.innerHeight - 70) window.scrollBy(0, Math.min(db - window.innerHeight + 90, rt - 72)); } }   /* 24.0.10: the row you tapped stays where it was */
      return; }
    if (x === 'more') { S.more[id] = !S.more[id]; render(true); return; }
    if (x === 'goproj') { e.preventDefault(); S.open['hp:' + id] = true; S.more['hp:all'] = true; S.tab = 'full'; try { history.pushState(null, '', '#full'); } catch (e4) { } render(true); var pe = pg.querySelector('[data-id="hp:' + id + '"]'); if (pe && pe.scrollIntoView) pe.scrollIntoView({ block: 'start' }); window.scrollBy(0, -72); return; }
    if (x === 'hidenew') { safe(function () { localStorage.setItem('j8new', b.getAttribute('data-v') || ''); }, null); render(true); return; }
    if (x === 'push') {   /* 23.2.0: turn on phone reminders on this device (the device asks for permission) */
      b.disabled = true;
      J().push.enable().then(function () { S.pushOn = true; toast('Reminders are on for this device.', null, false, 5000); render(true); },
        function (er) { b.disabled = false; toast(er && er.code === 'denied' ? 'This device said no to notifications. You can allow them in its settings.' : er && er.code === 'unsupported' ? 'This browser cannot show reminders. Open J8NIX from the installed app.' : 'Could not turn on reminders. Try again.', null, true); });
      return;
    }
    if (x === 'fix') { S.typed[id] = 'Please fix ' + (b.getAttribute('data-n') || 'this helper') + '. It reported a problem on its last run.'; S.open['n:' + id] = true; render(true); var ta = pg.querySelector('form[data-k="' + id + '"] textarea'); if (ta) ta.focus(); return; }
    if (x === 'tdone') {   /* 22.3.0: a Today step with nothing J8NIX can check: kept on this phone, and the team is told */
      try { localStorage.setItem('j8today:' + todayKey() + ':' + id, '1'); } catch (e2) { }
      var tt0 = b.getAttribute('data-t') || 'a step';
      var sp = safe(function () { return J().inbox.send('p-general', 'Done from Today, in order: ' + tt0); }, null); if (sp && sp.catch) sp.catch(function () { });
      toast('Done: ' + cut(tt0, 40) + '. The team has it.', function () { try { localStorage.removeItem('j8today:' + todayKey() + ':' + id); } catch (e3) { } render(true); });
      render(true); return;
    }
    if (x === 'done') {
      b.disabled = true;
      J().tasks.done(id).then(function () { toast('Done. Next step is on top.', function () { J().tasks.undo(id).then(function () { render(true); }); }); render(true); },
        function () { b.disabled = false; toast('Not saved. Try again.', null, true); });
    }
  });
  pg.addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target; if (!f.elements.t) return; var txt = f.elements.t.value.trim(); if (!txt) return;
    var btn = f.querySelector('button[type=submit]'); btn.disabled = true;
    var k = f.getAttribute('data-k') || '', proj, task = null;
    if (f.id === 'ask') proj = f.elements.p.value;
    else if (k.indexOf('p:') === 0) proj = k.slice(2);
    else if (k.indexOf('t:') === 0) { task = k.slice(2).replace(/@.*$/, ''); var at = (/@(.+)$/.exec(k) || [])[1]; if (at) txt = 'Home, ' + at.replace(/-/g, ' ') + ': ' + txt; var tk = safe(function () { return J().tasks.get(task); }, null); proj = (tk && tk.project_id) || 'p-general'; }
    else if (k.indexOf('r:') === 0) { proj = 'p-general'; var rr = (safe(function () { return J().routines.list(); }, []) || []).filter(function (x) { return x.id === k.slice(2); })[0]; if (rr) txt = clean(rr.name || rr.arm) + ': ' + txt; }
    J().inbox.send(proj, txt, task).then(function () { f.elements.t.value = ''; delete S.typed[f.id === 'ask' ? 'ask' : k]; saveTyped(); btn.disabled = false; render(true); toast('Saved at ' + hhmm(Date.now()) + '. Sent to the ' + (proj === 'p-general' ? 'whole team' : projName(proj) + ' team') + '. The team usually answers within the hour.', null, false, 9000); },
      function () { btn.disabled = false; toast('Not sent. Your words are still in the box. Try again.', null, true); });
  });
  window.addEventListener('hashchange', route);

  /* ---------- sign in (same email code as the rest of J8NIX) ---------- */
  function gate(step, msg, typed) {
    S.ready = false; nav();
    var saved = typed || ''; if (!saved) try { saved = localStorage.getItem('j8v4:email') || ''; } catch (e) { }
    pg.innerHTML = '<div class="gate"><h1>Sign in to J8NIX</h1>'
      + (step === 'code' ? '<p>We sent a code to <b>' + esc(S.mail || 'your email') + '</b>. Type it here. <button type="button" class="lnk" id="chg">Change email</button></p><form id="g"><input name="v" inputmode="numeric" autocomplete="one-time-code" placeholder="Code" aria-label="Code" value="' + esc(step === 'code' ? (typed || '') : '') + '" required>'
        : '<p>We email you a short code. No password.</p><form id="g"><input name="v" type="email" autocomplete="email" placeholder="Your email" aria-label="Your email" value="' + esc(saved) + '" required>')
      + '<button class="btn pri" type="submit">' + (step === 'code' ? 'Sign in' : 'Email me a code') + '</button></form><div class="msg" role="alert">' + esc(msg || '') + '</div></div>';
    var f = document.getElementById('g'), cg = document.getElementById('chg'); f.elements.v.focus(); if (cg) cg.onclick = function () { gate('email', '', S.mail); };
    f.onsubmit = function (e) {
      e.preventDefault(); e.stopPropagation(); var v = f.elements.v.value.trim(); f.querySelector('button').disabled = true;
      if (step === 'code') J().auth.verifyCode(null, v).then(function (ok) { if (ok) start(); else gate('code', 'That code did not work. Check it and try again.', v); }, function () { gate('code', 'That code did not work. Check it and try again.', v); });
      else J().auth.sendLink(v).then(function () { S.mail = v; gate('code'); }, function () { gate('email', 'Could not send the email. Check the address.', v); });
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
    if (!wired) { wired = true; ['approvals', 'comments', 'projects', 'tasks', 'runs', 'routines', 'money', 'deals'].forEach(function (c) { J().on(c, function () { render(false); }); }); }
    nav(); pg.innerHTML = '<p class="calm">Opening J8NIX…</p>';
    linkIn().then(function () { return J().connect(); }).then(function (ok) {
      var st = J().status();
      if (!ok && st.error === 'signed_out') { gate('email'); return; }
      if (!ok && st.error === 'no_org') { pg.innerHTML = '<div class="gate"><h1>No workspace</h1><p>This account is not in the 3Shamrocks workspace.</p></div>'; return; }
      S.ready = true; route(); safe(function () { J().crm.warm(); J().crm.on(function () { if (S.tab === 'home') render(false); }); J().crm.load().catch(function () { }); }, null);
    }, function () { gate('email', 'Could not connect. Try again.'); });
  }
  window.J8V22 = { VER: VER, start: start, toast: toast };
  if (!window.J8V22_NO_AUTOSTART) start();
})();
