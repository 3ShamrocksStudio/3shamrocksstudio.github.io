/* © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
   J8NIX update 1.0.0 (22 Dec 2026, Dave Markovich: "J8nix mobile app isn't updates").
   One small file that any J8NIX screen loads (v22, the review page). An installed phone app that is brought back to the front never
   reloads by itself, so it kept showing an old screen. This file:
   1. registers the J8NIX service worker (/j8/sw.js, scope /j8/) and asks it to look for a new version each time J8NIX comes to the front;
   2. each time J8NIX comes to the front (and every 10 minutes while open), reads this same page fresh from the network (?vc=, which the
      service worker never caches) and compares the versions of its script and style files (the ?v= numbers) with the ones running;
   3. if a newer version is live: reloads once, at once, when nothing is being typed; when a box has focus or holds words, it shows a small
      bar "New version of J8NIX" with an Update button instead, so no typed words are lost;
   4. never loops: one reload try per new version per session (sessionStorage), checks at most once a minute.
   Load it with <script src="/j8/update.js?v=1.0.0" defer></script>. Nothing to set up. Revert: remove the script tag. */
(function () {
  'use strict';
  if (window.J8UP) return;
  var MIN_GAP = 60 * 1000, EVERY = 10 * 60 * 1000, last = 0, busyBar = null, KEY = 'j8up:tried:';

  function sig(doc) {   /* the versions of this page's own files, e.g. "v22.css?v=23.0.2|v22.js?v=23.0.2|..." */
    var L = [];
    [].forEach.call(doc.querySelectorAll('script[src], link[rel="stylesheet"][href]'), function (el) {
      var u = el.getAttribute('src') || el.getAttribute('href') || '';
      if (/^https?:\/\//i.test(u) && u.indexOf(location.origin) !== 0) return;   /* other sites' files don't count */
      if (/[?&]v=/.test(u)) L.push(u.replace(/^.*\//, ''));
    });
    return L.sort().join('|');
  }
  var mine = sig(document);

  function typing() {
    var a = document.activeElement;
    if (a && (/^(TEXTAREA|SELECT)$/.test(a.tagName) || (a.tagName === 'INPUT' && !/^(button|submit|checkbox|radio|hidden)$/i.test(a.type)) || a.isContentEditable)) return true;
    return [].some.call(document.querySelectorAll('textarea, input[type=text], input[type=email], input:not([type])'), function (t) { return String(t.value || '').trim(); });
  }
  function tried(s) { try { return sessionStorage.getItem(KEY + s) === '1'; } catch (e) { return false; } }
  function mark(s) { try { sessionStorage.setItem(KEY + s, '1'); } catch (e) {} }

  function bar() {
    if (busyBar || !document.body) return;
    busyBar = document.createElement('div');
    busyBar.setAttribute('role', 'status');
    busyBar.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(76px + env(safe-area-inset-bottom));z-index:60;display:flex;align-items:center;gap:12px;padding:8px 8px 8px 14px;border-radius:8px;background:#060833;color:#fff;font:600 15px/1.3 Heebo,system-ui,sans-serif;box-shadow:0 6px 24px rgba(6,8,51,.25);max-width:calc(100vw - 24px)';
    busyBar.innerHTML = '<span>New version of J8NIX</span><button type="button" style="min-height:40px;padding:0 14px;border:0;border-radius:6px;background:#fff;color:#060833;font:700 15px Heebo,system-ui,sans-serif;cursor:pointer">Update</button>';
    busyBar.querySelector('button').addEventListener('click', go);
    document.body.appendChild(busyBar);
  }

  function apply(s) {
    if (tried(s)) return;                 /* already reloaded once for this version: the phone's cache is slow, don't loop */
    if (typing()) { bar(); return; }
    mark(s); go();
  }
  function go() {   /* a fresh address, so neither the phone nor the web cache hands back the old page */
    var q = location.search.replace(/([?&])j8u=\d+(&|$)/, '$1').replace(/[?&]$/, '');
    location.replace(location.pathname + (q ? q + '&' : '?') + 'j8u=' + Date.now() + location.hash);
  }

  function check(force) {
    if (document.visibilityState && document.visibilityState !== 'visible') return;
    var now = Date.now(); if (!force && now - last < MIN_GAP) return; last = now;
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration('/j8/').then(function (r) { if (r) r.update().catch(function () {}); }).catch(function () {});
    var u = location.pathname + (location.search ? location.search + '&' : '?') + 'vc=' + now;
    fetch(u, { cache: 'no-store', credentials: 'same-origin' }).then(function (r) { return r.ok ? r.text() : null; }).then(function (html) {
      if (!html) return;
      var s = sig(new DOMParser().parseFromString(html, 'text/html'));
      if (s && mine && s !== mine) apply(s);
    }).catch(function () {});
  }

  if ('serviceWorker' in navigator && location.pathname.indexOf('/j8/') === 0) {
    navigator.serviceWorker.register('/j8/sw.js', { scope: '/j8/' }).catch(function () {});
  }
  document.addEventListener('visibilitychange', function () { check(false); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) check(true); });
  window.addEventListener('focus', function () { check(false); });
  setInterval(function () { check(false); }, EVERY);
  setTimeout(function () { check(true); }, 4000);   /* also once shortly after opening, for a page served from an old cache */

  window.J8UP = { version: '1.0.0', check: function () { check(true); }, sig: function () { return mine; } };
})();
