/* J8NIX 23.3.5 service worker (22 Dec 2026, the full new home): offline files are the J8NIX 22/23 screens (v22) and the new white app icons (icons/j8-*-2026-12-22); every J8NIX page is read fresh from the network (cache only when offline), so an installed app never keeps an old screen; update.js 1.0.0 checks for new versions when J8NIX comes to the front. Revert: git revert. */
/* J8NIX 20.0.2 service worker: private review assets via signed links (j50.js 20.0.2, j8-data.js 17.6.1). J8NIX 20.0.1 service worker: rail scroll fix (j50.js 20.0.1). J8NIX 20.0.0 service worker: Today is The Pass (j50.js, j50w.css 20.0.0). J8NIX 19.1.0 service worker: Today v2, the kitchen pass (j50.js, j50w.css 19.1.0). J8NIX 19.0.0 service worker: Today is the default home (j50.js, j50w.css); shell.js 12.0.5 update check knows j50. J8NIX 18.0.1 preview service worker: two-line Next, report fixes (j40.js, j40w.css). J8NIX 18.0.0 preview service worker: J8NIX 18 files (j40.js, j40w.css) for ?ui=4; 17.6.7 More gets 'Try the new J8NIX' (j30.js); shell.js update check knows j40. J8NIX 17.6.6 service worker: Home opens on the Today card. 17.6.5 service worker: 'I sent it' keeps its two-tap confirm (no undo). 17.6.4 service worker: one-tap Done and 'I sent it' on cards (Undo in the toast). 17.6.3 service worker: phones update themselves on open (shell.js version check, never cached: ?vc=); classic view reset once. 17.6.2 service worker: tasks stop flickering, one-click Send, Done opens the next task, J8NIX links stay in J8NIX (j30.js, j30w.css). 17.6.1 service worker: Departments fixes (j30.js). 17.6.0 service worker: Departments (j30.js, j30w.css, j8-data.js). 17.2.0-3 service worker: Royal tile app icons (icons/j8-*-2026-12-01). 17.2.0 service worker: one brand, Home project board with logos, J8 asks (j30.js, j30w.css). 17.0.0 service worker: Tasks screen + task controls (j30.js, j30w.css, j8-data.js). 16.12.0 service worker: graduated autopilot card on Home (j30.js, j8-data.js; b-1125-05). 16.11.0 service worker: receipts on Workers (j30.js, j30w.css, j8-data.js; b-1125-22). 16.10.0 service worker: approve from the phone push (pushOpts; b-1125-06). 16.8.0 service worker: rest day (j30.js, j30w.css). 16.7.0 service worker: paused-by-scheduler state on Workers (j30.js, j30w.css; b-1127-01). 16.6.0 service worker: CSP + privacy link on sign-in (index.html, j30.js, j30.css; r-1125-03). 16.5.0 service worker: paused lanes on Results (j30.js, j30w.css, j8-data.js; r-1125-02 slice 2). 16.4.0 service worker: daily results per worker (j30.js, j30w.css, j8-data.js; u-1126-06). 16.3.0 service worker: Projects command center (j30.js, j30w.css). 16.2.0 service worker: Stop asks why + Lanes on Results (j30.js, j30w.css, j8-data.js; r-1125-02). 16.1.0 service worker: road to ₪100,000 on Home, 3.0 sign-in (j30.css). 16.0.0 service worker: J8NIX 3.0 files (j30.js, j30w.css), 2.0 kept for ?ui=2. Revert: git revert.
   15.14.0 service worker (missed runs on Workers, b-1125-24). 15.13.1: Income row wording. 15.13.0: Your requests list + plain screen names (j20.js, j20w.css, j8-data.js). Revert: git revert.
   15.12.0: Timeline space (j20.js, j20w.css).
   15.11.0: Status screen first (j20.js, j20w.css).
   15.10.0: follow-up timer on Today and Queue (j20.js, j20w.css, j8-data.js). Revert: git revert.
   15.8.0: deal room on Today (j20.js, j20w.css, j8-data.js).
   J8NIX 15.7.0 service worker: MVP bar on Score (j20.js, j20w.css, j8-data.js). Revert: git revert.
   J8NIX 15.6.0 service worker: usability pass, one word per action, one colour per meaning (on top of 15.5.0 sign-in + Hebrew; j20.js, j20w.css). Revert: git revert.
   J8NIX 15.4.0 service worker: J8NIX 2.0 Guide (guided start, tour, help on every space; j20.js, j20w.css). Revert: git revert.
   J8NIX 15.3.0 service worker: design choices with pictures, pinned first (j20.js, j20w.css, j8-data.js). Revert: git revert.
   J8NIX 15.1.0 service worker: J8NIX 2.0 Engines + Score (j20.js, j20w.css, j8-data.js). Revert: git revert.
   J8NIX 15.0.0 service worker: J8NIX 2.0 files (j20.js, j20.css, j20w.css). Revert: git revert.
   J8NIX 14.1.0 service worker: new j13.js / j13w.css / j8-data.js (Autopilot). Revert: git revert.
   J8NIX 14.0.0 service worker: new j13.js / j13w.css / j8-data.js (Results). Revert: git revert.
   J8NIX 12.0.1 service worker: new j12.js only (Copy & open in Pit Wall).
   J8NIX 12.0.0 service worker: offline shell + web push. 12.0.0: Pit Wall files (j12.js, j12.css). Revert: sw-11.8.1.js.
   J8NIX 16.9.0 service worker (16.9.0: sign-in explains itself, new j30 files only): offline shell + web push. Never caches API data. 11.8.0: new app files only (clear Home). 11.7.0: new app files only (Money home). 11.6.0: Do it for me. Revert: sw-11.5.0.js.
   11.5.0: phone alerts follow Dave's rules (alerts.js): titles only, at most 3 a day bundled into one notification,
   quiet 22:00–08:00 and Shabbat, a seen alert never comes back. Revert: sw-11.4.0.js. */
importScripts('alerts.js?v=12.0.1');
var CACHE = 'j8nix-v27.2.0', ASTATE = 'j8alerts-v1';
var SHELL = ['./', 'index.html', 'v22/', 'v22/index.html', 'v22/v22.css?v=26.9.3', 'v22/timeline.css?v=2.9.4', 'v22/timeline.js?v=2.9.3', 'v22/duealerts.js?v=0.3.1', 'v22/lists.js?v=1.2.0', 'v22/lists.css?v=1.2.0', 'v22/v22.js?v=27.2.0', 'v22/logos/curb.png?v=1', 'v22/logos/listd.png?v=1', 'v22/logos/shomer.png?v=1', 'v22/logos/studio.png?v=1', 'v22/logos/j8nix.png?v=1',
  'j8-data.js?v=17.9.1', 'vendor/supabase.js?v=2.45.4', 'update.js?v=1.0.0', 'alerts.js?v=12.0.1', 'vendor/fonts/heebo-latin.woff2', 'vendor/fonts/heebo-hebrew.woff2',
  'manifest.webmanifest', 'privacy.html', 'brand/j8nix-wordmark-2026-11-17.svg', 'brand/j8nix-mark-8-2026-11-17.svg',
  'icons/j8-icon-2026-12-22.svg', 'icons/j8-192-2026-12-22.png', 'icons/j8-touch-180-2026-12-22.png', 'icons/j8-badge-96-2026-12-22.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('j8nix-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin && u.searchParams.has('vc')) return; /* 17.6.3: the version check always goes to the network and is never cached */
  if (u.origin === location.origin && u.pathname.indexOf('/j8/') === 0) {
    // network first for the page itself, cache first for versioned assets
    if (e.request.mode === 'navigate') {   /* 23.0.3: every J8NIX page fresh from the network; the cached copy only when offline */
      var key = u.pathname;
      e.respondWith(fetch(new Request(e.request.url, { cache: 'no-cache', credentials: 'same-origin' })).then(function (r) {
        if (r.redirected) return Response.redirect(r.url, 302);   /* a page that moved: let the browser follow it */
        if (r.ok && r.type === 'basic') { var c = r.clone(); caches.open(CACHE).then(function (ca) { ca.put(key, c); }); }
        return r;
      }).catch(function () { return caches.match(key).then(function (hit) { return hit || caches.match('v22/index.html'); }); }));
      return;
    }
    e.respondWith(caches.match(e.request).then(function (hit) {
      return hit || fetch(e.request).then(function (r) { if (r.ok) { var c = r.clone(); caches.open(CACHE).then(function (ca) { ca.put(e.request, c); }); } return r; });
    }));
    return;
  }
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.match(e.request).then(function (hit) {
      return hit || fetch(e.request).then(function (r) { var c = r.clone(); caches.open(CACHE).then(function (ca) { ca.put(e.request, c); }); return r; });
    }));
  }
});

/* 16.10 (b-1125-06): one fresh draft to approve ('loud') carries its id (./?approve=<id>) and an "Approve…" button; both open that draft
   first on Home, where the signed-in app shows the full text and Go. The worker never writes data and holds no session.
   A bundled, quiet or repeat notification drops the id and opens Home. */
function pushOpts(d, r) {
  var url = String(d.url || './'), one = r.mode === 'loud' && /^\.\/\?approve=[A-Za-z0-9._-]{1,120}#approve$/.test(url), o;
  if (!one) url = url.replace(/\?approve=[^#]*/, '');
  o = { body: '', icon: 'icons/j8-192-2026-12-22.png', badge: 'icons/j8-badge-96-2026-12-22.png', tag: 'j8-alerts', renotify: !r.silent, silent: r.silent, data: { url: url || './' } };
  if (one) o.actions = [{ action: 'approve', title: 'Approve\u2026' }];
  return o;
}
function aGet() { return caches.open(ASTATE).then(function (c) { return c.match('/a').then(function (r) { return r ? r.json() : {}; }); }).catch(function () { return {}; }); }
function aPut(st) { return caches.open(ASTATE).then(function (c) { return c.put('/a', new Response(JSON.stringify(st), { headers: { 'content-type': 'application/json' } })); }).catch(function () {}); }
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'J8NIX' }; }
  e.waitUntil(aGet().then(function (st) {
    var r = self.J8A.decide(st, { key: d.tag || '', title: d.title || 'J8NIX' }, Date.now());
    /* one J8NIX notification on the phone at a time (tag j8-alerts); outside the rules it updates silently; body is always empty */
    return aPut(r.st).then(function () {
      return Promise.all([
        self.registration.showNotification(r.title, pushOpts(d, r)),
        self.clients.matchAll({ type: 'window' }).then(function (cs) { cs.forEach(function (c) { c.postMessage({ type: 'j8-refresh' }); }); })
      ]);
    });
  }));
});
self.addEventListener('message', function (e) {
  if (!e.data || e.data.type !== 'j8-opened') return;
  e.waitUntil(aGet().then(function (st) { return aPut(self.J8A.opened(st, Date.now())); }).then(function () {
    return self.registration.getNotifications({ tag: 'j8-alerts' }).then(function (L) { L.forEach(function (n) { n.close(); }); });
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var target = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if (cs[i].url.indexOf(self.registration.scope) === 0) { cs[i].focus(); return cs[i].navigate(target); } }
    return self.clients.openWindow(target);
  }));
});
