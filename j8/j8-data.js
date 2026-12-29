/* =====================================================================
   J8NIX DATA API v2 · Supabase backend (same interface as the artifact's window.J8 v1)
   Any J8NIX UI can run on either backend unchanged:
     await J8.connect();                         // true when signed in, a business is picked and data loaded
     J8.on('approvals', function(docs){ ... });  // docs = {id: data}; fires on every change (realtime)
     J8.approvals.pending();  J8.approvals.approve(id);  J8.inbox.send('p-shomer','text');
   v1 collections: todo · comments · approvals · projects · runs · money
   v2 adds:        control · units · orgs (multi-business) · auth · push
   5.3 adds:       schedule (team schedule; Dave's pause/run requests) · optout (do-not-contact list)
   v6 adds:        tasks (j8_tasks: Dave's and the team's steps, blocked_by) · warm() (paint from the phone's copy at once)
   7.1 adds:       later (j8_later: Dave's Later with a come-back time, Not needed and Done on a Today item)
   8.0 adds:       prefs (j8_members.prefs via j8_prefs_set: the member's Home layout)
   15.1 adds:      funnel() (read-only view j8_funnel: drafted → paid per engine + template, 7d / 30d; RLS via security_invoker)
   15.8 adds:      deals (j8_deals: deal room, one card per warm reply; deals.set for stage, next step, due, proof pack)
   15.10 adds:     approvals.followup(id, 'done'|'snooze'|'none'|'undo') (j8_followup_mark: the follow-up timer on sent items)
   15.7 adds:      gates() (rpc j8_mvp_gates: the MVP bar, 10 live PASS/FAIL gates; read-only)
   16.4 adds:      workerDays(days) (rpc j8_worker_days, read-only): results per worker per Israel day, live from runs, items, outcomes
   16.2 adds:      lanes(days) (rpc j8_lanes, read-only) + approvals.reason(id, code) (rpc j8_kill_reason: why Dave stopped it)
   16.5 adds:      lanePauses() (j8_lane_pauses, read-only: lanes the server paused) + laneDecide(lane, 'keep'|'resume'|'pause') (rpc j8_lane_decide)
   16.12 adds:     autopilotReady() (rpc j8_autopilot_ready, read-only: per template sends, complaints, % sent as written, ready)
   16.11 adds:     receipts(days) (j8_receipts, read-only, immutable: one receipt per send, application, post, change and run)
   17.8.0 adds:    approvals.revert(id, text) (back to pending with the draft text it had before a batch edit; null = the original text)
   17.7.0 adds:    approvals.held() (pending drafts with a future hold_until); approvals.pending() leaves them out
   17.6.1 adds:    files.sign('j8-review', path) (read-only: a short-lived signed URL for a private review asset; storage RLS checks membership)
   14.1 adds:      approvals.setAutopilot(id, 'ask'|'hold'|'off') (j8_template_autopilot: templates only, extra.autopilot only)
   Writes are optimistic and return Promises; on failure they reject with {code}.
   Needs vendor/supabase.js loaded first. Shapes: ops/brain/ARMS-CONTRACT.md.
   ===================================================================== */
var J8 = (function () {
  'use strict';
  var SB_URL = 'https://otkvebgrdiayjnqrytrn.supabase.co';
  var SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im90a3ZlYmdyZGlheWpucXJ5dHJuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTExOTEzMzQsImV4cCI6MjEwNjc2NzMzNH0.-A1KuUXMBx9NMBwUnZx0cS4TwJkjDz86yok5BcEcKsE'; // public anon key; RLS guards every row
  var COLS = ['todo', 'comments', 'approvals', 'projects', 'runs', 'money', 'control', 'units', 'schedule', 'optout', 'tasks', 'later', 'calendar', 'memory', 'day', 'plans', 'routines', 'deals'];
  var TABLE = { todo: 'j8_todo', comments: 'j8_messages', approvals: 'j8_approvals', projects: 'j8_projects', runs: 'j8_runs', money: 'j8_money', control: 'j8_control', units: 'j8_units', schedule: 'j8_schedule', optout: 'j8_optout', tasks: 'j8_tasks', later: 'j8_later', calendar: 'j8_calendar', day: 'j8_day', memory: 'j8_memory', plans: 'j8_plans', routines: 'j8_routines', deals: 'j8_deals' };
  /* v6 speed: sent/killed drafts load without their bodies (the biggest part of the data); open drafts load in full */
  var OPEN_AP = 'status.is.null,status.in.(pending,approved,edited,queued),kind.eq.template'; /* templates load in full: Control shows their text */
  var LIGHT_AP = 'org_id,id,kind,label,to,channel,product,created,status,template_id,decided_at,decided_by,sent_at,result,rank,batch,batch_label,blocked_by,version,updated_at,link,extra'; /* 11.7: link + extra (replied_at, outcome) for the reply loop */
  var TODO_COLS = 'org_id,id,done,back,at,version,updated_at';
  var DROP = ['org_id', 'extra']; // updated_at stays on docs: the app's "since you last looked" line reads it
  var sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'j8nix-v4-auth' } });
  var data = {}, ver = {}, subs = { status: [], orgs: [], auth: [] }, state = { connected: false, error: null, org: null, role: null, user: null };
  var orgs = [], channel = null, poll = null, rankC = null, lintC = null, funC = null, gateC = null, laneC = null, wdC = null, lpC = null, rcC = null, aprC = null;
  COLS.forEach(function (c) { data[c] = {}; ver[c] = {}; subs[c] = []; });

  function now() { return new Date().toISOString(); }
  function clone(o) { return Object.assign({}, o); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function emit(c) { (subs[c] || []).forEach(function (f) { try { f(c === 'orgs' ? orgs.slice() : data[c], c); } catch (e) { console.error(e); } }); }
  function status(s) { Object.assign(state, s); (subs.status || []).forEach(function (f) { try { f(clone(state)); } catch (e) { console.error(e); } }); }
  function rej(code, extra) { return Promise.reject(Object.assign({ code: code }, extra || {})); }
  function list(c) { return Object.keys(data[c]).map(function (id) { return Object.assign({ id: id }, data[c][id]); }); }
  function toDoc(row) { var d = {}; Object.keys(row).forEach(function (k) { if (DROP.indexOf(k) < 0 && k !== 'id' && k !== 'version') d[k] = row[k]; }); if (row.extra) Object.keys(row.extra).forEach(function (k) { if (!(k in d)) d[k] = row.extra[k]; }); return d; }

  /* ---------- load + realtime ---------- */
  var missing = {}; /* 11.3.1: a table this backend lacks (e.g. j8_day before it is created) is retried at most every 30 min, not every poll */
  async function loadCol(c) {
    if (!state.org) return;
    if (missing[c] && Date.now() - missing[c] < 18e5) return;
    var rows;
    if (c === 'approvals') {
      var q = await Promise.all([sb.from(TABLE[c]).select('*').eq('org_id', state.org).or(OPEN_AP), sb.from(TABLE[c]).select(LIGHT_AP).eq('org_id', state.org).in('status', ['sent', 'killed']).or('kind.is.null,kind.neq.template')]);
      if (q[0].error) throw q[0].error; if (q[1].error) throw q[1].error;
      rows = (q[0].data || []).concat(q[1].data || []);
    } else {
      var qq = sb.from(TABLE[c]).select(c === 'todo' ? TODO_COLS : '*').eq('org_id', state.org);
      if (c === 'day') qq = qq.gte('day', new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10)); /* 11.3: only the last days of the plan */
      var r = await qq;
      if (r.error) { if (c === 'day' || c === 'calendar' || c === 'memory' || c === 'plans' || c === 'routines' || c === 'deals') missing[c] = Date.now(); if (c === 'tasks' || c === 'later' || c === 'calendar' || c === 'memory' || c === 'day' || c === 'plans' || c === 'routines' || c === 'deals') { data[c] = {}; emit(c); return; } throw r.error; } /* tasks / later: a backend without the table still works */
      rows = r.data || []; delete missing[c];
    }
    var o = {}, v = {};
    rows.forEach(function (row) { var k = row.id || row.day; o[k] = toDoc(row); v[k] = row.version; }); /* j8_day is keyed by day */
    data[c] = o; ver[c] = v;
    cacheSoon(); emit(c);   /* 17.8.1: one write of the phone's copy after a full load, not one per table */
  }
  var cacheT = null; function cacheSoon() { clearTimeout(cacheT); cacheT = setTimeout(cache, 400); }
  function cache() { if (state.org) store('j8v4:cache:' + state.org, JSON.stringify(data)); }
  function fromCache(org) {
    try { var d = JSON.parse(store('j8v4:cache:' + org) || 'null'); if (d) COLS.forEach(function (c) { data[c] = d[c] || {}; emit(c); }); } catch (e) { /* ignore */ }
  }
  async function loadAll() { await Promise.all(COLS.map(loadCol)); status({ connected: true, error: null }); }
  var pendingReload = {};
  function reloadSoon(c) { clearTimeout(pendingReload[c]); pendingReload[c] = setTimeout(function () { loadCol(c).catch(function () {}); }, 250); }
  function listen() {
    if (channel) { sb.removeChannel(channel); channel = null; }
    channel = sb.channel('j8-' + state.org);
    COLS.forEach(function (c) {
      if (c === 'day') return; /* 11.3: j8_day changes once a day; the 60 s poll and Refresh pick it up */
      channel.on('postgres_changes', { event: '*', schema: 'public', table: TABLE[c], filter: 'org_id=eq.' + state.org }, function () { reloadSoon(c); });
    });
    channel.subscribe();
    clearInterval(poll);
    poll = setInterval(function () { if (!document.hidden) loadAll().catch(function () { status({ connected: false, error: 'offline' }); }); }, 60000);
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && state.org) loadAll().catch(function () {}); });
  window.addEventListener('online', function () { if (state.org) loadAll().catch(function () {}); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', function (e) { if (e.data && e.data.type === 'j8-refresh' && state.org) loadAll().catch(function () {}); });

  /* ---------- auth ---------- */
  async function signInFromText(text) {
    text = String(text || '').trim();
    var m = /(https?:\/\/\S+)/.exec(text), url = m ? m[1] : text, u = null;
    try { u = new URL(url); } catch (e) { u = null; }
    var hash = new URLSearchParams(u && u.hash ? u.hash.slice(1) : (text.indexOf('refresh_token=') > -1 ? text.split('#').pop() : ''));
    if (hash.get('refresh_token')) {
      var r1 = await sb.auth.setSession({ access_token: hash.get('access_token') || '', refresh_token: hash.get('refresh_token') });
      if (r1.error) r1 = await sb.auth.refreshSession({ refresh_token: hash.get('refresh_token') });
      return !r1.error;
    }
    var q = u ? u.searchParams : new URLSearchParams('');
    var th = q.get('token_hash') || q.get('token');
    if (!th) return false;
    var types = [q.get('type'), 'magiclink', 'email', 'signup'].filter(function (t, i, a) { return t && a.indexOf(t) === i; });
    for (var i = 0; i < types.length; i++) { var r = await sb.auth.verifyOtp({ token_hash: th, type: types[i] }); if (!r.error) return true; }
    return false;
  }
  var auth = {
    user: function () { return state.user; },
    /* emails a sign-in link; the email's link can be pasted into signInWithLink (works inside an installed iPhone app) */
    sendLink: async function (email) {
      email = String(email || '').trim().toLowerCase(); if (!email) return rej('empty');
      var r = await sb.auth.signInWithOtp({ email: email, options: { shouldCreateUser: true, emailRedirectTo: location.origin + location.pathname } });
      if (r.error) return rej('send_failed', { message: r.error.message });
      store('j8v4:email', email); return true;
    },
    /* accepts the email link itself, or the address of the page the link opened */
    /* the email's one-time code (6–8 digits), typed in the app: works inside an installed iPhone app */
    verifyCode: async function (email, code) {
      email = String(email || store('j8v4:email') || '').trim().toLowerCase();
      code = String(code || '').replace(/\D/g, '');
      if (!email || code.length < 6) return rej('bad_code');
      var r = await sb.auth.verifyOtp({ email: email, token: code, type: 'email' });
      if (r.error) return rej('bad_code', { message: r.error.message });
      connecting = null; return connect();
    },
    signInWithLink: async function (text) { var ok = await signInFromText(text); if (!ok) return rej('bad_link'); connecting = null; return connect(); },
    signOut: async function () { await sb.auth.signOut(); state.user = null; state.org = null; status({ connected: false, error: 'signed_out' }); (subs.auth || []).forEach(function (f) { f(null); }); }
  };
  sb.auth.onAuthStateChange(function (ev, s) {
    state.user = s ? { id: s.user.id, email: s.user.email } : null;
    if (ev === 'SIGNED_OUT') (subs.auth || []).forEach(function (f) { f(null); });
  });

  /* ---------- connect / orgs ---------- */
  var connecting = null;
  function connect() {
    if (connecting) return connecting;
    connecting = (async function () {
      var s = (await sb.auth.getSession()).data.session;
      if (!s) { status({ connected: false, error: 'signed_out' }); connecting = null; return false; }
      state.user = { id: s.user.id, email: s.user.email };
      (subs.auth || []).forEach(function (f) { f(clone(state.user)); });
      try {
        await sb.rpc('j8_accept_invites');
        var r = await sb.from('j8_members').select('role,display_name,org_id,prefs,j8_orgs(id,name,slug)').eq('user_id', s.user.id);
        if (r.error) r = await sb.from('j8_members').select('role,display_name,org_id,j8_orgs(id,name,slug)').eq('user_id', s.user.id); /* 8.0: a backend without prefs still works */
        if (r.error) throw r.error;
        orgs = (r.data || []).map(function (m) { return { id: m.org_id, name: m.j8_orgs ? m.j8_orgs.name : '', slug: m.j8_orgs ? m.j8_orgs.slug : '', role: m.role, me: m.display_name, prefs: m.prefs && typeof m.prefs === 'object' ? m.prefs : {} }; });
        store('j8v4:orgs', JSON.stringify(orgs));
      } catch (e) {
        try { orgs = JSON.parse(store('j8v4:orgs') || '[]'); } catch (x) { orgs = []; }
      }
      emit('orgs');
      if (!orgs.length) { status({ connected: false, error: 'no_org' }); return false; }
      var pick = store('j8v4:org'), o = orgs.filter(function (x) { return x.id === pick; })[0] || orgs[0];
      return useOrg(o.id);
    })();
    return connecting;
  }
  async function useOrg(id) {
    var o = orgs.filter(function (x) { return x.id === id; })[0]; if (!o) return false;
    state.org = o.id; state.role = o.role; store('j8v4:org', o.id);
    COLS.forEach(function (c) { data[c] = {}; ver[c] = {}; });
    fromCache(o.id);
    try { await loadAll(); listen(); return true; }
    catch (e) { status({ connected: false, error: 'offline' }); return Object.keys(data.projects).length > 0; }
  }

  /* ---------- writes (optimistic, version-checked) ---------- */
  async function update(c, id, patch) {
    var before = data[c][id]; if (!before) return rej('not_found');
    data[c] = clone(data[c]); data[c][id] = Object.assign({}, before, patch); emit(c);
    var r = await sb.from(TABLE[c]).update(patch).eq('org_id', state.org).eq('id', id).eq('version', ver[c][id]).select('id,version');
    if (r.error || !r.data || !r.data.length) {
      data[c] = clone(data[c]); data[c][id] = before; emit(c); loadCol(c).catch(function () {});
      return rej(r.error ? 'denied' : 'conflict', r.error ? { message: r.error.message } : {});
    }
    ver[c][id] = r.data[0].version; cache(); return true;
  }
  async function insert(c, id, doc) {
    data[c] = clone(data[c]); data[c][id] = clone(doc); emit(c);
    var row = Object.assign({ org_id: state.org, id: id }, doc);
    var r = await sb.from(TABLE[c]).insert(row).select('*');
    if (r.error) { data[c] = clone(data[c]); delete data[c][id]; emit(c); return rej('denied', { message: r.error.message }); }
    data[c] = clone(data[c]); data[c][id] = toDoc(r.data[0]); ver[c][id] = r.data[0].version; emit(c); cache(); return true;
  }
  /* 11.2: j8_memory has no version column: plain update / delete, still optimistic with rollback */
  async function updateNV(c, id, patch) {
    var before = data[c][id]; if (!before) return rej('not_found');
    data[c] = clone(data[c]); data[c][id] = Object.assign({}, before, patch); emit(c);
    var r = await sb.from(TABLE[c]).update(patch).eq('org_id', state.org).eq('id', id).select('id');
    if (r.error || !r.data || !r.data.length) { data[c] = clone(data[c]); data[c][id] = before; emit(c); return rej(r.error ? 'denied' : 'not_found', r.error ? { message: r.error.message } : {}); }
    cache(); return true;
  }
  async function remove(c, id) {
    var before = data[c][id]; if (!before) return rej('not_found');
    data[c] = clone(data[c]); delete data[c][id]; emit(c);
    var r = await sb.from(TABLE[c]).delete().eq('org_id', state.org).eq('id', id).select('id');
    if (r.error || !r.data || !r.data.length) { data[c] = clone(data[c]); data[c][id] = before; emit(c); return rej(r.error ? 'denied' : 'not_found', r.error ? { message: r.error.message } : {}); }
    cache(); return true;
  }
  function rewind(did) {   /* 17.9.1 */
    return function (c) {
      var b = did.before, a = did.after, ks = {}; Object.keys(b).concat(Object.keys(a)).forEach(function (k) { ks[k] = 1; });
      Object.keys(ks).forEach(function (k) { if (k === 'h' || JSON.stringify(a[k]) === JSON.stringify(b[k]) || JSON.stringify(c[k]) !== JSON.stringify(a[k])) return; if (b[k] === undefined) delete c[k]; else c[k] = b[k]; });
      if (a.h && a.h.length > (b.h || []).length) { var L = JSON.stringify(a.h[0]), i = (c.h || []).map(function (x) { return JSON.stringify(x); }).indexOf(L); if (i > -1) c.h = c.h.filter(function (x, n) { return n !== i; }); }
    };
  }
  function uuid() { try { if (crypto.randomUUID) return crypto.randomUUID(); } catch (e) {} return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (ch) { var r = Math.random() * 16 | 0; return (ch === 'x' ? r : (r & 3 | 8)).toString(16); }); }
  function decide(patch) { return Object.assign({ decided_at: now(), decided_by: state.user && state.user.id }, patch); }
  /* 17.7 (Dave, 16 Dec 2026): approve or edit ONE draft and the same goes for every waiting draft of the same structure
     (extra.template_group). Shared lines change everywhere; each draft keeps its own personal lines (name, finding). */
  async function groupSiblings(id) {
    if (!state.org) return [];
    var r = await sb.from('j8_approvals').select('extra').eq('org_id', state.org).eq('id', String(id)).maybeSingle();
    var g = r && r.data && r.data.extra && r.data.extra.template_group;
    if (!g) return [];
    var q = await sb.from('j8_approvals').select('id,body,edited_body,status').eq('org_id', state.org).eq('status', 'pending').neq('id', String(id)).filter('extra->>template_group', 'eq', String(g));
    return (q && q.data || []).filter(function (x) { return data.approvals[x.id]; });
  }
  function lineHunks(a, b) {
    var A = a.split('\n'), B = b.split('\n'), n = A.length, m = B.length, L = [], i, j;
    for (i = 0; i <= n; i++) { L.push(new Array(m + 1).fill(0)); }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var hunks = [], cur = null; i = 0; j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && A[i] === B[j]) { if (cur) { hunks.push(cur); cur = null; } i++; j++; continue; }
      if (!cur) cur = { s: i, e: i, add: [] };
      if (j < m && (i >= n || L[i][j + 1] >= L[i + 1][j])) { cur.add.push(B[j]); j++; } else { i++; cur.e = i; }
    }
    if (cur) hunks.push(cur);
    return { A: A, hunks: hunks };
  }
  function carry(oldT, newT, other) {
    var d = lineHunks(oldT, newT), O = other.split('\n'), out = O.slice(), shift = 0, touched = 0;
    d.hunks.forEach(function (h) {
      var gone = d.A.slice(h.s, h.e), at = -1, k;
      if (gone.length) {
        if (!gone.join('').trim()) { // only blank lines removed: anchor on the line before
          var prevB = h.s > 0 ? d.A[h.s - 1] : null; k = prevB == null ? -1 : out.indexOf(prevB);
          if (k >= 0 && out.slice(k + 1, k + 1 + gone.length).join('\n') === gone.join('\n')) at = k + 1;
        } else {
          for (k = 0; k + gone.length <= out.length; k++) if (out.slice(k, k + gone.length).join('\n') === gone.join('\n')) { at = k; break; }
        }
        if (at < 0) return; // a personal line: leave this draft's own text
        out.splice.apply(out, [at, gone.length].concat(h.add)); touched++;
      } else {
        var next = h.s < d.A.length ? d.A[h.s] : null;
        if (next != null && next.trim() && (k = out.indexOf(next)) >= 0) { out.splice.apply(out, [k, 0].concat(h.add)); touched++; return; }
        var pi = h.s - 1; while (pi >= 0 && !d.A[pi].trim()) pi--;
        if (pi < 0) { if (h.s === 0) { out = h.add.concat(out); touched++; } return; }
        k = out.indexOf(d.A[pi]); if (k < 0) return;
        out.splice.apply(out, [k + 1 + (h.s - 1 - pi), 0].concat(h.add)); touched++;
      }
    });
    return touched ? out.join('\n') : other;
  }
  function askGroup(msg) { try { return window.confirm(msg); } catch (e) { return false; } }
  function byRank(a, b) { return (typeof a.rank === 'number' ? a.rank : 999) - (typeof b.rank === 'number' ? b.rank : 999) || String(a.created || '').localeCompare(String(b.created || '')); }
  function heldNow(a) { var h = Date.parse((a && a.hold_until) || ''); return !isNaN(h) && h > Date.now(); }
  function num(x) { return x == null || x === '' ? null : Number(x); }
  function byLine() { return 'J8NIX app · ' + (state.user ? state.user.email : ''); }
  var capQ = Promise.resolve();
  var inboxC = null;

  var api = {
    COLLECTIONS: COLS.slice(),
    backend: 'supabase',
    connect: connect,
    on: function (c, fn) {
      if (!subs[c]) throw new Error('unknown collection ' + c);
      subs[c].push(fn);
      return function () { subs[c] = subs[c].filter(function (f) { return f !== fn; }); };
    },
    status: function () { return clone(state); },
    raw: function (c) { return data[c]; },
    reload: function () { return loadAll().then(function () { if (!channel && state.org) listen(); }); }, /* 14.0: a retry after a failed first load also starts realtime + the poll */
    /* 14.0: hard / soft draft checks (public.j8_draft_lint, security_invoker, read-only here), cached for a minute; {} when none */
    lint: async function () {
      if (!state.org) return null;
      if (lintC && lintC.org === state.org && Date.now() - lintC.t < 6e4) return lintC.v;
      var r = await sb.from('j8_draft_lint').select('id,flags,hard').eq('org_id', state.org); if (r.error) return null;
      var o = {}; (r.data || []).forEach(function (x) { o[x.id] = { flags: Array.isArray(x.flags) ? x.flags : [], hard: !!x.hard }; });
      lintC = { org: state.org, t: Date.now(), v: o }; return o;
    },
    /* 6.1: the database's ranked list (public.j8_rank), cached for a minute; null when offline */
    rank: async function () {
      if (!state.org) return null;
      if (rankC && rankC.org === state.org && Date.now() - rankC.t < 6e4) return rankC.v;
      var r = await sb.rpc('j8_rank', { p_org: state.org }); if (r.error) return null;
      rankC = { org: state.org, t: Date.now(), v: r.data || [] }; return rankC.v;
    },
    /* 15.1: the outcome funnel (public.j8_funnel, security_invoker, read-only), cached for a minute; null when offline */
    /* 15.13: Dave's requests register (public.j8_requests, RLS viewer read / member update): every ask from chats, memory and J8NIX */
    asks: async function () {
      if (!state.org) return null;
      var r = await sb.from('j8_requests').select('id,asked_on,product,kind,text,quote,status,evidence,sources,asked_times,version,updated_at').eq('org_id', state.org).order('asked_on', { ascending: false, nullsFirst: false }).limit(3000);
      return r.error ? null : (r.data || []);
    },
    askSet: async function (id, status, version) {
      if (!state.org) return rej('offline');
      var r = await sb.from('j8_requests').update({ status: status }).eq('org_id', state.org).eq('id', String(id)).eq('version', version).select('id,status,version');
      if (r.error) return rej('error', { message: r.error.message });
      if (!r.data || !r.data.length) return rej('conflict', { message: 'Changed elsewhere. Pull to refresh.' });
      return r.data[0];
    },
    funnel: async function () {
      if (!state.org) return null;
      if (funC && funC.org === state.org && Date.now() - funC.t < 6e4) return funC.v;
      var r = await sb.from('j8_funnel').select('engine,template_id,window,drafted,approved,sent,replied,calls,proposals,paid,value_ils').eq('org_id', state.org); if (r.error) return null;
      funC = { org: state.org, t: Date.now(), v: r.data || [] }; return funC.v;
    },
    /* 16.2 (r-1125-02): lanes (public.j8_lanes, security invoker, viewer+, read-only): per template or kind + product:
       made, decided, killed, sent, replies, good replies, kill reasons, kill rate last 14 days vs the 14 before, losing flag.
       Cached for a minute per window; null when offline or refused. */
    lanes: async function (days, fresh) {
      if (!state.org) return null; var d = days === 7 ? 7 : 30;
      if (!fresh && laneC && laneC.org === state.org && laneC.d === d && Date.now() - laneC.t < 6e4) return laneC.v;
      var r = await sb.rpc('j8_lanes', { p_org: state.org, p_days: d }); if (r.error) return null;
      laneC = { org: state.org, d: d, t: Date.now(), v: r.data || [] }; return laneC.v;
    },
    /* 16.12 (b-1125-05): which saved messages have earned auto-send (rpc j8_autopilot_ready: signed-in viewer+, read-only, never
       changes extra.autopilot). Ready = approved, still 'ask', 10+ sent, 0 complaints, 80%+ sent as written. Cached for a minute; null when offline or refused. */
    autopilotReady: async function (fresh) {
      if (!state.org) return null;
      if (!fresh && aprC && aprC.org === state.org && Date.now() - aprC.t < 6e4) return aprC.v;
      var r = await sb.rpc('j8_autopilot_ready', { p_org: state.org }); if (r.error) return null;
      aprC = { org: state.org, t: Date.now(), v: r.data || [] }; return aprC.v;
    },
    /* 16.11 (b-1125-22): receipts (public.j8_receipts, RLS viewer+, read-only, immutable; written only by the j8_approvals_receipt
       and j8_runs_receipt triggers): newest first, at most 500 rows of the last 1..30 days. Cached for a minute; null when offline or refused. */
    receipts: async function (days, fresh) {
      if (!state.org) return null; var d = Math.min(Math.max(parseInt(days, 10) || 7, 1), 30);
      if (!fresh && rcC && rcC.org === state.org && rcC.d === d && Date.now() - rcC.t < 6e4) return rcC.v;
      var r = await sb.from('j8_receipts').select('id,at,actor,action,what,target,approval_id,template_id,run_id,proof,proof_url,cost_usd,ok,src,extra')
        .eq('org_id', state.org).gte('at', new Date(Date.now() - d * 864e5).toISOString()).order('at', { ascending: false }).limit(500);
      if (r.error) return null;
      rcC = { org: state.org, d: d, t: Date.now(), v: r.data || [] }; return rcC.v;
    },
    /* 16.5 (r-1125-02 slice 2): paused lanes (public.j8_lane_pauses, RLS viewer+, read-only; written only by pg_cron j8_lane_tick
       and rpc j8_lane_decide): lane, status paused|kept|resumed, why (snapshot of the numbers at pause time), paused_at, decided_at.
       Cached for a minute; null when offline or refused. */
    lanePauses: async function (fresh) {
      if (!state.org) return null;
      if (!fresh && lpC && lpC.org === state.org && Date.now() - lpC.t < 6e4) return lpC.v;
      var r = await sb.from('j8_lane_pauses').select('lane,status,why,paused_at,decided_at').eq('org_id', state.org); if (r.error) return null;
      lpC = { org: state.org, t: Date.now(), v: r.data || [] }; return lpC.v;
    },
    /* 16.5: keep a paused lane paused, resume it, or pause a lane by hand (rpc j8_lane_decide: signed-in member only). Resolves to the new status. */
    laneDecide: async function (lane, what) {
      if (['keep', 'resume', 'pause'].indexOf(what) < 0 || !lane) return Promise.reject({ code: 'bad_value' });
      if (!state.org) return Promise.reject({ code: 'offline' });
      var r = await sb.rpc('j8_lane_decide', { p_org: state.org, p_lane: String(lane), p_what: what });
      if (r.error) return Promise.reject({ code: 'denied', message: r.error.message });
      lpC = null; laneC = null; return r.data;
    },
    /* 16.4 (u-1126-06): daily results per worker (public.j8_worker_days, security invoker, viewer+, read-only): one row per
       j8_routines worker per Israel day: runs, failed, made, sent, replied, calls, paid_ils, fail_note. Cached for a minute; null when offline or refused. */
    workerDays: async function (days, fresh) {
      if (!state.org) return null; var d = Math.min(Math.max(parseInt(days, 10) || 30, 1), 60);
      if (!fresh && wdC && wdC.org === state.org && wdC.d === d && Date.now() - wdC.t < 6e4) return wdC.v;
      var r = await sb.rpc('j8_worker_days', { p_org: state.org, p_days: d }); if (r.error) return null;
      wdC = { org: state.org, d: d, t: Date.now(), v: r.data || [] }; return wdC.v;
    },
    /* 15.7: the MVP bar (public.j8_mvp_gates, security invoker, viewer+, read-only): 10 live ready-for-testing gates,
       ok null = not enough data yet. Cached for a minute; null when offline or refused. */
    gates: async function (fresh) {
      if (!state.org) return null;
      if (!fresh && gateC && gateC.org === state.org && Date.now() - gateC.t < 6e4) return gateC.v;
      var r = await sb.rpc('j8_mvp_gates', { p_org: state.org }); if (r.error) return null;
      gateC = { org: state.org, t: Date.now(), v: r.data || [] }; return gateC.v;
    },
    auth: auth,
    /* 13.1: backward plans (public.j8_plans). choose() records the user's pick of a plan option (human tap only). */
    /* 13.2: routines (public.j8_routines). set() switches one on/off; the routine reads it at the start of each run. */
    routines: {
      list: function () { return Object.keys(data.routines || {}).map(function (k) { return Object.assign({ id: k }, data.routines[k]); }).sort(function (a, b) { return (a.sort || 50) - (b.sort || 50); }); },
      set: function (id, on) { return update('routines', id, { enabled: !!on }); }
    },
    /* 15.8: deal room (public.j8_deals): one card per warm reply, made by a trigger on j8_outcomes. set() changes stage,
       next_step, next_due_at or proof only (column grants), version-checked; members only (RLS). */
    deals: {
      list: function () { return Object.keys(data.deals || {}).map(function (k) { return Object.assign({ id: k }, data.deals[k]); }); },
      set: function (id, patch) { var ok = {}; ['stage', 'next_step', 'next_due_at', 'proof'].forEach(function (k) { if (k in patch) ok[k] = patch[k]; }); return update('deals', id, ok); }
    },
    /* 17.9 Lists (29 Dec 2026, Dave Markovich: run leads, CVs and projects by hand when Claude is out): one record per lead or
       application, j8_leads.extra.crm. Kept outside COLS (only loaded when Lists opens). Existing rights only (members write j8_leads).
       Every change he makes is stamped by:'you' in h and in ed, so Claude reads it first when it is back. */
    crm: {
      _d: {}, _at: '', _subs: [], _busy: null,
      on: function (f) { api.crm._subs.push(f); },
      _emit: function () { api.crm._subs.forEach(function (f) { try { f(); } catch (e) { console.error(e); } }); },
      _key: function () { return 'j8crm:cache:' + state.org; },
      list: function () { var o = api.crm._d; return Object.keys(o).map(function (k) { return o[k]; }); },
      get: function (id) { return api.crm._d[id] || null; },
      stamp: function () { return api.crm._at; },
      _take: function (rows, seen) {   /* seen: only a load moves the clock, so a save never hides what another session wrote just before it */
        var ch = false; rows.forEach(function (r) {
          var was = api.crm._d[r.id]; if (seen && String(r.updated_at) > api.crm._at) api.crm._at = String(r.updated_at);
          if (was && was.version > r.version) return; if (r.crm) { if (!was || was.version !== r.version) ch = true; api.crm._d[r.id] = r; } else if (was) { delete api.crm._d[r.id]; ch = true; }
        }); return ch;
      },
      warm: function () { if (Object.keys(api.crm._d).length || !state.org) return; try { var c = JSON.parse(store(api.crm._key()) || 'null'); if (c) { api.crm._d = c; api.crm._saved = true; } } catch (e) { /* ignore */ } },
      load: function (full) {
        if (api.crm._busy) return api.crm._busy;
        var run = async function () {
          if (!state.org) return rej('offline');
          var SEL = 'id,contact,product,channel,updated_at,version,crm:extra->crm', since = !full && !api.crm._saved && api.crm._at, all = [], from = 0;
          for (;;) {
            var q = sb.from('j8_leads').select(SEL).eq('org_id', state.org);
            q = since ? q.gt('updated_at', new Date(Date.parse(since) - 60000).toISOString()) : q.not('extra->crm', 'is', null);
            var r = await q.order('id').range(from, from + 999);
            if (r.error) return rej('offline', { message: r.error.message });
            all = all.concat(r.data || []); if ((r.data || []).length < 1000) break; from += 1000;
          }
          if (!since) { api.crm._d = {}; api.crm._at = ''; api.crm._saved = false; }
          var ch = api.crm._take(all, true); if (ch || !since) { store(api.crm._key(), JSON.stringify(api.crm._d)); api.crm._emit(); } return true;
        };
        api.crm._busy = run().then(function (v) { api.crm._busy = null; return v; }, function (e) { api.crm._busy = null; throw e; });
        return api.crm._busy;
      },
      /* patch: fields to change (null removes one). say: one line for the history. Reads the row fresh, so nothing Claude wrote is lost. */
      set: async function (id, patch, say, noStamp) {
        if (!state.org) return rej('offline');
        for (var n = 0; n < 3; n++) {
          var r = await sb.from('j8_leads').select('extra,version').eq('org_id', state.org).eq('id', String(id)).maybeSingle();
          if (r.error) return rej('offline', { message: r.error.message }); if (!r.data) return rej('not_found');
          var ex = Object.assign({}, r.data.extra || {}), c = Object.assign({}, ex.crm || {});
          var pre = Object.assign({}, c); if (typeof patch === 'function') patch(c); else Object.keys(patch).forEach(function (k) { if (patch[k] === null || patch[k] === '') delete c[k]; else c[k] = patch[k]; });
          var d = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' });
          if (!noStamp) { c.ed = now(); if (say) { c.h = [{ at: d, t: String(say).slice(0, 300), by: 'you' }].concat(c.h || []); c.at = d; } }
          ex.crm = c;
          var u = await sb.from('j8_leads').update({ extra: ex }).eq('org_id', state.org).eq('id', String(id)).eq('version', r.data.version).select('id,contact,product,channel,updated_at,version,crm:extra->crm');
          if (u.error) return rej('denied', { message: u.error.message });
          if (u.data && u.data.length) { api.crm._take(u.data); store(api.crm._key(), JSON.stringify(api.crm._d)); api.crm._emit(); var dl = noStamp ? null : api.crm._deal(id, c); return { before: pre, after: c, deal: dl }; }
        }
        return rej('conflict');
      },
      /* takes back one change of his and nothing else: fields still as he set them go back, his own history line goes, later work by others stays */
      undo: async function (id, did) { await api.crm.set(id, rewind(did), null, true); if (did.deal) api.deals.set(did.deal.id, did.deal.was).catch(function () {}); return true; },
      /* the older deal room follows the same record */
      _deal: function (id, c) {
        var ST = { ans: 'reply', meet: 'demo_booked', offer: 'proposal', won: 'procurement', closed: 'lost' }, st = ST[c.st]; if (!st || c.k !== 'lead') return null;
        var d = Object.keys(data.deals || {}).filter(function (k) { return data.deals[k].lead_id === id; })[0]; if (!d || data.deals[d].stage === 'paid') return null; var o = data.deals[d], was = { stage: o.stage, next_step: o.next_step || null, next_due_at: o.next_due_at || null };
        api.deals.set(d, { stage: st, next_step: String(c.next || c.why || data.deals[d].next_step || '').slice(0, 200), next_due_at: c.due && st !== 'lost' ? c.due + 'T09:00:00+02:00' : null }).catch(function () {}); return { id: d, was: was };
      },
      add: async function (doc) {
        if (!state.org) return rej('offline');
        var id = 'h-' + uuid(), d = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' }), ct = String(doc.contact || '').trim(), job = doc.k === 'job';
        var c = Object.assign({}, doc, { at: d, ed: now(), src: 'Added by you', h: [{ at: d, t: 'Added by you', by: 'you' }] }); delete c.contact; delete c.product;
        Object.keys(c).forEach(function (k) { if (c[k] === '' || c[k] == null) delete c[k]; });
        var key = job || !ct ? 'hand|' + id : ct.toLowerCase();
        var r = await sb.from('j8_leads').insert({ org_id: state.org, id: id, key: key, product: job ? 'p-jobs' : doc.product || 'p-services', company: doc.nm, contact: ct || null, channel: doc.how || null, extra: { crm: c } }).select('id,contact,product,channel,updated_at,version,crm:extra->crm');
        if (r.error && r.error.code === '23505') {   /* this address is already known: use that row instead of making a second one */
          var q = await sb.from('j8_leads').select('id,extra').eq('org_id', state.org).eq('key', key).maybeSingle();
          if (q.data && q.data.extra && q.data.extra.crm) return rej('exists', { id: q.data.id });
          if (q.data) { await api.crm.set(q.data.id, c, null, true); return q.data.id; }
        }
        if (r.error) return rej('denied', { message: r.error.message });
        api.crm._take(r.data); store(api.crm._key(), JSON.stringify(api.crm._d)); api.crm._emit(); return id;
      },
      sentText: async function (ap) { var r = await sb.from('j8_approvals').select('subject,body,edited_body').eq('org_id', state.org).eq('id', String(ap)).maybeSingle(); if (r.error || !r.data) return rej('not_found'); return (r.data.subject ? r.data.subject + '\n\n' : '') + (r.data.edited_body || r.data.body || ''); }
    },
    plans: {
      list: function () { return Object.keys(data.plans || {}).map(function (k) { return Object.assign({ id: k }, data.plans[k]); }); },
      choose: function (id, key) { return update('plans', id, { chosen: String(key), chosen_at: new Date().toISOString(), chosen_by: byLine(), status: 'go' }); }
    },
    /* v6: with a saved session and a saved copy, show the last copy at once (before any network); connect() refreshes it */
    warm: function () {
      var org = store('j8v4:org'); if (!org || !store('j8nix-v4-auth') || !store('j8v4:cache:' + org)) return false;
      fromCache(org); if (!Object.keys(data.projects).length) return false;
      status({ cached: true }); return true;
    },

    orgs: {
      list: function () { return orgs.slice(); },
      current: function () { return orgs.filter(function (o) { return o.id === state.org; })[0] || null; },
      use: function (id) { connecting = Promise.resolve(true); return useOrg(id); },
      can: function (role) { var r = { owner: 4, admin: 3, member: 2, viewer: 1 }; return (r[state.role] || 0) >= (r[role] || 0); }
    },
    /* 8.0: the member's own preferences (j8_members.prefs), e.g. the Home layout. set() merges top-level keys through
       public.j8_prefs_set (own row only); it rejects with {code} when offline or refused, so the app keeps its local copy. */
    prefs: {
      get: function () { var o = api.orgs.current(); return o && o.prefs ? clone(o.prefs) : {}; },
      set: async function (patch) {
        if (!state.org || !state.user) return rej('offline');
        var r = await sb.rpc('j8_prefs_set', { p_org: state.org, p_prefs: patch || {} });
        if (r.error) return rej('denied', { message: r.error.message });
        var o = api.orgs.current(); if (o) o.prefs = r.data && typeof r.data === 'object' ? r.data : Object.assign({}, o.prefs, patch);
        store('j8v4:orgs', JSON.stringify(orgs)); return true;
      }
    },
    units: {
      list: function () { return list('units').sort(function (a, b) { return (a.sort || 0) - (b.sort || 0); }); },
      departments: function () { return api.units.list().filter(function (u) { return u.kind !== 'business'; }); },
      projects: function (unitId) { return api.projects.list().filter(function (p) { return p.unit_id === unitId; }); }
    },

    todo: {
      get: function (id) { return data.todo[id] || null; },
      isDone: function (id) { return !!(data.todo[id] && data.todo[id].done); },
      tick: function (id) { return data.todo[id] ? update('todo', id, { done: true, at: now() }) : insert('todo', id, { done: true, at: now() }); },
      untick: function (id) { return data.todo[id] ? update('todo', id, { done: false, back: true, at: now() }) : insert('todo', id, { done: false, back: true, at: now() }); },
      note: function (id, text) { return data.todo[id] ? update('todo', id, { note: String(text), at: now() }) : insert('todo', id, { note: String(text), at: now() }); }
    },

    inbox: {
      /* scope: a project id ('p-…'), 'p-general', or {unit: unitId}. The database adds an instant acknowledgement line. */
      /* 6.0.1: taskId tags the message to one task; the database routes it to that task's project and unit */
      /* 6.1: approvalId tags a note on one draft (the draft's status is untouched); routed like a task note */
      send: function (project, text, taskId, approvalId) {
        var t = String(text || '').trim(); if (!t) return rej('empty');
        var unit = project && typeof project === 'object' ? project.unit : null;
        var p = typeof project === 'string' && project ? project : 'p-general';
        var id = p + '-' + Date.now(), doc = { p: p, text: t };
        if (unit) doc.unit_id = unit;
        if (approvalId) { doc.approval_id = String(approvalId); var pa = data.projects[p]; if (!unit && pa && pa.unit_id) doc.unit_id = pa.unit_id; }
        if (taskId) { doc.task_id = String(taskId); var pr = data.projects[p]; if (!unit && pr && pr.unit_id) doc.unit_id = pr.unit_id; }
        return insert('comments', id, doc).then(function () {
          var c = data.control.main;
          if (c && c.brain_enabled) api._brain(id).catch(function () {});
          return id;
        });
      },
      list: function (limit) { if (!inboxC || inboxC.src !== data.comments) inboxC = { src: data.comments, v: list('comments').sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); }) }; return inboxC.v.slice(0, limit || 1e9); },   /* sorted once per change of the notes, not on every call */
      forProject: function (p) { return api.inbox.list().filter(function (x) { return x.p === p; }); },
      forApproval: function (a) { return api.inbox.list().filter(function (x) { return x.approval_id === a; }); },
      forTask: function (t) { return api.inbox.list().filter(function (x) { return x.task_id === t; }); },
      forUnit: function (u) { return api.inbox.list().filter(function (x) { return x.unit_id === u; }); },
      lastReply: function (x) { var r = String(x && x.reply || '').trim().split('\n').filter(function (l) { return l.trim(); }); return r[r.length - 1] || ''; }
    },

    approvals: {
      list: function () { return list('approvals').sort(byRank); },
      pending: function () { return api.approvals.list().filter(function (a) { return (!a.status || a.status === 'pending') && a.source !== 'j8nix-app' && !heldNow(a); }); },
      /* 17.7: held drafts (hold_until in the future) wait on a date, not on Dave: they leave pending() until the date passes */
      held: function () { return api.approvals.list().filter(function (a) { return (!a.status || a.status === 'pending') && a.source !== 'j8nix-app' && heldNow(a); }); },
      /* 11.2: your draft ideas (source 'j8nix-app'): J8 writes the real draft from them; they are never approved as they are */
      ideas: function () { return api.approvals.list().filter(function (a) { return (!a.status || a.status === 'pending') && a.source === 'j8nix-app'; }); },
      addIdea: function (id, doc) { if (data.approvals[id]) return rej('exists'); return insert('approvals', id, Object.assign({ kind: 'outreach', status: 'pending', source: 'j8nix-app', created: now(), batch: 'app-ideas', batch_label: 'Your draft ideas' }, doc)); },
      decided: function () { return api.approvals.list().filter(function (a) { return a.status && a.status !== 'pending'; }); },
      templates: function () { return api.approvals.list().filter(function (a) { return a.kind === 'template'; }); },
      queued: function () { return api.approvals.list().filter(function (a) { return a.status === 'queued'; }); },
      textOf: function (a) { return a && a.edited_body != null && a.edited_body !== '' ? a.edited_body : (a && a.body) || ''; },
      approve: function (id) {
        if ((data.approvals[id] || {}).source === 'j8nix-app') return rej('idea');
        var a = data.approvals[id] || {}, ed = a.edited_body != null && a.edited_body !== '';
        return update('approvals', id, decide({ status: ed ? 'edited' : 'approved' })).then(async function (ok) {
          try {
            var sib = await groupSiblings(id);
            if (sib.length && askGroup(sib.length + (sib.length === 1 ? ' other draft has' : ' other drafts have') + ' the same structure. Approve ' + (sib.length === 1 ? 'it' : 'them all') + ' too?')) {
              for (var x of sib) { var e2 = x.edited_body != null && x.edited_body !== ''; await update('approvals', x.id, decide({ status: e2 ? 'edited' : 'approved' })).catch(function () {}); }
            }
          } catch (e) { /* the one you approved stays approved */ }
          return ok;
        });
      },
      edit: function (id, text) {
        var t = String(text || '').trim(); if (!t) return rej('empty');
        var before = api.approvals.textOf(data.approvals[id] || {});
        return update('approvals', id, decide({ edited_body: t, status: 'edited' })).then(async function (ok) {
          try {
            var sib = await groupSiblings(id), plan = [];
            sib.forEach(function (x) { var cur = x.edited_body != null && x.edited_body !== '' ? x.edited_body : (x.body || ''), nx = carry(before, t, cur); plan.push({ id: x.id, text: nx, changed: nx !== cur }); });
            var n = plan.filter(function (p) { return p.changed; }).length;
            if (plan.length && askGroup(plan.length + (plan.length === 1 ? ' other draft has' : ' other drafts have') + ' the same structure.' + (n ? ' Apply your change to ' + (n === plan.length ? 'all of them' : n + ' of them') + ' (each keeps its own name and personal lines) and approve them?' : ' Approve them as they are?'))) {
              for (var p of plan) await update('approvals', p.id, decide(p.changed ? { edited_body: p.text, status: 'edited' } : { status: 'approved' })).catch(function () {});
            }
          } catch (e) { /* the one you edited stays saved */ }
          return ok;
        });
      },
      kill: function (id) { return update('approvals', id, decide({ status: 'killed' })); },
      undo: function (id) { if ((data.approvals[id] || {}).status === 'sent') return rej('already_sent'); return update('approvals', id, { status: 'pending', decided_at: null, decided_by: null }); },
      /* 17.8: undo of a batch edit: back to pending and to the text the draft had before (null or '' = its original body) */
      revert: function (id, text) { if ((data.approvals[id] || {}).status === 'sent') return rej('already_sent'); return update('approvals', id, { status: 'pending', decided_at: null, decided_by: null, edited_body: text == null || text === '' ? null : String(text) }); },
      /* 15.3: design choice (kind 'design', extra.options [{key,name,image,link}]): Dave picks one option, stored in extra.chosen, and approves.
         extra is not kept on the client, so the row is read fresh and written back with the version check (no lost update); key null = undo. */
      choose: async function (id, key) {
        if (!state.org) return rej('offline');
        var r = await sb.from('j8_approvals').select('kind,status,extra,version').eq('org_id', state.org).eq('id', String(id)).maybeSingle();
        if (r.error) return rej('denied', { message: r.error.message });
        var row = r.data; if (!row || row.kind !== 'design') return rej('not_design');
        var st = row.status || 'pending'; if (st !== 'pending' && st !== 'approved') return rej('closed');
        var ex = Object.assign({}, row.extra && typeof row.extra === 'object' ? row.extra : {}), patch;
        if (key == null) { ['chosen', 'chosen_name', 'chosen_at', 'chosen_by'].forEach(function (k) { delete ex[k]; }); patch = { status: 'pending', decided_at: null, decided_by: null, extra: ex }; }
        else {
          var opt = (Array.isArray(ex.options) ? ex.options : []).filter(function (o) { return o && String(o.key) === String(key); })[0]; if (!opt) return rej('bad_option');
          Object.assign(ex, { chosen: String(opt.key), chosen_name: String(opt.name || ''), chosen_at: now(), chosen_by: byLine(), no_send: true });
          patch = decide({ status: 'approved', extra: ex });
        }
        var u = await sb.from('j8_approvals').update(patch).eq('org_id', state.org).eq('id', String(id)).eq('version', row.version).select('id,version');
        if (u.error) return rej('denied', { message: u.error.message });
        if (!u.data || !u.data.length) { loadCol('approvals').catch(function () {}); return rej('conflict'); }
        await loadCol('approvals').catch(function () {}); return true;
      },
      /* only for label 'Send by hand' items (LinkedIn): Dave sent it himself */
      markSent: function (id) { return update('approvals', id, decide({ status: 'sent', sent_at: now(), result: 'Sent by hand (J8NIX)' })); },
      /* 11.7: Money home. Sent ✓ on a by-hand item (public.j8_hand_sent: status 'sent', sent_at, result only) and the reply loop
         (public.j8_reply_mark: extra.replied_at / extra.outcome on a sent item only). Both check membership server-side. */
      handSent: async function (id) {
        if (!state.org) return rej('offline');
        var r = await sb.rpc('j8_hand_sent', { p_org: state.org, p_id: String(id) });
        if (r.error) return rej('denied', { message: r.error.message });
        await loadCol('approvals').catch(function () {}); return true;
      },
      /* 16.2 (r-1125-02): why Dave stopped an item (public.j8_kill_reason: signed-in member, stopped items only; writes
         extra.kill_code / kill_by / kill_reason_at). Codes: who, channel, words, dup, closed, worth, timing, other. */
      reason: async function (id, code) {
        if (['who', 'channel', 'words', 'dup', 'closed', 'worth', 'timing', 'other'].indexOf(code) < 0) return rej('bad_value');
        if (!state.org) return rej('offline');
        var r = await sb.rpc('j8_kill_reason', { p_org: state.org, p_id: String(id), p_code: code });
        if (r.error) return rej('denied', { message: r.error.message });
        laneC = null; await loadCol('approvals').catch(function () {}); return true;
      },
      reply: async function (id, what) {
        if (['replied', 'call', 'proposal', 'won', 'lost', 'clear'].indexOf(what) < 0) return rej('bad_value'); /* 14.0: call + proposal (j8_reply_mark also stamps outcome_at) */
        if (!state.org) return rej('offline');
        var r = await sb.rpc('j8_reply_mark', { p_org: state.org, p_id: String(id), p_what: what });
        if (r.error) return rej('denied', { message: r.error.message });
        await loadCol('approvals').catch(function () {}); return true;
      },
      /* 15.10: follow-up timer (public.j8_followup_mark, member only, sent items only): 'done' = next check in 7 days,
         'snooze' = 2 days, 'none' = no follow-up, 'undo' = the step before. Dates are Israel days; Fri/Sat move to Sunday. */
      followup: async function (id, what) {
        if (['done', 'snooze', 'none', 'undo'].indexOf(what) < 0) return rej('bad_value');
        if (!state.org) return rej('offline');
        var r = await sb.rpc('j8_followup_mark', { p_org: state.org, p_id: String(id), p_what: what });
        if (r.error) return rej('denied', { message: r.error.message });
        await loadCol('approvals').catch(function () {}); return true;
      },
      /* 14.1 Autopilot: a template's trust level, extra.autopilot 'ask' | 'hold' | 'off' (public.j8_template_autopilot:
         signed-in member only, kind 'template' only, touches nothing but extra.autopilot; never the approval status) */
      setAutopilot: async function (id, mode) {
        if (['ask', 'hold', 'off'].indexOf(mode) < 0) return rej('bad_value');
        if ((data.approvals[id] || {}).kind !== 'template') return rej('not_template');
        if (!state.org) return rej('offline');
        var r = await sb.rpc('j8_template_autopilot', { p_org: state.org, p_id: String(id), p_mode: mode });
        if (r.error) return rej('denied', { message: r.error.message });
        aprC = null;
        await loadCol('approvals').catch(function () {}); return true;
      }
    },

    projects: {
      STAGES: ['Concept', 'Build', 'Staged', 'Validate', 'Monetize', 'Paying'],
      list: function () {
        return list('projects').filter(function (p) { return !p.hidden; }).sort(function (a, b) {
          var x = num(a.order), y = num(b.order); return (x == null ? 99 : x) - (y == null ? 99 : y) || String(a.name).localeCompare(String(b.name));
        });
      },
      get: function (id) { return data.projects[id] ? Object.assign({ id: id }, data.projects[id]) : null; },
      /* 11.0: onboarding puts a member's goal on the project that serves it (admins only, RLS j8_projects_admin_upd) */
      setMilestone: function (id, text, at) {
        var t = String(text || '').trim().slice(0, 140); if (!t || !/^\d{4}-\d\d-\d\d$/.test(String(at || ''))) return rej('empty');
        return update('projects', id, { milestone: t, milestone_at: at, milestone_by: 'team', milestone_src: 'J8NIX onboarding ' + now().slice(0, 10) });
      },
      /* 11.1: the member's own plan from the J8 interview (admins only, RLS j8_projects_admin_ins/upd); never deletes */
      add: function (id, doc) { if (data.projects[id]) return rej('exists'); return insert('projects', id, Object.assign({ links: [], hidden: false, blocked_by: [], extra: {} }, doc)); },
      /* 17.6 Departments: Dave's per-product override, extra.depts {CODE: 'on'|'off'}; val null = back to the stage rule. extra is not kept on
         the client, so the row is read fresh and written back with the version check (no lost update). Admins only (RLS j8_projects_admin_upd). */
      setDepts: async function (id, code, val) {
        if (['CPO', 'RES', 'CDO', 'CTO', 'QA', 'CLO', 'CMO', 'CRO', 'CFO', 'COO', 'GRANTS'].indexOf(code) < 0 || (val !== null && val !== 'on' && val !== 'off')) return rej('bad_value');
        if (!state.org) return rej('offline');
        var r = await sb.from('j8_projects').select('extra,version').eq('org_id', state.org).eq('id', String(id)).maybeSingle();
        if (r.error) return rej('denied', { message: r.error.message }); if (!r.data) return rej('not_found');
        var ex = Object.assign({}, r.data.extra && typeof r.data.extra === 'object' ? r.data.extra : {}), dp = Object.assign({}, ex.depts && typeof ex.depts === 'object' ? ex.depts : {});
        if (val === null) delete dp[code]; else dp[code] = val; ex.depts = dp;
        var u = await sb.from('j8_projects').update({ extra: ex }).eq('org_id', state.org).eq('id', String(id)).eq('version', r.data.version).select('id,version');
        if (u.error) return rej('denied', { message: u.error.message });
        if (!u.data || !u.data.length) { loadCol('projects').catch(function () {}); return rej('conflict'); }
        await loadCol('projects').catch(function () {}); return true;
      },
      /* 17.9 Lists: his own record of a project, extra.hand (stage, next step, whose move, date, folder, history). Now and next follow it. */
      undoHand: function (id, did) { return api.projects.setHand(id, rewind(did)); },
      setHand: async function (id, patch, say) {
        if (!state.org) return rej('offline');
        for (var n = 0; n < 3; n++) {
          var r = await sb.from('j8_projects').select('extra,version').eq('org_id', state.org).eq('id', String(id)).maybeSingle();
          if (r.error) return rej('offline', { message: r.error.message }); if (!r.data) return rej('not_found');
          var ex = Object.assign({}, r.data.extra || {}), h = Object.assign({}, ex.hand || {}), d = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' });
          var pre = Object.assign({}, h), back = typeof patch === 'function'; if (back) patch(h); else Object.keys(patch).forEach(function (k) { if (patch[k] === null || patch[k] === '') delete h[k]; else h[k] = patch[k]; });
          if (!back) h.ed = now(); if (say) { h.h = [{ at: d, t: String(say).slice(0, 300), by: 'you' }].concat(h.h || []); h.at = d; } ex.hand = h;
          var up = { extra: ex }; if (back || 'next' in patch || 'st' in patch || 'who' in patch) { up.now = h.st || null; up.next = h.next || null; up.you = h.who === 'you' ? h.next || null : 'Nothing now.'; }
          var u = await sb.from('j8_projects').update(up).eq('org_id', state.org).eq('id', String(id)).eq('version', r.data.version).select('id');
          if (u.error) return rej('denied', { message: u.error.message });
          if (u.data && u.data.length) { await loadCol('projects').catch(function () {}); return { before: pre, after: h }; }
        }
        return rej('conflict');
      },
      addFile: async function (file) {
        var r = await sb.from('j8_projects').select('extra,version').eq('org_id', state.org).eq('id', 'p-files').maybeSingle(); if (r.error || !r.data) return rej('offline');
        var u = await sb.from('j8_projects').update({ extra: Object.assign({}, r.data.extra || {}, { files: ((r.data.extra || {}).files || []).concat([file]) }) }).eq('org_id', state.org).eq('id', 'p-files').eq('version', r.data.version).select('id');
        if (u.error || !u.data || !u.data.length) return rej('conflict'); await loadCol('projects').catch(function () {}); return true;
      },
      edit: function (id, patch) { var p = {}; ['name', 'milestone', 'milestone_at', 'now', 'hidden'].forEach(function (k) { if (k in patch) p[k] = patch[k]; }); if (p.name != null && !String(p.name).trim()) return rej('empty'); return update('projects', id, p); }
    },

    tasks: {
      list: function () { return list('tasks').filter(function (t) { return t.status !== 'dropped'; }); },
      get: function (id) { return data.tasks[id] ? Object.assign({ id: id }, data.tasks[id]) : null; },
      open: function () { return api.tasks.list().filter(function (t) { return !t.status || t.status === 'open'; }); },
      /* Dave ticks a task: the database stamps done_at and how many items it unlocked; undo reopens it */
      done: function (id) { return update('tasks', id, { status: 'done' }).then(function (ok) { loadCol('tasks').catch(function () {}); return ok; }); },
      undo: function (id) { return update('tasks', id, { status: 'open' }).then(function (ok) { loadCol('tasks').catch(function () {}); return ok; }); },
      /* 7.1 Not needed: the existing 'dropped' status (never deleted); undo() reopens it */
      drop: function (id) { return update('tasks', id, { status: 'dropped' }).then(function (ok) { loadCol('tasks').catch(function () {}); return ok; }); },
      /* 11.1: starter steps from the J8 interview (members, RLS j8_tasks_ins) and edits to them (title, minutes) */
      add: function (id, doc) { if (data.tasks[id]) return rej('exists'); return insert('tasks', id, Object.assign({ owner: 'dave', status: 'open', blocked_by: [] }, doc)); },
      edit: function (id, patch) { var p = {}; ['title', 'action', 'minutes', 'due', 'blocked_by', 'project_id'].forEach(function (k) { if (k in patch) p[k] = patch[k]; }); if (p.title != null && !String(p.title).trim()) return rej('empty'); return update('tasks', id, p); },
      /* 17.0 task controls (rq-1129-tasks): later {due}, wait {on, until}, resume, drop {reason, code}, hand {owner}. public.j8_task_act is
         member-only (RLS), version-checked, merges extra (slips, waiting, drop_reason, handed_by…) and never deletes; returns the new version */
      act: async function (id, action, args) {
        var before = data.tasks[id]; if (!before) return rej('not_found'); if (!state.org) return rej('offline');
        var r = await sb.rpc('j8_task_act', { p_org: state.org, p_id: id, p_version: ver.tasks[id], p_action: action, p_args: args || {} });
        if (r.error) { loadCol('tasks').catch(function () {}); return rej(r.error.code === '40001' ? 'conflict' : 'denied', { message: r.error.message }); }
        if (typeof r.data === 'number') ver.tasks[id] = r.data; await loadCol('tasks').catch(function () {}); return true;
      },
      /* 11.6 "Do it for me": hands Dave's 'tap' step to the Mac sender arm. public.j8_task_tap sets extra.mac_chrome,
         tapped_at and tapped_by for the signed-in owner only, with a version check (the database guard refuses any automated session) */
      tap: async function (id) {
        var before = data.tasks[id]; if (!before) return rej('not_found'); if (!state.org || !state.user) return rej('offline');
        var r = await sb.rpc('j8_task_tap', { p_org: state.org, p_id: id, p_version: ver.tasks[id] });
        if (r.error) { loadCol('tasks').catch(function () {}); return rej(r.error.code === '40001' ? 'conflict' : 'denied', { message: r.error.message }); }
        var uid = state.user && state.user.id || state.user;
        data.tasks = clone(data.tasks); data.tasks[id] = Object.assign({}, before, { mac_chrome: true, tapped_at: now(), tapped_by: uid });
        if (typeof r.data === 'number') ver.tasks[id] = r.data; emit('tasks'); cache(); loadCol('tasks').catch(function () {}); return true;
      }
    },

    /* 7.1: Dave's Later (come_back_at), Not needed and Done on one Today item. id = the app's item key (tk-…, mv-…, b-…).
       One row per item; a new decision overwrites the old one (status 'open' = undone). Rows are never deleted. */
    /* 11.2: Google Calendar, read-only: the J8 team's morning run writes the next 7 days into j8_calendar (ops/brain/J8NIX-DATA.md) */
    /* 11.3: today's plan (j8_day, one row per day, written by the 08:30 morning run; read-only here) and the team's
       daily run times. RUNS_DAILY is the ONE place the app keeps the schedule (Israel time); see ops/brain/J8NIX-DATA.md,
       "Today's plan (j8_day, J8NIX 11.3)". days: 0 = Sunday … 6 = Saturday; omitted = every day. every: hourly at that minute. */
    day: {
      today: function () { var d = new Date(), k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), x = data.day[k]; return x ? Object.assign({ day: k }, x) : null; },
      RUNS_DAILY: [
        { arm: 'Morning plan', at: ['08:30'], what: ['Builds today\u2019s plan', 'בונה את התוכנית של היום'] },
        { arm: 'Sender', at: ['09:41', '16:41'], days: [0, 1, 2, 3, 4], what: ['Sends what you approved', 'שולח את מה שאישרת'] },
        { arm: 'Brain shift', at: ['16:13'], what: ['Answers your notes and updates the plan', 'עונה להערות שלך ומעדכן את התוכנית'] },
        { arm: 'Income hunter', at: ['07:53', '21:53'], what: ['Finds paid work and drafts it for your OK', 'מוצא עבודה בתשלום ומכין טיוטות לאישור'] },
        { arm: 'Inbox watcher', every: 26, from: 7, to: 23, what: ['Reads your messages and acts on them', 'קורא את ההודעות שלך ופועל לפיהן'] },
        { arm: 'Night shift', at: ['23:37', '03:37'], what: ['Moves every project forward overnight', 'מקדם כל פרויקט בלילה'] }
      ]
    },
    calendar: {
      list: function () { return list('calendar').sort(function (a, b) { return String(a.starts_at).localeCompare(String(b.starts_at)); }); },
      lastSync: function () { var t = null; list('calendar').forEach(function (e) { if (e.synced_at && (!t || String(e.synced_at) > t)) t = String(e.synced_at); }); return t; }
    },

    /* 11.2: what J8 remembers (public.j8_memory, ops/brain/J8NIX-DATA.md "Memory and chat understanding"). Members add, edit, archive and forget. */
    memory: {
      list: function (all) { return list('memory').filter(function (m) { return all || !m.archived; }).sort(function (a, b) { return String(b.updated_at || b.created_at || '').localeCompare(String(a.updated_at || a.created_at || '')); }); },
      forMessage: function (mid) { return list('memory').filter(function (m) { return m.source_message_id === mid && !m.archived; }); },
      add: function (doc) { var t = String(doc && doc.text || '').trim(); if (!t) return rej('empty'); var id = uuid(); return insert('memory', id, Object.assign({ member: state.user ? state.user.id : null, tags: [], archived: false }, doc, { text: t.slice(0, 2000) })).then(function () { return id; }); },
      edit: function (id, patch) { var p = {}; ['text', 'kind', 'tags', 'project_id'].forEach(function (k) { if (k in patch) p[k] = patch[k]; }); if (p.text != null && !String(p.text).trim()) return rej('empty'); p.updated_at = now(); return updateNV('memory', id, p); },
      archive: function (id, on) { return updateNV('memory', id, { archived: on !== false, updated_at: now() }); },
      forget: function (id) { return remove('memory', id); }
    },

    later: {
      list: function () { return list('later'); },
      get: function (id) { return data.later[id] ? Object.assign({ id: id }, data.later[id]) : null; },
      set: function (id, patch) {
        var p = {}; ['item_ids', 'kind', 'title', 'fp', 'status', 'come_back_at', 'choice'].forEach(function (k) { if (k in patch) p[k] = patch[k]; });
        if (data.later[id]) return update('later', id, p);
        return insert('later', id, Object.assign({ status: 'later', item_ids: [] }, p)); /* "by" = auth.uid() by default; the policy checks it */
      }
    },

    /* 17.6.1: private review assets (bucket j8-review, path starts with the org id). Read-only; storage RLS lets only org members sign. */
    files: {
      sign: async function (bucket, path, ttl) {
        if (!/^[a-z0-9-]{1,40}$/.test(String(bucket || '')) || !path) return rej('bad_path');
        var r = await sb.storage.from(bucket).createSignedUrl(String(path), ttl || 3600);
        if (r.error || !r.data || !r.data.signedUrl) return rej('no_sign'); return r.data.signedUrl;
      }
    },

    runs: {
      list: function () { var tm = function (r) { var x = Date.parse(r.ended || r.started || r.updated_at || ''); return isNaN(x) ? 0 : x; }; return list('runs').sort(function (a, b) { return tm(b) - tm(a); }); },   /* 13 Dec: real time order; runs that log no start or end use updated_at */
      lastByArm: function () { var by = {}; api.runs.list().forEach(function (r) { if (r.arm && !by[r.arm]) by[r.arm] = r; }); return by; },
      forProject: function (p) { return api.runs.list().filter(function (r) { return r.project === p || (r.projects || []).indexOf(p) > -1; }); },
      health: function (r, staleHours) {
        if (!r) return 'none'; if (r.status === 'failed') return 'failed'; if (r.status === 'nothing') return 'nothing';
        var t = new Date(r.ended || r.started || r.updated_at); return (Date.now() - t) / 36e5 > (staleHours || 48) ? 'stale' : 'ok';
      }
    },

    money: {
      summary: function () { var m = data.money.summary; if (!m) return null; var o = clone(m); ['booked_usd', 'booked_ils', 'm1_usd', 'goal_usd', 'pipeline', 'spend_usd', 'spend_ils'].forEach(function (k) { if (o[k] != null) o[k] = Number(o[k]); }); return o; },
      daysTo: function (d) { if (!d) return null; var t = new Date(String(d).slice(0, 10) + 'T23:59:59'); return isNaN(t) ? null : Math.ceil((t - new Date()) / 864e5); }
    },

    control: {
      get: function () { return data.control.main || null; },
      paused: function () { return !!(data.control.main && data.control.main.paused); },
      setPaused: function (on) { return update('control', 'main', { paused: !!on, updated: now(), by: 'J8NIX app · ' + (state.user ? state.user.email : '') }); },
      brainEnabled: function () { return !!(data.control.main && data.control.main.brain_enabled); },
      /* 5.3: the writes below touch only by, updated and the one field named */
      setEmail: function (on) { return update('control', 'main', { email_from_ok: !!on, updated: now(), by: byLine() }); },
      setBrain: function (on) { return update('control', 'main', { brain_enabled: !!on, updated: now(), by: byLine() }); },
      CAP_KEYS: ['email', 'li_connect', 'li_followup'],
      /* daily limit, a whole number 0–50, merged into caps; taps run one after another so the version check never trips on itself */
      setCap: function (key, n) {
        if (api.control.CAP_KEYS.indexOf(key) < 0) return rej('bad_key');
        n = Number(n); if (!isFinite(n) || n !== Math.floor(n) || n < 0 || n > 50) return rej('bad_value');
        var job = capQ.then(function () {
          var c = data.control.main; if (!c) return rej('not_found');
          return update('control', 'main', { caps: Object.assign({}, c.caps || {}, (function (o) { o[key] = n; return o; })({})), updated: now(), by: byLine() });
        });
        capQ = job.catch(function () {}); return job;
      }
    },

    /* 5.3 team schedule. The app writes only want_enabled / run_now_at (+ updated, by): the column grant allows nothing else.
       The team's hourly run carries the request out, so enabled and run_now_done_at catch up within about an hour. */
    schedule: {
      list: function () { return list('schedule').filter(function (s) { return !s.hidden; }).sort(function (a, b) { return (num(a.sort) == null ? 999 : num(a.sort)) - (num(b.sort) == null ? 999 : num(b.sort)) || String(a.name).localeCompare(String(b.name)); }); },
      get: function (id) { return data.schedule[id] ? Object.assign({ id: id }, data.schedule[id]) : null; },
      setEnabled: function (id, on) { var s = data.schedule[id]; if (!s) return rej('not_found'); if (s.locked) return rej('locked'); return update('schedule', id, { want_enabled: !!on, updated: now(), by: byLine() }); },
      runNow: function (id) { var s = data.schedule[id]; if (!s) return rej('not_found'); if (s.locked) return rej('locked'); return update('schedule', id, { run_now_at: now(), updated: now(), by: byLine() }); }
    },

    /* 5.3 do-not-contact list: one row per address, id = the address in lower case */
    optout: {
      list: function () { return list('optout').sort(function (a, b) { return String(a.id).localeCompare(String(b.id)); }); },
      has: function (email) { return !!data.optout[String(email || '').trim().toLowerCase()]; },
      valid: function (email) { return /^[^\s@<>",;]+@[^\s@<>",;]+\.[a-z]{2,}$/i.test(String(email || '').trim()); },
      add: function (email) {
        var e = String(email || '').trim().toLowerCase();
        if (!api.optout.valid(e)) return rej('bad_email');
        if (data.optout[e]) return rej('exists');
        return insert('optout', e, { email: e, at: now(), source: 'J8NIX app', by: state.user ? state.user.email : null });
      }
    },

    push: {
      supported: function () { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; },
      enabled: async function () { if (!api.push.supported()) return false; var reg = await navigator.serviceWorker.ready; return !!(await reg.pushManager.getSubscription()); },
      enable: async function () {
        if (!api.push.supported()) return rej('unsupported');
        var reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription();
        if (!sub) {
          if ((await Notification.requestPermission()) !== 'granted') return rej('denied');
          var k = await sb.rpc('j8_vapid_public'); if (k.error || !k.data) return rej('no_key');
          var s = k.data.replace(/-/g, '+').replace(/_/g, '/'), raw = atob(s + '==='.slice((s.length + 3) % 4)), key = new Uint8Array(raw.length);
          for (var i = 0; i < raw.length; i++) key[i] = raw.charCodeAt(i);
          sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
        }
        var j = sub.toJSON();
        var r = await sb.from('j8_push_subs').upsert({ endpoint: j.endpoint, user_id: state.user.id, p256dh: j.keys.p256dh, auth: j.keys.auth, ua: navigator.userAgent.slice(0, 160) }, { onConflict: 'endpoint' });
        if (r.error) return rej('denied', { message: r.error.message });
        return true;
      }
    },

    /* Live AI answer: only when control.brain_enabled (Dave's paid OK) — otherwise {code:'unavailable'}.
       The question is stored as a chat message either way, so the arms answer it in the thread. */
    askAvailable: async function () { return api.control.brainEnabled(); },
    ask: async function (question, opts) {
      opts = opts || {};
      var id = await api.inbox.send(opts.project || 'p-general', question);
      if (!api.control.brainEnabled()) throw { code: 'unavailable', messageId: id };
      var res = await api._brain(id);
      if (!res || !res.reply) throw { code: 'unavailable', messageId: id };
      if (opts.onText) opts.onText(res.reply);
      return { text: res.reply, messageId: id };
    },
    _brain: async function (messageId) {
      var s = (await sb.auth.getSession()).data.session; if (!s) throw { code: 'signed_out' };
      var r = await fetch(SB_URL + '/functions/v1/j8-brain', { method: 'POST', headers: { Authorization: 'Bearer ' + s.access_token, apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ org_id: state.org, message_id: messageId }) });
      var j = await r.json().catch(function () { return {}; }); loadCol('comments').catch(function () {}); return j;
    },
    context: function (extra) {
      var m = api.money.summary() || {}, L = ['TODAY: ' + now().slice(0, 10)];
      L.push('MONEY: ' + JSON.stringify(m));
      L.push('PROJECTS (name | stage/6 | now | next | Dave\'s move):');
      api.projects.list().forEach(function (p) { L.push('- ' + p.name + ' | ' + (p.stage || '-') + ' | ' + (p.now || '') + ' | ' + (p.next || '') + ' | ' + (p.you || '')); });
      var ap = api.approvals.list(); L.push('APPROVALS (' + ap.length + '):');
      ap.forEach(function (a) { L.push('- [' + (a.status || 'pending') + '] ' + (a.kind || '') + ' to ' + (a.to || '') + ' (' + (a.product || '') + ')' + (a.result ? ' result: ' + a.result : '')); });
      var by = api.runs.lastByArm(), arms = Object.keys(by); L.push('ARMS last run:');
      arms.forEach(function (k) { var r = by[k]; L.push('- ' + k + ': ' + (r.status || '') + ' at ' + (r.ended || r.started) + ' · ' + String(r.summary || '').slice(0, 200)); });
      if (!arms.length) L.push('- none reported yet');
      L.push('INBOX (latest replies):'); api.inbox.list(8).forEach(function (x) { L.push('- ' + x.p + ' [' + (x.status || 'new') + '] ' + api.inbox.lastReply(x).slice(0, 240)); });
      if (extra) L.push(extra);
      return L.join('\n');
    }
  };
  return api;
})();
window.J8 = J8;
