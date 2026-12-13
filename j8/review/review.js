/* © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
   J8NIX review 1.6.0 (13 Dec 2026, Dave Markovich: "J8NIX ... must also upgrade to a >97/100 rate and grade"): nothing opens a new tab
   (pages and PDFs show inside the card, other sites in a small popup window); a draft waits for Dave as soon as the team marks his note
   done; "with the team" stays folded below the draft and each item there takes a note; the receipt and end screen say what happens
   next with one clear button; the sign-in keeps what you typed.
   1.3.0 (13 Dec 2026, Dave Markovich: "you want users to go and find shit? no. J8NIX must provide links to anything
   and everything ... always in one window or popup window for quick handling"): ?id=<draft> opens straight on that one draft,
   ?p=<project> shows only that project's drafts, ?embed=1 (inside a J8NIX popup) closes the popup when you are done.
   1.2.0 (13 Dec 2026, Dave Markovich: "the text box resets on me and I don't even know if J8NIX saw what I wrote"):
   what you type is kept per draft and is never wiped by a background refresh; after you send a note the screen shows a receipt
   that stays (your words, saved time, what happens next) until you tap Next; "with the team" opens by default and shows each note
   with its saved time. 1.1.0 (13 Dec 2026, staging at /j8/review/next/): one clear path. Order = due today or late first, then income work
   (SH✡MER Command, 3Shamrocks services), then by date; an item that waits for another goes right after it. An item you commented on
   leaves your list and waits "with the team" until it is redone (revised_at after your note, or the team's reply says it changed);
   then it comes back with your note on it. No green: Sky marks done.
   1.0.0 (13 Dec 2026). One pending item at a time, live from j8_approvals through j8-data.js (window.J8):
   Approve = J8.approvals.approve (the same write as the full app, signed in as you); Change it = a note on that draft
   (J8.inbox.send with the approval id) for the team to redo, the draft itself is left untouched. Nothing is sent from here. */
(function () {
  'use strict';
  var stage = document.getElementById('stage'), toast = document.getElementById('toast'), undoBtn = document.getElementById('undo');
  var items = [], done = {}, i = 0, ready = false, drafts = {}, receipt = null, signedOut = false, mail = '';   /* 1.2.0: drafts = your unsent words per item; receipt = the note you just sent */
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var Q = new URLSearchParams(location.search), ONE = Q.get('id'), PROJ = Q.get('p'), EMBED = Q.get('embed') === '1' && window.parent !== window;
  function closeMe() { try { window.parent.postMessage({ j8: 'close' }, location.origin); } catch (e) { } }
  var PRODUCT = { 'p-command': 'SH✡MER Command', 'p-services': '3Shamrocks services', 'p-general': '3Shamrocks Studio' };

  function productName(a) {
    var p = a.product; if (!p) return '3Shamrocks Studio';
    var pr = (J8.raw('projects') || {})[p];
    return (pr && pr.name) || PRODUCT[p] || p;
  }
  function imgUrl(p) {
    p = String(p || ''); if (!p || p.indexOf('/home/') === 0 || p.indexOf('/tmp/') === 0) return null;
    if (/^https:\/\//.test(p)) return p;
    return 'https://3shamrocks.com/' + p.replace(/^\/+/, '');
  }
  /* 1.4.0: same plain-words rule as J8NIX Today: no system prefixes, no role codes, no long dashes */
  function plain(x) {
    return String(x || '').replace(/^(Change request|Pinned comments|About post [\w-]+) on "[^"]*"[^:]*:\s*/i, '').replace(/^About post [\w-]+ \([^)]*\):\s*/i, '')
      .replace(/(\d)\s*[\u2013\u2014]\s*(?=\d)/g, '$1-').replace(/\s*[\u2013\u2014]\s*/g, ', ')
      .replace(/\bCRO\b/g, 'sales lead').replace(/\bCMO\b/g, 'marketing lead').replace(/\bCTO\b/g, 'tech lead').replace(/\bCOO\b/g, 'operations lead')
      .replace(/\b(?:on|to) staging\b/gi, 'on a private test page').replace(/\bstaging\b/gi, 'private test page').replace(/\b(?:in )?the repo\b/gi, 'in our files').replace(/,?\s*\bbuild \d+\b/gi, '')
      .replace(/\bas [\w.]+ \(([^)]+)\) page\b/i, ', $1 page').replace(/\b(?:post|prop|hol|ap)-\d{3,4}-[\w-]+\b/gi, 'this draft').trim();
  }
  function list(v) { return v == null ? [] : Array.isArray(v) ? v : [v]; }
  function when(s) {
    if (!s) return '';
    var d = new Date(s);
    if (isNaN(d)) return '';   /* free-text times like 'today 13:00' go stale; only real dates are shown */
    var t = d.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jerusalem' });
    return (d < new Date() ? 'Was planned for ' : 'Goes out ') + t;
  }
  function where(a) { return plain(String(a.channel || '').replace(/\s*\((Dave posts it|upload[^)]*)\)\s*/ig, ' ')).replace(/\s+,/g, ',').trim(); }
  function byHand(a) { return /dave posts it|upload the pdf|send by hand/i.test((a.channel || '') + ' ' + (a.label || '')); }
  function dirOf(t) { return /[֐-׿]/.test(String(t || '').slice(0, 200)) ? 'rtl' : 'ltr'; }
  function text(a) { return J8.approvals.textOf(a); }

  /* ---------- what you see ---------- */
  function pics(a) {
    var ex = a.extra || {};
    var src = list(a.attach || ex.attach).concat(list(a.screenshots || ex.screenshots));
    var imgs = src.filter(function (p) { return /\.(png|jpe?g|webp|gif)$/i.test(p); }).map(imgUrl).filter(Boolean);
    var files = src.filter(function (p) { return /\.pdf$/i.test(p); }).map(imgUrl).filter(Boolean);
    return { imgs: imgs, files: files };
  }
  function openLinks(a, P) {
    var ex = a.extra || {}, out = [];
    if (a.link && /^https:\/\//.test(a.link)) out.push(['Open the page', a.link]);
    var pv = a.preview || ex.preview; if (pv) { var u = imgUrl(pv); if (u) out.push(['Open the preview', u]); }
    P.files.forEach(function (f) { out.push(['Open the PDF', f]); });
    return out.map(function (l) { var same = /^https:\/\/3shamrocks\.com\//.test(l[1]);
      var hn = ''; try { hn = new URL(l[1]).hostname.replace(/^www\./, ''); } catch (e) { }
      return '<a class="open" href="' + esc(l[1]) + '" data-a="' + (same ? 'frame' : 'win') + '"><svg aria-hidden="true"><use href="#i-open"/></svg>' + esc(same ? l[0] : 'Open ' + hn + ' in a small window') + '</a>'; }).join(' ') + '<div class="inl" hidden></div>';
  }
  /* a page on this site can be shown live, with pinned comments (Dave 13 Dec 2026: "pin comments on relevant areas") */
  function liveUrl(a) {
    var ex = a.extra || {}, pv = a.preview || ex.preview, m;
    if (pv && !/^[a-z]+:/i.test(pv) && pv.indexOf('/home/') !== 0 && pv.indexOf('/tmp/') !== 0) return '/' + String(pv).replace(/^\/+/, '');
    m = /^https:\/\/3shamrocks\.com(\/[^\s"'<>]*)$/.exec(String(a.link || ''));
    return m ? m[1] : null;
  }
  function view(a) {
    var P = pics(a), body = text(a), kind = a.kind || '', lu = liveUrl(a);
    if (lu && (kind === 'site' || !body)) return '<div class="view live"><div class="vbar"><button type="button" class="vb" data-a="pin" aria-pressed="false">Pin a comment</button>'
      + '<span class="vhint">Tap the page where something should change</span><span class="vsp"></span></div>'
      + '<div class="frame"><iframe src="' + esc(lu) + '" title="Live preview of the page" loading="lazy"></iframe><div class="pins"></div></div></div>';
    var shots = P.imgs.length ? '<div class="shots">' + P.imgs.map(function (u, k) { return '<img loading="lazy" src="' + esc(u) + '" alt="Image ' + (k + 1) + ' of ' + P.imgs.length + '">'; }).join('') + '</div>' : '';
    var links = openLinks(a, P);
    if (kind === 'site' && !body && P.imgs.length) return '<div class="view pics">' + shots + (links ? '<p>' + links + '</p>' : '') + '</div>';
    var head;
    var pg = /\bas\s+([^@(]+?)\s+(?:\([^)]*\)\s*)?page\b/i.exec(a.channel || ''), ig = /as\s+(@[\w.]+)/i.exec(a.channel || '');
    var author = pg ? pg[1] : ig ? ig[1] : 'Dave Markovich', ini = pg || ig ? author.replace(/^@/, '').slice(0, 2).toUpperCase() : 'DM';
    if (kind === 'post') head = '<div class="who"><span class="av">' + esc(ini) + '</span><div><b>' + esc(author) + '</b><span>' + esc(where(a) || 'Post') + '</span></div></div>';
    else if (a.to) head = '<div class="who"><span class="av">' + esc(String(a.to).trim().charAt(0).toUpperCase() || '@') + '</span><div><b>To ' + esc(a.to) + '</b><span>' + esc(where(a) || a.channel || '') + '</span></div></div>';
    else head = '<div class="who"><span class="av">J8</span><div><b>' + esc(productName(a)) + '</b><span>' + esc(where(a) || a.link || '') + '</span></div></div>';
    var subj = a.subject ? '<h3 class="subj" dir="' + dirOf(a.subject) + '">' + esc(a.subject) + '</h3>' : '';
    return '<div class="view text">' + head + subj + '<div class="body" dir="' + dirOf(body) + '">' + esc(body || 'No text. See the images and links.') + '</div>' + shots + (links ? '<div>' + links + '</div>' : '') + '</div>';
  }
  function why(a) {
    var k = a.kind || '', w = where(a), s;
    var plat = (/linkedin/i.exec(w) || /instagram/i.exec(w) || /facebook/i.exec(w) || [])[0];
    var page = String(w || a.link || '').replace(/^https:\/\//, '').split(/\s+\(/)[0];
    var ex0 = a.extra || {}, ask = a.ask || ex0.ask, asked = a.asked || ex0.asked;
    if (ask) s = esc(plain(ask));
    else if (k === 'post') s = 'Approve this post for <strong>' + esc(plat ? { linkedin: 'LinkedIn', instagram: 'Instagram', facebook: 'Facebook' }[plat.toLowerCase()] : (w || 'social')) + '</strong>.';
    else if (k === 'site') s = 'Approve this change on <strong>' + esc(page || 'the site') + '</strong>.';
    else if (a.to) s = 'Approve this message to <strong>' + esc(a.to) + '</strong>.';
    else s = esc(plain(String(a.label || 'Approve this').replace(/:\s*needs your OK/i, ''))) + '.';
    var ex = a.extra || {}, note = [productName(a)];
    if (asked) note.unshift('You asked for ' + plain(asked));
    var wn = when(a.scheduled_for || ex.scheduled_for); if (wn && !ask) note.push(wn);
    if (byHand(a)) note.push('You post it after you approve');
    var dn = doneNote(a), back = dn ? '<small class="back" dir="auto">Redone after your note: ' + esc(plain(dn.text)) + '</small>' : '';
    return '<div class="why"><p>' + s + '</p><small>' + esc(note.join('. ')) + '.</small>' + back + '</div>';
  }

  /* ---------- flow ---------- */
  /* ---------- what is yours now, what is with the team, in what order ---------- */
  var INCOME = { 'p-command': 1, 'p-services': 1 };   /* engine A council pilots, engine B Launch Sprint (operating brief, 13 Dec 2026) */
  var CHANGED = /\b(fixed|rewr[io]te|rewritten|cut|shortened|now says|changed|updated the|new version|redone|replaced)\b/i;
  function t(s) { var d = new Date(s); return isNaN(d) ? null : d.getTime(); }
  function notes(a) {   /* your comments on this draft (a person wrote them: author is set) */
    return (J8.inbox.forApproval(a.id) || []).filter(function (m) { return m.author; })
      .map(function (m) { var ex = m.extra || {}; return { at: t(m.at), text: String(m.text || ''), reply: String(m.reply || ''), status: m.status, replied: t(ex.answered_at) || t(m.updated_at) }; })
      .filter(function (m) { return m.at; }).sort(function (x, y) { return x.at - y.at; });
  }
  function lastLine(r) { var L = String(r || '').split('\n').map(function (l) { return l.replace(/^\d{1,2}:\d{2}\s*[\u2014-]\s*/, '').trim(); }).filter(Boolean); return L[L.length - 1] || ''; }
  /* once j8_approvals.revised_at exists it alone decides; until then the team's reply saying it changed the draft counts */
  function handled(a, m) { var rv = t(a.revised_at); return m.status === 'done' || (!!rv && rv > m.at); }   /* 1.4.0: the team marks the note done, or the draft is redone after it */
  function openNote(a) { var N = notes(a).filter(function (m) { return !handled(a, m); }); return N[N.length - 1] || null; }
  function doneNote(a) { var N = notes(a).filter(function (m) { return handled(a, m); }); return N[N.length - 1] || null; }
  function endOfToday() { var s = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' }); return t(s + 'T23:59:59+02:00'); }
  function dueOf(a) {
    var ex = a.extra || {}, v = a.due_at || a.scheduled_for || ex.scheduled_for || ex.due_at; if (!v) return null;
    var d = t(v); if (d) return d;
    return /^\s*(today|tonight)\b/i.test(String(v)) ? endOfToday() : null;   /* free text like 'today 13:00' counts as today */
  }
  function order(L) {
    var eod = endOfToday();
    var k = function (a) { var d = dueOf(a); return { g: d != null && d <= eod ? 0 : INCOME[a.product] ? 1 : 2, d: d == null ? Infinity : d, m: INCOME[a.product] ? 0 : 1 }; };
    var S = L.map(function (a, n) { return { a: a, n: n, k: k(a) }; }).sort(function (x, y) { return x.k.g - y.k.g || x.k.m - y.k.m || x.k.d - y.k.d || x.n - y.n; }).map(function (o) { return o.a; });
    var ids = {}; S.forEach(function (a) { ids[a.id] = 1; });   /* waits for another item: goes right after it */
    var after = function (a) { return list(a.blocked_by).concat(list((a.extra || {}).blocked_until)).filter(function (b) { return ids[b]; }); };
    var out = [], later = S.filter(function (a) { return after(a).length; });
    S.forEach(function (a) { if (later.indexOf(a) < 0) out.push(a); });
    later.forEach(function (a) { var at = -1; after(a).forEach(function (b) { var j = out.findIndex(function (x) { return x.id === b; }); if (j > at) at = j; }); out.splice(at + 1, 0, a); });
    return out;
  }
  function all() {   /* 1.3.0: ?id = that one draft; ?p = that project's drafts */
    return J8.approvals.pending().filter(function (a) { return a.kind !== 'template' && (!ONE || a.id === ONE) && (!PROJ || a.product === PROJ); });
  }
  function closed() {   /* the draft a link points at is no longer waiting for you: say what happened to it */
    var a = (J8.raw('approvals') || {})[ONE]; if (!a) return { h: 'This draft is gone', p: 'It was removed or replaced. Nothing waits for you here.' };
    var st = a.status || 'pending', W = { sent: ['Already sent', 'It went out. Nothing to do.'], approved: ['Already approved', 'It goes out on its planned time.'], edited: ['Already approved', 'It goes out with your change.'],
      queued: ['Already in the send line', 'Nothing to do.'], killed: ['Stopped', 'This draft will not go out.'] }[st];
    var at = t(a.sent_at || a.decided_at), lb = plain(String(a.ask || (a.extra || {}).ask || a.label || '').replace(/:\s*needs your OK/i, '').replace(/\?$/, ''));
    var on = at ? ' on ' + new Date(at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jerusalem' }).replace(',', ' at') : '';
    var P = { sent: 'This draft went out' + on + '. Nothing to do.', approved: 'You approved it' + on + '. It goes out on its planned time.', edited: 'You approved it with your change' + on + '.', queued: 'It is in the send line. Nothing to do.', killed: 'You stopped it' + on + '. It will not go out.' }[st];
    lb = lb || title(a);
    return W ? { h: W[0], p: (lb ? '"' + short(lb, 90) + '". ' : '') + P, a: a } : null;
  }
  function pending() { return order(all().filter(function (a) { return !openNote(a) || done[a.id] === 'ok'; })); }
  function withTeam() { return all().filter(function (a) { return openNote(a) && done[a.id] !== 'ok'; }); }
  function short(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '\u2026' : s; }
  function title(a) { if (/^send by\b|^post\b$/i.test(String(a.ask || (a.extra || {}).ask || a.label || '').trim()) && (a.subject || a.to)) return plain(a.subject ? a.subject + (a.to ? ', to ' + a.to : '') : 'Email to ' + a.to); return plain(String(a.ask || (a.extra || {}).ask || a.label || '').replace(/:\s*needs your OK/i, '').replace(/\?$/, '')) || productName(a); }
  function team() {
    var box = document.getElementById('team'), L = withTeam(), open = box.classList.contains('open');
    if (box.querySelector('textarea') && [].some.call(box.querySelectorAll('textarea'), function (x) { return x.value.trim() || document.activeElement === x; })) return;
    box.hidden = !ready || !L.length; if (box.hidden) { box.innerHTML = ''; return; }
    box.innerHTML = '<button type="button" aria-expanded="' + open + '">' + L.length + ' with the team, back after your notes are done</button><ul>'
      + L.map(function (a) { var m = openNote(a), r = lastLine(m.reply);
        var x = openT[a.id] ? ' class="x"' : '';
        return '<li' + x + ' data-id="' + esc(a.id) + '"><button type="button" aria-expanded="' + !!openT[a.id] + '"><b dir="auto">' + esc(title(a)) + '</b><span dir="auto">You wrote at ' + esc(hm(m.at)) + ': ' + esc(plain(m.text)) + '</span></button>'
          + '<div class="tx"><p dir="auto">' + esc(r ? 'Team: ' + plain(r) : 'The team has not answered yet.') + '</p>' + (r && /\b(your home|home screen|today)\b|\bone question\b/i.test(r) ? '<p><a class="lnk" href="../v21/#today" data-a="today">Open Today, where the question waits</a></p>' : '') + '<form class="tn"><textarea name="t" rows="1" placeholder="Add to your note" aria-label="Add to your note on ' + esc(title(a)) + '"></textarea><button type="submit" class="ico send" aria-label="Send"><svg aria-hidden="true"><use href="#i-send"/></svg></button></form></div></li>'; }).join('') + '</ul>';
  }
  var openT = {};
  document.addEventListener('click', function (e) { var g = e.target.closest('[data-a=today]'); if (!g || !EMBED) return; e.preventDefault(); try { window.parent.postMessage({ j8: 'go', to: '#today' }, location.origin); } catch (e2) { } });
  document.getElementById('team').addEventListener('click', function (e) {
    var lb = e.target.closest('li>button'); if (lb) { var id = lb.parentNode.dataset.id; openT[id] = !openT[id]; team(); return; }
    if (e.target.closest('.team>button')) { var b = e.currentTarget; b.classList.toggle('open'); team(); }
  });
  document.getElementById('team').addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target, li = f.closest('li'), v = f.elements.t.value.trim(); if (!v) return;
    var a = all().filter(function (x) { return x.id === li.dataset.id; })[0]; if (!a) return; f.querySelector('button').disabled = true;
    J8.inbox.send(a.product || 'p-general', v, null, a.id).then(function () { f.elements.t.value = ''; show('Saved at ' + hm(Date.now()) + '. The team has it'); team(); },
      function () { f.querySelector('button').disabled = false; show('Not sent. Your words are still in the box. Try again', null, true); });
  });
  function refresh() {
    var cur = items[i] && items[i].id;
    var fresh = pending(), keep = {};
    fresh.forEach(function (a) { keep[a.id] = 1; });
    /* 1.1.0: what you decided stays where it was; what is left always follows the money-first order */
    var decided = items.filter(function (a) { return done[a.id] && !keep[a.id]; });
    items = decided.concat(fresh);
    var ni = items.findIndex(function (a) { return a.id === cur; });
    i = ni >= 0 ? ni : Math.max(0, items.findIndex(function (a) { return !done[a.id]; }));
    var el = stage.querySelector('.item');
    if (receipt || typing()) { progress(); return; }   /* 1.2.0: never wipe a receipt or words you are typing */
    if (!el || (!el.classList.contains('asking') && el.dataset.id !== (items[i] && items[i].id))) render(0); else progress();
  }
  function left() { return items.filter(function (a) { return !done[a.id]; }).length; }
  function progress() {
    team();
    var n = items.length, l = left();
    document.getElementById('count').textContent = !ready ? (signedOut ? 'Sign in' : 'Opening') : !n ? 'Nothing to review' : ONE ? (l ? 'One draft for your OK' : 'Done') : l ? (items.indexOf(items[i]) + 1) + ' of ' + n + (n - l ? ', ' + (n - l) + ' done' : ' to review') : 'All ' + n + ' reviewed';
    var fl = document.querySelector('.all'); if (fl) fl.hidden = EMBED || signedOut;
    document.getElementById('bar').innerHTML = items.map(function (a, k) { return '<i class="' + (done[a.id] ? 'done' : k === i && l ? 'now' : '') + '"></i>'; }).join('');
  }
  function render(dir) {
    progress();
    if (!ready) return;
    if (receipt) { showReceipt(); return; }
    if (!left()) {
      var c = ONE && !items.length ? closed() : null, h = c ? c.h : ONE || PROJ ? 'Done here' : 'All clear', p = c ? c.p : last && done[last.a.id] === 'ok' ? 'Approved at ' + hm(last.at) + ': "' + short(title(last.a), 70) + '". ' + last.to + '.' : ONE ? 'Your answer is saved. J8 takes it from here.' : 'Nothing waits for you. J8 takes it from here.';
      var nb = (c && (c.a || ONE)) || (ONE && last), undoL = !c && last && done[last.a.id] === 'ok' && !last.sent;
      var more = (ONE || PROJ) && J8.approvals.pending().filter(function (a) { return a.kind !== 'template' && !openNote(a); }).length;
      stage.innerHTML = '<div class="end"><img class="wm" src="../brand/j8nix-wordmark-2026-11-17.svg" alt="J8NIX" width="138" height="48"><h1>' + esc(h) + '</h1><p>' + esc(p) + '</p>'
        + (more ? '<a class="btn ok" href="./' + (EMBED ? '?embed=1' : '') + '"><svg aria-hidden="true"><use href="#i-send"/></svg>Review the next ' + (more === 1 ? 'draft' : more + ' drafts') + '</a>' : '')
        + (undoL ? '<p><button type="button" class="undo" data-a="undo">Undo the approval</button></p>' : '')
        + (cnSaved ? '<p class="cnok" role="status">' + esc(cnSaved) + '</p>' : nb ? '<form class="cn" autocomplete="off"><label for="cnt">Something to add or fix? Tell the team.</label><div class="cnr"><textarea id="cnt" name="t" rows="2" maxlength="400" placeholder="For example: post it again next week">' + esc(drafts.cn || '') + '</textarea><button type="submit" class="btn chg"><svg aria-hidden="true"><use href="#i-send"/></svg>Send</button></div></form>' : '')
        + (EMBED ? '<button type="button" class="btn ' + (more ? 'ghost' : 'ok') + '" data-a="close"><svg aria-hidden="true"><use href="#i-ok"/></svg>Close</button>' : more ? '' : '<p><a href="../v21/#today">Back to Today</a></p>') + '</div>';
      var cb = stage.querySelector('.end .btn'); if (cb && !nb) cb.focus();
      return;
    }
    if (done[items[i].id]) i = next(1);
    var a = items[i];
    var el = document.createElement('article');
    el.className = 'item' + (dir ? (dir > 0 ? ' in-r' : ' in-l') : '');
    el.setAttribute('aria-label', productName(a)); el.dataset.id = a.id;
    el.innerHTML = (last && done[last.a.id] === 'ok' ? '<p class="lastok" role="status"><svg aria-hidden="true"><use href="#i-ok"/></svg><span>Approved at ' + esc(hm(last.at)) + ': <b dir="auto">' + esc(short(title(last.a), 60)) + '</b></span><button type="button" class="undo" data-a="undo">Undo</button></p>' : '') + view(a) + why(a)
      + '<div class="acts"><button class="btn ok" data-a="ok"><svg aria-hidden="true"><use href="#i-ok"/></svg>Approve</button>'
      + '<button class="btn chg" data-a="chg"><svg aria-hidden="true"><use href="#i-chg"/></svg>Comment or change</button></div>'
      + '<form class="ask" autocomplete="off"><input name="t" maxlength="400" placeholder="What should change?" aria-label="What should change?">'
      + '<button type="button" class="ico mic" data-a="mic" aria-label="Say it"><svg aria-hidden="true"><use href="#i-mic"/></svg></button>'
      + '<button type="submit" class="ico send" aria-label="Send change"><svg aria-hidden="true"><use href="#i-send"/></svg></button></form>';
    stage.replaceChildren(el);
    if (drafts[a.id]) { el.classList.add('asking'); el.querySelector('.ask input').value = drafts[a.id]; }
    wireFrame(el);
    if (dir) requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.remove('in-r', 'in-l'); }); });
  }
  function hm(ms) { try { return new Date(ms).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jerusalem' }); } catch (e) { return ''; } }
  function showReceipt() {   /* 1.2.0: proof that J8NIX has your note; stays until you tap Next */
    var r = receipt; progress();
    stage.innerHTML = '<article class="item rcpt" role="status"><span class="rk"><svg aria-hidden="true"><use href="#i-ok"/></svg></span>'
      + '<h1>Saved at ' + esc(hm(r.at)) + '. The team has your note.</h1>'
      + '<p class="rw">On: <b dir="auto">' + esc(short(title(r.a), 90)) + '</b></p>'
      + '<blockquote dir="auto">' + esc(r.text) + '</blockquote>'
      + '<p class="rw">The team usually answers within the hour. This draft comes back here with the change. Until then it is listed under "with the team".</p>'
      + '<div class="acts"><button class="btn ok" data-a="' + (EMBED && !left() ? 'close' : 'next') + '"><svg aria-hidden="true"><use href="#i-send"/></svg>' + (left() ? 'Next draft' : EMBED ? 'Close' : 'Done') + '</button></div></article>';
    var b = stage.querySelector('[data-a=next]'); if (b) b.focus();
  }
  function next(d) {
    var n = items.length;
    for (var k = 1; k <= n; k++) { var j = ((i + d * k) % n + n) % n; if (!done[items[j].id]) return j; }
    return i;
  }
  function go(d) {
    if (!left()) { var e0 = stage.querySelector('.item'); if (e0) e0.classList.add('out-l'); setTimeout(function () { render(0); }, 220); return; }
    var n = next(d); if (n === i && !done[items[i].id]) return;
    var el = stage.querySelector('.item');
    if (el) { el.classList.add(d > 0 ? 'out-l' : 'out-r'); setTimeout(function () { i = n; render(d); }, 220); } else { i = n; render(d); }
  }
  function busy(on) { stage.querySelectorAll('.btn,.ico').forEach(function (b) { b.disabled = on; }); }

  var last = null;   /* the newest decision, shown above the next draft until the next one */
  function undoLast() { var a = last && last.a; if (!a) return; last = null; cnSaved = null;
    J8.approvals.undo(a.id).then(function () { delete done[a.id]; var k = items.findIndex(function (x) { return x.id === a.id; }); if (k < 0) { items.push(a); k = items.length - 1; } i = k; render(-1); show('Back in your list'); }, function () { show('Could not undo. It may be sent already', null, true); }); }
  function approve() {
    var a = items[i]; busy(true);
    done[a.id] = 'ok';   /* set first: the store updates (and notifies) before the save returns */
    J8.approvals.approve(a.id).then(function () {
      var wn = when(a.scheduled_for || (a.extra || {}).scheduled_for), plat = (/linkedin|instagram|facebook/i.exec(where(a)) || [])[0];
      var to = a.to ? 'It goes to ' + a.to : plat ? 'It posts on ' + ({ linkedin: 'LinkedIn', instagram: 'Instagram', facebook: 'Facebook' })[plat.toLowerCase()] : 'It goes out';
      try { window.parent.postMessage({ j8: 'decided', id: a.id }, location.origin); } catch (e2) { }
      last = { a: a, at: Date.now(), to: byHand(a) ? 'You post it yourself' : to + (wn && wn.indexOf('Goes out ') === 0 ? ', ' + wn.slice(9) : '') };
      go(1);   /* 1.5.0: the line above the next draft (or the end screen) says what happened, with Undo; no toast on top of it */
    }, function (e) { delete done[a.id]; busy(false); show(e && e.code === 'conflict' ? 'Changed elsewhere. Reloading' : 'Not saved. Try again', null, true); J8.reload().catch(function () {}); });
  }
  function change(t) {
    var a = items[i]; busy(true); done[a.id] = 'chg';
    J8.inbox.send(a.product || 'p-general', 'Change request on "' + (a.label || a.id) + '": ' + t, null, a.id).then(function () {
      done[a.id] = 'chg'; delete drafts[a.id]; last = null; receipt = { a: a, text: t, at: Date.now() }; show('Saved'); showReceipt();
      try { window.parent.postMessage({ j8: 'decided', id: a.id }, location.origin); } catch (e2) { }
    }, function () { delete done[a.id]; busy(false); show('Not sent. Your words are still in the box. Try again', null, true); });
  }

  var tt;
  function show(m, undo, err) {
    toast.querySelector('span').textContent = m;
    toast.classList.toggle('err', !!err);
    undoBtn.hidden = !undo; undoBtn.onclick = undo ? function () { toast.classList.remove('show'); undo(); } : null;
    toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('show'); }, undo ? 5000 : 2200);
  }

  /* ---------- pinned comments on a live page ---------- */
  var pins = {};   /* item id -> [{y: document px, x: % of width, t: text}] */
  function frameScroll(fr) { try { return fr.contentWindow.scrollY || 0; } catch (e) { return 0; } }
  function drawPins(el) {
    var a = items[i], box = el.querySelector('.pins'), fr = el.querySelector('iframe'); if (!box || !fr) return;
    var sy = frameScroll(fr), list = pins[a.id] || [];
    box.querySelectorAll('.pin').forEach(function (n) { n.remove(); });
    list.forEach(function (p, k) { var d = document.createElement('span'); d.className = 'pin'; d.textContent = k + 1; d.title = p.t;
      d.style.left = p.x + '%'; d.style.top = (p.y - sy) + 'px'; d.hidden = (p.y - sy) < 0 || (p.y - sy) > box.clientHeight; box.appendChild(d); });
    var send = el.querySelector('[data-a=pins-send]');
    if (list.length && !send) { var b = document.createElement('button'); b.type = 'button'; b.className = 'vb vb-send'; b.dataset.a = 'pins-send'; el.querySelector('.vbar').insertBefore(b, el.querySelector('.vsp')); send = b; }
    if (send) send.textContent = 'Send ' + list.length + ' pinned comment' + (list.length === 1 ? '' : 's');
  }
  function wireFrame(el) {
    var fr = el.querySelector('iframe'); if (!fr) return;
    fr.addEventListener('load', function () { try { fr.contentWindow.addEventListener('scroll', function () { drawPins(el); }, { passive: true }); } catch (e) { } drawPins(el); });
    el.querySelector('.pins').addEventListener('click', function (e) {
      if (!el.classList.contains('pinning') || e.target.closest('.pin-ed')) return;
      var box = e.currentTarget, r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100, yv = e.clientY - r.top;
      var old = box.querySelector('.pin-ed'); if (old) old.remove();
      var f = document.createElement('form'); f.className = 'pin-ed'; f.style.left = Math.min(x, 60) + '%'; f.style.top = yv + 'px';
      f.innerHTML = '<input maxlength="300" placeholder="What should change here?" aria-label="Comment for this spot"><button type="submit" class="ico send" aria-label="Add pin"><svg aria-hidden="true"><use href="#i-send"/></svg></button>';
      box.appendChild(f); f.querySelector('input').focus();
      f.onsubmit = function (ev) { ev.preventDefault(); ev.stopPropagation(); var t = f.querySelector('input').value.trim(); f.remove(); if (!t) return;
        (pins[items[i].id] = pins[items[i].id] || []).push({ x: Math.round(x), y: Math.round(yv + frameScroll(el.querySelector('iframe'))), t: t }); drawPins(el); };
    });
  }
  function sendPins() {
    var a = items[i], list = pins[a.id] || []; if (!list.length) return;
    var lu = liveUrl(a), lines = list.map(function (p, k) { return (k + 1) + ') ' + p.t + '  [spot: ' + p.x + '% across, ' + p.y + 'px down the page]'; });
    busy(true); done[a.id] = 'chg';
    J8.inbox.send(a.product || 'p-general', 'Pinned comments on "' + (a.label || a.id) + '" (' + lu + '):\n' + lines.join('\n'), null, a.id).then(function () {
      delete pins[a.id]; receipt = { a: a, text: list.map(function (p, k) { return (k + 1) + ') ' + p.t; }).join('\n'), at: Date.now() }; show('Saved'); showReceipt();
    }, function () { delete done[a.id]; busy(false); show('Not sent. Try again', null, true); });
  }

  stage.addEventListener('error', function (e) { if (e.target && e.target.tagName === 'IMG') e.target.remove(); }, true);   /* a missing image is hidden, never a broken icon */
  stage.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
    var el = b.closest('.item');
    if (b.dataset.a === 'close') { closeMe(); return; }
    if (b.dataset.a === 'undo') { undoLast(); return; }
    if (b.dataset.a === 'win') { e.preventDefault(); var w = Math.min(980, screen.availWidth - 40), h = Math.min(900, screen.availHeight - 60);
      window.open(b.getAttribute('href'), 'j8win', 'popup=yes,width=' + w + ',height=' + h + ',left=' + Math.round((screen.availWidth - w) / 2) + ',top=30,noopener'); return; }
    if (b.dataset.a === 'frame') { e.preventDefault(); var box = el.querySelector('.inl'), u = b.getAttribute('href');
      if (box.dataset.u === u && !box.hidden) { box.hidden = true; return; }
      box.dataset.u = u; box.hidden = false; box.innerHTML = '<iframe src="' + esc(u) + '" title="' + esc(b.textContent) + '"></iframe>'; return; }
    if (b.dataset.a === 'next') { receipt = null; if (left()) i = next(1); render(1); return; }
    if (b.dataset.a === 'ok') approve();
    if (b.dataset.a === 'chg') { el.classList.add('asking'); el.querySelector('.ask input').focus(); }
    if (b.dataset.a === 'mic') dictate(b, el.querySelector('.ask input'));
    if (b.dataset.a === 'pin') { var on = !el.classList.contains('pinning'); el.classList.toggle('pinning', on); b.setAttribute('aria-pressed', on); b.textContent = on ? 'Done pinning' : 'Pin a comment'; }
    if (b.dataset.a === 'pins-send') sendPins();
  });
  stage.addEventListener('input', function (e) { var it = e.target.closest('.item'); if (it && e.target.name === 't') drafts[it.dataset.id] = e.target.value; });
  function typing() { var f = stage.querySelector('.ask input, .end textarea'); return !!(f && (f.value.trim() || document.activeElement === f)) || !!stage.querySelector('.pin-ed'); }
  var cnSaved = null;   /* the receipt for a note on a closed draft: kept across refreshes */
  stage.addEventListener('input', function (e) { if (e.target.closest('.cn')) drafts.cn = e.target.value; });
  stage.addEventListener('submit', function (e) {
    e.preventDefault();
    if (e.target.classList.contains('ask')) { var f = e.target.elements.t, v = f.value.trim(); if (!v) { f.focus(); return; } change(v); }
    if (e.target.classList.contains('cn')) { var cf = e.target, ct = cf.elements.t, cv = ct.value.trim(), ca = (J8.raw('approvals') || {})[ONE]; if (!cv) { ct.focus(); return; }
      cf.querySelector('button').disabled = true;
      J8.inbox.send((ca && ca.product) || (last && last.a.product) || 'p-general', cv, null, ONE).then(function () {
        delete drafts.cn; cnSaved = 'Saved at ' + hm(Date.now()) + '. The team has your note and usually answers within the hour.'; cf.outerHTML = '<p class="cnok" role="status">' + esc(cnSaved) + '</p>';
      }, function () { cf.querySelector('button').disabled = false; show('Not sent. Your words are still in the box. Try again', null, true); }); }
  });
  function dictate(btn, input) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { show('Voice is not available in this browser', null, true); return; }
    var r = new SR(); r.lang = dirOf(text(items[i])) === 'rtl' ? 'he-IL' : 'en-US'; r.interimResults = true;
    btn.classList.add('on');
    r.onresult = function (e) { input.value = [].map.call(e.results, function (x) { return x[0].transcript; }).join(''); };
    r.onend = function () { btn.classList.remove('on'); };
    r.onerror = function () { btn.classList.remove('on'); show('Could not hear that', null, true); };
    r.start();
  }
  addEventListener('keydown', function (e) {
    if (e.target.matches('input')) { if (e.key === 'Escape') { var it = e.target.closest('.item'); if (it) it.classList.remove('asking'); } return; }
    if (e.key === 'Escape' && EMBED) { closeMe(); return; }
    if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1);
  });
  var sx = null, sy = 0;
  stage.addEventListener('touchstart', function (e) { if (e.target.closest('input,button,a')) return; sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (sx === null) return; var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
  }, { passive: true });

  /* ---------- sign in (same account and session as the full J8NIX) ---------- */
  function gate(step, msg, typed) {
    signedOut = true; progress();
    var saved = typed || ''; if (!saved) try { saved = localStorage.getItem('j8v4:email') || ''; } catch (e) { }
    stage.innerHTML = '<div class="gate"><img class="wm" src="../brand/j8nix-wordmark-2026-11-17.svg" alt="J8NIX" width="138" height="48"><h1>Sign in to J8NIX</h1>'
      + (step === 'code' ? '<p>We sent a code to <b>' + esc(mail || 'your email') + '</b>. Type it here. <button type="button" class="lnk" id="chg">Change email</button></p><form id="f"><input name="v" inputmode="numeric" autocomplete="one-time-code" placeholder="Code" aria-label="Code" value="' + esc(step === 'code' ? (typed || '') : '') + '" required>'
        : '<p>We email you a short code. No password.</p><form id="f"><input name="v" type="email" autocomplete="email" placeholder="Your email" aria-label="Your email" value="' + esc(saved) + '" required>')
      + '<button class="btn ok" type="submit"><svg aria-hidden="true"><use href="#i-send"/></svg>' + (step === 'code' ? 'Sign in' : 'Email me a code') + '</button></form><div class="msg" role="alert">' + esc(msg || '') + '</div></div>';
    var f = document.getElementById('f'), cg = document.getElementById('chg');
    f.elements.v.focus(); if (cg) cg.onclick = function () { gate('email', '', mail); };
    var al = document.querySelector('.all'); if (al) al.hidden = true;
    f.onsubmit = function (e) {
      e.preventDefault(); var v = f.elements.v.value.trim(); f.querySelector('button').disabled = true;
      if (step === 'code') J8.auth.verifyCode(null, v).then(function (ok) { if (ok) { signedOut = false; start(); } else gate('code', 'That code did not work. Check it and try again.', v); }, function () { gate('code', 'That code did not work. Check it and try again.', v); });
      else J8.auth.sendLink(v).then(function () { mail = v; gate('code'); }, function () { gate('email', 'Could not send the email. Check the address.', v); });
    };
  }

  var wired = false;
  function start() {
    if (!wired) { wired = true; J8.on('approvals', function () { if (ready) refresh(); }); J8.on('comments', function () { if (ready) refresh(); }); J8.on('projects', function () { if (ready && !receipt && !typing()) render(0); }); }
    J8.connect().then(function (ok) {
      var st = J8.status();
      if (!ok && st.error === 'signed_out') { gate('email'); return; }
      if (!ok && st.error === 'no_org') { stage.innerHTML = '<div class="end"><h1>No workspace</h1><p>This account is not in the 3Shamrocks workspace.</p></div>'; return; }
      ready = true; items = []; refresh(); render(0);
    }, function () { gate('email', 'Could not connect. Try again.'); });
  }
  start();
})();
