/* © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
   J8NIX Lists 1.0.0 (29 Dec 2026). Dave Markovich, 29 Dec: "Can you run the lead generation, lead conversion, cvs and interviews
   and all things organized, clear to see and follow and easy to manage manually, when your tokens are out?"
   GOAL LINE: J8NIX, for Dave, phone and laptop. The one action: do the next move on a lead or a job. Money: no warm lead goes cold when Claude is out.
   SOURCE OBJECT: Work Order (one line per job of work: who, stage, next move, date, whose move), on J8NIX's own route line for the stages.
   Five lists on one screen: Today, Leads, Jobs, Projects, Files. Everything is read and saved straight to J8NIX's own records.
   No Claude, no routine and no server job is needed for any of it. Reads: J8.crm (j8_leads.extra.crm), projects.extra.hand, project p-files.
   Revert: git revert, or drop 'lists' from TABS and ROUTES in v22.js. */
(function () {
  'use strict';
  var VER = '1.2.0', TZ = 'Asia/Jerusalem', MAIL = 'https://mail.google.com/mail/?authuser=dave@3shamrocks.com';
  var S = { seg: 'today', open: null, form: null, q: '', all: {}, box: null, state: 'idle', texts: {}, draft: safe(function () { return JSON.parse(localStorage.getItem('j8lists:draft')); }, {}) };
  function J() { return window.J8; }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"'`]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[c]; }); }
  function safe(f, d) { try { var v = f(); return v == null ? d : v; } catch (e) { return d; } }
  function today(n) { return new Date(Date.now() + (n || 0) * 864e5).toLocaleDateString('en-CA', { timeZone: TZ }); }
  function later(n) { var d = today(n); return new Date(d + 'T12:00:00Z').getUTCDay() === 6 ? today(n + 1) : d; }   /* never lands on Shabbat */
  function nice(d) {
    if (!d) return ''; var t0 = today(); if (d === t0) return 'today'; if (d === today(1)) return 'tomorrow'; if (d === today(-1)) return 'yesterday';
    var x = new Date(d + 'T12:00:00Z'), o = { day: 'numeric', month: 'short', timeZone: 'UTC' }; if (d.slice(0, 4) !== t0.slice(0, 4) && Math.abs(x - Date.now()) > 150 * 864e5) o.year = 'numeric';
    return x.toLocaleDateString('en-GB', o);
  }
  function days(d) { return d ? Math.round((new Date(today() + 'T12:00:00Z') - new Date(d + 'T12:00:00Z')) / 864e5) : 0; }
  function when(z) { if (!z) return ''; var d = new Date(z); return nice(d.toLocaleDateString('en-CA', { timeZone: TZ })) + ' at ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: TZ }); }
  function link(u) { return /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : ''; }

  /* ---------- stages: the same road for leads and jobs, his words for each ---------- */
  var ST = {
    lead: { todo: 'To contact', sent: 'Contacted', ans: 'Answered', meet: 'Meeting', offer: 'Offer sent', won: 'Won', closed: 'Closed', unk: 'Not known' },
    job: { todo: 'To apply', sent: 'CV sent', ans: 'Answered', meet: 'Interview', offer: 'Job offer', won: 'Hired', closed: 'Closed', unk: 'Not known' }
  };
  var ROAD = ['todo', 'sent', 'ans', 'meet', 'offer', 'won'], WARM = { ans: 3, meet: 4, offer: 5 };
  var PROD = [['p-services', 'Design'], ['p-a11y', 'Website check'], ['p-command', 'SH✡MER Command']];
  function prod(p) { return p === 'p-a11y' ? 'Website check' : /command|shomer/i.test(p || '') || /SH.MER/.test(p || '') ? 'SH✡MER Command' : p === 'p-jobs' ? '' : 'Design'; }
  var GRP = [['sell', 'Selling now'], ['build', 'Building'], ['wait', 'Waiting'], ['pause', 'Paused'], ['stop', 'Stopped']];
  var WHO = [['you', 'You'], ['them', 'Them'], ['claude', 'Claude'], ['none', 'Nobody']];

  /* one plain state per record: whose move it is today, and is it stuck */
  function look(r) {
    var c = r.crm, x = { id: r.id, r: r, c: c, st: c.st || 'unk', who: c.who || 'none', due: c.due || '', mine: false, stuck: '', tag: '', auto: false };
    if (c.auto) {
      var gone = Date.now() > Date.parse(c.auto.replace(' ', 'T') + ':00+02:00');
      if (!gone) { x.auto = true; x.tag = 'Goes out by itself ' + nice(c.auto.slice(0, 10)); return x; }
      if (x.st === 'todo') { x.st = 'sent'; x.next = 'Was set to go out by itself ' + nice(c.auto.slice(0, 10)) + '. Wait for an answer.'; }
      x.who = 'them'; if (x.due <= c.auto.slice(0, 10)) x.due = '';
    }
    if (x.st === 'closed' || x.st === 'unk') return x;
    var late = x.due && x.due < today();
    if (x.who === 'you') { x.mine = !x.due || x.due <= today(); if (late) x.stuck = 'Was due ' + nice(x.due); }
    else if (late) { x.mine = true; x.stuck = 'No answer by ' + nice(x.due); }
    else if (WARM[x.st] && !x.due && days(c.at) >= 5) { x.stuck = 'Quiet for ' + days(c.at) + ' days'; }
    x.tag = x.mine ? 'Your move' : x.who === 'you' ? 'Your move ' + nice(x.due) : x.who === 'claude' ? 'Claude' : x.who === 'none' ? '' : 'Their move';
    return x;
  }
  function crm(k) { return safe(function () { return J().crm.list(); }, []).filter(function (r) { return r.crm && (r.crm.k || 'lead') === k; }).map(look); }
  function lookP(p) {
    var h = p.hand, x = { id: p.id, p: p, c: h, who: h.who || 'none', due: h.due || '', mine: false, stuck: '', tag: '' };
    if (h.g === 'pause' || h.g === 'stop') return x;
    var late = x.due && x.due < today();
    x.mine = (x.who === 'you' && (!x.due || x.due <= today())) || !!late; if (late) x.stuck = 'Was due ' + nice(x.due);
    x.tag = x.mine ? 'Your move' : x.who === 'you' ? 'Your move ' + nice(x.due) : x.who === 'claude' ? 'Claude' : x.who === 'auto' ? 'Goes by itself ' + nice(x.due) : x.who === 'them' ? 'Their move' : '';
    return x;
  }
  function projs() { var o = safe(function () { return J().raw('projects'); }, {}); return Object.keys(o).filter(function (k) { return o[k].hand; }).map(function (k) { return lookP(Object.assign({ id: k }, o[k])); }).sort(function (a, b) { return (a.c.o || 99) - (b.c.o || 99); }); }
  function files() { return safe(function () { return J().raw('projects')['p-files'].files; }, []); }
  /* money first: warm leads, then warm jobs, then new leads, new jobs */
  function rank(x) { var w = WARM[x.st] || 0, l = (x.c.k || 'lead') === 'lead'; return (l ? 0 : 1) + (w ? 0 : 10) - w * 0.1; }
  function byWarm(a, b) { return (b.mine - a.mine) || (WARM[b.st] || 0) - (WARM[a.st] || 0) || String(a.due || '9').localeCompare(String(b.due || '9')) || String(a.c.nm).localeCompare(String(b.c.nm)); }
  function byNew(a, b) { return String(b.c.at || '').localeCompare(String(a.c.at || '')) || String(a.c.nm).localeCompare(String(b.c.nm)); }

  /* ---------- pieces ---------- */
  function ic(id) { return '<svg class="ic" aria-hidden="true"><use href="#i-' + id + '"/></svg>'; }
  function out(u, label, cls) { u = link(u); return u ? '<a class="btn ' + (cls || '') + '" href="' + esc(u) + '" data-x="win" rel="noopener">' + ic('open') + '<span>' + esc(label) + '</span></a>' : ''; }
  function tag(x) { return x.stuck ? '<em class="lt late">' + esc(x.stuck) + '</em>' : x.tag ? '<em class="lt' + (x.mine ? ' yours' : '') + '">' + esc(x.tag) + '</em>' : ''; }
  function row(x) {
    var c = x.c, on = S.open === x.id, k = c.k || 'lead', next = x.next || c.next || c.why || c.role || '';
    return '<li class="lr' + (on ? ' on' : '') + '"><button type="button" class="lh" data-l="open" data-id="' + esc(x.id) + '" aria-expanded="' + on + '">'
      + '<b dir="auto">' + esc(c.nm || 'Name not known') + '</b>' + tag(x)
      + '<span class="ln" dir="auto">' + esc(next) + '</span>'
      + '<span class="lm">' + esc(ST[k][x.st]) + (c.at ? ', ' + esc(nice(c.at)) : '') + (k === 'job' && c.role && next !== c.role ? ', <bdi>' + esc(c.role) + '</bdi>' : '') + '</span></button>'
      + (on ? detail(x) : '') + '</li>';
  }
  function road(k, cur) {
    var i = ROAD.indexOf(cur);
    return '<ol class="lroad" aria-label="Stage: ' + esc(ST[k][cur]) + '">' + ROAD.map(function (s, n) { return '<li' + (n < i ? ' class="past"' : n === i ? ' class="here"' : '') + '><i></i><span>' + esc(ST[k][s]) + '</span></li>'; }).join('') + '</ol>';
  }
  function hist(h) {
    h = h || []; if (!h.length) return ''; var n = S.all.h ? h.length : 4;
    return '<h3>What happened</h3><ul class="lhist">' + h.slice(0, n).map(function (e) { return '<li><time>' + esc(nice(e.at)) + '</time><span dir="auto">' + esc(e.t) + (e.by === 'you' ? ' <i>(you)</i>' : '') + '</span></li>'; }).join('') + '</ul>'
      + (h.length > n ? '<button type="button" class="more" data-l="all" data-id="h">Show all ' + h.length + '</button>' : '');
  }
  function compose(x) { var c = x.c, t = c.text || ''; return MAIL + '&view=cm&fs=1&to=' + encodeURIComponent(x.r.contact || '') + (t ? '&body=' + encodeURIComponent(t) : ''); }
  function detail(x) {
    var c = x.c, r = x.r, k = c.k || 'lead', b = '', em = /@/.test(r.contact || '');
    if (S.form === x.id) return '<div class="ld">' + editor(x) + '</div>';
    b += x.st === 'closed' || x.st === 'unk' ? '<p class="lwhy">' + esc(ST[k][x.st]) + (c.why ? ': ' + esc(c.why) : '') + '</p>' : road(k, x.st);
    b += '<p class="lnext" dir="auto"><small>Next step' + (x.due && x.st !== 'closed' ? ', ' + esc(nice(x.due)) : '') + '</small>' + esc(x.next || c.next || (x.st === 'closed' ? 'Nothing. It is closed.' : 'Wait for an answer.')) + '</p>';
    if (c.note) b += '<p class="lnote" dir="auto">' + esc(c.note) + '</p>';
    /* the two or three buttons that move it on */
    var q = '';
    if (x.st === 'todo' && !x.auto) q += btn('did', x.id, k === 'job' ? 'I sent the CV' : 'I sent it', 'pri');
    else if (x.st === 'sent') q += btn('ans', x.id, 'They answered', 'pri') + btn('no', x.id, 'They said no');
    else if (WARM[x.st]) q += (x.who === 'you' || x.mine ? btn('did', x.id, 'I did it', 'pri') : btn('ans', x.id, 'They answered', 'pri')) + btn('no', x.id, 'They said no');
    b += '<div class="lacts">' + q + btn('edit', x.id, 'Change') + '</div>';
    /* links */
    var L = '';
    if (c.mid) L += out(MAIL + '#all/' + encodeURIComponent(c.mid), 'Open the mail', 'ghost');
    if (c.link) L += out(c.link, k === 'job' ? 'Open the ad' : /linkedin/.test(c.link) ? 'Open LinkedIn' : /#drafts/.test(c.link) ? 'Open Drafts in Gmail' : /#scheduled/.test(c.link) ? 'Open Scheduled in Gmail' : 'Open the link', 'ghost');
    if (em && !x.auto && x.st !== 'closed') L += out(compose(x), c.text ? 'New email with this text' : 'New email', 'ghost');
    if (k === 'job' && c.cv) { var f = files().filter(function (z) { return z.n === 'CV ' + c.cv; })[0]; if (f) L += out(f.u, 'Open the CV used', 'ghost'); }
    if (L) b += '<div class="lacts">' + L + '</div>';
    if (c.text) b += '<div class="ltext"><div><b>Text to send</b><button type="button" class="btn ghost" data-l="copy" data-id="' + esc(x.id) + '">Copy the text</button></div><p dir="auto">' + esc(c.text) + '</p></div>';
    else if (c.ap) b += S.texts[x.id] ? '<div class="ltext"><div><b>What you sent</b><button type="button" class="btn ghost" data-l="copy" data-id="' + esc(x.id) + '">Copy the text</button></div><p dir="auto">' + esc(S.texts[x.id]) + '</p></div>' : '<button type="button" class="more" data-l="text" data-id="' + esc(x.id) + '">Show the message that was sent</button>';
    b += '<dl class="lfacts">' + fact('How', c.how) + fact('Contact', r.contact) + fact(k === 'job' ? 'Job' : 'About', c.role || prod(r.product)) + fact('CV used', c.cv) + '</dl>' + hist(c.h);
    return '<div class="ld">' + b + '</div>';
  }
  function fact(k, v) { return v ? '<div><dt>' + esc(k) + '</dt><dd dir="auto">' + esc(v) + '</dd></div>' : ''; }
  function btn(a, id, label, cls) { return '<button type="button" class="btn ' + (cls || '') + '" data-l="' + a + '" data-id="' + esc(id) + '">' + esc(label) + '</button>'; }

  /* ---------- forms ---------- */
  function opts(L, v) { return L.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === v ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
  function stOpts(k, v) { return opts(ROAD.concat(['closed', 'unk']).map(function (s) { return [s, ST[k][s]]; }), v); }
  function fld(l, h, wide) { return '<label' + (wide ? ' class="w"' : '') + '><span>' + l + '</span>' + h + '</label>'; }
  function inp(n, v, t, ph) { return '<input name="' + n + '" type="' + (t || 'text') + '" value="' + esc(v || '') + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : '') + ' dir="auto" autocomplete="off">'; }
  function area(n, v, ph) { return '<textarea name="' + n + '" rows="2" dir="auto" placeholder="' + esc(ph || '') + '">' + esc(v || '') + '</textarea>'; }
  function editor(x) {
    var c = x.c, k = c.k || 'lead';
    return '<form class="lf" data-f="set" data-id="' + esc(x.id) + '">' + fld('Stage', '<select name="st">' + stOpts(k, x.st) + '</select>') + fld('Whose move', '<select name="who">' + opts(x.who === 'auto' ? [['auto', 'It goes by itself']].concat(WHO) : WHO, x.who) + '</select>')
      + fld('Next step', area('next', x.next || c.next, 'What to do next'), 1) + fld('By when', inp('due', x.due, 'date')) + fld('What happened', inp('say', '', 'text', 'One line for the history')) + fld('Notes', area('note', c.note, 'Anything to remember'), 1)
      + fld('Name', inp('nm', c.nm)) + fld('Link', inp('link', c.link, 'url', 'https://')) + save('Save') + '</form>';
  }
  function save(l) { return '<div class="lacts w"><button type="submit" class="btn pri">' + l + '</button><button type="button" class="btn" data-l="cancel">Cancel</button></div>'; }
  function adder(k) {
    var job = k === 'job', cv = files().filter(function (f) { return f.g === 'CVs' && /^CV /.test(f.n); }).map(function (f) { return [f.n.slice(3), f.n.slice(3)]; });
    return '<form class="lf card" data-f="add" data-id="' + k + '"><h2 class="w">' + (job ? 'Add a job' : 'Add a lead') + '</h2>'
      + fld(job ? 'Company' : 'Name', '<input name="nm" required dir="auto" autocomplete="off">') + fld(job ? 'Job' : 'What they need', inp('role')) + fld('Email or phone', inp('contact'))
      + fld('How', '<select name="how">' + opts((job ? ['Email', 'AllJobs', 'LinkedIn', 'Company form', 'Phone'] : ['Email', 'LinkedIn message', 'WhatsApp', 'Phone', 'Met in person']).map(function (z) { return [z, z]; }), 'Email') + '</select>')
      + (job ? fld('CV used', '<select name="cv">' + opts([['', 'None yet']].concat(cv), '') + '</select>') : fld('For', '<select name="product">' + opts(PROD, 'p-services') + '</select>'))
      + fld('Stage', '<select name="st">' + stOpts(k, 'todo') + '</select>') + fld('Next step', area('next', '', 'What to do next'), 1) + fld('By when', inp('due', today(), 'date')) + fld('Link', inp('link', '', 'url', 'https://')) + save('Add it') + '</form>';
  }

  /* ---------- the five lists ---------- */
  function group(key, title, L, open, lim) {
    if (!L.length) return ''; var isOpen = (S.all[key] == null ? open : S.all[key]) || L.some(function (x) { return x.id === S.open; }), n = S.all[key + ':n'] || lim || 12;
    if (S.open && L.some(function (x, i) { return x.id === S.open && i >= n; })) n = L.length;
    return '<section class="lg"><h2><button type="button" data-l="fold" data-id="' + key + '" data-v="' + (isOpen ? 0 : 1) + '" aria-expanded="' + !!isOpen + '">' + ic('chev') + esc(title) + ' <span>' + L.length + '</span></button></h2>'
      + (isOpen ? '<ul class="ll">' + L.slice(0, n).map(row).join('') + '</ul>' + (L.length > n ? '<button type="button" class="more" data-l="moren" data-id="' + key + '" data-v="' + (n + 40) + '">Show more (' + (L.length - n) + ')</button>' : '') : '') + '</section>';
  }
  function hit(x) { var q = S.q.trim().toLowerCase(); if (!q) return true; var c = x.c; return [c.nm, c.p, c.role, c.note, c.next, x.r && x.r.contact, c.how].join(' ').toLowerCase().indexOf(q) > -1; }
  function funnel(k, L) {
    var n = {}; L.forEach(function (x) { n[x.st] = (n[x.st] || 0) + 1; });
    return '<ol class="lroad big" aria-label="How many in each stage">' + ROAD.map(function (s) { return '<li class="' + (n[s] ? 'has' : '') + (S.box === s ? ' sel' : '') + '"><button type="button" data-l="stage" data-id="' + s + '" aria-pressed="' + (S.box === s) + '"><i>' + (n[s] || 0) + '</i><span>' + esc(ST[k][s]) + '</span></button></li>'; }).join('') + '</ol>';
  }
  function stamp(k) {
    var m = '', L = safe(function () { return J().crm.list(); }, []); L.forEach(function (r) { if ((r.crm.k || 'lead') === k && String(r.updated_at) > m) m = String(r.updated_at); });
    return m ? '<p class="asof">This list was last changed ' + esc(when(m)) + '</p>' : '';
  }
  function vList(k) {
    var L = crm(k), F = L.filter(hit), h = head(k === 'job' ? 'Jobs' : 'Leads', stamp(k), S.form === 'new' ? '' : '<button type="button" class="btn pri" data-l="new">' + (k === 'job' ? 'Add a job' : 'Add a lead') + '</button>');
    if (S.form === 'new') h += adder(k);
    h += funnel(k, L) + '<input class="lq" type="search" data-l="q" placeholder="' + (k === 'job' ? 'Find a company or a job' : 'Find a name, email or note') + '" aria-label="Search" value="' + esc(S.q) + '" dir="auto"><div id="lbody">' + body(k, F) + '</div>';
    return h;
  }
  function body(k, F) {
    if (S.box) { var B = F.filter(function (x) { return x.st === S.box; }).sort(WARM[S.box] ? byWarm : byNew); return group('box', ST[k][S.box], B, true, 40) || none('Nothing in this stage.'); }
    if (S.q.trim()) return group('find', 'Found', F.sort(byWarm), true, 40) || none('Nothing found. Try a shorter word.');
    var warm = F.filter(function (x) { return WARM[x.st]; }).sort(byWarm), todo = F.filter(function (x) { return x.st === 'todo' && !x.auto; }).sort(byWarm), auto = F.filter(function (x) { return x.auto && !WARM[x.st]; }), sent = F.filter(function (x) { return x.st === 'sent'; }).sort(byNew);
    return group(k + 'warm', k === 'job' ? 'Talking with you' : 'Warm leads', warm, true, 30) + group(k + 'todo', ST[k].todo, todo, true, 8) + group(k + 'auto', 'Going out by themselves', auto, false) + group(k + 'won', ST[k].won, F.filter(function (x) { return x.st === 'won'; }), true)
      + group(k + 'sent', k === 'job' ? 'CV sent, no answer yet' : 'Contacted, no answer yet', sent, false) + group(k + 'unk', 'Not known', F.filter(function (x) { return x.st === 'unk'; }), false) + group(k + 'closed', 'Closed', F.filter(function (x) { return x.st === 'closed'; }).sort(byNew), false);
  }
  function none(t) { return '<p class="calm">' + esc(t) + '</p>'; }
  function head(t, sub, right) { return '<div class="lhead"><div><h1>' + esc(t) + '</h1>' + (sub || '') + '</div>' + (right || '') + '</div>'; }

  function prow(x) {
    var c = x.c, on = S.open === x.id;
    return '<li class="lr' + (on ? ' on' : '') + '"><button type="button" class="lh" data-l="open" data-id="' + esc(x.id) + '" aria-expanded="' + on + '"><b>' + esc(c.nm) + '</b>' + tag(x) + '<span class="ln">' + esc(c.next) + '</span><span class="lm">' + esc(c.st) + '</span></button>' + (on ? pdetail(x) : '') + '</li>';
  }
  function pdetail(x) {
    var c = x.c, h;
    if (S.form === x.id) h = '<form class="lf" data-f="proj" data-id="' + esc(x.id) + '">' + fld('Where it stands', inp('st', c.st), 1) + fld('Next step', area('next', c.next), 1) + fld('Whose move', '<select name="who">' + opts(x.who === 'auto' ? [['auto', 'It goes by itself']].concat(WHO) : WHO, x.who) + '</select>') + fld('By when', inp('due', x.due, 'date')) + fld('List', '<select name="g">' + opts(GRP, c.g) + '</select>') + fld('What happened', inp('say', '', 'text', 'One line for the history')) + fld('Notes', area('note', c.note), 1) + fld('Folder link', inp('dir', c.dir, 'url'), 1) + save('Save') + '</form>';
    else h = '<p class="lnext"><small>Next step' + (x.due ? ', ' + esc(nice(x.due)) : '') + '</small>' + esc(c.next || 'Nothing now.') + '</p>' + (c.note ? '<p class="lnote">' + esc(c.note) + '</p>' : '') + '<div class="lacts">' + btn('pdid', x.id, 'I did it', 'pri') + out(c.dir, 'Open its files', 'ghost') + btn('edit', x.id, 'Change') + '</div>' + hist(c.h);
    return '<div class="ld">' + h + '</div>';
  }
  function vProj() {
    var P = projs(), m = ''; P.forEach(function (x) { var e = x.c.ed || ''; if (e > m) m = e; }); var u = P.reduce(function (a, x) { return (x.c.at || '') > a ? x.c.at : a; }, '');
    return head('Projects', u ? '<p class="asof">This list was last changed ' + esc(m ? when(m) : nice(u)) + '</p>' : '') + GRP.map(function (g) {
      var L = P.filter(function (x) { return x.c.g === g[0]; }), key = 'pr' + g[0], o = S.all[key] == null ? g[0] !== 'pause' && g[0] !== 'stop' : S.all[key]; if (!L.length) return '';
      return '<section class="lg"><h2><button type="button" data-l="fold" data-id="' + key + '" data-v="' + (o ? 0 : 1) + '" aria-expanded="' + !!o + '">' + ic('chev') + g[1] + ' <span>' + L.length + '</span></button></h2>' + (o ? '<ul class="ll">' + L.map(prow).join('') + '</ul>' : '') + '</section>';
    }).join('');
  }
  var FG = [['Start', 'Start here'], ['Brand', 'Logos, brand and pictures'], ['CVs', 'CVs'], ['Work', 'Clients and products'], ['Papers', 'Papers and backups'], ['Mine', 'Added by you']];
  function fbody() {
    var q = S.q.trim().toLowerCase(), F = files().filter(function (f) { return !q || (f.n + ' ' + (f.w || '') + ' ' + f.g).toLowerCase().indexOf(q) > -1; });
    return FG.map(function (g) { var L = F.filter(function (f) { return f.g === g[0]; }); return L.length ? '<section class="lg"><h2 class="pl">' + g[1] + '</h2><ul class="ll lfiles">' + L.map(function (f) { return '<li class="lr"><a class="lh" href="' + esc(link(f.u)) + '" data-x="win" rel="noopener">' + ic(/\/file\/|document/.test(f.u) ? 'open' : 'proj') + '<b dir="auto">' + esc(f.n) + '</b>' + (f.w ? '<span class="ln">' + esc(f.w) + '</span>' : '') + '</a></li>'; }).join('') + '</ul></section>' : ''; }).join('') || none('Nothing found. Try a shorter word, like logo or CV.');
  }
  function vFiles() {
    var u = files().reduce(function (a, f) { return (f.at || '') > a ? f.at : a; }, '');
    return head('Files', u ? '<p class="asof">This list was last changed ' + esc(nice(u)) + '</p>' : '', S.form === 'file' ? '' : '<button type="button" class="btn pri" data-l="newfile">Add a file</button>')
      + (S.form === 'file' ? '<form class="lf card" data-f="file"><h2 class="w">Add a file or folder</h2>' + fld('Name', '<input name="nm" required dir="auto" autocomplete="off">') + fld('Link', '<input name="link" type="url" required placeholder="https://">') + save('Add it') + '</form>' : '')
      + '<input class="lq" type="search" data-l="q" placeholder="Find a file: logo, CV, font" aria-label="Search files" value="' + esc(S.q) + '"><div id="lbody">' + fbody() + '</div>';
  }

  /* ---------- Today: his moves on top, stuck next, then the day without Claude ---------- */
  function iso(v) { return String(v || '').replace(' ', 'T').replace(/\+00$/, '+00:00'); }
  function lastClaude() { var m = 0, R = safe(function () { return J().raw('runs'); }, {}); Object.keys(R).forEach(function (k) { var t = Date.parse(iso(R[k].ended || R[k].started || R[k].updated_at)) || 0; if (t > m && t <= Date.now()) m = t; }); return m; }
  function offNow() { var m = lastClaude(); return m && Date.now() - m > 26 * 36e5; }
  function count(k) { var L = k === 'proj' ? projs() : crm(k); return L.filter(function (x) { return x.mine; }).length; }
  function vToday() {
    var A = crm('lead').concat(crm('job')), mine = moves(A);
    var P = projs().filter(function (x) { return x.mine && x.due; }), stuck = A.filter(function (x) { return x.stuck && !x.mine; }), tom = A.filter(function (x) { return !x.mine && !x.auto && x.due && x.due > today() && x.due <= today(7) && (x.who === 'you' || WARM[x.st]); }).sort(function (a, b) { return a.due.localeCompare(b.due); });
    var lc = lastClaude(), off = offNow(), ro = S.all.off == null ? off : S.all.off;
    var h = head(mine.length ? (mine.length === 1 ? '1 move is yours' : mine.length + ' moves are yours') : 'Nothing waits for you', '<p class="asof">The ones closest to money are on top.</p>');
    h += (off ? '<p class="loff">Claude last worked ' + esc(when(lc)) + '. Everything here still works and saves.</p>' : '');
    var plan = '<section class="lg"><h2><button type="button" data-l="fold" data-id="off" data-v="' + (ro ? 0 : 1) + '" aria-expanded="' + !!ro + '">' + ic('chev') + 'Claude is off today</button></h2>' + (ro ? routine(mine) : '') + '</section>';
    if (off) h += plan;
    h += group('tmine', 'Your move', mine, true, 6) + group('tstuck', 'Stuck', stuck, true, 6);
    if (P.length) h += '<section class="lg"><h2 class="pl">Projects waiting for you</h2><ul class="ll">' + P.map(prow).join('') + '</ul></section>';
    h += group('tnext', 'Next 7 days', tom, true, 6);
    if (!off) h += plan;
    return h;
  }
  function routine(mine) {
    var warm = mine.filter(function (x) { return x.c.k !== 'job' && WARM[x.st]; }).length;
    var R = [['Answer mail first', 'Anyone who wrote gets an answer the same day. Then open their name here and press They answered.', MAIL + '#inbox', 'Open the studio inbox'],
      ['Do your moves', warm ? 'Start with the ' + (warm === 1 ? 'warm lead' : warm + ' warm leads') + ' on top. Copy the text, send it, press I did it.' : 'Go down the list. Copy the text, send it, press I did it.', '#lists/leads', 'Open Leads'],
      ['Send the ready emails', 'They wait in Gmail Drafts. Read each one, then press Send.', MAIL + '#drafts', 'Open Drafts'],
      ['Send 3 CVs', 'Look at new ads on AllJobs. Send the CV that fits and add the job here.', 'https://www.alljobs.co.il/', 'Open AllJobs'],
      ['Write down what changed', 'Change the stage or add one line. Claude reads your changes first when it is back.', '', '']];
    return '<ol class="lplan">' + R.map(function (r) { return '<li><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span>' + (r[2] ? r[2].charAt(0) === '#' ? '<a class="btn" href="' + r[2] + '">' + esc(r[3]) + '</a>' : out(r[2], r[3]) : '') + '</li>'; }).join('') + '</ol>';
  }

  /* ---------- draw ---------- */
  var SEG = [['today', 'Today'], ['leads', 'Leads'], ['jobs', 'Jobs'], ['projects', 'Projects'], ['files', 'Files']], el = null;
  function kind() { return S.seg === 'jobs' ? 'job' : 'lead'; }
  function html() {
    var n = safe(function () { return J().crm.list().length; }, 0);
    var nav = '<nav class="lseg" aria-label="Lists">' + SEG.map(function (s) { var c = s[0] === 'leads' ? count('lead') : s[0] === 'jobs' ? count('job') : 0; return '<a href="#lists/' + s[0] + '"' + (S.seg === s[0] ? ' aria-current="true"' : '') + '>' + s[1] + (c ? '<span class="n" aria-label="' + c + ' your move">' + c + '</span>' : '') + '</a>'; }).join('') + '</nav>';
    if (!n && S.seg !== 'projects' && S.seg !== 'files') return nav + none(S.state === 'err' ? 'The lists could not load. Check the internet and try again.' : 'Opening your lists…') + (S.state === 'err' ? btn('retry', '', 'Try again', 'pri') : '');
    return nav + (S.state === 'err' ? '<p class="loff">No internet. This is the last saved copy.</p>' : '') + (S.seg === 'today' ? vToday() : S.seg === 'projects' ? vProj() : S.seg === 'files' ? vFiles() : vList(kind()));
  }
  var last = '';
  function typing() { var a = document.activeElement; return !!(el && el.querySelector('form.lf')) || !!(a && el && el.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); }
  /* what he typed and has not saved: kept per form, on this device, until he saves or presses Cancel. Only the fields he touched. */
  function fkey(f) { return f.getAttribute('data-f') + ':' + (f.getAttribute('data-id') || ''); }
  function keep() { safe(function () { localStorage.setItem('j8lists:draft', JSON.stringify(S.draft)); }, null); }
  function drop(k) { delete S.draft[k]; keep(); }
  function touched(e) { var f = e.target.closest && e.target.closest('form[data-f]'); if (!f || !el || !el.contains(f) || !e.target.name) return; var k = fkey(f); (S.draft[k] = S.draft[k] || {})[e.target.name] = e.target.value; keep(); }
  document.addEventListener('input', touched); document.addEventListener('change', touched);
  function draw(force) {
    if (!el || !document.body.contains(el)) return; if (!force && typing()) return; var h = html(); if (h === last && !force) return; last = h;
    var a = document.activeElement, was = a && el.contains(a) ? { l: a.getAttribute('data-l'), id: a.getAttribute('data-id'), n: a.name } : null; el.innerHTML = h;
    [].forEach.call(el.querySelectorAll('form[data-f]'), function (f) { var d = S.draft[fkey(f)]; if (d) Object.keys(d).forEach(function (n) { if (f.elements[n]) f.elements[n].value = d[n]; }); });
    if (was) { var to = [].filter.call(el.querySelectorAll(was.l ? '[data-l]' : 'form [name]'), function (z) { return was.l ? z.getAttribute('data-l') === was.l && z.getAttribute('data-id') === was.id : z.name === was.n; })[0] || (S.open && el.querySelector('.lr.on .lh')); if (to) to.focus({ preventScroll: true }); }
  }
  function load() { return J().crm.load().then(function () { S.state = 'ok'; draw(false); }, function () { S.state = 'err'; draw(false); }); }
  function mount(pg, sub) {
    var seg = SEG.some(function (s) { return s[0] === sub; }) ? sub : 'today';
    if (seg !== S.seg) { S.jump = S.jump || 'top'; S.seg = seg; S.open = null; S.form = null; S.q = ''; S.box = null; }
    if (!el || !pg.contains(el)) { pg.innerHTML = '<div class="lists" id="lists"></div>'; el = pg.firstChild; last = ''; J().crm.warm(); draw(true); load(); }
    else draw(!!S.jump);
    if (S.jump) { var top = S.jump === 'top'; S.jump = false; if (!top) setTimeout(function () { var o = el.querySelector('.lr.on'); if (o) o.scrollIntoView({ block: 'center' }); }, 60); }
  }

  /* ---------- saving ---------- */
  function say(m, undo, err) { window.J8V22.toast(m, undo, err, err ? 7000 : undo ? 8000 : 3000); }
  function bad(e) { say(e && e.code === 'conflict' ? 'Someone else changed it at the same moment. Try again.' : e && e.code === 'denied' ? 'J8NIX did not allow this change. Nothing was saved.' : 'Not saved. Check the internet and try again.', null, true); }
  function put(id, patch, text, msg) {
    return J().crm.set(id, patch, text).then(function (did) { if (S.form === id) S.form = null; draw(true); say(msg || 'Saved.', function () { J().crm.undo(id, did).then(function () { draw(true); say('Put back as it was.'); }, bad); }); }, function (e) { bad(e); throw e; });
  }
  function putP(id, patch, text, msg, form) {
    return J().projects.setHand(id, patch, text).then(function (did) { if (form) S.form = id; else if (S.form === id) S.form = null; draw(true); say(msg || 'Saved.', function () { J().projects.undoHand(id, did).then(function () { if (form) S.form = null; draw(true); say('Put back as it was.'); }, bad); }); }, function (e) { bad(e); throw e; });
  }
  function act(a, id, b) {
    var r = safe(function () { return J().crm.get(id); }, null), x = r && look(r), k = x && (x.c.k || 'lead');
    if (a === 'open') { S.open = S.open === id ? null : id; S.form = null; S.all.h = false; draw(true); var o = el.querySelector('.lr.on'); if (o && o.getBoundingClientRect().top < 60) o.scrollIntoView({ block: 'start' }); return; }
    if (a === 'edit') { S.form = id; draw(true); return; } if (a === 'cancel') { var cf = b.closest('form'); if (cf) drop(fkey(cf)); S.form = null; draw(true); return; }
    if (a === 'new') { S.form = 'new'; draw(true); var f = el.querySelector('form.lf input'); if (f) f.focus(); return; } if (a === 'newfile') { S.form = 'file'; draw(true); return; }
    if (a === 'fold') { S.all[id] = b.getAttribute('data-v') === '1'; draw(true); return; } if (a === 'moren') { S.all[id + ':n'] = +b.getAttribute('data-v'); draw(true); return; }
    if (a === 'all') { S.all[id] = true; draw(true); return; } if (a === 'stage') { S.box = S.box === id ? null : id; S.open = null; draw(true); return; } if (a === 'retry') { S.state = 'idle'; draw(true); load(); return; }
    if (a === 'copy') { var t = x.c.text || S.texts[id]; navigator.clipboard.writeText(t).then(function () { say('Copied. Paste it where you write to them.'); }, function () { say('Could not copy. Press and hold the text to copy it.', null, true); }); return; }
    if (a === 'text') { b.disabled = true; J().crm.sentText(x.c.ap).then(function (t2) { S.texts[id] = t2; draw(true); }, function () { b.disabled = false; say('The text could not load.', null, true); }); return; }
    if (b) b.disabled = true; function on() { if (b) b.disabled = false; }
    if (a === 'did') {
      if (x.st === 'todo') put(id, { st: 'sent', who: 'them', due: null, auto: null, next: k === 'job' ? 'Wait for an answer.' : 'Wait for an answer.' }, k === 'job' ? 'You sent the CV' : 'You wrote', 'Saved. It moved to ' + ST[k].sent + '.').catch(on);
      else put(id, { who: 'them', due: later(4), auto: null, next: 'Wait for the answer. If it is quiet by ' + nice(later(4)) + ', write again.' }, 'You did it: ' + (x.c.next || 'the next step'), 'Saved. It comes back to you ' + nice(later(4)) + '.').catch(on);
    }
    if (a === 'ans') put(id, { st: WARM[x.st] ? x.st : 'ans', who: 'you', due: today(), auto: null, next: 'Read the answer and reply today.' }, 'They answered', 'Saved. Now it is your move.').catch(on);
    if (a === 'no') put(id, { st: 'closed', who: 'none', due: null, auto: null, next: null, why: 'They said no' }, 'They said no', 'Closed. It stays in the list.').catch(on);
    if (a === 'pdid') { var h = J().raw('projects')[id].hand; putP(id, { who: 'you', due: null, next: 'Decide the next step.' }, 'You did it: ' + (h.next || 'the next step'), 'Saved. What is the next step?', true).catch(on); }
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-l]'); if (!b || !el || !el.contains(b) || b.getAttribute('data-l') === 'q') return; act(b.getAttribute('data-l'), b.getAttribute('data-id'), b); });
  document.addEventListener('input', function (e) { if (!el || !el.contains(e.target) || e.target.getAttribute('data-l') !== 'q') return; S.q = e.target.value; S.box = null; var d = document.getElementById('lbody'); if (d) d.innerHTML = S.seg === 'files' ? fbody() : body(kind(), crm(kind()).filter(hit)); });
  document.addEventListener('submit', function (e) {
    var f = e.target; if (!el || !el.contains(f) || !f.getAttribute('data-f')) return; e.preventDefault(); e.stopPropagation();
    var t = f.getAttribute('data-f'), id = f.getAttribute('data-id'), v = {}, bt = f.querySelector('[type=submit]'); [].forEach.call(f.elements, function (i) { if (i.name) v[i.name] = i.value.trim(); }); bt.disabled = true;
    function on() { bt.disabled = false; } if (v.link && !link(v.link)) { on(); say('The link must start with https://', null, true); return; }
    var fk = fkey(f), D = S.draft[fk] || {}, T = function (k) { return k in D; };   /* only what he touched is saved, so nothing another session wrote meanwhile goes back */
    if (t === 'set') {
      var x = look(J().crm.get(id)), c = x.c, p = {}, ch = [], move = false; ['st', 'who', 'next', 'due', 'note', 'nm', 'link'].forEach(function (k) { if (T(k)) { p[k] = v[k] || null; if (/^(st|who|next|due)$/.test(k)) move = true; } });
      if (p.nm === null) delete p.nm; if (p.st) ch.push('Stage: ' + ST[c.k || 'lead'][v.st]); if (p.next) ch.push('Next step: ' + v.next); if ('due' in p) ch.push(v.due ? 'Date: ' + nice(v.due) : 'No date'); if ('note' in p) ch.push('Notes changed');
      if (p.st === 'closed') { p.who = 'none'; p.due = null; p.why = v.say || 'Closed by you'; } else if (p.st) { p.why = null; if (v.who === 'none' && c.st === 'closed') p.who = 'you'; }
      if (!Object.keys(p).length && !v.say) { on(); drop(fk); S.form = null; draw(true); return; }
      if (c.auto && (p.st || (move && !x.auto))) { p.auto = null; if (!p.st) p.st = x.st; if (!p.who || p.who === 'auto') p.who = /todo|ans|meet/.test(p.st) ? 'you' : 'them'; }   /* an email that is still going to go out stays marked so, or he could send it twice */
      put(id, p, v.say || ch.join('. ') || 'Changed').then(function () { drop(fk); }).catch(on);
    }
    if (t === 'add') {
      if (!T('due') && !/todo|ans|meet/.test(v.st)) v.due = '';
      var d = { k: id, nm: v.nm, role: v.role, contact: v.contact, how: v.how, cv: v.cv, product: v.product, st: v.st, next: v.next, due: v.due, link: v.link, who: /todo|ans|meet/.test(v.st) ? 'you' : v.st === 'closed' || v.st === 'won' ? 'none' : 'them' };
      J().crm.add(d).then(function (nid) { drop(fk); if (S.form === 'new') S.form = null; S.open = nid; S.q = ''; S.box = null; draw(true); var o = el.querySelector('.lr.on'); if (o) o.scrollIntoView({ block: 'center' }); say('Added.'); },
        function (e2) { on(); if (e2 && e2.code === 'exists' && J().crm.get(e2.id)) { S.form = null; S.open = e2.id; S.box = null; S.q = ''; draw(true); var o2 = el.querySelector('.lr.on'); if (o2) o2.scrollIntoView({ block: 'center' }); say('This address is already in your list. Here it is. Your words are kept under Add.'); } else bad(e2); });
    }
    if (t === 'proj') {
      var q = {}; ['st', 'next', 'who', 'due', 'g', 'note', 'dir'].forEach(function (k) { if (T(k)) q[k] = v[k] || null; });
      if (!Object.keys(q).length && !v.say) { on(); drop(fk); S.form = null; draw(true); return; }
      putP(id, q, v.say || (q.next ? 'Next step: ' + v.next : q.st ? v.st : 'Changed')).then(function () { drop(fk); }).catch(on);
    }
    if (t === 'file') J().projects.addFile({ g: 'Mine', n: v.nm, u: v.link, at: today() }).then(function () { drop(fk); S.form = null; draw(true); say('Added.'); }, function (e4) { on(); bad(e4); });
  }, true);
  /* fresh every minute while the screen is open, and when he comes back to it */
  setInterval(function () { if (!document.hidden && safe(function () { return J().status().connected; }, false)) load(); }, 60000);   /* Home shows the same records, so it stays fresh too */
  document.addEventListener('visibilitychange', function () { if (!document.hidden && safe(function () { return J().status().connected; }, false)) load(); });
  /* Home's short version: the first 3 moves that are his, and the way in */
  function home(chev) {
    var A = crm('lead').concat(crm('job')); if (!A.length) return ''; var M = moves(A), w = A.filter(function (x) { return x.c.k !== 'job' && WARM[x.st]; }).length;
    return '<p class="h2cnt">' + (M.length ? M.length + (M.length === 1 ? ' move is yours, ' : ' moves are yours, ') : 'Nothing waits for you, ') + w + ' warm leads.</p><ul class="list">' + M.slice(0, 3).map(function (x) {
      return '<li><a class="row r2" style="text-decoration:none;color:inherit" href="#lists/' + (x.c.k === 'job' ? 'jobs' : 'leads') + '/' + esc(x.id) + '"><span class="dot you"></span><span class="ttl" dir="auto"><bdi dir="auto">' + esc(x.c.nm) + '</bdi><span class="sub" dir="auto">' + esc(x.next || x.c.next || '') + '</span></span><span class="chip you">Yours</span>' + chev() + '</a></li>'; }).join('')
      + '<li><a class="row r2" style="text-decoration:none;color:inherit" href="#lists"><span class="dot up"></span><span class="ttl">Open all your lists<span class="sub">Leads, jobs, projects and files</span></span>' + chev() + '</a></li></ul>';
  }
  function moves(A) { return A.filter(function (x) { return x.mine; }).sort(function (a, b) { return rank(a) - rank(b) || String(a.due || '9').localeCompare(String(b.due || '9')); }); }
  function show(seg, id) { S.seg = seg; S.open = id; S.form = null; S.q = ''; S.box = null; S.jump = true; }
  window.J8LISTS = { VER: VER, home: home, show: show, mount: mount, seg: function () { return S.seg; }, data: function () { draw(false); }, mine: function () { return safe(function () { return count('lead') + count('job'); }, 0); } };
})();
