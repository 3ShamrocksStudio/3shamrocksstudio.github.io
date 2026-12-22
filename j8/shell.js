/* J8NIX PWA shell: sign-in, install, alerts, business switch. The screens (app.js) read data only through window.J8. */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  /* 11.1.2: the sign-in screen follows the saved language (Hebrew), like the rest of the app */
  var HE = document.documentElement.lang === 'he';
  var TR = { 'Sending…': 'שולח…', 'Could not send. Try again.': 'לא נשלח. כדאי לנסות שוב.', 'Signing in…': 'נכנסים…',
    'Type the code from the email.': 'צריך להקליד את הקוד מהמייל.',
    'That didn\'t work. Check the code, or ask for a new email.': 'זה לא עבד. כדאי לבדוק את הקוד, או לבקש מייל חדש.',
    'That sign-in link has expired. Ask for a new one.': 'פג התוקף של קישור הכניסה. אפשר לבקש קישור חדש.' };
  function T(s) { return (HE && TR[s]) || s; }
  function msg(t, err) { var m = $('#amsg'); m.textContent = T(t || ''); m.classList.toggle('err', !!err); }
  (function heAuth() {
    if (!HE) return;
    function set(s, v, html) { var e = $(s); if (e) { if (html) e.innerHTML = v; else e.textContent = v; } }
    set('label[for="email"]', 'המייל שלך בעבודה'); set('#fEmail button[type="submit"]', 'לשלוח לי קישור כניסה במייל');
    set('#fPaste .lead', 'כדאי לבדוק את המייל.'); set('label[for="code"]', 'הקוד מהמייל'); set('#fPaste button[type="submit"]', 'כניסה');
    set('#fPaste summary', 'אין קוד? אפשר להדביק את הקישור');
    set('#fPaste .hint', 'לוחצים לחיצה ארוכה על הקישור במייל ← העתקה ← מדביקים כאן, ואז כניסה.');
    var pl = $('#pasteLink'); if (pl) pl.placeholder = 'להדביק כאן את הקישור';
    set('#again', 'להשתמש במייל אחר');
    set('#iosHint', 'באייפון: קודם שיתוף ← <b>הוספה למסך הבית</b>, ואז לפתוח את J8NIX משם.', true);
    set('#apkHint', 'באנדרואיד: <a href="app/"><b>להוריד את אפליקציית J8NIX</b></a>, ואז להיכנס שם.', true);
  })();
  function note(t) { if (window.toast) window.toast(t); else msg(t); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  function authView(paste) {
    $('#app').hidden = true; $('#auth').hidden = false;
    $('#fEmail').hidden = !!paste; $('#fPaste').hidden = !paste;
    $('#iosHint').hidden = !(ios && !standalone);
    $('#email').value = store('j8v4:email') || '';
  }
  function readyView() {
    var st = J8.status(), o = J8.orgs.current(), bar = $('#status');
    $('#auth').hidden = true; $('#app').hidden = false; msg('');
    if (!o) { bar.hidden = false; bar.textContent = 'No business yet. Ask your workspace owner to invite ' + (st.user ? st.user.email : 'you') + '.'; }
    var orgs = J8.orgs.list();
    $('#orgRow').hidden = orgs.length < 2;
    $('#orgSel').innerHTML = orgs.map(function (x) { return '<option value="' + x.id + '"' + (o && x.id === o.id ? ' selected' : '') + '>' + String(x.name).replace(/</g, '&lt;') + '</option>'; }).join('');
    $('#who').textContent = (st.user ? st.user.email : '') + (st.role ? ' · ' + st.role : '');
    pushLabel();
    if (window.renderAll) window.renderAll();
  }
  async function pushLabel() {
    var b = $('#pushBtn');
    if (!J8.push.supported()) { b.disabled = true; b.textContent = ios && !standalone ? 'Add to Home Screen first' : 'Not on this browser'; return; }
    if (Notification.permission === 'denied') { b.disabled = true; b.textContent = 'Blocked in settings'; return; }
    b.disabled = false; b.textContent = (await J8.push.enabled()) ? 'On' : 'Turn on';
  }

  $('#fEmail').addEventListener('submit', function (e) {
    e.preventDefault(); msg('Sending…');
    J8.auth.sendLink($('#email').value).then(function () { store('j8v4:sent', String(Date.now())); msg(''); authView(true); })
      .catch(function (er) { msg(er.message || 'Could not send. Try again.', true); });
  });
  $('#again').addEventListener('click', function () { store('j8v4:sent', ''); msg(''); authView(false); });
  $('#fPaste').addEventListener('submit', function (e) {
    e.preventDefault(); msg('Signing in…');
    var code = $('#code').value.replace(/\D/g, ''), link = $('#pasteLink').value.trim();
    var go = code.length >= 6 ? J8.auth.verifyCode(store('j8v4:email'), code) : link ? J8.auth.signInWithLink(link) : Promise.reject({ code: 'empty' });
    go.then(function () { $('#pasteLink').value = ''; $('#code').value = ''; msg(''); readyView(); })
      .catch(function (er) { msg(er.code === 'empty' ? 'Type the code from the email.' : 'That didn\'t work. Check the code, or ask for a new email.', true); });
  });
  $('#signOut').addEventListener('click', function () { J8.auth.signOut().then(function () { authView(false); }); });
  $('#orgSel').addEventListener('change', function (e) { J8.orgs.use(e.target.value).then(readyView); });
  $('#pushBtn').addEventListener('click', function () {
    var b = this; b.disabled = true;
    J8.push.enable().then(function () {
      navigator.serviceWorker.ready.then(function (r) { r.showNotification('J8NIX alerts are on', { body: 'Team replies, finished work and drafts to OK land here.', icon: 'icons/j8-192-2026-12-22.png', badge: 'icons/j8-badge-96-2026-12-22.png', tag: 'j8-test' }); });
      note('Alerts on for this phone.');
    }).catch(function (er) { note('Couldn\'t turn on alerts (' + er.code + ').'); }).then(pushLabel);
  });
  J8.on('status', function (st) { if (st.error === 'signed_out' && !st.user) authView(false); });

  /* 6.1.2: the installed app updates itself. A phone app resumed from the background never reloads, so check for a new
     version whenever it comes to the front; when the new version takes over, reload once (or, if Dave is typing, show a bar). */
  if ('serviceWorker' in navigator) {
    var hadSW = !!navigator.serviceWorker.controller, swDone = false;
    navigator.serviceWorker.register('sw.js', { scope: './' }).then(function (reg) {
      var chk = function () { if (document.visibilityState === 'visible') reg.update().catch(function () {}); };
      document.addEventListener('visibilitychange', chk); setInterval(chk, 30 * 60 * 1000);
    }).catch(function () {});
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadSW || swDone) return; swDone = true;
      var ae = document.activeElement, busy = (ae && /^(TEXTAREA|INPUT)$/.test(ae.tagName)) || [].some.call(document.querySelectorAll('textarea, input[type=email], input[type=text], input:not([type])'), function (t) { return String(t.value || '').trim(); });
      if (!busy) { location.reload(); return; }
      if (document.getElementById('updbar')) return;
      var b = document.createElement('div'); b.id = 'updbar'; b.className = 'updbar'; b.setAttribute('role', 'status');
      b.innerHTML = '<span>New version of J8NIX</span><button type="button">Tap to update</button>';
      b.querySelector('button').addEventListener('click', function () { location.reload(); });
      document.body.appendChild(b);
    });
  }
  /* 17.6.3 (Dave, 1 Dec 2026: "mobile version not updated"): a second path that doesn't rely on the worker. Each time J8NIX comes to the
     front (and every 10 min), read the live page and compare its app version with the one running. Newer: reload once, or show the
     update bar while Dave is typing. One reload try per version per session, so a slow phone cache can never loop. */
  (function () {
    function mine() { var sc = document.querySelector('script[src*="j50.js?v="],script[src*="j40.js?v="]') || document.querySelector('script[src*="j30.js?v="],script[src*="j20.js?v="]'), m = sc && /(j[2345]0)\.js\?v=([0-9.]+)/.exec(sc.src); return m ? { f: m[1], v: m[2] } : null; } /* 18.0.0: the J8NIX 18 preview checks its own file */
    function busyNow() { var ae = document.activeElement; return (ae && /^(TEXTAREA|INPUT)$/.test(ae.tagName)) || [].some.call(document.querySelectorAll('textarea, input[type=email], input[type=text], input[type=search], input[type=password], input:not([type])'), function (t) { return String(t.value || '').trim(); }); }
    function bar() { if (document.getElementById('updbar')) return; var b = document.createElement('div'); b.id = 'updbar'; b.className = 'updbar'; b.setAttribute('role', 'status');
      b.innerHTML = '<span>New version of J8NIX</span><button type="button">Tap to update</button>'; b.querySelector('button').addEventListener('click', function () { location.reload(); }); document.body.appendChild(b); }
    var last = 0;
    function check() {
      if (document.visibilityState !== 'visible' || Date.now() - last < 60000 || !window.fetch) return; last = Date.now();
      var me = mine(); if (!me) return;
      fetch('./?vc=' + Date.now(), { cache: 'no-store', credentials: 'same-origin' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (h) {
        var m = new RegExp(me.f + '\\.js\\?v=([0-9.]+)').exec(h); if (!m || m[1] === me.v) return;
        var tried = ''; try { tried = sessionStorage.getItem('j8:vr') || ''; } catch (e) {}
        if (tried === m[1] || busyNow()) { bar(); return; }
        try { sessionStorage.setItem('j8:vr', m[1]); } catch (e) {} location.reload();
      }).catch(function () {});
    }
    document.addEventListener('visibilitychange', check); window.addEventListener('pageshow', check); setInterval(check, 10 * 60 * 1000); setTimeout(check, 4000);
  })();

  (async function boot() {
    var h = location.hash;
    /* v6: a returning phone shows its last copy at once; connect() below refreshes it or falls back to sign-in */
    if (!/[?&]token_hash=/.test(location.search) && h.indexOf('refresh_token=') < 0 && J8.warm && J8.warm()) { $('#auth').hidden = true; $('#app').hidden = false; }
    if (/[?&]token_hash=/.test(location.search)) { try { await J8.auth.signInWithLink(location.href); } catch (e) { msg('That sign-in link has expired. Ask for a new one.', true); } history.replaceState(null, '', location.pathname); }
    if (h.indexOf('refresh_token=') > -1) { try { await J8.auth.signInWithLink(location.href); } catch (e) { msg('That sign-in link has expired. Ask for a new one.', true); } history.replaceState(null, '', location.pathname); }
    var ok = await J8.connect();
    if (J8.status().user) return readyView();
    var sent = Number(store('j8v4:sent') || 0);
    authView(sent && Date.now() - sent < 36e5);
    if (!ok && J8.status().error === 'no_org') readyView();
  })();
})();
