// Scan to paid fix: the visitor's screens. © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
(function () {
  'use strict';
  var T = window.FIX_T, API = window.FIX_API || 'https://otkvebgrdiayjnqrytrn.supabase.co/functions/v1/scan-fix';
  var $ = function (id) { return document.getElementById(id); }, S = { id: null, o: null, cards: [], g: [], edits: {}, after: false, style: 'full', google: 0, spot: null };
  // the private preview key and the order key live after the #, so they are never sent to a server log
  var hash = new URLSearchParams(location.hash.slice(1)), key = hash.get('preview') || (function () { try { return sessionStorage.getItem('fix-preview') || ''; } catch (e) { return ''; } })();
  if (hash.get('preview')) { try { sessionStorage.setItem('fix-preview', key); } catch (e) { /* private window */ } }
  $('draft').hidden = !key;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined && text !== null) e.textContent = text; return e; }
  function fill(s, v) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return v[k] === undefined ? m : v[k]; }); }
  function L(v) { return v ? (v[T.lang] || v.en) : ''; }
  function money(n) { return '\u20AA' + n; }
  function call(b) {
    var h = { 'content-type': 'application/json' }; if (key) h['x-fix-preview'] = key;
    return fetch(API, { method: 'POST', headers: h, body: JSON.stringify(b) }).then(function (r) { return r.json(); }).catch(function () { return { ok: false, why: 'offline' }; });
  }
  function say(id, why) { // a page that changed gets a way on, not a dead end
    $(id).textContent = why ? (T.err[why] || T.err.server) : ''; if (why === 'changed' && S.o) { var a = el('a', '', T.restart); a.href = '?u=' + encodeURIComponent(S.o.url); $(id).append(' ', a); }
  }
  function wait(id, text) { $(id).hidden = !text; $(id).querySelector('span').textContent = text || ''; }
  function openLeft(ids) { function say2(sc) { var x = S.o.stays.filter(function (q) { return ids.some(function (i) { return i.id === q.id && i.sc === sc; }); }).map(function (q) { return L(q.t); }).join('. '); return x ? fill(sc ? T.open : T.openN, { x: x }) : ''; } return (say2(true) + ' ' + say2(false)).trim(); }
  function fail(why) { var on = { 's-preview': 'm-offer', 's-order': 'm-order', 's-wait': 'm-wait', 's-get': 'm-get', 's-proof': 'm-pr' }, k = Object.keys(on).filter(function (q) { return !$(q).hidden; })[0]; say(k ? on[k] : 'm-offer', why); } // said on the screen that shows
  function busy(btn, on) { if (on) btn.setAttribute('aria-disabled', 'true'); else btn.removeAttribute('aria-disabled'); }
  function zone() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { return ''; } }
  function off(btn) { return btn.getAttribute('aria-disabled') === 'true'; }
  var at = 's-offer';
  window.addEventListener('popstate', function (e) { // the phone's Back goes one screen back, not out of the order
    var to = e.state && e.state.s || 's-offer'; if (!S.o || to === at) return; if (/paid|live/.test(S.o.state)) return; if (to !== 's-offer' && !S.cards.length) to = 's-offer';
    if (['s-offer', 's-preview', 's-order'].indexOf(to) < 0) return; hush(); show(to, { 's-offer': 'h-offer', 's-preview': 'h-prev', 's-order': 'h-order' }[to], true); if (to === 's-preview') fit();
  });
  function show(id, focus, back) { if (id !== at && !back) history.pushState({ s: id }, ''); at = id; wait('wait1'); ['s-offer', 's-preview', 's-order', 's-wait', 's-get', 's-proof'].forEach(function (k) { $(k).hidden = k !== id; }); $('cta').hidden = id !== 's-preview'; window.scrollTo(0, 0); if (focus) $(focus).focus({ preventScroll: true }); }
  function remember() { var h = new URLSearchParams(); if (S.id) h.set('order', S.id); try { localStorage.setItem('fix-order', S.id || ''); } catch (e) { /* private window */ } history.replaceState(history.state, '', location.pathname + '#' + h.toString()); }
  // orders that were approved stay on this list, so a new check of the same page opens the order and never sells it twice
  function mine(add) { var l = []; try { l = JSON.parse(localStorage.getItem('fix-mine') || '[]'); if (add) { l = l.filter(function (q) { return q.id !== add.id; }).concat(add).slice(-20); localStorage.setItem('fix-mine', JSON.stringify(l)); } } catch (e) { /* private window */ } return l; }
  function where(u) { return String(u).trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/#.*$/, '').replace(/[?&](utm_\w+|fbclid|gclid)=[^&]*/g, '').replace(/\/+$/, ''); }
  function draft(save) { try { if (save) return sessionStorage.setItem('fix-edit-' + S.id.slice(0, 12), JSON.stringify({ style: S.style, google: S.google, edits: S.edits })); return JSON.parse(sessionStorage.getItem('fix-edit-' + S.id.slice(0, 12)) || 'null'); } catch (e) { return null; } }
  function tone(n) { return n >= 95 ? 'good' : n >= 70 ? 'mid' : 'bad'; }
  function score(node, n) { node.textContent = n; node.className = tone(n); }

  // ---------- 1. what can be fixed, and the price ----------
  function offer(url) {
    var b = $('scan-btn'); if (off(b)) return; busy(b, true); say('m-offer'); wait('wait1', T.wait1);
    call({ do: 'offer', url: url, tz: zone() }).then(function (r) {
      busy(b, false); wait('wait1');
      if (!r.ok) return say('m-offer', r.why);
      if (r.clean) { $('m-offer').textContent = fill(T.clean, r) + (r.stays.length ? ' ' + fill(T.cleanLeft, { x: r.stays.map(function (q) { return L(q.t); }).join('. ') }) : ''); return; }
      S.id = r.order.id; S.o = r.order; remember(); drawOffer(); $('h-offer').focus({ preventScroll: true });
    });
  }
  function drawOffer() {
    var o = S.o; $('f-scan').hidden = true; $('offer-go').hidden = false; $('tagw').hidden = false; $('tagp').hidden = true;
    $('h-offer').textContent = ''; $('h-offer').append(el('span', '', fill(o.n === 1 ? T.h1one : T.h1, o)), ' ', el('span', 'hi', fill(T.h1b, { p: money(o.price) })));
    $('lede').textContent = T.lede2; $('t-site').textContent = o.host; $('t-site').dir = 'ltr'; score($('t-score'), o.score);
    var ul = $('t-rows'); ul.textContent = ''; o.groups.forEach(function (g, i) { var li = el('li'); li.style.setProperty('--c', ['var(--red)', 'var(--ochre)', 'var(--green)', 'var(--ground2)'][i % 4]); li.append(el('span', '', L(g.t)), el('b', g.n ? '' : 'inc', g.n || T.incl)); ul.append(li); });
    $('t-price').textContent = money(o.price);
    document.querySelectorAll('[data-price]').forEach(function (e) { e.textContent = money(o.price); });
    document.querySelectorAll('[data-count]').forEach(function (e) { e.textContent = fill(o.n === 1 ? T.countOne : T.count, o); });
    var st = $('stays'); st.textContent = ''; o.stays.forEach(function (s) { st.append(el('li', '', L(s.t))); }); T.never.forEach(function (s, i) { if (i === 2 && o.stays.some(function (q) { return /statement/.test(q.id); })) return; st.append(el('li', '', s)); });
    if (o.more) st.prepend(el('li', '', fill(T.more, o)));
  }

  // ---------- 2. their own page, before and after ----------
  function preview() {
    var b = $('go-preview'); if (off(b)) return; busy(b, true); say('m-offer'); wait('wait1', T.wait2);
    call({ do: 'preview', id: S.id, tz: zone() }).then(function (r) {
      busy(b, false); wait('wait1'); if (!r.ok) return fail(r.why);
      S.o = r.order; S.cards = r.cards; S.g = r.gtexts; var pk = draft() || r.pick; if (pk) { S.style = pk.style; S.google = pk.google; S.edits = pk.edits || {}; document.querySelector('input[name=style][value=' + S.style + ']').checked = true; } drawOffer(); show('s-preview', 'h-prev'); drawPreview(r.page);
    });
  }
  function words(c) { return c.fixed || (S.edits[c.k] !== undefined ? S.edits[c.k] : c[S.style] === '?' ? '' : c[S.style]) || ''; }
  function heardNow(c) {
    if (c.g === 'pictures') return c.was ? c.was : T.kind.pictures; if (c.g === 'buttons') return T.kind[kind(c)]; if (c.g === 'fields') return T.kind.fields; if (c.g === 'frames') return T.kind.frames; return c.say || T.silent;
  }
  function kind(c) { return c.g === 'buttons' && c.tag !== 'a' && c.tag !== 'area' ? 'button' : c.g; }
  function out(c) { return written(c) && !words(c) && (c.g !== 'pictures' || (S.edits[c.k] === undefined && c[S.style] === '?')); } // a text nobody knows stays out, and isn't paid for
  function written(c) { return c.short !== undefined; }
  function drawPreview(html) {
    var o = S.o; score($('j-a'), o.score); score($('j-b'), o.after.score); $('jump').hidden = o.after.score <= o.score; $('p-url').textContent = o.host; $('j-open').textContent = openLeft(o.after.stays); S.spot = null;
    drawList(); drawGoogle(); frame(html);
  }
  function drawList() {
    var ul = $('list'); ul.textContent = ''; S.cards.filter(written).forEach(function (c, i) {
      var li = el('li'), th; li.dataset.k = c.k;
      var name = function () { var t = el('div', 'th t', L(T.short[kind(c)])); t.setAttribute('aria-hidden', 'true'); return t; };
      if (c.src) { th = new Image(); th.className = 'th'; th.alt = ''; th.loading = 'lazy'; th.referrerPolicy = 'no-referrer'; th.onerror = function () { th.replaceWith(name()); }; th.src = c.src; } else th = name();
      var now = el('div', 'now'); now.append(el('span', '', T.today)); var q = el('q', '', heardNow(c)); q.dir = 'auto'; now.append(q);
      var nw = el('div', 'new'), la = el('label', '', c.short === '' && c.full === '' ? T.deco : c.full === '?' ? T.unsure : T.then), ta = el('textarea'); la.htmlFor = ta.id = 'x' + c.k; ta.dir = 'auto'; ta.lang = S.o.lang; ta.maxLength = 160; ta.rows = 2; ta.value = words(c);
      ta.addEventListener('input', function () { S.edits[c.k] = ta.value; draft(true); labels(); caption(c.k); }); ta.addEventListener('focus', function () { spot(c.k); });
      la.setAttribute('aria-hidden', 'true'); ta.setAttribute('aria-label', fill(T.heardOf, { i: i + 1, w: heardNow(c) }) + '. ' + la.textContent); var no = el('span', 'no', i + 1); no.setAttribute('aria-hidden', 'true'); nw.append(la, ta); li.append(no, th, now, nw); ul.append(li);
    });
    $('words').hidden = !ul.children.length;
    var au = $('auto'); au.textContent = ''; S.cards.filter(function (c) { return !written(c); }).forEach(function (c) { var g = S.o.groups.filter(function (q) { return q.g === c.g; })[0], li = el('li'); li.append(el('strong', '', L(g.t) + (c.say ? ': ' : ''))); if (c.say) { var b = el('bdi', '', c.say); li.append(b); } li.append(el('br'), document.createTextNode(L(g.then))); au.append(li); });
    $('autobox').hidden = !au.children.length; $('auton').textContent = fill(au.children.length === 1 ? T.autoOne : S.cards.every(function (c) { return written(c) || c.g === 'newtab'; }) ? T.autoTab : T.auto, { n: au.children.length });
  }
  function drawGoogle() {
    $('goo').hidden = $('goo-h').hidden = $('goo-p').hidden = !S.g.length; if (!S.g.length) return;
    var box = $('goo'); box.textContent = ''; var old = S.o.google;
    function card(e, cap, t, d) { e.append(el('span', 'cap', cap)); var u = el('span', 'gu', S.o.host); u.dir = 'ltr'; u.style.textAlign = 'start'; var a = el('span', 'gt', t), b = el('span', 'gd', d); a.dir = b.dir = 'auto'; e.append(u, a, b); return e; }
    S.g.concat({ keep: 1, title: old.title || T.gnone, desc: old.desc || T.gnodesc }).forEach(function (v, i) { if (v.keep) i = -1; var l = el('label'), r = el('input'); r.type = 'radio'; r.name = 'goo'; r.checked = i === S.google; r.addEventListener('change', function () { S.google = i; draft(true); }); card(l, v.keep ? T.gkeep : T.gver[i], v.title, v.desc); l.prepend(r); box.append(l); });
  }
  var F = null;
  function frame(html) {
    var st = $('stage'); st.textContent = ''; F = el('iframe'); F.title = T.frame; F.setAttribute('sandbox', 'allow-same-origin'); F.tabIndex = -1; F.setAttribute('aria-hidden', 'true'); F.referrerPolicy = 'no-referrer';
    // scripts stay off twice: by the sandbox and by this policy
    F.srcdoc = html.replace(/<head[^>]*>/i, function (m) { return m + '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src https: http: data:; style-src https: http: \'unsafe-inline\'; font-src https: http: data:; media-src https:">'; });
    F.addEventListener('load', function () { fit(); [400, 1500, 4000].forEach(function (t) { setTimeout(fit, t); }); }); st.append(F);
  }
  function fit() {
    if (!F || !F.contentDocument || !F.contentDocument.body) return;
    var d = F.contentDocument, box = $('view'), W = box.clientWidth, wide = W < 700 ? 760 : 1200, k = W / wide;
    F.style.width = wide + 'px'; F.style.height = '900px'; var H = Math.min(Math.max(d.documentElement.scrollHeight, d.body.scrollHeight, 500), 9000); F.style.height = H + 'px'; F.style.transform = 'scale(' + k + ')'; $('stage').style.height = Math.ceil(H * k) + 'px'; S.k = k; labels();
  }
  function labels() {
    if (!F || !F.contentDocument) return; var st = $('stage'), d = F.contentDocument, put = []; st.querySelectorAll('.lab').forEach(function (e) { e.remove(); });
    S.cards.filter(written).forEach(function (c, i) {
      var t = d.querySelector('[data-s3="' + c.k + '"]'); if (!t) return; var r = t.getBoundingClientRect(); if (!r.width || !r.height) return;
      var l = el('div', 'lab' + (S.after ? ' ok' : '')); l.dataset.k = c.k; l.append(el('span', 'n', i + 1)); var x = el('span', 'x', S.after ? words(c) || T.skipped : heardNow(c)); x.dir = 'auto'; l.append(x); l.setAttribute('aria-hidden', 'true'); l.addEventListener('click', function () { spot(c.k, true); }); st.append(l);
      var big = r.width * S.k > 170, X = r.left * S.k + (big ? 10 : 0), Y = big ? r.top * S.k + 10 : r.bottom * S.k + 4;
      X = Math.max(4, Math.min(X, st.clientWidth - l.offsetWidth - 6));
      for (var tries = 0; tries < 12; tries++) { var hit = put.filter(function (p) { return X < p.x + p.w + 4 && X + l.offsetWidth + 4 > p.x && Y < p.y + p.h + 4 && Y + l.offsetHeight + 4 > p.y; })[0]; if (!hit) break; Y = hit.y + hit.h + 5; }
      Y = Math.min(Y, st.clientHeight - l.offsetHeight - 4); l.style.left = X + 'px'; l.style.top = Y + 'px'; put.push({ x: X, y: Y, w: l.offsetWidth, h: l.offsetHeight });
    });
    var first = S.cards.filter(written)[0]; caption(S.spot === null ? first && first.k : S.spot);
  }
  function caption(k) { var c = S.cards.filter(function (q) { return q.k === k; })[0], b = $('cap'); b.hidden = !c; if (!c) return; S.spot = k; b.className = 'heard' + (S.after ? ' ok' : ''); b.textContent = (S.cards.filter(written).indexOf(c) + 1) + '. ' + (S.after ? words(c) || T.skipped : heardNow(c)); b.dir = 'auto'; }
  function spot(k, stay) { var l = $('stage').querySelector('.lab[data-k="' + k + '"]'); $('stage').querySelectorAll('.on').forEach(function (e) { e.classList.remove('on'); }); caption(k); if (l) { l.classList.add('on'); if (!stay) $('view').scrollTop = Math.max(0, l.offsetTop - 120); } }
  function hush() { S.run = null; if (window.speechSynthesis) speechSynthesis.cancel(); $('hear-t').textContent = T.hear; }
  function hear() {
    var sy = window.speechSynthesis; if (!sy) return; if (sy.speaking) { hush(); $('hear-t').textContent = T.hear; return; }
    var run = S.run = {}, vs = sy.getVoices(), re = S.o.lang === 'he' ? /^(he|iw)/i : /^en/i; $('m-hear').textContent = ''; if (vs.length && !vs.some(function (v) { return re.test(v.lang); })) { $('m-hear').textContent = T.noVoice; return; }
    var list = S.cards.filter(function (c) { return written(c) && (!S.after || words(c)); }).slice(0, 7), n = 0; $('hear-t').textContent = T.stop;
    (function next() { if (run !== S.run) return; if (n >= list.length) { $('hear-t').textContent = T.hear; return; } var c = list[n++], after = S.after, u = new SpeechSynthesisUtterance((c.g === 'pictures' ? T.kindSay[S.o.lang].pic : T.kindSay[S.o.lang][kind(c)]) + '. ' + (after ? words(c) : c.g === 'pictures' ? c.was || '' : '')); u.lang = S.o.lang === 'he' ? 'he-IL' : 'en-US'; spot(c.k); u.onend = next; u.onerror = function () { $('hear-t').textContent = T.hear; }; sy.speak(u); })();
  }

  // ---------- 3. approve and pay, in one step ----------
  function order() {
    var o = S.o, ul = $('b-rows'), can = T.letin[o.builder]; ul.textContent = ''; hush();
    var gone = S.cards.filter(out), n = 0; o.groups.forEach(function (g) { var m = g.g === 'newtab' ? g.n : g.n - gone.filter(function (c) { return c.g === g.g; }).length, li = el('li'); if ((g.n && m < 1) || (g.g === 'google' && S.google === -1)) return; n += m; li.append(el('span', '', L(g.t)), el('b', g.n ? '' : 'inc', m || T.incl)); ul.append(li); });
    var pay = Math.min(o.list, n <= 10 ? 190 : n <= 40 ? 290 : 390); document.querySelectorAll('[data-price]').forEach(function (e) { e.textContent = money(pay); });
    $('way-me').hidden = !can; $('w-' + (can ? S.o.way || 'me' : 'you')).checked = true; when(); var need = (T.need[o.builder] ? ' ' + T.need[o.builder] : ''); $('way-note').textContent = o.builder === 'wordpress' ? '' : T.live0; $('me-t').textContent = need; $('way-me-note').textContent = T.needMe[o.builder] || ''; $('you-t').textContent = (o.builder === 'wordpress' ? T.youWp : T.youCode) + need;
    show('s-order', 'h-order');
  }
  function when() { $('way-who').hidden = $('way-me-note').hidden = !$('w-me').checked; $('when').textContent = $('w-me').checked ? T.oneDayMe : T.oneDay; }
  function approve(ev) {
    ev.preventDefault(); var b = $('pay'); if (off(b)) return; var way = document.querySelector('input[name=way]:checked').value;
    if (!$('email').checkValidity() || !$('email').value) { say('email-e', 'bad_email'); $('email').setAttribute('aria-invalid', 'true'); return $('email').focus(); }
    $('email').removeAttribute('aria-invalid'); say('email-e'); say('m-order'); $('m-say').textContent = T.opening; busy(b, true);
    var tab = key ? null : window.open('', '_blank'); if (tab) { tab.document.title = T.opening; tab.document.body.textContent = T.opening; tab.document.body.style.cssText = 'font:700 24px sans-serif;padding:40px'; tab.document.dir = document.dir; } // opened by the press itself, so no browser blocks it; this page stays with the order
    call({ do: 'approve', id: S.id, style: S.style, google: S.google, edits: S.edits, email: $('email').value, way: way }).then(function (r) {
      $('m-say').textContent = ''; if (tab && !r.pay) tab.close(); if (!r.ok) { busy(b, false); return say(r.why === 'bad_email' ? 'email-e' : 'm-order', r.why); }
      S.o = r.order; mine({ id: S.id, u: where(S.o.url) }); if (r.pay) { busy(b, false); waiting(r.pay); if (tab) { tab.opener = null; tab.location = r.pay; } return; }
      if (!r.preview) { busy(b, false); return say('m-order', 'closed'); }
      call({ do: 'test_paid', id: S.id }).then(function (q) { busy(b, false); if (!q.ok) return say('m-order', q.why); S.o = q.order; get(); });
    });
  }

  function waiting(pay) { $('m-wait').textContent = ''; $('wait-p').textContent = S.o.way === 'me' ? T.waitMe : T.waitP; if (pay) { $('topay').href = pay; $('topay').textContent = fill(T.toPay, { p: money(S.o.price) }); $('topay').hidden = false; } else { $('topay').hidden = true; $('m-wait').textContent = T.noLink; } $('self').href = 'mailto:?subject=' + encodeURIComponent(T.selfSub) + '&body=' + encodeURIComponent(location.href + (S.o.email ? '\n' + fill(T.orderMail, { e: S.o.email }) : '')); $('w-mail').textContent = ''; if (S.o.email) { var m = el('bdi', '', S.o.email); m.dir = 'ltr'; var p = T.orderMail.split('{e}'); $('w-mail').append(p[0], m, p[1]); $('email').value = S.o.email; } show('s-wait', 'h-wait'); }
  function opened() { $('m-wait').textContent = T.checking; call({ do: 'state', id: S.id }).then(function (r) { if (!r.ok) return say('m-wait', r.why); S.o = r.order; if (r.order.state === 'approved') $('m-wait').textContent = T.notOpen; else get(); }); }

  // ---------- 4. getting it onto the site ----------
  function get() {
    call({ do: 'files', id: S.id }).then(function (r) {
      if (!r.ok) return fail(r.why); S.o = r.order; S.files = r; var b = r.order.builder, me = r.order.way === 'me' && T.letin[b];
      $('h-get').textContent = me ? T.getMe : T.getYou; var ol = $('steps'); ol.textContent = '';
      (me ? T.letin[b] : T.put[b] || T.put.other).forEach(function (s) { var li = el('li'); s.split('*').forEach(function (p, i) { li.append(i % 2 ? el('b', '', p) : document.createTextNode(p)); }); ol.append(li); });
      $('get-note').textContent = me ? T.meNote : r.zip ? T.zipNote : T.codeNote;
      $('get-who').hidden = !me; $('dl').hidden = me || !r.zip; $('copy').hidden = $('code').hidden = me || !r.code; $('code').value = r.code || ''; $('swap').hidden = !T.letin[b]; $('swap').textContent = me ? T.swapYou : T.swapMe; $('check').textContent = me ? T.checkMe : T.check;
      $('m-get').textContent = ''; show('s-get', 'h-get');
    });
  }
  function swap() { call({ do: 'way', id: S.id, way: S.o.way === 'me' ? 'you' : 'me' }).then(get); }
  function download() { var s = atob(S.files.zip), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); var a = el('a'); a.href = URL.createObjectURL(new Blob([u], { type: 'application/zip' })); a.download = '3shamrocks-fixes.zip'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); }
  function copy() { var c = $('code'); (navigator.clipboard ? navigator.clipboard.writeText(c.value) : Promise.reject()).catch(function () { c.focus(); c.select(); document.execCommand('copy'); }).then(function () { $('m-get').textContent = T.copied; }); }

  // ---------- 5. a new check of the live site ----------
  function verify(ev) {
    var b = ev.currentTarget, on = $('s-proof').hidden ? 'm-get' : 'm-pr'; if (off(b)) return; busy(b, true); say(on); if (on === 'm-get') wait('wait3', T.wait3); else $('m-pr').textContent = T.wait3;
    call({ do: 'verify', id: S.id }).then(function (r) {
      busy(b, false); wait('wait3'); $('m-pr').textContent = ''; if (!r.ok) return say(on, r.why); S.o = r.order;
      if (!r.proof.found) { $(on).textContent = S.o.way === 'me' && T.letin[S.o.builder] ? T.notyetMe : T.notyet; return; } proof(r.proof);
    });
  }
  function proof(p) { // the big headline only when every kind of fix was found on the live page
    $('h-proof').textContent = !p.whole ? T.proofPart : p.score > p.before ? fill(T.proofH, { a: p.before, b: p.score }) : T.proofSame; $('proof-p').textContent = p.whole ? T.proofAll : T.proofSome; $('re').className = p.whole ? 'btn two' : 'btn'; $('print').hidden = !p.whole; $('s-keep').hidden = !p.whole;
    score($('q-score'), p.score); $('q-site').textContent = S.o.host; $('q-date').textContent = fill(T.live, { d: new Date(p.at).toLocaleDateString(T.lang === 'he' ? 'he-IL' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) }); $('q-open').textContent = (T.autoSc + ' ' + openLeft(p.stays)).trim();
    var ul = $('q-rows'); ul.textContent = ''; S.o.groups.forEach(function (g) { if (p.ok[g.g] === undefined) return; var yes = p.ok[g.g], li = el('li'), m = el('b', '', yes ? '\u2713' : '?'); m.setAttribute('role', 'img'); m.setAttribute('aria-label', yes ? T.yes : T.notin); li.style.setProperty('--c', yes ? 'var(--green)' : 'var(--ochre)'); li.append(el('span', '', L(g.then)), m); ul.append(li); });
    show('s-proof', 'h-proof');
  }

  document.querySelector('.skip').addEventListener('click', function (e) { e.preventDefault(); var h = $(at).querySelector('h1'); h.scrollIntoView(); h.focus(); }); // the address keeps the order's key
  ['w-me', 'w-you'].forEach(function (k) { $(k).addEventListener('change', when); });
  $('f-scan').addEventListener('submit', function (e) { e.preventDefault(); if ($('u').value.trim()) offer($('u').value); else say('m-offer', 'bad_url'); });
  $('go-preview').addEventListener('click', preview); $('go-order').addEventListener('click', order); $('back').addEventListener('click', function () { show('s-preview', 'h-prev'); fit(); });
  $('f-order').addEventListener('submit', approve); $('hear').addEventListener('click', hear); $('swap').addEventListener('click', swap); $('dl').addEventListener('click', download); $('copy').addEventListener('click', copy); $('check').addEventListener('click', verify); $('re').addEventListener('click', verify); $('isopen').addEventListener('click', opened); $('details').addEventListener('click', function () { if (S.cards.length) { drawOffer(); return order(); } $('m-wait').textContent = T.loading; preview(); }); $('copylink').addEventListener('click', function () { (navigator.clipboard ? navigator.clipboard.writeText(location.href) : Promise.reject()).then(function () { $('m-wait').textContent = T.copiedL; }, function () { $('m-wait').textContent = location.href; }); }); $('again').addEventListener('click', get); $('print').addEventListener('click', function () { window.print(); });
  document.querySelectorAll('input[name=ba]').forEach(function (r) { r.addEventListener('change', function () { S.after = r.value === 'after'; hush(); labels(); }); });
  document.querySelectorAll('input[name=style]').forEach(function (r) { r.addEventListener('change', function () { S.style = r.value; draft(true); drawList(); labels(); }); });
  if (!window.speechSynthesis) $('hear').hidden = true;
  var tm; window.addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(fit, 150); });

  var u = new URLSearchParams(location.search).get('u'), known = hash.get('order'), last = null, fresh = /[?&]new=/.test(location.search); if (fresh) { known = null; history.replaceState(null, '', location.pathname); } try { last = fresh ? null : localStorage.getItem('fix-order'); } catch (e) { /* private window */ }
  if (!known && !u && last) known = last; // back without the address: this browser still remembers the order
  if (!known && u) mine().forEach(function (q) { if (q.u === where(u)) known = q.id; });
  function open(id) {
    wait('wait1', T.loading); call({ do: 'state', id: id }).then(function (r) {
      wait('wait1'); if (!r.ok) { if (r.why === 'no_order') { try { localStorage.removeItem('fix-order'); } catch (e) { /* private window */ } history.replaceState(null, '', location.pathname); } return u ? offer(u) : fail(r.why); }
      S.id = id; S.o = r.order; remember(); drawOffer(); var st = r.order.state;
      if (st === 'live' && r.order.proof) proof(r.order.proof); else if (st === 'paid' || st === 'live') get(); else if (st === 'approved' && !key) waiting(r.pay); else if (st !== 'offer') preview();
    });
  }
  if (known) open(known); else if (u) { $('u').value = u; offer(u); }
})();
