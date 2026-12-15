/* © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
   J8NIX review 1.22.0 (15 Dec 2026, one model draft approves the rest of its template group; 1.21.1 14 Dec 2026, a card can say what happens after OK (extra.after_ok); the queue follows the money order in rank and leaves held drafts out; 1.20.0: the link-fix buttons stay in view on phones and the skipped question keeps its Answer link; 1.19.0: the receipt says where the post goes; 1.18.0: posts you share yourself say so under the question; 1.17.0: receipts say when the link stayed in the text; 1.16.0: one-line receipt, the link reason sits under the question; 1.15.0: drafts that wait on the question go last after Answer later; 1.14.0: the beta question is answered right on the draft that needs it; 1.13.0: link fix is the main button, one heading on the question; 1.12.0: Approve always in reach, why folded, drafts that hang on the open question wait for it; 1.11.0: the team question on its own screen first, one-tap link fix, real hide of Back to Today; 1.10.0: Approve first and the question after it, link-rule warning, notes folded; 1.9.0: receipts name the draft, the team question on top, one Close; 1.8.0: answers in place, plain names; was 1.7.0, Dave Markovich: "J8NIX ... must also upgrade to a >97/100 rate and grade"): nothing opens a new tab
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
  if (EMBED) document.documentElement.classList.add('embedded');   /* 1.10.0: the popup bar already shows J8NIX */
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
      .replace(/\b(?:is |was )?a file in (?:the repo|our files)\b/gi, 'is not on a link yet').replace(/\bThe 404\b/g, 'The broken link').replace(/\b404\b/g, 'broken link').replace(/\bYour Home\b/g, 'Today').replace(/\byour home screen\b/gi, 'Today').replace(/\b(?:on|to) staging\b/gi, 'on a private test page').replace(/\bstaging\b/gi, 'private test page').replace(/\b(?:in )?the repo\b/gi, 'in our files').replace(/,?\s*\bbuild \d+\b/gi, '')
      .replace(/\bas [\w.]+ \(([^)]+)\) page\b/i, ', $1 page').replace(/\b(?:post|prop|hol|ap)-\d{3,4}-[\w-]+\b/gi, 'this draft')
      .replace(/\b(?:Income hunter|Mac sender|Reply desk|Council hunter|Focus run|Comment desk|Holiday desk|Startup hunter|Agency hunter|Inbox watcher)\b/g, 'the team')
      .replace(/\bToday has one question about ([^.]+)\. When you tap it,/g, 'There is one question about $1 at the top of your drafts. When you answer it,').replace(/\bIt was planned for this morning\./g, 'It was set for this morning, so it goes out soon after you approve.').replace(/^Post this /, 'Post the ').replace(/^(?:Re|Fwd?):\s*/i, '').replace(/\s+\u00b7\s+/g, ', ').replace(/([.!?]\s+)([a-z])/g, function (m0, a0, b0) { return a0 + b0.toUpperCase(); }).trim().replace(/^[a-z]/, function (c) { return c.toUpperCase(); });
  }
  function list(v) { return v == null ? [] : Array.isArray(v) ? v : [v]; }
  function when(s) {
    if (!s) return '';
    var d = new Date(s);
    if (isNaN(d)) return '';   /* free-text times like 'today 13:00' go stale; only real dates are shown */
    var t = d.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jerusalem' });
    return (d < new Date() ? 'Was planned for ' : 'Goes out ') + t;
  }
  function where(a) { var c0 = String(a.channel || ''), pdf = /upload the pdf/i.test(c0); return plain(c0.replace(/\s*\((Dave posts it|[^)]*upload[^)]*)\)\s*/ig, ' ').replace(/\bDave['\u2019]s personal profile\b/i, 'your profile').replace(/\bDave['\u2019]s profile\b/i, 'your profile')).replace(/\s+,/g, ',').trim() + (pdf ? ', with a PDF' : ''); }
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
    var shots = P.imgs.length ? '<div class="shots">' + P.imgs.map(function (u, k) { return '<img loading="lazy" src="' + esc(u) + '" alt="' + esc('Image in the draft: ' + pname(a) + (P.imgs.length > 1 ? ', ' + (k + 1) + ' of ' + P.imgs.length : '')) + '">'; }).join('') + '</div>' : '';
    var links = openLinks(a, P);
    if (kind === 'site' && !body && P.imgs.length) return '<div class="view pics">' + shots + (links ? '<p>' + links + '</p>' : '') + '</div>';
    var head;
    var pg = /\bas\s+([^@(]+?)\s+(?:\(([^)]*)\)\s*)?page\b/i.exec(a.channel || ''), ig = /as\s+(@[\w.]+)/i.exec(a.channel || '');
    var author = pg ? (pg[2] || pg[1]) : ig ? ig[1] : 'Dave Markovich', ini = pg || ig ? author.replace(/^@/, '').slice(0, 2).toUpperCase() : 'DM';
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
    var pn = String(productName(a)).replace(/\s*\([^)]*\)\s*/g, ' ').trim(), ex = a.extra || {}, note = [];
    if (asked) { var as = plain(asked).replace(/\s*\((\d{1,2} [A-Z][a-z]{2})\)/, ' on $1').replace(/^[A-Z](?=[a-z])/, function (c) { return c.toLowerCase(); }); note.push('You asked for ' + as + (as.indexOf(pn) < 0 ? ', for ' + pn : '')); }
    else note.push('For ' + pn);
    var wn = when(a.scheduled_for || ex.scheduled_for); if (wn && !ask) note.push(wn);
    var self = byHand(a) ? '<p class="selfp">You post this one yourself. After you approve, the text is ready to copy here.</p>' : '';
    var dn = doneNote(a), back = dn ? '<details class="back"><summary>Changed after your note</summary><p dir="auto">You wrote: \u201c' + esc(plain(dn.text)) + '\u201d</p></details>' : '';
    var body0 = a.kind === 'post' ? String(text(a) || '') : '', lnk = /linkedin/i.test(w + ' ' + (a.channel || '')) && /https?:\/\/\S+/.test(body0);
    LNK = lnk; var warn = lnk ? '<p class="attn">The link is in the post text. Your rule puts links in the first comment.</p>' : '';
    s = s.replace(/^Post the (.+? post) (on|in) /, 'Share the $1 $2 ');
    var dn2 = doneNote(a);
    return '<div class="why"><p>' + s + '</p>' + self + warn + '<details class="whyd"><summary>Why this draft</summary><p>' + esc(note.join('. ')) + '.</p>' + (dn2 ? '<p dir="auto">Changed after your note: \u201c' + esc(plain(dn2.text)) + '\u201d</p>' : '') + '</details></div>';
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
    /* 1.21.0: due today first, then the money order the team set in rank, then income products, then due date */
    var k = function (a) { var d = dueOf(a), r = Number(a.rank); return { g: d != null && d <= eod ? 0 : 1, r: a.rank != null && a.rank !== '' && !isNaN(r) ? r : 999, d: d == null ? Infinity : d, m: INCOME[a.product] ? 0 : 1 }; };
    var S = L.map(function (a, n) { return { a: a, n: n, k: k(a) }; }).sort(function (x, y) { return x.k.g - y.k.g || x.k.r - y.k.r || x.k.m - y.k.m || x.k.d - y.k.d || x.n - y.n; }).map(function (o) { return o.a; });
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
    var AP = J8.raw('approvals') || {}, a = AP[ONE];
    if (!a) {
      var nv = Object.keys(AP).map(function (k) { return Object.assign({ id: k }, AP[k]); }).filter(function (x) { return x.extra && x.extra.replaces === ONE; })[0];
      if (nv && (nv.status || 'pending') === 'pending') return { h: 'There is a new version', p: 'The team replaced this draft with a new version. It waits for your OK.', gone: true, nv: nv.id };
      if (nv) return { h: 'This draft was replaced', what: title(nv), p: 'The team replaced it with a new version, which is already ' + ({ sent: 'sent', approved: 'approved', edited: 'approved', queued: 'in the send line', killed: 'stopped' }[nv.status] || 'decided') + '.', gone: true };
      return { h: 'This draft is not here any more', p: 'It was taken out of J8NIX, so nothing will go out from this link.', gone: true, hint: 'For example: what happened to this draft?' };
    }
    var st = a.status || 'pending', H = { sent: 'Already sent', approved: 'Already approved', edited: 'Already approved', queued: 'Already in the send line', killed: 'Stopped' }[st];
    if (!H) return null;
    var at = t(a.sent_at || a.decided_at), dt = at ? new Date(at) : null, today = dt && dt.toDateString() === new Date().toDateString();
    var on = dt ? (today ? ' today' : ' on ' + dt.toLocaleString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Asia/Jerusalem' })) + ' at ' + hm(at) : '';
    var nm = a.kind === 'application' && a.to ? pname(a) : '', what = nm ? '' : a.kind === 'email' && a.subject ? plain(a.subject) : title(a);
    var lead = nm || 'It', P = { sent: lead + ' went out' + on + '. You’re all set here.', approved: 'You approved it' + on + '. It goes out on its planned time.', edited: 'You approved it with your change' + on + '. It goes out on its planned time.', queued: lead + ' is in the send line. You’re all set here.', killed: 'You stopped it' + on + '. It will not go out.' }[st];
    if (a.kind === 'email' && a.to) P = (st === 'sent' || st === 'queued' ? 'Email to ' : 'Your email to ') + plain(a.to) + '. ' + P;
    return { h: H, what: what ? short(what, 120) : '', p: P, a: a };
  }
  function subj(a) {   /* "Is this Launch Sprint page ready ...?" reads as "The Launch Sprint page" */
    var x = first(title(a)).replace(/\?$/, ''), m = /^(?:is|are) (?:this|the) (.+?) (?:ready|ok|good|right|done)\b/i.exec(x) || /^Post (?:this|the) (.+?)(?: on | in | right after|$)/i.exec(x);
    return m ? 'The ' + m[1] : short(x, 90);
  }
  function pending() { return order(all().filter(function (a) { return !openNote(a) || done[a.id] === 'ok'; })); }
  function withTeam() { return all().filter(function (a) { return openNote(a) && done[a.id] !== 'ok'; }); }
  function short(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '\u2026' : s; }
  function first(x) { x = String(x || ''); var m = /^(.{12,}?[.?!])\s/.exec(x); return m ? m[1] : x; }
  function recName(a) { var w = where(a) || a.channel || '', pl = (/linkedin|instagram|facebook/i.exec(w) || [])[0], k = a.kind === 'post' ? (pl ? { linkedin: 'LinkedIn', instagram: 'Instagram', facebook: 'Facebook' }[pl.toLowerCase()] + ' post' : 'Post') : a.kind === 'email' ? 'Email' + (a.to ? ' to ' + plain(String(a.to).split(/\s*[\u00b7,(]/)[0]) : '') : a.kind === 'application' ? 'Job application' : 'Draft'; return k; }
  function pname(a) {   /* 1.9.0: "the 2027 council budget post", "your job application to MIND" */
    var ask = plain(String(a.ask || (a.extra || {}).ask || a.label || '')), m = /^Post (?:this|the) (.+?)(?: on | in | right after|\?|$)/i.exec(ask);
    if (m) return 'The ' + m[1].replace(/\s*\([^)]*\)/g, '') + (/\bpost$/i.test(m[1]) ? '' : ' post');
    if (a.kind === 'application' && a.to) return 'Your job application to ' + plain(a.to).replace(/,\s*/, ' (').replace(/^([^(]+\(.*)$/, '$1)');
    if (a.kind === 'email' && a.to) return 'Your email to ' + plain(String(a.to).split(/\s*[\u00b7,(]/)[0]);
    return recName(a);
  }
  function hint(a) { var k = a && a.kind; return k === 'email' || k === 'application' ? 'For example: follow up next week' : k === 'site' ? 'For example: add the price table' : k === 'post' ? 'For example: post it again next week' : 'For example: make it shorter'; }
  function title(a) { if ((a.kind === 'email' || /^send by\b|^post\b$/i.test(String(a.ask || (a.extra || {}).ask || a.label || '').trim())) && (a.subject || a.to)) return plain(a.subject ? a.subject + (a.to ? ', to ' + a.to : '') : 'Email to ' + a.to); if (a.kind === 'application' && a.to) return plain('Job application to ' + a.to); return plain(String(a.ask || (a.extra || {}).ask || a.label || '').replace(/:\s*needs your OK/i, '').replace(/\?$/, '')) || productName(a); }
  function team() {
    var box = document.getElementById('team'), L = withTeam(), open = box.classList.contains('open');
    if (box.querySelector('textarea') && [].some.call(box.querySelectorAll('textarea'), function (x) { return x.value.trim() || document.activeElement === x; })) return;
    box.hidden = !ready || !L.length || !!stage.querySelector('.qfirst') || !!(ONE && !items.length && L.some(function (a) { return a.id === ONE; })); if (box.hidden) { box.innerHTML = ''; return; }
    box.innerHTML = '<button type="button" aria-expanded="' + open + '">' + L.length + (L.length === 1 ? ' draft is' : ' drafts are') + ' being redone after your notes. They come back here.</button><ul>'
      + L.map(function (a) { var m = openNote(a), r = lastLine(m.reply);
        var x = openT[a.id] ? ' class="x"' : '';
        return '<li' + x + ' data-id="' + esc(a.id) + '"><button type="button" aria-expanded="' + !!openT[a.id] + '"><b dir="auto">' + esc(title(a)) + '</b><span dir="auto">You wrote at ' + esc(hm(m.at)) + ': ' + esc(plain(m.text)) + '</span></button>'
          + '<div class="tx"><p dir="auto">' + esc(r ? 'Team: ' + plain(r) : 'The team has not answered yet.') + '</p>' + '' + '<form class="tn"><textarea name="t" rows="1" placeholder="Add to your note" aria-label="Add to your note on ' + esc(title(a)) + '"></textarea><button type="submit" class="ico send" aria-label="Send"><svg aria-hidden="true"><use href="#i-send"/></svg></button></form></div></li>'; }).join('') + '</ul>';
  }
  var openT = {}, qSaved = '';
  function qTask() { var T = J8.raw('tasks') || {}; return Object.keys(T).map(function (k) { return Object.assign({ id: k }, T[k]); }).filter(function (k) { return String(k.owner || '').toLowerCase() === 'dave' && (k.status || 'open') === 'open' && k.extra && k.extra.ask && k.extra.ask.options && !k.extra.routine; }).sort(function (a, b) { return String(b.created || b.updated_at || '').localeCompare(String(a.created || a.updated_at || '')); })[0]; }
  function qBox() {   /* 1.8.0: the team's one question is answered right here, no jump to another screen */
    if (qSaved) return '<p class="qok" role="status">' + esc(qSaved) + '</p>';
    var k = qTask(); if (!k) return '';
    return '<div class="qa"><p dir="auto"><b>' + esc(plain(k.title)) + '</b></p><div class="qo">' + k.extra.ask.options.map(function (v) { return '<button type="button" class="btn ghost" data-a="qans" data-id="' + esc(k.id) + '" data-v="' + esc(String(v)) + '">' + esc(String(v)) + '</button>'; }).join('') + '</div></div>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a=qans]'); if (!b) return; e.preventDefault();
    var id = b.dataset.id, v = b.dataset.v, k = (J8.raw('tasks') || {})[id] || {};
    [].forEach.call(b.parentNode.querySelectorAll('button'), function (z) { z.disabled = true; });
    J8.inbox.send(k.project_id || 'p-general', v, id).then(function () { return J8.tasks.done(id); }).then(function () { qSaved = 'Saved: "' + v + '". The team takes it from here.'; team(); if (ready && !ONE && !receipt) render(0); }, function () { [].forEach.call(b.parentNode.querySelectorAll('button'), function (z) { z.disabled = false; }); });
  });
  function qHash() { var T = J8.raw('tasks') || {}, L = Object.keys(T).map(function (k) { return Object.assign({ id: k }, T[k]); }).filter(function (k) { return String(k.owner || '').toLowerCase() === 'dave' && (k.status || 'open') === 'open' && k.extra && k.extra.ask; }).sort(function (a, b) { return String(b.created || b.updated_at || '').localeCompare(String(a.created || a.updated_at || '')); }); return L[0] && /^[\w-]{1,80}$/.test(L[0].id) ? '/' + L[0].id : ''; }
  document.addEventListener('click', function (e) { var g = e.target.closest('[data-a=today]'); if (!g || !EMBED) return; e.preventDefault(); try { window.parent.postMessage({ j8: 'go', to: '#today' + qHash() }, location.origin); } catch (e2) { } });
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
    if (qSkip && !qSaved) fresh = fresh.filter(function (a) { return !hangs(a); }).concat(fresh.filter(hangs));   /* 1.15.0 */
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
    document.getElementById('count').textContent = !ready ? (signedOut ? '' : 'Opening') : !n ? (ONE ? 'This draft' : 'Nothing to review') : ONE ? (l ? 'One draft for your OK' : 'Done') : l ? (items.indexOf(items[i]) + 1) + ' of ' + n + (n - l ? ', ' + (n - l) + ' done' : ' to review') : 'All ' + n + ' reviewed';
    var fl = document.querySelector('.all'); if (fl) fl.hidden = EMBED || signedOut;
    document.getElementById('bar').innerHTML = items.map(function (a, k) { return '<i class="' + (done[a.id] ? 'done' : k === i && l ? 'now' : '') + '"></i>'; }).join('');
  }
  function render(dir) {
    progress();
    if (!ready) return;
    if (receipt) { showReceipt(); return; }
    if (!left()) {
      var c = ONE && !items.length ? closed() : null, wt = !c && ONE && !last && withTeam().filter(function (a) { return a.id === ONE; })[0];
      if (wt) { var wn0 = openNote(wt), wr = lastLine(wn0.reply); var by = /\bby (\d{1,2} [A-Z][a-z]{2})\b/.exec(wr || ''); c = { h: 'With the team', p: subj(wt) + ' is with the team after your note. ' + (by ? 'It comes back to you by ' + by[1] + '.' : 'It comes back here for your OK.'), a: wt, full: wn0.text ? 'You wrote at ' + hm(wn0.at) + ': ' + plain(wn0.text) + (wr ? '\nTeam: ' + plain(wr) : '') : '', fullT: wr ? 'Read your note and the team\u2019s answer' : 'Read your note' }; }
      var h = c ? c.h : last && done[last.a.id] === 'ok' ? 'Approved' : ONE || PROJ ? 'Done here' : 'All clear', p = c ? c.p : last && done[last.a.id] === 'ok' ? pname(last.a) + ' was approved at ' + hm(last.at) + (last.lnk || '') + '. ' + last.to + '.' : ONE ? 'Your answer is saved. J8 takes it from here.' : 'Nothing waits for you. J8 takes it from here.';
      var nb = (c && (c.a || ONE)) || (ONE && last), undoL = !c && last && done[last.a.id] === 'ok' && !last.sent;
      var more = (ONE || PROJ) && J8.approvals.pending().filter(function (a) { return a.kind !== 'template' && !openNote(a); }).length;
      stage.innerHTML = '<div class="end"><h1>' + esc(h) + '</h1>' + (c && c.what ? '<p class="what" dir="auto"><bdi>' + esc(c.what) + '</bdi></p>' : '') + '<p>' + esc(p).replace(/&quot;([^&]{1,200}?)&quot;|"([^"]{1,200}?)"/, function (m0, x, y) { return '"<bdi>' + (x || y) + '</bdi>"'; }) + '</p>'
        + (!c && last && done[last.a.id] === 'ok' ? bulkBox(last.a) : c && c.a && /^(approved|edited)$/.test(c.a.status || '') ? bulkBox(Object.assign({ id: ONE }, c.a)) : '')
        + (c && c.full ? '<details class="full"><summary>' + esc(c.fullT || 'Read the team\u2019s full answer') + '</summary><p dir="auto">' + esc(c.full) + '</p></details>' : '')
        + (c && c.nv ? '<a class="btn ok" href="./?id=' + encodeURIComponent(c.nv) + (EMBED ? '&embed=1' : '') + '"><svg aria-hidden="true"><use href="#i-send"/></svg>Open the new version</a>' : c && c.gone && !more ? '<a class="btn ok" href="./' + (EMBED ? '?embed=1' : '') + '"><svg aria-hidden="true"><use href="#i-send"/></svg>Open your drafts</a>' : '')
        + (more ? '<a class="btn ok" href="./' + (EMBED ? '?embed=1' : '') + '"><svg aria-hidden="true"><use href="#i-send"/></svg>' + (qTask() && !qSaved ? 'Review 1 question and ' + (more === 1 ? '1 draft' : more + ' drafts') : 'Review the next ' + (more === 1 ? 'draft' : more + ' drafts')) + '</a>' : '')
        + (undoL ? '<p><button type="button" class="undo" data-a="undo">Undo the approval</button></p>' : '')
        + (cnSaved ? '<p class="cnok" role="status">' + esc(cnSaved) + '</p>' : nb ? '<form class="cn" autocomplete="off"><label for="cnt">Something to add or fix? Tell the team.</label><div class="cnr"><textarea id="cnt" name="t" rows="2" maxlength="400" placeholder="' + esc((c && c.hint) || hint((c && c.a) || (last && last.a))) + '">' + esc(drafts.cn || '') + '</textarea><button type="submit" class="btn chg"><svg aria-hidden="true"><use href="#i-send"/></svg>Send</button></div></form>' : '')
        + (EMBED ? '' : more ? '' : '<p><a href="../v21/#today">Back to Today</a></p>') + '</div>';
      var cb = stage.querySelector('.end .btn'); if (cb && !nb) cb.focus();
      return;
    }
    if (!ONE && !qSkip && !qSaved && qTask()) { renderQ(); return; }
    if (done[items[i].id]) i = next(1);
    var a = items[i];
    var el = document.createElement('article');
    el.className = 'item' + (dir ? (dir > 0 ? ' in-r' : ' in-l') : '');
    el.setAttribute('aria-label', productName(a)); el.dataset.id = a.id;
    var qb = !ONE ? qBox() : '';
    el.innerHTML = (qSaved && !last ? qb : '') + (last && done[last.a.id] === 'ok' ? '<p class="lastok" role="status"><svg aria-hidden="true"><use href="#i-ok"/></svg><span>Approved at ' + esc(hm(last.at)) + ': <b dir="auto">' + esc(pname(last.a)) + '</b>. ' + esc(last.to + (last.lnk || '')) + '.</span>' + (byHand(last.a) ? '<button type="button" class="undo" data-a="copy">Copy post</button>' + (/linkedin/i.test(where(last.a) || last.a.channel || '') ? '<a class="undo" href="https://www.linkedin.com/feed/?shareActive=true" target="_blank" rel="noopener">Open LinkedIn</a>' : '') : '') + '<button type="button" class="undo" data-a="undo">Undo</button></p>' : '') + view(a) + (a.extra && a.extra.model && grp(a).length ? '<p class="selfp">This is the model for ' + grp(a).length + ' more drafts written the same way. After you approve it, one tap approves them all. Nothing goes out until you say Run it again.</p>' : '') + why(a)
      + (hangs(a) ? '<div class="acts hold"><p>This draft talks about the beta. Answer this first, then Approve shows here:</p>' + qBox() + (items.filter(function (z) { return !done[z.id]; }).length > 1 ? '<button type="button" class="btn ghost" data-a="later">Skip this draft for now</button>' : '') : LNK ? '<div class="acts lnkfix"><button class="btn ok" data-a="mvlink"><svg aria-hidden="true"><use href="#i-chg"/></svg>Send back to move the link</button><button class="btn ghost" data-a="ok"><svg aria-hidden="true"><use href="#i-ok"/></svg>Approve with the link in the text</button>' : '<div class="acts"><button class="btn ok" data-a="ok"><svg aria-hidden="true"><use href="#i-ok"/></svg>Approve</button>')
      + '<button class="btn chg" data-a="chg"><svg aria-hidden="true"><use href="#i-chg"/></svg>Comment or change</button></div>'

      + '<form class="ask" autocomplete="off"><input name="t" maxlength="400" placeholder="What should change?" aria-label="What should change?">'
      + '<button type="button" class="ico mic" data-a="mic" aria-label="Say it"><svg aria-hidden="true"><use href="#i-mic"/></svg></button>'
      + '<button type="submit" class="ico send" aria-label="Send change"><svg aria-hidden="true"><use href="#i-send"/></svg></button></form>'
      + (!ONE && qSkip && !qSaved && qTask() && !(items[i] && hangs(items[i])) ? '<p class="selfh">The team\u2019s question still waits for you. <button type="button" class="lnk" data-a="qback">Answer it now</button></p>' : '');
    stage.replaceChildren(el);
    if (drafts[a.id]) { el.classList.add('asking'); el.querySelector('.ask input').value = drafts[a.id]; }
    wireFrame(el);
    if (dir) requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.remove('in-r', 'in-l'); }); });
  }
  var qSkip = false, LNK = false;
  function hangs(a) {   /* 1.12.0: the open question is about the beta, and this draft speaks about the beta */
    var k = !ONE && !qSaved && qTask(); if (!k || !/\bbeta\b/i.test(k.title || '')) return false;
    return /\bbeta\b|closed test|\u05d1\u05d8\u05d0|\u05d1\u05d3\u05d9\u05e7\u05d4 \u05e1\u05d2\u05d5\u05e8\u05d4/i.test(String(text(a) || ''));
  }
  function renderQ() {   /* 1.11.0: the team's question gets its own screen, before the drafts it changes */
    var c = document.getElementById('count'); if (c) c.textContent = 'One question first';
    var bq = document.getElementById('bar'); if (bq) bq.innerHTML = '<i class="now q"></i>' + bq.innerHTML.replace(/ class="now"/g, '');
    stage.innerHTML = '<article class="item qfirst">' + qBox()
      + '<p class="rw">The team needs your answer before the drafts that depend on it.</p>'
      + '<form class="qn" autocomplete="off"><label for="qnt">Something else? Tell the team.</label><div class="cnr"><textarea id="qnt" name="t" rows="1" maxlength="400" placeholder="For example: production goes live on 20 Dec"></textarea><button type="submit" class="btn chg"><svg aria-hidden="true"><use href="#i-send"/></svg>Send</button></div></form>'
      + '<p><button type="button" class="lnk" data-a="qskip">Answer later and see the drafts</button></p></article>';
    team();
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
  /* 1.22.0 (15 Dec 2026, Dave Markovich: "show me ONE to approve for all others"): a model draft (extra.model) stands for every
     pending draft with the same extra.template_group. After he approves the model, one tap approves the rest; one tap undoes them. */
  var bulk = null, bulkFor = null;
  function grp(a) { var g = a && a.extra && a.extra.template_group; return g ? J8.approvals.pending().filter(function (x) { return x.id !== a.id && x.extra && x.extra.template_group === g && !done[x.id]; }) : []; }
  function bulkBox(a) {
    var g = a && a.extra && a.extra.template_group; if (!g) return ''; bulkFor = a;
    if (bulk && bulk.g === g) {
      if (bulk.run) return '<p class="cnok" role="status">Approving ' + bulk.ok + ' of ' + bulk.ids.length + '…</p>';
      return '<p class="cnok" role="status">' + (bulk.undone ? 'Undone. Those ' + bulk.okIds.length + ' drafts are back in your list.' : bulk.ok + ' more approved, written the same way.' + (bulk.fail ? ' ' + bulk.fail + (bulk.fail === 1 ? ' could not be saved and stays in your list.' : ' could not be saved and stay in your list.') : '') + ' ' + (a.extra.after_bulk || 'Nothing goes out until you say Run it again.')) + '</p>'
        + (bulk.undone || !bulk.ok ? '' : '<p><button type="button" class="undo" data-a="bulkundo">Undo all ' + bulk.ok + '</button></p>');
    }
    var L = grp(a); if (!L.length) return '';
    return '<button type="button" class="btn ok" data-a="bulk"><svg aria-hidden="true"><use href="#i-ok"/></svg>Approve the other ' + L.length + ', written the same way</button>';
  }
  function bulkApprove(a) {
    var L = grp(a); if (!L.length) return;
    bulk = { g: a.extra.template_group, ids: L.map(function (x) { return x.id; }), ok: 0, fail: 0, run: true, okIds: [] }; render(0);
    L.reduce(function (pr, x) { return pr.then(function () { done[x.id] = 'ok'; return J8.approvals.approve(x.id).then(function () { bulk.ok++; bulk.okIds.push(x.id); }, function () { delete done[x.id]; bulk.fail++; }); }); }, Promise.resolve())
      .then(function () { bulk.run = false; render(0); show(bulk.ok + ' approved'); });
  }
  function bulkUndo() {
    if (!bulk || bulk.run) return; var ids = bulk.okIds.slice(); bulk.run = true; render(0);
    ids.reduce(function (pr, id) { return pr.then(function () { return J8.approvals.undo(id).then(function () { delete done[id]; }, function () { }); }); }, Promise.resolve())
      .then(function () { bulk.run = false; bulk.undone = true; render(0); show('Undone'); });
  }
  function approve() {
    var a = items[i]; busy(true);
    done[a.id] = 'ok';   /* set first: the store updates (and notifies) before the save returns */
    J8.approvals.approve(a.id).then(function () {
      var wn = when(a.scheduled_for || (a.extra || {}).scheduled_for), plat = (/linkedin|instagram|facebook/i.exec(where(a)) || [])[0];
      var P0 = plat ? ({ linkedin: 'LinkedIn', instagram: 'Instagram', facebook: 'Facebook' })[plat.toLowerCase()] : '', pgm = /\bas\s+[^@(]+?\s+(?:\(([^)]*)\)\s*)?page\b/i.exec(a.channel || '') || /,\s*([^,]+?) page\b/i.exec(where(a));
      var ok0 = (a.extra || {}).after_ok, to = ok0 ? plain(String(ok0)) : a.to ? 'It goes to ' + a.to : plat ? 'It goes up on ' + (pgm && pgm[1] ? 'the ' + pgm[1] + ' ' + P0 + ' page' : P0) : 'It goes out';
      try { window.parent.postMessage({ j8: 'decided', id: a.id }, location.origin); } catch (e2) { }
      last = { lnk: LNK && stage.querySelector('.acts.lnkfix') ? ' with the link in the post text' : '', a: a, at: Date.now(), to: byHand(a) ? 'Now copy it and post it on your ' + (P0 || 'page') : to + (wn && wn.indexOf('Goes out ') === 0 ? ', ' + wn.slice(9) : '') };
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
    if (b.dataset.a === 'qskip') { qSkip = true; var hq = items.filter(function (a) { return !done[a.id] && hangs(a); }); items = items.filter(function (a) { return hq.indexOf(a) < 0; }).concat(hq); i = Math.max(0, items.findIndex(function (a) { return !done[a.id]; })); render(0); return; }
    if (b.dataset.a === 'later') { go(1); return; }
    if (b.dataset.a === 'qback') { qSkip = false; render(0); return; }
    if (b.dataset.a === 'mvlink' && items[i]) { change('Move the link to the first comment, as my rule says.'); return; }
    if (b.dataset.a === 'undo') { undoLast(); return; }
    if (b.dataset.a === 'copyc' && items[i]) { var tc = text(items[i]) || ''; try { navigator.clipboard.writeText(tc).then(function () { b.textContent = 'Copied'; }, function () { b.textContent = 'Copy failed'; }); } catch (e4) { b.textContent = 'Copy failed'; } return; }
    if (b.dataset.a === 'copy' && last) { var tx = text(last.a) || ''; var ok = function () { b.textContent = 'Copied'; }; try { navigator.clipboard.writeText(tx).then(ok, function () { b.textContent = 'Copy failed'; }); } catch (e3) { b.textContent = 'Copy failed'; } return; }
    if (b.dataset.a === 'win') { e.preventDefault(); var w = Math.min(980, screen.availWidth - 40), h = Math.min(900, screen.availHeight - 60);
      window.open(b.getAttribute('href'), 'j8win', 'popup=yes,width=' + w + ',height=' + h + ',left=' + Math.round((screen.availWidth - w) / 2) + ',top=30,noopener'); return; }
    if (b.dataset.a === 'frame') { e.preventDefault(); var box = el.querySelector('.inl'), u = b.getAttribute('href');
      if (box.dataset.u === u && !box.hidden) { box.hidden = true; return; }
      box.dataset.u = u; box.hidden = false; box.innerHTML = '<iframe src="' + esc(u) + '" title="' + esc(b.textContent) + '"></iframe>'; return; }
    if (b.dataset.a === 'next') { receipt = null; if (left()) i = next(1); render(1); return; }
    if (b.dataset.a === 'ok') approve();
    if (b.dataset.a === 'bulk' && bulkFor) { bulkApprove(bulkFor); return; }
    if (b.dataset.a === 'bulkundo') { bulkUndo(); return; }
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
    if (e.target.classList.contains('qn')) { var qf = e.target, qv = qf.elements.t.value.trim(), qk = qTask(); if (!qv || !qk) { qf.elements.t.focus(); return; }
      qf.querySelector('button').disabled = true;
      J8.inbox.send(qk.project_id || 'p-general', qv, qk.id).then(function () { qSaved = 'Saved at ' + hm(Date.now()) + ': "' + qv + '". The team takes it from here.'; render(0); }, function () { qf.querySelector('button').disabled = false; show('Not sent. Your words are still in the box. Try again', null, true); });
      return; }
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
    stage.innerHTML = '<div class="gate"><h1>Sign in to J8NIX</h1>'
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
