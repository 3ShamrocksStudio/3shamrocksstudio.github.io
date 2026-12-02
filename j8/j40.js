/* =====================================================================
   J8NIX 18 · 18.0.0 (2 Dec 2026) · "The handover sheet". PREVIEW: loads only with ?ui=4 or localStorage j8:ui = 4.
   © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
   Dave, 2 Dec 20:14: "Too many options, too many nav buttons, way too much scrolling … I don't know where we're at on any project …
   at the end of the work day J8NIX must show what was achieved … Average users must understand every screen in 5 seconds."
   Three tabs only: Today (status sentence, Needs you 0–3, Done today; from 17:00 Israel time the Day report: achieved, tonight, tomorrow,
   goal), Projects (one row per live project, 7-stop line, one Next line; project page), Inbox (waits for your OK, replies, the team's
   answers; "Tell the team…" box = J8.inbox.send, the same path as 17.x). Everything else sits behind More and opens the 17.x screens
   (j30.js stays loaded underneath; window.j3.go). Same data layer (window.J8, j8-data.js) and the same sign-in (shell.js); no new reads
   or writes. Render guard copied from 17.6.2 (render only when the HTML changes; never while typing or while a pointer is down).
   Styles: j40w.css (shadow root). Plan: research_notes … scratchpad PLAN.md. Revert: open ?ui=3, or drop '4' from the index.html loader.
   ===================================================================== */
(function () {
  'use strict';
  var VER = '18.0.0', TZ = 'Asia/Jerusalem', GOAL = 100000;
  var J = function () { return window.J8 || null; };
  var X = function () { return window.j8x || null; };
  var K = function () { return window.j3 || null; };
  var S = { tab: 'today', pj: '', open: {}, edit: null, editTx: '', talk: '', more: false, report: null, reportDay: '', doneAll: false, needAll: false, paused: false,
    gone: {}, arm: {}, inbN: 10, mode: '18', rankAt: 0, lintAt: 0, fa: '' };
  try { var tb0 = localStorage.getItem('j4:tab'); if (tb0 === 'projects' || tb0 === 'inbox') S.tab = tb0; } catch (e) {}
  var host, sr, W, C, backBtn = null, toastT = 0, undoFn = null, raf = 0, pend = false, ptrDown = false, lastHtml = '', navKey = '', freshT = 0;

  /* ---------- words ---------- */
  var T = {
    en: { today: 'Today', projects: 'Projects', inbox: 'Inbox', more: 'More', close: 'Close', back: 'Back',
      todayLead: 'Act on what needs you. See what the team got done.',
      reportLead: 'What got done today, what the team does tonight, and tomorrow’s plan.',
      projLead: 'Each live project, how far it is, and its next step. Tap one for more.',
      inboxLead: 'Your OKs, replies from people, and the team’s answers. Write to the team below.',
      pjLead: 'Where this project stands and what comes next.',
      moneyS: '{a} of {b} collected.', sentS: 'Today the team sent {l}', sentNone: 'Today the team has not sent anything yet', gotS: 'got {n} {r}', bookedS: 'booked {n} {c}',
      allNo: 'all said no', someNo: '{n} said no', and: 'and',
      e1: 'email', eN: 'emails', a1: 'application', aN: 'applications', l1: 'LinkedIn message', lN: 'LinkedIn messages', p1: 'post', pN: 'posts', m1: 'message', mN: 'messages',
      r1: 'reply', rN: 'replies', c1: 'call', cN: 'calls',
      needs: 'Needs you', needs0: 'Nothing needs you.', needsMore: '{n} more', less: 'Show less',
      doneH: 'Done today', done0: 'Nothing finished yet today.', doneMore: 'and {n} more',
      reportL: 'Day report', todayL: 'Today’s list',
      tonight: 'Tonight the team works on', tonight0: 'Nothing is scheduled tonight.', every: 'every hour until {h}', every2: 'every {n} hours through the night',
      tomorrow: 'Tomorrow’s plan', tomorrow0: 'No money moves are planned for tomorrow yet.',
      goalH: 'Goal for the day', goalIn: '{n} came in today.', goalNone: 'No money came in today.', goalTot: '{a} of {b} so far ({p}%).',
      approve: 'Approve', edit: 'Edit', skip: 'Skip', skipAgain: 'Tap again to skip', save: 'Save and approve', cancel: 'Cancel', doneB: 'Done', okAll: 'Approve all {n}', skipAll: 'Skip all',
      sendAnyway: 'Tap again: send anyway', hardW: 'The checker flagged this one:', iSent: 'I sent it', iSentAgain: 'Tap again to confirm', copy: 'Copy text', openLink: 'Open where it goes',
      choose: 'Choose', pick: 'Pick this', logReply: 'What happened?', oc_call: 'Call booked', oc_proposal: 'Proposal', oc_won: 'Won', oc_lost: 'Not a fit',
      okT: 'Approved. It goes out with the next send.', editT: 'Saved and approved.', skipT: 'Skipped. It will not be sent.', doneT: 'Done.', backT: 'Back on your list.',
      pickT: 'Chosen: {n}.', sentT: 'Marked as sent.', ocT: 'Saved: {n}.', copied: 'Copied.', notConn: 'Not connected. Try again in a moment.', failT: 'Could not save. Nothing changed.',
      msgT: 'Sent to the team. They answer within the hour.', undo: 'Undo', allOk: 'Approved {n}.',
      k_email: 'Email', k_app: 'Application', k_li: 'LinkedIn message', k_post: 'Post', k_msg: 'Message', draftFor: '{k} for {p}, waits for your OK',
      tplS: 'Saved message: approve once, used for many people', batchS: 'Same message to {n} people', designS: 'Pick one of {n} designs', repS: 'They answered. Tell the team what happened.',
      taskS: 'Your step', taskSP: 'Your step for {p}', handS: 'Send it yourself, then tap I sent it', dueW: 'due {d}', subjW: 'Subject', toW: 'Goes to',
      you: 'you', team: 'the team', nextL: 'Next: {s}', withW: ', {w}', whenW: ', {d}',
      todayW: 'today', tomorrowW: 'tomorrow', lateW: 'late since {d}', atW: '{d} {h}',
      st0: 'Idea', st1: 'Research', st2: 'Design', st3: 'Build', st4: 'Testing', st5: 'Live', st6: 'Paying', stageOf: 'Stage {n} of 7: {s}',
      showPaused: 'Show paused projects ({n})', hidePaused: 'Hide paused projects', pausedH: 'Paused',
      whereH: 'Where it is', latelyH: 'Done lately', nextH: 'Next', blockedH: 'Waiting on', moneyH: 'Money', lately0: 'Nothing finished for it in the last 14 days.', next0: 'No next step is set.',
      waitsYou: 'You: {t}', waitsTask: '{a} waits on {b}', pjGone: 'This project is not in the list any more.',
      waitOK: 'Waits for your OK', noFold: '{n} said no this week: {w}', stopFold: '{n} asked not to be contacted again: {w}', answerH: 'The team answered', aboutW: 'About {p}',
      pendingMsg: 'Your message is with the team. They answer within the hour.', older: 'Show older', inbox0: 'Nothing here yet.', ph: 'Tell the team…', send: 'Send', phL: 'Message to the team',
      m_set: 'Settings', m_setP: 'Sending, language, look, sign out', m_talk: 'All messages', m_talkP: 'Every message with the team', m_team: 'The team', m_teamP: 'What the team does for you, and how it went',
      m_tasks: 'All tasks', m_tasksP: 'Every open step, yours and the team’s', m_res: 'Results', m_resP: 'Sent, replies, calls and money over time', m_asks: 'Your requests', m_asksP: 'Everything you asked for, and where it stands',
      m_classic: 'Back to classic J8NIX', m_classicP: 'The 17.x screens on this device', back18: 'Back to J8NIX 18',
      loading: 'Loading…', retry: 'Could not load. Tap to try again.', offline: 'Offline. Showing the last saved copy.',
      sentTo: 'Emailed {w}', applied: 'Applied to {w}', replyTo: 'Replied to {w}', posted: 'Posted {w}', msgTo: 'Messaged {w}', sentGroup: '{n} {k} sent for {p}', doneTask: 'Done: {t}', dealMoved: '{w}: {s}',
      d_reply: 'replied', d_demo_booked: 'demo booked', d_demo_done: 'demo done', d_proposal: 'proposal sent', d_procurement: 'in procurement', d_paid: 'paid', d_lost: 'closed, lost',
      o_interest: 'is interested', o_interested: 'is interested', o_reply: 'replied', o_replied: 'replied', o_forwarded: 'passed it on', o_call: 'wants a call', o_interview: 'invited you to an interview',
      o_question: 'asked a question', o_redirect: 'sent us to someone else', o_won: 'said yes', o_proposal: 'asked for a proposal',
      needsN: '{n} things need you. Open today’s list', needs1: '1 thing needs you. Open today’s list', hourly: 'Hourly', untilW: 'until {h}', everyN: 'Every {n} h', teamW: 'Team',
      planOk: 'Approve: {w}', goalPc: 'That is {p}% of the goal.', skip2: 'Skip to the content', tabsL: 'Main' },
    he: { today: 'היום', projects: 'פרויקטים', inbox: 'תיבה', more: 'עוד', close: 'סגירה', back: 'חזרה',
      todayLead: 'לטפל במה שמחכה לך, ולראות מה הצוות השלים.',
      reportLead: 'מה הושלם היום, מה הצוות עושה הלילה, והתוכנית למחר.',
      projLead: 'כל פרויקט פעיל, כמה רחוק הוא, ומה הצעד הבא. הקש לפרטים.',
      inboxLead: 'מה שמחכה לאישור שלך, תשובות מאנשים ותשובות הצוות. כותבים לצוות למטה.', needsN: '{n} דברים מחכים לך. לרשימה של היום', needs1: 'דבר אחד מחכה לך. לרשימה של היום', hourly: 'כל שעה', planOk: 'לאשר: {w}', goalPc: 'זה {p}% מהיעד.', untilW: 'עד {h}', everyN: 'כל {n} שע׳', teamW: 'צוות',
      pjLead: 'איפה הפרויקט עומד ומה הצעד הבא.',
      moneyS: '{a} מתוך {b} נגבו.', sentS: 'היום הצוות שלח {l}', sentNone: 'היום הצוות עוד לא שלח כלום', gotS: 'קיבל {n} {r}', bookedS: 'קבע {n} {c}',
      allNo: 'כולן שליליות', someNo: '{n} שליליות', and: 'ו',
      e1: 'מייל', eN: 'מיילים', a1: 'מועמדות', aN: 'מועמדויות', l1: 'הודעת LinkedIn', lN: 'הודעות LinkedIn', p1: 'פוסט', pN: 'פוסטים', m1: 'הודעה', mN: 'הודעות',
      r1: 'תשובה', rN: 'תשובות', c1: 'שיחה', cN: 'שיחות',
      needs: 'מחכה לך', needs0: 'שום דבר לא מחכה לך.', needsMore: 'עוד {n}', less: 'הצג פחות',
      doneH: 'הושלם היום', done0: 'עוד לא הושלם כלום היום.', doneMore: 'ועוד {n}',
      reportL: 'סיכום היום', todayL: 'הרשימה של היום',
      tonight: 'הלילה הצוות עובד על', tonight0: 'אין עבודה מתוזמנת הלילה.', every: 'כל שעה עד {h}', every2: 'כל {n} שעות לאורך הלילה',
      tomorrow: 'התוכנית למחר', tomorrow0: 'עוד אין צעדים לכסף מתוכננים למחר.',
      goalH: 'היעד של היום', goalIn: '{n} נכנסו היום.', goalNone: 'לא נכנס כסף היום.', goalTot: '{a} מתוך {b} עד עכשיו ({p}%).',
      approve: 'אישור', edit: 'עריכה', skip: 'דילוג', skipAgain: 'הקש שוב לדילוג', save: 'שמירה ואישור', cancel: 'ביטול', doneB: 'בוצע', okAll: 'אישור כל ה-{n}', skipAll: 'דילוג על כולם',
      sendAnyway: 'הקש שוב: לשלוח בכל זאת', hardW: 'הבדיקה סימנה את זה:', iSent: 'שלחתי', iSentAgain: 'הקש שוב לאישור', copy: 'העתקת הטקסט', openLink: 'פתיחת היעד',
      choose: 'בחירה', pick: 'לבחור בזה', logReply: 'מה קרה?', oc_call: 'נקבעה שיחה', oc_proposal: 'הצעה', oc_won: 'נסגר', oc_lost: 'לא מתאים',
      okT: 'אושר. זה יוצא בשליחה הבאה.', editT: 'נשמר ואושר.', skipT: 'דילגת. זה לא יישלח.', doneT: 'בוצע.', backT: 'חזר לרשימה שלך.',
      pickT: 'נבחר: {n}.', sentT: 'סומן כנשלח.', ocT: 'נשמר: {n}.', copied: 'הועתק.', notConn: 'אין חיבור. נסה שוב עוד רגע.', failT: 'לא נשמר. שום דבר לא השתנה.',
      msgT: 'נשלח לצוות. התשובה תגיע תוך שעה.', undo: 'ביטול', allOk: 'אושרו {n}.',
      k_email: 'מייל', k_app: 'מועמדות', k_li: 'הודעת LinkedIn', k_post: 'פוסט', k_msg: 'הודעה', draftFor: '{k} עבור {p}, מחכה לאישור שלך',
      tplS: 'הודעה שמורה: מאשרים פעם אחת, משמשת להרבה אנשים', batchS: 'אותה הודעה ל-{n} אנשים', designS: 'לבחור אחד מתוך {n} עיצובים', repS: 'ענו לך. ספר לצוות מה קרה.',
      taskS: 'הצעד שלך', taskSP: 'הצעד שלך ב{p}', handS: 'לשלוח בעצמך, ואז להקיש שלחתי', dueW: 'עד {d}', subjW: 'נושא', toW: 'יעד',
      you: 'אתה', team: 'הצוות', nextL: 'הבא: {s}', withW: ', {w}', whenW: ', {d}',
      todayW: 'היום', tomorrowW: 'מחר', lateW: 'באיחור מאז {d}', atW: '{d} {h}',
      st0: 'רעיון', st1: 'מחקר', st2: 'עיצוב', st3: 'בנייה', st4: 'בדיקות', st5: 'באוויר', st6: 'משלמים', stageOf: 'שלב {n} מתוך 7: {s}',
      showPaused: 'הצגת פרויקטים מושהים ({n})', hidePaused: 'הסתרת המושהים', pausedH: 'מושהים',
      whereH: 'איפה זה עומד', latelyH: 'הושלם לאחרונה', nextH: 'הצעדים הבאים', blockedH: 'מחכה ל', moneyH: 'כסף', lately0: 'לא הושלם בו כלום ב-14 הימים האחרונים.', next0: 'לא הוגדר צעד הבא.',
      waitsYou: 'אתה: {t}', waitsTask: '{a} מחכה ל: {b}', pjGone: 'הפרויקט הזה כבר לא ברשימה.',
      waitOK: 'מחכה לאישור שלך', noFold: '{n} אמרו לא השבוע: {w}', stopFold: '{n} ביקשו לא לפנות אליהם שוב: {w}', answerH: 'הצוות ענה', aboutW: 'בנושא {p}',
      pendingMsg: 'ההודעה שלך אצל הצוות. התשובה תגיע תוך שעה.', older: 'הצגת ישנים יותר', inbox0: 'אין כאן כלום עדיין.', ph: 'לכתוב לצוות…', send: 'שליחה', phL: 'הודעה לצוות',
      m_set: 'הגדרות', m_setP: 'שליחה, שפה, מראה, יציאה', m_talk: 'כל ההודעות', m_talkP: 'כל ההודעות עם הצוות', m_team: 'הצוות', m_teamP: 'מה הצוות עושה בשבילך ואיך זה הלך',
      m_tasks: 'כל המשימות', m_tasksP: 'כל צעד פתוח, שלך ושל הצוות', m_res: 'תוצאות', m_resP: 'שליחות, תשובות, שיחות וכסף לאורך זמן', m_asks: 'הבקשות שלך', m_asksP: 'כל מה שביקשת ואיפה זה עומד',
      m_classic: 'חזרה ל-J8NIX הקלאסי', m_classicP: 'מסכי 17.x במכשיר הזה', back18: 'חזרה ל-J8NIX 18',
      loading: 'טוען…', retry: 'הטעינה נכשלה. הקש לנסות שוב.', offline: 'אין חיבור. מוצג העותק השמור האחרון.',
      sentTo: 'נשלח מייל אל {w}', applied: 'הוגשה מועמדות ל{w}', replyTo: 'נשלחה תשובה אל {w}', posted: 'פורסם {w}', msgTo: 'נשלחה הודעה אל {w}', sentGroup: '{n} {k} נשלחו עבור {p}', doneTask: 'בוצע: {t}', dealMoved: '{w}: {s}',
      d_reply: 'ענו', d_demo_booked: 'נקבעה הדגמה', d_demo_done: 'ההדגמה בוצעה', d_proposal: 'נשלחה הצעה', d_procurement: 'בשלב רכש', d_paid: 'שולם', d_lost: 'נסגר, לא רלוונטי',
      o_interest: 'מעוניין', o_interested: 'מעוניין', o_reply: 'ענה', o_replied: 'ענה', o_forwarded: 'העביר הלאה', o_call: 'רוצה שיחה', o_interview: 'הזמין אותך לראיון',
      o_question: 'שאל שאלה', o_redirect: 'הפנה למישהו אחר', o_won: 'אמר כן', o_proposal: 'ביקש הצעה',
      skip2: 'דילוג לתוכן', tabsL: 'ראשי' }
  };
  function lang() { try { return JSON.parse(localStorage.getItem('j8-lang')) === 'he' ? 'he' : 'en'; } catch (e) { return 'en'; } }
  function he() { return lang() === 'he'; }
  function t(k) { var L = T[lang()]; return L[k] != null ? L[k] : T.en[k] != null ? T.en[k] : k; }
  function f(s, o) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return o && o[k] != null ? '\u2068' + o[k] + '\u2069' : m; }); } /* each value in its own bidi isolate (FSI/PDI) */
  function tf(k, o) { return f(t(k), o); }

  /* ---------- helpers ---------- */
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"'`]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[c]; }); }
  function safe(fn, d) { try { var v = fn(); return v == null ? d : v; } catch (e) { return d; } }
  function cut(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); if (s.length <= n) return s; var o = s.slice(0, n - 1).replace(/[\s,;:.(\-]+\S*$/, ''), d = (o.match(/\u2068/g) || []).length - (o.match(/\u2069/g) || []).length; return o + '…' + (d > 0 ? new Array(d + 1).join('\u2069') : ''); }
  /* data text: drop leading status emoji and internal ids, never a middle dot in the UI */
  function clean(s) { return String(s || '').replace(/^[^\p{L}\p{N}₪$(["א-ת]+/u, '').replace(/\s*\((trig|session|run)_[^)]*\)/gi, '').replace(/[\u{1F534}\u{1F7E0}\u{1F7E1}\u{1F7E2}⚪✅❌]️?\s*/gu, '').replace(/\s+·\s+/g, ', ').replace(/\s+/g, ' ').trim(); }
  function link(u) { u = String(u || '').trim(); return /^https:\/\/[^\s"'<>`\\]+$/i.test(u) ? u : ''; }
  function pd(s) { var x = X(); if (x && x.pd) return x.pd(s); if (!s) return NaN; return typeof s === 'number' ? s : Date.parse(s); }
  function dayKey(ts) { try { return new Date(ts).toLocaleDateString('en-CA', { timeZone: TZ }); } catch (e) { return new Date(ts).toISOString().slice(0, 10); } }
  var WD = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  function il(ts) { /* Israel wall clock */
    try { var o = {}; new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23' }).formatToParts(new Date(ts)).forEach(function (p) { o[p.type] = p.value; });
      return { h: +o.hour % 24, m: +o.minute, wd: WD[o.weekday] != null ? WD[o.weekday] : new Date(ts).getDay() }; } catch (e) { var d = new Date(ts); return { h: d.getHours(), m: d.getMinutes(), wd: d.getDay() }; }
  }
  function hm(ts) { var d = new Date(ts); if (isNaN(d)) return ''; try { return d.toLocaleTimeString(he() ? 'he-IL' : 'en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TZ }); } catch (e) { return d.toTimeString().slice(0, 5); } }
  function dname(ts) { var d = new Date(ts); if (isNaN(d)) return ''; try { return d.toLocaleDateString(he() ? 'he-IL' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: TZ }); } catch (e) { return ''; } }
  function dshort(ts) { var d = new Date(ts); if (isNaN(d)) return ''; try { return d.toLocaleDateString(he() ? 'he-IL' : 'en-GB', { day: 'numeric', month: 'short', timeZone: TZ }); } catch (e) { return ''; } }
  function addDay(k, n) { var d = new Date(k + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function tdKey() { return dayKey(Date.now()); }
  /* when: a due date or time in plain words; date-only values never get an invented time */
  function when(v) {
    if (v == null || v === '') return '';
    var dateOnly = /^\d{4}-\d\d-\d\d$/.test(String(v).trim()), ts = dateOnly ? pd(String(v).trim() + 'T12:00:00+02:00') : pd(v); if (isNaN(ts)) return '';
    var k = dateOnly ? String(v).trim() : dayKey(ts), td = tdKey();
    if (k < td) return tf('lateW', { d: dshort(ts) });
    var h = !dateOnly ? hm(ts) : '';
    if (k === td) return h && h !== '00:00' ? tf('atW', { d: t('todayW'), h: h }) : t('todayW');
    if (k === addDay(td, 1)) return h && h !== '00:00' ? tf('atW', { d: t('tomorrowW'), h: h }) : t('tomorrowW');
    return dname(ts);
  }
  function ils(n) { return '₪' + Math.round(Number(n) || 0).toLocaleString('en-US'); }
  function on() { var j = J(); return !!(j && safe(function () { return j.status().connected; }, false)); }
  function loaded() { var j = J(); return !!(j && Object.keys(safe(function () { return j.raw('projects'); }, {}) || {}).length); }
  function failed() { var j = J(); var st = j ? safe(function () { return j.status(); }, {}) : {}; return !loaded() && st.error === 'offline'; }
  function aps() { var j = J(); return safe(function () { return j.approvals.list(); }, []) || []; }
  function apById(id) { var o = safe(function () { return J().raw('approvals'); }, {}) || {}; return o[id] ? Object.assign({ id: id }, o[id]) : null; }
  function textOf(a) { var j = J(); return String(safe(function () { return j.approvals.textOf(a); }, '') || ''); }
  function projAll() { var o = safe(function () { return J().raw('projects'); }, {}) || {}; return Object.keys(o).map(function (k) { return Object.assign({ id: k }, o[k]); }); }
  function projById(id) { var o = safe(function () { return J().raw('projects'); }, {}) || {}; return o[id] ? Object.assign({ id: id }, o[id]) : null; }
  function pName(id) { var p = projById(id); return p ? String(p.name || id) : ''; }
  function tasksAll() { return safe(function () { return J().tasks.list(); }, []) || []; }
  function tkOpen(k) { return !k.status || k.status === 'open'; }
  function mine(owner) { return String(owner || '').toLowerCase() === 'dave'; }
  function who(owner) { return mine(owner) ? t('you') : t('team'); }
  function deals() { return safe(function () { return J().deals.list(); }, []) || []; }
  var DSTG = ['reply', 'demo_booked', 'demo_done', 'proposal', 'procurement', 'paid'];
  function dealOpen(d) { return d.stage !== 'paid' && d.stage !== 'lost'; }
  function dealWho(d) { var b = d.brief && typeof d.brief === 'object' ? d.brief : {}, a = d.approval_id ? apById(d.approval_id) : null; var to = a ? String(a.to || '') : '', org = to.indexOf(' \u00B7 ') > -1 ? to.split(' \u00B7 ').pop() : ''; return cut(clean(b.org || org || b.who || (a ? whoOf(a) : '') || pName(d.product)), 40); }
  function dealStep(d) { return clean(d.next_step || ''); }
  function outcomeOf(a) { return String(a.outcome || (a.replied_at ? 'replied' : '')).toLowerCase(); }
  var NOISE = { auto: 1, bounced: 1 }, NO = { rejection: 1, declined: 1 }, STOPO = { optout: 1 };
  var IDN = { jfrog: 'JFrog', sysaid: 'SysAid', maptiler: 'MapTiler', sensiai: 'Sensi.ai', paloalto: 'Palo Alto Networks', sqlink: 'SQLink', cato: 'Cato Networks' };
  function idName(a) { var m = /^[a-z]+-\d{3,4}[a-z]?-([a-z0-9]+)/i.exec(String((a && a.id) || '')); if (!m) return ''; var k = m[1].toLowerCase(); return IDN[k] || k.charAt(0).toUpperCase() + k.slice(1); }
  function addrOf(a) { var m = /\bto\s+([^\s@]+@[^\s,;)]+)/i.exec(String(a.channel || '')); return m ? m[1] : ''; }
  function whoOf(a) { return cut(clean(a.to || a.label || a.subject || addrOf(a) || idName(a) || pName(a.product) || ''), 64); }
  function kindOf(a) { var k = String(a.kind || '').toLowerCase(), c = String(a.channel || '').toLowerCase(); if (k === 'application') return 'a'; if (k === 'post') return 'p'; if (k === 'linkedin' || /linkedin/.test(c)) return 'l'; if (k === 'email' || /e-?mail|gmail/.test(c)) return 'e'; return 'm'; }
  function kWord(k, n) { return t(k + (n === 1 ? '1' : 'N')); }
  function kName(a) { return t({ e: 'k_email', a: 'k_app', l: 'k_li', p: 'k_post', m: 'k_msg' }[kindOf(a)]); }
  function isTpl(a) { return a && (a.kind === 'template' || a.label === 'Template'); }
  function lintOf(a) { var L = X() && X().state && X().state.lint; return (L && a && L[a.id]) || { flags: [], hard: false }; }
  function money() { return safe(function () { return J().money.summary(); }, null); }
  function inApp(u) { try { var x = new URL(u, location.href); return x.origin === location.origin && /^\/j8\/?(index\.html)?$/i.test(x.pathname); } catch (e) { return false; } }
  function armed(k) { var a = S.arm[k]; return a && Date.now() - a < 5000; }
  function arm(k) { S.arm[k] = Date.now(); render(true); setTimeout(function () { if (S.arm[k] && Date.now() - S.arm[k] >= 5000) { delete S.arm[k]; render(true); } }, 5100); }
  var IC = {
    today: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    projects: '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1Z"/>',
    more: '<circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/>',
    back: '<path d="m15 18-6-6 6-6"/>', chev: '<path d="m9 18 6-6-6-6"/>', check: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
    send: '<path d="M14.5 21.7a.5.5 0 0 0 .9 0l6.5-19a.5.5 0 0 0-.6-.6l-19 6.5a.5.5 0 0 0 0 .9l7.9 3.2a2 2 0 0 1 1.1 1.1z"/><path d="m21.9 2.1-11 11"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>', sun2: '<path d="M12 2v8M4.9 10.9l1.4 1.4M2 18h2M20 18h2M19.1 10.9l-1.4 1.4M22 22H2M16 18a4 4 0 0 0-8 0"/>',
    cog: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/>', team: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    list: '<path d="m3 17 2 2 4-4M3 7l2 2 4-4M13 6h8M13 12h8M13 18h8"/>', chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9M13 17V5M8 17v-3"/>', ask: '<path d="M9 5h11M9 12h11M9 19h11"/><path d="m3 5 1.5 1.5L7 4M3 12l1.5 1.5L7 11M4 19h1"/>',
    old: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'
  };
  function ico(p, cls) { return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + p + '</svg>'; }
  var PFAM = [['brand/shomer.png', ['p-command', 'p-shomer', 'p-tnufa', 'p-ios']], ['brand/nature.png', ['p-nature']], ['brand/studio.png', ['p-services', 'p-site', 'p-joe', 'p-gumroad', 'p-a11y', 'p-payments', 'p-3sds', 'p-tldb', 'p-brandos', 'p-vibrant', 'p-vicky', 'p-healthtech', 'p-past-clients', 'p-elpida']],
    ['brand/j8nix-2026-11-17.png', ['p-j8nix']], ['brand/media.png', ['p-ig', 'p-linkedin']], ['brand/lickpick.png', ['p-lickpick']], ['brand/th.png', ['p-th']], ['brand/chore.png', ['p-chore']], ['brand/milo.png', ['p-milo']]];
  function logo(p) { for (var i = 0; i < PFAM.length; i++) if (PFAM[i][1].indexOf(p.id) > -1) return PFAM[i][0]; return ''; }
  function initial(p) { var m = /[\p{L}\p{N}]/u.exec(String(p.name || '?')); return m ? m[0].toUpperCase() : '?'; }
  var PST = ['focus', 'running', 'low', 'paused', 'idea', 'done', 'stopped'];
  function pState(p) { var s = String(p.state || '').toLowerCase(); if (PST.indexOf(s) > -1) return s; return p.status === 'killed' ? 'stopped' : p.status === 'parked' ? 'low' : p.status === 'done' ? 'done' : 'focus'; }
  function pLife(p) { var n = Number(p.life); return p.life == null || p.life === '' || isNaN(n) ? null : Math.max(0, Math.min(6, Math.round(n))); }
  function pLive(p) { var s = pState(p); return !p.hidden && (s === 'focus' || s === 'running'); }
  function pOrd(a, b) { var x = Number(a.order), y = Number(b.order); return (isNaN(x) ? 99 : x) - (isNaN(y) ? 99 : y) || String(a.name).localeCompare(String(b.name)); }
  function nothing(s) { var x = clean(s).toLowerCase(); return !x || /^(nothing|none|no\b|-|n\/a)/.test(x) || /^שום דבר/.test(x); }

  /* ---------- rank + draft checks feed j13's shared state (same as 17.x pull) ---------- */
  function pull() {
    var j = J(), x = X(); if (!j || !x || !on()) return;
    if (j.rank && Date.now() - S.rankAt > 6e4) { S.rankAt = Date.now(); j.rank().then(function (R) { if (Array.isArray(R)) { x.state.rank = R; soon(); } }, function () {}); }
    if (j.lint && Date.now() - S.lintAt > 6e4) { S.lintAt = Date.now(); j.lint().then(function (L) { if (L && typeof L === 'object') { x.state.lint = L; soon(); } }, function () {}); }
  }

  /* ---------- what needs you: 17.x's own money-first deck (j8_rank order, rest day, push first), else j13's desk ---------- */
  function deck() {
    var k = K(), L = k && k.deck ? safe(function () { return k.deck(); }, null) : null;
    if (!L) { var x = X(), D = x ? safe(function () { return x.desk(); }, null) : null;
      L = D ? D.top.concat(D.rest).concat((D.ready || []).map(function (a) { return { k: 'hand', id: 'h:' + a.id, a: a }; })).concat((D.steps || []).map(function (tk) { return { k: 'tk', id: tk.id, t: tk }; })) : []; }
    L = L.filter(function (c) { return !S.gone[c.id]; });
    if (S.fa) { var fi = -1; L.forEach(function (c, i) { if (c.a && String(c.a.id) === String(S.fa)) fi = i; }); if (fi > 0) L = [L[fi]].concat(L.slice(0, fi), L.slice(fi + 1)); }
    return L;
  }
  function cardTitle(c) {
    if (c.k === 'batch') return cut(clean(c.b.label), 70);
    if (c.k === 'tk') return cut(clean(c.t.title || c.t.action || c.t.id), 96);
    if (c.a && c.a.kind === 'application') return cut(clean(c.a.to || idName(c.a) || c.a.label), 80);
    if (isTpl(c.a)) { var sj = clean(c.a.subject), tn = sj && !/[{}]/.test(sj) ? sj : String(c.a.template_id || c.a.id || '').replace(/^tpl-(t\d+-)?/i, '').replace(/[-_]+/g, ' '); return cut(tn.charAt(0).toUpperCase() + tn.slice(1), 80); }
    return whoOf(c.a) || kName(c.a);
  }
  function cardSub(c) {
    if (c.k === 'batch') return tf('batchS', { n: c.b.L.length });
    if (c.k === 'tk') { var pn = c.t.project_id ? pName(c.t.project_id) : ''; return (pn ? tf('taskSP', { p: pn }) : t('taskS')) + (c.t.due ? ', ' + tf('dueW', { d: when(c.t.due) }) : ''); }
    if (c.k === 'design') return tf('designS', { n: (Array.isArray(c.a.options) ? c.a.options : []).length || 2 });
    if (c.k === 'rep') return t('repS');
    if (c.k === 'hand') return t('handS');
    if (isTpl(c.a)) return t('tplS');
    var pn2 = pName(c.a.product); return pn2 ? tf('draftFor', { k: kName(c.a), p: pn2 }) : kName(c.a);
  }
  function cid(c) { return String(c.k === 'batch' ? c.id : c.a ? c.a.id : c.t ? c.t.id : c.id); }
  function needRow(c, place) {
    var id = cid(c), ok = 'k' + place + ':' + c.k + ':' + id, op = !!S.open[ok], pid = 'nx-' + place + '-' + id.replace(/[^a-z0-9_-]/gi, '');
    var prim = '';
    if (c.k === 'ap') { var hard = lintOf(c.a).hard, hk = 'hb-' + id; prim = '<button type="button" class="b go' + (hard && armed(hk) ? ' arm' : '') + '" data-x="ok" data-id="' + esc(id) + '">' + esc(hard && armed(hk) ? t('sendAnyway') : t('approve')) + '</button>'; }
    else if (c.k === 'batch') prim = '<button type="button" class="b go" data-x="okall" data-id="' + esc(c.b.k) + '">' + esc(tf('okAll', { n: c.b.L.length })) + '</button>';
    else if (c.k === 'tk') prim = '<button type="button" class="b go" data-x="done" data-id="' + esc(id) + '">' + esc(t('doneB')) + '</button>';
    else if (c.k === 'hand') prim = '<button type="button" class="b go' + (armed('hs-' + id) ? ' arm' : '') + '" data-x="hsent" data-id="' + esc(id) + '">' + esc(armed('hs-' + id) ? t('iSentAgain') : t('iSent')) + '</button>';
    else if (c.k === 'design') prim = '<button type="button" class="b go" data-x="exp" data-id="' + esc(ok) + '" aria-expanded="' + op + '">' + esc(t('choose')) + '</button>';
    else if (c.k === 'rep') prim = '<button type="button" class="b go" data-x="exp" data-id="' + esc(ok) + '" aria-expanded="' + op + '">' + esc(t('logReply')) + '</button>';
    var h = '<li class="nd' + (op ? ' op' : '') + '"><div class="ndh"><button type="button" class="ndt" data-x="exp" data-id="' + esc(ok) + '" aria-expanded="' + op + '" aria-controls="' + pid + '"><b dir="auto">' + esc(cardTitle(c)) + '</b><small dir="auto">' + esc(cardSub(c)) + '</small></button>' + prim + '</div>';
    if (op) h += '<div class="ndb" id="' + pid + '">' + needBody(c, id) + '</div>';
    return h + '</li>';
  }
  function needBody(c, id) {
    var a = c.a, h = '';
    if (c.k === 'tk') { var k = c.t, tx = clean(k.action || k.why || ''), lk = link(k.link);
      if (tx) h += '<p class="tx" dir="auto">' + esc(cut(tx, 600)) + '</p>';
      if (lk) h += '<p><a class="lk" href="' + esc(lk) + '"' + (inApp(lk) ? '' : ' target="_blank" rel="noopener"') + '>' + esc(clean(k.link_text) || t('openLink')) + '</a></p>';
      return h || '<p class="tx">' + esc(cardTitle(c)) + '</p>'; }
    if (c.k === 'batch') { var f0 = c.b.L[0];
      h += '<p class="meta" dir="auto">' + esc(c.b.L.slice(0, 6).map(function (x) { return whoOf(x); }).join(', ') + (c.b.L.length > 6 ? ' +' + (c.b.L.length - 6) : '')) + '</p>';
      if (f0) h += '<pre class="txt" dir="auto">' + esc(textOf(f0)) + '</pre>';
      return h + '<div class="acts"><button type="button" class="b q' + (armed('sa-' + c.b.k) ? ' arm' : '') + '" data-x="skipall" data-id="' + esc(c.b.k) + '">' + esc(armed('sa-' + c.b.k) ? t('skipAgain') : t('skipAll')) + '</button></div>'; }
    if (c.k === 'design') { var O = (Array.isArray(a.options) ? a.options : []).filter(function (o) { return o && o.key != null && o.name; }).slice(0, 6);
      return '<ul class="opts">' + O.map(function (o) { var im = link(o.image); return '<li>' + (im ? '<img src="' + esc(im) + '" alt="" loading="lazy">' : '') + '<span dir="auto">' + esc(cut(clean(o.name), 60)) + '</span><button type="button" class="b sm" data-x="pick" data-id="' + esc(id) + '" data-w="' + esc(o.key) + '">' + esc(t('pick')) + '</button></li>'; }).join('') + '</ul>'
        + '<div class="acts"><button type="button" class="b q' + (armed('sk-' + id) ? ' arm' : '') + '" data-x="skip" data-id="' + esc(id) + '">' + esc(armed('sk-' + id) ? t('skipAgain') : t('skip')) + '</button></div>'; }
    if (c.k === 'rep') { var cur = outcomeOf(a);
      return '<p class="meta" dir="auto">' + esc(cut(clean(a.channel || a.subject || ''), 120)) + '</p><div class="acts wrap">' + ['call', 'proposal', 'won', 'lost'].map(function (w) {
        return '<button type="button" class="b q" data-x="oc" data-id="' + esc(id) + '" data-w="' + w + '" aria-pressed="' + (cur === w) + '">' + esc(t('oc_' + w)) + '</button>'; }).join('') + '</div>'; }
    /* drafts, templates, by-hand sends */
    var fl = lintOf(a);
    if (a.subject) h += '<p class="meta"><b>' + esc(t('subjW')) + '</b> <bdi>' + esc(clean(a.subject)) + '</bdi></p>';
    var dest = addrOf(a);
    if (dest) h += '<p class="meta"><b>' + esc(t('toW')) + '</b> <bdi dir="ltr">' + esc(dest) + '</bdi></p>';
    if (fl.flags && fl.flags.length && fl.hard) h += '<p class="warn">' + esc(t('hardW')) + ' ' + esc(fl.flags.slice(0, 3).map(function (x) { return clean(x && x.msg || x); }).join('; ')) + '</p>';
    if (S.edit === id) return h + '<label class="sr" for="j4ed">' + esc(t('edit')) + '</label><textarea id="j4ed" class="ed" data-ed="1" dir="auto" rows="8">' + esc(S.editTx) + '</textarea>'
      + '<div class="acts"><button type="button" class="b go" data-x="edsave" data-id="' + esc(id) + '">' + esc(t('save')) + '</button><button type="button" class="b q" data-x="edx" data-id="' + esc(id) + '">' + esc(t('cancel')) + '</button></div>';
    h += '<pre class="txt" dir="auto">' + esc(textOf(a)) + '</pre>';
    if (c.k === 'hand') { var hl = link(a.link);
      return h + '<div class="acts wrap"><button type="button" class="b q" data-x="copy" data-id="' + esc(a.id) + '">' + esc(t('copy')) + '</button>' + (hl ? '<a class="b q" href="' + esc(hl) + '" target="_blank" rel="noopener">' + esc(t('openLink')) + '</a>' : '') + '</div>'; }
    return h + '<div class="acts"><button type="button" class="b q" data-x="ed" data-id="' + esc(id) + '">' + esc(t('edit')) + '</button><button type="button" class="b q' + (armed('sk-' + id) ? ' arm' : '') + '" data-x="skip" data-id="' + esc(id) + '">' + esc(armed('sk-' + id) ? t('skipAgain') : t('skip')) + '</button></div>';
  }

  /* ---------- today's numbers (Israel day); null when the rows are not loaded, so a zero is always a real zero ---------- */
  function todayStats() {
    var A = aps(); if (!A.length && !on()) return null;
    var td = tdKey(), s = { e: 0, a: 0, l: 0, p: 0, m: 0 }, rep = 0, no = 0, calls = 0, callAp = {};
    A.forEach(function (a) {
      if (a.status === 'sent' && !isTpl(a)) { var v = pd(a.sent_at); if (!isNaN(v) && dayKey(v) === td) s[kindOf(a)]++; }
      var o = outcomeOf(a), r = pd(a.replied_at);
      if (a.replied_at && !NOISE[o] && !isNaN(r) && dayKey(r) === td) { rep++; if (NO[o] || STOPO[o]) no++; }
      var oa = pd(a.outcome_at), ow = !isNaN(oa) ? oa : r;
      if ((o === 'call' || o === 'interview') && !isNaN(ow) && dayKey(ow) === td) { calls++; callAp[a.id] = 1; }
    });
    deals().forEach(function (d) { var v = pd(d.updated_at); if ((d.stage === 'demo_booked') && !isNaN(v) && dayKey(v) === td && !callAp[d.approval_id]) calls++; });
    return { s: s, rep: rep, no: no, calls: calls };
  }
  function listJoin(L) { if (L.length < 2) return L.join(''); return L.slice(0, -1).join(', ') + (he() ? ' ו' : ' and ') + L[L.length - 1]; }
  function statusBlock() {
    var m = money(), bk = m && m.booked_ils != null && !isNaN(Number(m.booked_ils)) ? Number(m.booked_ils) : null, st = todayStats(), h = '';
    if (bk != null) { var pc = Math.max(0, Math.min(100, bk / GOAL * 100));
      h += '<p class="mon">' + tf('moneyS', { a: '<b>' + esc(ils(bk)) + '</b>', b: esc(ils(GOAL)) }) + '</p><div class="bar" role="progressbar" aria-label="' + esc(tf('moneyS', { a: ils(bk), b: ils(GOAL) })) + '" aria-valuemin="0" aria-valuemax="' + GOAL + '" aria-valuenow="' + Math.round(bk) + '"><i style="width:' + Math.max(pc, bk > 0 ? 0.8 : 0).toFixed(2) + '%"></i></div>'; }
    if (st) {
      var parts = ['e', 'a', 'l', 'p', 'm'].filter(function (k) { return st.s[k]; }).map(function (k) { return st.s[k] + ' ' + kWord(k, st.s[k]); });
      var s1 = parts.length ? tf('sentS', { l: listJoin(parts) }) : t('sentNone');
      var s2 = tf('gotS', { n: st.rep, r: kWord('r', st.rep) }) + (st.no ? ' (' + (st.no === st.rep ? t('allNo') : tf('someNo', { n: st.no })) + ')' : '');
      var s3 = tf('bookedS', { n: st.calls, c: kWord('c', st.calls) });
      h += '<p class="day" dir="auto">' + esc(s1 + ', ' + s2 + ', ' + s3 + '.') + '</p>';
    }
    if (bk != null && reportOn()) { var td0 = tdKey(), inn0 = 0; (Array.isArray(m.payments) ? m.payments : []).forEach(function (p) { if (p && String(p.date || '').slice(0, 10) === td0 && isFinite(Number(p.ils))) inn0 += Number(p.ils); });
      h += '<p class="gl" dir="auto">' + esc((inn0 ? tf('goalIn', { n: ils(inn0) }) : t('goalNone')) + ' ' + tf('goalPc', { p: (bk / GOAL * 100).toFixed(1) })) + '</p>'; }
    return h ? '<section class="stat" aria-label="' + esc(t('today')) + '">' + h + '</section>' : '';
  }

  /* ---------- done today: plain lines from sent items, finished tasks, deals that moved, and team runs that moved something ---------- */
  var SKIP_ARM = { 'focus run': 1, 'mac sender': 1, 'email sender': 1, 'main chat send': 1, 'sender (mac)': 1, 'health watchdog': 1, 'inbox watcher': 1, 'task replies': 1 };
  function routineName(arm) { var R = safe(function () { return J().routines.list(); }, []) || []; var a = String(arm || '').toLowerCase(); for (var i = 0; i < R.length; i++) if (String(R[i].arm || '').toLowerCase() === a) return clean(R[i].name); return ''; }
  var INTERNAL = /\b(arms?|routines?|lanes?|runs?|schedules?|commits?|RLS|migrations?|trig_\w*|cron|verifier)\b/i;
  function runLine(r) {
    var raw = String(r.summary || '').replace(/^[^\p{L}\p{N}\u20AA$(\[]+/u, ''); if (!raw) return '';
    var segs = raw.split(/\s+\u00B7\s+|;\s*/).map(function (x) { return clean(x); }).filter(function (x) { return x && !/^[a-z][a-z\s\/-]* 0\b/i.test(x) && !/^0\s/.test(x) && !/\b0\s*(new|sent|replies)\b/i.test(x); });
    var tx = segs.slice(0, 2).join(', '), m1 = /^(.*?[.!?])(\s|$)/.exec(tx); if (m1) tx = m1[1].replace(/\.$/, '');
    var cp = /^([^:]{12,60}):\s/.exec(tx); if (cp && cp[1].split(/\s+/).length >= 3) tx = cp[1];
    tx = tx.replace(/\s*\([^)]{40,}\)/, ''); if (!tx || INTERNAL.test(tx)) return '';
    tx = tx.charAt(0).toUpperCase() + tx.slice(1);
    var nm = routineName(r.arm); return cut((nm ? nm + ': ' : '') + tx, 92);
  }
  function sentLines(L, withTime) { /* named people one by one; unnamed ones grouped per project and kind */
    var out = [], G = {};
    L.forEach(function (a) {
      var k = kindOf(a), nm = clean(a.to || ''), v = pd(a.sent_at);
      if (nm) { var w = cut(nm, 56), key = /^reply/i.test(String(a.label || '')) ? 'replyTo' : k === 'a' ? 'applied' : k === 'p' ? 'posted' : k === 'e' ? 'sentTo' : 'msgTo'; out.push({ t: v, s: 2, x: tf(key, { w: w }), p: a.product }); return; }
      var g = (a.product || '') + '|' + k + '|' + (isNaN(v) ? '' : dayKey(v)); (G[g] = G[g] || { n: 0, t: 0, k: k, p: a.product }).n++; if (v > G[g].t) G[g].t = v;
    });
    Object.keys(G).forEach(function (g) { var o = G[g], pn = pName(o.p); out.push({ t: o.t, s: 2.5, x: pn ? tf('sentGroup', { n: o.n, k: kWord(o.k, o.n), p: pn }) : o.n + ' ' + kWord(o.k, o.n), p: o.p }); });
    return out;
  }
  function doneItems(fromTs, toTs, pid) {
    var inW = function (v) { return !isNaN(v) && v >= fromTs && v <= toTs; }, D = [];
    deals().forEach(function (d) { var v = pd(d.updated_at), si = DSTG.indexOf(d.stage); if (si >= 1 && inW(v) && (!pid || d.product === pid)) D.push({ t: v, s: 1, x: tf('dealMoved', { w: dealWho(d), s: t('d_' + d.stage) }) }); });
    D = D.concat(sentLines(aps().filter(function (a) { return a.status === 'sent' && !isTpl(a) && inW(pd(a.sent_at)) && (!pid || a.product === pid); })));
    tasksAll().forEach(function (k) { var v = pd(k.done_at); if (k.status === 'done' && inW(v) && (!pid || k.project_id === pid)) D.push({ t: v, s: 3, x: tf('doneTask', { t: cut(clean(k.title || k.action || k.id).replace(/^\s*(done|finished|בוצע|הושלם)\s*[:\-–]\s*/i, ''), 160) }) }); });
    var seen = {}; (safe(function () { return J().runs.list(); }, []) || []).forEach(function (r) {
      var v = pd(r.ended || r.started), arm = String(r.arm || '').toLowerCase(); if (!inW(v) || r.status === 'failed' || r.status === 'nothing' || SKIP_ARM[arm]) return;
      if (pid && r.project !== pid && (r.projects || []).indexOf(pid) < 0) return;
      var good = Number(r.items_sent) > 0 || r.moved === true || /^\s*\u{1F7E2}/u.test(String(r.summary || '')) || arm === 'main chat'; if (!good) return;
      var ln = runLine(r); if (!ln || seen[ln]) return; seen[ln] = 1; D.push({ t: v, s: 4, x: ln });
    });
    return D.sort(function (a, b) { return a.s - b.s || b.t - a.t; });
  }
  function dayStart() { var n = Date.now(), p = il(n); return n - (p.h * 60 + p.m) * 6e4 - (new Date(n).getSeconds() * 1000); }
  function doneBlock() {
    var D = doneItems(dayStart(), Date.now() + 6e4), n = D.length, cap = reportOn() ? 3 : 5, show = S.doneAll ? D : D.slice(0, cap);
    var h = '<section class="blk"><div class="hd"><h2>' + esc(t('doneH')) + '</h2>' + '<button type="button" class="lnk" data-x="report">' + esc(reportOn() ? t('todayL') : t('reportL')) + '</button>' + '</div>';
    if (!n) return h + '<p class="empty">' + esc(loaded() ? t('done0') : t('loading')) + '</p></section>';
    h += '<ul class="dl one">' + show.map(function (d) { return '<li>' + ico(IC.check, 'ok') + '<span dir="auto">' + esc(d.x) + '</span></li>'; }).join('') + '</ul>';
    if (n > cap) h += '<button type="button" class="lnk" data-x="doneall" aria-expanded="' + S.doneAll + '">' + esc(S.doneAll ? t('less') : tf('doneMore', { n: n - cap })) + '</button>';
    return h + '</section>';
  }
  function needsBlock(L) {
    var h = '<section class="blk need"><h2>' + esc(t('needs')) + '</h2>';
    if (!L.length) return h + '<p class="empty calm">' + esc(loaded() ? t('needs0') : t('loading')) + '</p></section>';
    var show = S.needAll ? L : L.slice(0, 3);
    h += '<ul class="nl">' + show.map(function (c) { return needRow(c, 't'); }).join('') + '</ul>';
    if (L.length > 3) h += '<button type="button" class="lnk" data-x="needall" aria-expanded="' + S.needAll + '">' + esc(S.needAll ? t('less') : tf('doneMore', { n: L.length - 3 })) + '</button>';
    return h + '</section>';
  }

  /* ---------- tonight: enabled routines with a run between now and 08:00 tomorrow (Israel), parsed from their schedule text ---------- */
  function sched(s) {
    s = String(s || ''); var o = { days: null, times: [], hourly: null, every: null };
    var dm = s.match(/\b(Sun|Mon|Tue|Wed|Thu|Fri|Sat)\b(\s*[–-]\s*\b(Sun|Mon|Tue|Wed|Thu|Fri|Sat)\b)?/g);
    if (dm && !/\bdaily\b|every day|24\/7/i.test(s)) { o.days = {}; dm.forEach(function (x) { var p = x.split(/\s*[–-]\s*/), a = WD[p[0]], b = p[1] != null ? WD[p[1]] : a; for (var i = a; ; i = (i + 1) % 7) { o.days[i] = 1; if (i === b) break; } }); }
    var hr = /hourly at :(\d\d)(?:,\s*(\d\d):\d\d\s*[–-]\s*(\d\d):\d\d)?|every hour at :(\d\d)/i.exec(s);
    if (hr) { var mi = +(hr[1] || hr[4]); o.hourly = { m: mi, from: hr[2] != null ? +hr[2] : 0, to: hr[3] != null ? +hr[3] : 23 }; return o; }
    var ev = /every (\d+)\s*h/i.exec(s); if (ev) { o.every = +ev[1]; return o; }
    var re = /(before\s+)?\b(\d{1,2}):(\d\d)\b/g, m; while ((m = re.exec(s))) { if (!m[1]) o.times.push(+m[2] * 60 + +m[3]); }
    return o;
  }
  function tonight() {
    var now = Date.now(), p = il(now), nm = p.h * 60 + p.m, wd = p.wd, END = 8 * 60, out = [];
    (safe(function () { return J().routines.list(); }, []) || []).forEach(function (r) {
      if (!r.enabled) return; var sc = sched(r.schedule), hits = [];
      var dayOk = function (d) { return !sc.days || sc.days[d]; };
      if (sc.every) { hits.push({ m: nm + 1, lbl: tf('everyN', { n: sc.every }) }); }
      else if (sc.hourly) { var last = -1; for (var h = sc.hourly.from; h <= sc.hourly.to; h++) { var mm = h * 60 + sc.hourly.m; if (mm > nm && dayOk(wd)) last = mm; } if (last > -1) hits.push({ m: nm + 2, lbl: t('hourly'), s: tf('untilW', { h: String(Math.floor(last / 60)).padStart(2, '0') + ':' + String(last % 60).padStart(2, '0') }) }); }
      else sc.times.forEach(function (tm) { if (tm > nm && dayOk(wd)) hits.push({ m: tm }); else if (tm < END && dayOk((wd + 1) % 7)) hits.push({ m: tm + 1440 }); });
      if (!hits.length) return; hits.sort(function (a, b) { return a.m - b.m; });
      var h0 = hits[0], hh = h0.lbl || (String(Math.floor(h0.m % 1440 / 60)).padStart(2, '0') + ':' + String(h0.m % 60).padStart(2, '0'));
      out.push({ m: h0.m, x: clean(r.name), w: h0.s || '', inl: 1, at: hh });
    });
    var tm = addDay(tdKey(), 1);
    tasksAll().forEach(function (k) { if (tkOpen(k) && !mine(k.owner) && String(k.due || '').slice(0, 10) === tm) out.push({ m: 2000, x: cut(clean(k.title || k.id), 90), w: k.project_id ? pName(k.project_id) : '', at: t('teamW') }); });
    return out.sort(function (a, b) { return a.m - b.m; });
  }
  /* ---------- tomorrow: the three moves closest to money, each with who and when ---------- */
  function tomorrowPlan() {
    var L = [], endTm = Date.parse(addDay(tdKey(), 2) + 'T00:00:00+02:00');
    deals().filter(dealOpen).forEach(function (d) { var v = pd(d.next_due_at); if (isNaN(v) || v > endTm) return; var st = dealStep(d);
      L.push({ s: 0 - DSTG.indexOf(d.stage) / 10, n: dealWho(d), x: cut(st || t('d_' + d.stage), 80), w: /\bDave\b/.test(st) ? t('you') : t('team'), d: when(d.next_due_at) }); });
    var x = X(), G = x ? safe(function () { return x.goingOut(); }, []) || [] : [], E = G.filter(function (a) { return kindOf(a) === 'e'; }).length;
    if (E) { var snd = (safe(function () { return J().routines.list(); }, []) || []).filter(function (r) { return r.enabled && /\bsend/i.test(String(r.name || '') + ' ' + String(r.arm || '')); }), tm = '';
      var twd = (il(Date.now()).wd + 1) % 7;
      snd.forEach(function (r) { var sc = sched(r.schedule); if (sc.days && !sc.days[twd]) return; sc.times.sort(function (a, b) { return a - b; }); if (sc.times.length && (!tm || sc.times[0] < tm)) tm = sc.times[0]; });
      L.push({ s: 1, x: (he() ? 'לשלוח ' : 'Send ') + E + ' ' + kWord('e', E) + (he() ? ' שאושרו' : ' you approved'), w: t('team'), d: tm ? tf('atW', { d: t('tomorrowW'), h: String(Math.floor(tm / 60)).padStart(2, '0') + ':' + String(tm % 60).padStart(2, '0') }) : '' }); }
    var D = deck(), first = D[0]; if (first) L.push({ s: 2, x: first.k === 'tk' ? cardTitle(first) : tf('planOk', { w: cardTitle(first) }), w: t('you'), d: first.k === 'tk' && first.t.due ? when(first.t.due) : '' });
    tasksAll().filter(function (k) { return tkOpen(k) && !mine(k.owner) && k.sev === 'r' && (!k.due || pd(String(k.due).slice(0, 10) + 'T12:00:00+02:00') <= endTm); }).slice(0, 3).forEach(function (k, i) { L.push({ s: 3 + i / 10, x: cut(clean(k.title), 80), w: t('team'), d: k.due ? when(k.due) : '' }); });
    return L.sort(function (a, b) { return a.s - b.s; }).slice(0, 3);
  }
  function reportBlocks() {
    var h = '<section class="blk"><h2>' + esc(t('tonight')) + '</h2>', N = tonight();
    h += N.length ? '<ul class="tl">' + (S.tonAll ? N : N.slice(0, 3)).map(function (r) { return '<li><span class="tm">' + esc(r.at) + '</span><span class="tt"><b dir="auto">' + esc(r.x) + '</b>' + (r.w ? '<small dir="auto">' + esc(cut(r.w, 110)) + '</small>' : '') + '</span></li>'; }).join('') + '</ul>' + (N.length > 3 ? '<button type="button" class="lnk" data-x="tonall" aria-expanded="' + !!S.tonAll + '">' + esc(S.tonAll ? t('less') : tf('doneMore', { n: N.length - 3 })) + '</button>' : '')
      : '<p class="empty">' + esc(loaded() ? t('tonight0') : t('loading')) + '</p>';
    h += '</section><section class="blk"><h2>' + esc(t('tomorrow')) + '</h2>';
    var P = tomorrowPlan();
    h += P.length ? '<ul class="pl">' + P.map(function (p) { return '<li><b dir="auto">' + (p.n ? '<bdi>' + esc(p.n) + '</bdi>: ' : '') + esc(p.x) + '</b><small dir="auto">' + esc(p.w + (p.d ? ', ' + p.d : '')) + '</small></li>'; }).join('') + '</ul>' : '<p class="empty">' + esc(loaded() ? t('tomorrow0') : t('loading')) + '</p>';
    h += '</section>';
    return h;
  }
  function reportOn() { var td = tdKey(); if (S.reportDay !== td) { S.report = null; S.reportDay = td; } return S.report != null ? S.report : il(Date.now()).h >= 17; }

  /* ---------- screens ---------- */
  function vToday() {
    pull();
    var rep = reportOn(), L = deck(), h = '<p class="lead">' + esc(t(rep ? 'reportLead' : 'todayLead')) + '</p>';
    if (failed()) h += '<button type="button" class="fail" data-x="retry">' + esc(t('retry')) + '</button>';
    h += statusBlock();
    h += needsBlock(L) + doneBlock();
    if (rep) h += reportBlocks();
    return '<h1 class="sr">' + esc(rep ? t('reportL') : t('today')) + '</h1>' + h;
  }
  function stageLine(p, full) {
    var l = pLife(p); if (l == null) return '';
    var nm = t('st' + l), lab = tf('stageOf', { n: l + 1, s: nm });
    return '<div class="sl' + (full ? ' full' : '') + '" role="img" aria-label="' + esc(lab) + '"><span class="dots">' + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return '<i class="' + (i < l ? 'p' : i === l ? 'c' : '') + '"></i>'; }).join('') + '</span>'
      + (full ? '<span class="labs" aria-hidden="true">' + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return '<em' + (i === l ? ' class="c"' : '') + '>' + esc(t('st' + i)) + '</em>'; }).join('') + '</span>' : '<span class="sn" aria-hidden="true">' + esc(nm) + '</span>') + '</div>';
  }
  function pNextAll(p) {
    var C = [];
    deals().filter(function (d) { return dealOpen(d) && d.product === p.id; }).forEach(function (d) { var st = dealStep(d); if (!st) return; C.push({ s: 0, g: 0, due: pd(d.next_due_at), n: dealWho(d), x: st, w: /\bDave\b/.test(st) ? t('you') : t('team'), d: when(d.next_due_at) }); });
    var dT = 0; deals().forEach(function (d) { var v = pd(d.updated_at); if (dealOpen(d) && d.product === p.id && dealStep(d) && v > dT) dT = v; });
    tasksAll().filter(function (k) { return tkOpen(k) && k.project_id === p.id; }).forEach(function (k) { var tv = pd(k.updated_at || k.created_at), dd = k.due ? pd(/^\d{4}-\d\d-\d\d$/.test(String(k.due)) ? k.due + 'T12:00:00+02:00' : k.due) : NaN;
      C.push({ s: (mine(k.owner) ? 1 : 2) + (k.sev === 'r' ? 0 : k.sev === 'o' ? 0.3 : 0.6), g: dT && !(tv > dT) ? 1 : 0, due: dd, x: clean(k.title || k.action || k.id), w: who(k.owner), d: k.due ? when(k.due) : '' }); });
    C.sort(function (a, b) { var ad = !isNaN(a.due), bd = !isNaN(b.due); return (a.g - b.g) || (bd - ad) || (ad && bd ? a.due - b.due : 0) || a.s - b.s; });
    if (!C.length && !nothing(p.next)) C.push({ s: 9, x: clean(p.next), w: t('team'), d: '' });
    return C;
  }
  function cap1(s) { s = String(s || ''); return he() ? s : s.charAt(0).toUpperCase() + s.slice(1); }
  function whoWhen(n) { return cap1(n.w) + (n.d ? ', ' + n.d : ''); }
  function nextText(n, k) { return n ? tf('nextL', { s: cut((n.n ? '\u2068' + n.n + '\u2069: ' : '') + n.x, k || 84) }) + tf('withW', { w: n.w }) + (n.d ? tf('whenW', { d: n.d }) : '') : ''; }
  function pLogo(p) { var lg = logo(p); return lg ? '<img class="lg" src="' + esc(lg) + '" alt="" width="36" height="36">' : '<span class="lg tx" aria-hidden="true">' + esc(initial(p)) + '</span>'; }
  function pRow(p) {
    var n = pNextAll(p)[0];
    return '<li><button type="button" class="pr" data-x="pj" data-id="' + esc(p.id) + '">' + pLogo(p) + '<span class="pt"><b dir="auto">' + esc(clean(p.name)) + '</b>' + stageLine(p, false)
      + (n ? '<small class="nx" dir="auto">' + esc(tf('nextL', { s: (n.n ? '\u2068' + n.n + '\u2069: ' : '') + n.x })) + '</small><small class="nw" dir="auto">' + esc(whoWhen(n)) + '</small>' : '') + '</span>' + ico(IC.chev, 'chev flip') + '</button></li>';
  }
  function vProjects() {
    var P = projAll().sort(pOrd), live = P.filter(pLive), rest = P.filter(function (p) { return !pLive(p) && pState(p) !== 'stopped' && pState(p) !== 'done'; });
    var h = '<h1 class="sr">' + esc(t('projects')) + '</h1><p class="lead">' + esc(t('projLead')) + '</p>';
    if (!P.length) return h + (failed() ? '<button type="button" class="fail" data-x="retry">' + esc(t('retry')) + '</button>' : '<p class="empty">' + esc(t('loading')) + '</p>');
    h += '<ul class="pls">' + live.map(pRow).join('') + '</ul>';
    if (rest.length) { h += '<button type="button" class="lnk" data-x="paused" aria-expanded="' + S.paused + '">' + esc(S.paused ? t('hidePaused') : tf('showPaused', { n: rest.length })) + '</button>';
      if (S.paused) h += '<h2 class="sub">' + esc(t('pausedH')) + '</h2><ul class="pls quiet">' + rest.map(pRow).join('') + '</ul>'; }
    return h;
  }
  function vProject() {
    var p = projById(S.pj); if (!p) return '<p class="empty">' + esc(loaded() ? t('pjGone') : t('loading')) + '</p>';
    var h = '<h1 class="pjh">' + pLogo(p) + '<span dir="auto">' + esc(clean(p.name)) + '</span></h1><p class="lead">' + esc(t('pjLead')) + '</p>';
    var l = pLife(p), nowS = (/^(.*?[.!?])(\s|$)/.exec(clean(p.now)) || [0, clean(p.now)])[1];
    h += '<section class="blk"><h2>' + esc(t('whereH')) + '</h2>' + stageLine(p, true) + (nowS ? '<p class="now" dir="auto">' + esc(cut(nowS, 200)) + '</p>' : '') + '</section>';
    var D = doneItems(Date.now() - 14 * 864e5, Date.now() + 6e4, p.id).sort(function (a, b) { return b.t - a.t; }).slice(0, 3);
    h += '<section class="blk"><h2>' + esc(t('latelyH')) + '</h2>' + (D.length ? '<ul class="dl">' + D.map(function (d) { return '<li>' + ico(IC.check, 'ok') + '<span dir="auto">' + esc(d.x) + '</span><small>' + esc(dshort(d.t)) + '</small></li>'; }).join('') + '</ul>' : '<p class="empty">' + esc(t('lately0')) + '</p>') + '</section>';
    var N = pNextAll(p).slice(0, 3);
    h += '<section class="blk"><h2>' + esc(t('nextH')) + '</h2>' + (N.length ? '<ul class="pl">' + N.map(function (n) { return '<li class="nx2"><b dir="auto">' + (n.n ? '<bdi>' + esc(n.n) + '</bdi>: ' : '') + esc(n.x) + '</b><small dir="auto">' + esc(whoWhen(n)) + '</small></li>'; }).join('') + '</ul>' : '<p class="empty">' + esc(t('next0')) + '</p>') + '</section>';
    var B = [], O = {}; tasksAll().forEach(function (k) { if (tkOpen(k)) O[k.id] = k; });
    if (!nothing(p.you)) B.push(tf('waitsYou', { t: cut(clean(p.you), 140) }));
    (Array.isArray(p.blocked_by) ? p.blocked_by : []).forEach(function (b) { if (O[b]) B.push(cut(clean(O[b].title), 100) + ' (' + who(O[b].owner) + ')'); });
    tasksAll().forEach(function (k) { if (tkOpen(k) && k.project_id === p.id && Array.isArray(k.blocked_by)) k.blocked_by.forEach(function (b) { if (O[b]) B.push(tf('waitsTask', { a: cut(clean(k.title), 60), b: cut(clean(O[b].title), 60) })); }); });
    if (B.length) h += '<section class="blk"><h2>' + esc(t('blockedH')) + '</h2><ul class="bl">' + B.slice(0, 3).map(function (b) { return '<li dir="auto">' + esc(b) + '</li>'; }).join('') + '</ul></section>';
    var M = deals().filter(function (d) { return d.product === p.id && d.stage !== 'lost'; });
    if (M.length) h += '<section class="blk"><h2>' + esc(t('moneyH')) + '</h2><ul class="pl">' + M.slice(0, 4).map(function (d) { return '<li><b dir="auto">' + esc(dealWho(d) + ': ' + t('d_' + d.stage)) + '</b>' + (d.next_due_at ? '<small dir="auto">' + esc(cut(dealStep(d), 100) + ', ' + when(d.next_due_at)) + '</small>' : '') + '</li>'; }).join('') + '</ul></section>';
    return h;
  }
  /* ---------- inbox: one newest-first list ---------- */
  function lastReply(m) { var L = String(m.reply || '').split('\n').map(function (l) { return clean(l.replace(/^\s*\d{1,2}:\d\d\s*[—–-]\s*/, '')); }).filter(Boolean); var real = L.filter(function (l) { return !/^got it\W+the team picks this up/i.test(l); }); return { last: (real.length ? real : L).slice(-1)[0] || '', all: real.length ? real : L }; }
  function inboxItems() {
    var I = [], now = Date.now(), wk = now - 7 * 864e5;
    deck().forEach(function (c) { if (c.k === 'tk') return; var a = c.a || (c.b && c.b.L[0]) || {}; I.push({ k: 'ok', t: pd(a.created || a.updated_at) || 0, c: c, pin: S.fa && String(a.id) === String(S.fa) }); });
    var NOL = [], STL = [];
    aps().forEach(function (a) { var v = pd(a.replied_at), o = outcomeOf(a); if (!a.replied_at || isNaN(v) || v < wk || NOISE[o]) return;
      if (NO[o]) { NOL.push({ t: v, w: clean(String(a.to || idName(a)).split(/\s+·\s+|,\s/)[0]) }); return; }
      if (STOPO[o]) { STL.push({ t: v, w: clean(String(a.to || '').split(/\s+·\s+|,\s/).pop()) }); return; }
      I.push({ k: 'rep', t: v, a: a }); });
    if (NOL.length) I.push({ k: 'fold', t: Math.max.apply(null, NOL.map(function (x) { return x.t; })), x: tf('noFold', { n: NOL.length, w: cut(NOL.sort(function (a, b) { return b.t - a.t; }).map(function (x) { return x.w; }).join(', '), 70) }) });
    if (STL.length) I.push({ k: 'fold', t: Math.max.apply(null, STL.map(function (x) { return x.t; })), x: tf('stopFold', { n: STL.length, w: cut(STL.map(function (x) { return x.w; }).join(', '), 100) }) });
    (safe(function () { return J().inbox.list(60); }, []) || []).forEach(function (m) { var r = lastReply(m), v = pd(m.updated_at) || pd(m.at); if (isNaN(v) || v < now - 14 * 864e5) return;
      I.push({ k: r.last ? 'ans' : 'wait', t: v, m: m, r: r }); });
    return I.sort(function (a, b) { return (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.t - a.t; });
  }
  function inboxRow(it) {
    if (it.k === 'ok') return needRow(it.c, 'i').replace('<li class="nd', '<li class="nd ok');
    var tm = '<time>' + esc(dayKey(it.t) === tdKey() ? hm(it.t) : dshort(it.t)) + '</time>';
    if (it.k === 'fold') return '<li class="ir quiet"><p dir="auto">' + esc(it.x) + '</p>' + tm + '</li>';
    if (it.k === 'rep') { var a = it.a, o = outcomeOf(a), w = cut(clean(a.to || whoOf(a)), 60), ok = 'r:' + a.id, op = !!S.open[ok], dl = deals().filter(function (d) { return d.approval_id === a.id; })[0];
      return '<li class="ir rep"><button type="button" class="ibt" data-x="exp" data-id="' + esc(ok) + '" aria-expanded="' + op + '"><b dir="auto">' + esc('\u2068' + w + '\u2069 ' + t('o_' + o)) + '</b><small dir="auto">' + esc(pName(a.product) || kName(a)) + '</small></button>' + tm
        + (op ? '<div class="ndb">' + (dl && dealStep(dl) ? '<p class="tx" dir="auto">' + esc(dealStep(dl)) + (dl.next_due_at ? ' (' + esc(when(dl.next_due_at)) + ')' : '') + '</p>' : '') + '<p class="meta" dir="auto">' + esc(cut(clean(a.channel || ''), 140)) + '</p></div>' : '') + '</li>'; }
    var m = it.m, about = m.p && m.p !== 'p-general' ? pName(m.p) : '';
    if (it.k === 'wait') return '<li class="ir quiet"><p dir="auto">' + esc(t('pendingMsg')) + (about ? ' ' + esc(tf('aboutW', { p: about })) + '.' : '') + '</p>' + tm + '</li>';
    var ok2 = 'm:' + m.id, op2 = !!S.open[ok2];
    return '<li class="ir ans"><button type="button" class="ibt" data-x="exp" data-id="' + esc(ok2) + '" aria-expanded="' + op2 + '"><b dir="auto">' + esc(cut(it.r.last, op2 ? 400 : 140)) + '</b><small dir="auto">' + esc(t('answerH') + (about ? ', ' + tf('aboutW', { p: about }) : '')) + '</small></button>' + tm
      + (op2 && it.r.all.length > 1 ? '<div class="ndb"><p class="tx" dir="auto">' + esc(it.r.all.slice(0, -1).join('\n')) + '</p></div>' : '') + '</li>';
  }
  function vInbox() {
    pull();
    var I = inboxItems(), h = '<h1 class="sr">' + esc(t('inbox')) + '</h1><p class="lead">' + esc(t('inboxLead')) + '</p>';
    if (failed()) h += '<button type="button" class="fail" data-x="retry">' + esc(t('retry')) + '</button>';
    h += I.length ? '<ul class="il">' + I.slice(0, S.inbN).map(inboxRow).join('') + '</ul>' + (I.length > S.inbN ? '<button type="button" class="lnk" data-x="older">' + esc(t('older')) + '</button>' : '') : '<p class="empty">' + esc(loaded() ? t('inbox0') : t('loading')) + '</p>';
    return h;
  }
  function composer() {
    return '<div class="comp"><label class="sr" for="j4say">' + esc(t('phL')) + '</label><textarea id="j4say" data-say="1" dir="auto" rows="1" placeholder="' + esc(t('ph')) + '">' + esc(S.talk) + '</textarea>'
      + '<button type="button" class="b go snd" data-x="say"' + (String(S.talk).trim() ? '' : ' aria-disabled="true"') + '>' + ico(IC.send, 'flip') + '<span class="sr">' + esc(t('send')) + '</span></button></div>';
  }
  var MORE = [['set', 'm_set', 'cog'], ['talk', 'm_talk', 'chat'], ['agents', 'm_team', 'team'], ['tasks', 'm_tasks', 'list'], ['score', 'm_res', 'chart'], ['asks', 'm_asks', 'ask']];
  function moreSheet() {
    if (!S.more) return '';
    return '<div class="scrim" data-x="morex"></div><div class="more" role="dialog" aria-modal="true" aria-labelledby="j4mh"><div class="mh"><h2 id="j4mh">' + esc(t('more')) + '</h2><button type="button" class="ib" data-x="morex" aria-label="' + esc(t('close')) + '">' + ico(IC.x) + '</button></div><ul>'
      + MORE.map(function (m) { return '<li><button type="button" class="mi" data-x="classic" data-id="' + m[0] + '">' + ico(IC[m[2]]) + '<span><b>' + esc(t(m[1])) + '</b><small>' + esc(t(m[1] + 'P')) + '</small></span></button></li>'; }).join('')
      + '<li><button type="button" class="mi quiet" data-x="ui3">' + ico(IC.old) + '<span><b>' + esc(t('m_classic')) + '</b><small>' + esc(t('m_classicP')) + '</small></span></button></li></ul></div>';
  }
  var TABS = ['today', 'projects', 'inbox'];
  function okCount() { return deck().filter(function (c) { return c.k !== 'tk'; }).length; }
  function nav(cls) {
    var n = okCount();
    return '<nav class="' + cls + '" aria-label="' + esc(t('tabsL')) + '">' + TABS.map(function (k) { var cur = S.tab === k;
      return '<button type="button" class="tb" data-x="tab" data-id="' + k + '"' + (cur ? ' aria-current="page"' : '') + '><span class="ti">' + ico(IC[k]) + (k === 'inbox' && n ? '<em aria-hidden="true">' + (n > 99 ? '99+' : n) + '</em>' : '') + '</span><span class="tl2">' + esc(t(k)) + '</span>' + (k === 'inbox' && n ? '<span class="sr"> (' + n + ')</span>' : '') + '</button>'; }).join('') + '</nav>';
  }
  function topBar() {
    var sub = S.tab === 'projects' && S.pj, title = sub ? '' : S.tab === 'today' ? (reportOn() ? t('reportL') : t('today')) : t(S.tab);
    return '<a class="skip" href="#j4main" data-x="skip">' + esc(t('skip2')) + '</a><header class="top"><div class="tin">'
      + (sub ? '<button type="button" class="bk" data-x="pjx">' + ico(IC.back, 'flip') + '<span>' + esc(t('projects')) + '</span></button>' : '<span class="mk"><img src="brand/j8nix-mark-8-2026-11-17.svg" alt="J8NIX" width="13" height="28"></span><span class="ttl">' + esc(title) + '</span>')
      + nav('hnav') + '<button type="button" class="ib mo" data-x="more" aria-haspopup="dialog" aria-expanded="' + S.more + '" aria-label="' + esc(t('more')) + '">' + ico(IC.more) + '</button></div></header>';
  }

  /* ---------- render (17.6.2 guard: only when the HTML changed; never while typing or while a pointer is down) ---------- */
  function busyTyping() { var a = sr && sr.activeElement; return !!(a && /^(TEXTAREA|INPUT)$/.test(a.tagName)); }
  function render(force) {
    if (!W || S.mode !== '18') return;
    if (!force && (busyTyping() || ptrDown)) { pend = true; return; }
    pend = false;
    var y = window.scrollY, hb = he();
    W.setAttribute('dir', hb ? 'rtl' : 'ltr'); W.setAttribute('lang', hb ? 'he' : 'en'); W.setAttribute('data-tab', S.tab); paint();
    var body = S.tab === 'projects' ? (S.pj ? vProject() : vProjects()) : S.tab === 'inbox' ? vInbox() : vToday();
    var nk = S.tab + '|' + (S.tab === 'projects' ? S.pj : '');
    if (nk !== navKey) { navKey = nk; W.setAttribute('data-fresh', ''); clearTimeout(freshT); freshT = setTimeout(function () { W.removeAttribute('data-fresh'); }, 400); }
    var html = topBar() + '<main class="pg" id="j4main" tabindex="-1"><div class="in">' + body + '</div></main>' + (S.tab === 'inbox' ? composer() : '') + nav('bnav') + moreSheet();
    if (html !== lastHtml) { lastHtml = html; C.innerHTML = html; }
    window.scrollTo(0, y);
    if (S.edit && force === 'edit') { var ta = sr.getElementById('j4ed'); if (ta) try { ta.focus(); } catch (e) {} }
  }
  function soon() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; render(false); }); }
  function go(tab) { S.tab = tab; S.pj = ''; S.edit = null; S.more = false; try { localStorage.setItem('j4:tab', tab); } catch (e) {} render(true); window.scrollTo(0, 0); var m = sr.getElementById('j4main'); if (m) try { m.focus({ preventScroll: true }); } catch (e) {} }
  function say(msg, undo) {
    undoFn = undo || null; var el = sr.getElementById('j4t'); if (!el) return;
    el.setAttribute('dir', he() ? 'rtl' : 'ltr'); el.innerHTML = '<span>' + esc(msg) + '</span>' + (undo ? '<button type="button" data-x="undo">' + esc(t('undo')) + '</button>' : '');
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { var e2 = sr.getElementById('j4t'); if (e2) e2.classList.remove('on'); undoFn = null; }, undo ? 7000 : 4000);
  }
  function fail(e) { render(true); say(t('failT') + (e && (e.message || e.code) ? ' (' + cut(e.message || e.code, 60) + ')' : '')); }
  function faClear(id) { if (S.fa && String(S.fa) === String(id)) { S.fa = ''; try { sessionStorage.removeItem('j8:fa'); } catch (e) {} } }

  /* ---------- 17.x screens behind More: j30 stays loaded; it is shown in place of 18 until "Back to J8NIX 18" ---------- */
  function classic(sp) {
    var k = K(); if (!k || !k.go) { location.href = './?ui=3'; return; }
    S.more = false; S.mode = 'classic'; lastHtml = ''; sync();
    try { history.pushState({ j4: 'classic' }, ''); } catch (e) {}
    try { k.go(sp); } catch (e) {} window.scrollTo(0, 0);
  }
  function back18() { if (S.mode === '18') return; S.mode = '18'; sync(); render(true); window.scrollTo(0, 0); }
  function appShown() { var a = document.getElementById('app'); return !!(a && !a.hidden); }
  function sync() {
    var b = document.body, h = document.documentElement, show = appShown();
    if (S.mode === '18') { b.classList.toggle('j4', show); h.classList.toggle('j4', show); ['j2', 'jx'].forEach(function (c) { if (show && b.classList.contains(c)) b.classList.remove(c); if (show && h.classList.contains(c)) h.classList.remove(c); }); }
    else { b.classList.remove('j4'); h.classList.remove('j4'); if (show) { b.classList.add('j2'); h.classList.add('j2'); b.classList.remove('jx'); h.classList.remove('jx'); } }
    if (backBtn) { backBtn.hidden = !(S.mode === 'classic' && show); backBtn.querySelector('span').textContent = t('back18'); backBtn.setAttribute('dir', he() ? 'rtl' : 'ltr'); }
  }
  function look() { try { var v = localStorage.getItem('j8:look'); return v === 'dark' || v === 'auto' ? v : 'light'; } catch (e) { return 'light'; } }
  function paint() { var l = look(), d = l === 'dark' || (l === 'auto' && !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches)); if (W) W.setAttribute('data-look', d ? 'dark' : 'light'); }

  /* ---------- actions ---------- */
  function batchById(k) { var x = X(); return x ? safe(function () { return x.batches().filter(function (b) { return b.k === k; })[0]; }, null) : null; }
  function act(x, el) {
    var id = el.getAttribute('data-id') || '', j = J();
    if (x === 'noop') return;
    if (x === 'tab') { go(id); return; }
    if (x === 'skip') { var mm = sr.getElementById('j4main'); if (mm) try { mm.focus(); } catch (e) {} return; }
    if (x === 'more') { S.more = !S.more; render(true); var mi = sr.querySelector(S.more ? '.more .mi' : '[data-x="more"]'); if (mi) mi.focus(); return; }
    if (x === 'morex') { S.more = false; render(true); var mb = sr.querySelector('.top [data-x="more"]'); if (mb) mb.focus(); return; }
    if (x === 'classic') { classic(id); return; }
    if (x === 'ui3') { try { localStorage.removeItem('j8:ui'); } catch (e) {} location.href = './?ui=3'; return; }
    if (x === 'exp') { S.open[id] = !S.open[id]; if (!S.open[id] && S.edit) S.edit = null; render(true); var eb = sr.querySelector('[data-x="exp"][data-id="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]'); if (eb) eb.focus(); return; }
    if (x === 'tonall') { S.tonAll = !S.tonAll; render(true); return; }
    if (x === 'doneall') { S.doneAll = !S.doneAll; render(true); return; }
    if (x === 'needall') { S.needAll = !S.needAll; render(true); return; }
    if (x === 'report') { S.report = !reportOn(); S.reportDay = tdKey(); render(true); window.scrollTo(0, 0); return; }
    if (x === 'paused') { S.paused = !S.paused; render(true); return; }
    if (x === 'older') { S.inbN += 20; render(true); return; }
    if (x === 'pj') { S.pj = id; S.tab = 'projects'; render(true); window.scrollTo(0, 0); try { history.pushState({ j4: 'pj' }, ''); } catch (e) {} var m2 = sr.getElementById('j4main'); if (m2) try { m2.focus({ preventScroll: true }); } catch (e) {} return; }
    if (x === 'pjx') { if (history.state && history.state.j4 === 'pj') { history.back(); return; } S.pj = ''; render(true); window.scrollTo(0, 0); return; }
    if (x === 'retry') { if (!j) { location.reload(); return; } var st0 = safe(function () { return j.status(); }, {}) || {}; (st0.org ? j.reload() : j.connect()).then(function () { render(true); }, function () { render(true); }); return; }
    if (x === 'undo') { if (undoFn) { var fn = undoFn; undoFn = null; var te = sr.getElementById('j4t'); if (te) te.classList.remove('on'); fn(); } return; }
    if (x === 'ed') { var ea = apById(id); S.edit = id; S.editTx = ea ? textOf(ea) : ''; render('edit'); return; }
    if (x === 'edx') { S.edit = null; render(true); return; }
    if (x === 'copy') { var ca = apById(id), ct = ca ? textOf(ca) : ''; if (ct) { try { navigator.clipboard.writeText(ct).catch(function () {}); } catch (e) {} } say(t('copied')); return; }
    if (!j || !on()) { say(t('notConn')); return; }
    var back = function (ids, how) { return function () { (how === 'task' ? Promise.all(ids.map(function (i) { return j.tasks.undo(i); })) : Promise.all(ids.map(function (i) { return j.approvals.undo(i); }))).then(function () { ids.forEach(function (i) { delete S.gone[i]; delete S.gone['b:' + i]; }); render(true); say(t('backT')); }, fail); }; };
    if (x === 'ok') {
      var a1 = apById(id); if (!a1) return; if (lintOf(a1).hard) { var hk = 'hb-' + id; if (!armed(hk)) { arm(hk); return; } delete S.arm[hk]; }
      el.disabled = true; j.approvals.approve(id).then(function () { S.gone[id] = 1; faClear(id); render(true); say(t('okT'), back([id])); }, fail); return;
    }
    if (x === 'edsave') {
      var tx = String(S.editTx || '').trim(); if (!tx) return; el.disabled = true;
      j.approvals.edit(id, tx).then(function () { S.edit = null; S.gone[id] = 1; faClear(id); render(true); say(t('editT'), back([id])); }, function (e) { el.disabled = false; fail(e); }); return;
    }
    if (x === 'skip') {
      var sk = 'sk-' + id; if (!armed(sk)) { arm(sk); return; } delete S.arm[sk]; el.disabled = true;
      j.approvals.kill(id).then(function () { S.gone[id] = 1; faClear(id); render(true); say(t('skipT'), back([id])); }, fail); return;
    }
    if (x === 'okall' || x === 'skipall') {
      if (x === 'skipall') { var sa = 'sa-' + id; if (!armed(sa)) { arm(sa); return; } delete S.arm[sa]; }
      var bb = batchById(id); if (!bb) return; var ids = bb.L.map(function (a) { return a.id; }), done = []; el.disabled = true; S.gone['b:' + id] = 1;
      ids.reduce(function (p, aid) { return p.then(function () { return (x === 'okall' ? j.approvals.approve(aid) : j.approvals.kill(aid)).then(function () { done.push(aid); }, function () {}); }); }, Promise.resolve())
        .then(function () { render(true); say(x === 'okall' ? tf('allOk', { n: done.length }) : t('skipT'), done.length ? function () { back(done)(); delete S.gone['b:' + id]; } : null); }); return;
    }
    if (x === 'pick') {
      var key = el.getAttribute('data-w'), da = apById(id), on1 = da && (Array.isArray(da.options) ? da.options : []).filter(function (o) { return String(o.key) === String(key); })[0]; el.disabled = true;
      j.approvals.choose(id, key).then(function () { S.gone[id] = 1; faClear(id); render(true); say(tf('pickT', { n: on1 ? clean(on1.name) : key }), function () { j.approvals.choose(id, null).then(function () { delete S.gone[id]; render(true); say(t('backT')); }, fail); }); }, fail); return;
    }
    if (x === 'oc') {
      var w = el.getAttribute('data-w'), oa = apById(id); if (!oa) return; var cur = outcomeOf(oa); el.disabled = true;
      var op = cur === w ? j.approvals.reply(id, 'clear') : j.approvals.reply(id, w);
      op.then(function () { render(true); say(tf('ocT', { n: t('oc_' + w) }), cur && cur !== w ? function () { j.approvals.reply(id, cur).then(function () { render(true); say(t('backT')); }, fail); } : cur === w ? null : function () { j.approvals.reply(id, 'clear').then(function () { render(true); say(t('backT')); }, fail); }); }, fail); return;
    }
    if (x === 'hsent') { /* marking sent by hand has no undo, so it keeps two taps (same as 17.6.5) */
      var hs = 'hs-' + id; if (!armed(hs)) { arm(hs); return; } delete S.arm[hs]; el.disabled = true;
      j.approvals.handSent(id).then(function () { S.gone['h:' + id] = 1; render(true); say(t('sentT')); }, fail); return;
    }
    if (x === 'done') { el.disabled = true; j.tasks.done(id).then(function () { S.gone[id] = 1; render(true); say(t('doneT'), back([id], 'task')); }, fail); return; }
    if (x === 'say') {
      var v = String(S.talk || '').trim(); if (!v) { var ta2 = sr.getElementById('j4say'); if (ta2) ta2.focus(); return; } el.disabled = true;
      j.inbox.send('p-general', v).then(function () { S.talk = ''; var ae = sr.activeElement; if (ae && ae.blur) ae.blur(); render(true); say(t('msgT')); }, function (e) { el.disabled = false; fail(e); }); return;
    }
  }

  /* ---------- keys: while 18 is in front it owns the keyboard, so the 17.x and older apps underneath never act on a key ---------- */
  window.addEventListener('keydown', function (e) {
    if (S.mode !== '18' || !document.body.classList.contains('j4')) return;
    e.stopImmediatePropagation();
    var tg = e.composedPath ? e.composedPath()[0] : e.target, typing = tg && /^(TEXTAREA|INPUT|SELECT)$/.test(tg.tagName);
    if (typing && e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); var b = sr.querySelector(tg.dataset && tg.dataset.say ? '[data-x="say"]' : '[data-x="edsave"]'); if (b) b.click(); return; }
    if (e.key === 'Escape') { if (S.more) { e.preventDefault(); act('morex', document.createElement('i')); return; } if (S.edit) { S.edit = null; render(true); return; } if (S.pj) { e.preventDefault(); act('pjx', document.createElement('i')); } }
  }, true);

  /* ---------- in-app links (a J8NIX link never opens a new tab) ---------- */
  function inGo(u) {
    var x = new URL(u, location.href), ap = x.searchParams.get('approve'), h = String(x.hash || '').replace(/^#/, '').toLowerCase();
    if (ap && /^[A-Za-z0-9._-]{1,120}$/.test(ap)) { S.fa = ap; try { sessionStorage.setItem('j8:fa', ap); } catch (e) {} go('today'); return; }
    go({ approve: 'inbox', inbox: 'inbox', queue: 'inbox', outbox: 'inbox', projects: 'projects', plan: 'projects' }[h] || 'today');
  }

  function boot() {
    try { S.fa = sessionStorage.getItem('j8:fa') || ''; } catch (e) {}
    var st = document.createElement('style'); st.id = 'j4doc';
    st.textContent = 'html.j4,body.j4{background:#F3F5FA!important;height:auto!important;min-height:100%;overflow-y:auto!important;overflow-x:hidden!important;margin:0}'
      + 'body.j4>*:not(#j4):not(script):not(svg):not(style):not(link){display:none!important}body:not(.j4)>#j4{display:none!important}body.j4>#j4{display:block}'
      + '#j4back{display:none;position:fixed;z-index:60;inset-inline-end:16px;bottom:calc(84px + env(safe-area-inset-bottom));min-height:48px;padding:0 18px;border:0;border-radius:24px;background:#0C1030;color:#fff;font:700 15px/1 "Instrument Sans","Heebo",system-ui,sans-serif;box-shadow:0 12px 30px -10px rgba(12,16,48,.55);cursor:pointer;align-items:center;gap:8px}'
      + 'body.j2>#j4back#j4back:not([hidden]){display:inline-flex!important}#j4back:focus-visible{outline:3px solid #1D4ED8;outline-offset:2px}@media (min-width:960px){#j4back{bottom:24px}}';
    document.head.appendChild(st);
    host = document.createElement('div'); host.id = 'j4';
    sr = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    sr.innerHTML = '<link rel="stylesheet" href="j40w.css?v=' + VER + '"><div class="w" id="j4w"><div id="j4c"></div><div class="toast" id="j4t" role="status" aria-live="polite"></div></div>';
    W = sr.getElementById('j4w'); C = sr.getElementById('j4c'); paint();
    document.body.appendChild(host);
    backBtn = document.createElement('button'); backBtn.type = 'button'; backBtn.id = 'j4back'; backBtn.hidden = true; backBtn.innerHTML = '<span></span>';
    backBtn.addEventListener('click', function () { if (history.state && history.state.j4 === 'classic') history.back(); else back18(); });
    document.body.appendChild(backBtn);
    window.addEventListener('popstate', function () { if (S.mode === 'classic') { back18(); return; } if (S.pj) { S.pj = ''; render(true); window.scrollTo(0, 0); } });
    try { if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { render(true); }); } catch (e) {}
    sr.addEventListener('pointerdown', function () { ptrDown = true; }, true);
    var ptrUp = function () { setTimeout(function () { ptrDown = false; if (pend && !busyTyping()) render(false); }, 0); };
    window.addEventListener('pointerup', ptrUp, true); window.addEventListener('pointercancel', ptrUp, true);
    sr.addEventListener('click', function (e) { var a0 = e.target.closest && e.target.closest('a[href]');
      if (a0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && inApp(a0.href)) { e.preventDefault(); e.stopPropagation(); inGo(a0.href); } }, true);
    sr.addEventListener('click', function (e) { var el = e.target.closest && e.target.closest('[data-x]'); if (!el || el.tagName === 'FORM') return; if (el.tagName === 'A' && el.getAttribute('data-x') === 'skip') { e.preventDefault(); } else if (el.tagName === 'A') return; else e.preventDefault(); act(el.getAttribute('data-x'), el); });
    sr.addEventListener('input', function (e) { var tg = e.target; if (tg.dataset.say) { S.talk = tg.value; tg.style.height = 'auto'; tg.style.height = Math.min(160, tg.scrollHeight) + 'px'; var sb = sr.querySelector('[data-x="say"]'); if (sb) { if (tg.value.trim()) sb.removeAttribute('aria-disabled'); else sb.setAttribute('aria-disabled', 'true'); } } else if (tg.dataset.ed) S.editTx = tg.value; });
    sr.addEventListener('focusout', function () { setTimeout(function () { if (pend && !busyTyping()) render(false); }, 0); });
    var j = J();
    if (j && j.on) ['projects', 'tasks', 'approvals', 'runs', 'money', 'control', 'comments', 'routines', 'deals', 'status'].forEach(function (c) { try { j.on(c, soon); } catch (e) {} });
    var a = document.getElementById('app');
    if (window.MutationObserver) {
      if (a) new MutationObserver(function () { sync(); if (S.mode === '18') render(true); }).observe(a, { attributes: true, attributeFilter: ['hidden'] });
      new MutationObserver(function () { var b = document.body; if (S.mode === '18' && b.classList.contains('j4') && (b.classList.contains('j2') || b.classList.contains('jx'))) sync(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }
    sync(); render(true);
    setInterval(function () { if (!document.hidden && S.mode === '18' && document.body.classList.contains('j4') && !busyTyping() && !sr.querySelector('.toast.on')) render(false); }, 60000);
  }
  window.j4 = { version: VER, ui: 4, state: S, go: go, render: function () { render(true); }, back18: back18 };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
