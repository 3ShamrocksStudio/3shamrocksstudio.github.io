/* =====================================================================
   J8NIX 3.0 · 16.0.0 (27 Nov 2026) · "One line through the day".
   Dave, 27 Nov: "still looking like tabs from the 90s … Mobile version must be appropriately adjusted and designed."
   Five destinations instead of nine index-card tabs: Home (one ranked stream: money goal, warm leads, the one decision, follow-ups,
   your steps, today at a glance) · Plan (Projects | Timeline) · Outbox · Results (Overall | By income line) · More (Chat, Workers,
   Your requests, Settings, Classic view). Bottom bar under 960 px; one header row with the destinations at 960 px and up; Chat one
   tap away in the top bar. Look: Light / Dark / Match phone (Settings). Keys: 1–5 destinations, G/H/X/E on the Home decision.
   Built as a fork of the 2.0 view logic (j20.js 15.14.0), so every read and write still goes through window.J8 / window.j8x on
   the same code paths. Styles: j30w.css (shadow root). Loader: index.html (?ui=3 / ?ui=2). Research + plan:
   research_notes/J8NIX 3 mobile UX/. Revert: index.html back to j20.js, or open ?ui=2.
   16.7.0 (b-1127-01): a worker whose scheduled task the system paused (j8_schedule.suspension_reason, synced from the task list by
   j8private.schedule_sync) shows amber "Paused · your Mac is away" and needs a look; open it for why and the fix. Revert: git revert.
   16.6.0 (r-1125-03 slice 1): sign-in shows "How J8NIX handles your data" (privacy.html) in English or Hebrew.
   16.5.0 (r-1125-02 slice 2): Results > Lanes shows lanes the server paused first (amber: new drafts there stop), each with
   Keep paused / Resume (Undo); a losing lane can be paused by hand (J8.lanePauses, J8.laneDecide).
   16.4.0 (u-1126-06): Workers rows show yesterday's results per worker, amber "No results for 7 days", a 7-day card on tap (J8.workerDays).
   16.2.0 (r-1125-02): after Stop, the toast asks why (five one-tap reasons, saved by public.j8_kill_reason); Results > Overall
   gets "Lanes": per template or kind + project, how many get stopped and why, good replies, last 14 days vs the 14 before,
   losing lanes first (public.j8_lanes). Revert: git revert.
   17.6.0 (Dave, 1 Dec 2026): Departments, a new destination. Every product is a folder (real logo); inside, its departments open
   by the product's stage (DK_AT), with real task % per department, You, Team, workers and last run. Override: extra.depts via
   J8.projects.setDepts. Revert: git revert.
   17.6.6 (Dave, 2 Dec 2026): Home opens on a Today card: ₪ booked vs ₪100,000, today vs yesterday (sent, replies, calls when
   logged, tasks done), what moved (max 3), what is stuck (max 3, each with fix, who, and Dave's one tap) and his next step. All counted
   from rows J8NIX already holds; a line with no data is left out. Revert: git revert.
   ---- 2.0 history (j20.js) is kept in that file. ----
   ===================================================================== */
(function () {
  'use strict';
  var VER = '17.6.7'; /* 17.6.7 (2 Dec 2026): More gets "Try the new J8NIX" (sets j8:ui = 4, opens the J8NIX 18 preview, j40.js). Revert: git revert. */
  try { localStorage.setItem('j8x:splash', String(Date.now())); } catch (e) {} /* the 14.x black splash stays off under 2.0 */
  var J = function () { return window.J8 || null; };
  var X = function () { return window.j8x || null; };
  var S = { sp: 'home', pick: {}, held: {}, gone: {}, arm: {}, open: {}, edit: null, editTx: '', talk: '', full: {}, bprev: null, busy: false, rankAt: 0, lintAt: 0, win: (function () { try { return localStorage.getItem('j8:win') === '7d' ? '7d' : '30d'; } catch (e) { return '30d'; } })(), fun: null, funAt: 0, funBusy: false, funErr: false, gates: null, gateAt: 0, gateBusy: false, gateErr: false };
  var host, sr, W, C, undoFn = null, toastT = 0, raf = 0, pend = false;

  /* ---------- words (EN / HE) ---------- */
  var T = {
    en: { today: 'Today', queue: 'Outbox', talk: 'Chat', set: 'Settings', waiting: 'Waiting for you', sent7: 'Sent · 7 days', rep7: 'Replies · 7 days',
      pulse: 'Agent runs · last 24 h', now: 'now', h24: '24 h ago', deck: 'One at a time', of: 'of', go: 'Go', hold: 'Hold', sentW: 'sent', repW: 'replies', repW1: 'reply', d7: 'last 7 days', leftOut: 'blocked, left out', resumed: 'Sending is on.', heldT2: 'Held for later.', tplLine: 'sent', tplRep: 'replies', sending: 'Sending', okW: 'ok', failedW: 'failed', stop: 'Stop', tapStop: 'Tap again', change: 'Change',
      save: 'Save and send', cancel: 'Cancel', readAll: 'Read all', goAll: 'Go all', seeAll: 'See 3 first', done: 'Done', copyOpen: 'Copy & open', copy: 'Copy', markSent: 'Mark sent',
      open: 'Open', kReply: 'Replied', kDraft: 'To approve', kBatch: 'Same message, many people', kStep: 'Your step', kHand: 'Send by hand', kTpl: 'Saved message', people: 'people', once: 'approve once, all go',
      clearT: 'Clear deck.', clearP: 'Nothing waits for you. J8 keeps working.', held: 'held for later', heldBack: 'Bring back held', loading: 'Loading…', fail: 'Couldn\'t load. Tap to retry',
      goneOut: 'Going out', answer: 'Did they answer?', waitingQ: 'Waiting for you', kill: 'Stop', tapKill: 'Tap again', none: 'Nothing here.',
      talkSub: 'Ask J8 or the team. Answers land here.', talkPh: 'Message J8', send: 'Send', noMsg: 'No messages yet.', waitAns: 'J8 answers at the next inbox run',
      pause: 'Pause sending', resume: 'Resume sending', capMail: 'Emails a day', capMailS: 'Most that go out in one day. Raise it slowly: 5 at a time.', paused: 'Sending is paused. Nothing goes out.', autopilot: 'Autopilot per saved message', ask: 'Ask me', auto: 'Auto after 6 h', off: 'Off',
      lang: 'Language', sound: 'Sound', on: 'On', classic: 'Old J8NIX (14.1)', classicP: 'Plan, proof, missions and every older screen.', refresh: 'Refresh', signout: 'Sign out', version: 'Version',
      upNext: 'Up next', approved: 'Approved.', stopped: 'Stopped. It will not be sent.', undo: 'Undo', back: 'Back to waiting.',
      saved: 'Saved', doneT: 'Done. Nice.', notConn: 'Not connected. Try again in a moment.', couldnt: 'Could not save. Nothing changed.', copied: 'Copied. Paste and send.',
      sentBy: 'Marked sent.', approvedN: 'Approved', blocked: 'Blocked by the checker:', hardAgain: 'Tap again: send anyway', why: 'Why now', where: 'Where', sentOn: 'Sent',
      soonGo: 'Goes at {n}', tplOk: 'Approved', tplWait: 'Waits for your OK', moreN: 'more like these', live: 'Live', offline: 'Offline', saved2: 'Saved copy', newV: 'New: J8NIX 2.0',
      eng: 'Income', score: 'Results', window: 'Time window', w7d: '7 days', w30d: '30 days', engSub: 'Each engine, one number: replies.', waitFor: 'wait for you', moving: 'Moving', quiet: 'Quiet',
      fromSent: 'from {n} sent', noneSent: '{n} drafted, none sent yet', noneWin: 'Nothing drafted in the last {w}', moreEng: 'more with nothing sent yet', call1: 'call', callN: 'calls', prop1: 'proposal', propN: 'proposals', paidW: 'paid', notCounted: 'Not counted yet', notYet: 'not yet', nowW: 'Now:', nextW: 'Next:', ncWhy: 'Counting starts when J8 drafts a message for this engine.',
      seeWait: 'See what waits', resting: 'Resting', restSub: 'Parked or hidden. Their numbers still count.', cohort30: 'Drafts made in the last 30 days, and where they are now.', cohort7: 'Drafts made in the last 7 days, and where they are now.',
      noPaidYet: 'No calls or money yet', early: 'still early', ladder: 'From draft to paid', rateNote: 'Each step shows how many of the step before. Small numbers stay as "X of N"; a percent shows only when the step before has 20 or more and this step has 5 or more.',
      byEng: 'By engine', general: 'General', money: 'Money', booked: 'Booked so far', goal: 'Goal', updated: 'Counted at',
      s_drafted: 'Drafted', s_approved: 'Approved', s_sent: 'Sent', s_replied: 'Replied', s_calls: 'Call', s_proposals: 'Proposal', s_paid: 'Paid',
      agents: 'Workers', agOn: 'agents on', allFine: 'Nothing failed on its last run.', quietN: '{n} quiet for over a day', quiet1: '1 quiet for over a day', never1: '1 never ran', neverN: '{n} never ran', noRunsYet: 'No active agent has run yet.', allOff: 'All agents are off.', run1: 'run in 24 h', quietW: 'Quiet', lastRan: 'Last ran', offFail: 'last run failed', needLook: 'need a look', needLook1: 'needs a look', runs24: 'runs in 24 h', failed24: 'failed',
      rtns: 'Your agents', rtnSub: 'Each one runs by itself on its schedule. Switch one off and it skips its next runs.', ranW: 'Ran', failedAt: 'Failed', offW: 'Off', noRun: 'No run yet', noRun7: 'No run in 7 days', runningW: 'Running…', nothingW: 'nothing to do',
      always: 'Always on', alwaysWhy: 'This one cannot be switched off here. Pause sending in Settings stops everything.', whatW: 'What it does', whenW: 'When', lastW: 'Last run', isOn: '{n} is on.', isOff: '{n} is off.',
      rcpts: 'What ran', rcptSub: 'Every run in the last 7 days, newest first.', probOnly: 'Problems only', allRuns: 'All', noRcpt: 'No runs in the last 7 days.', noProb: 'No problems in the last 7 days.', todayW: 'Today', yestW: 'Yesterday',
      startedW: 'Started', tookW: 'took', minW: 'min', proof: 'Open proof', showMore: 'Show more', st_ok: 'OK', st_failed: 'Failed', st_nothing: 'Nothing to do', st_run: 'Running', st_off: 'Off', st_none: 'No run', st_late: 'Quiet', st_missed: 'Missed', missedAt: 'Missed its run', missedW: 'Missed runs', missMore: '{n} more',
      kDesign: 'Pick a design', fromPush: 'From your phone', pushDone: 'That one is already decided.', pickOne: 'Pick one', seeFull: 'See it full size', goPick: 'Go with {n}', pickFirst: 'Pick one first', noneOf: 'None of these', chose: 'Chosen: {n}.', fresh: 'Up to date.', opened: 'Opened.', noneT: 'None chosen.', sentJ8: 'Sent to J8.' },
    he: { today: 'היום', queue: 'לשליחה', talk: 'הודעות', set: 'הגדרות', waiting: 'מחכים לך', sent7: 'נשלחו · 7 ימים', rep7: 'תשובות · 7 ימים',
      pulse: 'ריצות סוכנים · 24 שעות', now: 'עכשיו', h24: 'לפני 24 שעות', deck: 'אחד בכל פעם', of: 'מתוך', go: 'שלח', hold: 'אחר כך', sentW: 'נשלחו', repW: 'תשובות', repW1: 'תשובה', d7: '7 ימים אחרונים', leftOut: 'נחסמו ולא נכללו', resumed: 'השליחה פועלת.', heldT2: 'הועבר לאחר כך.', tplLine: 'נשלחו', tplRep: 'תשובות', sending: 'שליחה', okW: 'תקינות', failedW: 'נכשלו', stop: 'עצור', tapStop: 'הקש שוב', change: 'שנה',
      save: 'שמור ושלח', cancel: 'ביטול', readAll: 'קרא הכול', goAll: 'שלח הכול', seeAll: 'הצג 3 קודם', done: 'בוצע', copyOpen: 'העתק ופתח', copy: 'העתק', markSent: 'סמן כנשלח',
      open: 'פתח', kReply: 'ענו לך', kDraft: 'לאישור', kBatch: 'אותה הודעה, הרבה אנשים', kStep: 'הצעד שלך', kHand: 'לשלוח ידנית', kTpl: 'הודעה שמורה', people: 'אנשים', once: 'אישור אחד, כולם יוצאים',
      clearT: 'הכול נקי.', clearP: 'שום דבר לא מחכה לך. J8 ממשיך לעבוד.', held: 'לאחר כך', heldBack: 'החזר את מה שבאחר כך', loading: 'טוען…', fail: 'הטעינה נכשלה. הקש לנסות שוב',
      goneOut: 'יוצא עכשיו', answer: 'הם ענו?', waitingQ: 'מחכים לך', kill: 'עצור', tapKill: 'הקש שוב', none: 'אין כאן כלום.',
      talkSub: 'שאל את J8 או את הצוות. התשובות מגיעות לכאן.', talkPh: 'הודעה ל-J8', send: 'שלח', noMsg: 'אין עדיין הודעות.', waitAns: 'J8 עונה בריצת התיבה הבאה',
      pause: 'השהה שליחה', resume: 'חדש שליחה', capMail: 'מיילים ביום', capMailS: 'הכי הרבה שיוצאים ביום אחד. מעלים לאט: 5 בכל פעם.', paused: 'השליחה מושהית. שום דבר לא יוצא.', autopilot: 'טייס אוטומטי לכל הודעה שמורה', ask: 'שאל אותי', auto: 'אוטומטי אחרי 6 שעות', off: 'כבוי',
      lang: 'שפה', sound: 'צליל', on: 'פועל', classic: 'J8NIX הישן (14.1)', classicP: 'תוכנית, הוכחות, משימות וכל המסכים הישנים.', refresh: 'רענן', signout: 'התנתק', version: 'גרסה',
      upNext: 'הבא בתור', approved: 'אושר.', stopped: 'נעצר. זה לא יישלח.', undo: 'בטל', back: 'חזר להמתנה.',
      saved: 'נשמר', doneT: 'בוצע. יפה.', notConn: 'אין חיבור. נסה שוב עוד רגע.', couldnt: 'לא נשמר. שום דבר לא השתנה.', copied: 'הועתק. הדבק ושלח.',
      sentBy: 'סומן כנשלח.', approvedN: 'אושרו', blocked: 'נחסם בבדיקה:', hardAgain: 'הקש שוב: שלח בכל זאת', why: 'למה עכשיו', where: 'איפה', sentOn: 'נשלח',
      soonGo: 'יוצא ב־{n}', tplOk: 'מאושרת', tplWait: 'מחכה לאישור שלך', moreN: 'עוד כאלה', live: 'מחובר', offline: 'לא מחובר', saved2: 'עותק שמור', newV: 'חדש: J8NIX 2.0',
      eng: 'הכנסה', score: 'תוצאות', window: 'טווח זמן', w7d: '7 ימים', w30d: '30 ימים', engSub: 'לכל מנוע מספר אחד: תשובות.', waitFor: 'מחכים לך', moving: 'בתנועה', quiet: 'שקט',
      fromSent: 'מתוך {n} שנשלחו', noneSent: 'טיוטות: {n}, עוד לא נשלח', noneWin: 'לא נוסחו טיוטות בטווח של {w}', moreEng: 'עוד מנועים שעוד לא שלחו', call1: 'שיחה', callN: 'שיחות', prop1: 'הצעה', propN: 'הצעות', paidW: 'שולמו', notCounted: 'עוד לא נספר', notYet: 'עוד לא', nowW: 'עכשיו:', nextW: 'הבא:', ncWhy: 'הספירה מתחילה כש-J8 מנסח הודעה למנוע הזה.',
      seeWait: 'מה מחכה', resting: 'במנוחה', restSub: 'מוקפאים או מוסתרים. המספרים שלהם עדיין נספרים.', cohort30: 'טיוטות מ-30 הימים האחרונים, ואיפה הן עכשיו.', cohort7: 'טיוטות מ-7 הימים האחרונים, ואיפה הן עכשיו.',
      noPaidYet: 'עוד אין שיחות או כסף', early: 'עוד מוקדם', ladder: 'מטיוטה לתשלום', rateNote: 'כל שלב מראה כמה מתוך השלב הקודם. מספרים קטנים נשארים כמו שהם (למשל 2 מתוך 23); אחוז מופיע רק כשבשלב הקודם יש 20 ומעלה ובשלב הזה 5 ומעלה.',
      byEng: 'לפי מנוע', general: 'כללי', money: 'כסף', booked: 'נסגר עד עכשיו', goal: 'יעד', updated: 'נספר בשעה',
      s_drafted: 'טיוטות', s_approved: 'אושרו', s_sent: 'נשלחו', s_replied: 'ענו', s_calls: 'שיחה', s_proposals: 'הצעה', s_paid: 'שולם',
      agents: 'עובדים', agOn: 'סוכנים פועלים', allFine: 'אף סוכן לא נכשל בריצה האחרונה שלו.', quietN: '{n} לא רצו כבר יותר מיממה', quiet1: 'אחד לא רץ כבר יותר מיממה', neverN: '{n} עוד לא רצו', never1: 'אחד עוד לא רץ', noRunsYet: 'אף סוכן פעיל עוד לא רץ.', allOff: 'כל הסוכנים כבויים.', run1: 'ריצה ב-24 שעות', quietW: 'שקט', lastRan: 'רץ לאחרונה', offFail: 'הריצה האחרונה נכשלה', needLook: 'צריכים בדיקה', needLook1: 'צריך בדיקה', runs24: 'ריצות ב-24 שעות', failed24: 'נכשלו',
      rtns: 'הסוכנים שלך', rtnSub: 'כל אחד רץ לבד לפי הלוח שלו. כיבוי סוכן מדלג על הריצות הבאות שלו.', ranW: 'רץ', failedAt: 'נכשל', offW: 'כבוי', noRun: 'עוד לא רץ', noRun7: 'לא רץ 7 ימים', runningW: 'רץ עכשיו…', nothingW: 'לא היה מה לעשות',
      always: 'תמיד פועל', alwaysWhy: 'את הסוכן הזה אי אפשר לכבות כאן. השהיית שליחה בהגדרות עוצרת הכול.', whatW: 'מה הוא עושה', whenW: 'מתי', lastW: 'ריצה אחרונה', isOn: '{n} פועל.', isOff: '{n} כבוי.',
      rcpts: 'מה רץ', rcptSub: 'כל ריצה ב-7 הימים האחרונים, החדשה למעלה.', probOnly: 'רק בעיות', allRuns: 'הכול', noRcpt: 'אין ריצות ב-7 הימים האחרונים.', noProb: 'אין בעיות ב-7 הימים האחרונים.', todayW: 'היום', yestW: 'אתמול',
      startedW: 'התחיל', tookW: 'נמשך', minW: 'דק׳', proof: 'פתח הוכחה', showMore: 'הצג עוד', st_ok: 'תקין', st_failed: 'נכשל', st_nothing: 'לא היה מה לעשות', st_run: 'רץ', st_off: 'כבוי', st_none: 'לא רץ', st_late: 'שקט', st_missed: 'פוספס', missedAt: 'פספס ריצה', missedW: 'ריצות שפוספסו', missMore: 'ועוד {n}',
      kDesign: 'בחירת עיצוב', fromPush: 'מההתראה בטלפון', pushDone: 'כבר החלטת על זה.', pickOne: 'בחר אחד', seeFull: 'לראות בגודל מלא', goPick: 'בחר ב־{n}', pickFirst: 'קודם בוחרים אחד', noneOf: 'אף אחד מאלה', chose: 'נבחר: {n}.', fresh: 'מעודכן.', opened: 'נפתח.', noneT: 'לא נבחר אף אחד.', sentJ8: 'נשלח ל־J8.' }
  };
  /* 15.5: words for the sign-in card, the sender line and channel names (full Hebrew pass) */
  Object.assign(T.en, { spaces: 'Spaces', aTab: 'Sign in', aOf: 'of 2', aWhy: 'We email you a sign-in link and a 6-digit code. No password.', aSent: 'Sent to', aSpam: 'It can take a minute. Check spam too.',
    aTag: 'J8NIX drafts your outreach. You approve it. It tracks every reply.', aInv: 'Invite only. Ask your team admin for an invite.', aLang: 'עברית', aFail: 'Could not send. Try again.', aRate: 'Too many tries. Wait a minute, then try again.',
    sPaused: 'Sending is paused', sNone: 'Sending: no sender run recorded yet', sNot: 'Sending: not loaded', sOk: 'Sending works · last send', sOkC: 'Sending works · last check', sBad: 'Sending stopped', tplWhy: 'Saved message: approve once, used many times', fit: 'Fit', posted: 'posted' });
  Object.assign(T.he, { spaces: 'מרחבים', aTab: 'כניסה', aOf: 'מתוך 2', aWhy: 'נשלח אליך במייל קישור כניסה וקוד בן 6 ספרות. בלי סיסמה.', aSent: 'נשלח אל', aSpam: 'זה יכול לקחת דקה. כדאי לבדוק גם בספאם.',
    aTag: 'J8NIX מנסח את הפניות שלך, אתם מאשרים, והוא עוקב אחרי כל תשובה.', aInv: 'בהזמנה בלבד. בקשו הזמנה ממנהל הצוות.', aLang: 'English', aFail: 'לא נשלח. כדאי לנסות שוב.', aRate: 'יותר מדי ניסיונות. כדאי לחכות דקה ולנסות שוב.',
    sPaused: 'השליחה מושהית', sNone: 'שליחה: עדיין אין ריצת שליחה', sNot: 'שליחה: לא נטען', sOk: 'השליחה עובדת · שליחה אחרונה', sOkC: 'השליחה עובדת · בדיקה אחרונה', sBad: 'השליחה נעצרה', tplWhy: 'הודעה שמורה: מאשרים פעם אחת, נשלחת הרבה פעמים', fit: 'התאמה', posted: 'פורסם' });
  /* 15.7: the MVP bar (backlog m-1125-00): 10 live gates from public.j8_mvp_gates. Bars and sources: design/MVP-BAR.md */
  Object.assign(T.en, { mvp: 'Ready for testing', mvpSub: 'Ten bars J8NIX must clear before others test it. Counted live from your data.', mvpAll: 'All 10 bars are cleared.',
    mvpNot1: '1 bar not cleared yet', mvpNotN: '{n} bars not cleared yet', mvpNd: '{n} without enough data', passW: 'Cleared', failW: 'Not yet', ndW: 'Not enough data',
    barW: 'Bar', whyW: 'Why', nowW2: 'Now', ndP: 'Needs {m} to judge, has {d}', mvpFail: 'Couldn\'t load the bars. Tap to retry', mvpLoading: 'Counting the bars…',
    atMost: 'at most', atLeast: 'at least', barS: 'bar', u_no_stuck: 'waiting', u_no_dupes: 'repeats', u_optout: 'sends', u_daily_use: 'days', none0: 'none', zeroW: '0',
    g_runs_ok: 'Agent runs work', g_no_stuck: 'Nothing approved waits over a day', g_go_no_edit: 'Drafts good enough to send as is', g_stop_rate: 'Few drafts stopped',
    g_reply_rate: 'People answer', g_tracked: 'Every send is tracked', g_no_dupes: 'No one gets the same pitch twice', g_optout: 'Opt-outs respected', g_rls: 'Each business sees only its own data', g_daily_use: 'You use it most days',
    p_runs_ok: '{n} of {d} runs did not fail · 28\u00a0days', p_no_stuck: '{n} approved, not sent, over 24 h', p_go_no_edit: '{n} of {d} of your decisions were Go with no edit · 30\u00a0days', p_stop_rate: '{n} of {d} of your decisions were Stop · 30\u00a0days',
    p_reply_rate: '{n} of {d} reach-outs got a reply · 30\u00a0days', p_tracked: '{n} of {d} reach-outs have an outcome record · 30\u00a0days', p_no_dupes: '{n} people were pitched twice · {d} people reached · 30\u00a0days', p_optout: '{n} sends to opted-out contacts · {d} on the list',
    p_rls: '{n} of {d} J8NIX tables are locked to their own business', p_daily_use: 'You decided on {n} of the last {d} days',
    w_runs_ok: 'A tester must be able to trust the agents. Google\u00a0SRE: set a reliability target over a 4-week window (their worked example is 97%).',
    w_no_stuck: 'An approved item that never goes out breaks trust faster than a bad draft.', w_go_no_edit: 'How often a suggestion is used as is is the best single signal of AI help (GitHub Copilot study; ZoomInfo saw 33%).',
    w_stop_rate: 'Most stops mean the agents draft the wrong things. Each stop costs your time.', w_reply_rate: 'Cold email averages about 5% replies (Instantly) and under 1% in large studies (Belkins). 2% is the floor.',
    w_tracked: 'Without an outcome on every send, Results and the money numbers cannot be trusted.', w_no_dupes: 'Pitching the same person twice looks like spam and burns the lead.',
    w_optout: 'The law: opt-outs must be honoured (CAN-SPAM, GDPR, Israeli Communications Law Amendment 40).', w_rls: 'Without this lock, one business could see another\'s data (Supabase guidance).',
    w_daily_use: 'If you do not use it most days, testers will not either. Dogfood first.' });
  Object.assign(T.he, { mvp: 'מוכן לבדיקה', mvpSub: 'עשרה רפים ש-J8NIX צריך לעבור לפני שאחרים בודקים אותו. נספר בזמן אמת מהנתונים שלך.', mvpAll: 'כל 10 הרפים עברו.',
    mvpNot1: 'רף אחד עוד לא עבר', mvpNotN: '{n} רפים עוד לא עברו', mvpNd: 'ל-{n} עוד אין מספיק נתונים', passW: 'עבר', failW: 'עוד לא', ndW: 'אין מספיק נתונים',
    barW: 'הרף', whyW: 'למה', nowW2: 'עכשיו', ndP: 'צריך {m} כדי לשפוט, יש {d}', mvpFail: 'טעינת הרפים נכשלה. הקש לנסות שוב', mvpLoading: 'סופר את הרפים…',
    atMost: 'לכל היותר', atLeast: 'לפחות', barS: 'רף', u_no_stuck: 'מחכים', u_no_dupes: 'כפולים', u_optout: 'שליחות', u_daily_use: 'ימים', none0: 'אף אחד', zeroW: '0',
    g_runs_ok: 'ריצות הסוכנים עובדות', g_no_stuck: 'שום דבר מאושר לא מחכה יותר מיום', g_go_no_edit: 'טיוטות טובות מספיק לשליחה כמו שהן', g_stop_rate: 'מעט טיוטות נעצרות',
    g_reply_rate: 'אנשים עונים', g_tracked: 'כל שליחה במעקב', g_no_dupes: 'אף אחד לא מקבל את אותה פנייה פעמיים', g_optout: 'בקשות הסרה נשמרות', g_rls: 'כל עסק רואה רק את הנתונים שלו', g_daily_use: 'אתה משתמש בו ברוב הימים',
    p_runs_ok: '{n} מתוך {d} ריצות לא נכשלו · 28\u00a0ימים', p_no_stuck: '{n} מאושרים שלא נשלחו, יותר מ-24 שעות', p_go_no_edit: '{n} מתוך {d} מההחלטות שלך היו שליחה בלי עריכה · 30\u00a0ימים', p_stop_rate: '{n} מתוך {d} מההחלטות שלך היו עצירה · 30\u00a0ימים',
    p_reply_rate: '{n} מתוך {d} פניות קיבלו תשובה · 30\u00a0ימים', p_tracked: 'ל-{n} מתוך {d} פניות יש רישום תוצאה · 30\u00a0ימים', p_no_dupes: '{n} אנשים קיבלו את אותה פנייה פעמיים · {d} אנשים · 30\u00a0ימים', p_optout: '{n} שליחות לאנשים שביקשו הסרה · {d} ברשימה',
    p_rls: '{n} מתוך {d} טבלאות J8NIX נעולות לעסק שלהן', p_daily_use: 'החלטת ב-{n} מתוך {d} הימים האחרונים',
    w_runs_ok: 'בודק צריך לסמוך על הסוכנים. Google\u00a0SRE: יעד אמינות על חלון של 4 שבועות (בדוגמה שלהם 97%).',
    w_no_stuck: 'פריט מאושר שלא יוצא פוגע באמון מהר יותר מטיוטה גרועה.', w_go_no_edit: 'כמה פעמים הצעה נשלחת כמו שהיא הוא הסימן הטוב ביותר לעזרה של בינה מלאכותית (מחקר GitHub Copilot; ב-ZoomInfo ‏33%).',
    w_stop_rate: 'הרבה עצירות אומרות שהסוכנים כותבים את הדברים הלא נכונים. כל עצירה עולה לך זמן.', w_reply_rate: 'במייל קר הממוצע הוא כ-5% תשובות (Instantly) ופחות מ-1% במחקרים גדולים (Belkins). ‏2% הוא הרצפה.',
    w_tracked: 'בלי תוצאה לכל שליחה, אי אפשר לסמוך על התוצאות ועל הכסף.', w_no_dupes: 'פנייה כפולה לאותו אדם נראית כמו ספאם ושורפת את הקשר.',
    w_optout: 'החוק: חובה לכבד בקשות הסרה (CAN-SPAM, ‏GDPR, תיקון 40 לחוק התקשורת).', w_rls: 'בלי הנעילה הזאת, עסק אחד יכול לראות נתונים של עסק אחר (הנחיית Supabase).',
    w_daily_use: 'אם אתה לא משתמש בו ברוב הימים, גם הבודקים לא ישתמשו. קודם להשתמש בעצמך.' });
  /* 15.8: deal room (backlog b-1125-25): one card per warm reply (public.j8_deals) */
  Object.assign(T.en, { deals: 'Warm leads', d_reply: 'Replied', d_demo_booked: 'Demo booked', d_demo_done: 'Demo done', d_proposal: 'Proposal', d_procurement: 'Procurement', d_paid: 'Paid', d_lost: 'Lost',
    lateW: 'Late', todayL: 'today', dueW: 'Due', noDue: 'No due time', stageW: 'Stage', slotsW: 'Times offered', offeredW: 'offered', briefW: 'Before you talk', whoW: 'Who', orgW: 'Where', askedW: 'They asked', weSent: 'We sent',
    proofW: 'Proof pack', readyN: '{n} of {d} ready', pf_data_flow: 'Data-flow diagram', pf_privacy: 'Privacy policy', pf_security: 'Security and data-retention note', pf_accessibility: 'Accessibility statement',
    chStep: 'Change next step or links', linksW: 'Proof pack links (https only)', linkBad: 'A link must start with https://', stepL: 'Next step', dueL: 'Due (Israel time)', saveW: 'Save', stageSet: 'Stage: {n}.', stepSaved: 'Next step saved.', markLost: 'Mark lost', openW: 'Open', proofOn: '{n}: ready.', proofOff: '{n}: not ready.', needStep: 'Write the next step first.',
    ds_reply: 'Reply and book a demo', ds_prep: 'Prepare the demo', ds_prop: 'Follow up on the proposal' });
  Object.assign(T.he, { deals: 'לידים חמים', d_reply: 'ענו', d_demo_booked: 'הדגמה נקבעה', d_demo_done: 'הדגמה בוצעה', d_proposal: 'הצעה', d_procurement: 'רכש', d_paid: 'שולם', d_lost: 'לא רלוונטי',
    lateW: 'באיחור', todayL: 'היום', dueW: 'עד', noDue: 'בלי מועד', stageW: 'שלב', slotsW: 'מועדים שהוצעו', offeredW: 'הוצע', briefW: 'לפני השיחה', whoW: 'מי', orgW: 'איפה', askedW: 'מה ביקשו', weSent: 'מה שלחנו',
    proofW: 'חבילת הוכחות', readyN: '{n} מתוך {d} מוכנים', pf_data_flow: 'תרשים זרימת מידע', pf_privacy: 'מדיניות פרטיות', pf_security: 'מסמך אבטחה ושמירת מידע', pf_accessibility: 'הצהרת נגישות',
    chStep: 'שינוי הצעד הבא או הקישורים', linksW: 'קישורים לחבילת ההוכחות (https בלבד)', linkBad: 'קישור חייב להתחיל ב-https://', stepL: 'הצעד הבא', dueL: 'עד מתי (שעון ישראל)', saveW: 'שמירה', stageSet: 'שלב: {n}.', stepSaved: 'הצעד הבא נשמר.', markLost: 'סימון כלא רלוונטי', openW: 'פתיחה', proofOn: '{n}: מוכן.', proofOff: '{n}: לא מוכן.', needStep: 'קודם כותבים את הצעד הבא.',
    ds_reply: 'לענות ולקבוע הדגמה', ds_prep: 'להכין את ההדגמה', ds_prop: 'מעקב אחרי ההצעה' });
  /* 15.9 stall alarm (backlog r-1125-01): one line under the ticket in Today */
  Object.assign(T.en, { stuckW: 'Stuck', stuckN: 'Stuck', stall1: '1 approved, not sent', stallN: '{n} approved, not sent', goingN: 'Going out: {n}', oldestW: 'oldest {n}', stallSee: 'Open Outbox to see them' });
  Object.assign(T.he, { stuckW: 'תקוע', stuckN: 'תקועים', stall1: '1 אושר ולא נשלח', stallN: '{n} אושרו ולא נשלחו', goingN: 'בדרך: {n}', oldestW: 'הישן ביותר: {n}', stallSee: 'פתיחת התור כדי לראות אותם' });
  /* 15.10 follow-up timer (backlog b-1125-24) */
  Object.assign(T.en, { fuW: 'Follow up', fuLate: 'Late {n}', fuToday: 'Due today', fuDid: 'Followed up', fuHold: 'In 2 days', fuRep: 'They replied', fuNone: 'No follow-up', fuMore: '{n} more in Outbox',
    fuDidT: 'Next check in a week.', fuHoldT: 'Back in 2 days.', fuNoneT: 'No follow-up for this one.', fuRepT: 'Marked replied.', fuBack: 'Back on the follow-up list.', fuSent: 'Sent {n} ago', fuHow: 'Sent items come back here when it is time to follow up: council 5 days, application 7, referral 5, other outreach 5. Saturday moves to Sunday.',
    fr_council: 'Council', fr_application: 'Application', fr_referral: 'Referral', fr_outreach: 'Outreach' });
  Object.assign(T.he, { fuW: 'מעקב', fuLate: 'באיחור של {n}', fuToday: 'היום', fuDid: 'עשיתי מעקב', fuHold: 'בעוד יומיים', fuRep: 'הם ענו', fuNone: 'בלי מעקב', fuMore: 'עוד {n} לשליחה',
    fuDidT: 'בדיקה הבאה בעוד שבוע.', fuHoldT: 'יחזור בעוד יומיים.', fuNoneT: 'בלי מעקב לזה.', fuRepT: 'סומן שענו.', fuBack: 'חזר לרשימת המעקב.', fuSent: 'נשלח לפני {n}', fuHow: 'פריטים שנשלחו חוזרים לכאן כשהגיע זמן מעקב: מועצה 5 ימים, מועמדות 7, הפניה 5, פנייה אחרת 5. שישי ושבת עוברים לראשון.',
    fr_council: 'מועצה', fr_application: 'מועמדות', fr_referral: 'הפניה', fr_outreach: 'פנייה' });
  var SFIX = { 'the last run failed': 'הריצה האחרונה נכשלה', 'J8 retries at the next run': 'J8 ינסה שוב בריצה הבאה', 'the run started without your Mac': 'הריצה התחילה בלי המק שלך', 'keep the Mac on and awake at send time': 'להשאיר את המק דלוק וער בזמן השליחה' };
  var CHAN = { he: { email: 'מייל', mail: 'מייל', message: 'הודעה', outreach: 'פנייה', phone: 'טלפון', call: 'שיחה', application: 'בקשה', design: 'עיצוב', post: 'פוסט', linkedin: 'LinkedIn', whatsapp: 'WhatsApp', sms: 'SMS' } };
  function chan(c) { var m = CHAN[lang()], k = String(c || '').trim().toLowerCase(); return (m && m[k]) || String(c || ''); }
  function lang() { try { return JSON.parse(localStorage.getItem('j8-lang')) === 'he' ? 'he' : 'en'; } catch (e) { return 'en'; } }
  function t(k) { var L = T[lang()]; return L[k] != null ? L[k] : T.en[k] != null ? T.en[k] : k; }
  var OUTW = { en: { replied: 'Replied', call: 'Call', proposal: 'Proposal', won: 'Won', lost: 'Lost' }, he: { replied: 'ענו', call: 'שיחה', proposal: 'הצעה', won: 'נסגר', lost: 'לא רלוונטי' } };
  function ow(k) { return OUTW[lang()][k] || OUTW.en[k] || k; }

  /* ---------- helpers ---------- */
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"'`]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[c]; }); }
  function link(u) { u = String(u || '').trim(); return /^https:\/\/[^\s"'<>`\\]+$/i.test(u) ? u : ''; }
  function cut(s, n) { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; }
  function safe(f, d) { try { var v = f(); return v == null ? d : v; } catch (e) { return d; } }
  function pd(s) { var x = X(); if (x && x.pd) return x.pd(s); var v = Date.parse(s); return v; }
  function on() { var j = J(); return !!(j && safe(function () { return j.status().connected; }, false)); }
  function failed() { var x = X(); return !!(x && safe(function () { return x.failed(); }, false)); }
  function hm(ts) { var d = new Date(ts); if (isNaN(d)) return ''; try { return d.toLocaleTimeString(lang() === 'he' ? 'he-IL' : 'en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jerusalem' }); } catch (e) { return d.toTimeString().slice(0, 5); } }
  function day(ts) { var d = new Date(ts); if (isNaN(d)) return ''; try { return d.toLocaleDateString(lang() === 'he' ? 'he-IL' : 'en-GB', { day: 'numeric', month: 'short', timeZone: 'Asia/Jerusalem' }); } catch (e) { return ''; } }
  function armed(k) { var a = S.arm[k]; return a && Date.now() - a < 5000; }
  function arm(k) { S.arm[k] = Date.now(); render(); setTimeout(function () { if (S.arm[k] && Date.now() - S.arm[k] >= 5000) { delete S.arm[k]; render(); } }, 5100); }
  function aps() { var j = J(); return safe(function () { return j.approvals.list(); }, []); }
  function apById(id) { return aps().filter(function (a) { return String(a.id) === String(id); })[0] || null; }
  function textOf(a) { var j = J(); return String(safe(function () { return j.approvals.textOf(a); }, '') || ''); }
  var IDN = { jfrog: 'JFrog', sysaid: 'SysAid', maptiler: 'MapTiler', sensiai: 'Sensi.ai', paloalto: 'Palo Alto Networks', sqlink: 'SQLink', roboticimaging: 'Robotic Imaging', framesecurity: 'Frame Security', waysecurity: 'Way Security', plutosecurity: 'Pluto Security', superplay: 'SuperPlay', sciplay: 'SciPlay', realplay: 'RealPlay', cato: 'Cato Networks', hio: 'HiO' };
  function idName(a) { var m = /^[a-z]+-\d{3,4}-([a-z0-9]+)/i.exec(String((a && a.id) || '')); if (!m) return ''; var k = m[1].toLowerCase(); return IDN[k] || k.charAt(0).toUpperCase() + k.slice(1); } /* 16.1: app-1118-jfrog -> JFrog */
  function whoOf(a) { var ch = /\bto\s+([^\s@]+@[^\s,;)]+)/i.exec(String(a.channel || '')); return cut(a.to || a.label || a.subject || (ch && ch[1]) || idName(a) || (a.kind ? chan(a.kind) : '') || t('kDraft'), 60); } /* 15.6: a row with no name shows its address, never just "email" */
  function whyNow(a) {
    var x = X(), s = x ? safe(function () { return x.whyNow(a); }, '') : '';
    if (a && a.kind === 'template' && !(a.gist || a.why_now)) return t('tplWhy'); /* 15.5: the two fixed phrases j13 writes, in the app's language */
    if (a && a.channel && String(s) === String(a.channel)) return chan(a.channel); /* j13 falls back to the raw channel key */
    if (a && a.kind === 'application' && !(a.gist || a.why_now)) s = String(s || '').replace(/^Fit (\d+)\/100/, t('fit') + ' $1/100').replace(/(^| · )posted /, '$1' + t('posted') + ' ');
    return s;
  }
  /* 15.5: the sender line in the app's language (j13's senderText is English only) */
  function senderTx() {
    var x = X(); if (!x) return '';
    if (safe(function () { return J().control.paused(); }, false)) return t('sPaused');
    var s = safe(function () { return x.sender ? x.sender() : null; }, null);
    if (!s) return safe(function () { return x.failed(); }, false) ? t('sNot') : t('sNone');
    var tr = function (v) { var m = lang() === 'he' && SFIX[String(v || '')]; return m || v || ''; }; /* j13's fixed reason / fix phrases; the rest comes from the run itself */
    return s.ok ? (s.sent ? t('sOk') : t('sOkC')) + ' ' + ago(s.t) : t('sBad') + ': ' + tr(s.reason) + (s.fix ? ' · ' + tr(s.fix) : '');
  }
  function lintOf(a) { var L = X() && X().state && X().state.lint; return (L && a && L[a.id]) || { flags: [], hard: false }; }
  function outcomeOf(a) { return a.outcome || (a.replied_at ? 'replied' : ''); }
  function isTpl(a) { return a && (a.kind === 'template' || a.label === 'Template'); }
  function pull() { /* rank + lint feed j13's shared state (window.j8x.state), so desk() and batches() see them */
    var j = J(), x = X(); if (!j || !x || !on()) return;
    if (j.rank && Date.now() - S.rankAt > 6e4) { S.rankAt = Date.now(); j.rank().then(function (R) { if (Array.isArray(R)) { x.state.rank = R; soon(); } }, function () {}); }
    if (j.lint && Date.now() - S.lintAt > 6e4) { S.lintAt = Date.now(); j.lint().then(function (L) { if (L && typeof L === 'object') { x.state.lint = L; soon(); } }, function () {}); }
  }

  /* ---------- sound + touch feedback (decisions only; Settings → Sound) ---------- */
  var AC = null;
  function soundOn() { try { return localStorage.getItem('j8:sound') !== 'off'; } catch (e) { return true; } }
  function tone(kind) {
    try { if (navigator.vibrate) navigator.vibrate(kind === 'stop' ? [6, 40, 6] : 8); } catch (e) {}
    if (!soundOn()) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
      var n = AC.currentTime, F = { go: [740, 988], hold: [523, 523], stop: [440, 330], done: [659, 880] }[kind] || [600, 600];
      var o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine';
      o.frequency.setValueAtTime(F[0], n); o.frequency.exponentialRampToValueAtTime(F[1], n + 0.08);
      g.gain.setValueAtTime(0.0001, n); g.gain.exponentialRampToValueAtTime(0.06, n + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, n + (kind === 'hold' ? 0.06 : 0.14));
      o.connect(g); g.connect(AC.destination); o.start(n); o.stop(n + 0.16);
    } catch (e) {}
  }

  /* ---------- the deck: every decision waiting for Dave, money-first (j13 desk order), held ones last ---------- */
  function deck(all) {
    var x = X(); if (!x) return [];
    var D = safe(function () { return x.desk(); }, null); if (!D) return [];
    var L = D.top.concat(D.rest).concat((D.ready || []).map(function (a) { return { k: 'hand', id: 'h:' + a.id, a: a }; })).concat((D.steps || []).map(function (tk) { return { k: 'tk', id: tk.id, t: tk }; }));
    L = L.filter(function (c) { return !S.gone[c.id]; });
    if (restHide()) L = L.filter(function (c) { return !isDMc(c); }); /* 16.8 rest day: nothing that messages a person */
    var isD = function (c) { return c.k === 'ap' && c.a && c.a.kind === 'design'; }, pn = function (a) { var v = Number(a.pin != null ? a.pin : a.priority); return isNaN(v) ? 99 : v; };
    L = L.filter(isD).map(function (c) { return { k: 'design', id: c.id, a: c.a }; }).sort(function (a, b) { return pn(a.a) - pn(b.a) || String(a.a.created || '').localeCompare(String(b.a.created || '')); }).concat(L.filter(function (c) { return !isD(c); })); /* 15.3: design choices first */
    var fc = faCard(); if (fc && !(restHide() && isDMc(fc))) { delete S.held[fc.id]; L = [fc].concat(L.filter(function (c) { return String(c.id) !== String(fc.id); })); } /* 16.10: opened from the phone push = first */
    var A = L.filter(function (c) { return !S.held[c.id]; });
    return all ? A.concat(L.filter(function (c) { return S.held[c.id]; }).map(function (c) { c.wasHeld = 1; return c; })) : A;
  }
  /* 16.10 (b-1125-06): a tap on a new-draft push opens ./?approve=<id>. That draft (pending, not an idea) is the first card on Home with its full
     text and Go / Hold / Stop; Go goes through the signed-in app (J8.approvals.approve, RLS member only) with Undo as always.
     The id waits in sessionStorage through sign-in; a draft that is already decided gives one toast and is dropped. */
  function faCard() {
    var id = S.fa; if (!id) return null; var a = apById(id);
    if (!a) return null;
    if ((a.status && a.status !== 'pending') || a.source === 'j8nix-app' || S.gone[a.id]) return null;
    return { k: a.kind === 'design' ? 'design' : 'ap', id: a.id, a: a, fromPush: 1 };
  }
  function faCheck() {
    var id = S.fa; if (!id || !on()) return; var a = apById(id);
    if (!a && !aps().length) return; /* not loaded yet */
    if (faCard()) { /* Go gets focus while nothing else has it (a data refresh redraws the card) */
      setTimeout(function () { var ae = sr.activeElement; if (ae && ae.id !== 'j2main') return; var q = window.CSS && CSS.escape ? CSS.escape(String(id)) : id, b = sr.querySelector('[data-card="' + q + '"] [data-x="go"],[data-card="' + q + '"] [data-x="dgo"]:not([disabled])'); if (b) try { b.focus({ preventScroll: true }); } catch (e) {} }, 0); return; }
    var decided = a && !S.gone[a.id]; faClear(); if (decided || !a) setTimeout(function () { say(t('pushDone')); }, 0);
  }
  function faClear() { S.fa = ''; try { sessionStorage.removeItem('j8:fa'); } catch (e) {} }
  function cardTitle(c) {
    if (c.k === 'batch') return cut(c.b.label, 70) + ' · ' + c.b.L.length;
    if (c.k === 'tk') return cut(c.t.title || c.t.id, 110);
    return whoOf(c.a);
  }
  function kindChip(c) {
    var m = { rep: ['k-rep', t('kReply')], batch: ['', t('kBatch')], ap: ['', isTpl(c.a) ? t('kTpl') : t('kDraft')], tk: ['k-tk', t('kStep')], hand: ['k-tk', t('kHand')], design: ['k-des', t('kDesign')] }[c.k] || ['', ''];
    return '<span class="kind ' + m[0] + '">' + esc(m[1]) + (c.fromPush ? ' · ' + esc(t('fromPush')) : '') + (c.wasHeld ? ' · ' + esc(t('held')) : '') + '</span>';
  }
  /* 15.3: design choice options: [{key,name,image,link}] from extra.options; one short phrase per option from the body line "<key> · <name> - <phrase>" or "<name> - <phrase>" */
  function fill(s, n) { return String(s).split('{n}').join(n); }
  function dOpts(a) {
    var lines = String(a.body || '').split('\n');
    return (Array.isArray(a.options) ? a.options : []).filter(function (o) { return o && o.key != null && o.name; }).slice(0, 6).map(function (o) {
      var k = String(o.key), nm = String(o.name), ln = lines.filter(function (l) { var x = l.trim(); return (x.indexOf(k) === 0 && /^\s*[\u00b7.)\-:]/.test(x.slice(k.length))) || (x.indexOf(nm) === 0 && /^\s*[\u00b7\-\u2013\u2014:(]/.test(x.slice(nm.length))); })[0] || '';
      var m = /\s[-\u2013\u2014:]\s+(.+)$/.exec(ln);
      return { key: k, name: String(o.name), image: link(o.image), link: link(o.link), say: m ? cut(m[1], 60) : '' };
    });
  }
  function dPick(a) { var k = S.pick[a.id] != null ? S.pick[a.id] : a.chosen != null ? String(a.chosen) : ''; return dOpts(a).some(function (o) { return o.key === k; }) ? k : ''; }
  function key(k) { return '<kbd aria-hidden="true">' + k + '</kbd>'; }
  /* 17.4 (Dave, 1 Dec 2026): a comment on any single message, so J8NIX knows what to change on that one item */
  function cmtBox(id) { var he = lang() === 'he';
    if (S.cmt !== id) return '<button type="button" class="lnk" data-x="cmt" data-id="' + esc(id) + '">' + esc(he ? 'להגיב' : 'Comment') + '</button>';
    return '<div class="cmtb"><label class="sr" for="j8cm">' + esc(he ? 'התגובה שלך על ההודעה הזו' : 'Your comment on this message') + '</label><textarea id="j8cm" rows="2" dir="auto" placeholder="' + esc(he ? 'מה לשנות או לעשות עם ההודעה הזו?' : 'What should J8NIX change or do with this one?') + '"></textarea>'
      + '<div class="acts two"><button type="button" class="b go" data-x="cmt-send" data-id="' + esc(id) + '">' + esc(he ? 'שליחה ל-J8NIX' : 'Send to J8NIX') + '</button><button type="button" class="b" data-x="cmt">' + esc(t('cancel')) + '</button></div></div>'; }
  function cardHtml(c, inList, total) {
    var h = cardBody(c, inList, total);
    if (!inList && total) h = h.replace('<div class="ch">', '<div class="ch"><span class="no" aria-label="1 ' + esc(t('of')) + ' ' + total + '">1/' + total + '</span>');
    if (!inList) h = h.replace('<div class="acts', '<div class="tear" aria-hidden="true"></div><div class="acts'); /* the ticket's tear line sits above the decision */
    return h;
  }
  function cardBody(c, inList, total) {
    var h = '<article class="card" data-card="' + esc(c.id) + '">' + (inList ? '' : '<div class="ch">' + kindChip(c) + '</div><h3 dir="auto">' + esc(cardTitle(c)) + '</h3>');
    var hold = inList ? '' : '<button type="button" class="b" data-x="hold" data-id="' + esc(c.id) + '">' + esc(t('hold')) + key('H') + '</button>';
    if (c.k === 'rep') {
      var a = c.a, cur = outcomeOf(a);
      h += '<p class="why">' + esc(t('sentOn')) + ' ' + esc(day(pd(a.sent_at))) + ' · ' + esc(ow(cur || 'replied')) + '</p>';
      h += '<div class="acts-q"><p class="ocq">' + esc(t('ocQ')) + '</p></div><div class="acts four">' + ['call', 'proposal', 'won', 'lost'].map(function (w) { return '<button type="button" class="b sm" data-x="oc" data-w="' + w + '" data-id="' + esc(a.id) + '" aria-pressed="' + (cur === w) + '">' + esc(ow(w)) + '</button>'; }).join('') + '</div>';
      if (!inList) h += '<div class="sub"><button type="button" class="lnk" data-x="hold" data-id="' + esc(c.id) + '">' + esc(t('hold')) + '</button></div>';
    } else if (c.k === 'batch') {
      var b = c.b, n = b.L.length, op = S.bprev === b.k;
      h += '<p class="why">' + n + ' ' + esc(t('people')) + ' · ' + esc(t('once')) + (b.hard ? ' · ' + b.hard + ' ' + esc(t('leftOut')) : '') + '</p>';
      b.L.slice(0, op ? 50 : 3).forEach(function (x) { h += '<div class="prev"><b dir="auto">' + esc(whoOf(x)) + '</b><p dir="auto">' + esc(cut(op ? textOf(x) : whyNow(x), op ? 220 : 80)) + '</p>' + (op ? '<div class="sub">' + cmtBox(x.id) + '</div>' : '') + '</div>'; });
      if (n > 3 && !op) h += '<p class="meta">+ ' + (n - 3) + ' ' + esc(t('moreN')) + '</p>';
      h += '<div class="acts two"><button type="button" class="b go" data-x="batch-go" data-id="' + esc(b.k) + '"' + (S.busy ? ' disabled' : '') + '>' + esc(t('goAll')) + ' ' + n + (inList ? '' : key('G')) + '</button>' + (hold || '<span></span>') + '</div>';
      if (!op) h += '<div class="sub"><button type="button" class="lnk" data-x="bprev" data-id="' + esc(b.k) + '">' + esc(t('readAll')) + '</button></div>';
    } else if (c.k === 'ap') {
      var ap = c.a, tx = textOf(ap), li = lintOf(ap), plan = !!(ap.no_send || (ap.extra && ap.extra.no_send));
      var why = whyNow(ap), sub = ap.subject && ap.subject !== ap.to ? cut(ap.subject, 90) : '';
      h += '<p class="why" dir="auto">' + esc([why, sub].filter(Boolean).join(' · ')) + '</p>';
      if (ap.channel) h += '<p class="meta" dir="auto">' + esc(t('where')) + ': ' + esc(cut(chan(ap.channel), 60)) + '</p>';
      var hard = (li.flags || []).filter(function (f) { return /^HARD:/.test(f); }).map(function (f) { return f.replace(/^HARD:\s*/, ''); });
      if (li.hard && hard.length) h += '<p class="warn" dir="auto">' + esc(t('blocked')) + ' ' + esc(cut(hard.join(' · '), 160)) + '</p>';
      if (S.edit === ap.id) {
        h += '<label class="sr" for="j2ed">' + esc(t('change')) + '</label><textarea class="ed" id="j2ed" data-ed="1" dir="auto">' + esc(S.editTx) + '</textarea>'
          + '<div class="acts two"><button type="button" class="b go" data-x="ed-save" data-id="' + esc(ap.id) + '">' + esc(t('save')) + '</button><button type="button" class="b" data-x="ed-x">' + esc(t('cancel')) + '</button></div>';
      } else {
        if (tx) h += '<div class="txt' + (S.full[ap.id] ? ' all' : '') + '" dir="auto">' + esc(tx) + '</div>' + (tx.length > 320 && !S.full[ap.id] ? '<button type="button" class="more" data-x="full" data-id="' + esc(ap.id) + '">' + esc(t('readAll')) + '</button>' : '');
        var hb = li.hard && armed('hb-' + ap.id), sk = armed('st-' + ap.id);
        h += '<div class="acts"><button type="button" class="b go' + (hb ? ' arm' : '') + '" data-x="go" data-id="' + esc(ap.id) + '">' + esc(hb ? t('hardAgain') : t('go')) + (inList ? '' : key('G')) + '</button>'
          + (hold || '') + '<button type="button" class="b stop' + (sk ? ' arm' : '') + '" data-x="stop" data-id="' + esc(ap.id) + '">' + esc(sk ? t('tapStop') : t('stop')) + (inList ? '' : key('X')) + '</button></div>';
        h += '<div class="sub">' + (!plan && !isTpl(ap) ? '<button type="button" class="lnk" data-x="ed" data-id="' + esc(ap.id) + '">' + esc(t('change')) + '</button>' : '') + cmtBox(ap.id) + '</div>';
      }
    } else if (c.k === 'design') {
      var da = c.a, O = dOpts(da), pk = dPick(da), po = O.filter(function (o) { return o.key === pk; })[0], dk = armed('st-' + da.id);
      if (da.subject && da.subject !== whoOf(da)) h += '<p class="why" dir="auto">' + esc(cut(da.subject, 120)) + '</p>';
      h += '<div class="opts" role="group" aria-label="' + esc(t('pickOne')) + '">' + O.map(function (o, i) {
        var on2 = o.key === pk;
        return '<div class="opt' + (on2 ? ' on' : '') + '"><button type="button" class="ob2" data-x="pick" data-id="' + esc(da.id) + '" data-w="' + esc(o.key) + '" aria-pressed="' + on2 + '">'
          + (o.image ? '<span class="pic"><img src="' + esc(o.image) + '" alt="" loading="' + (i ? 'lazy' : 'eager') + '" decoding="async"></span>' : '')
          + '<span class="on-l"><i class="dot" aria-hidden="true"></i><b dir="auto">' + esc(o.name) + '</b>' + (o.say ? '<small dir="auto">' + esc(o.say) + '</small>' : '') + '</span></button>'
          + (o.link ? '<a class="lnk sm" href="' + esc(o.link) + '" target="_blank" rel="noopener noreferrer">' + esc(t('seeFull')) + '<span class="sr"> · ' + esc(o.name) + '</span></a>' : '') + '</div>'; }).join('') + '</div>';
      h += '<div class="acts dz' + (inList ? ' one' : '') + '"><button type="button" class="b go" data-x="dgo" data-id="' + esc(da.id) + '"' + (po ? '' : ' disabled') + '>' + esc(po ? fill(t('goPick'), po.name) : t('pickFirst')) + (inList || !po ? '' : key('G')) + '</button>' + (hold || '')
        + '<button type="button" class="b stop' + (dk ? ' arm' : '') + '" data-x="stop" data-id="' + esc(da.id) + '">' + esc(dk ? t('tapStop') : t('noneOf')) + (inList ? '' : key('X')) + '</button></div>';
    } else if (c.k === 'hand') {
      var ha = c.a, htx = textOf(ha), hl = link(ha.link), hk = armed('hs-' + ha.id);
      if (ha.channel) h += '<p class="why" dir="auto">' + esc(cut(chan(ha.channel), 60)) + '</p>';
      if (htx) h += '<div class="txt" dir="auto">' + esc(htx) + '</div>';
      h += '<div class="acts"><button type="button" class="b go" data-x="copyopen" data-id="' + esc(ha.id) + '">' + esc(htx ? (hl ? t('copyOpen') : t('copy')) : t('open')) + '</button>' + (hold || '')
        + '<button type="button" class="b' + (hk ? ' arm cf' : '') + '" data-x="handsent" data-id="' + esc(ha.id) + '">' + esc(hk ? t('tapStop') : t('markSent')) + '</button></div>';
    } else if (c.k === 'tk') {
      var tk = c.t, tl = link(tk.link), dk = armed('tk-' + tk.id);
      if (tk.why) h += '<p class="why" dir="auto">' + esc(cut(tk.why, 220)) + '</p>';
      if (tk.action) h += '<div class="txt" dir="auto">' + esc(tk.action) + '</div>';
      h += '<div class="acts"><button type="button" class="b go' + (dk ? ' arm cf' : '') + '" data-x="done" data-id="' + esc(tk.id) + '">' + esc(dk ? t('tapStop') : t('done')) + (inList ? '' : key('G')) + '</button>' + (hold || '')
        + (tl ? '<a class="b" href="' + esc(tl) + '" target="_blank" rel="noopener noreferrer">' + esc(tk.link_text && tk.link_text.length < 18 ? tk.link_text : t('open')) + '</a>' : '<span></span>') + '<button type="button" class="b" data-x="tkopen" data-id="' + esc(tk.id) + '">' + esc(t('tk_more')) + '</button></div>'; /* 17.0: the task's own screen */
    }
    return h + '</article>';
  }

  /* ---------- spaces ---------- */
  function glance() {
    var x = X(), sc = x ? safe(function () { return x.score(); }, null) : null, L = deck().length, none = !on() && !aps().length;
    var se = sc ? sc.sent : 0, re = sc ? sc.rep : 0;
    return '<div class="tick"><b>' + esc(none ? '…' : L) + '</b><span><em>' + esc(t('waiting')) + '</em><small>' + esc(none ? t('loading') : se + ' ' + t('sentW') + ' · ' + re + ' ' + (re === 1 ? t('repW1') : t('repW')) + ' · ' + t('d7')) + '</small></span></div>' + stallLine() + pulse();
  }
  /* 15.9 stall alarm (backlog r-1125-01). Approved by you, not sent yet: counted from approval, or from the end of the hold.
     Same rule as the server alarm j8private.stall_tick and the MVP bar no_stuck: approved/edited, not a template or design, no sent_at.
     6 h or more = Stuck (red word + clock glyph); less = Going out (blue, moving). Tap = Queue. */
  var STALL_MS = 6 * 36e5;
  function stallItems() {
    var now = Date.now();
    return (aps() || []).map(function (a) {
      if (!a || !/^(approved|edited)$/.test(a.status || '') || a.kind === 'template' || a.kind === 'design' || a.label === 'Template' || a.sent_at) return null;
      var d = pd(a.decided_at), hu = pd(a.hold_until); if (isNaN(d)) return null;
      var b = isNaN(hu) ? d : Math.max(d, hu); return b <= now ? b : null; /* still inside its hold = not counted yet */
    }).filter(function (b) { return b !== null; });
  }
  function ageTx(ms) {
    var m = Math.max(1, Math.floor(ms / 6e4)), h = Math.floor(ms / 36e5), dd = Math.floor(ms / 864e5), he = lang() === 'he';
    if (m < 60) return he ? (m === 1 ? 'דקה' : m === 2 ? 'שתי דקות' : m + ' דקות') : m + ' min';
    if (h < 48) return he ? (h === 1 ? 'שעה' : h === 2 ? 'שעתיים' : h + ' שעות') : h + ' h';
    return he ? (dd === 2 ? 'יומיים' : dd + ' ימים') : dd + ' days';
  }
  function stallLine() {
    var B = stallItems(); if (!B.length) return '';
    var old = Math.min.apply(null, B), age = Date.now() - old, stuck = age >= STALL_MS, n = B.length;
    var lead = stuck ? (n === 1 ? t('stall1') : fill(t('stallN'), n)) : fill(t('goingN'), n), when = n === 1 ? ageTx(age) : fill(t('oldestW'), ageTx(age)), sw = t(n === 1 ? 'stuckW' : 'stuckN');
    return '<button type="button" class="sig stl' + (stuck ? ' bad' : ' mv') + '" data-x="sp" data-id="queue" aria-label="' + esc((stuck ? sw + ': ' : '') + lead + ', ' + when + '. ' + t('stallSee')) + '">'
      + (stuck ? glyph('late').replace('g-late', 'g-late dl-late') : glyph('run')) + '<span>' + (stuck ? '<b>' + esc(sw) + '</b> · ' : '') + esc(lead + ' · ' + when) + '</span>' + chev() + '</button>';
  }
  function pulse() {
    var j = J(), now = Date.now(), from = now - 864e5, R = safe(function () { return j.runs.list(); }, []), ok = 0, bad = 0;
    var ticks = R.map(function (r) { var tt = pd(r.ended || r.started); if (isNaN(tt) || tt < from || tt > now + 6e4) return ''; if (r.status === 'failed') bad++; else if (r.status === 'ok') ok++;
      var p = Math.max(0, Math.min(100, (tt - from) / 864e5 * 100));
      return '<i class="' + (r.status === 'failed' ? 'f' : r.status === 'ok' ? '' : 'n') + '" style="inset-inline-start:' + p.toFixed(2) + '%"></i>'; }).join('');
    var lbl = t('pulse') + ': ' + ok + ' ' + t('okW') + ', ' + bad + ' ' + t('failedW');
    return '<div class="pulse" role="img" aria-label="' + esc(lbl) + '">' + ticks + '</div><div class="pl"><span>' + esc(t('h24')) + '</span><span>' + esc(ok + ' ' + t('okW') + (bad ? ' · ' + bad + ' ' + t('failedW') : '')) + '</span><span>' + esc(t('now')) + '</span></div>';
  }
  /* ---------- 15.8 deal room (backlog b-1125-25). One card per warm reply, from public.j8_deals (J8.deals): a trigger on
     j8_outcomes makes it, pg_cron raises one alert when the next step is late. Top of Today, late first; tap to open:
     stage, next step + due, times offered, a prep brief and the proof pack. Late = red word + clock glyph, never colour alone. ---------- */
  var DSTG = ['reply', 'demo_booked', 'demo_done', 'proposal', 'procurement', 'paid'], PF = ['data_flow', 'privacy', 'security', 'accessibility'];
  var DSTEP = { 'Reply and book a demo': 'ds_reply', 'Prepare the demo': 'ds_prep', 'Follow up on the proposal': 'ds_prop' };
  function dealsAll() { var j = J(); return (safe(function () { return j.deals ? j.deals.list() : []; }, []) || []); }
  function dealById(id) { return dealsAll().filter(function (d) { return String(d.id) === String(id); })[0] || null; }
  function dealsOpen() { var now = Date.now(); return dealsAll().filter(function (d) { return d.stage !== 'paid' && d.stage !== 'lost'; }).sort(function (a, b) {
    var x = pd(a.next_due_at), y = pd(b.next_due_at); x = isNaN(x) ? Infinity : x; y = isNaN(y) ? Infinity : y; return (x < now ? 0 : 1) - (y < now ? 0 : 1) || x - y; }); }
  function dStep(d) { var s = String(d.next_step || ''); return DSTEP[s] ? t(DSTEP[s]) : s; }
  function dLate(d) { var v = pd(d.next_due_at); return !isNaN(v) && v < Date.now(); }
  function dWhen(v) { if (isNaN(v)) return ''; var k = dayKey(v); return (k === dayKey(Date.now()) ? t('todayL') : day(v)) + ' ' + hm(v); }
  function dProof(d) { var P = Array.isArray(d.proof) ? d.proof : []; return PF.map(function (k) { return P.filter(function (p) { return p && p.key === k; })[0] || { key: k, done: false, link: null }; }); }
  function ilParts(ms) { var o = {}; try { new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = p.value; }); } catch (e) { return null; } return o; }
  function toIL(ms) { var o = isNaN(ms) ? null : ilParts(ms); return o ? o.year + '-' + o.month + '-' + o.day + 'T' + o.hour + ':' + o.minute : ''; } /* for <input type="datetime-local">: Israel wall clock */
  function fromIL(v) { var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(v || '')); if (!m) return null;
    var g = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]), o = ilParts(g); if (!o) return null;
    var off = Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour % 24, +o.minute) - g, ms = g - off, o2 = ilParts(ms); /* second pass for the DST edge */
    if (o2) { var off2 = Date.UTC(+o2.year, +o2.month - 1, +o2.day, +o2.hour % 24, +o2.minute) - ms; ms = g - off2; }
    return new Date(ms).toISOString(); }
  function vDeals() {
    var D = dealsOpen(); if (!D.length) return '';
    var h = '<section class="grp dl" aria-labelledby="dlh"><h2 id="dlh">' + esc(t('deals')) + ' · ' + D.length + '</h2><div class="rows">';
    h += D.map(function (d) {
      var k = String(d.id), op = S.open['d:' + k], nid = 'dn-' + k.replace(/[^a-z0-9_-]/gi, ''), late = dLate(d), v = pd(d.next_due_at), si = DSTG.indexOf(d.stage), br = d.brief || {};
      var due = isNaN(v) ? t('noDue') : late ? t('lateW') + ' · ' + dWhen(v) : t('dueW') + ' ' + dWhen(v);
      var track = '<span class="dtr" aria-hidden="true">' + DSTG.map(function (s, i) { return '<i' + (i <= si ? ' class="on"' : '') + '></i>'; }).join('') + '</span>';
      var bd = '';
      if (op) {
        var ed = S.dEd && S.dEd.id === k, P = dProof(d), nr = P.filter(function (p) { return p.done; }).length, SL = Array.isArray(d.slots) ? d.slots : [];
        bd = '<div class="bd ag dbd" id="db-' + nid + '">';
        bd += '<p class="dh2">' + esc(t('stageW')) + '</p><div class="seg dst" role="group" aria-label="' + esc(t('stageW')) + '">' + DSTG.map(function (s) {
          return '<button type="button" class="b sm" data-x="dstage" data-w="' + s + '" data-id="' + esc(k) + '" aria-pressed="' + (d.stage === s) + '">' + esc(t('d_' + s)) + '</button>'; }).join('') + '</div>';
        if (ed) bd += '<div class="dform"><label for="dstep-' + nid + '">' + esc(t('stepL')) + '</label><input id="dstep-' + nid + '" type="text" maxlength="200" dir="auto" data-dl="step" value="' + esc(S.dEd.step) + '">'
          + '<label for="ddue-' + nid + '">' + esc(t('dueL')) + '</label><input id="ddue-' + nid + '" type="datetime-local" data-dl="due" value="' + esc(S.dEd.due) + '">'
          + '<p class="dh2">' + esc(t('linksW')) + '</p>' + PF.map(function (q) { return '<label for="dlk-' + q + '-' + nid + '">' + esc(t('pf_' + q)) + '</label><input id="dlk-' + q + '-' + nid + '" type="url" inputmode="url" dir="ltr" placeholder="https://" data-dl="lk_' + q + '" value="' + esc(S.dEd['lk_' + q] || '') + '">'; }).join('')
          + '<div class="acts two"><button type="button" class="b go" data-x="dsave" data-id="' + esc(k) + '">' + esc(t('saveW')) + '</button><button type="button" class="b" data-x="dcancel" data-id="' + esc(k) + '">' + esc(t('cancel')) + '</button></div></div>';
        else bd += '<p><b>' + esc(t('nextW')) + '</b> <bdi>' + esc(dStep(d) || '—') + '</bdi>' + (isNaN(v) ? '' : ' · <span class="' + (late ? 'dlate' : 'dwait') + '">' + esc(due) + '</span>') + '</p><div class="sub"><button type="button" class="lnk sm" data-x="dedit" data-id="' + esc(k) + '">' + esc(t('chStep')) + '</button></div>';
        if (SL.length) bd += '<p class="dh2">' + esc(t('slotsW')) + '</p><ul class="dli">' + SL.slice(0, 6).map(function (s) { var sv = pd(s && s.at); return '<li><bdi>' + esc((isNaN(sv) ? String((s && s.at) || '') : dWhen(sv)) + (s && s.where ? ' · ' + s.where : '') + (s && s.state === 'offered' ? ' · ' + t('offeredW') : '')) + '</bdi></li>'; }).join('') + '</ul>';
        bd += '<p class="dh2">' + esc(t('briefW')) + '</p><dl class="dbr">' + [['whoW', br.who], ['orgW', br.org], ['askedW', br.asked], ['weSent', br.sent]].filter(function (r) { return r[1]; }).map(function (r) { return '<dt>' + esc(t(r[0])) + '</dt><dd><bdi>' + esc(cut(r[1], 400)) + '</bdi></dd>'; }).join('') + '</dl>';
        bd += '<p class="dh2">' + esc(t('proofW')) + ' · ' + esc(t('readyN').replace('{n}', nr).replace('{d}', P.length)) + '</p><div class="rows dpf">' + P.map(function (p) { var lk = link(p.link);
          return '<div class="dpr"><button type="button" class="ck" role="checkbox" aria-checked="' + !!p.done + '" data-x="dproof" data-w="' + esc(p.key) + '" data-id="' + esc(k) + '"><i aria-hidden="true"></i><span>' + esc(t('pf_' + p.key)) + '</span></button>' + (lk ? '<a class="lnk sm" href="' + esc(lk) + '" target="_blank" rel="noopener noreferrer">' + esc(t('openW')) + '</a>' : '') + '</div>'; }).join('') + '</div>';
        var la = armed('dl-' + k); bd += '<div class="sub"><button type="button" class="' + (la ? 'b sm stop arm' : 'lnk sm dlost') + '" data-x="dstage" data-w="lost" data-id="' + esc(k) + '">' + esc(la ? t('tapStop') : t('markLost')) + '</button></div></div>';
      }
      return '<div class="row rt dr' + (late ? ' is-late' : '') + '"><div class="rh"><button type="button" class="rx" data-x="dexp" data-id="' + esc(k) + '" aria-expanded="' + !!op + '"' + (op ? ' aria-controls="db-' + nid + '"' : '') + '>' + glyph('late').replace('g-late', late ? 'g-late dl-late' : 'g-late dl-wait')
        + '<span class="ph"><b id="' + nid + '"><bdi>' + esc(cut(br.org || br.who || (d.approval_id && apById(d.approval_id) ? whoOf(apById(d.approval_id)) : '') || t('lead1'), 60)) + '</bdi></b><small><span>' + esc(t('d_' + d.stage)) + '</span>' + track + ' · <bdi>' + esc(cut(dStep(d), 70)) + '</bdi> · <span class="' + (late ? 'dlate' : 'dwait') + '">' + esc(due) + '</span></small></span>' + chev() + '</button></div>' + bd + '</div>';
    }).join('');
    return h + '</div></section>';
  }
  /* ---------- 15.10 follow-up timer (backlog b-1125-24). The server stamps extra.followup_after (Israel date) on every sent
     item that needs one (trigger j8_approvals_followup, rule j8private.followup_rule). Due = that day has come, no answer or
     outcome yet, not switched off. Most late first, on top of Today (5, then a link to Queue) and Queue (all). Late = red word
     + clock glyph, never colour alone. Every action has Undo (j8_followup_mark 'undo', or reply 'clear'). ---------- */
  function fuDays(n) { var he = lang() === 'he'; return he ? (n === 1 ? 'יום' : n === 2 ? 'יומיים' : n + ' ימים') : n + (n === 1 ? ' day' : ' days'); }
  function fuDue() {
    if (restHide()) return []; /* 16.8 rest day */
    var today = dayKey(Date.now()), t0 = Date.parse(today + 'T00:00:00Z');
    return (aps() || []).filter(function (a) {
      var f = String(a.followup_after || '');
      return a.status === 'sent' && /^\d{4}-\d{2}-\d{2}$/.test(f) && f <= today && a.followup !== 'none' && !a.replied_at && !a.outcome
    }).map(function (a) { return { a: a, late: Math.round((t0 - Date.parse(a.followup_after + 'T00:00:00Z')) / 864e5) }; })
      .sort(function (x, y) { return y.late - x.late || String(x.a.followup_after).localeCompare(String(y.a.followup_after)) || (pd(x.a.sent_at) || 0) - (pd(y.a.sent_at) || 0); });
  }
  function vFollow(max) {
    var F = fuDue(); if (!F.length) return '';
    var show = max ? F.slice(0, max) : F;
    var h = '<section class="grp dl fu" aria-labelledby="fuh"><h2 id="fuh">' + esc(t('fuW')) + ' · ' + F.length + '</h2>' + (max ? '' : '<p class="meta top0">' + esc(t('fuHow')) + '</p>') + '<div class="rows">';
    h += show.map(function (it) {
      var a = it.a, k = String(a.id), op = S.open['f:' + k], nid = 'fn-' + k.replace(/[^a-z0-9_-]/gi, ''), late = it.late > 0;
      var when = late ? fill(t('fuLate'), fuDays(it.late)) : t('fuToday'), rule = a.followup_rule ? t('fr_' + a.followup_rule) : chan(a.kind || '');
      var bd = '';
      if (op) {
        var s = pd(a.sent_at), lk = link(a.link);
        bd = '<div class="bd ag dbd" id="fb-' + nid + '"><p><bdi>' + esc(cut(a.channel || '', 160)) + '</bdi></p>'
          + (isNaN(s) ? '' : '<p class="dh2">' + esc(fill(t('fuSent'), ageTx(Date.now() - s))) + ' · ' + esc(day(s)) + '</p>')
          + (lk ? '<div class="sub"><a class="lnk sm" href="' + esc(lk) + '" target="_blank" rel="noopener noreferrer">' + esc(t('openW')) + '</a></div>' : '')
          + '<div class="acts fua"><button type="button" class="b go" data-x="fu" data-w="done" data-id="' + esc(k) + '">' + esc(t('fuDid')) + '</button>'
          + '<button type="button" class="b" data-x="fu" data-w="snooze" data-id="' + esc(k) + '">' + esc(t('fuHold')) + '</button>'
          + '<button type="button" class="b" data-x="fu" data-w="replied" data-id="' + esc(k) + '">' + esc(t('fuRep')) + '</button>'
          + '<button type="button" class="b" data-x="fu" data-w="none" data-id="' + esc(k) + '">' + esc(t('fuNone')) + '</button></div></div>';
      }
      return '<div class="row rt dr' + (late ? ' is-late' : '') + '"><div class="rh"><button type="button" class="rx" data-x="fexp" data-id="' + esc(k) + '" aria-expanded="' + !!op + '"' + (op ? ' aria-controls="fb-' + nid + '"' : '') + '>' + glyph('late').replace('g-late', late ? 'g-late dl-late' : 'g-late dl-wait')
        + '<span class="ph"><b id="' + nid + '"><bdi>' + esc(cut(whoOf(a), 70)) + '</bdi></b><small><span>' + esc(rule) + '</span> · <span class="' + (late ? 'dlate' : 'dwait') + '">' + esc(when) + '</span></small></span>' + chev() + '</button></div>' + bd + '</div>';
    }).join('');
    h += '</div>' + (max && F.length > max ? '<div class="sub"><button type="button" class="lnk sm" data-x="sp" data-id="queue">' + esc(fill(t('fuMore'), F.length - max)) + '</button></div>' : '');
    return h + '</section>';
  }
  /* ---------- 16.12 Graduated autopilot (backlog b-1125-05). Read-only from rpc j8_autopilot_ready (J8.autopilotReady): a saved message
     shows here only when the server says ready (approved, still "Ask me", 10+ sent, 0 complaints, 80%+ sent as written). One card, the
     real numbers, tap for why. Turn on = J8.approvals.setAutopilot(id, 'hold') (rpc j8_template_autopilot, member only) with Undo back to
     'ask'; Not now hides it for 14 days (j8_members.prefs.apl_snooze, own row only). Nothing changes until Dave taps. ---------- */
  Object.assign(T.en, { aprW: 'Ready to send on its own', aprLine: '{s} sent · {c} complaints · {p} approved unchanged',
    aprWhy: 'You approved {a} of {r} drafts from this message without changing a word, and nobody asked to be removed.',
    aprHow: 'Turn on: new drafts from it wait 6 h, then go out unless you stop them. You can switch it back in Settings.',
    aprOn: 'Turn on', aprNo: 'Not now', aprOnT: 'Auto-send on, with a 6 h wait.', aprNoT: 'Hidden for 14 days.', aprBackT: 'Back to Ask me.',
    aprMore: '{n} more ready in Settings', aprPct: '{p} unchanged' });
  Object.assign(T.he, { aprW: 'מוכנה להישלח לבד', aprLine: '{s} נשלחו · {c} תלונות · {p} אושרו בלי שינוי',
    aprWhy: 'אישרת {a} מתוך {r} טיוטות מההודעה הזו בלי לשנות מילה, ואף נמען לא ביקש שיסירו אותו מהרשימה.',
    aprHow: 'הפעלה: טיוטות חדשות ממנה ממתינות 6 שעות ואז יוצאות, אלא אם עצרת. אפשר להחזיר בהגדרות.',
    aprOn: 'להפעיל', aprNo: 'לא עכשיו', aprOnT: 'שליחה לבד פועלת, עם המתנה של 6 שעות.', aprNoT: 'מוסתר ל־14 יום.', aprBackT: 'חזר ל"שאל אותי".',
    aprMore: 'עוד {n} מוכנות בהגדרות', aprPct: '{p} בלי שינוי' });
  S.apr = null; S.aprAt = 0; S.aprBusy = false;
  function pullApr(fresh) {
    var j = J(); if (!j || !j.autopilotReady || !on() || S.aprBusy || (!fresh && Date.now() - S.aprAt < 6e4)) return;
    S.aprBusy = true;
    j.autopilotReady(fresh).then(function (R) { S.aprBusy = false; S.aprAt = Date.now(); if (Array.isArray(R)) S.apr = R; soon(); }, function () { S.aprBusy = false; S.aprAt = Date.now(); soon(); });
  }
  function aprSnz() { var v = safe(function () { return J().prefs.get().apl_snooze; }, null); return v && typeof v === 'object' ? v : {}; }
  function aprReady() {
    var Z = aprSnz();
    return (S.apr || []).filter(function (r) {
      var a = r && r.ready === true ? apById(r.id) : null, z = a ? pd(Z[r.id]) : NaN;
      return a && (!a.autopilot || a.autopilot === 'ask') && !(Date.now() - z < 14 * 864e5);
    });
  }
  function aprPctOf(r) { return r && r.rate != null ? Math.round(Number(r.rate) * 100) + '%' : ''; }
  function vApr() {
    pullApr(); if (restHide()) return '';
    var R = aprReady(); if (!R.length) return '';
    var r = R[0], a = apById(r.id), k = String(r.id), op = !!S.open['apr:' + k], nid = 'an-' + k.replace(/[^a-z0-9_-]/gi, ''), id = esc(k);
    var line = t('aprLine').replace('{s}', r.sends).replace('{c}', Number(r.complaints) || 0).replace('{p}', aprPctOf(r));
    var bd = op ? '<div class="bd ag" id="ab-' + nid + '"><p>' + esc(t('aprWhy').replace('{a}', r.as_written).replace('{r}', r.reviewed)) + '</p><p class="meta">' + esc(t('aprHow')) + '</p>'
      + '<div class="acts two"><button type="button" class="b go" data-x="apr" data-w="on" data-id="' + id + '">' + esc(t('aprOn')) + '</button><button type="button" class="b" data-x="apr" data-w="no" data-id="' + id + '">' + esc(t('aprNo')) + '</button></div></div>' : '';
    return '<section class="grp apr" aria-labelledby="aprh"><h2 id="aprh">' + esc(t('aprW')) + '</h2><div class="rows"><div class="row rt"><div class="rh"><button type="button" class="rx" data-x="aexp" data-id="' + id + '" aria-expanded="' + op + '"' + (op ? ' aria-controls="ab-' + nid + '"' : '') + '>' + glyph('ok')
      + '<span class="ph"><b id="' + nid + '" dir="auto">' + esc(cut(tplName(a.label === a.id ? Object.assign({}, a, { label: '' }) : a), 60)) + '</b><small>' + esc(line) + '</small></span>' + chev() + '</button></div>' + bd + '</div></div>'
      + (R.length > 1 ? '<div class="sub"><button type="button" class="lnk sm" data-x="sp" data-id="set">' + esc(fill(t('aprMore'), R.length - 1)) + '</button></div>' : '') + '</section>';
  }
  function aprAct(id, w, el) {
    var j = J(), a = apById(id); if (!j || !a || !on()) { say(t('notConn')); return; }
    if (w === 'on') {
      if (!j.approvals.setAutopilot) return; el.disabled = true; tone('go');
      j.approvals.setAutopilot(id, 'hold').then(function () { S.open['apr:' + id] = false; pullApr(true); render(true);
        say(t('aprOnT'), function () { j.approvals.setAutopilot(id, 'ask').then(function () { pullApr(true); render(true); say(t('aprBackT')); }, fail); }); }, function (e) { el.disabled = false; fail(e); });
      return;
    }
    if (w === 'no') {
      if (!j.prefs) return; el.disabled = true; tone('hold');
      var Z = aprSnz(), prev = Z[id], z1 = Object.assign({}, Z); z1[id] = new Date().toISOString();
      j.prefs.set({ apl_snooze: z1 }).then(function () { S.open['apr:' + id] = false; render(true);
        say(t('aprNoT'), function () { var z2 = Object.assign({}, aprSnz()); if (prev) z2[id] = prev; else delete z2[id]; j.prefs.set({ apl_snooze: z2 }).then(function () { render(true); say(t('back')); }, fail); }); }, function (e) { el.disabled = false; fail(e); });
    }
  }
  function fuAct(id, w, el) {
    var j = J(), a = apById(id); if (!j || !a || !j.approvals.followup) return;
    el.disabled = true; tone(w === 'none' || w === 'snooze' ? 'hold' : 'done');
    var op = w === 'replied' ? j.approvals.reply(id, 'replied') : j.approvals.followup(id, w);
    var back = function () { (w === 'replied' ? j.approvals.reply(id, 'clear') : j.approvals.followup(id, 'undo')).then(function () { render(true); say(t('fuBack')); }, fail); };
    op.then(function () { S.open['f:' + id] = false; render(true); say(t({ done: 'fuDidT', snooze: 'fuHoldT', none: 'fuNoneT', replied: 'fuRepT' }[w]), back);
      var hh = sr.getElementById('fuh') || sr.getElementById('j2main'); if (hh) try { hh.setAttribute('tabindex', '-1'); hh.focus({ preventScroll: true }); } catch (e) {} }, function (e) { el.disabled = false; fail(e); });
  }
  function vToday() {
    pull();
    var L = deck(), h = '<h1 class="sr">' + esc(t('today')) + '</h1>' + vFollow(5) + vDeals() + glance();
    var first = L[0];
    h += '<div class="twin"><div><h2 class="sr">' + esc(t('deck')) + '</h2>';
    if (!first) {
      if (!on() && !aps().length) h += failed() ? '<button type="button" class="fail" data-x="retry">' + esc(t('fail')) + '</button>' : '<div class="skel" aria-label="' + esc(t('loading')) + '"></div>';
      else h += '<div class="clear"><img class="eight" src="brand/j8nix-mark-8-2026-11-17.svg" alt=""><p class="big">' + esc(t('clearT')) + '</p><p>' + esc(t('clearP')) + '</p>'
        + (Object.keys(S.held).length ? '<div class="sub" style="justify-content:center"><button type="button" class="lnk" data-x="unhold">' + esc(t('heldBack')) + ' (' + Object.keys(S.held).length + ')</button></div>' : '') + '</div>';
    } else h += '<div class="deck">' + (L.length > 2 ? '<div class="ghost g2"></div>' : '') + (L.length > 1 ? '<div class="ghost g1"></div>' : '') + cardHtml(first, false, L.length) + '</div>';
    h += '</div><aside class="next" aria-label="' + esc(t('upNext')) + '"><div class="deckh"><h2>' + esc(t('upNext')) + '</h2></div><div class="rows">'
      + L.slice(1, 8).map(function (c) { return '<div class="row"><div class="rh"><span class="ph"><b dir="auto">' + esc(cardTitle(c)) + '</b><small>' + kindChip(c).replace(/<[^>]+>/g, '') + '</small></span></div></div>'; }).join('') + '</div></aside></div>';
    return h;
  }
  function chev() { return '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>'; }
  function vQueue() {
    pull();
    var x = X(), L = deck(true), G = x ? safe(function () { return x.goingOut(); }, []).filter(function (a) { return a.kind !== 'design'; }) : [], O = x ? safe(function () { return x.sent30(); }, []) : [];
    var h = '<h1 class="sr">' + esc(t('queue')) + '</h1>' + restBand();
    if (failed()) h += '<button type="button" class="fail" data-x="retry">' + esc(t('fail')) + '</button>';
    h += vFollow(0);
    h += '<section class="grp"><h2>' + esc(t('waitingQ')) + ' · ' + L.length + '</h2>' + (L.length ? '<div class="rows">' + L.map(function (c) {
      return '<details class="row"' + (S.open[c.id] ? ' open' : '') + ' data-k="' + esc(c.id) + '"><summary><span class="ph"><b dir="auto">' + esc(cardTitle(c)) + '</b><small>' + kindChip(c).replace(/<[^>]+>/g, '') + '</small></span>' + chev() + '</summary>'
        + (S.open[c.id] ? '<div class="bd">' + cardHtml(c, true) + '</div>' : '') + '</details>'; }).join('') + '</div>' : '<p class="empty">' + esc(on() ? t('none') : t('loading')) + '</p>') + '</section>';
    if (G.length) h += '<section class="grp"><h2>' + esc(t('goneOut')) + ' · ' + G.length + '</h2><div class="rows">' + G.slice(0, 30).map(function (a) {
      var k = 'kl-' + a.id, ar = armed(k), hu = pd(a.hold_until), left = !isNaN(hu) && hu > Date.now() ? ' · ' + fill(t('soonGo'), hm(hu)) : '';
      return '<div class="row"><div class="rh"><span class="ph"><b dir="auto">' + esc(whoOf(a)) + '</b><small dir="auto">' + esc(chan(a.channel) + left) + '</small></span><button type="button" class="b sm stop' + (ar ? ' arm' : '') + '" data-x="kill" data-id="' + esc(a.id) + '">' + esc(ar ? t('tapKill') : t('kill')) + '</button></div></div>'; }).join('') + '</div></section>';
    if (O.length) h += '<section class="grp"><h2>' + esc(t('answer')) + ' · ' + O.length + '</h2><div class="rows">' + O.slice(0, 20).map(function (a) {
      var cur = outcomeOf(a);
      return '<div class="row"><div class="rh" style="flex-wrap:wrap"><span class="ph" style="min-width:60%"><b dir="auto">' + esc(whoOf(a)) + '</b><small>' + esc(t('sentOn')) + ' ' + esc(day(pd(a.sent_at))) + (cur ? ' · ' + esc(ow(cur)) : '') + '</small></span><span class="seg oc">'
        + ['replied', 'call', 'proposal', 'won', 'lost'].map(function (w) { return '<button type="button" class="b sm" data-x="oc" data-w="' + w + '" data-id="' + esc(a.id) + '" aria-pressed="' + (cur === w) + '">' + esc(ow(w)) + '</button>'; }).join('') + '</span></div></div>'; }).join('') + '</div></section>';
    return h;
  }
  function vTalk() {
    var j = J(), M = safe(function () { return j.inbox.list(30); }, []).slice().reverse();
    var h = '<h1 class="sr">' + esc(t('talk')) + '</h1><p class="lead">' + esc(t('talkSub')) + '</p><div class="rows">';
    h += M.length ? M.map(function (m) { var re = String(m.reply || '').split('\n').map(function (l) { return l.replace(/[\u{1F534}\u{1F7E0}\u{1F7E2}\u{1F7E1}\u26AA\u2705\u274C]\uFE0F?\s*/gu, '').trim(); }).filter(Boolean).slice(-4).join('\n');
      return '<div class="msg"><p class="me" dir="auto">' + esc(cut(m.text || '', 600)) + '</p>' + (re ? '<p class="re" dir="auto">' + esc(cut(re, 800)) + '</p>' : '<small>' + esc(t('waitAns')) + '</small>') + '<small>' + esc(day(pd(m.at)) + ' ' + hm(pd(m.at))) + '</small></div>'; }).join('')
      : '<p class="empty">' + esc(on() ? t('noMsg') : t('loading')) + '</p>';
    return h + '</div><div class="comp"><label class="sr" for="j2say">' + esc(t('talkPh')) + '</label><textarea id="j2say" data-say="1" dir="auto" rows="1" placeholder="' + esc(t('talkPh')) + '">' + esc(S.talk) + '</textarea><button type="button" class="b go" data-x="say">' + esc(t('send')) + '</button></div>';
  }
  /* ---------- 15.1 Engines + Score (backlog d-1125-02b). Numbers come only from public.j8_funnel (J8.funnel), j8_projects,
     j8_approvals and j8_money. Funnel = drafts made in the window and where they are now (a cohort). Small counts read as
     "X of N"; a percent shows only when N ≥ 20 (research: small samples look more certain than they are). ---------- */
  var STG = ['drafted', 'approved', 'sent', 'replied', 'calls', 'proposals', 'paid'];
  function win() { return S.win === '7d' ? '7d' : '30d'; }
  function pullFun() {
    var j = J(); if (!j || !j.funnel || !on() || S.funBusy || Date.now() - S.funAt < 6e4) return;
    S.funBusy = true;
    j.funnel().then(function (R) { S.funBusy = false; S.funAt = Date.now(); if (Array.isArray(R)) { S.fun = R; S.funErr = false; } else S.funErr = !S.fun; soon(); },
      function () { S.funBusy = false; S.funAt = Date.now(); S.funErr = !S.fun; soon(); });
  }
  function fsum(eng, w) {
    var o = { n: 0, value: 0 }; STG.forEach(function (k) { o[k] = 0; });
    (S.fun || []).forEach(function (r) { if (r.window !== (w || win()) || (eng && r.engine !== eng)) return; o.n++; STG.forEach(function (k) { o[k] += Number(r[k]) || 0; }); o.value += Number(r.value_ils) || 0; });
    return o;
  }
  function pidOf(product) { var P = safe(function () { return J().raw('projects'); }, {}) || {}, s = String(product || '').trim(); if (!s) return ''; if (P[s]) return s;
    return Object.keys(P).filter(function (id) { return String(P[id].name || '').trim().toLowerCase() === s.toLowerCase(); })[0] || s; }
  function engOf(c) { var a = c.a || (c.b && c.b.L && c.b.L[0]); return a ? pidOf(a.product) : c.t ? String(c.t.project_id || '') : ''; }
  function waitBy() { var o = {}; deck(true).forEach(function (c) { var e = engOf(c); if (e) o[e] = (o[e] || 0) + 1; }); return o; }
  function sent7By() { var o = {}, from = Date.now() - 7 * 864e5; aps().forEach(function (a) { var ts = pd(a.sent_at); if (a.status === 'sent' && !isTpl(a) && !isNaN(ts) && ts >= from) { var e = pidOf(a.product); o[e] = (o[e] || 0) + 1; } }); return o; }
  function ils(n) { return '₪' + Math.round(Number(n) || 0).toLocaleString('en-US'); }
  function usd(n) { n = Number(n) || 0; return '$' + (n >= 1e6 && n % 1e6 === 0 ? n / 1e6 + 'M' : Math.round(n).toLocaleString('en-US')); }
  function nOf(n, N) { return N >= 20 && n >= 5 ? Math.round(n / N * 100) + '%' : n + '\u00a0' + t('of') + '\u00a0' + N; }
  function winSeg() { return '<span class="seg win" role="group" aria-label="' + esc(t('window')) + '">' + ['7d', '30d'].map(function (w) { return '<button type="button" class="b sm" data-x="win" data-id="' + w + '" aria-pressed="' + (win() === w) + '">' + esc(t('w' + w)) + '</button>'; }).join('') + '</span>'; }
  function ladder(f, compact) {
    var top = Math.max(1, f.drafted);
    return '<ol class="lad' + (compact ? ' sm' : '') + '">' + STG.map(function (k, i) {
      var v = f[k], prev = i ? f[STG[i - 1]] : 0, w = i && v > 0 ? Math.max(1.5, v / top * 100) : 0; /* no bar on Drafted: it is always full */
      var rate = i && prev > 0 ? nOf(v, prev) : '';
      return '<li><span class="st">' + esc(t('s_' + k)) + '</span><b>' + v + '</b><span class="rt">' + esc(rate) + (k === 'paid' && f.value > 0 ? ' · ' + esc(ils(f.value)) : '') + '</span><i style="width:' + w.toFixed(2) + '%"></i></li>'; }).join('') + '</ol>';
  }
  function funState() { if (S.fun) return ''; if (!on() && !aps().length) return failed() ? '<button type="button" class="fail" data-x="retry">' + esc(t('fail')) + '</button>' : '<div class="skel" aria-label="' + esc(t('loading')) + '"></div>';
    return S.funErr ? '<button type="button" class="fail" data-x="funretry">' + esc(t('fail')) + '</button>' : '<div class="skel" aria-label="' + esc(t('loading')) + '"></div>'; }
  /* ---------- 15.7 MVP bar (backlog m-1125-00). Rows come only from public.j8_mvp_gates (J8.gates): ok true / false, or null when
     there is not enough data to judge (counts as not cleared). Glyph + word + colour, never colour alone; what is not cleared comes first. ---------- */
  function pullGates() {
    var j = J(); if (!j || !j.gates || !on() || S.gateBusy || Date.now() - S.gateAt < 6e4) return;
    S.gateBusy = true;
    var fr = S.gateFresh; S.gateFresh = false; j.gates(fr).then(function (R) { S.gateBusy = false; S.gateAt = Date.now(); if (Array.isArray(R) && R.length) { S.gates = R; S.gateErr = false; } else S.gateErr = !S.gates; soon(); },
      function () { S.gateBusy = false; S.gateAt = Date.now(); S.gateErr = !S.gates; soon(); });
  }
  function gPct(g) { var n = Number(g.n) || 0, d = Number(g.d) || 0; if (!d) return ''; var v = n / d * 100, r = Math.round(v);
    var tg = Number(g.target), flip = g.op === 'ge_pct' ? (r >= tg) !== (v >= tg) : g.op === 'le_pct' ? (r <= tg) !== (v <= tg) : false;
    return (flip ? (Math.floor(v * 10) / 10).toFixed(1) : String(r)) + '%'; }
  function gBar(g) { var tg = Number(g.target); return g.op === 'eq0' ? '0' + (T.en['u_' + g.id] ? '\u00a0' + t('u_' + g.id) : '') : g.op === 'ge' ? t('atLeast') + ' ' + tg + '\u00a0' + t('of') + '\u00a0' + g.d + (T.en['u_' + g.id] ? '\u00a0' + t('u_' + g.id) : '') : g.op === 'le_pct' ? t('atMost') + ' ' + tg + '%' : tg === 100 ? '100%' : t('atLeast') + ' ' + tg + '%'; }
  function vGates() {
    pullGates();
    var h = '<section class="grp mvp" aria-labelledby="mvph"><h2 id="mvph">' + esc(t('mvp'));
    if (!S.gates) return h + '</h2>' + (S.gateErr ? '<button type="button" class="fail" data-x="gateretry">' + esc(t('mvpFail')) + '</button>' : '<div class="skel" aria-label="' + esc(t('mvpLoading')) + '"></div>') + '</section>';
    var G = S.gates.slice().sort(function (a, b) { return Number(a.sort) - Number(b.sort); }), pass = G.filter(function (g) { return g.ok === true; }), nd = G.filter(function (g) { return g.ok == null; }), bad = G.filter(function (g) { return g.ok === false; });
    var notN = G.length - pass.length;
    h += ' · ' + pass.length + '\u00a0' + esc(t('of')) + '\u00a0' + G.length + '</h2><p class="meta top0">' + esc(t('mvpSub')) + '</p>';
    h += '<p class="sig' + (bad.length ? ' bad' : '') + '">' + glyph(bad.length ? 'failed' : nd.length ? 'none' : 'ok') + '<span>' + esc(!notN ? t('mvpAll') : t(notN === 1 ? 'mvpNot1' : 'mvpNotN').replace('{n}', notN) + (nd.length ? ' (' + t('mvpNd').replace('{n}', nd.length) + ')' : '') + '.') + '</span></p>';
    h += '<div class="rows">' + bad.concat(nd, pass).map(function (g) {
      var k = String(g.id || ''), st = g.ok === true ? 'ok' : g.ok === false ? 'failed' : 'none', op = S.open['g:' + k], nid = 'gn-' + k.replace(/[^a-z0-9_-]/gi, '');
      var nm = T.en['g_' + k] ? t('g_' + k) : k, pc = g.op === 'ge_pct' || g.op === 'le_pct' ? gPct(g) : '';
      var u = T.en['u_' + k] ? '\u00a0' + t('u_' + k) : '', sh = pc ? g.n + '\u00a0' + t('of') + '\u00a0' + g.d + ' · ' + pc : g.op === 'ge' ? g.n + '\u00a0' + t('of') + '\u00a0' + g.d + u : g.n + u;
      var ph = g.ok == null ? t('ndP').replace('{m}', g.min_d).replace('{d}', g.d) : sh + ' · ' + t('barS') + ' ' + (g.op === 'eq0' ? '0' : gBar(g));
      var bd = op ? '<div class="bd ag" id="gb-' + nid + '"><p><b>' + esc(t('nowW2')) + ':</b> <span dir="auto">' + esc((T.en['p_' + k] ? t('p_' + k) : '{n} / {d}').replace('{n}', g.n).replace('{d}', g.d) + (pc ? ' · ' + pc : '')) + '</span></p><p><b>' + esc(t('barW')) + ':</b> <bdi>' + esc(gBar(g)) + '</bdi></p>' + (g.ok == null ? '<p class="meta">' + esc(t('ndP').replace('{m}', g.min_d).replace('{d}', g.d)) + '</p>' : '')
        + (T.en['w_' + k] ? '<p><b>' + esc(t('whyW')) + ':</b> <span dir="auto">' + esc(t('w_' + k)) + '</span></p>' : '') + '</div>' : '';
      return '<div class="row rt gt"><div class="rh"><button type="button" class="rx" data-x="gexp" data-id="' + esc(k) + '" aria-expanded="' + !!op + '"' + (op ? ' aria-controls="gb-' + nid + '"' : '') + '>' + glyph(st)
        + '<span class="ph"><b id="' + nid + '">' + esc(nm) + '</b><small><span class="gw g-' + st + '">' + esc(t(st === 'ok' ? 'passW' : st === 'failed' ? 'failW' : 'ndW')) + '</span> · <span dir="auto">' + esc(ph) + '</span></small></span>' + chev() + '</button></div>' + bd + '</div>';
    }).join('') + '</div></section>';
    return h;
  }
  function cohortLine() { return t(win() === '7d' ? 'cohort7' : 'cohort30'); }
  function vEng() {
    pullFun();
    var h = '<h1 class="sr">' + esc(t('eng')) + '</h1><div class="hd"><p class="lead">' + esc(t('engSub')) + '</p>' + winSeg() + '</div>', st = funState();
    if (st) return h + st;
    var j = J(), all = safe(function () { return Object.keys(j.raw('projects')).map(function (id) { return Object.assign({ id: id }, j.raw('projects')[id]); }); }, []);
    var ord = function (a, b) { var x = Number(a.order), y = Number(b.order); return (isNaN(x) || a.order == null ? 99 : x) - (isNaN(y) || b.order == null ? 99 : y) || String(a.name).localeCompare(String(b.name)); };
    all = all.filter(function (p) { return p.status !== 'killed' && p.status !== 'done'; }).sort(ord);
    var act = all.filter(function (p) { return !p.hidden && p.status !== 'parked'; }), rest = all.filter(function (p) { return p.hidden || p.status === 'parked'; });
    var WB = waitBy(), S7 = sent7By();
    var row = function (p) {
      var f = fsum(p.id), any = fsum(p.id, '30d').drafted + fsum(p.id, '7d').drafted > 0, wt = WB[p.id] || 0, mv = S7[p.id] || 0, op = S.open['e:' + p.id];
      var stw = wt ? '<span class="stw sw-w">' + wt + ' ' + esc(t('waitFor')) + '</span>' : mv ? '<span class="stw sw-m">' + esc(t('moving')) + '</span>' : '<span class="stw sw-q">' + esc(t('quiet')) + '</span>';
      var ph = any && !f.drafted ? t('noneWin').replace('{w}', t('w' + win())) : any && !f.sent ? t('noneSent').replace('{n}', f.drafted) : any ? t('fromSent').replace('{n}', f.sent) + (f.calls ? ' · ' + f.calls + '\u00a0' + t(f.calls === 1 ? 'call1' : 'callN') : '') + (f.paid ? ' · ' + f.paid + '\u00a0' + t('paidW') : '') : t('notCounted');
      var kpi = any ? '<span class="kpi"><b>' + f.replied + '</b><small>' + esc(t(f.replied === 1 ? 'repW1' : 'repW')) + '</small></span>' : '<span class="kpi nc"><b aria-hidden="true">–</b></span>';
      var bd = '';
      if (op) {
        bd = '<div class="bd eng">' + (p.now ? '<p><b>' + esc(t('nowW')) + '</b> <span dir="auto">' + esc(cut(p.now, 240)) + '</span></p>' : '') + (p.next ? '<p><b>' + esc(t('nextW')) + '</b> <span dir="auto">' + esc(cut(p.next, 240)) + '</span></p>' : '')
          + (any ? '<p class="meta">' + esc(cohortLine()) + '</p>' + ladder(f, true) : '<p class="meta">' + esc(t('ncWhy')) + '</p>')
          + (wt ? '<div class="sub"><button type="button" class="lnk" data-x="sp" data-id="queue">' + esc(t('seeWait')) + ' (' + wt + ')</button></div>' : '') + '</div>';
      }
      return '<details class="row er"' + (op ? ' open' : '') + ' data-k="e:' + esc(p.id) + '"><summary><span class="nt" style="--nc:' + esc(/^#[0-9a-f]{3,8}$/i.test(p.color || '') ? p.color : '#7E86A6') + '" aria-hidden="true"></span><span class="ph"><b dir="auto">' + esc(cut(p.name || p.id, 48)) + '</b><small>' + stw + ' · <span dir="auto">' + esc(ph) + '</span></small></span>' + kpi + chev() + '</summary>' + bd + '</details>';
    };
    h += '<section class="grp"><div class="rows">' + (act.length ? act.map(row).join('') : '<p class="empty">' + esc(t('none')) + '</p>') + '</div></section>';
    if (rest.length) h += '<details class="grp fold"' + (S.open.rest ? ' open' : '') + ' data-k="rest"><summary><h2>' + esc(t('resting')) + ' · ' + rest.length + '</h2>' + chev() + '</summary>' + (S.open.rest ? '<p class="meta">' + esc(t('restSub')) + '</p><div class="rows">' + rest.map(row).join('') + '</div>' : '') + '</details>';
    return h;
  }
  /* ---------- 16.2 Lanes (r-1125-02). Rows come only from public.j8_lanes (J8.lanes): one lane = a template, or a kind of draft,
     inside one project. Losing = 10 or more decided and 6 in 10 stopped (server rule). Small counts stay "X of N". Read only. ---------- */
  Object.assign(T.en, { lanes: 'Lanes: what gets stopped', lnSub: 'Each template or kind of draft, per project. Losing lanes first.', lnLose: 'Losing', lnStop: 'stopped', lnOf: '{k} of {d} stopped',
    lnGood: '{p} good replies of {s} sent', lnGood1: '1 good reply of {s} sent', lnWhy: 'Why stopped', lnNoKill: 'Nothing stopped here.', lnL14: 'Last 14 days', lnP14: '14 days before', lnNoDec: 'nothing decided',
    lnLoseP: 'Most drafts in this lane get stopped. Fix the words, or stop making this kind.', lnMore: 'more lanes', lnFail: 'Lanes could not load. Pull to refresh.', lnNone: 'No lanes in this window yet.', lnTpl: 'Template',
    why: 'Why?', noted: 'Noted: {n}.',
    lnPaused: 'Paused', lnKept: 'Kept paused', lnPausedN: '{n} lanes paused: new drafts there stop.', lnPaused1: '1 lane paused: new drafts there stop.',
    lnPauseP: 'Paused {d}: most drafts here got stopped and none got a good reply, so new drafts here stop.', lnKeptP: 'Kept paused {d}. New drafts here stop.',
    lnResP: 'Resumed {d}. If it keeps losing, it can pause again after 14 days.', lnKeep: 'Keep paused', lnResume: 'Resume', lnPause: 'Pause this lane',
    lnKeptT: 'Kept paused.', lnResT: 'Resumed. New drafts can come in again.', lnPauseT: 'Paused. New drafts here stop.', lnOld: 'Numbers from when it was paused.', lnBack: 'Undone. The lane is back as it was.',
    kr_who: 'Wrong person', kr_channel: 'Wrong channel', kr_words: 'Words not right', kr_dup: 'Already done', kr_closed: 'Gone or closed', kr_worth: 'Not worth it', kr_timing: 'Bad timing', kr_other: 'Other', kr_unsaid: 'No reason given' });
  Object.assign(T.he, { lanes: 'מסלולים: מה נעצר', lnSub: 'כל תבנית או סוג טיוטה, לפי פרויקט. המסלולים המפסידים קודם.', lnLose: 'מפסיד', lnStop: 'נעצרו', lnOf: '{k} מתוך {d} נעצרו',
    lnGood: '{p} תשובות טובות מתוך {s} שנשלחו', lnGood1: 'תשובה טובה אחת מתוך {s} שנשלחו', lnWhy: 'למה נעצרו', lnNoKill: 'שום דבר לא נעצר כאן.', lnL14: '14 הימים האחרונים', lnP14: '14 הימים שלפני', lnNoDec: 'לא הוחלט כלום',
    lnLoseP: 'רוב הטיוטות במסלול הזה נעצרות. לתקן את הניסוח, או להפסיק להכין מהסוג הזה.', lnMore: 'מסלולים נוספים', lnFail: 'המסלולים לא נטענו. משכו לרענון.', lnNone: 'עוד אין מסלולים בטווח הזה.', lnTpl: 'תבנית',
    why: 'למה?', noted: 'נרשם: {n}.',
    lnPaused: 'מושהה', lnKept: 'נשאר מושהה', lnPausedN: '{n} מסלולים מושהים: טיוטות חדשות שם נעצרות.', lnPaused1: 'מסלול אחד מושהה: טיוטות חדשות שם נעצרות.',
    lnPauseP: 'הושהה ב-{d}: רוב הטיוטות כאן נעצרו ואף אחת לא קיבלה תשובה טובה, אז טיוטות חדשות כאן נעצרות.', lnKeptP: 'נשאר מושהה מ-{d}. טיוטות חדשות כאן נעצרות.',
    lnResP: 'חודש ב-{d}. אם ימשיך להפסיד, הוא יכול להיות מושהה שוב אחרי 14 יום.', lnKeep: 'להשאיר מושהה', lnResume: 'לחדש', lnPause: 'להשהות מסלול',
    lnKeptT: 'נשאר מושהה.', lnResT: 'חודש. טיוטות חדשות יכולות להגיע שוב.', lnPauseT: 'הושהה. טיוטות חדשות כאן נעצרות.', lnOld: 'המספרים מהרגע שהושהה.', lnBack: 'בוטל. המסלול חזר למצב הקודם.',
    kr_who: 'האדם הלא נכון', kr_channel: 'הערוץ הלא נכון', kr_words: 'הניסוח לא טוב', kr_dup: 'כבר נעשה', kr_closed: 'נסגר או נעלם', kr_worth: 'לא שווה', kr_timing: 'תזמון לא טוב', kr_other: 'אחר', kr_unsaid: 'בלי סיבה' });
  var KR = ['who', 'channel', 'words', 'dup', 'worth']; /* the five one-tap reasons after Stop; closed / timing / other come from the workers */
  var KINDW = { email: 'Email', outreach: 'Outreach', linkedin: 'LinkedIn', post: 'Post', application: 'Application', message: 'Message', other: 'Other', invoice: 'Invoice' };
  S.lanes = {}; S.laneAt = {}; S.laneBusy = false; S.laneErr = false; S.lp = null; S.lpAt = 0; S.lpBusy = false;
  function pullLP() { /* 16.5: paused lanes (j8_lane_pauses); if it fails the list simply shows no pause state */
    var j = J(); if (!j || !j.lanePauses || !on() || S.lpBusy || Date.now() - S.lpAt < 6e4) return;
    S.lpBusy = true;
    j.lanePauses().then(function (R) { S.lpBusy = false; S.lpAt = Date.now(); if (Array.isArray(R)) S.lp = R; soon(); }, function () { S.lpBusy = false; S.lpAt = Date.now(); soon(); });
  }
  function lpMap() { var M = {}; (S.lp || []).forEach(function (p) { if (p && p.lane) M[p.lane] = p; }); return M; }
  function lpOn(p) { return !!p && (p.status === 'paused' || p.status === 'kept'); }
  function pullLanes() {
    var j = J(), d = win() === '7d' ? 7 : 30; if (!j || !j.lanes || !on() || S.laneBusy || Date.now() - (S.laneAt[d] || 0) < 6e4) return;
    S.laneBusy = true;
    j.lanes(d).then(function (R) { S.laneBusy = false; S.laneAt[d] = Date.now(); if (Array.isArray(R)) { S.lanes[d] = R; S.laneErr = false; } else S.laneErr = !S.lanes[d]; soon(); },
      function () { S.laneBusy = false; S.laneAt[d] = Date.now(); S.laneErr = !S.lanes[d]; soon(); });
  }
  function laneName(r) {
    var P = safe(function () { return J().raw('projects'); }, {}) || {}, pn = r.product_name || (P[r.product] && P[r.product].name) || (r.product === 'p-general' ? t('general') : r.product) || t('general');
    var w; if (r.template_id) { w = r.label && r.label !== 'Template' ? r.label : String(r.template_id).replace(/^tpl-t\d+-/i, '').replace(/-/g, ' '); w = w.charAt(0).toUpperCase() + w.slice(1); if (/^t[\w-]{0,8}$/i.test(String(r.template_id))) w = t('lnTpl') + ' ' + r.template_id; }
    else { var k = String(r.kind || 'other').toLowerCase(); w = lang() === 'he' ? chan(k) : KINDW[k] || k.charAt(0).toUpperCase() + k.slice(1); }
    return pn + ' · ' + w;
  }
  function pct(v) { return v == null ? '' : Math.round(Number(v) * 100) + '%'; }
  function vLanes() {
    pullLanes(); pullLP();
    var d = win() === '7d' ? 7 : 30, R = S.lanes[d], LP = lpMap();
    var h = '<section class="grp lns" aria-labelledby="lnh"><h2 id="lnh">' + esc(t('lanes')) + '</h2>';
    if (!R) return h + (S.laneErr ? '<p class="meta top0">' + esc(t('lnFail')) + '</p>' : '<div class="skel" aria-label="' + esc(t('loading')) + '"></div>') + '</section>';
    R = R.filter(function (r) { return Number(r.made) > 0 || lpOn(LP[r.lane]); });
    var seen = {}; R.forEach(function (r) { seen[r.lane] = 1; });
    Object.keys(LP).forEach(function (ln) { var p = LP[ln], w = p.why || {}; if (!lpOn(p) || seen[ln]) return; /* paused but out of this window: show the numbers saved at pause time */
      R.push({ lane: ln, template_id: w.template_id || null, kind: w.kind || null, product: w.product || null, label: w.label || null, product_name: w.product_name || null,
        made: w.made, decided: w.decided, killed: w.killed, sent: w.sent, positive: w.positive, kill_rate: w.kill_rate, reasons: w.reasons || {}, losing: true, snap: true }); });
    var rk = function (r) { var p = LP[r.lane]; return p && p.status === 'paused' ? 0 : p && p.status === 'kept' ? 1 : 2; };
    R = R.map(function (r, i) { return [r, i]; }).sort(function (a, b) { return rk(a[0]) - rk(b[0]) || a[1] - b[1]; }).map(function (x) { return x[0]; }); /* waiting-for-you pauses first, then kept, then the server order */
    if (!R.length) return h + '<p class="meta top0">' + esc(t('lnNone')) + '</p></section>';
    var np = R.filter(function (r) { return lpOn(LP[r.lane]); }).length;
    h += '<p class="meta top0">' + esc(t('lnSub')) + '</p>' + (np ? '<p class="sig wait lnps">' + glyph('off') + '<span>' + esc(np === 1 ? t('lnPaused1') : t('lnPausedN').replace('{n}', np)) + '</span></p>' : '');
    var row = function (r) {
      var k = 'ln:' + r.lane, op = !!S.open[k], dd = Number(r.decided) || 0, kk = Number(r.killed) || 0, sn = Number(r.sent) || 0, pp = Number(r.positive) || 0, lose = r.losing === true;
      var sub = '<span class="nw">' + esc(t('lnOf').replace('{k}', kk).replace('{d}', dd)) + '</span>' + (sn ? ' · <span class="nw">' + esc((pp === 1 ? t('lnGood1') : t('lnGood').replace('{p}', pp)).replace('{s}', sn)) + '</span>' : ''); /* nothing sent: no replies line */
      var kpi = dd >= 10 ? '<span class="kpi"><b>' + esc(pct(r.kill_rate)) + '</b><small>' + esc(t('lnStop')) + '</small></span>' : '';
      var p = LP[r.lane], ps = p ? p.status : '', paused = ps === 'paused' || ps === 'kept';
      var tag = paused ? '<span class="lnl lnw">' + glyph('off') + '<span>' + esc(t(ps === 'kept' ? 'lnKept' : 'lnPaused')) + '</span></span>'
        : lose ? '<span class="lnl">' + glyph('failed') + '<span>' + esc(t('lnLose')) + '</span></span>' : ''; /* glyph + word, never colour alone */
      var bd = '';
      if (op) {
        var lid = esc(r.lane), pb = function (w, lab, go) { return '<button type="button" class="b sm' + (go ? ' go' : '') + '" data-x="lane" data-id="' + lid + '" data-w="' + w + '">' + esc(t(lab)) + '</button>'; };
        var pz = ps === 'paused' ? '<p class="sig wait">' + glyph('off') + '<span>' + esc(t('lnPauseP').replace('{d}', day(p.paused_at))) + '</span></p><div class="acts two">' + pb('keep', 'lnKeep', true) + pb('resume', 'lnResume') + '</div>'
          : ps === 'kept' ? '<p class="sig wait">' + glyph('off') + '<span>' + esc(t('lnKeptP').replace('{d}', day(p.decided_at || p.paused_at))) + '</span></p><div class="acts two">' + pb('resume', 'lnResume', true) + '<span></span></div>'
          : (ps === 'resumed' ? '<p class="meta">' + esc(t('lnResP').replace('{d}', day(p.decided_at))) + '</p>' : '') + (lose && S.lp ? '<div class="acts two">' + pb('pause', 'lnPause') + '<span></span></div>' : '');
        var RS = r.reasons && typeof r.reasons === 'object' ? Object.keys(r.reasons).map(function (c) { return [c, Number(r.reasons[c]) || 0]; }).filter(function (x) { return x[1] > 0; }).sort(function (a, b) { return b[1] - a[1]; }) : [];
        var tr = function (lab, rate, n) { n = Number(n) || 0; return '<li><b>' + esc(lab) + '</b> <span dir="auto">' + esc(n ? t('lnOf').replace('{k}', Math.round((Number(rate) || 0) * n)).replace('{d}', n) + (n >= 10 ? ' (' + pct(rate) + ')' : '') : t('lnNoDec')) + '</span></li>'; };
        bd = '<div class="bd">' + (lose && !paused ? '<p class="sig bad">' + glyph('failed') + '<span>' + esc(t('lnLoseP')) + '</span></p>' : '')
          + '<p class="meta"><b>' + esc(t('lnWhy')) + ':</b> ' + (RS.length ? RS.map(function (x) { return esc(t('kr_' + x[0])) + ' ' + x[1]; }).join(' · ') : esc(t('lnNoKill'))) + '</p>'
          + (r.snap ? '<p class="meta">' + esc(t('lnOld')) + '</p>' : '<ul class="lnt">' + tr(t('lnL14'), r.kill_rate_14, r.decided_14) + tr(t('lnP14'), r.kill_rate_prev_14, r.decided_prev_14) + '</ul>') + pz + '</div>';
      }
      return '<details class="row ln' + (paused ? ' is-wait' : lose ? ' is-bad' : '') + '"' + (op ? ' open' : '') + ' data-k="' + esc(k) + '"><summary><span class="ph"><b dir="auto">' + esc(cut(laneName(r), 64)) + '</b><small>' + tag + sub + '</small></span>' + kpi + chev() + '</summary>' + bd + '</details>';
    };
    var top = R.slice(0, 5), rest = R.slice(5);
    h += '<div class="rows">' + top.map(row).join('') + '</div>';
    if (rest.length) h += '<details class="fold in2"' + (S.open.lnr ? ' open' : '') + ' data-k="lnr"><summary><h2>+ ' + rest.length + ' ' + esc(t('lnMore')) + '</h2>' + chev() + '</summary>' + (S.open.lnr ? '<div class="rows">' + rest.map(row).join('') + '</div>' : '') + '</details>';
    return h + '</section>';
  }
  function vScore() {
    pullFun();
    var h = '<h1 class="sr">' + esc(t('score')) + '</h1><div class="hd"><p class="lead">' + esc(cohortLine()) + '</p>' + winSeg() + '</div>', st = funState();
    if (st) return h + st + (on() ? vGates() : '');
    var f = fsum(), j = J(), m = safe(function () { return j.money.summary(); }, null), P = safe(function () { return j.raw('projects'); }, {}) || {};
    var lead = f.paid ? f.paid + ' ' + t('paidW') + ' · ' + ils(f.value) : f.proposals ? f.proposals + '\u00a0' + t(f.proposals === 1 ? 'prop1' : 'propN') : f.calls ? f.calls + '\u00a0' + t(f.calls === 1 ? 'call1' : 'callN') : t('noPaidYet');
    h += '<div class="tick sc"><b>' + f.replied + '</b><span><em>' + esc(t(f.replied === 1 ? 'repW1' : 'repW')) + ' ' + esc(t('fromSent').replace('{n}', f.sent)) + '</em><small>' + esc(lead) + (win() === '7d' ? ' · ' + esc(t('early')) : '') + '</small></span></div>';
    h += '<section class="grp"><h2>' + esc(t('ladder')) + '</h2><div class="panel">' + ladder(f) + '<p class="meta">' + esc(t('rateNote')) + '</p></div></section>';
    h += vGates();
    var E = {}; (S.fun || []).forEach(function (r) { if (r.window === win()) E[r.engine] = 1; });
    var EL = Object.keys(E).map(function (e) { return { e: e, f: fsum(e) }; }).filter(function (x) { return x.f.drafted > 0; }).sort(function (a, b) { return b.f.sent - a.f.sent || b.f.drafted - a.f.drafted; });
    var erow = function (x) {
      var nm = P[x.e] ? P[x.e].name : x.e === 'p-general' ? t('general') : x.e;
      return '<div class="row"><div class="rh"><span class="ph"><b dir="auto">' + esc(cut(nm, 48)) + '</b><small>' + esc(t('s_drafted')) + ' ' + x.f.drafted + ' · ' + esc(t('s_sent')) + ' ' + x.f.sent + '</small></span><span class="kpi"><b>' + x.f.replied + '</b><small>' + esc(t(x.f.replied === 1 ? 'repW1' : 'repW')) + '</small></span></div></div>'; };
    var ES = EL.filter(function (x) { return x.f.sent > 0; }), EN = EL.filter(function (x) { return !x.f.sent; });
    if (EL.length) h += '<section class="grp"><h2>' + esc(t('byEng')) + '</h2><div class="rows">' + ES.map(erow).join('') + '</div>'
      + (EN.length ? '<details class="fold in2"' + (S.open.ens ? ' open' : '') + ' data-k="ens"><summary><h2>+ ' + EN.length + ' ' + esc(t('moreEng')) + '</h2>' + chev() + '</summary>' + (S.open.ens ? '<div class="rows">' + EN.map(erow).join('') + '</div>' : '') + '</details>' : '') + '</section>';
    h += vLanes();
    if (m) h += '<section class="grp"><h2>' + esc(t('money')) + '</h2><div class="rows"><div class="row"><div class="rh"><span class="ph"><b>' + esc(t('booked')) + '</b><small>' + esc(m.goal_usd ? t('goal') + ' ' + usd(m.goal_usd) + (m.goal_date ? ' · ' + day(String(m.goal_date).slice(0, 10) + 'T12:00:00Z') + ' ' + String(m.goal_date).slice(0, 4) : '') : '') + '</small></span><span class="kpi"><b>' + esc(ils(m.booked_ils) + (m.booked_usd ? ' + ' + usd(m.booked_usd) : '')) + '</b></span></div></div></div></section>';
    return h + '<p class="meta foot">' + esc(t('updated')) + ' ' + esc(hm(S.funAt)) + '</p>';
  }
  var APW = { ask: 'ask', hold: 'auto', off: 'off' };
  function tplName(a) { if (a.label && a.label !== 'Template') return a.label; var m = /^tpl-t\d+-(.+)$/i.exec(String(a.id || '')), s = m ? m[1].replace(/-/g, ' ') : (a.subject || a.id || 'Template'); return s.charAt(0).toUpperCase() + s.slice(1); }
  function vSet() {
    var j = J(), x = X(), p = safe(function () { return j.control.paused(); }, false), u = safe(function () { return j.auth.user(); }, null), o = safe(function () { return j.orgs.current(); }, null);
    var TP = x ? safe(function () { return x.templates(); }, []) : [], pk = armed(p ? 'resume' : 'pause');
    var row = function (title, small, right) { return '<div class="row"><div class="rh"><span class="ph"><b>' + title + '</b>' + (small ? '<small>' + small + '</small>' : '') + '</span>' + right + '</div></div>'; };
    var h = '<h1 class="sr">' + esc(t('set')) + '</h1><section class="grp first"><div class="rows">'
      + row(esc(p ? t('paused') : t('sending')), esc(senderTx()), '<button type="button" class="b sm' + (pk ? (p ? ' arm cf' : ' arm') : p ? ' go' : '') + '" data-x="' + (p ? 'resume' : 'pause') + '">' + esc(pk ? t('tapStop') : p ? t('resume') : t('pause')) + '</button>')
      + (function () { var cp = safe(function () { var c = j.control.main ? j.control.main() : null; return c && c.caps && c.caps.email; }, null); if (cp == null) cp = safe(function () { return J().raw('control').main.caps.email; }, null); return row(esc(t('capMail')), esc(t('capMailS')), '<span class="seg"><button type="button" class="b sm" data-x="capm" data-id="-5" aria-label="-5">−5</button><b class="capn" style="min-width:2.4em;text-align:center;display:inline-block">' + esc(cp == null ? '—' : String(cp)) + '</b><button type="button" class="b sm" data-x="capm" data-id="5" aria-label="+5">+5</button></span>'); })()
      + row(esc(t('lang')), '', '<span class="seg"><button type="button" class="b sm" data-x="lang" data-id="en" aria-pressed="' + (lang() === 'en') + '" lang="en">English</button><button type="button" class="b sm" data-x="lang" data-id="he" aria-pressed="' + (lang() === 'he') + '" lang="he">עברית</button></span>')
      + row(esc(t('sound')), '', '<span class="seg"><button type="button" class="b sm" data-x="snd" data-id="on" aria-pressed="' + soundOn() + '">' + esc(t('on')) + '</button><button type="button" class="b sm" data-x="snd" data-id="off" aria-pressed="' + !soundOn() + '">' + esc(t('off')) + '</button></span>')
      + row(esc(t('look')), '', '<span class="seg">' + ['light', 'dark', 'auto'].map(function (k) { return '<button type="button" class="b sm" data-x="look" data-id="' + k + '" aria-pressed="' + (look() === k) + '">' + esc(t(k === 'light' ? 'lkLight' : k === 'dark' ? 'lkDark' : 'lkAuto')) + '</button>'; }).join('') + '</span>')
      + restSetRow()
      + row(esc(t('ui2')), esc(t('ui2P')), '<a class="b sm" href="./?ui=2">' + esc(t('open')) + '</a>')
      + row(esc(t('refresh')), '', '<button type="button" class="b sm" data-x="refresh">' + esc(t('refresh')) + '</button>')
      + row(esc(t('signout')), esc((u ? u.email : '') + (o && o.name ? ' · ' + o.name : '')), '<button type="button" class="b sm" data-x="signout">' + esc(t('signout')) + '</button>')
      + row(esc(t('version')), 'J8NIX ' + VER, '') + '</div></section>' + guideSet();
    if (TP.length) pullApr();
    if (TP.length) h += '<section class="grp"><h2>' + esc(t('autopilot')) + '</h2><div class="rows">' + TP.map(function (a) {
      var m = a.autopilot && APW[a.autopilot] ? a.autopilot : 'ask', st = a.status || 'pending', ok = st === 'approved' || st === 'edited', s = safe(function () { return x.tplStats(a); }, { sent: 0, rep: 0 }), ak = armed('apl-' + a.id), ar = (S.apr || []).filter(function (q) { return q && String(q.id) === String(a.id); })[0];
      return '<div class="row"><div class="rh" style="flex-wrap:wrap"><span class="ph" style="min-width:55%"><b dir="auto">' + esc(cut(tplName(a), 60)) + '</b><small>' + s.sent + ' ' + esc(t('tplLine')) + ' · ' + s.rep + ' ' + esc(t('tplRep')) + (ar && aprPctOf(ar) ? ' · ' + esc(t('aprPct').replace('{p}', aprPctOf(ar))) : '') + ' · ' + esc(ok ? t('tplOk') : t('tplWait')) + '</small></span><span class="seg">'
        + ['ask', 'hold', 'off'].map(function (w) { return '<button type="button" class="b sm' + (w === 'hold' && ak ? ' arm' : '') + '" data-x="apl" data-w="' + w + '" data-id="' + esc(a.id) + '" aria-pressed="' + (m === w) + '">' + esc(w === 'hold' && ak ? t('tapStop') : t(APW[w])) + '</button>'; }).join('') + '</span></div></div>'; }).join('') + '</div></section>';
    return h;
  }

  /* ---------- 15.2 Agents + Receipts (backlog d-1125-02c). Rows come only from public.j8_routines (J8.routines) and public.j8_runs (J8.runs).
     One status per agent, always glyph + word + colour (never colour alone); a switch only where the routine reads it (switchable);
     the switch acts at once with Undo (no confirm). Receipts = real runs of the last 7 days by day. ---------- */
  function nrm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9֐-׿]+/g, ' ').trim().split(' ').filter(Boolean).sort().join(' '); }
  function rtnList() { var j = J(); return safe(function () { return j.routines.list(); }, []) || []; }
  function runT(r) { var v = pd(r.ended || r.started); return isNaN(v) ? NaN : v; }
  function runsAll() { var j = J(); return (safe(function () { return j.runs.list(); }, []) || []).slice().sort(function (a, b) { return (runT(b) || 0) - (runT(a) || 0); }); } /* by parsed time: j8_runs mixes '…Z' and '… +00' text formats */
  function runSt(r) { var s = String(r.status || '').toLowerCase(); return /fail|error/.test(s) ? 'failed' : /nothing|skip/.test(s) ? 'nothing' : r.started && !r.ended && s !== 'ok' ? 'run' : 'ok'; }
  function runsOf(rt) { var k = [nrm(rt.arm), nrm(rt.name), nrm(rt.id)].filter(Boolean); return runsAll().filter(function (r) { return k.indexOf(nrm(r.arm)) > -1; }); }
  function ago(ts) {
    var d = ts - Date.now(), a = Math.abs(d), L = lang() === 'he' ? 'he' : 'en';
    if (a < 6e4) return t('now'); if (a >= 864e5) return day(ts) + ' ' + hm(ts);
    var n = a < 36e5 ? Math.round(a / 6e4) : Math.round(a / 36e5), u = a < 36e5 ? 'minute' : 'hour';
    if (L === 'he') return (d < 0 ? 'לפני ' : 'בעוד ') + (n === 1 ? (u === 'minute' ? 'דקה' : 'שעה') : n === 2 ? (u === 'minute' ? 'שתי דקות' : 'שעתיים') : n + (u === 'minute' ? ' דקות' : ' שעות')); /* ICU adds "(2)" after the Hebrew dual; write the natural words ourselves */
    try { return new Intl.RelativeTimeFormat(L, { numeric: 'auto', style: 'short' }).format(d < 0 ? -n : n, u);
    } catch (e) { return day(ts) + ' ' + hm(ts); }
  }
  function agState(rt) {
    var R = runsOf(rt), last = R[0] || null, lt = last ? runT(last) : NaN, st;
    var lf = !!(last && runSt(last) === 'failed');
    if (rt.enabled === false) st = 'off'; else if (!last) st = 'none'; else { st = runSt(last); if (st !== 'failed' && st !== 'run' && Date.now() - lt > 26 * 36e5) st = Date.now() - lt > 7 * 864e5 ? 'none' : 'late'; } /* quiet: no run for over a day (neutral, not an alarm) */
    var ph = st === 'off' ? t('offW') + (last && !isNaN(lt) ? ' · ' + (lf ? t('offFail') + ' ' : t('lastW').toLowerCase() + ' ') + ago(lt) : '') : st === 'none' ? (last ? t('noRun7') : t('noRun')) : st === 'run' ? t('runningW')
      : st === 'late' ? t('lastRan') + ' ' + ago(lt) : st === 'failed' ? t('failedAt') + ' ' + ago(lt) : t('ranW') + ' ' + ago(lt) + (st === 'nothing' ? ' · ' + t('nothingW') : '');
    var ms = rt.enabled !== false && Array.isArray(rt.missed) ? rt.missed.map(pd).filter(function (v) { return !isNaN(v); }).sort(function (a, b) { return b - a; }) : [];
    var hd = rt.enabled !== false ? heldOf(rt) : '';
    if (hd) { st = 'held'; ph = hd === 'device_absent' ? t('heldMac') : t('heldGen'); } /* 16.7: the scheduler paused it (b-1127-01) */
    else if (ms.length) { st = 'missed'; ph = t('missedAt') + ' ' + ago(ms[0]) + (ms.length > 1 ? ' · ' + t('missMore').replace('{n}', ms.length - 1) : ''); } /* 15.14: extra.missed from j8private.time_tick (a planned run with no run row) */
    return { st: st, ph: ph, last: last, lt: lt, ms: ms, hd: hd, bad: st === 'failed' || st === 'missed' || st === 'held' || (st === 'off' && lf) };
  }
  /* 16.7 (b-1127-01): the scheduler's own pause, read from public.j8_schedule (row id = j8_routines.trigger_id). Only a row the
     sync saw in the last 48 h counts, so an old snapshot never shows a pause that has ended. */
  function heldOf(rt) {
    var j = J(), s = rt && rt.trigger_id ? safe(function () { return j.schedule.get(rt.trigger_id); }, null) : null;
    if (!s || s.hidden || !s.suspension_reason) return '';
    var at = pd(s.synced_at); return !isNaN(at) && Date.now() - at < 48 * 36e5 ? String(s.suspension_reason) : '';
  }
  Object.assign(T.en, { st_held: 'Paused', heldMac: 'Paused · your Mac is away', heldGen: 'Paused by the system', whyW: 'Why',
    heldMacWhy: 'This one runs on your Mac. The Mac is off, asleep or offline, so its runs are skipped.', heldMacFix: 'Open the Claude app on the Mac and it starts again by itself.',
    heldGenWhy: 'The scheduler paused this one ({r}). Its runs are skipped until that clears.' });
  Object.assign(T.he, { st_held: 'מושהה', heldMac: 'מושהה · המק שלך לא זמין', heldGen: 'מושהה על ידי המערכת', whyW: 'למה',
    heldMacWhy: 'הסוכן הזה רץ על המק שלך. המק כבוי, ישן או לא מחובר, ולכן הריצות שלו מדלגות.', heldMacFix: 'פתח את אפליקציית Claude במק והוא יחזור לרוץ לבד.',
    heldGenWhy: 'מתזמן המשימות השהה את הסוכן הזה ({r}). הריצות מדלגות עד שזה ייפתר.' });
  function glyph(st) { /* a distinct shape per status, so it reads without colour */
    if (st === 'missed') st = 'failed'; /* a missed run reads as a failure: same cross, same red */
    var P = { ok: '<path d="m5 12.5 4.2 4.2L19 7"/>', nothing: '<path d="M6 12h12"/>', failed: '<path d="M7 7l10 10M17 7 7 17"/>', run: '<circle cx="6" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18" cy="12" r="1.6"/>', off: '<path d="M9 6.5v11M15 6.5v11"/>', held: '<path d="M9 7v10M15 7v10"/>', none: '<circle cx="12" cy="12" r="6"/>', late: '<path d="M12 7v5l3 2"/>' }[st] || '';
    return '<span class="gl g-' + st + '" aria-hidden="true"><svg viewBox="0 0 24 24">' + P + '</svg></span>';
  }
  function stWord(st) { return t({ ok: 'st_ok', nothing: 'st_nothing', failed: 'st_failed', run: 'st_run', off: 'st_off', none: 'st_none', late: 'st_late', missed: 'st_missed', held: 'st_held' }[st] || 'st_ok'); }
  function dayKey(ts) { try { return new Date(ts).toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' }); } catch (e) { return new Date(ts).toISOString().slice(0, 10); } }
  function dayName(ts) { var k = dayKey(ts); return k === dayKey(Date.now()) ? t('todayW') : k === dayKey(Date.now() - 864e5) ? t('yestW') : day(ts); }
  function clean(s) { return String(s || '').replace(/^[\u{1F534}\u{1F7E0}\u{1F7E2}\u{1F7E1}⚪✅❌]\s*/u, ''); }
  /* ---------- 16.4 Daily results per worker (backlog u-1126-06). Read-only from public.j8_worker_days (J8.workerDays): computed live from
     j8_runs, j8_approvals and j8_outcomes per Israel day, never stored, so it always matches the database. Each worker row adds one short
     phrase (yesterday's results) and, when a worker that made results in the last 30 days made none in the last 7, an amber "No results
     for 7 days". Tap the row for the last 7 days, one line per day. ---------- */
  Object.assign(T.en, { wdYest: 'Yesterday', wd7: 'Last 7 days', wdDry: 'No results for 7 days', wdRuns: '{n} runs', wdRun1: '1 run', wdFail: '{n} failed', wdFail1: '1 failed',
    wdMade: '{n} made', wdSent: '{n} sent', wdRep: '{n} replies', wdRep1: '1 reply', wdCall: '{n} calls', wdCall1: '1 call', wdPaid: '₪{n} paid', wdNoRun: 'no runs', wdNoRes: 'no results',
    wdLoad: 'Loading results…', wdErr: 'Results didn\'t load. Pull to refresh.', wdFailW: 'Last failure' });
  Object.assign(T.he, { wdYest: 'אתמול', wd7: '7 הימים האחרונים', wdDry: 'אין תוצאות 7 ימים', wdRuns: '{n} ריצות', wdRun1: 'ריצה אחת', wdFail: '{n} נכשלו', wdFail1: 'אחת נכשלה',
    wdMade: '{n} הוכנו', wdSent: '{n} נשלחו', wdRep: '{n} תשובות', wdRep1: 'תשובה אחת', wdCall: '{n} שיחות', wdCall1: 'שיחה אחת', wdPaid: '₪{n} שולמו', wdNoRun: 'לא רץ', wdNoRes: 'בלי תוצאות',
    wdLoad: 'טוען תוצאות…', wdErr: 'התוצאות לא נטענו. משכו לרענון.', wdFailW: 'כשל אחרון' });
  S.wd = null; S.wdAt = 0; S.wdBusy = false; S.wdErr = false;
  function pullWd() {
    var j = J(); if (!j || !j.workerDays || !on() || S.wdBusy || Date.now() - S.wdAt < 6e4) return;
    S.wdBusy = true;
    j.workerDays(30).then(function (R) { S.wdBusy = false; S.wdAt = Date.now(); if (Array.isArray(R)) { var M = {}; R.forEach(function (r) { (M[r.routine_id] = M[r.routine_id] || []).push(r); }); Object.keys(M).forEach(function (k) { M[k].sort(function (a, b) { return a.day < b.day ? 1 : a.day > b.day ? -1 : 0; }); }); S.wd = M; S.wdErr = false; } else S.wdErr = !S.wd; soon(); },
      function () { S.wdBusy = false; S.wdAt = Date.now(); S.wdErr = !S.wd; soon(); });
  }
  function wdN(v) { var n = Number(v); return isFinite(n) && n > 0 ? n : 0; }
  function wdRes(d) { return d ? wdN(d.made) + wdN(d.sent) + wdN(d.replied) + wdN(d.calls) + wdN(d.paid_ils) : 0; }
  function wdParts(d, runs) { /* only the non-zero numbers, in plain words */
    var P = [];
    if (runs) { var rn = wdN(d.runs); P.push(rn === 1 ? t('wdRun1') : t('wdRuns').replace('{n}', rn)); if (wdN(d.failed)) P.push(wdN(d.failed) === 1 ? t('wdFail1') : t('wdFail').replace('{n}', wdN(d.failed))); }
    if (wdN(d.made)) P.push(t('wdMade').replace('{n}', wdN(d.made))); if (wdN(d.sent)) P.push(t('wdSent').replace('{n}', wdN(d.sent)));
    if (wdN(d.replied)) P.push(wdN(d.replied) === 1 ? t('wdRep1') : t('wdRep').replace('{n}', wdN(d.replied)));
    if (wdN(d.calls)) P.push(wdN(d.calls) === 1 ? t('wdCall1') : t('wdCall').replace('{n}', wdN(d.calls)));
    if (wdN(d.paid_ils)) P.push(t('wdPaid').replace('{n}', Math.round(wdN(d.paid_ils)).toLocaleString('en-US')));
    return P;
  }
  function wdOf(rt) { /* {y: yesterday row, w7: last 7 days incl. today, dry: amber flag} or null while loading */
    var D = S.wd && S.wd[rt.id]; if (!D) return null;
    var yk = dayKey(Date.now() - 864e5), y = D.filter(function (d) { return d.day === yk; })[0] || null, w7 = D.slice(0, 7), r7 = 0, r30 = 0;
    w7.forEach(function (d) { r7 += wdRes(d); }); D.forEach(function (d) { r30 += wdRes(d); });
    return { y: y, w7: w7, dry: rt.enabled !== false && r30 > 0 && r7 === 0 };
  }
  function wdLine(rt) { /* the short phrase on the collapsed row */
    var o = wdOf(rt); if (!o) return '';
    if (o.dry) return ' · <span class="wd-dry">' + esc(t('wdDry')) + '</span>';
    var P = o.y ? wdParts(o.y, false) : []; return P.length ? ' · <span dir="auto">' + esc(t('wdYest') + ': ' + P.join(', ')) + '</span>' : '';
  }
  function wdCard(rt) { /* the 7-day card inside the opened row */
    if (!S.wd) return '<p class="meta">' + esc(t(S.wdErr ? 'wdErr' : 'wdLoad')) + '</p>';
    var o = wdOf(rt); if (!o || !o.w7.length) return '';
    var fl = o.w7.filter(function (d) { return d.fail_note; })[0];
    return '<div class="wd"><p class="wd-h"><b>' + esc(t('wd7')) + '</b>' + (o.dry ? ' · <span class="wd-dry">' + esc(t('wdDry')) + '</span>' : '') + '</p><ul class="wd-l">' + o.w7.map(function (d) {
      var ts = Date.parse(d.day + 'T12:00:00Z'), P = wdN(d.runs) ? wdParts(d, true) : [], res = wdRes(d);
      return '<li><span class="wd-d">' + esc(dayName(ts)) + '</span><span dir="auto">' + esc(P.length ? P.join(' · ') : t('wdNoRun')) + (wdN(d.runs) && !res ? ' · ' + esc(t('wdNoRes')) : '') + '</span></li>';
    }).join('') + '</ul>' + (fl ? '<p><b>' + esc(t('wdFailW')) + ' (' + esc(dayName(Date.parse(fl.day + 'T12:00:00Z'))) + '):</b> <span dir="auto">' + esc(cut(clean(fl.fail_note), 160)) + '</span></p>' : '') + '</div>';
  }
  /* ---------- 16.11 (b-1125-22) Receipts: proof for every action. j8_receipts (immutable; written by database triggers when an item is sent
     and when a run ends) for the last 7 days, newest first, grouped by Israel day. Filters: All, Sent (send/apply/post), Runs (change/run),
     Problems (ok false). One short line each; tap = what, to whom, under which approval and template, proof, cost when known. Read only. ---------- */
  Object.assign(T.en, { rcpts3: 'What was done', rcptSub3: 'Every send, application, post and run in the last 7 days, with its proof.', rfOut: 'Sent', rfRun: 'Runs', rfBad: 'Problems',
    noRcF: 'Nothing here in the last 7 days.', a_send: 'Sent', a_apply: 'Applied', a_post: 'Posted', a_change: 'Shipped', a_run: 'Ran', toW: 'To', underW: 'Under', tplW: 'template', apprW: 'item', costW: 'Cost', laterW: 'Written later from the record.', rcFilt: 'Show', rcProof: 'Proof' });
  Object.assign(T.he, { rcpts3: 'מה נעשה', rcptSub3: 'כל שליחה, מועמדות, פוסט וריצה ב-7 הימים האחרונים, עם ההוכחה.', rfOut: 'נשלח', rfRun: 'ריצות', rfBad: 'בעיות',
    noRcF: 'אין כאן כלום ב-7 הימים האחרונים.', a_send: 'נשלח', a_apply: 'הוגשה מועמדות', a_post: 'פורסם', a_change: 'עודכן', a_run: 'רץ', toW: 'אל', underW: 'לפי', tplW: 'תבנית', apprW: 'פריט', costW: 'עלות', laterW: 'נרשם בדיעבד מהרשומה.', rcFilt: 'הצג', rcProof: 'הוכחה' });
  var RFS = ['all', 'out', 'run', 'bad'];
  function pullRc() {
    var j = J(); if (!j || !j.receipts || !on() || S.rcBusy || Date.now() - (S.rcAt || 0) < 6e4) return;
    S.rcBusy = true;
    j.receipts(7).then(function (R) { S.rcBusy = false; S.rcAt = Date.now(); if (Array.isArray(R)) S.rc = R; soon(); }, function () { S.rcBusy = false; S.rcAt = Date.now(); soon(); });
  }
  function NMof(RT) { var NM = {}; RT.forEach(function (r) { [r.arm, r.id, r.name].forEach(function (k) { if (nrm(k)) NM[nrm(k)] = r.name || r.id; }); }); return NM; }
  function rcIn(q, f) { var a = q.action; return f === 'out' ? a === 'send' || a === 'apply' || a === 'post' : f === 'run' ? a === 'change' || a === 'run' : f === 'bad' ? q.ok === false : true; }
  function rcSection(NM, now, wk) {
    pullRc();
    var A = (S.rc || []).filter(function (q) { var v = pd(q.at); return !isNaN(v) && v >= wk && v <= now + 6e4; }), f = RFS.indexOf(S.rf) > -1 ? S.rf : 'all', L = A.filter(function (q) { return rcIn(q, f); });
    var n = S.rcN || 30, last = '', body = '', lbl = { all: 'allRuns', out: 'rfOut', run: 'rfRun', bad: 'rfBad' };
    L.slice(0, n).forEach(function (q) {
      var v = pd(q.at), dk = dayKey(v), st = q.ok === false ? 'failed' : 'ok', k = 'q:' + q.id, op = S.open[k], lk = link(q.proof_url), who = NM[nrm(q.actor)] || q.actor || '…', out = q.action === 'send' || q.action === 'apply' || q.action === 'post';
      if (dk !== last) { if (last) body += '</div>'; body += '<h3 class="dh">' + esc(dayName(v)) + '</h3><div class="rows">'; last = dk; }
      var wt = clean(q.what), dup = !q.target || String(q.target).trim() === String(wt).trim(), vb = out && wt.toLowerCase().indexOf(t('a_' + q.action).toLowerCase()) !== 0 ? t('a_' + q.action) : '', line = wt + (out && !dup ? ' · ' + q.target : ''), bd = ''; /* runs say what they did themselves; a sent item gets its verb, kept apart so RTL never trims it */
      if (op) {
        var und = [q.approval_id ? t('apprW') + ' ' + q.approval_id : '', q.template_id ? t('tplW') + ' ' + q.template_id : ''].filter(Boolean).join(' · '), c = Number(q.cost_usd);
        bd = '<div class="bd ag"><p dir="auto" class="full">' + esc(cut(clean(q.what), 600)) + '</p>'
          + (q.target && !dup ? '<p><b>' + esc(t('toW')) + ':</b> <span dir="auto">' + esc(cut(q.target, 200)) + '</span></p>' : '')
          + (und ? '<p><b>' + esc(t('underW')) + ':</b> <span dir="auto">' + esc(und) + '</span></p>' : '')
          + (q.proof ? '<p><b>' + esc(t('rcProof')) + ':</b> <span dir="auto">' + esc(cut(q.proof, 300)) + '</span></p>' : '')
          + (q.cost_usd != null && isFinite(c) ? '<p><b>' + esc(t('costW')) + ':</b> $' + esc(c.toFixed(2)) + '</p>' : '')
          + '<p class="meta">' + esc(stWord(st)) + ' · ' + esc(day(v) + ' ' + hm(v)) + (q.extra && q.extra.backfill ? ' · ' + esc(t('laterW')) : '') + '</p>'
          + (lk ? '<div class="sub"><a class="lnk" href="' + esc(lk) + '" target="_blank" rel="noopener noreferrer">' + esc(t('proof')) + '</a></div>' : '') + '</div>';
      }
      body += '<details class="row rc' + (st === 'failed' ? ' is-bad' : '') + '"' + (op ? ' open' : '') + ' data-k="' + esc(k) + '"><summary>' + glyph(st) + '<span class="ph"><span class="sr">' + esc(stWord(st)) + ': </span><b dir="auto">' + esc(cut(who, 40)) + '</b>' + (vb ? '<small class="vb"><span>' + esc(vb) + ' ·</span><span dir="auto">' + esc(cut(line, 100)) + '</span></small>' : '<small dir="auto">' + esc(cut(line, 110)) + '</small>') + '</span><time datetime="' + esc(new Date(v).toISOString()) + '">' + esc(hm(v)) + '</time></summary>' + bd + '</details>';
    });
    if (last) body += '</div>';
    return '<section class="grp"><div class="hd"><h2 class="h2">' + esc(t('rcpts3')) + '</h2><span class="seg win rf" role="group" aria-label="' + esc(t('rcFilt')) + '">' + RFS.map(function (x) {
      return '<button type="button" class="b sm" data-x="rcf" data-id="' + x + '" aria-pressed="' + (f === x) + '">' + esc(t(lbl[x])) + ' ' + A.filter(function (q) { return rcIn(q, x); }).length + '</button>'; }).join('') + '</span></div>'
      + '<p class="meta top0">' + esc(t('rcptSub3')) + '</p>' + (L.length ? body : '<p class="empty">' + esc(t('noRcF')) + '</p>')
      + (L.length > n ? '<div class="sub"><button type="button" class="lnk" data-x="rmore">' + esc(t('showMore')) + ' (' + (L.length - n) + ')</button></div>' : '') + '</section>';
  }
  function vAgents() {
    var RT = rtnList(), all = runsAll(), now = Date.now(), wk = now - 7 * 864e5;
    pullWd();
    var h = '<h1 class="sr">' + esc(t('agents')) + '</h1>';
    if (!RT.length && !all.length) return h + (failed() ? '<button type="button" class="fail" data-x="retry">' + esc(t('fail')) + '</button>' : !on() ? '<div class="skel" aria-label="' + esc(t('loading')) + '"></div>' : '<p class="empty">' + esc(t('none')) + '</p>');
    var A = RT.map(function (r) { return { r: r, s: agState(r) }; }), bad = A.filter(function (x) { return x.s.bad; }), en = A.filter(function (x) { return x.r.enabled !== false && !x.s.bad; }), never = en.filter(function (x) { return !x.s.last; }).length, quiet = en.filter(function (x) { return x.s.last && (x.s.st === 'late' || x.s.st === 'none'); }).length, ranOk = en.length - never - quiet, onN = RT.filter(function (r) { return r.enabled !== false; }).length;
    var d24 = all.filter(function (r) { var v = runT(r); return v >= now - 864e5 && v <= now + 6e4; });
    var sig = bad.length ? bad.length + ' ' + t(bad.length === 1 ? 'needLook1' : 'needLook') + ': ' + bad.map(function (x) { return x.r.name || x.r.id; }).join(', ') : !en.length ? t('allOff') : !ranOk && !quiet && never ? t('noRunsYet')
      : (ranOk ? t('allFine') : '') + ((quiet || never) ? (ranOk ? ' ' : '') + [quiet ? t(quiet === 1 ? 'quiet1' : 'quietN').replace('{n}', quiet) : '', never ? t(never === 1 ? 'never1' : 'neverN').replace('{n}', never) : ''].filter(Boolean).join(', ') + '.' : '');
    var hOnly = bad.length && bad.every(function (x) { return x.s.st === 'held'; }); /* 16.7: only scheduler pauses → amber, not red */
    var sg = hOnly ? 'held' : bad.length ? 'failed' : !en.length ? 'off' : quiet || never ? 'late' : 'ok'; /* the tick only when every active agent ran recently and nothing failed */
    h += '<div class="tick ag"><b>' + onN + '</b><span><em>' + esc(t('agOn')) + '</em><small>' + d24.length + ' ' + esc(t(d24.length === 1 ? 'run1' : 'runs24')) + '</small></span></div>';
    h += '<p class="sig' + (hOnly ? ' wait' : bad.length ? ' bad' : '') + '">' + glyph(sg) + '<span dir="auto">' + esc(sig) + '</span></p>' + pulse();
    A = bad.concat(A.filter(function (x) { return !x.s.bad; })); /* what needs a look comes first */
    h += '<section class="grp agl"><h2>' + esc(t('rtns')) + ' · ' + RT.length + '</h2><p class="meta top0">' + esc(t('rtnSub')) + '</p><div class="rows">' + A.map(function (x) {
      var r = x.r, s = x.s, op = S.open['a:' + r.id], nid = 'rn-' + String(r.id).replace(/[^a-z0-9_-]/gi, '');
      var sw = r.switchable ? '<button type="button" class="sw" role="switch" aria-checked="' + (r.enabled !== false) + '" aria-labelledby="' + nid + '" data-x="rsw" data-id="' + esc(r.id) + '"><i aria-hidden="true"></i></button>' : '<span class="fix">' + esc(t('always')) + '</span>';
      var bd = '';
      if (op) {
        var lr = s.last;
        bd = '<div class="bd ag" id="ab-' + nid + '">' + (s.hd ? '<p class="held"><b>' + esc(t('whyW')) + ':</b> ' + esc(s.hd === 'device_absent' ? t('heldMacWhy') + ' ' + t('heldMacFix') : t('heldGenWhy').replace('{r}', s.hd)) + '</p>' : '')
          + (r.what ? '<p><b>' + esc(t('whatW')) + ':</b> <span dir="auto">' + esc(cut(r.what, 300)) + '</span></p>' : '') + (r.schedule ? '<p><b>' + esc(t('whenW')) + ':</b> <span dir="auto">' + esc(cut(r.schedule, 120)) + '</span></p>' : '')
          + (s.ms && s.ms.length ? '<p><b>' + esc(t('missedW')) + ':</b> ' + s.ms.slice(0, 5).map(function (v) { return esc(day(v) + ' ' + hm(v)); }).join(', ') + (s.ms.length > 5 ? ' · ' + esc(t('missMore').replace('{n}', s.ms.length - 5)) : '') + '</p>' : '')
          + (lr ? '<p><b>' + esc(t('lastW')) + ':</b> ' + esc(stWord(runSt(lr))) + ' · ' + esc(ago(runT(lr))) + (lr.summary ? ' · <span dir="auto">' + esc(cut(clean(lr.summary), 240)) + '</span>' : '') + '</p>' : '')
          + wdCard(r) + (!r.switchable ? '<p class="meta">' + esc(t('alwaysWhy')) + '</p>' : '') + '</div>';
      }
      return '<div class="row rt' + (r.enabled === false ? ' is-off' : '') + '"><div class="rh"><button type="button" class="rx" data-x="aexp" data-id="' + esc(r.id) + '" aria-expanded="' + !!op + '"' + (op ? ' aria-controls="ab-' + nid + '"' : '') + '>' + glyph(s.st)
        + '<span class="ph"><b dir="auto" id="' + nid + '">' + esc(cut(r.name || r.id, 48)) + '</b><small>' + (s.st !== 'ok' ? '' : '<span class="sr">' + esc(stWord(s.st)) + ': </span>') + '<span dir="auto">' + esc(s.ph) + '</span>' + wdLine(r) + '</small></span>' + chev() + '</button>' + sw + '</div>' + bd + '</div>';
    }).join('') + '</div></section>';
    if (Array.isArray(S.rc)) return h + rcSection(NMof(RT), now, wk); /* 16.11 (b-1125-22): receipts; the run list below stays until they load */
    pullRc();
    var W7 = all.filter(function (r) { var v = runT(r); return !isNaN(v) && v >= wk && v <= now + 6e4; }), PB = W7.filter(function (r) { return runSt(r) === 'failed'; });
    var L = S.prob ? PB : W7, n = S.rcN || 30, last = '', body = '', NM = {};
    RT.forEach(function (r) { [r.arm, r.id, r.name].forEach(function (k) { if (nrm(k)) NM[nrm(k)] = r.name || r.id; }); }); /* a run shows its agent's plain name when it has one */
    L.slice(0, n).forEach(function (r) {
      var v = runT(r), dk = dayKey(v), st = runSt(r), op = S.open['r:' + r.id], lk = link(r.link);
      if (dk !== last) { if (last) body += '</div>'; body += '<h3 class="dh">' + esc(dayName(v)) + '</h3><div class="rows">'; last = dk; }
      var bd = '';
      if (op) {
        var s0 = pd(r.started), e0 = pd(r.ended), mins = !isNaN(s0) && !isNaN(e0) && e0 >= s0 ? Math.max(1, Math.round((e0 - s0) / 6e4)) : 0;
        bd = '<div class="bd ag">' + (r.summary ? '<p dir="auto" class="full">' + esc(cut(clean(r.summary), 600)) + '</p>' : '') + '<p class="meta">' + esc(stWord(st)) + (!isNaN(s0) ? ' · ' + esc(t('startedW')) + ' ' + esc(hm(s0)) : '') + (mins ? ' · ' + esc(t('tookW')) + ' ' + mins + ' ' + esc(t('minW')) : '') + '</p>'
          + (lk ? '<div class="sub"><a class="lnk" href="' + esc(lk) + '" target="_blank" rel="noopener noreferrer">' + esc(t('proof')) + '</a></div>' : '') + '</div>';
      }
      body += '<details class="row rc' + (st === 'failed' ? ' is-bad' : '') + '"' + (op ? ' open' : '') + ' data-k="r:' + esc(r.id) + '"><summary>' + glyph(st) + '<span class="ph">' + (clean(r.summary) ? '<span class="sr">' + esc(stWord(st)) + ': </span>' : '') + '<b dir="auto">' + esc(cut(NM[nrm(r.arm)] || r.arm || '…', 40)) + '</b><small dir="auto">' + esc(cut(clean(r.summary) || stWord(st), 110)) + '</small></span><time datetime="' + esc(new Date(v).toISOString()) + '">' + esc(hm(v)) + '</time></summary>' + bd + '</details>';
    });
    if (last) body += '</div>';
    h += '<section class="grp"><div class="hd"><h2 class="h2">' + esc(t('rcpts')) + '</h2><span class="seg win" role="group" aria-label="' + esc(t('rcpts')) + '"><button type="button" class="b sm" data-x="prob" data-id="all" aria-pressed="' + !S.prob + '">' + esc(t('allRuns')) + ' ' + W7.length + '</button><button type="button" class="b sm" data-x="prob" data-id="bad" aria-pressed="' + !!S.prob + '">' + esc(t('probOnly')) + ' ' + PB.length + '</button></span></div>'
      + '<p class="meta top0">' + esc(t('rcptSub')) + '</p>' + (L.length ? body : '<p class="empty">' + esc(t(S.prob ? 'noProb' : 'noRcpt')) + '</p>')
      + (L.length > n ? '<div class="sub"><button type="button" class="lnk" data-x="rmore">' + esc(t('showMore')) + ' (' + (L.length - n) + ')</button></div>' : '') + '</section>';
    return h;
  }

  /* ---------- 15.11 Status (backlog d-1126-01): the one screen J8NIX opens on. Every visible project (j8_projects, hidden false) as one
     line, grouped by extra.dept (Income, SH✡MER, Side lines, Studio systems; anything else under Other), with one short phrase from "now",
     today's numbers where the project has approvals (sent today, Israel day; replies in 7 days from extra.replied_at) and "You:" when the
     "you" field is not Nothing. The first 3 You lines on the screen get the orange rail (BRAND v6: never more than 3). Tap = Now, Next,
     the last 3 j8_runs touching the project, its link. Parked and Killed fold at the bottom, one line each with the reason. Read only. ---------- */
  var GOAL_ILS = 100000; /* the Focus mode target (19 Nov 2026): ₪100,000 collected */
  var DEPTS = ['Income', 'SH✡MER', 'Side lines', 'Studio systems'];
  Object.assign(T.en, { status: 'Status', collected: 'collected of', toGo: 'to go', youW: 'You:', sentTd: 'sent today', repWk: 'replies · 7 days', repWk1: 'reply · 7 days', noWk: 'no-thanks · 7 days',
    waitingW: 'Waiting', parkedW: 'Parked', killedW: 'Killed', otherW: 'Other', lastRuns: 'Last 3 runs', noRunsP: 'No runs logged for this yet.', noProj: 'No projects to show.',
    moneyNo: 'Money: no record yet', moneyOff: 'Money: not loaded yet', need1: '1 thing needs you', needN: '{n} things need you', needNone: 'Nothing needs you right now.', ofGoal: 'of the goal',
    d_Income: 'Income', 'd_SH✡MER': 'SH✡MER', 'd_Side lines': 'Side lines', 'd_Studio systems': 'Studio systems', stLoad: 'Couldn\'t load the status. Tap to retry' });
  Object.assign(T.he, { status: 'מצב', collected: 'נגבו מתוך', toGo: 'נשארו', youW: 'אתה:', sentTd: 'נשלחו היום', repWk: 'תשובות · 7 ימים', repWk1: 'תשובה · 7 ימים', noWk: 'דחיות · 7 ימים',
    waitingW: 'ממתין', parkedW: 'מוקפאים', killedW: 'נסגרו', otherW: 'אחר', lastRuns: '3 הריצות האחרונות', noRunsP: 'עוד אין ריצות רשומות לזה.', noProj: 'אין פרויקטים להציג.',
    moneyNo: 'כסף: עוד אין רישום', moneyOff: 'כסף: עוד לא נטען', need1: 'דבר אחד מחכה לך', needN: '{n} דברים מחכים לך', needNone: 'כרגע שום דבר לא מחכה לך.', ofGoal: 'מהיעד',
    d_Income: 'הכנסה', 'd_SH✡MER': 'SH✡MER', 'd_Side lines': 'קווים צדדיים', 'd_Studio systems': 'מערכות הסטודיו', stLoad: 'טעינת המצב נכשלה. הקש לנסות שוב' });
  function noYou(s) { s = String(s || '').trim(); return !s || /^nothing\b/i.test(s); }
  function phrase(s, n) { /* one short phrase: no leading date, no brackets, the first sentence */
    s = String(s || '').replace(/\s+/g, ' ').trim().replace(/^(\d{1,2}\s+[A-Z][a-z]{2}|[A-Z][a-z]{2}\s+\d{1,2})(\s+\d{1,2}:\d{2})?\s*[:–—-]\s*/, '').replace(/\s*\([^)]*\)/g, '');
    var m = /^(.+?[.!?])(\s|$)/.exec(s); if (m && m[1].length >= 12) s = m[1];
    return cut(s.replace(/\.$/, ''), n || 80);
  }
  function reason(s) { /* "Parked 26 Nov: crowded market." -> "Crowded market" */
    var r = String(s || '').replace(/\s+/g, ' ').trim().replace(/^(parked|killed|removed|merged)\b[^:]{0,40}:\s*/i, '');
    r = phrase(r, 100); return r ? r.charAt(0).toUpperCase() + r.slice(1) : '';
  }
  function youShort(s) { return cut(String(s || '').replace(/^\s*NEEDS YOUR EYES\s*[,:–—-]?\s*/, ''), 90); }
  function projAll() { var P = safe(function () { return J().raw('projects'); }, {}) || {}; return Object.keys(P).map(function (id) { return Object.assign({ id: id }, P[id]); }); }
  function pOrd(a, b) { var x = Number(a.order), y = Number(b.order); return (isNaN(x) || a.order == null ? 99 : x) - (isNaN(y) || b.order == null ? 99 : y) || String(a.name || '').localeCompare(String(b.name || '')); }
  function stNums() { /* per project: has approvals at all, sent today (Israel day), replies in the last 7 days */
    var o = {}, now = Date.now(), k0 = dayKey(now), from = now - 7 * 864e5;
    aps().forEach(function (a) {
      if (isTpl(a)) return; var p = pidOf(a.product); if (!p) return; var e = o[p] || (o[p] = { any: 0, sent: 0, rep: 0, no: 0 }); e.any++;
      var st = pd(a.sent_at); if (a.status === 'sent' && !isNaN(st) && dayKey(st) === k0) e.sent++;
      var rt = pd(a.replied_at); if (!isNaN(rt) && rt >= from && rt <= now + 6e4) { if (a.outcome === 'rejection') e.no++; else e.rep++; }
    });
    return o;
  }
  function runsFor(pid) { return runsAll().filter(function (r) { return r.project === pid || (Array.isArray(r.projects) && r.projects.indexOf(pid) > -1); }).slice(0, 3); }
  function vStatus() {
    var j = J(), all = projAll(), m = safe(function () { return j.money.summary(); }, null), h = '<h1 class="sr">' + esc(t('status')) + '</h1>';
    if (!all.length && !on()) return h + (failed() ? '<button type="button" class="fail" data-x="retry">' + esc(t('stLoad')) + '</button>' : '<div class="skel" aria-label="' + esc(t('loading')) + '"></div>');
    var vis = all.filter(function (p) { return p.hidden !== true && p.status !== 'parked' && p.status !== 'killed'; }).sort(pOrd);
    var park = all.filter(function (p) { return p.status === 'parked' || (p.hidden && p.dept === 'Parked' && p.status !== 'killed' && p.status !== 'done'); }).sort(pOrd);
    var kill = all.filter(function (p) { return p.status === 'killed'; }).sort(pOrd);
    var G = DEPTS.map(function (d) { return { d: d, L: vis.filter(function (p) { return p.dept === d; }) }; });
    var oth = vis.filter(function (p) { return DEPTS.indexOf(p.dept) < 0; }); if (oth.length) G.push({ d: '', L: oth });
    G = G.filter(function (g) { return g.L.length; });
    var N = stNums(), hi = {}, nHi = 0, nYou = 0;
    G.forEach(function (g) { g.L.forEach(function (p) { if (!noYou(p.you)) { nYou++; if (nHi < 3) { hi[p.id] = 1; nHi++; } } }); }); /* screen order = money first; max 3 highlighted */
    /* money */
    var bk = m && m.booked_ils != null && !isNaN(Number(m.booked_ils)) ? Number(m.booked_ils) : null;
    if (bk == null) h += '<section class="mon"><p class="mno">' + esc(t(on() ? 'moneyNo' : 'moneyOff')) + '</p></section>';
    else { var pc = Math.max(0, Math.min(100, bk / GOAL_ILS * 100)), pt = pc < 10 ? (Math.round(pc * 10) / 10) : Math.round(pc);
      h += '<section class="mon" aria-label="' + esc(ils(bk) + ' ' + t('collected') + ' ' + ils(GOAL_ILS)) + '"><p class="mbig"><b>' + esc(ils(bk)) + '</b><span>' + esc(t('collected')) + ' <bdi>' + esc(ils(GOAL_ILS)) + '</bdi></span></p>'
        + '<div class="mbar" aria-hidden="true"><i style="width:' + pc.toFixed(2) + '%"></i></div>'
        + '<p class="msub"><span>' + esc(pt + '% ' + t('ofGoal')) + '</span><span>' + esc(ils(Math.max(0, GOAL_ILS - bk)) + ' ' + t('toGo')) + '</span></p></section>'; }
    h += '<p class="need' + (nYou ? ' on' : '') + '">' + esc(nYou ? (nYou === 1 ? t('need1') : t('needN').replace('{n}', nYou)) : t('needNone')) + '</p>' + askEntry();
    var row = function (p) {
      var k = 's:' + p.id, op = !!S.open[k], n = N[p.id], yo = !noYou(p.you), wt = p.status === 'waiting';
      var nu = n ? '<span class="nu"><span' + (n.sent ? '' : ' class="z"') + '><b>' + n.sent + '</b> ' + esc(t('sentTd')) + '</span><span' + (n.rep ? '' : ' class="z"') + '><b>' + n.rep + '</b> ' + esc(t(n.rep === 1 ? 'repWk1' : 'repWk')) + '</span>' + (n.no ? '<span><b>' + n.no + '</b> ' + esc(t('noWk')) + '</span>' : '') + '</span>' : '<span class="nu"></span>';
      var sm = '<summary><b class="nm" dir="auto">' + esc(cut(p.name || p.id, 60)) + '</b><span class="st">' + (wt ? '<span class="stw sw-q">' + esc(t('waitingW')) + '</span> · ' : '') + '<span dir="auto">' + esc(phrase(p.now)) + '</span></span>' + nu + chev()
        + (yo ? '<span class="yl' + (hi[p.id] ? ' hi' : '') + '"><b>' + esc(t('youW')) + '</b> <span dir="auto">' + esc(youShort(p.you)) + '</span></span>' : '') + '</summary>';
      var bd = '';
      if (op) {
        var R = runsFor(p.id), lk = link(p.link);
        bd = '<div class="bd stx">' + (p.now ? '<p><b>' + esc(t('nowW')) + '</b> <span dir="auto">' + esc(cut(p.now, 400)) + '</span></p>' : '') + (p.next ? '<p><b>' + esc(t('nextW')) + '</b> <span dir="auto">' + esc(cut(p.next, 300)) + '</span></p>' : '')
          + (yo ? '<p><b>' + esc(t('youW')) + '</b> <span dir="auto">' + esc(cut(p.you, 400)) + '</span></p>' : '')
          + '<h3>' + esc(t('lastRuns')) + '</h3>' + (R.length ? '<ul class="rl">' + R.map(function (r) { var tt = runT(r), rk = link(r.link);
            return '<li><span class="rt"><bdi>' + esc(isNaN(tt) ? '' : dayName(tt) + ' ' + hm(tt)) + '</bdi> · <span dir="auto">' + esc(cut(r.arm || '', 40)) + '</span>' + (runSt(r) === 'failed' ? ' · <span class="bad">' + esc(t('st_failed')) + '</span>' : '') + '</span><span class="rs" dir="auto">' + esc(cut(r.summary || '', 160)) + '</span>'
              + (rk ? '<a class="lnk" href="' + esc(rk) + '" target="_blank" rel="noopener">' + esc(t('proof')) + '</a>' : '') + '</li>'; }).join('') + '</ul>' : '<p class="meta top0">' + esc(t('noRunsP')) + '</p>')
          + (lk ? '<p class="lk"><a class="lnk" href="' + esc(lk) + '" target="_blank" rel="noopener" dir="auto">' + esc(cut(p.link_text || lk, 60)) + '</a></p>' : '') + '</div>';
      }
      return '<details class="row sl' + (hi[p.id] ? ' hi' : '') + '"' + (op ? ' open' : '') + ' data-k="' + esc(k) + '">' + sm + bd + '</details>';
    };
    if (!G.length) h += '<p class="empty">' + esc(t('noProj')) + '</p>';
    G.forEach(function (g) { h += '<section class="grp sg"><h2><span>' + esc(g.d ? t('d_' + g.d) : t('otherW')) + '</span><span class="cn">' + g.L.length + '</span></h2><div class="led">' + g.L.map(row).join('') + '</div></section>'; });
    var fold = function (key, title, L) {
      if (!L.length) return ''; var op = !!S.open[key];
      return '<details class="grp fold sf"' + (op ? ' open' : '') + ' data-k="' + key + '"><summary><h2>' + esc(title) + ' · ' + L.length + '</h2>' + chev() + '</summary>' + (op ? '<div class="led">' + L.map(function (p) {
        return '<div class="row sl0"><b class="nm" dir="auto">' + esc(cut(p.name || p.id, 60)) + '</b><span class="st" dir="auto">' + esc(reason(p.now)) + '</span></div>'; }).join('') + '</div>' : '') + '</details>';
    };
    return h + fold('spark', t('parkedW'), park) + fold('skill', t('killedW'), kill);
  }

  /* ---------- 15.12 Timeline (backlog d-1126-02): every visible project (the same lanes as Status) as one lane across real dates.
     A sheet of graph paper in the card file: past on ruled white, the future dotted, one ink line for today in the middle.
     Marks, shape first (colour is never the only cue): a bar = messages that went out that Israel day (height = count, one scale for
     every lane), a blue dot on top = replies that day (a hollow grey dot = no thanks), a diamond = a dated step (filled = done,
     hollow = due; j8_projects.milestone_at + j8_tasks due / done_at), a red triangle = late, a navy flag = the next dated step. One step mark per
     tap button, the most urgent state wins (late > next > due > done).
     Zoom 2 weeks / 2 months; Earlier / Later move half a window; Hebrew runs right to left (logical CSS, % positions).
     Tap = one plain sentence in a slip floating at the bottom (tap again, × or Esc closes). Marks closer than 28 px join one button (WCAG 2.5.8); arrow keys move
     between them (roving tabindex). Read only, real rows only: no line is drawn between days, an empty lane says so. ---------- */
  Object.assign(T.en, { time: 'Timeline', tz_2w: '2 weeks', tz_2m: '2 months', tEarl: 'Earlier', tLat: 'Later', tToday: 'Today', tlZoom: 'Zoom',
    tlSum: '{s} sent · {r} replies', tlSum1: '{s} sent · 1 reply', tlAhead: '{n} dated steps ahead', tlAhead1: '1 dated step ahead', tlAhead0: 'No dated steps ahead',
    lgSent: 'sent', lgRep: 'reply', lgNo: 'no thanks', lgDone: 'done', lgStep: 'step', lgLate: 'late', lgNext: 'next',
    tlEmpty: 'Nothing dated yet', tlNone: 'Nothing on these dates', tlTap: 'Tap a mark to read it.', tlLanes: 'Projects on a timeline',
    tlSentN: '{n} messages went out', tlSent1: '1 message went out', tlRepN: '{n} people replied', tlRep1: '1 person replied', tlNoN: '{n} said no thanks', tlNo1: '1 said no thanks',
    tlMs: 'milestone: {x}', tlDone: 'done: {x}', tlDue: 'due: {x}', tlLateX: 'late: {x}', tlNext: 'next step: {x}', tlTo: 'to', tlClose: 'Close', tlMore: '+ {n} more', tlLoad: 'Couldn\'t load the timeline. Tap to retry' });
  Object.assign(T.he, { time: 'ציר זמן', tz_2w: 'שבועיים', tz_2m: 'חודשיים', tEarl: 'מוקדם יותר', tLat: 'מאוחר יותר', tToday: 'היום', tlZoom: 'טווח',
    tlSum: '{s} נשלחו · {r} תשובות', tlSum1: '{s} נשלחו · תשובה אחת', tlAhead: '{n} צעדים עם תאריך לפנינו', tlAhead1: 'צעד אחד עם תאריך לפנינו', tlAhead0: 'אין צעדים עם תאריך לפנינו',
    lgSent: 'נשלח', lgRep: 'תשובה', lgNo: 'לא תודה', lgDone: 'בוצע', lgStep: 'צעד', lgLate: 'באיחור', lgNext: 'הבא',
    tlEmpty: 'עוד אין תאריכים', tlNone: 'אין כלום בתאריכים האלה', tlTap: 'הקש על סימן כדי לקרוא אותו.', tlLanes: 'הפרויקטים על ציר זמן',
    tlSentN: 'יצאו {n} הודעות', tlSent1: 'יצאה הודעה אחת', tlRepN: '{n} אנשים ענו', tlRep1: 'אדם אחד ענה', tlNoN: '{n} אמרו לא תודה', tlNo1: 'אחד אמר לא תודה',
    tlMs: 'אבן דרך: {x}', tlDone: 'בוצע: {x}', tlDue: 'מועד: {x}', tlLateX: 'באיחור: {x}', tlNext: 'הצעד הבא: {x}', tlTo: 'עד', tlClose: 'סגור', tlMore: 'ועוד {n}', tlLoad: 'טעינת ציר הזמן נכשלה. הקש לנסות שוב' });
  S.tz = (function () { try { return localStorage.getItem('j8:tz') === '2m' ? '2m' : '2w'; } catch (e) { return '2w'; } })(); S.tOff = 0; S.tSel = '';
  function dkTs(k) { return Date.parse(k + 'T12:00:00Z'); } /* noon UTC of an Israel day key: safe for day arithmetic */
  function dAdd(k, n) { return new Date(dkTs(k) + n * 864e5).toISOString().slice(0, 10); }
  function dDiff(a, b) { return Math.round((dkTs(a) - dkTs(b)) / 864e5); }
  function dkOf(v) { var s = String(v == null ? '' : v).trim(); if (!s) return ''; if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s; var x = pd(s); return isNaN(x) ? '' : dayKey(x); }
  function dLab(k, mon) { var d = new Date(dkTs(k)); try { return d.toLocaleDateString(lang() === 'he' ? 'he-IL' : 'en-GB', mon ? { day: 'numeric', month: 'short', timeZone: 'UTC' } : { day: 'numeric', timeZone: 'UTC' }); } catch (e) { return k.slice(8); } }
  function dLong(k) { var d = new Date(dkTs(k)); try { return d.toLocaleDateString(lang() === 'he' ? 'he-IL' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }); } catch (e) { return k; } }
  function tlLanes() { /* the Status lanes: visible, not parked or killed, in department order */
    var vis = projAll().filter(function (p) { return p.hidden !== true && p.status !== 'parked' && p.status !== 'killed'; }).sort(pOrd);
    var di = function (p) { var i = DEPTS.indexOf(p.dept); return i < 0 ? 99 : i; };
    return vis.map(function (p, i) { return { p: p, i: i }; }).sort(function (a, b) { return di(a.p) - di(b.p) || a.i - b.i; }).map(function (x) { return x.p; });
  }
  function tlData() {
    var L = tlLanes(), E = {}, now = Date.now(), k0 = dayKey(now);
    L.forEach(function (p) { E[p.id] = { p: p, d: {}, any: 0, next: null }; });
    var put = function (pid, k) { var e = E[pid]; if (!e || !k) return null; e.any++; return e.d[k] || (e.d[k] = { s: 0, r: 0, no: 0, it: [] }); };
    var nextC = function (pid, it) { var e = E[pid]; if (e && it.k0 >= k0 && (!e.next || it.k0 < e.next.k0)) e.next = it; };
    aps().forEach(function (a) {
      if (isTpl(a)) return; var pid = pidOf(a.product); if (!E[pid]) return; var c;
      var st = pd(a.sent_at); if (a.status === 'sent' && !isNaN(st) && (c = put(pid, dayKey(st)))) c.s++;
      var rt = pd(a.replied_at); if (!isNaN(rt) && rt <= now + 6e4 && (c = put(pid, dayKey(rt)))) { if (a.outcome === 'rejection') c.no++; else c.r++; }
    });
    (safe(function () { return J().tasks.list(); }, []) || []).forEach(function (tk) {
      var pid = tk.project_id, e = E[pid]; if (!e || tk.status === 'dropped') return;
      var dn = pd(tk.done_at), done = !isNaN(dn) || tk.status === 'done', dk = dkOf(tk.due), c, it;
      if (done) { var k = !isNaN(dn) ? dayKey(dn) : dk; if ((c = put(pid, k))) c.it.push({ k: 'done', tx: tk.title || '' }); return; }
      if (!dk) return; it = { k: dk < k0 ? 'late' : 'due', tx: tk.title || '', k0: dk };
      if ((c = put(pid, dk))) { c.it.push(it); nextC(pid, it); }
    });
    L.forEach(function (p) { var k = dkOf(p.milestone_at), c, it; if (!k || !String(p.milestone || '').trim()) return; it = { k: 'ms', tx: p.milestone, k0: k }; if ((c = put(p.id, k))) { c.it.push(it); nextC(p.id, it); } });
    L.forEach(function (p) { var n = E[p.id].next; if (n) n.nx = true; });
    return { L: L, E: E, k0: k0 };
  }
  function tlParts(c, it) { /* one plain sentence for a group of days */
    var P = [], f = function (k, x) { return t(k).replace('{n}', x).replace('{x}', x); };
    if (c.s) P.push(c.s === 1 ? t('tlSent1') : f('tlSentN', c.s));
    if (c.r) P.push(c.r === 1 ? t('tlRep1') : f('tlRepN', c.r));
    if (c.no) P.push(c.no === 1 ? t('tlNo1') : f('tlNoN', c.no));
    it.forEach(function (x) { P.push(f(x.nx ? 'tlNext' : x.k === 'done' ? 'tlDone' : x.k === 'late' ? 'tlLateX' : x.k === 'due' ? 'tlDue' : 'tlMs', cut(x.tx, 90))); });
    return P;
  }
  function tlGeo() { /* 3.0: the plot width = the content column (same numbers as j30w.css .pg / .in) minus the label column and lane padding (j30w.css) */
    var vw = Math.max(280, document.documentElement.clientWidth || window.innerWidth || 375), wide = vw >= 900, desk = vw >= 960;
    var inner = desk ? Math.min(vw - 64, 1040) : Math.min(vw - 32, 720), lab = wide ? 200 : 104, card = 18;
    return Math.max(140, inner - card - lab);
  }
  function vTime() {
    var h = '<h1 class="sr">' + esc(t('time')) + '</h1>';
    if (!projAll().length && !on()) return h + (failed() ? '<button type="button" class="fail" data-x="retry">' + esc(t('tlLoad')) + '</button>' : '<div class="skel" aria-label="' + esc(t('loading')) + '"></div>');
    var D = tlData(), span = S.tz === '2m' ? 61 : 15, half = (span - 1) / 2, mid = dAdd(D.k0, S.tOff), ks = dAdd(mid, -half), ke = dAdd(mid, half);
    var pw = tlGeo(), dpx = pw / span, pos = function (i) { return ((i + 0.5) / span * 100).toFixed(3) + '%'; };
    var sumS = 0, sumR = 0, mx = 1, ahead = 0, ti = dDiff(D.k0, ks);
    D.L.forEach(function (p) { var e = D.E[p.id]; Object.keys(e.d).forEach(function (k) { var c = e.d[k]; if (k >= ks && k <= ke) { sumS += c.s; sumR += c.r; if (c.s > mx) mx = c.s; } c.it.forEach(function (x) { if (x.k0 && x.k0 >= D.k0) ahead++; }); }); });
    /* controls: zoom, earlier / today / later */
    h += '<div class="tlc"><div class="seg" role="group" aria-label="' + esc(t('tlZoom')) + '">' + ['2w', '2m'].map(function (z) { return '<button type="button" class="b sm" data-x="tz" data-id="' + z + '" aria-pressed="' + (S.tz === z) + '">' + esc(t('tz_' + z)) + '</button>'; }).join('') + '</div>'
      + '<div class="tln2"><button type="button" class="b sm ic" data-x="tsh" data-id="-1" aria-label="' + esc(t('tEarl')) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button>'
      + '<button type="button" class="b sm" data-x="tsh" data-id="0"' + (S.tOff ? '' : ' disabled') + '>' + esc(t('tToday')) + '</button>'
      + '<button type="button" class="b sm ic" data-x="tsh" data-id="1" aria-label="' + esc(t('tLat')) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button></div></div>';
    h += '<p class="tls"><bdi>' + esc(dLab(ks, 1)) + '</bdi> – <bdi>' + esc(dLab(ke, 1)) + '</bdi> · ' + esc(t(sumR === 1 ? 'tlSum1' : 'tlSum').replace('{s}', sumS).replace('{r}', sumR)) + ' · <span' + (ahead ? ' class="on"' : '') + '>' + esc(ahead === 0 ? t('tlAhead0') : ahead === 1 ? t('tlAhead1') : t('tlAhead').replace('{n}', ahead)) + '</span></p>';
    var tOn = ti >= 0 && ti < span;
    /* axis: a label every N days so labels stay >= 38 px apart, always on today */
    var step = [1, 2, 3, 4, 7, 14, 21, 28].filter(function (s) { return s * dpx >= 46; })[0] || 28, ax = '', bands = '', lastM = '';
    for (var i = 0; i < span; i++) {
      var k = dAdd(ks, i);
      if ((i - ti) % step === 0 && (k === D.k0 || ((i + 0.5) * dpx >= 24 && (span - i - 0.5) * dpx >= 24 && (!tOn || Math.abs(i - ti) * dpx >= 46)))) { /* no label so close to an edge that it would be cut */ var mo = k.slice(0, 7), lab = S.tz === '2m' || mo !== lastM || k.slice(8) === '01' ? dLab(k, 1) : dLab(k, 0); lastM = mo; ax += '<span class="' + (k === D.k0 ? 'tdy' : '') + '" style="inset-inline-start:' + pos(i) + '"><bdi>' + esc(k === D.k0 ? t('tToday') : lab) + '</bdi></span>'; }
    }
    var fut = tOn ? ((ti + 0.5) / span * 100) : (ti < 0 ? 0 : 100);
    var grid = '<div class="tlg" aria-hidden="true">' + bands + (fut < 100 ? '<i class="fut" style="inset-inline-start:' + fut.toFixed(3) + '%"></i>' : '') + (tOn ? '<i class="now" style="inset-inline-start:' + pos(ti) + '"></i>' : '') + '</div>';
    /* lanes */
    var sel = null, lanes = '', prevD = null, RANK = { late: 4, nx: 3, due: 2, ms: 2, done: 1 };
    var rk = function (y) { return y.nx ? 3 : RANK[y.k] || 1; };
    D.L.forEach(function (p) {
      var e = D.E[p.id], days = Object.keys(e.d).filter(function (k) { return k >= ks && k <= ke; }).sort(), marks = '', btns = '', G = [];
      var nmS = cut(p.name || p.id, 60).replace(/\s*\([^)]*\)/g, '');
      days.forEach(function (k) { var i = dDiff(k, ks), g = G[G.length - 1]; if (g && (i - g.a) * dpx < 28) { g.b = i; g.k.push(k); } else G.push({ a: i, b: i, k: [k] }); });
      /* buttons are centred and >= 28 px wide: merge neighbours until no two overlap (WCAG 2.5.8 spacing) */
      var wOf = function (g) { return Math.max(28, (g.b - g.a + 1) * dpx); }, cOf = function (g) { var w = wOf(g); return Math.min(Math.max((g.a + g.b + 1) / 2 * dpx, w / 2), pw - w / 2); }; /* centre kept inside the plot, before the overlap test */
      for (var mg = true; mg;) { mg = false; for (var q = 1; q < G.length; q++) { if (cOf(G[q]) - cOf(G[q - 1]) < (wOf(G[q]) + wOf(G[q - 1])) / 2 - 0.5) { G[q - 1].b = G[q].b; G[q - 1].k = G[q - 1].k.concat(G[q].k); G.splice(q, 1); mg = true; break; } } }
      days.forEach(function (k) { /* bars and reply dots per day: bars grow from the floor, dots sit on one fixed row above the tallest bar */
        var c = e.d[k], i = dDiff(k, ks), x = 'inset-inline-start:' + pos(i), bh = c.s ? Math.round(3 + 19 * c.s / mx) : 0;
        if (c.s) marks += '<i class="tb" style="' + x + ';height:' + bh + 'px"></i>';
      });
      G.forEach(function (g) {
        var c = { s: 0, r: 0, no: 0 }, it = [], rk1 = '', nk1 = ''; g.k.forEach(function (k) { var d = e.d[k]; c.s += d.s; c.r += d.r; c.no += d.no; if (d.r) rk1 = k; if (d.no) nk1 = k; it = it.concat(d.it.map(function (y) { return Object.assign({ dk: k }, y); })); });
        it.sort(function (u, v) { return rk(v) - rk(u) || (u.dk < v.dk ? 1 : -1); });
        var at = function (k) { return 'inset-inline-start:' + pos(dDiff(k, ks)); };
        if (c.r) marks += '<i class="tr" style="' + at(rk1) + '"></i>'; else if (c.no) marks += '<i class="tr no" style="' + at(nk1) + '"></i>'; /* one dot per button, on the last real day it happened */
        var pc = cOf(g), ctr = (pc / pw * 100).toFixed(3), bx = 'inset-inline-start:' + ctr + '%', x = it.length ? at(it[0].dk) : bx; /* the button stays inside the plot; the mark stays on its real date */
        if (it.length) { var top = it[0]; /* one step mark per button, the most urgent state: late > next > due > done */
          marks += top.nx ? '<svg class="tf" style="' + x + '" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 15V2"/><path class="fl" d="M4.5 2.5h8l-2 3 2 3h-8z"/></svg>'
            : top.k === 'late' ? '<svg class="tlt" style="' + x + '" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1.5 13 12.5H1z"/></svg>'
            : '<i class="tdm ' + (top.k === 'done' ? 'k-done' : 'k-due') + '" style="' + x + '"></i>'; }
        var id = p.id + '|' + g.k[0], when = g.k.length > 1 ? dLong(g.k[0]) + ' ' + t('tlTo') + ' ' + dLong(g.k[g.k.length - 1]) : dLong(g.k[0]);
        var P = tlParts(c, it.slice(0, 3)); if (it.length > 3) P.push(t('tlMore').replace('{n}', it.length - 3));
        var rest = when + ': ' + P.join('; ') + '.', line = nmS + ' · ' + rest;
        if (S.tSel === id) sel = { n: nmS, r: rest };
        btns += '<li><button type="button" class="tmb" data-x="tpick" data-id="' + esc(id) + '" data-fk="t:' + esc(id) + '" aria-label="' + esc(line) + '" aria-pressed="' + (S.tSel === id) + '" tabindex="-1" style="' + bx + ';width:' + (wOf(g) - 1).toFixed(1) + 'px"></button></li>'; /* drawn 1 px narrower than its slot: neighbours never touch */
      });
      var nx = e.next, edge = '';
      if (nx && nx.k0 > ke) { var eid = p.id + '|' + nx.k0, erest = dLong(nx.k0) + ': ' + t('tlNext').replace('{x}', cut(nx.tx, 90)) + '.'; if (S.tSel === eid) sel = { n: nmS, r: erest };
        edge = '<button type="button" class="tme" data-x="tpick" data-id="' + esc(eid) + '" data-fk="t:' + esc(eid) + '" aria-label="' + esc(nmS + ' · ' + erest) + '" aria-pressed="' + (S.tSel === eid) + '" tabindex="-1"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 15V2"/><path class="fl" d="M4.5 2.5h8l-2 3 2 3h-8z"/></svg><bdi>' + esc(dLab(nx.k0, 1)) + '</bdi></button>'; } /* the after-window chip sits under the lane name, so it never covers a mark */
      var col = /^#[0-9a-f]{3,8}$/i.test(String(p.color || '')) ? p.color : '#7E86A6';
      var nm = cut(String(p.name || p.id).replace(/\s*\([^)]*\)/g, ''), 34);
      var emp = !G.length && !edge ? '<span class="tle">' + esc(t(e.any ? 'tlNone' : 'tlEmpty')) + '</span>' : '';
      lanes += '<li class="tll' + (prevD !== null && prevD !== p.dept ? ' dg' : '') + '"><span class="tlname"><i style="background:' + esc(col) + '" aria-hidden="true"></i><span dir="auto">' + esc(nm) + '</span>' + edge + '</span>'
        + '<div class="tlp">' + marks + emp + '<ul class="tlb" aria-label="' + esc(nm) + '">' + btns + '</ul></div></li>';
      prevD = p.dept;
    });
    var legend = '<p class="tlk" aria-hidden="true"><span><i class="lk-b"></i>' + esc(t('lgSent')) + '</span><span><i class="lk-r"></i>' + esc(t('lgRep')) + '</span><span><i class="lk-n"></i>' + esc(t('lgNo')) + '</span><span><i class="lk-f"></i>' + esc(t('lgDone')) + '</span><span><i class="lk-d"></i>' + esc(t('lgStep')) + '</span><span><svg class="lk-t" viewBox="0 0 14 14"><path d="M7 1.5 13 12.5H1z"/></svg>' + esc(t('lgLate')) + '</span><span><svg viewBox="0 0 16 16"><path d="M4 15V2"/><path class="fl" d="M4.5 2.5h8l-2 3 2 3h-8z"/></svg>' + esc(t('lgNext')) + '</span></p>';
    h += '<section class="tlw" style="--dpx:' + dpx.toFixed(2) + 'px"><div class="tla" aria-hidden="true"><span class="tlname"></span><div class="tlx">' + ax + '</div></div>'
      + '<div class="tlbody">' + '<div class="tlgw" aria-hidden="true"><span class="tlname"></span>' + grid + '</div>'
      + (D.L.length ? '<ul class="tlls" aria-label="' + esc(t('tlLanes')) + '">' + lanes + '</ul>' : '<p class="empty">' + esc(t('noProj')) + '</p>') + '</div></section>' + legend;
    /* the slip: a hint in the flow; once a mark is picked it floats over the bottom of the screen (body.j2 scrolls, so sticky would not hold).
       Its paragraph takes the app's direction and the project name is isolated, so a Latin name never flips a Hebrew sentence. The buttons carry
       the same sentence as their label, so the slip is not a live region (no double reading). */
    h += sel ? '<div class="tlpad" aria-hidden="true"></div><div class="tlslip on"><p dir="' + (lang() === 'he' ? 'rtl' : 'ltr') + '"><bdi>' + esc(sel.n) + '</bdi> · ' + esc(sel.r) + '</p><button type="button" class="tlcx" data-x="tpick" data-id="' + esc(S.tSel) + '" aria-label="' + esc(t('tlClose')) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button></div>'
      : '<div class="tlslip"><p>' + esc(t('tlTap')) + '</p></div>';
    return h;
  }
  function tlRove(tgt, key) { /* arrow keys between marks: left / right follow the screen (Hebrew: left = later), up / down change lane */
    var all = [].concat.apply([], [].map.call(sr.querySelectorAll('.tlls .tll'), function (l) { return [].slice.call(l.querySelectorAll('.tlb [data-x="tpick"]')).concat([].slice.call(l.querySelectorAll('.tme'))); })); if (!all.length) return false;
    var rtl = lang() === 'he', i = all.indexOf(tgt), lane = function (b) { return b.closest('.tll'); }, n = null;
    if (key === 'Home') n = all[0]; else if (key === 'End') n = all[all.length - 1];
    else if (key === 'ArrowRight' || key === 'ArrowLeft') { var fw = (key === 'ArrowRight') !== rtl; n = all[i + (fw ? 1 : -1)] || null; if (n && lane(n) !== lane(tgt)) n = null; }
    else if (key === 'ArrowDown' || key === 'ArrowUp') { var L = [].slice.call(sr.querySelectorAll('.tlls .tll')), li = L.indexOf(lane(tgt)), dir = key === 'ArrowDown' ? 1 : -1, r0 = tgt.getBoundingClientRect(), cx = r0.left + r0.width / 2;
      for (var j = li + dir; j >= 0 && j < L.length && !n; j += dir) { var B = [].slice.call(L[j].querySelectorAll('[data-x="tpick"]')); if (B.length) n = B.reduce(function (a, b) { var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return Math.abs(rb.left + rb.width / 2 - cx) < Math.abs(ra.left + ra.width / 2 - cx) ? b : a; }); } }
    else return false;
    if (n) { all.forEach(function (b) { b.tabIndex = -1; }); n.tabIndex = 0; n.focus(); }
    return true;
  }
  function tlTabStop() { /* one tab stop for the marks: the picked one, else the one nearest today */
    if (S.sp !== 'time' || !sr) return; var all = [].slice.call(sr.querySelectorAll('.tlls [data-x="tpick"]')); if (!all.length) return;
    var p = all.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; })[0] || all[0]; p.tabIndex = 0;
  }

  /* ---------- 15.13 Your requests (26 Nov 2026, Dave: "store all … quesitons and all demands and requests I have had from all chats
     and projects, arrange them and sync with J8NIX"). One list from public.j8_requests, grouped by product, open first. Opened from a line
     on Status (no new tab: the phone tab row is full). Tap a request = your words, the note behind its status, the chat it came from,
     and Done / Open again / Not needed (version-checked, with Undo). ---------- */
  Object.assign(T.en, { asks: 'Your requests', asksLine: 'Your requests', asksOpenN: '{n} open', asksDoneN: '{n} done', asksAll: 'All', asksOpen: 'Open', asksDone: 'Done', asksRules: 'Rules',
    asksNone: 'Nothing here yet.', asksLoad: 'Couldn\'t load your requests. Tap to retry', asksBack: 'Back to Status', asksWords: 'Your words:', asksNote: 'Note:',
    asksAsked: 'Asked', asksTimes: 'asked {n} times', asksChat: 'Open the chat', asksMkDone: 'Mark done', asksMkOpen: 'Open again', asksMkDrop: 'Not needed',
    asksDidDone: 'Marked done', asksDidOpen: 'Open again', asksDidDrop: 'Marked not needed', asksMore: 'Show all {n}', asksSum: '{o} open · {d} done · {t} in total',
    ak_request: 'Request', ak_question: 'Question', ak_rule: 'Rule', ak_decision: 'Decision', ak_idea: 'Idea', as_open: 'Open', as_done: 'Done', as_dropped: 'Not needed', as_unclear: 'To check', as_active: 'In force', asksSumR: '{o} open · {r} rules in force · {d} done · {t} in total' });
  Object.assign(T.he, { asks: 'הבקשות שלך', asksLine: 'הבקשות שלך', asksOpenN: '{n} פתוחות', asksDoneN: '{n} בוצעו', asksAll: 'הכול', asksOpen: 'פתוחות', asksDone: 'בוצעו', asksRules: 'כללים',
    asksNone: 'עוד אין כאן כלום.', asksLoad: 'טעינת הבקשות נכשלה. הקש לנסות שוב', asksBack: 'חזרה למצב', asksWords: 'במילים שלך:', asksNote: 'הערה:',
    asksAsked: 'ביקשת ב־', asksTimes: 'ביקשת {n} פעמים', asksChat: 'לפתוח את השיחה', asksMkDone: 'סמן כבוצע', asksMkOpen: 'לפתוח מחדש', asksMkDrop: 'לא צריך',
    asksDidDone: 'סומן כבוצע', asksDidOpen: 'נפתח מחדש', asksDidDrop: 'סומן כלא צריך', asksMore: 'להציג את כל ה־{n}', asksSum: '{o} פתוחות · {d} בוצעו · {t} בסך הכול',
    ak_request: 'בקשה', ak_question: 'שאלה', ak_rule: 'כלל', ak_decision: 'החלטה', ak_idea: 'רעיון', as_open: 'פתוח', as_done: 'בוצע', as_dropped: 'לא צריך', as_unclear: 'לבדיקה', as_active: 'בתוקף', asksSumR: '{o} פתוחות · {r} כללים בתוקף · {d} בוצעו · {t} בסך הכול' });
  S.ask = null; S.askAt = 0; S.askBusy = false; S.askErr = false; S.askF = 'open';
  function askLoad(force) {
    var j = J(); if (!j || !j.asks || !on() || S.askBusy || (!force && Date.now() - S.askAt < 6e4)) return;
    S.askBusy = true;
    j.asks().then(function (R) { S.askBusy = false; S.askAt = Date.now(); if (Array.isArray(R)) { S.ask = R; S.askErr = false; } else S.askErr = !S.ask; soon(); },
      function () { S.askBusy = false; S.askAt = Date.now(); S.askErr = !S.ask; soon(); });
  }
  function askOpen(a) { return a.status === 'open' || a.status === 'unclear'; }
  function askRule(a) { return a.status === 'active'; }
  function askCounts() { var o = 0, d = 0, r = 0; (S.ask || []).forEach(function (a) { if (askOpen(a)) o++; else if (askRule(a)) r++; else if (a.status === 'done') d++; }); return { o: o, d: d, r: r, t: (S.ask || []).length }; }
  function askEntry() { /* the line on Status that opens the list */
    askLoad(); if (!S.ask || !S.ask.length) return '';
    var c = askCounts();
    return '<button type="button" class="aske" data-x="sp" data-id="asks"><b>' + esc(t('asksLine')) + '</b><span>' + esc(t('asksOpenN').replace('{n}', c.o)) + ' · ' + esc(t('asksDoneN').replace('{n}', c.d)) + '</span>' + chev() + '</button>';
  }
  function askChat(a) { var s = (a.sources || []).filter(function (x) { return /^chat:https:\/\/claude\.ai\/chat\//.test(x); })[0]; return s ? link(s.slice(5)) : ''; }
  function vAsks() {
    askLoad(); var h = '<h1 class="sr">' + esc(t('asks')) + '</h1>';
    if (!S.ask) return h + (S.askErr ? '<button type="button" class="fail" data-x="askretry">' + esc(t('asksLoad')) + '</button>' : '<div class="skel" aria-label="' + esc(t('loading')) + '"></div>');
    var c = askCounts();
    h += '<div class="hd askh"><h2 class="asks-t">' + esc(t('asks')) + '</h2><span class="seg win" role="group" aria-label="' + esc(t('asks')) + '">' + [['open', 'asksOpen', c.o], ['rules', 'asksRules', c.r], ['done', 'asksDone', c.d], ['all', 'asksAll', c.t]].map(function (f) {
      return '<button type="button" class="b sm" data-x="askf" data-id="' + f[0] + '" aria-pressed="' + (S.askF === f[0]) + '">' + esc(t(f[1])) + ' ' + f[2] + '</button>'; }).join('') + '</span></div>'
      + '<p class="meta top0">' + esc(t('asksSumR').replace('{o}', c.o).replace('{r}', c.r).replace('{d}', c.d).replace('{t}', c.t)) + '</p>';
    var L = S.ask.filter(function (a) { return S.askF === 'all' ? true : S.askF === 'done' ? a.status === 'done' : S.askF === 'rules' ? askRule(a) : askOpen(a); });
    if (!L.length) return h + '<p class="empty">' + esc(t('asksNone')) + '</p>';
    var G = {}; L.forEach(function (a) { var p = a.product || 'Other'; (G[p] = G[p] || []).push(a); });
    var keys = Object.keys(G).sort(function (x, y) { return G[y].length - G[x].length || x.localeCompare(y); });
    var rnk = { open: 0, unclear: 1, active: 2, done: 3, dropped: 4 };
    keys.forEach(function (p) {
      var A = G[p].sort(function (x, y) { return (rnk[x.status] - rnk[y.status]) || String(y.asked_on || '').localeCompare(String(x.asked_on || '')); });
      var gk = 'ag:' + p, all = !!S.full[gk], show = all ? A : A.slice(0, 25);
      h += '<section class="grp sg"><h2><span dir="auto">' + esc(p) + '</span><span class="cn">' + A.length + '</span></h2><div class="led">' + show.map(function (a) {
        var k = 'ak:' + a.id, op = !!S.open[k], dt = a.asked_on ? day(a.asked_on + 'T12:00:00Z') : '', ch = askChat(a);
        var meta = esc(t('ak_' + a.kind) || a.kind) + (dt ? ' · <bdi>' + esc(dt) + '</bdi>' : '') + (a.asked_times > 1 ? ' · ' + esc(t('asksTimes').replace('{n}', a.asked_times)) : '');
        var sm = '<summary><b class="nm" dir="auto">' + esc(cut(a.text, 160)) + '</b><span class="st">' + meta + '</span><span class="nu"><span class="apill ap-' + esc(a.status) + '">' + esc(t('as_' + a.status)) + '</span></span>' + chev() + '</summary>';
        var bd = '';
        if (op) {
          bd = '<div class="bd stx">' + (a.quote ? '<p><b>' + esc(t('asksWords')) + '</b> <q dir="auto">' + esc(cut(a.quote, 300)) + '</q></p>' : '') + (a.evidence ? '<p><b>' + esc(t('asksNote')) + '</b> <span dir="auto">' + esc(cut(a.evidence, 240)) + '</span></p>' : '')
            + (ch ? '<p class="lk"><a class="lnk" href="' + esc(ch) + '" target="_blank" rel="noopener">' + esc(t('asksChat')) + '</a></p>' : '')
            + '<div class="seg aska">' + (a.status !== 'done' && a.status !== 'active' ? '<button type="button" class="b sm" data-x="askset" data-id="' + esc(a.id) + '" data-w="done">' + esc(t('asksMkDone')) + '</button>' : '')
            + (a.status !== 'open' && a.status !== 'active' ? '<button type="button" class="b sm" data-x="askset" data-id="' + esc(a.id) + '" data-w="open">' + esc(t('asksMkOpen')) + '</button>' : '')
            + (a.status !== 'dropped' ? '<button type="button" class="b sm" data-x="askset" data-id="' + esc(a.id) + '" data-w="dropped">' + esc(t('asksMkDrop')) + '</button>' : '') + '</div></div>';
        }
        return '<details class="row sl asl"' + (op ? ' open' : '') + ' data-k="' + esc(k) + '">' + sm + bd + '</details>';
      }).join('') + '</div>' + (!all && A.length > show.length ? '<button type="button" class="b sm askm" data-x="full" data-id="' + esc(gk) + '">' + esc(t('asksMore').replace('{n}', A.length)) + '</button>' : '') + '</section>';
    });
    return h;
  }
  function askAct(id, w) {
    var j = J(), a = (S.ask || []).filter(function (x) { return x.id === id; })[0]; if (!j || !j.askSet || !a) return;
    var was = a.status;
    var setTo = function (st, msg, undo) {
      return j.askSet(a.id, st, a.version).then(function (r) { a.status = r.status; a.version = r.version; render(true); say(t(msg), undo); }, function (e) { S.askAt = 0; askLoad(true); fail(e); });
    };
    setTo(w, w === 'done' ? 'asksDidDone' : w === 'open' ? 'asksDidOpen' : 'asksDidDrop', function () { setTo(was, 'back'); });
  }

  /* ---------- shell ---------- */
  /* ---------- 3.0 shell (16.0.0, 27 Nov 2026): five destinations instead of nine tabs. Home = one ranked stream (money, warm leads, the one
     decision, follow-ups, your steps, today at a glance). Plan = Projects | Timeline. Outbox. Results = Overall | By income line. More = Chat,
     Workers, Your requests, Settings, Classic view. Bottom bar under 960 px, one header row with the destinations at 960 px and up. ---------- */
  var SP = [['status'], ['time'], ['today'], ['queue'], ['eng'], ['score'], ['talk'], ['agents'], ['set']]; /* kept for the guide's space names */
  var DEST = [
    { id: 'home', sp: ['home', 'today'], ic: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>' },
    { id: 'plan', sp: ['pall', 'pboard', 'tasks', 'time', 'status', 'pj', 'tk'], ic: '<path d="M4 6h10"/><path d="M8 12h12"/><path d="M4 18h8"/><circle cx="17" cy="6" r="2"/><circle cx="5" cy="12" r="2"/><circle cx="15" cy="18" r="2"/>' },
    { id: 'depts', sp: ['depts', 'dp'], ic: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M8 13h3"/><rect x="13" y="11.5" width="5" height="4" rx="1"/><path d="M14 11.5v-1a1.5 1.5 0 0 1 3 0v1"/>' }, /* 17.6 */
    { id: 'queue', sp: ['queue'], ic: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>' },
    { id: 'results', sp: ['score', 'eng'], ic: '<path d="M3 20h18"/><path d="M6 16v-4"/><path d="M11 16V8"/><path d="M16 16v-6"/><path d="m4 9 5-4 5 3 6-5"/>' },
    { id: 'more', sp: ['more', 'talk', 'agents', 'set', 'asks'], ic: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>' }
  ];
  var SUB = { plan: [['pall', 'p_over'], ['pboard', 'p_board'], ['tasks', 'p_tasks'], ['time', 'p_time']], results: [['score', 'r_all'], ['eng', 'r_line']] };
  var LAST = { plan: 'pall', results: 'score' };
  try { var lp = localStorage.getItem('j8:p3'), lr = localStorage.getItem('j8:r3'); if (lp === 'time' || lp === 'pboard' || lp === 'pall' || lp === 'tasks') LAST.plan = lp; if (lr === 'eng') LAST.results = 'eng'; } catch (e) {}
  function destOf(sp) { for (var i = 0; i < DEST.length; i++) if (DEST[i].sp.indexOf(sp) > -1) return DEST[i].id; return 'home'; }
  function spOf(d) { return d === 'plan' || d === 'results' ? LAST[d] : d; }
  function ico(path, cls) { return '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + path + '</svg>'; }
  Object.assign(T.en, { m_new: 'Try the new J8NIX', m_newP: 'J8NIX 18 preview: three tabs, one plain page each' });
  Object.assign(T.he, { m_new: 'לנסות את J8NIX החדש', m_newP: 'תצוגה מקדימה של J8NIX 18: שלוש לשוניות, עמוד פשוט בכל אחת' });
  var IC = {
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    work: '<rect x="4" y="7" width="16" height="12" rx="2"/><path d="M9 7V5h6v2"/><path d="M4 12h16"/>',
    ask: '<path d="M9 5h11"/><path d="M9 12h11"/><path d="M9 19h11"/><path d="m3 5 1.5 1.5L7 4"/><path d="m3 12 1.5 1.5L7 11"/><path d="M4 19h1"/>',
    cog: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    old: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
    nw: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>'
  };
  Object.assign(T.en, { home: 'Home', plan: 'Projects', results: 'Results', more: 'More', p_proj: 'Projects', p_time: 'Timeline', r_all: 'Overall', r_line: 'By income line', views: 'Views',
    needsN: '{n} things need you', needs1: '1 thing needs you', needs0: 'Nothing needs you right now', needsL: 'Loading what needs you…', needsF: 'Couldn\'t load what needs you', clearT: 'All clear.', doFirst: 'Do this first', alsoW: 'Also waiting', seeAll: 'See all in Outbox',
    stepsW: 'Your steps', stepsP: 'From your projects. Tap to open the project.', glanceW: 'Today at a glance', moneyW: 'Money goal', chatB: 'Chat', backW: 'Back', moreSub: 'Everything else, in one place.',
    m_talk: 'Chat', m_talkP: 'Talk to J8 and the team', m_talkN: 'Last message {w}', m_agents: 'Workers', m_agentsP: 'What runs for you, and how it went', m_agOk: 'All fine', m_agBad: '{n} need a look', m_agBad1: '1 needs a look',
    m_asks: 'Your requests', m_asksP: 'Everything you asked for, and where it stands', m_set: 'Settings', m_setP: 'Sending, language, look, sign out', m_old: 'Classic view', m_oldP: 'The J8NIX 2.0 screens, as they were',
    look: 'Look', lkLight: 'Light', lkDark: 'Dark', lkAuto: 'Match phone', ui2: 'Classic view', ui2P: 'The J8NIX 2.0 screens. Close and reopen J8NIX to come back.', ocQ: 'What happened?', lead1: 'Warm lead', runW: 'The road to ₪100,000', youHere: 'You are here', skip: 'Skip to content', chatOpen: 'Open chat', noneSteps: 'No steps for you on any project.' });
  Object.assign(T.he, { home: 'בית', plan: 'פרויקטים', results: 'תוצאות', more: 'עוד', p_proj: 'פרויקטים', p_time: 'ציר זמן', r_all: 'סיכום', r_line: 'לפי ערוץ הכנסה', views: 'תצוגות',
    needsN: '{n} דברים מחכים לך', needs1: 'דבר אחד מחכה לך', needs0: 'שום דבר לא מחכה לך עכשיו', needsL: 'טוען מה מחכה לך…', needsF: 'לא הצלחנו לטעון מה מחכה לך', doFirst: 'זה קודם', alsoW: 'מחכים גם', seeAll: 'כל מה שמחכה לשליחה',
    stepsW: 'הצעדים שלך', stepsP: 'מתוך הפרויקטים. הקש כדי לפתוח את הפרויקט.', glanceW: 'היום במבט אחד', moneyW: 'יעד הכסף', chatB: 'הודעות', backW: 'חזרה', moreSub: 'כל השאר, במקום אחד.',
    m_talk: 'הודעות', m_talkP: 'לדבר עם J8 והצוות', m_talkN: 'הודעה אחרונה {w}', m_agents: 'עובדים', m_agentsP: 'מה רץ בשבילך ואיך זה הלך', m_agOk: 'הכול תקין', m_agBad: '{n} צריכים בדיקה', m_agBad1: 'אחד צריך בדיקה',
    m_asks: 'הבקשות שלך', m_asksP: 'כל מה שביקשת ואיפה זה עומד', m_set: 'הגדרות', m_setP: 'שליחה, שפה, מראה, יציאה', m_old: 'תצוגה קלאסית', m_oldP: 'המסכים של J8NIX 2.0, כמו שהיו',
    look: 'מראה', lkLight: 'בהיר', lkDark: 'כהה', lkAuto: 'כמו בטלפון', ui2: 'תצוגה קלאסית', ui2P: 'המסכים של J8NIX 2.0. סגור ופתח את J8NIX כדי לחזור.', ocQ: 'מה קרה?', lead1: 'ליד חם', runW: 'הדרך ל-₪100,000', youHere: 'אתה כאן', skip: 'דלג לתוכן', chatOpen: 'פתח הודעות', noneSteps: 'אין צעדים שמחכים לך באף פרויקט.' });
  /* ---------- 16.3 Projects command center (Dave, 27 Nov 2026: "list All our products and projects, ideas and concepts … a control panel
     similar to Google Play … a generalised view similar to Monday.com … easily navigate between projects, current step, necessities").
     Every j8_projects row (hidden ones too) in one place, three ways in:
       Overview = the Play Console "All apps" idea: state chips that filter, a search box, one tile per project (icon, name, what it is,
                  state, stage, what it needs from you). Grouped by state, Focus first; Stopped folds.
       Board    = the Monday main-table idea: one group per state with a stage-spread bar, columns Project · State · Stage · Now · Next · You
                  · Last activity. Under 760 px each row folds to two lines; under 1100 px the Next column hides.
       Project  = the inner screen: lifecycle track (Idea → Paying), now, next, what you must do, links, open tasks, open requests,
                  recent runs, stop rule. Previous / Next project arrows; Esc goes back.
     Data, read only: j8_projects columns + extra.kind · extra.state · extra.life (0-6) · extra.tag · extra.last · extra.req
     (j8_requests product groups). State is never colour alone: every badge has a glyph and a word. ---------- */
  var PST = ['focus', 'running', 'low', 'paused', 'idea', 'done', 'stopped'];
  var PFOLD = { stopped: 1, done: 1 };
  var PGL = {
    focus: '<circle cx="8" cy="8" r="4.5" fill="currentColor" stroke="none"/>',
    running: '<path d="M5 3.5v9l7.5-4.5z" fill="currentColor" stroke="none"/>',
    low: '<path d="M8 2.5c.6 2.4 3.5 3.6 3.5 7a3.5 3.5 0 0 1-7 0c0-1.6.8-2.6 1.6-3.4.2 1.2.8 1.8 1.4 2 .2-2-.4-3.8.5-5.6z"/>',
    paused: '<path d="M5.5 3.5v9M10.5 3.5v9"/>',
    idea: '<circle cx="8" cy="8" r="4.8" stroke-dasharray="2.2 2"/>',
    done: '<path d="m3.5 8.5 3 3 6-7"/>',
    stopped: '<path d="m4.5 4.5 7 7M11.5 4.5l-7 7"/>'
  };
  Object.assign(T.en, { plan: 'Projects', p_over: 'Overview', p_board: 'Board',
    ps_focus: 'Focus', ps_running: 'Running', ps_low: 'Low flame', ps_paused: 'Paused', ps_idea: 'Idea', ps_done: 'Done', ps_stopped: 'Stopped',
    psP_focus: 'Worked on now', psP_running: 'Live, left running', psP_low: 'Kept, on low flame', psP_paused: 'Frozen for now', psP_idea: 'Not built yet', psP_done: 'Finished', psP_stopped: 'Closed, with the reason',
    pl0: 'Idea', pl1: 'Research', pl2: 'Design', pl3: 'Build', pl4: 'Testing', pl5: 'Live', pl6: 'Paying',
    pk_product: 'Product', pk_client: 'Client', pk_service: 'Service', pk_income: 'Income', pk_studio: 'Studio system', pk_grant: 'Grant', pk_content: 'Content', pk_idea: 'Idea',
    pAll: 'All', pNeed: 'Needs you', pFind: 'Find a project', pCountN: '{n} projects', pCount1: '1 project', pNone: 'No project matches. Clear the search or pick All.',
    stageOf: 'stage {n} of 7', pNow: 'Now', pNext: 'Next step', pYou: 'What you need to do', pNothing: 'Nothing from you.', pLinks: 'Links', pTasks: 'Open tasks', pTasks0: 'No open tasks.',
    pReq: 'Your open requests', pReq0: 'No open requests.', pRuns: 'Recent work', pRules: 'Rules', pKill: 'Stop rule', pRev: 'Look again', pLast: 'Last activity', pMile: 'Next milestone',
    pPrev: 'Previous project', pNextP: 'Next project', pGone: 'This project is not in the list any more.', pCol_p: 'Project', pCol_s: 'State', pCol_l: 'Stage', pCol_n: 'Now', pCol_x: 'Next', pCol_y: 'Needs you', pCol_d: 'Last activity',
    pSpread: 'Stages in this group', pYourP: 'Your projects', pYourS: 'All {n} at a glance. Tap a state to see them.', pSentT: '{n} sent today', pRepW: '{n} replies in 7 days', pType: 'Type', pDue: 'due {d}', pOpenL: 'Open', pQuiet: 'quiet' });
  Object.assign(T.he, { plan: 'פרויקטים', p_over: 'סקירה', p_board: 'לוח',
    ps_focus: 'בפוקוס', ps_running: 'רץ לבד', ps_low: 'על אש קטנה', ps_paused: 'מוקפא', ps_idea: 'רעיון', ps_done: 'הושלם', ps_stopped: 'נעצר',
    psP_focus: 'עובדים עליו עכשיו', psP_running: 'באוויר, בלי עבודה חדשה', psP_low: 'נשמר, על אש קטנה', psP_paused: 'מוקפא בינתיים', psP_idea: 'עוד לא נבנה', psP_done: 'הסתיים', psP_stopped: 'נסגר, עם הסיבה',
    pl0: 'רעיון', pl1: 'מחקר', pl2: 'עיצוב', pl3: 'בנייה', pl4: 'בדיקות', pl5: 'באוויר', pl6: 'משלמים',
    pk_product: 'מוצר', pk_client: 'לקוח', pk_service: 'שירות', pk_income: 'הכנסה', pk_studio: 'מערכת סטודיו', pk_grant: 'מענק', pk_content: 'תוכן', pk_idea: 'רעיון',
    pAll: 'הכול', pNeed: 'מחכה לך', pFind: 'חיפוש פרויקט', pCountN: '{n} פרויקטים', pCount1: 'פרויקט אחד', pNone: 'אין פרויקט שמתאים. נקה את החיפוש או בחר הכול.',
    stageOf: 'שלב {n} מתוך 7', pNow: 'עכשיו', pNext: 'הצעד הבא', pYou: 'מה אתה צריך לעשות', pNothing: 'שום דבר ממך.', pLinks: 'קישורים', pTasks: 'משימות פתוחות', pTasks0: 'אין משימות פתוחות.',
    pReq: 'הבקשות הפתוחות שלך', pReq0: 'אין בקשות פתוחות.', pRuns: 'עבודה אחרונה', pRules: 'כללים', pKill: 'כלל עצירה', pRev: 'לבדוק שוב', pLast: 'פעילות אחרונה', pMile: 'אבן הדרך הבאה',
    pPrev: 'הפרויקט הקודם', pNextP: 'הפרויקט הבא', pGone: 'הפרויקט הזה כבר לא ברשימה.', pCol_p: 'פרויקט', pCol_s: 'מצב', pCol_l: 'שלב', pCol_n: 'עכשיו', pCol_x: 'הבא', pCol_y: 'מחכה לך', pCol_d: 'פעילות אחרונה',
    pSpread: 'השלבים בקבוצה', pYourP: 'הפרויקטים שלך', pYourS: 'כל ה-{n} במבט אחד. הקש על מצב כדי לראות.', pSentT: '{n} נשלחו היום', pRepW: '{n} תשובות ב-7 ימים', pType: 'סוג', pDue: 'עד {d}', pOpenL: 'פתיחה', pQuiet: 'שקט' });
  S.pf = (function () { try { var v = localStorage.getItem('j8:pf'); return v === 'need' || PST.indexOf(v) > -1 ? v : 'all'; } catch (e) { return 'all'; } })();
  S.pq = ''; S.pj = '';
  function pState(p) { var s = String(p.state || '').toLowerCase(); if (PST.indexOf(s) > -1) return s; return p.status === 'killed' ? 'stopped' : p.status === 'parked' ? 'low' : p.status === 'done' ? 'done' : 'focus'; }
  function pLife(p) { var n = Number(p.life); return p.life == null || p.life === '' || isNaN(n) ? null : Math.max(0, Math.min(6, Math.round(n))); }
  function pList() { return projAll(); } /* every row, hidden ones too: Focus Mode hid frozen lines on 19 Nov, they still belong in the full list */
  function pSort(a, b) { return PST.indexOf(pState(a)) - PST.indexOf(pState(b)) || pOrd(a, b); }
  function pNeeds(p) { var s = pState(p); return !noYou(p.you) && (s === 'focus' || s === 'running'); } /* Focus Mode: frozen lines never ask Dave for anything */
  function pById(id) { var L = pList(); for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }
  function pIni(n) {
    n = String(n || '').replace(/\([^)]*\)/g, ' ').replace(/[✡]/g, 'O').trim();
    var w = n.split(/[\s/–—-]+/).filter(function (x) { return /[A-Za-z0-9֐-׿]/.test(x); });
    if (!w.length) return '·';
    var caps = w[0].replace(/[^A-Z0-9]/g, '');
    if (/^[A-Z][0-9]/.test(w[0])) return w[0].slice(0, 2); /* J8NIX → J8 */
    if (w.length === 1 || (caps.length >= 2 && /[a-z]/.test(w[0]))) return (caps.length >= 2 ? caps : w[0]).slice(0, 2).toUpperCase();
    return (w[0].charAt(0) + w[1].charAt(0)).toUpperCase();
  }
  var PCOL = ['#3249C2', '#0F766E', '#9D174D', '#B45309', '#4D7C0F', '#6D28D9', '#0E7490', '#BE123C'];
  function pColor(p) { var c = String(p.color || ''); if (/^#[0-9a-f]{6}$/i.test(c)) return c; var h = 0, s = String(p.id || p.name || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return PCOL[h % PCOL.length]; }
  function pInk(hex) { var r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16); return (0.299 * r + 0.587 * g + 0.114 * b) > 165 ? '#0C1030' : '#FFFFFF'; }
  function pIcon(p, big) { var lg = PLOGO[p.id]; if (lg) return '<span class="pic lg' + (big ? ' big' : '') + '" aria-hidden="true"><img src="' + esc(lg) + '" alt="" loading="lazy" decoding="async"></span>'; var c = pColor(p); return '<span class="pic' + (big ? ' big' : '') + '" style="background:' + c + ';color:' + pInk(c) + '" aria-hidden="true">' + esc(pIni(p.name || p.id)) + '</span>'; }
  function pBadge(s) { return '<span class="pb pb-' + s + '"><svg viewBox="0 0 16 16" aria-hidden="true">' + PGL[s] + '</svg>' + esc(t('ps_' + s)) + '</span>'; }
  function pTrack(l, wide) {
    if (l == null) return '';
    var h = '<span class="ptr' + (wide ? ' w' : '') + '" aria-hidden="true">'; for (var i = 0; i < 7; i++) h += '<i class="' + (i < l ? 'd' : i === l ? 'c' : '') + '"></i>';
    return h + '</span><span class="ptl"><b>' + esc(t('pl' + l)) + '</b><span class="sr"> · ' + esc(fill(t('stageOf'), l + 1)) + '</span></span>';
  }
  function pLast(p) { var v = pd(p.last || p.updated_at); return isNaN(v) ? '' : ago(v); }
  function pStale(p) { var v = pd(p.last || p.updated_at), s = pState(p); return (s === 'focus' || s === 'running') && !isNaN(v) && Date.now() - v > 14 * 864e5; } /* research rule 8: a live line with no activity in 14 days says so */
  function pNq(s) { return String(s || '').toLowerCase().replace(/\u2721/g, 'o'); } /* SH\u2721MER is found by typing shomer */
  function pQ(p) { return pNq(String(p.name || '') + ' ' + String(p.tag || '') + ' ' + t('pk_' + (p.kind || 'product')) + ' ' + t('ps_' + pState(p))); }
  function pVisible(L, all) { /* chip filter + search; screens pass all=1 and draw every tile, so clearing the search can always bring them back (pqApply filters in place) */
    var q = all ? '' : pNq(S.pq).trim();
    return L.filter(function (p) { if (S.pf === 'need' ? !pNeeds(p) : S.pf !== 'all' && pState(p) !== S.pf) return false; return !q || pQ(p).indexOf(q) > -1; });
  }
  function pChips(L) {
    var n = {}, nd = 0; L.forEach(function (p) { var s = pState(p); n[s] = (n[s] || 0) + 1; if (pNeeds(p)) nd++; });
    var c = function (id, lab, k, cls) { return '<button type="button" class="pch' + (cls ? ' ' + cls : '') + '" data-x="pf" data-id="' + id + '" aria-pressed="' + (S.pf === id) + '">' + lab + '<span class="pcn">' + k + '</span></button>'; };
    return '<div class="pchs" role="group" aria-label="' + esc(t('pCol_s')) + '">' + c('all', esc(t('pAll')), L.length) + (nd ? c('need', esc(t('pNeed')), nd, 'nd') : '')
      + PST.filter(function (s) { return n[s]; }).map(function (s) { return c(s, '<svg class="pgl pg-' + s + '" viewBox="0 0 16 16" aria-hidden="true">' + PGL[s] + '</svg>' + esc(t('ps_' + s)), n[s]); }).join('') + '</div>';
  }
  function pFindBox(nv) {
    return '<div class="pfind"><label class="sr" for="j8pq">' + esc(t('pFind')) + '</label><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>'
      + '<input id="j8pq" type="search" data-pq="1" autocomplete="off" spellcheck="false" placeholder="' + esc(t('pFind')) + '" value="' + esc(S.pq || '') + '">'
      + '<span class="pqn" id="j8pqn" aria-live="polite">' + esc(nv === 1 ? t('pCount1') : fill(t('pCountN'), nv)) + '</span></div>';
  }
  function pYouLine(p) { return pNeeds(p) ? '<span class="pyou"><b>' + esc(t('youW')) + '</b> <span dir="auto">' + esc(youShort(p.you)) + '</span></span>' : ''; }
  function pTile(p) {
    var s = pState(p), l = pLife(p);
    return '<button type="button" class="pt' + (pNeeds(p) ? ' nd' : '') + '" data-x="pj" data-id="' + esc(p.id) + '" data-q="' + esc(pQ(p)) + '">' + pIcon(p)
      + '<span class="ptx"><b class="pnm" dir="auto">' + esc(cut(p.name || p.id, 48)) + '</b><small class="ptg" dir="auto">' + esc(cut(p.tag || phrase(p.now, 70), 70)) + '</small>'
      + '<span class="pmeta">' + pBadge(s) + (l != null ? '<span class="pst">' + pTrack(l) + '</span>' : '') + '</span>' + pYouLine(p) + '</span>' + chev() + '</button>';
  }
  function pGroups(L) { return PST.map(function (s) { return { s: s, L: L.filter(function (p) { return pState(p) === s; }).sort(function (a, b) { return (pNeeds(b) ? 1 : 0) - (pNeeds(a) ? 1 : 0) || pOrd(a, b); }) }; }).filter(function (g) { return g.L.length; }); } /* needs-you first inside each group (research rule 3) */
  function pGroupOpen(s) { var k = 'pg:' + s; return k in S.open ? !!S.open[k] : !PFOLD[s] || S.pf === s || !!String(S.pq || '').trim(); }
  function vPAll() {
    var all = pList(), h = '<h1 class="sr">' + esc(t('plan')) + '</h1>';
    if (!all.length) return h + (on() ? '<p class="empty">' + esc(t('noProj')) + '</p>' : failed() ? '<button type="button" class="fail" data-x="retry">' + esc(t('stLoad')) + '</button>' : '<div class="skel" aria-label="' + esc(t('loading')) + '"></div>');
    var V = pVisible(all, 1); h += '<div class="ptop">' + pFindBox(V.length) + pChips(all) + '</div>';
    if (!V.length) return h + '<p class="empty">' + esc(t('pNone')) + '</p>';
    pGroups(V).forEach(function (g) {
      var op = pGroupOpen(g.s);
      h += '<section class="pgrp" data-s="' + g.s + '"><h2><button type="button" class="pgh" data-x="pgt" data-id="' + g.s + '" aria-expanded="' + op + '">' + pBadge(g.s) + '<span class="pgp">' + esc(t('psP_' + g.s)) + '</span><span class="cn">' + g.L.length + '</span>' + chev() + '</button></h2>'
        + '<div class="pgrid"' + (op ? '' : ' hidden data-fold="1"') + '>' + g.L.map(pTile).join('') + '</div></section>';
    });
    return h;
  }
  function pSpread(L) { /* Monday's battery: how the group spreads over the 7 stages, each part labelled for screen readers */
    var n = [0, 0, 0, 0, 0, 0, 0], k = 0; L.forEach(function (p) { var l = pLife(p); if (l != null) { n[l]++; k++; } }); if (!k) return '';
    return '<span class="pspr" role="img" aria-label="' + esc(t('pSpread') + ': ' + n.map(function (v, i) { return v ? v + ' ' + t('pl' + i) : ''; }).filter(Boolean).join(', ')) + '">'
      + n.map(function (v, i) { return v ? '<i class="l' + i + '" style="flex:' + v + '" title="' + esc(v + ' ' + t('pl' + i)) + '"></i>' : ''; }).join('') + '</span>';
  }
  function vPBoard() {
    var all = pList(), h = '<h1 class="sr">' + esc(t('plan')) + ' · ' + esc(t('p_board')) + '</h1>';
    if (!all.length) return h + (on() ? '<p class="empty">' + esc(t('noProj')) + '</p>' : '<div class="skel" aria-label="' + esc(t('loading')) + '"></div>');
    var V = pVisible(all, 1), N = stNums(); h += '<div class="ptop">' + pFindBox(V.length) + pChips(all) + '</div>';
    if (!V.length) return h + '<p class="empty">' + esc(t('pNone')) + '</p>';
    var head = '<div class="pbh" aria-hidden="true"><span>' + esc(t('pCol_p')) + '</span><span>' + esc(t('pCol_s')) + '</span><span>' + esc(t('pCol_l')) + '</span><span>' + esc(t('pCol_n')) + '</span><span class="cx">' + esc(t('pCol_x')) + '</span><span>' + esc(t('pCol_y')) + '</span><span>' + esc(t('pCol_d')) + '</span></div>';
    var row = function (p) {
      var s = pState(p), l = pLife(p), n = N[p.id], nu = n && (n.sent || n.rep) ? '<small class="pnu">' + [n.sent ? fill(t('pSentT'), n.sent) : '', n.rep ? fill(t('pRepW'), n.rep) : ''].filter(Boolean).map(esc).join(' · ') + '</small>' : '';
      return '<button type="button" class="pbr' + (pNeeds(p) ? ' nd' : '') + '" data-x="pj" data-id="' + esc(p.id) + '" data-q="' + esc(pQ(p)) + '">'
        + '<span class="c1">' + pIcon(p) + '<span class="pbn"><b dir="auto">' + esc(cut(p.name || p.id, 44)) + '</b><small dir="auto">' + esc(t('pk_' + (p.kind || 'product'))) + '</small></span></span>'
        + '<span class="c2"><span class="sr">' + esc(t('pCol_s')) + ': </span>' + pBadge(s) + '</span>'
        + '<span class="c3"><span class="sr">' + esc(t('pCol_l')) + ': </span>' + (l != null ? pTrack(l) : '<span class="pz">–</span>') + '</span>'
        + '<span class="c4"><span class="sr">' + esc(t('pCol_n')) + ': </span><span dir="auto">' + esc(phrase(s === 'stopped' ? reason(p.now) : p.now, 110)) + '</span>' + nu + '</span>'
        + '<span class="c5 cx"><span class="sr">' + esc(t('pCol_x')) + ': </span><span dir="auto">' + esc(phrase(p.next, 110)) + '</span></span>'
        + '<span class="c6"><span class="sr">' + esc(t('pCol_y')) + ': </span>' + (pNeeds(p) ? '<span class="pyb" dir="auto">' + esc(youShort(p.you)) + '</span>' : '<span class="pz">–</span>') + '</span>'
        + '<span class="c7' + (pStale(p) ? ' old' : '') + '"><span class="sr">' + esc(t('pCol_d')) + ': </span>' + esc(pLast(p)) + (pStale(p) ? ' · ' + esc(t('pQuiet')) : '') + '</span>' + chev() + '</button>';
    };
    pGroups(V).forEach(function (g) {
      var op = pGroupOpen(g.s);
      h += '<section class="pbg" data-s="' + g.s + '"><h2><button type="button" class="pgh" data-x="pgt" data-id="' + g.s + '" aria-expanded="' + op + '">' + pBadge(g.s) + '<span class="cn">' + g.L.length + '</span>' + pSpread(g.L) + chev() + '</button></h2>'
        + '<div class="pbt"' + (op ? '' : ' hidden data-fold="1"') + '>' + head + g.L.map(row).join('') + '</div></section>';
    });
    return h;
  }
  function pOrder() { /* the order arrows walk: the list as you last saw it (filter + search), else everything */
    var V = pVisible(pList()); if (!V.length || !pById(S.pj) || V.every(function (p) { return p.id !== S.pj; })) V = pList();
    var o = []; pGroups(V).forEach(function (g) { o = o.concat(g.L); }); return o;
  }
  function pLinks(p) {
    var L = [], seen = {}, add = function (u, lab) { var k = link(u); if (k && !seen[k]) { seen[k] = 1; L.push({ u: k, l: String(lab || '').trim() || k.replace(/^https:\/\//, '').replace(/\/$/, '') }); } };
    add(p.link, p.link_text); (Array.isArray(p.links) ? p.links : []).forEach(function (x) { if (typeof x === 'string') add(x, ''); else if (x) add(x.url || x.href || x.u, x.label || x.text || x.t); }); /* rows store links as {t, u} */
    if (!noYou(p.you)) add(p.you_link, p.you_link_text);
    return L;
  }
  function vPj() {
    var p = pById(S.pj), back = '<div class="pjbar"><button type="button" class="back pjb" data-x="sp" data-id="' + esc(LAST.plan) + '">' + ico(IC.back, 'flip') + '<span>' + esc(t('plan')) + '</span></button>';
    if (!p) return back + '</div>' + (pList().length || !on() ? '<p class="empty">' + esc(t(pList().length ? 'pGone' : 'loading')) + '</p>' : '');
    var O = pOrder(), i = -1; O.forEach(function (x, k) { if (x.id === p.id) i = k; });
    var pv = i > 0 ? O[i - 1] : null, nx = i > -1 && i < O.length - 1 ? O[i + 1] : null;
    back += '<span class="sp"></span><span class="pjn">' + (i > -1 ? (i + 1) + ' / ' + O.length : '') + '</span>'
      + '<button type="button" class="b sm ic" data-x="pj" data-id="' + esc(pv ? pv.id : '') + '"' + (pv ? '' : ' disabled') + ' aria-label="' + esc(t('pPrev') + (pv ? ': ' + pv.name : '')) + '">' + ico(IC.back, 'flip') + '</button>'
      + '<button type="button" class="b sm ic" data-x="pj" data-id="' + esc(nx ? nx.id : '') + '"' + (nx ? '' : ' disabled') + ' aria-label="' + esc(t('pNextP') + (nx ? ': ' + nx.name : '')) + '">' + ico('<path d="m9 18 6-6-6-6"/>', 'flip') + '</button></div>';
    var s = pState(p), l = pLife(p), ls = pLast(p), h = back;
    h += '<header class="pjh">' + pIcon(p, true) + '<div class="pjt"><h1 dir="auto">' + esc(p.name || p.id) + '</h1>' + (p.tag ? '<p class="ptg" dir="auto">' + esc(p.tag) + '</p>' : '')
      + '<p class="pmeta">' + pBadge(s) + '<span class="pk">' + esc(t('pk_' + (p.kind || 'product'))) + '</span>' + (ls ? '<span class="pk">' + esc(t('pLast')) + ': ' + esc(ls) + '</span>' : '') + '</p></div></header>';
    if (l != null) h += '<ol class="plife" aria-label="' + esc(t('pCol_l')) + '">' + [0, 1, 2, 3, 4, 5, 6].map(function (k) { return '<li class="' + (k < l ? 'd' : k === l ? 'c' : '') + '"' + (k === l ? ' aria-current="step"' : '') + '><i aria-hidden="true"></i><span>' + esc(t('pl' + k)) + '</span></li>'; }).join('') + '</ol>';
    var you = pNeeds(p), card = function (cls, ttl, body) { return '<section class="pcard ' + cls + '"><h2>' + esc(ttl) + '</h2>' + body + '</section>'; };
    var main = '';
    main += card('py' + (you ? ' on' : ''), t('pYou'), '<p dir="auto">' + esc(you ? String(p.you).replace(/^\s*NEEDS YOUR EYES\s*[,:–—-]?\s*/, '') : t('pNothing')) + '</p>' + (you && link(p.you_link) ? '<p><a class="b sm go" href="' + esc(link(p.you_link)) + '" target="_blank" rel="noopener">' + esc(cut(p.you_link_text || t('pOpenL'), 40)) + '</a></p>' : ''));
    main += card('pn', t('pNow'), '<p dir="auto">' + esc(p.now || '–') + '</p>');
    main += card('px', t('pNext'), '<p dir="auto">' + esc(p.next || '–') + '</p>' + (String(p.milestone || '').trim() ? '<p class="meta"><b>' + esc(t('pMile')) + ':</b> <span dir="auto">' + esc(p.milestone) + '</span>' + (p.milestone_at ? ' · ' + esc(p.milestone_at) : '') + '</p>' : ''));
    var TK = (safe(function () { return J().tasks.open(); }, []) || []).filter(function (k) { return k.project_id === p.id; });
    main += card('ptk', t('pTasks') + (TK.length ? ' · ' + TK.length : ''), TK.length ? '<ul class="pul">' + TK.slice(0, 8).map(function (k) { var lk = link(k.link);
      return '<li><button type="button" class="lnk tkpl" data-x="tkopen" data-id="' + esc(k.id) + '" dir="auto">' + esc(cut(k.title || k.action || '', 140)) + '</button>' + (k.due ? ' <small class="meta">' + esc(fill(t('pDue'), k.due)) + '</small>' : '') + (lk ? ' <a class="lnk sm" href="' + esc(lk) + '" target="_blank" rel="noopener">' + esc(t('openW')) + '</a>' : '') + '</li>'; }).join('') + '</ul>' : '<p class="meta top0">' + esc(t('pTasks0')) + '</p>');
    askLoad();
    var RG = Array.isArray(p.req) ? p.req : p.req ? [p.req] : [], RQ = RG.length && S.ask ? S.ask.filter(function (a) { return RG.indexOf(a.product) > -1 && askOpen(a); }) : [];
    if (RG.length) main += card('prq', t('pReq') + (RQ.length ? ' · ' + RQ.length : ''), S.ask ? (RQ.length ? '<ul class="pul">' + RQ.slice(0, 6).map(function (a) { return '<li dir="auto">' + esc(cut(a.text || a.title || a.summary || '', 160)) + '</li>'; }).join('') + '</ul>'
      + (RQ.length > 6 ? '<div class="sub"><button type="button" class="lnk" data-x="sp" data-id="asks">+ ' + (RQ.length - 6) + '</button></div>' : '') : '<p class="meta top0">' + esc(t('pReq0')) + '</p>') : '<p class="meta top0">' + esc(t('loading')) + '</p>');
    var side = '', LK = pLinks(p);
    if (LK.length) side += card('plk', t('pLinks'), '<ul class="plks">' + LK.map(function (x) { return '<li><a class="lnk" href="' + esc(x.u) + '" target="_blank" rel="noopener" dir="auto">' + esc(cut(x.l, 50)) + '</a></li>'; }).join('') + '</ul>');
    var R = runsFor(p.id);
    side += card('prn', t('pRuns'), R.length ? '<ul class="rl">' + R.map(function (r) { var tt = runT(r), rk = link(r.link);
      return '<li><span class="rt"><bdi>' + esc(isNaN(tt) ? '' : dayName(tt) + ' ' + hm(tt)) + '</bdi> · <span dir="auto">' + esc(cut(r.arm || '', 40)) + '</span></span><span class="rs" dir="auto">' + esc(cut(r.summary || '', 160)) + '</span>' + (rk ? '<a class="lnk" href="' + esc(rk) + '" target="_blank" rel="noopener">' + esc(t('proof')) + '</a>' : '') + '</li>'; }).join('') + '</ul>' : '<p class="meta top0">' + esc(t('noRunsP')) + '</p>');
    if (String(p.kill_rule || '').trim() || String(p.revisit || '').trim()) side += card('prl', t('pRules'), (p.kill_rule ? '<p><b>' + esc(t('pKill')) + ':</b> <span dir="auto">' + esc(p.kill_rule) + '</span></p>' : '') + (p.revisit ? '<p><b>' + esc(t('pRev')) + ':</b> <span dir="auto">' + esc(p.revisit) + '</span></p>' : ''));
    return h + '<div class="pjg"><div class="pjm">' + main + '</div><div class="pjs">' + side + '</div></div>';
  }
  /* ---------- 17.2 Home project board (Dave, 29 Nov 2026, rq-1129-home): "status insights on all projects, separated by the product's
     icon/logo… modern minimal, a complex system made simple". Live projects (focus, running) are grouped by product, each product shown by
     its real logo (j8/brand/*.png). A product with several projects gets a header (logo, name, count) and indented rows; a single-project
     product is one row led by its logo. Each row: name + state, one clamped line (what you must do when it needs you, else its real
     status), open/late task counts and the stage track. Quieter projects fold into one line that opens Overview. The same logos replace
     the initials tiles in Overview, Board and the project screen. ---------- */
  var PFAM = [ /* family id, name, logo, project ids */
    ['shomer', 'SH✡MER', 'brand/shomer.png', ['p-command', 'p-shomer', 'p-tnufa', 'p-ios', 'p-nature']],
    ['studio', '3Shamrocks Studio', 'brand/studio.png', ['p-services', 'p-site', 'p-joe', 'p-gumroad', 'p-a11y', 'p-payments', 'p-3sds', 'p-tldb', 'p-brandos', 'p-vibrant', 'p-vicky', 'p-healthtech', 'p-past-clients', 'p-elpida']],
    ['career', 'Career', null, ['p-jobs']],
    ['j8nix', 'J8NIX', 'brand/j8nix-2026-11-17.png', ['p-j8nix', 'p-jen-e', 'p-axis']],
    ['media', 'Media & posts', 'brand/media.png', ['p-ig', 'p-linkedin']],
    ['lickpick', 'LickPick', 'brand/lickpick.png', ['p-lickpick']],
    ['th', 'Trashure Hunters', 'brand/th.png', ['p-th']],
    ['chore', 'Chore Royale', 'brand/chore.png', ['p-chore']],
    ['milo', 'Milo', 'brand/milo.png', ['p-milo']]];
  var PLOGO = { 'p-nature': 'brand/nature.png' };
  PFAM.forEach(function (f) { if (f[2]) f[3].forEach(function (id) { if (!PLOGO[id]) PLOGO[id] = f[2]; }); });
  function pFam(p) { for (var i = 0; i < PFAM.length; i++) if (PFAM[i][3].indexOf(p.id) > -1) return PFAM[i]; return null; }
  Object.assign(T.en, { hb_t: 'Your projects', hb_s: '{a} live', hb_more: '{n} quieter projects (low flame, paused, ideas, done, stopped)', hb_tk: '{n} open tasks', hb_tk1: '1 open task', hb_late: '{n} late', hb_you: 'Needs you', hb_plus: '+{n} more running', hb_less: 'Show less' });
  Object.assign(T.he, { hb_t: 'הפרויקטים שלך', hb_s: '{a} פעילים', hb_more: '{n} פרויקטים שקטים (להבה נמוכה, מושהים, רעיונות, הושלמו, הופסקו)', hb_tk: '{n} משימות פתוחות', hb_tk1: 'משימה פתוחה אחת', hb_late: '{n} באיחור', hb_you: 'מחכה לך', hb_plus: '+{n} פעילים נוספים', hb_less: 'להציג פחות' });
  function hbLogo(src, p) { return src ? '<span class="pic lg"><img src="' + esc(src) + '" alt="" width="40" height="40" loading="lazy" decoding="async"></span>' : pIcon(p); }
  function hbRow(p, solo, tk) {
    var st = pState(p), o = tk[p.id] || { n: 0, late: 0 }, you = pToday(p), line = you ? String(p.you).replace(/^\s*NEEDS YOUR EYES\s*[,:–—-]?\s*/, '') : (p.now || p.tag || '');
    return '<li><button type="button" class="hbr' + (solo ? ' solo' : '') + '" data-x="pjopen" data-id="' + esc(p.id) + '">' + (solo ? hbLogo(PLOGO[p.id], p) : '') + '<span class="hbn"><b dir="auto">' + esc(p.name) + '</b>' + pBadge(st) + '</span>'
      + '<span class="hbs' + (you ? ' you' : '') + '">' + (you ? '<em>' + esc(t('hb_you')) + ':</em> ' : '') + '<bdi dir="auto">' + esc(cut(String(line).replace(/[.\s]+$/, ''), 160)) + '</bdi></span>'
      + '<span class="hbm">' + (o.n ? '<span>' + esc(fill(t(o.n === 1 ? 'hb_tk1' : 'hb_tk'), o.n)) + '</span>' : '') + (o.late ? '<span class="hbl">' + esc(fill(t('hb_late'), o.late)) + '</span>' : '') + pTrack(pLife(p)) + '</span>'
      + chev() + '</button></li>';
  }
  function vPort() {
    var L = pList(); if (!L.length) return '';
    var live = function (p) { var s = pState(p); return s === 'focus' || s === 'running'; };
    var TK = safe(function () { return J().tasks.open(); }, []) || [], tk = {};
    TK.forEach(function (k) { if (!k.project_id) return; var o = tk[k.project_id] || (tk[k.project_id] = { n: 0, late: 0 }); o.n++; if (tkLate(k)) o.late++; });
    var fams = {}, solo = [], quiet = 0, needN = 0, liveN = 0;
    L.forEach(function (p) { if (!live(p)) { quiet++; return; } liveN++; if (pToday(p)) needN++; var f = pFam(p); if (f) (fams[f[0]] || (fams[f[0]] = { f: f, L: [] })).L.push(p); else solo.push(p); });
    var G = Object.keys(fams).map(function (k) { return fams[k]; });
    solo.forEach(function (p) { G.push({ f: [p.id, p.name, PLOGO[p.id] || null, [p.id]], L: [p] }); });
    var rank = function (g) { return g.L.some(pToday) ? 0 : g.L.some(function (p) { return pState(p) === 'focus'; }) ? 1 : 2; };
    G.sort(function (a, b) { return (rank(a) - rank(b)) || ((PFAM.indexOf(a.f) + 1 || 99) - (PFAM.indexOf(b.f) + 1 || 99)); });
    G.forEach(function (g) { g.L.sort(function (a, b) { return (pToday(b) - pToday(a)) || (pState(a) === 'focus' ? -1 : 0) - (pState(b) === 'focus' ? -1 : 0); }); });
    var h = '<section class="blk hb" aria-labelledby="j8hb"><h2 class="hh" id="j8hb">' + esc(t('hb_t')) + ' <span class="cn">' + esc(t('hb_s').replace('{a}', liveN).replace('{b}', needN)) + '</span></h2>';
    h += G.map(function (g) {
      if (g.L.length === 1) return '<ul class="hbf one">' + hbRow(g.L[0], true, tk) + '</ul>';
      var op = S.hbOpen && S.hbOpen[g.f[0]], top = g.L.filter(function (p) { return pToday(p) || pState(p) === 'focus'; }); if (!top.length) top = g.L.slice(0, 1);
      var show = op ? g.L : top, more = g.L.length - top.length; /* the rest of a product's live projects fold behind "+N more" */
      return '<div class="hbf"><div class="hbh">' + hbLogo(g.f[2], { id: g.f[0], name: g.f[1] }) + '<h3 dir="auto">' + esc(g.f[1]) + '</h3><span class="cn">' + g.L.length + '</span></div><ul>' + show.map(function (p) { return hbRow(p, false, tk); }).join('')
        + (more ? '<li><button type="button" class="hbmore" data-x="hbx" data-id="' + esc(g.f[0]) + '" aria-expanded="' + !!op + '">' + esc(op ? t('hb_less') : fill(t('hb_plus'), more)) + '</button></li>' : '') + '</ul></div>'; }).join('');
    if (quiet) h += '<button type="button" class="hbq" data-x="sp" data-id="pall">' + esc(fill(t('hb_more'), quiet)) + chev() + '</button>';
    return h + '</section>';
  }
  function pHomeBlock() { /* Home: every project in one line of state counts; a tap opens Overview filtered to that state */
    var L = pList(); if (!L.length) return '';
    var n = {}; L.forEach(function (p) { var s = pState(p); n[s] = (n[s] || 0) + 1; });
    return '<section class="blk pyh"><h2 class="hh">' + esc(t('pYourP')) + ' <span class="cn">' + L.length + '</span></h2><p class="meta top0">' + esc(fill(t('pYourS'), L.length)) + '</p><div class="pyg">'
      + PST.filter(function (s) { return n[s]; }).map(function (s) { return '<button type="button" class="pyc" data-x="pf" data-id="' + s + '" data-w="go">' + pBadge(s) + '<b>' + n[s] + '</b></button>'; }).join('') + '</div></section>';
  }
  function pqApply() { /* search filters in place, so the phone keyboard never closes mid-word */
    var q = pNq(S.pq).trim(), k = 0;
    [].forEach.call(sr.querySelectorAll('[data-x="pj"][data-q]'), function (el) { var hit = !q || String(el.getAttribute('data-q')).indexOf(q) > -1; el.hidden = !hit; if (hit) k++; });
    [].forEach.call(sr.querySelectorAll('.pgrp,.pbg'), function (g) { /* folded groups (Stopped, Done) open while a search is typed, so nothing hides from it */
      var b = g.querySelector('[data-fold]'), hb = g.querySelector('.pgh'); if (b) { b.hidden = !q; if (hb) hb.setAttribute('aria-expanded', String(!!q)); }
      g.hidden = !g.querySelector('[data-x="pj"][data-q]:not([hidden])'); });
    var c = sr.getElementById('j8pqn'); if (c) c.textContent = k === 1 ? t('pCount1') : fill(t('pCountN'), k);
  }
  /* ---------- 17.6 Departments (Dave, 1 Dec 2026): "a core management center: product icons, each icon is a folder; inside are all
     departments for that product, locked or unlocked by the product's stage; tap an active department for a clear status".
     Folder = one j8_projects row, drawn with its real product logo; live projects first, quieter ones folded.
     Stage = extra.life 0–6 (the value every other J8NIX screen uses), else the stage column.
     A department's % = done / (done + open) of that project's j8_tasks with that owner, dropped left out; no tasks = "No tasks yet".
     Dave's own tasks (owner dave) sit under "You"; team / Main chat / anything unmapped under "Team".
     Last activity = newest j8_runs row touching the project whose worker maps to the department (DK_RT / DK_ARM below).
     Override: extra.depts {CODE: 'on'|'off'} through J8.projects.setDepts (re-reads the row, version-checked, admin RLS). Read only otherwise. ---------- */
  var DK_AT = [ /* the unlock table: department code, the stage it opens at (0 Idea, 1 Research, 2 Design, 3 Build, 4 Testing, 5 Live, 6 Paying); -1 = only when the project has Grants tasks */
    ['CPO', 0], ['RES', 0], ['CDO', 1], ['CTO', 2], ['QA', 3], ['CLO', 3], ['CMO', 4], ['CRO', 4], ['CFO', 4], ['COO', 5], ['GRANTS', -1]];
  var DK_OWN = { CPO: 'CPO', PRODUCT: 'CPO', RES: 'RES', RESEARCH: 'RES', CDO: 'CDO', DESIGN: 'CDO', CTO: 'CTO', TECH: 'CTO', QA: 'QA', 'QA DEPT': 'QA', CLO: 'CLO', LEGAL: 'CLO',
    CMO: 'CMO', MARKETING: 'CMO', CRO: 'CRO', REVENUE: 'CRO', CFO: 'CFO', FINANCE: 'CFO', COO: 'COO', OPERATIONS: 'COO', GRANTS: 'GRANTS' };
  var DK_RT = { /* j8_routines id → department (the always-on teams) */
    'client-hunter': 'CRO', 'income-hunter': 'CRO', 'startup-hunter': 'CRO', 'a11y-prospector': 'CRO', 'sender': 'CRO', 'email-sender': 'CRO',
    'social-desk': 'CMO', 'builder': 'CTO', 'health': 'CTO', 'rating-panel': 'QA', 'learn-study': 'RES', 'focus': 'COO', 'inbox': 'COO', 'inbox-keeper': 'COO', 'task-replies': 'COO' };
  var DK_ARM = {}; /* older arm names in j8_runs (j8_run_arms aliases and retired pods) → department */
  [['J8NIX build', 'CTO'], ['Council hunter', 'CRO'], ['Sender (Mac)', 'CRO'], ['Reply desk', 'CRO'], ['lead-gen', 'CRO'], ['CRO pod', 'CRO'], ['3s revenue desk', 'CRO'],
    ['Marketing team', 'CMO'], ['CMO pod', 'CMO'], ['Media pod', 'CMO'], ['Content pod', 'CMO'], ['Product pod', 'CPO'], ['QA pod', 'QA'], ['QA night', 'QA'], ['QA v6', 'QA'], ['QA silent', 'QA'], ['Payments', 'CFO']]
    .forEach(function (a) { DK_ARM[nrm(a[0])] = a[1]; });
  Object.assign(T.en, { depts: 'Departments', dk_CPO: 'Product', dk_RES: 'Research', dk_CDO: 'Design', dk_CTO: 'Tech', dk_QA: 'QA', dk_CLO: 'Legal', dk_CMO: 'Marketing', dk_CRO: 'Revenue', dk_CFO: 'Finance', dk_COO: 'Operations', dk_GRANTS: 'Grants',
    dk_lead: 'Each product is a folder. Inside, its departments open as the product moves through its stages.', dk_live: 'Live products', dk_quiet: '{n} quieter products', dk_quiet1: '1 quieter product',
    dk_pct: '{n}% done', dk_none: 'No tasks yet', dk_of: '{a} of {b} done', dk_opens: 'Opens at {s}', dk_grants: 'Opens when it has grant tasks', dk_early: 'Early: {n} open tasks', dk_early1: 'Early: 1 open task',
    dk_lockedH: 'Locked for now', dk_youH: 'You', dk_teamH: 'Team, no department', dk_open: 'Open tasks', dk_open0: 'Nothing open.', dk_late: 'late', dk_block: 'blocked', dk_due: 'due {d}',
    dk_last: 'Last activity', dk_noW: 'No worker assigned', dk_noRun: 'No run on this product yet', dk_next: 'Next step', dk_head: 'Head', dk_workers: 'Workers', dk_why: 'Locked because the product is at {s}. It opens at {o}.',
    dk_unlock: 'Unlock now', dk_lock: 'Lock it', dk_auto: 'Back to automatic', dk_byYou: 'Unlocked by you', dk_lockYou: 'Locked by you', dk_saved: '{d} unlocked.', dk_savedL: '{d} locked.', dk_savedA: '{d} follows the stage again.',
    dk_stage: 'Stage', dk_overall: 'All tasks', dk_plan: 'Goal', dk_planBy: 'by {d}', dk_now: 'now', dk_pnext: 'Product next step', dk_proj: 'Open the project', dk_back: 'Departments', dk_gone: 'This product is not in the list any more.',
    dk_noStage: 'Stage not set, treated as Idea', dk_earlyN: '{n} early', dk_openN: '{n}/{b} open', dk_idleH: 'Open, no tasks yet', nav_depts: 'Depts', dk_openT1: '1 open task', dk_openTN: '{n} open tasks' });
  Object.assign(T.he, { depts: 'מחלקות', dk_CPO: 'מוצר', dk_RES: 'מחקר', dk_CDO: 'עיצוב', dk_CTO: 'טכנולוגיה', dk_QA: 'בקרת איכות', dk_CLO: 'משפטי', dk_CMO: 'שיווק', dk_CRO: 'הכנסות', dk_CFO: 'כספים', dk_COO: 'תפעול', dk_GRANTS: 'מענקים',
    dk_lead: 'כל מוצר הוא תיקייה. בפנים, המחלקות שלו נפתחות ככל שהמוצר מתקדם בשלבים.', dk_live: 'מוצרים פעילים', dk_quiet: '{n} מוצרים שקטים', dk_quiet1: 'מוצר שקט אחד',
    dk_pct: '{n}% הושלם', dk_none: 'עוד אין משימות', dk_of: '{a} מתוך {b} הושלמו', dk_opens: 'נפתחת בשלב {s}', dk_grants: 'נפתחת כשיש משימות מענקים', dk_early: 'מוקדם: {n} משימות פתוחות', dk_early1: 'מוקדם: משימה פתוחה אחת',
    dk_lockedH: 'נעולות בינתיים', dk_youH: 'אתה', dk_teamH: 'צוות, בלי מחלקה', dk_open: 'משימות פתוחות', dk_open0: 'אין משימות פתוחות.', dk_late: 'באיחור', dk_block: 'חסומה', dk_due: 'עד {d}',
    dk_last: 'פעילות אחרונה', dk_noW: 'אין עובד משויך', dk_noRun: 'עוד אין ריצה על המוצר הזה', dk_next: 'הצעד הבא', dk_head: 'ראש המחלקה', dk_workers: 'עובדים', dk_why: 'נעולה כי המוצר בשלב {s}. היא נפתחת בשלב {o}.',
    dk_unlock: 'לפתוח עכשיו', dk_lock: 'לנעול', dk_auto: 'לחזור לאוטומטי', dk_byYou: 'נפתחה על ידך', dk_lockYou: 'ננעלה על ידך', dk_saved: '{d} נפתחה.', dk_savedL: '{d} ננעלה.', dk_savedA: '{d} חוזרת לפי השלב.',
    dk_stage: 'שלב', dk_overall: 'כל המשימות', dk_plan: 'יעד', dk_planBy: 'עד {d}', dk_now: 'עכשיו', dk_pnext: 'הצעד הבא של המוצר', dk_proj: 'לפתוח את הפרויקט', dk_back: 'מחלקות', dk_gone: 'המוצר הזה כבר לא ברשימה.',
    dk_noStage: 'השלב לא הוגדר, נחשב רעיון', dk_earlyN: '{n} מוקדם', dk_openN: '{n}/{b} פתוחות', dk_idleH: 'פתוחות, עוד בלי משימות', nav_depts: 'מחלקות', dk_openT1: 'משימה פתוחה אחת', dk_openTN: '{n} משימות פתוחות' });
  S.dp = '';
  function dkLife(p) { var l = pLife(p); if (l != null) return l; var n = Number(p.stage); return p.stage == null || p.stage === '' || isNaN(n) ? null : Math.max(0, Math.min(6, Math.round(n))); }
  function dkOwner(k) { var o = String(k.owner || '').trim(), u = o.toUpperCase(); if (u === 'DAVE') return 'YOU'; return DK_OWN[u] || 'TEAM'; }
  function dkStats(pid) { /* every task of the project, dropped left out, grouped by department / You / Team */
    var G = {}, all = { done: 0, open: [] };
    tkAll().forEach(function (k) {
      if (k.project_id !== pid || k.status === 'dropped') return; var c = dkOwner(k), g = G[c] || (G[c] = { done: 0, open: [], any: 0 }); g.any++;
      if (k.status === 'done') { g.done++; all.done++; } else if (tkOpen(k)) { g.open.push(k); all.open.push(k); }
    });
    var by = function (a, b) { var x = String(a.due || '9999').slice(0, 10), y = String(b.due || '9999').slice(0, 10); return x < y ? -1 : x > y ? 1 : String(a.created_at || '').localeCompare(String(b.created_at || '')); };
    Object.keys(G).forEach(function (c) { G[c].open.sort(by); }); all.open.sort(by);
    return { G: G, all: all };
  }
  function dkG(st, c) { return st.G[c] || { done: 0, open: [], any: 0 }; }
  function dkPct(g) { var n = g.done + g.open.length; return n ? Math.round(g.done / n * 100) : null; }
  function dkList(p) { var st = dkStats(p.id); return DK_AT.filter(function (d) { return d[1] >= 0 || dkG(st, d[0]).any > 0; }); } /* Grants shows only with grant tasks */
  function dkOv(p, c) { var m = p.depts && typeof p.depts === 'object' ? p.depts : {}; return m[c] === 'on' || m[c] === 'off' ? m[c] : ''; }
  function dkState(p, d, life, g) { var auto = d[1] < 0 ? true : (life == null ? 0 : life) >= d[1], ov = dkOv(p, d[0]), on1 = ov === 'on' ? true : ov === 'off' ? false : auto;
    return { on: on1, auto: auto, ov: ov, early: !on1 && ov !== 'off' && g.open.length > 0 }; } /* a door Dave locked himself is never "early" */
  function dkRunDept(r, RT) { /* worker → department: the run's routine id, else its arm matched to a routine, else an older arm name */
    if (r.routine_id && DK_RT[r.routine_id]) return DK_RT[r.routine_id]; var a = nrm(r.arm); if (!a) return '';
    for (var i = 0; i < RT.length; i++) if (DK_RT[RT[i].id] && (nrm(RT[i].arm) === a || nrm(RT[i].name) === a)) return DK_RT[RT[i].id];
    return DK_ARM[a] || '';
  }
  function dkWorkers(c, RT) { return RT.filter(function (r) { return r.enabled !== false && DK_RT[r.id] === c; }).map(function (r) { return r.name || r.arm || r.id; }); }
  function dkLast(pid, c, RT) { var L = runsAll(); for (var i = 0; i < L.length; i++) { var r = L[i]; if ((r.project === pid || (Array.isArray(r.projects) && r.projects.indexOf(pid) > -1)) && dkRunDept(r, RT) === c) return r; } return null; }
  function dkSeen() { var o = {}; try { o = JSON.parse(localStorage.getItem('j8:dku') || 'null'); } catch (e) {} return o && typeof o === 'object' ? o : null; }
  function dkLockSvg(open1) { return '<svg class="dkl' + (open1 ? ' o' : '') + '" viewBox="0 0 24 24" aria-hidden="true"><path class="sh" d="M7 11V7a5 5 0 0 1 10 0v4"/><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M12 15v2"/></svg>'; }
  function dkBar(pc, cls) { return '<span class="dkbar' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><i style="width:' + (pc == null ? 0 : pc) + '%"></i></span>'; }
  function dkPctTx(g) { var pc = dkPct(g); return pc == null ? t('dk_none') : fill(t('dk_pct'), pc); }
  function dkLive(p) { var s = pState(p); return s === 'focus' || s === 'running'; }
  function dkFolder(p) {
    var life = dkLife(p), st = dkStats(p.id), pc = dkPct(st.all), L = dkList(p), nOn = 0, nEarly = 0;
    L.forEach(function (d) { var s = dkState(p, d, life, dkG(st, d[0])); if (s.on) nOn++; else if (s.early) nEarly++; });
    return '<li><button type="button" class="dkf' + (pState(p) === 'focus' ? ' fo' : '') + '" data-x="dkp" data-id="' + esc(p.id) + '"><span class="dkft" aria-hidden="true"></span>' + pIcon(p)
      + '<b class="dkfn" dir="auto">' + esc(cut(p.name || p.id, 42)) + '</b>'
      + '<span class="dkfs">' + esc(life == null ? t('pl0') : t('pl' + life)) + '<span class="dkfd">' + esc(fill(t('dk_openN'), nOn).replace('{b}', L.length)) + '</span></span>'
      + (pc == null ? '' : dkBar(pc)) + '<span class="dkfp">' + esc(pc == null ? t('dk_none') : fill(t('dk_pct'), pc)) + (nEarly ? '<em>' + esc(fill(t('dk_earlyN'), nEarly)) + '</em>' : '') + '</span></button></li>';
  }
  function vDepts() {
    var all = pList(), h = '<h1 class="sr">' + esc(t('depts')) + '</h1><p class="lead">' + esc(t('dk_lead')) + '</p>';
    if (!all.length) return h + (on() ? '<p class="empty">' + esc(t('noProj')) + '</p>' : failed() ? '<button type="button" class="fail" data-x="retry">' + esc(t('stLoad')) + '</button>' : '<div class="skel" aria-label="' + esc(t('loading')) + '"></div>');
    var ord = function (a, b) { return (pState(a) === 'focus' ? 0 : 1) - (pState(b) === 'focus' ? 0 : 1) || (dkLife(b) || 0) - (dkLife(a) || 0) || pOrd(a, b); };
    var live = all.filter(dkLive).sort(ord), quiet = all.filter(function (p) { var s = pState(p); return !dkLive(p) && s !== 'stopped' && s !== 'done'; }).sort(ord);
    h += '<section class="dks"><h2 class="hh">' + esc(t('dk_live')) + ' <span class="cn">' + live.length + '</span></h2><ul class="dkg">' + live.map(dkFolder).join('') + '</ul></section>';
    if (quiet.length) { var op = !!S.open['dk:quiet'];
      h += '<section class="dks q"><h2><button type="button" class="pgh" data-x="dkq" aria-expanded="' + op + '"><span class="hh">' + esc(quiet.length === 1 ? t('dk_quiet1') : fill(t('dk_quiet'), quiet.length)) + '</span>' + chev() + '</button></h2>'
        + (op ? '<ul class="dkg">' + quiet.map(dkFolder).join('') + '</ul>' : '') + '</section>'; }
    return h;
  }
  function dkTaskLi(k) {
    var late = tkLate(k), bl = Array.isArray(k.blocked_by) && k.blocked_by.length;
    return '<li><button type="button" class="dkt" data-x="tkopen" data-id="' + esc(k.id) + '"><span dir="auto">' + esc(cut(k.title || k.action || '', 120)) + '</span>'
      + '<small>' + (k.due ? '<bdi>' + esc(t('dk_due').replace('{d}', dshort(k.due))) + '</bdi>' : '') + (late ? '<b class="lt">' + esc(t('dk_late')) + '</b>' : '') + (bl ? '<b class="bk">' + esc(t('dk_block')) + '</b>' : '') + '</small></button></li>';
  }
  function dkCard(p, d, life, st, RT, seen) {
    var c = d[0], g = dkG(st, c), s = dkState(p, d, life, g), key = 'dk:' + p.id + ':' + c, op = !!S.open[key], pc = dkPct(g), nm = t('dk_' + c);
    S.dkAn = S.dkAn || {}; if (s.on && seen && seen[p.id] && !seen[p.id][c] && !S.dkAn[key]) S.dkAn[key] = Date.now(); /* only a real locked → open change on a product already seen on this device */
    var anim = s.on && !!S.dkAn[key] && Date.now() - S.dkAn[key] < 1200; /* plays once; a redraw inside the same second keeps it */
    var phrase1 = s.on ? (g.open.length ? cut(g.open[0].title || g.open[0].action || '', 80) : g.any ? t('dk_open0') : t('dk_none'))
      : s.early ? (g.open.length === 1 ? t('dk_early1') : fill(t('dk_early'), g.open.length)) : s.ov === 'off' ? t('dk_lockYou') + (g.open.length ? ', ' + fill(t(g.open.length === 1 ? 'dk_openT1' : 'dk_openTN'), g.open.length) : '') : d[1] < 0 ? t('dk_grants') : t('dk_opens').replace('{s}', t('pl' + d[1]));
    var idle = s.on && !g.any, cls = s.on ? (idle ? 'on idle' : 'on') : s.early ? 'early' : 'off';
    var head = '<button type="button" class="dkr' + (s.on && !anim ? ' nl' : '') + '" data-x="dkd" data-id="' + esc(key) + '" aria-expanded="' + op + '" aria-controls="' + esc(key) + '">'
      + (s.on ? (anim ? dkLockSvg(false).replace('class="dkl"', 'class="dkl un"') : '') : dkLockSvg(false))
      + '<span class="dkn"><b>' + esc(nm) + '</b>' + (s.on && !idle ? '<span class="dkv">' + esc(dkPctTx(g)) + '</span>' : '') + '</span>'
      + '<span class="dkp" dir="auto">' + esc(phrase1) + '</span>' + (s.on && !idle ? dkBar(pc, pc === 100 ? 'full' : '') : '') + chev() + '</button>';
    var body = '';
    if (op) {
      body = '<div class="dkb" id="' + esc(key) + '">';
      if (!s.on && !s.early && s.ov !== 'off' && d[1] >= 0) body += '<p class="meta">' + esc(t('dk_why').replace('{s}', t('pl' + (life == null ? 0 : life))).replace('{o}', t('pl' + d[1]))) + '</p>';
      if (s.on || s.early || (s.ov === 'off' && g.open.length)) {
        if (g.any) body += '<p class="dkof">' + esc(t('dk_of').replace('{a}', g.done).replace('{b}', g.done + g.open.length)) + '</p>';
        body += '<h3>' + esc(t('dk_open')) + (g.open.length ? ' <span class="cn">' + g.open.length + '</span>' : '') + '</h3>' + (g.open.length ? '<ul class="dktl">' + g.open.slice(0, 12).map(dkTaskLi).join('') + '</ul>' + (g.open.length > 12 ? '<p class="meta">+ ' + (g.open.length - 12) + '</p>' : '') : '<p class="meta">' + esc(g.any ? t('dk_open0') : t('dk_none')) + '</p>');
        if (g.open.length) body += '<p class="dkx"><b>' + esc(t('dk_next')) + '</b> <span dir="auto">' + esc(cut(g.open[0].title || g.open[0].action || '', 160)) + '</span></p>';
      }
      var W2 = dkWorkers(c, RT), r = dkLast(p.id, c, RT), rt = r ? runT(r) : NaN;
      body += '<dl class="dkdl"><div><dt>' + esc(t('dk_head')) + '</dt><dd>' + esc(c === 'RES' || c === 'GRANTS' || c === 'QA' ? nm : c) + '</dd></div>'
        + '<div><dt>' + esc(t('dk_workers')) + '</dt><dd dir="auto">' + esc(W2.length ? W2.join(', ') : t('dk_noW')) + '</dd></div>'
        + '<div><dt>' + esc(t('dk_last')) + '</dt><dd>' + (r ? '<bdi>' + esc(isNaN(rt) ? '' : dayName(rt) + ' ' + hm(rt)) + '</bdi> <span dir="auto">' + esc(cut(clean(r.summary || r.arm || ''), 140)) + '</span>' : esc(W2.length ? t('dk_noRun') : t('dk_noW'))) + '</dd></div></dl>';
      var btn = function (w, lab, cl) { return '<button type="button" class="b sm' + (cl ? ' ' + cl : '') + '" data-x="dkset" data-id="' + esc(p.id) + '" data-c="' + c + '" data-w="' + w + '">' + esc(lab) + '</button>'; };
      body += '<div class="dkact">' + (s.ov ? '<span class="meta">' + esc(t(s.ov === 'on' ? 'dk_byYou' : 'dk_lockYou')) + '</span>' + btn('auto', t('dk_auto')) : s.on ? btn('off', t('dk_lock'), 'q') : btn('on', t('dk_unlock'), 'go')) + '</div></div>';
    }
    return '<li class="dkc ' + cls + (anim ? ' fresh' : '') + '" data-c="' + c + '">' + head + body + '</li>';
  }
  function vDp() {
    var p = pById(S.dp), back = '<div class="pjbar"><button type="button" class="back pjb" data-x="sp" data-id="depts">' + ico(IC.back, 'flip') + '<span>' + esc(t('dk_back')) + '</span></button></div>';
    if (!p) return back + '<p class="empty">' + esc(t(pList().length || !on() ? (pList().length ? 'dk_gone' : 'loading') : 'dk_gone')) + '</p>';
    var life = dkLife(p), st = dkStats(p.id), RT = rtnList(), seen = dkSeen(), L = dkList(p), pc = dkPct(st.all); /* seen null = first visit on this device: nothing animates, today's state becomes the baseline */
    var h = back + '<header class="pjh dkhd">' + pIcon(p, true) + '<div class="pjt"><h1 dir="auto">' + esc(p.name || p.id) + '</h1>' + (p.tag ? '<p class="ptg" dir="auto">' + esc(p.tag) + '</p>' : '')
      + '<p class="pmeta">' + pBadge(pState(p)) + '<button type="button" class="lnk sm" data-x="pjopen" data-id="' + esc(p.id) + '">' + esc(t('dk_proj')) + '</button></p></div></header>';
    var lv = life == null ? 0 : life;
    h += '<ol class="plife" aria-label="' + esc(t('dk_stage')) + '">' + [0, 1, 2, 3, 4, 5, 6].map(function (k) { return '<li class="' + (k < lv ? 'd' : k === lv ? 'c' : '') + '"' + (k === lv ? ' aria-current="step"' : '') + '><i aria-hidden="true"></i><span>' + esc(t('pl' + k)) + '</span></li>'; }).join('') + '</ol>';
    if (life == null) h += '<p class="meta">' + esc(t('dk_noStage')) + '</p>';
    var PL = (safe(function () { return J().plans.list(); }, []) || []).filter(function (x) { return x.project_id === p.id; })[0], m = safe(function () { return J().money.summary(); }, null);
    var bk = PL && /^(ils|₪|nis)$/i.test(String(PL.unit || '')) && m && m.booked_ils != null && !isNaN(Number(m.booked_ils)) ? Number(m.booked_ils) : null;
    var tg = PL ? (/^(ils|₪|nis)$/i.test(String(PL.unit || '')) ? ils(PL.target) : Number(PL.target).toLocaleString('en-US') + ' ' + (PL.unit || '')) : '';
    h += '<div class="dksum"><p><b>' + esc(t('dk_overall')) + '</b> <span>' + esc(pc == null ? t('dk_none') : fill(t('dk_pct'), pc)) + '</span>' + (pc == null ? '' : ' <small>' + esc(t('dk_of').replace('{a}', st.all.done).replace('{b}', st.all.done + st.all.open.length)) + '</small>') + '</p>' + dkBar(pc)
      + (PL ? '<p><b>' + esc(t('dk_plan')) + '</b> <span dir="auto">' + esc(PL.goal || '') + ': ' + (bk != null ? '<bdi>' + esc(ils(bk)) + '</bdi> ' + esc(t('dk_now')) + ', ' : '') + '<bdi>' + esc(tg) + '</bdi>' + (PL.deadline ? ' ' + esc(t('dk_planBy').replace('{d}', dshort(PL.deadline))) : '') + '</span></p>' : '')
      + (String(p.next || '').trim() ? '<p><b>' + esc(t('dk_pnext')) + '</b> <span dir="auto">' + esc(phrase(p.next, 160)) + '</span></p>' : '') + '</div>';
    var A = [], E = [], O = [];
    L.forEach(function (d) { var s = dkState(p, d, life, dkG(st, d[0])); (s.on ? A : s.early ? E : O).push(d); });
    var A1 = A.filter(function (d) { return dkG(st, d[0]).any; }), A0 = A.filter(function (d) { return !dkG(st, d[0]).any; }), card = function (d) { return dkCard(p, d, life, st, RT, seen); };
    h += '<section class="dks"><h2 class="hh">' + esc(t('depts')) + ' <span class="cn">' + esc(fill(t('dk_openN'), A.length).replace('{b}', L.length)) + '</span></h2>' + (A1.length ? '<ul class="dkcl">' + A1.map(card).join('') + '</ul>' : '')
      + (A0.length ? '<h3 class="dkih">' + esc(t('dk_idleH')) + '</h3><ul class="dkcl idle">' + A0.map(card).join('') + '</ul>' : '') + '</section>';
    var you = dkG(st, 'YOU'), team = dkG(st, 'TEAM');
    if (you.any) h += '<section class="dks you"><h2 class="hh">' + esc(t('dk_youH')) + ' <span class="cn">' + esc(dkPctTx(you)) + '</span></h2>' + (you.open.length ? '<ul class="dktl">' + you.open.slice(0, 8).map(dkTaskLi).join('') + '</ul>' + (you.open.length > 8 ? '<p class="meta">+ ' + (you.open.length - 8) + '</p>' : '') : '<p class="meta">' + esc(t('dk_open0')) + '</p>') + '</section>';
    if (E.length || O.length) h += '<section class="dks lk"><h2 class="hh">' + dkLockSvg(false) + esc(t('dk_lockedH')) + ' <span class="cn">' + (E.length + O.length) + '</span></h2><ul class="dkcl">' + E.concat(O).map(function (d) { return dkCard(p, d, life, st, RT, seen); }).join('') + '</ul></section>';
    if (team.any) { var tk2 = 'dk:' + p.id + ':TEAM', top = !!S.open[tk2];
      h += '<section class="dks tm"><h2><button type="button" class="pgh" data-x="dkd" data-id="' + esc(tk2) + '" aria-expanded="' + top + '"><span class="hh">' + esc(t('dk_teamH')) + ' <span class="cn">' + esc(dkPctTx(team)) + '</span></span>' + chev() + '</button></h2>'
        + (top ? (team.open.length ? '<ul class="dktl">' + team.open.slice(0, 12).map(dkTaskLi).join('') + '</ul>' : '<p class="meta">' + esc(t('dk_open0')) + '</p>') : '') + '</section>'; }
    /* remember what is unlocked now, so a later unlock animates once */
    var sv = dkSeen() || {}; sv[p.id] = sv[p.id] || {}; A.forEach(function (d) { sv[p.id][d[0]] = 1; }); O.concat(E).forEach(function (d) { delete sv[p.id][d[0]]; }); try { localStorage.setItem('j8:dku', JSON.stringify(sv)); } catch (e) {}
    return h;
  }
  function dkAct(x, id, el) { /* returns true when handled */
    if (x === 'dkp') { if (!id) return true; S.dp = id; go('dp'); return true; }
    if (x === 'dkq') { S.open['dk:quiet'] = !S.open['dk:quiet']; render(true); return true; }
    if (x === 'dkd') { S.open[id] = !S.open[id]; render(true); var b = sr.querySelector('[data-x="dkd"][data-id="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]'); if (b) try { b.focus({ preventScroll: true }); } catch (e) {} return true; }
    if (x === 'dkset') {
      var j = J(), c = el.getAttribute('data-c') || '', w = el.getAttribute('data-w') || '', p = pById(id); if (!p || !j || !j.projects || !j.projects.setDepts) { say(t('notConn')); return true; }
      if (!on()) { say(t('notConn')); return true; }
      var was = dkOv(p, c) || 'auto', nm = t('dk_' + c), msg = function (v) { return (v === 'on' ? t('dk_saved') : v === 'off' ? t('dk_savedL') : t('dk_savedA')).replace('{d}', nm); };
      el.disabled = true; tone(w === 'off' ? 'hold' : 'go');
      j.projects.setDepts(id, c, w === 'auto' ? null : w).then(function () { render(true); say(msg(w), function () { j.projects.setDepts(id, c, was === 'auto' ? null : was).then(function () { render(true); say(msg(was)); }, fail); }); }, function (e) { el.disabled = false; fail(e); });
      return true;
    }
    return false;
  }
  /* ---------- 16.8 Rest day (Dave, 28 Nov 2026, rq-1128-restday): J8NIX knows the user's rest day and shows only the work that fits it.
     On a rest day nothing that contacts a person directly is shown (drafts to send, replies, follow-ups, warm leads, "message X" steps);
     reading updates, approving posts / templates / automations, planning next week and hands-free income steps stay.
     Modes (Settings): shabbat = auto, Friday 14:00 Israel time (Dave's contact cut-off, 17 Dec; was 13:00 from 27 Nov) until Saturday nightfall, computed from the
     sun at Modi'in (sun 8.5° below the horizon); frisat = all of Friday and Saturday; sun = Sunday; off. Saved on this device and in
     j8_members.prefs.rest so the workers can read it. "Show everything" lifts the filter for this visit only. ---------- */
  var REST_M = ['shabbat', 'frisat', 'sun', 'off'];
  Object.assign(T.en, { rest: 'Rest day', restP: 'On a rest day, Home and Outbox hide anything that messages a person.', rs_shabbat: 'Shabbat (auto)', rs_frisat: 'Fri + Sat', rs_sun: 'Sunday', rs_off: 'Off',
    restT_shabbat: 'Shabbat · rest day', restT: 'Rest day', restU: 'Until {d}.', restW: 'Messages to people wait until then', restN: '{n} waiting', restDo: 'Today: read updates, approve posts and automations, plan next week.',
    restAll: 'Show everything', restHide: 'Hide messages again', restShown: 'Showing everything, messages to people included.', restPlan: 'Plan next week', restRes: 'Results' });
  Object.assign(T.he, { rest: 'יום מנוחה', restP: 'ביום מנוחה, הבית ו"לשליחה" מסתירים כל מה ששולח הודעה לאדם.', rs_shabbat: 'שבת (אוטומטי)', rs_frisat: 'שישי + שבת', rs_sun: 'ראשון', rs_off: 'כבוי',
    restT_shabbat: 'שבת · יום מנוחה', restT: 'יום מנוחה', restU: 'עד {d}.', restW: 'הודעות לאנשים מחכות עד אז', restN: '{n} ממתינות', restDo: 'היום: לקרוא עדכונים, לאשר פוסטים ואוטומציות, לתכנן את השבוע הבא.',
    restAll: 'להציג הכול', restHide: 'להסתיר שוב הודעות', restShown: 'מוצג הכול, כולל הודעות לאנשים.', restPlan: 'לתכנן את השבוע הבא', restRes: 'תוצאות' });
  function restMode() {
    var v = null; try { v = localStorage.getItem('j8:rest'); } catch (e) {}
    if (REST_M.indexOf(v) < 0) v = safe(function () { return J().prefs.get().rest; }, null);
    return REST_M.indexOf(v) > -1 ? v : 'shabbat';
  }
  function restIl(ms) { /* Israel wall clock for a moment: weekday 0–6, hour, and the y-m-d */
    var o = {}; try { new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jerusalem', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = p.value; }); } catch (e) { return null; }
    return { wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday), h: Number(o.hour), mi: Number(o.minute), ymd: o.year + '-' + o.month + '-' + o.day };
  }
  function sunDown(ymd, depth) { /* UTC ms when the sun is `depth` degrees below the horizon after noon at Modi'in (sunrise equation, ±2 min) */
    var R = Math.PI / 180, lat = 31.898, lon = 35.010, jd = Date.parse(ymd + 'T12:00:00Z') / 864e5 + 2440587.5, n = Math.round(jd - 2451545 + 0.0008);
    var js = n - lon / 360, M = (357.5291 + 0.98560028 * js) % 360, C = 1.9148 * Math.sin(M * R) + 0.02 * Math.sin(2 * M * R) + 0.0003 * Math.sin(3 * M * R);
    var L = (M + C + 180 + 102.9372) % 360, jt = 2451545 + js + 0.0053 * Math.sin(M * R) - 0.0069 * Math.sin(2 * L * R), d = Math.asin(Math.sin(L * R) * Math.sin(23.44 * R));
    var w = Math.acos((Math.sin(-depth * R) - Math.sin(lat * R) * Math.sin(d)) / (Math.cos(lat * R) * Math.cos(d))) / R;
    return (jt + w / 360 - 2440587.5) * 864e5;
  }
  function restAdd(ymd, k) { var d = new Date(Date.parse(ymd + 'T12:00:00Z') + k * 864e5); return d.toISOString().slice(0, 10); }
  function restMid(ymd) { /* UTC ms of 00:00 Israel time on ymd (Israel is UTC+2 or +3) */
    var g = Date.parse(ymd + 'T00:00:00Z'); for (var off = 2; off <= 3; off++) { var c = g - off * 36e5, p = restIl(c); if (p && p.ymd === ymd && p.h === 0) return c; } return g - 2 * 36e5;
  }
  function restNow() { /* {on, until(ms), m} */
    var m = restMode(), now = Date.now(), p = restIl(now); if (m === 'off' || !p) return { on: false, m: m };
    if (m === 'shabbat') {
      if (p.wd === 5 && p.h >= 14) return /* Dave 17 Dec 2026: Friday works 06:00 to 14:00 */ { on: true, until: sunDown(restAdd(p.ymd, 1), 8.5), m: m };
      if (p.wd === 6) { var e = sunDown(p.ymd, 8.5); return now < e ? { on: true, until: e, m: m } : { on: false, m: m }; }
      return { on: false, m: m };
    }
    if (m === 'frisat' && (p.wd === 5 || p.wd === 6)) return { on: true, until: restMid(restAdd(p.ymd, p.wd === 5 ? 2 : 1)), m: m };
    if (m === 'sun' && p.wd === 0) return { on: true, until: restMid(restAdd(p.ymd, 1)), m: m };
    return { on: false, m: m };
  }
  function restHide() { return !S.restShow && restNow().on; }
  var DM1 = /whatsapp|\bdm\b|direct message|linkedin message|tester message|\bcall (him|her|them)\b|phone call|\breply to\b|follow up with|\bmessage (him|her|them)\b|\bemail (him|her|them)\b|הודעה|וואטסאפ|ווטסאפ|להתקשר/i, DM2 = /\b(Send|Message|Call|Text|Ping) [A-Z][a-z]+ (your|a|the|back|about)\b|\bReply to [A-Z][a-z]+/; /* a named person: "Send Joe your WhatsApp", "Reply to Benny"; not "Email Supabase support" */
  function dmText(s) { s = String(s || ''); if (/\btemplate|automat/i.test(s)) return false; /* approving an automation is rest-day work */ return DM1.test(s) || DM2.test(s); }
  function isDMa(a) { /* an approval item that reaches a person directly; posts, templates, designs and job-form applications are not */
    if (!a) return false; var k = String(a.kind || '').toLowerCase(); if (safe(function () { return isTpl(a); }, false)) return false;
    if (k === 'post' || k === 'template' || k === 'design' || k === 'application') return false;
    if (k === 'email' || k === 'outreach' || k === 'message' || k === 'reply' || k === 'followup' || k === 'dm') return true;
    return dmText(a.channel) || /^email from /i.test(String(a.channel || ''));
  }
  function isDMc(c) {
    if (!c) return false; if (c.k === 'rep') return true; if (c.k === 'design') return false;
    if (c.k === 'batch') return !!(c.b && c.b.L && c.b.L.some(isDMa)); if (c.k === 'tk') return dmText((c.t && (c.t.title || '')) + ' ' + (c.t && c.t.action || ''));
    return isDMa(c.a);
  }
  function pToday(p) { return pNeeds(p) && !(restHide() && dmText(p.you)); }
  function restWhen(ms) { var d = new Date(ms); try { return d.toLocaleString(lang() === 'he' ? 'he-IL' : 'en-GB', { weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Jerusalem' }); } catch (e) { return hm(ms); } }
  function restCount() { /* how many items the rest day is holding back right now */
    var keep = S.restShow; S.restShow = true;
    var n = safe(function () { return deck(true).filter(isDMc).length + fuDue().length + dealsOpen().length + pList().filter(function (p) { return pNeeds(p) && dmText(p.you); }).length; }, 0);
    S.restShow = keep; return n;
  }
  function restBand() {
    var r = restNow(); if (!r.on) return '';
    var n = restCount(), ttl = r.m === 'shabbat' ? t('restT_shabbat') : t('restT');
    if (S.restShow) return '<section class="rest on" aria-label="' + esc(ttl) + '"><p class="rt1"><b>' + esc(ttl) + '</b> <span>' + esc(t('restShown')) + '</span></p><div class="rta"><button type="button" class="b sm" data-x="restshow">' + esc(t('restHide')) + '</button></div></section>';
    return '<section class="rest" aria-label="' + esc(ttl) + '"><p class="rt1"><b>' + esc(ttl) + '</b> <span>' + esc(t('restU').replace('{d}', restWhen(r.until))) + '</span></p>'
      + '<p class="rt2">' + esc(t('restW')) + (n ? ' · ' + esc(fill(t('restN'), n)) : '') + '. ' + esc(t('restDo')) + '</p>'
      + '<div class="rta"><button type="button" class="b sm" data-x="sp" data-id="score">' + esc(t('restRes')) + '</button><button type="button" class="b sm" data-x="sp" data-id="time">' + esc(t('restPlan')) + '</button>'
      + (n ? '<button type="button" class="lnk" data-x="restshow">' + esc(t('restAll')) + '</button>' : '') + '</div></section>';
  }
  function restSetRow() {
    var m = restMode();
    return '<div class="row"><div class="rh rw"><span class="ph"><b>' + esc(t('rest')) + '</b><small>' + esc(t('restP')) + '</small></span><span class="seg wr">' + REST_M.map(function (k) { return '<button type="button" class="b sm" data-x="rest" data-id="' + k + '" aria-pressed="' + (m === k) + '">' + esc(t('rs_' + k)) + '</button>'; }).join('') + '</span></div></div>'; /* wraps: label on top, four choices under it on phones */
  }
  /* ---------- 17.0 Tasks (Dave, 29 Nov 2026, rq-1129-tasks): "limited in communication, control of tasks and response on tasks;
     can't give insights or re-evaluate timings". Research: research_notes/J8NIX tasks and workflows/patterns.md (rules cited as R#).
     Plan → Tasks: every open task (yours and the workers'), one state word each (R1), one insight line (R16), filters, and a Fix plan
     card that re-times late work in one tap with a preview (R7, R20–R23). Tap a task → its own screen: state + next step, who has it,
     due, insight, the steps, a thread to talk about it (Seen at once with an honest answer time, then the worker's reply: R8–R10),
     and a thumb bar: Done · Later · Waiting on · Drop (with a reason) · Hand to (R4–R6). Writes go through public.j8_task_act
     (member-only, version-checked, merges extra); nothing is ever deleted. ---------- */
  Object.assign(T.en, { tk_more: 'Manage', p_tasks: 'Tasks', tk_all: 'All open', tk_me: 'Yours', tk_wk: 'Workers', tk_wait: 'Waiting', tk_late: 'Late', tk_closed: 'Done & dropped',
    tks_late: 'Late', tks_wait: 'Waiting', tks_block: 'Blocked', tks_you: 'Needs you', tks_on: 'On track', tks_done: 'Done', tks_drop: 'Dropped',
    tk_n: '{n} tasks', tk_none: 'Nothing here.', tk_you: 'You', tk_team: 'Team', tk_has: 'Who has it', tk_due: 'Due', tk_dueNo: 'No date', tk_proj: 'Project', tk_age: 'Opened', tk_steps: 'Steps', tk_link: 'Open the link',
    tk_lateN: 'Late {n} d', tk_slip: 'slipped {n}×', tk_old: '{n} days old', tk_blockN: 'blocked by {n}', tk_waitOn: 'Waiting on {w}', tk_until: 'until {d}',
    tk_talk: 'Talk about this task', tk_ph: 'Ask, correct or give an instruction…', tk_send: 'Send', tk_seen: 'Seen', tk_by: 'answer by {t}', tk_work: 'Working', tk_ans: 'Answered', tk_lateR: 'Reply is late', tk_noMsg: 'No messages yet. Anything you write here goes to the worker on this task.',
    tk_nextT: 'Next: {t}', tk_allT: 'No more tasks for you.', tk_done: 'Done', tk_later: 'Later', tk_wait1: 'Waiting', tk_drop: 'Drop', tk_hand: 'Hand to', tk_tom: 'Tomorrow', tk_sun: 'Sunday', tk_nw: 'Next week', tk_pick: 'Pick a date', tk_2d: 'In 2 days', tk_who: 'Who or what?', tk_save: 'Save',
    tk_r_need: 'Not needed', tk_r_other: 'Done another way', tk_r_worth: 'Not worth it', tk_r_late: 'Too late now', tk_r_note: 'Reason (optional)', tk_dropGo: 'Drop it',
    tk_moved: 'Moved to {d}.', tk_waitT: 'Waiting on {w}.', tk_dropT: 'Dropped. It stays under Done & dropped.', tk_handT: 'Handed to {w}.', tk_sent: 'Sent. The worker answers by {t}.', tk_reopen: 'Reopen', tk_back: 'Back to tasks',
    fx_t: 'Fix plan', fx_p: '{n} late tasks. New dates below: yours spread to at most 3 a day, rest days skipped.', fx_go: 'Apply new dates', fx_done: '{n} tasks re-timed.', fx_hide: 'Not now' });
  Object.assign(T.he, { tk_more: 'לנהל', p_tasks: 'משימות', tk_all: 'כל הפתוחות', tk_me: 'שלך', tk_wk: 'עובדים', tk_wait: 'ממתינות', tk_late: 'באיחור', tk_closed: 'בוצעו ובוטלו',
    tks_late: 'באיחור', tks_wait: 'ממתינה', tks_block: 'חסומה', tks_you: 'מחכה לך', tks_on: 'בדרך', tks_done: 'בוצעה', tks_drop: 'בוטלה',
    tk_n: '{n} משימות', tk_none: 'אין כאן כלום.', tk_you: 'אתה', tk_team: 'הצוות', tk_has: 'אצל מי', tk_due: 'עד', tk_dueNo: 'בלי תאריך', tk_proj: 'פרויקט', tk_age: 'נפתחה', tk_steps: 'שלבים', tk_link: 'לפתוח את הקישור',
    tk_lateN: 'באיחור {n} ימים', tk_slip: 'נדחתה {n}×', tk_old: 'בת {n} ימים', tk_blockN: 'חסומה ע"י {n}', tk_waitOn: 'ממתינה ל־{w}', tk_until: 'עד {d}',
    tk_talk: 'לדבר על המשימה', tk_ph: 'לשאול, לתקן או לתת הוראה…', tk_send: 'שליחה', tk_seen: 'נראה', tk_by: 'תשובה עד {t}', tk_work: 'בעבודה', tk_ans: 'נענה', tk_lateR: 'התשובה מאחרת', tk_noMsg: 'אין הודעות עדיין. מה שתכתוב כאן מגיע לעובד של המשימה.',
    tk_nextT: 'הבא בתור: {t}', tk_allT: 'אין עוד משימות בשבילך.', tk_done: 'בוצע', tk_later: 'אחר כך', tk_wait1: 'בהמתנה', tk_drop: 'ביטול', tk_hand: 'להעביר', tk_tom: 'מחר', tk_sun: 'ראשון', tk_nw: 'שבוע הבא', tk_pick: 'לבחור תאריך', tk_2d: 'בעוד יומיים', tk_who: 'למי או למה?', tk_save: 'שמירה',
    tk_r_need: 'לא נחוץ', tk_r_other: 'נעשה בדרך אחרת', tk_r_worth: 'לא שווה', tk_r_late: 'כבר מאוחר', tk_r_note: 'סיבה (לא חובה)', tk_dropGo: 'לבטל',
    tk_moved: 'הוזז ל-{d}.', tk_waitT: 'ממתינה ל־{w}.', tk_dropT: 'בוטלה. נשארת תחת "בוצעו ובוטלו".', tk_handT: 'הועבר ל־{w}.', tk_sent: 'נשלח. העובד עונה עד {t}.', tk_reopen: 'לפתוח מחדש', tk_back: 'חזרה למשימות',
    fx_t: 'לתקן את התוכנית', fx_p: '{n} משימות באיחור. תאריכים חדשים למטה: שלך עד 3 ביום, בלי ימי מנוחה.', fx_go: 'להחיל תאריכים', fx_done: '{n} משימות תוזמנו מחדש.', fx_hide: 'לא עכשיו' });
  var TKF = ['all', 'me', 'wk', 'wait', 'late', 'closed'], TKR = ['need', 'other', 'worth', 'late'];
  function tkToday() { var p = restIl(Date.now()); return p ? p.ymd : new Date().toISOString().slice(0, 10); }
  function tkDays(a, b) { return Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5); }
  function tkAll() { var R = safe(function () { return J().raw('tasks'); }, {}) || {}; return Object.keys(R).map(function (k) { return Object.assign({ id: k }, R[k]); }); }
  function tkOne(id) { return tkAll().filter(function (k) { return k.id === id; })[0] || null; }
  function tkOpen(k) { return !k.status || k.status === 'open'; }
  function tkMine(k) { return String(k.owner || '').toLowerCase() === 'dave'; }
  function tkWait(k) { return k.waiting && typeof k.waiting === 'object' && k.waiting.on ? k.waiting : null; }
  function tkLate(k) { var d = String(k.due || '').slice(0, 10); return tkOpen(k) && /^\d{4}-\d\d-\d\d$/.test(d) && d < tkToday() ? tkDays(d, tkToday()) : 0; }
  function tkState(k) { /* one word, R1 */
    if (k.status === 'done') return 'done'; if (k.status === 'dropped') return 'drop'; if (tkWait(k)) return 'wait';
    if (tkLate(k)) return 'late'; if (Array.isArray(k.blocked_by) && k.blocked_by.length) return 'block'; return tkMine(k) ? 'you' : 'on';
  }
  function tkWho(k) { var o = String(k.owner || ''); return !o ? t('tk_team') : o.toLowerCase() === 'dave' ? t('tk_you') : o.toLowerCase() === 'team' ? t('tk_team') : o; }
  function tkInsight(k) { /* one line, by priority R16: late → blocked → slipped → age */
    var L = [], n = tkLate(k), w = tkWait(k), sl = Number(k.slips || 0), age = k.created_at ? tkDays(String(k.created_at).slice(0, 10), tkToday()) : 0;
    if (w) L.push(fill(t('tk_waitOn'), '').replace('{w}', w.on) + (w.until ? ' · ' + t('tk_until').replace('{d}', dshort(w.until)) : ''));
    if (n) L.push(fill(t('tk_lateN'), n)); if (Array.isArray(k.blocked_by) && k.blocked_by.length) L.push(fill(t('tk_blockN'), k.blocked_by.length));
    if (sl) L.push(fill(t('tk_slip'), sl)); if (age >= 3 && tkOpen(k)) L.push(fill(t('tk_old'), age));
    return L.slice(0, 2).join(' · ');
  }
  function dshort(ymd) { var d = new Date(String(ymd).slice(0, 10) + 'T12:00:00Z'); if (isNaN(d)) return String(ymd); try { return d.toLocaleDateString(lang() === 'he' ? 'he-IL' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }); } catch (e) { return String(ymd).slice(0, 10); } }
  function tkRest(ymd) { var w = new Date(ymd + 'T12:00:00Z').getUTCDay(), m = restMode(); return (m === 'shabbat' && w === 6) || (m === 'frisat' && (w === 5 || w === 6)) || (m === 'sun' && w === 0); }
  function tkNextWork(ymd) { var d = ymd; for (var i = 0; i < 4 && tkRest(d); i++) d = restAdd(d, 1); return d; }
  function tkChip(id) { var T0 = tkToday(), w = new Date(T0 + 'T12:00:00Z').getUTCDay();
    if (id === 'tom') return tkNextWork(restAdd(T0, 1)); if (id === '2d') return tkNextWork(restAdd(T0, 2)); if (id === 'sun') return restAdd(T0, ((7 - w) % 7) || 7); if (id === 'nw') return tkNextWork(restAdd(T0, 7)); return null; }
  function tkEta(at) { /* the Task replies worker runs at :07 every hour, 08:07–23:07 Israel time; promise: answered before the next full hour after that run */
    var ms = Date.parse(at) || Date.now(), p = restIl(ms), m = p ? p.h * 60 + p.mi : 0, day = p ? p.ymd : '', h = Math.ceil((m + 2 - 7) / 60);
    if (h < 8) h = 8; if (h > 23) { day = restAdd(day, 1); h = 8; }
    var eh = h + 1, d2 = day; if (eh > 23) { d2 = restAdd(day, 1); eh = 0; }
    return { txt: (p && d2 !== p.ymd ? dshort(d2) + ' ' : '') + String(eh).padStart(2, '0') + ':00', ms: restMid(d2) + eh * 36e5 };
  }
  function tkThread(id) { return (safe(function () { return J().inbox.list(); }, []) || []).filter(function (c) { return String(c.task_id || '') === String(id); }).sort(function (a, b) { return String(a.at).localeCompare(String(b.at)); }); }
  function tkPlan() { /* Fix plan (R20–R23): late open tasks get new dates; Dave's at most 3 a day, the workers' tomorrow; rest days skipped */
    var L = tkAll().filter(function (k) { return tkLate(k) && !tkWait(k); }).sort(function (a, b) { return String(a.due).localeCompare(String(b.due)); }), per = {}, out = [];
    L.forEach(function (k) { var d = tkNextWork(restAdd(tkToday(), tkMine(k) ? 0 : 1));
      if (tkMine(k)) { var g = 0; while ((per[d] || 0) >= 3 && g++ < 14) d = tkNextWork(restAdd(d, 1)); per[d] = (per[d] || 0) + 1; }
      out.push({ k: k, d: d }); });
    return out;
  }
  function tkRow(k) {
    var st = tkState(k), ins = tkInsight(k);
    return '<li><button type="button" class="tkr" data-x="tkopen" data-id="' + esc(k.id) + '"><span class="tks s-' + st + '"><i aria-hidden="true"></i>' + esc(t('tks_' + st)) + '</span>'
      + '<b dir="auto">' + esc(cut(k.title || k.action || k.id, 120)) + '</b><small><span>' + esc(tkWho(k)) + '</span>' + (k.due ? ' · ' + esc(dshort(k.due)) : '') + (ins ? ' · <em>' + esc(ins) + '</em>' : '') + '</small>' + chev() + '</button></li>';
  }
  function vTasks() {
    var f = TKF.indexOf(S.tkf) > -1 ? S.tkf : 'all', A = tkAll(), O = A.filter(tkOpen);
    var pick = { all: O, me: O.filter(tkMine), wk: O.filter(function (k) { return !tkMine(k); }), wait: O.filter(tkWait), late: O.filter(function (k) { return tkLate(k); }), closed: A.filter(function (k) { return !tkOpen(k); }) };
    var rank = { late: 0, you: 1, block: 2, on: 3, wait: 4, done: 5, drop: 6 };
    var L = pick[f].slice().sort(function (a, b) { return (rank[tkState(a)] - rank[tkState(b)]) || String(a.due || '9').localeCompare(String(b.due || '9')) || String(b.updated_at || '').localeCompare(String(a.updated_at || '')); });
    var h = '<h1 class="sr">' + esc(t('p_tasks')) + '</h1>';
    var FX = tkPlan(); if (FX.length && f !== 'closed' && !S.fxHide) h += '<section class="fx" aria-label="' + esc(t('fx_t')) + '"><h2>' + esc(t('fx_t')) + '</h2><p>' + esc(fill(t('fx_p'), FX.length)) + '</p><ul>'
      + FX.slice(0, 6).map(function (x) { return '<li><span dir="auto">' + esc(cut(x.k.title || x.k.id, 70)) + '</span><small>' + esc(dshort(x.k.due)) + ' → <b>' + esc(dshort(x.d)) + '</b></small></li>'; }).join('') + (FX.length > 6 ? '<li><small>+' + (FX.length - 6) + '</small></li>' : '')
      + '</ul><div class="acts"><button type="button" class="b go" data-x="fxgo">' + esc(t('fx_go')) + '</button><button type="button" class="b" data-x="fxhide">' + esc(t('fx_hide')) + '</button></div></section>';
    h += '<div class="pchs" role="group" aria-label="' + esc(t('views')) + '">' + TKF.map(function (k) { return '<button type="button" class="pch" data-x="tkf" data-id="' + k + '" aria-pressed="' + (f === k) + '">' + esc(t('tk_' + k)) + ' <span>' + pick[k].length + '</span></button>'; }).join('') + '</div>';
    h += '<p class="meta">' + esc(fill(t('tk_n'), L.length)) + '</p>';
    return h + (L.length ? '<ul class="tkl">' + L.slice(0, 120).map(tkRow).join('') + '</ul>' : '<p class="meta">' + esc(t('tk_none')) + '</p>');
  }
  function vTk() {
    var k = tkOne(S.tk); if (!k) return '<p class="meta">' + esc(t('tk_none')) + '</p><button type="button" class="b" data-x="sp" data-id="tasks">' + esc(t('tk_back')) + '</button>';
    var st = tkState(k), ins = tkInsight(k), lk = link(k.link), P = k.project_id ? safe(function () { return J().raw('projects')[k.project_id]; }, null) : null, open = tkOpen(k);
    var first = String(k.action || k.why || '').split('\n').filter(function (s) { return s.trim(); })[0] || '';
    var bk = S.tkBack === 'pj' ? t('plan') : S.tkBack === 'dp' || S.tkBack === 'depts' ? t('depts') : S.tkBack === 'home' || S.tkBack === 'today' ? t('today') : t('p_tasks');
    var h = '<div class="pjbar"><button type="button" class="back pjb" data-x="tkback">' + ico(IC.back, 'flip') + '<span>' + esc(bk) + '</span></button></div>';
    h += '<header class="tkh"><span class="tks s-' + st + '"><i aria-hidden="true"></i>' + esc(t('tks_' + st)) + '</span><h1 dir="auto">' + esc(k.title || k.id) + '</h1>'
      + (first && first !== k.title ? '<p class="tkn" dir="auto">' + esc(cut(first, 200)) + '</p>' : '') + (ins ? '<p class="tki">' + esc(ins) + '</p>' : '') + '</header>';
    h += '<dl class="tkm"><div><dt>' + esc(t('tk_has')) + '</dt><dd>' + esc(tkWho(k)) + '</dd></div><div><dt>' + esc(t('tk_due')) + '</dt><dd>' + esc(k.due ? dshort(k.due) : t('tk_dueNo')) + '</dd></div>'
      + (P ? '<div><dt>' + esc(t('tk_proj')) + '</dt><dd><button type="button" class="lnk" data-x="pjopen" data-id="' + esc(k.project_id) + '" dir="auto">' + esc(cut(P.name || k.project_id, 40)) + '</button></dd></div>' : '')
      + (k.created_at ? '<div><dt>' + esc(t('tk_age')) + '</dt><dd>' + esc(dshort(k.created_at)) + '</dd></div>' : '') + '</dl>';
    if (lk) h += '<p><a class="b sm go" href="' + esc(lk) + '" target="_blank" rel="noopener noreferrer">' + esc(k.link_text && k.link_text.length < 28 ? k.link_text : t('tk_link')) + '</a></p>';
    if (k.action) { /* 17.4 (Dave, 1 Dec 2026): a task with several parts (an email, a post…) gets a comment button on each part */
      var parts = String(k.action).split(/\n\s*\n/).map(function (x) { return x.trim(); }).filter(Boolean), he4 = lang() === 'he';
      var body = parts.length > 1 ? parts.map(function (x, i) { return '<div class="tkit"><div class="txt" dir="auto">' + esc(x) + '</div><button type="button" class="lnk sm" data-x="tkq" data-id="' + i + '">' + esc(he4 ? 'להגיב על החלק הזה' : 'Comment on this part') + '</button></div>'; }).join('') : '<div class="txt" dir="auto">' + esc(k.action) + '</div>';
      h += '<details class="tkd"' + (String(k.action).length < 600 || parts.length > 1 ? ' open' : '') + '><summary>' + esc(t('tk_steps')) + '</summary>' + body + (k.why ? '<p class="meta" dir="auto">' + esc(k.why) + '</p>' : '') + '</details>'; }
    var TH = tkThread(k.id), nowMs = Date.now();
    h += '<section class="tkt" aria-label="' + esc(t('tk_talk')) + '"><h2>' + esc(t('tk_talk')) + '</h2>' + (TH.length ? '<ol>' + TH.map(function (c) {
      var rep = String(c.reply || '').trim(), done = c.status === 'done' || !!c.answered_by, e = tkEta(c.at), stg = done ? 'ans' : c.status === 'routed' ? 'work' : 'seen', lateR = !done && nowMs > e.ms;
      return '<li><p class="me" dir="auto">' + esc(c.text) + '</p><span class="tst s-' + stg + (lateR ? ' lt' : '') + '">' + esc(t(stg === 'ans' ? 'tk_ans' : stg === 'work' ? 'tk_work' : 'tk_seen')) + (done ? '' : ' · ' + esc(lateR ? t('tk_lateR') : t('tk_by').replace('{t}', e.txt))) + '</span>'
        + (rep ? '<p class="re" dir="auto">' + esc(rep) + '</p>' : '') + '</li>'; }).join('') + '</ol>' : '<p class="meta">' + esc(t('tk_noMsg')) + '</p>')
      + '<div class="tkc"><textarea id="j8tkm" data-tkm="1" rows="2" dir="auto" placeholder="' + esc(t('tk_ph')) + '" aria-label="' + esc(t('tk_ph')) + '">' + esc(S.tkDraft || '') + '</textarea><button type="button" class="b go" data-x="tksend" data-id="' + esc(k.id) + '">' + esc(t('tk_send')) + '</button></div></section>';
    h += tkSheet(k);
    h += '<nav class="tkbar" aria-label="' + esc(t('tk_hand')) + '">' + (open
      ? [['tkdone', 'tk_done'], ['tkl', 'tk_later'], ['tkw', 'tk_wait1'], ['tkd', 'tk_drop'], ['tkh', 'tk_hand']].map(function (b) { var sh = { tkl: 'later', tkw: 'wait', tkd: 'drop', tkh: 'hand' }[b[0]];
        return '<button type="button" class="b' + (b[0] === 'tkdone' ? ' go' : '') + '" data-x="' + b[0] + '" data-id="' + esc(k.id) + '"' + (sh ? ' aria-expanded="' + (S.tkSheet === sh) + '"' : '') + '>' + esc(t(b[1])) + '</button>'; }).join('')
      : '<button type="button" class="b go" data-x="tkre" data-id="' + esc(k.id) + '">' + esc(t('tk_reopen')) + '</button>') + '</nav>';
    return '<div class="tkp">' + h + '</div>';
  }
  function tkWorkers() { var A = ['Dave'].concat((rtnList() || []).filter(function (r) { return r.enabled !== false; }).map(function (r) { return r.arm || r.name || r.id; })); return A.filter(function (v, i) { return v && A.indexOf(v) === i; }).slice(0, 12); }
  function tkSheet(k) {
    var s = S.tkSheet; if (!s || !tkOpen(k)) return '';
    var h = '<section class="tksh" aria-label="' + esc(t({ later: 'tk_later', wait: 'tk_wait1', drop: 'tk_drop', hand: 'tk_hand' }[s])) + '">';
    if (s === 'later') h += '<div class="pchs">' + ['tom', '2d', 'sun', 'nw'].filter(function (c) { return c !== 'sun' || tkChip('sun') !== tkChip('nw'); }).map(function (c) { var d = tkChip(c); return '<button type="button" class="pch" data-x="tklat" data-id="' + esc(k.id) + '" data-w="' + d + '">' + esc(t('tk_' + c)) + ' <span>' + esc(dshort(d)) + '</span></button>'; }).join('') + '</div>'
      + '<label class="tkf">' + esc(t('tk_pick')) + ' <input type="date" id="j8tkd" min="' + tkToday() + '"></label><button type="button" class="b sm" data-x="tklat" data-id="' + esc(k.id) + '" data-w="pick">' + esc(t('tk_save')) + '</button>';
    if (s === 'wait') h += '<label class="tkf">' + esc(t('tk_who')) + ' <input type="text" id="j8tkw" dir="auto" maxlength="80"></label><div class="pchs">' + ['2d', 'nw'].map(function (c) { var d = tkChip(c); return '<button type="button" class="pch" data-x="tkwt" data-id="' + esc(k.id) + '" data-w="' + d + '">' + esc(t('tk_' + c)) + ' <span>' + esc(dshort(d)) + '</span></button>'; }).join('') + '</div>';
    if (s === 'drop') h += '<div class="pchs">' + TKR.map(function (r) { return '<button type="button" class="pch" data-x="tkdr" data-id="' + esc(k.id) + '" data-w="' + r + '" aria-pressed="' + (S.tkWhy === r) + '">' + esc(t('tk_r_' + r)) + '</button>'; }).join('') + '</div>'
      + '<label class="tkf">' + esc(t('tk_r_note')) + ' <input type="text" id="j8tkr" dir="auto" maxlength="140"></label><button type="button" class="b sm stop" data-x="tkdgo" data-id="' + esc(k.id) + '"' + (S.tkWhy ? '' : ' disabled') + '>' + esc(t('tk_dropGo')) + '</button>';
    if (s === 'hand') h += '<div class="pchs">' + tkWorkers().map(function (w) { var me = w === 'Dave'; return '<button type="button" class="pch" data-x="tkho" data-id="' + esc(k.id) + '" data-w="' + esc(me ? 'dave' : w) + '" aria-pressed="' + (String(k.owner || '').toLowerCase() === (me ? 'dave' : w.toLowerCase())) + '">' + esc(me ? t('tk_you') : w) + '</button>'; }).join('') + '</div>';
    return h + '</section>';
  }
  function tkNext(skip) { /* 17.6.2 (Dave, 1 Dec 2026): after Done, J8NIX opens the next task in line instead of staying put. Dave's open tasks, same order as the Tasks list */
    var rank = { late: 0, you: 1, block: 2, on: 3, wait: 4 };
    return tkAll().filter(function (k) { return k.id !== skip && tkOpen(k) && tkMine(k) && !tkWait(k); }).sort(function (a, b) { return ((rank[tkState(a)] || 9) - (rank[tkState(b)] || 9)) || String(a.due || '9').localeCompare(String(b.due || '9')) || String(b.updated_at || '').localeCompare(String(a.updated_at || '')); })[0] || null;
  }
  function tkMove(from, msg, undo) { /* leave a closed task: next task in line, or back to the list when none is left */
    var n = tkNext(from); S.tkSheet = null; S.tkWhy = null; S.tkDraft = '';
    if (S.sp === 'tk' && n) { S.tk = n.id; go('tk'); say(msg + ' ' + t('tk_nextT').replace('{t}', cut(n.title || n.id, 60)), undo || null); return; }
    if (S.sp === 'tk') { go(S.tkBack && S.tkBack !== 'tk' ? S.tkBack : 'tasks'); say(msg + ' ' + t('tk_allT'), undo || null); return; }
    render(true); say(msg, undo || null);
  }
  function tkAct(x, id, el) { /* returns true when handled */
    var j = J(); if (!j || !j.tasks) return false; var k = tkOne(id);
    var back = function (fn) { return function () { fn().then(function () { if (S.sp === 'tk') S.tk = id; render(true); say(t('back')); }, fail); }; };
    var run = function (act, args, msg, undo, leaves) { return j.tasks.act(id, act, args).then(function () { if (leaves) { tkMove(id, msg, undo); return; } S.tkSheet = null; S.tkWhy = null; render(true); say(msg, undo || null); }, fail); };
    if (x === 'tkopen') { S.tkBack = S.sp === 'tk' ? S.tkBack : S.sp; S.tk = id; S.tkSheet = null; S.tkDraft = ''; go('tk'); return true; }
    if (x === 'tkq') { var kq = tkOne(S.tk), pq = kq ? String(kq.action || '').split(/\n\s*\n/).map(function (x) { return x.trim(); }).filter(Boolean)[+id] : ''; if (!pq) return true;
      var lq = pq.split('\n')[0].replace(/\s+/g, ' ').trim(); if (lq.length > 70) lq = lq.slice(0, 69) + '…'; var ta0 = sr.getElementById('j8tkm'), cur = String(ta0 && ta0.value || '').trim();
      S.tkDraft = (cur ? cur + '\n' : '') + (lang() === 'he' ? 'לגבי ״' + lq + '״: ' : 'About "' + lq + '": '); render(true);
      var ta = sr.getElementById('j8tkm'); if (ta) { ta.focus(); try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) {} ta.scrollIntoView({ block: 'center' }); } return true; }
    if (x === 'tkback') { go(S.tkBack && S.tkBack !== 'tk' ? S.tkBack : 'tasks'); return true; }
    if (x === 'tkf') { S.tkf = id; render(true); return true; }
    if (x === 'fxhide') { S.fxHide = 1; render(true); return true; }
    if (x === 'fxgo') { var FX = tkPlan(); el.disabled = true;
      Promise.all(FX.map(function (f) { return j.tasks.act(f.k.id, 'later', { due: f.d, why: 'fix plan' }).catch(function () { return null; }); })).then(function (R) { render(true); say(fill(t('fx_done'), R.filter(Boolean).length)); }); return true; }
    if (!k) return false;
    if (x === 'tkl' || x === 'tkw' || x === 'tkd' || x === 'tkh') { var sh = { tkl: 'later', tkw: 'wait', tkd: 'drop', tkh: 'hand' }[x]; S.tkSheet = S.tkSheet === sh ? null : sh; S.tkWhy = null; render(true); return true; }
    if (x === 'tkdone') { el.disabled = true; j.tasks.done(id).then(function () { tkMove(id, t('doneT'), back(function () { return j.tasks.undo(id); })); }, function (e) { el.disabled = false; fail(e); }); return true; }
    if (x === 'tkre') { j.tasks.undo(id).then(function () { render(true); say(t('back')); }, fail); return true; }
    if (x === 'tklat') { var d = el.dataset.w === 'pick' ? (sr.getElementById('j8tkd') || {}).value : el.dataset.w; if (!/^\d{4}-\d\d-\d\d$/.test(d || '')) return true; var od = k.due || null;
      run('later', { due: d }, t('tk_moved').replace('{d}', dshort(d)), back(function () { return j.tasks.act(id, 'later', { due: od, undo: true }); }), tkMine(k)); return true; }
    if (x === 'tkwt') { var who = String((sr.getElementById('j8tkw') || {}).value || '').trim(); if (!who) { var wi = sr.getElementById('j8tkw'); if (wi) wi.focus(); return true; }
      run('wait', { on: who, until: el.dataset.w }, t('tk_waitT').replace('{w}', who), function () { j.tasks.act(id, 'resume', {}).then(function () { render(true); say(t('back')); }, fail); }); return true; }
    if (x === 'tkdr') { S.tkWhy = el.dataset.w; render(true); return true; }
    if (x === 'tkdgo') { if (!S.tkWhy) return true; var note = String((sr.getElementById('j8tkr') || {}).value || '').trim();
      run('drop', { reason: t('tk_r_' + S.tkWhy) + (note ? ': ' + note : ''), code: S.tkWhy }, t('tk_dropT'), back(function () { return j.tasks.undo(id); }), true); return true; }
    if (x === 'tkho') { var ow = el.dataset.w, oo = k.owner || 'team';
      run('hand', { owner: ow }, t('tk_handT').replace('{w}', ow === 'dave' ? t('tk_you') : ow), back(function () { return j.tasks.act(id, 'hand', { owner: oo, undo: true }); }), ow !== 'dave'); return true; }
    if (x === 'tksend') { var ta = sr.getElementById('j8tkm'), tx = String(ta && ta.value || '').trim(); if (!tx) { if (ta) ta.focus(); return true; } el.disabled = true;
      j.inbox.send(k.project_id || 'p-general', tx, id).then(function () { S.tkDraft = ''; render(true); say(t('tk_sent').replace('{t}', tkEta(new Date().toISOString()).txt)); }, function (e) { el.disabled = false; fail(e); }); return true; }
    return false;
  }
  /* ---------- 17.3 J8 asks (Dave, 29 Nov 2026, rq-1129-home: "must always ask and obtain and collect all info, data, questions and
     answers, to get the best complete goal and details and drive processes start to finish"). One question at a time on Home, answered
     by a chip or a few words. Two sources: (1) any open task a worker gave Dave with extra.ask = {q, options[]} when it was unsure;
     (2) every live project without a goal yet gets "What result do you want, and by when?". Answers go into that project's (or task's)
     thread; the Task replies worker writes the goal into the project and plans the next steps from it. Skip hides a question for a day. */
  Object.assign(T.en, { aq_t: 'J8 asks', aq_n: '{i} of {n}', aq_goal: 'What result do you want from {p}, and by when?', aq_g1: 'Money in this month', aq_g2: 'A steady monthly income', aq_g3: 'Keep it running, no push', aq_g4: 'Stop it',
    aq_own: 'Or write it in your words…', aq_send: 'Answer', aq_ownB: 'Write my own', aq_skip: 'Skip for now', aq_done: 'Got it. The team plans the next steps from your answer.' });
  Object.assign(T.he, { aq_t: 'J8 שואל', aq_n: '{i} מתוך {n}', aq_goal: 'איזו תוצאה אתה רוצה מ־{p}, ועד מתי?', aq_g1: 'כסף נכנס החודש', aq_g2: 'הכנסה חודשית קבועה', aq_g3: 'להמשיך לרוץ, בלי דחיפה', aq_g4: 'לעצור',
    aq_own: 'או לכתוב במילים שלך…', aq_send: 'לענות', aq_ownB: 'לכתוב בעצמי', aq_skip: 'לא עכשיו', aq_done: 'קיבלתי. הצוות מתכנן את הצעדים הבאים לפי התשובה.' });
  function aqSeen() { var o = {}; try { o = JSON.parse(localStorage.getItem('j8:aq') || '{}') || {}; } catch (e) {} return o; }
  function aqMark(k, ms) { var o = aqSeen(); o[k] = Date.now() + ms; try { localStorage.setItem('j8:aq', JSON.stringify(o)); } catch (e) {} }
  function aqList() {
    var seen = aqSeen(), now = Date.now(), L = [];
    (safe(function () { return J().tasks.open(); }, []) || []).forEach(function (k) { var a = k.ask; if (!tkMine(k) || !a || typeof a !== 'object' || !a.q) return;
      var pp = k.project_id ? safe(function () { return J().raw('projects')[k.project_id]; }, null) : null;
      L.push({ key: 'tk:' + k.id, q: String(a.q), opts: Array.isArray(a.options) ? a.options.slice(0, 4).map(String) : [], p: k.project_id || 'p-general', task: k.id, logo: PLOGO[k.project_id], pr: pp ? Object.assign({ id: k.project_id }, pp) : null }); });
    pList().forEach(function (p) { var s = pState(p); if ((s === 'focus' || s === 'running') && !String(p.goal || '').trim())
      L.push({ key: 'goal:' + p.id, q: t('aq_goal'), name: p.name, opts: [t('aq_g1'), t('aq_g2'), t('aq_g3'), t('aq_g4')], p: p.id, goal: 1, logo: PLOGO[p.id], pr: p }); });
    return L.filter(function (x) { return !(seen[x.key] > now); }).sort(function (a, b) { var r = function (x) { return x.task ? 0 : x.pr && pState(x.pr) === 'focus' ? 1 : 2; }; return r(a) - r(b); });
  }
  function aqCard() {
    var L = aqList(); if (!L.length) return '';
    var x = L[0], lg = x.pr ? hbLogo(x.logo, x.pr) : '';
    return '<section class="aq" aria-labelledby="j8aq"><p class="aqh"><b id="j8aq">' + esc(t('aq_t')) + '</b> <span>' + esc(t('aq_n').replace('{i}', 1).replace('{n}', L.length)) + '</span></p>'
      + '<div class="aqq">' + lg + '<p dir="auto">' + (x.name ? esc(x.q.split('{p}')[0]) + '<bdi dir="auto">' + esc(x.name) + '</bdi>' + esc(x.q.split('{p}')[1] || '') : esc(x.q)) + '</p></div>'
      + (x.opts.length ? '<div class="pchs aqo">' + x.opts.map(function (o, i) { return '<button type="button" class="pch" data-x="aqpick" data-id="' + esc(x.key) + '" data-w="' + i + '" dir="auto">' + esc(o) + '</button>'; }).join('') + '</div>' : '')
      + (S.aqOwn !== x.key ? '<button type="button" class="lnk aqs" data-x="aqown" data-id="' + esc(x.key) + '">' + esc(t('aq_ownB')) + '</button> · ' : '<div class="aqf"><input type="text" id="j8aqt" dir="auto" maxlength="300" placeholder="' + esc(t('aq_own')) + '" aria-label="' + esc(t('aq_own')) + '"><button type="button" class="b go" data-x="aqsend" data-id="' + esc(x.key) + '">' + esc(t('aq_send')) + '</button></div>')
      + '<button type="button" class="lnk aqs" data-x="aqskip" data-id="' + esc(x.key) + '">' + esc(t('aq_skip')) + '</button></section>';
  }
  function aqAct(x, id, el) {
    var it = aqList().filter(function (q) { return q.key === id; })[0]; if (!it) return false; var j = J();
    if (x === 'aqskip') { aqMark(id, 864e5); S.aqOwn = null; render(true); return true; }
    if (x === 'aqown') { S.aqOwn = id; render(true); var f0 = sr.getElementById('j8aqt'); if (f0) f0.focus(); return true; }
    var ans = x === 'aqpick' ? it.opts[Number(el.dataset.w)] : String((sr.getElementById('j8aqt') || {}).value || '').trim();
    if (!ans) { var f = sr.getElementById('j8aqt'); if (f) f.focus(); return true; }
    el.disabled = true;
    var txt = (it.goal ? 'Goal: ' : 'Answer: ') + ans + (it.goal ? '' : ' (to: ' + it.q + ')');
    j.inbox.send(it.p, txt, it.task || undefined).then(function () { aqMark(id, it.goal ? 30 * 864e5 : 365 * 864e5); if (it.task) j.tasks.done(it.task).catch(function () {}); render(true); say(t('aq_done')); }, function (e) { el.disabled = false; fail(e); });
    return true;
  }
  function look() { try { var v = localStorage.getItem('j8:look'); return v === 'dark' || v === 'auto' ? v : 'light'; } catch (e) { return 'light'; } }
  function dark() { var l = look(); return l === 'dark' || (l === 'auto' && !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches)); }
  function paint() { var d = dark(); if (W) W.setAttribute('data-look', d ? 'dark' : 'light'); try { document.documentElement.style.background = d ? '#0A0F22' : '#F3F5FA'; [].forEach.call(document.querySelectorAll('meta[name="theme-color"]'), function (m) { m.setAttribute('content', d ? '#0A0F22' : '#FFFFFF'); }); } catch (e) {} } /* 17.1: every theme-color tag follows the in-app look; light = the white bar */
  function needCount() { /* the one number on Home: decisions + follow-ups due + late warm leads + project steps for you */
    var n = deck().length + fuDue().length + (restHide() ? 0 : dealsOpen().filter(dLate).length);
    pList().forEach(function (p) { if (pToday(p)) n++; }); /* 16.8: rest day drops message steps */ /* 16.2: same rule as the Projects screens */
    return n;
  }
  function liveDot() {
    var j = J(), x = X(), st = safe(function () { return j.status(); }, {}), p = safe(function () { return j.control.paused(); }, false);
    var s = x ? safe(function () { return x.sender ? x.sender() : null; }, null) : null, bad = p || (s && s.ok === false);
    var txt = !st.connected ? (st.cached ? t('saved2') : t('offline')) : p ? t('paused').split('.')[0] : bad ? cut(senderTx(), 40) : t('live');
    return '<button type="button" class="live' + (bad ? ' bad' : !st.connected ? ' off' : '') + '" data-x="sp" data-id="set" title="' + esc(txt) + '" aria-label="' + esc(txt) + '"><i aria-hidden="true"></i><span>' + esc(txt) + '</span></button>';
  }
  function navItems(cls) {
    var cur = destOf(S.sp), n = deck().length;
    return '<nav class="' + cls + '" aria-label="' + esc(t('spaces')) + '">' + DEST.map(function (d, i) {
      var on1 = d.id === cur, badge = d.id === 'queue' && n ? '<em aria-hidden="true">' + (n > 99 ? '99+' : n) + '</em>' : '';
      var lift = GS.tour > -1 && TOUR[GS.tour] && TOUR[GS.tour].lift.indexOf(d.id) > -1;
      return '<button type="button" class="nv' + (lift ? ' lift' : '') + '" data-x="dest" data-id="' + d.id + '"' + (on1 ? ' aria-current="page"' : '') + ' aria-keyshortcuts="' + (i + 1) + '">'
        + '<span class="nvi">' + ico(d.ic) + badge + '</span>' + (cls === 'bnav' && d.id === 'depts' ? '<span class="nvl" aria-hidden="true">' + esc(t('nav_depts')) + '</span><span class="sr">' + esc(t('depts')) + '</span>' : '<span class="nvl">' + esc(t(d.id)) + '</span>') + (d.id === 'queue' && n ? '<span class="sr"> (' + n + ' ' + esc(t('waiting')) + ')</span>' : '') + '</button>';
    }).join('') + '</nav>';
  }
  function topBar() {
    var d = destOf(S.sp), sub = d === 'more' && S.sp !== 'more', title = sub ? t(S.sp === 'talk' ? 'm_talk' : S.sp === 'agents' ? 'm_agents' : S.sp === 'asks' ? 'm_asks' : 'm_set') : t(d);
    return '<a class="skip" href="#j2main" data-x="skip">' + esc(t('skip')) + '</a><header class="top"><div class="topin">'
      + (sub ? '<button type="button" class="back" data-x="dest" data-id="more">' + ico(IC.back, 'flip') + '<span>' + esc(t('more')) + '</span></button>' : '<span class="lock"><img class="mk" src="brand/j8nix-mark-8-2026-11-17.svg" alt="" width="14" height="28"><b>J8NIX</b></span>')
      + '<span class="ttl" aria-hidden="true">' + esc(title) + '</span>' + navItems('hnav') + '<span class="sp"></span>' + liveDot()
      + (S.sp === 'talk' ? '' : '<button type="button" class="ib" data-x="sp" data-id="talk" aria-label="' + esc(t('chatOpen')) + '">' + ico(IC.chat) + '</button>') + '</div></header>';
  }
  function subSwitch() {
    var d = destOf(S.sp), L = SUB[d]; if (!L || S.sp === 'pj' || S.sp === 'tk') return '';
    return '<div class="subs' + (L.length === 3 ? ' n3' : L.length === 4 ? ' n4' : '') + '" role="group" aria-label="' + esc(t('views')) + '">' + L.map(function (s) { return '<button type="button" data-x="sp" data-id="' + s[0] + '" aria-pressed="' + (S.sp === s[0]) + '">' + esc(t(s[1])) + '</button>'; }).join('') + '</div>';
  }
  function tabs() { return navItems('bnav'); }
  function kIls(n) { return '₪' + (n >= 1000 ? Math.round(n / 1000) + 'k' : n); }
  function heroBlock(n, dt) { /* 16.1 signature: the road to ₪100,000. One navy band: date, how many things need you, and the money road with the J8 mark at the real ₪ collected. */
    var m = safe(function () { return J().money.summary(); }, null), bk = m && m.booked_ils != null && !isNaN(Number(m.booked_ils)) ? Number(m.booked_ils) : null;
    var h = '<section class="hero" aria-labelledby="j3need"><p class="dt">' + esc(dt) + '</p><h2 class="need3' + (n > 0 ? ' on' : '') + '" id="j3need">' + esc(n < 0 ? (failed() ? t('needsF') : t('needsL')) : n === 0 ? t('needs0') : n === 1 ? t('needs1') : fill(t('needsN'), n)) + '</h2>';
    if (bk == null) return h + '<p class="mno">' + esc(t(on() ? 'moneyNo' : 'moneyOff')) + '</p></section>';
    var pc = Math.max(0, Math.min(100, bk / GOAL_ILS * 100)), pt = pc < 10 ? (Math.round(pc * 10) / 10) : Math.round(pc);
    h += '<div class="road" role="img" aria-label="' + esc(ils(bk) + ' ' + t('collected') + ' ' + ils(GOAL_ILS) + ', ' + pt + '% ' + t('ofGoal')) + '"><p class="rw">' + esc(t('runW')) + '</p>'
      + '<p class="rbig"><b>' + esc(ils(bk)) + '</b><span>' + esc(t('collected')) + ' <bdi>' + esc(ils(GOAL_ILS)) + '</bdi></span></p>'
      + '<div class="rtrack" aria-hidden="true"><i class="rdone" style="width:' + pc.toFixed(2) + '%"></i>'
      + [25, 50, 75].map(function (q) { return '<span class="rst' + (pc >= q ? ' on' : '') + '" style="inset-inline-start:' + q + '%"><em>' + kIls(GOAL_ILS * q / 100) + '</em></span>'; }).join('')
      + '<span class="rend"><em>' + kIls(GOAL_ILS) + '</em></span><span class="rme" style="inset-inline-start:' + pc.toFixed(2) + '%"><img src="brand/j8nix-mark-8-2026-11-17.svg" alt="" width="9" height="18"></span></div>'
      + '<p class="rsub"><span>' + esc(pt + '% ' + t('ofGoal')) + '</span><span>' + esc(ils(Math.max(0, GOAL_ILS - bk)) + ' ' + t('toGo')) + '</span></p></div></section>';
    return h;
  }
  function stepsBlock() {
    var L = pList().filter(pToday).sort(pOrd);
    if (!L.length) return on() ? '<section class="blk steps"><h2 class="hh">' + esc(t('stepsW')) + '</h2><p class="meta">' + esc(t('noneSteps')) + '</p></section>' : '';
    return '<section class="blk steps"><h2 class="hh">' + esc(t('stepsW')) + ' <span class="cn">' + L.length + '</span></h2><p class="meta top0">' + esc(t('stepsP')) + '</p><div class="lst">' + L.slice(0, 5).map(function (p) {
      return '<button type="button" class="li" data-x="pjopen" data-id="' + esc(p.id) + '"><span class="lid" aria-hidden="true"></span><span class="lit"><b dir="auto">' + esc(youShort(p.you)) + '</b><small dir="auto">' + esc(cut(p.name || p.id, 50)) + '</small></span>' + chev() + '</button>';
    }).join('') + '</div>' + (L.length > 5 ? '<div class="sub"><button type="button" class="lnk" data-x="sp" data-id="status">+ ' + (L.length - 5) + '</button></div>' : '') + '</section>';
  }
  /* 17.3 (Dave, 30 Nov 2026): Home opens on three lines: what went out, what came back, his one step. The rest sits behind "Show everything" (remembered per device). */
  var TDO = { interest: ['interested', 'מעוניין'], interested: ['interested', 'מעוניין'], replied: ['replied', 'ענה'], reply: ['replied', 'ענה'], optout: ['asked to stop', 'ביקש להפסיק'], rejection: ['said no', 'אמר לא'], declined: ['said no', 'אמר לא'], redirect: ['sent us to someone else', 'הפנה למישהו אחר'], call: ['wants a call', 'רוצה שיחה'], won: ['said yes', 'אמר כן'] };
  function tdWho(a) { return String(a.company || a.contact_name || a.domain || a.to || a.label || '').replace(/^mailto:/, ''); }
  function tdAll() { try { return localStorage.getItem('j8:tdall') === '1'; } catch (e) { return false; } }
  function todayBlock() {
    var he = lang() === 'he', now = Date.now(), A = aps() || [];
    var out = A.filter(function (a) { var v = pd(a.sent_at); return a.status === 'sent' && !isNaN(v) && now - v < 864e5; });
    var back = A.filter(function (a) { var v = pd(a.replied_at); return !isNaN(v) && now - v < 1728e5 && v <= now + 6e4; }).sort(function (a, b) { return pd(b.replied_at) - pd(a.replied_at); });
    var u = []; out.forEach(function (a) { var w = tdWho(a); if (w && u.indexOf(w) < 0) u.push(w); });
    var more = function (n) { return he ? ' ועוד ' + n : ' and ' + n + ' more'; };
    var o1 = out.length ? (he ? out.length + ' הודעות ב-24 השעות האחרונות' : out.length + (out.length === 1 ? ' message' : ' messages') + ' in the last 24 hours') + (u.length ? ': ' + u.slice(0, 3).join(', ') + (u.length > 3 ? more(u.length - 3) : '') : '') : (he ? 'שום דבר לא יצא ב-24 השעות האחרונות.' : 'Nothing went out in the last 24 hours.');
    var b1 = back.length ? back.slice(0, 3).map(function (a) { var k = String(outcomeOf(a) || 'replied').toLowerCase(), m = TDO[k]; return tdWho(a) + ' ' + (m ? m[he ? 1 : 0] : k); }).join('; ') + (back.length > 3 ? ';' + more(back.length - 3) : '') : (he ? 'אין תשובות ביומיים האחרונים.' : 'No replies in the last 2 days.');
    var row = function (k, v) { return '<li><b>' + esc(k) + '</b><span dir="auto">' + esc(v) + '</span></li>'; };
    return '<section class="blk td"><ul class="tdl">' + row(he ? 'יצא' : 'Went out', o1) + row(he ? 'חזר' : 'Came back', b1) + '</ul></section>';
  }
  /* ---------- 17.6.6 Today insights (Dave, 2 Dec 2026: "J8NIX should provide insights about general progress, today's progress ... that help
     move things forward fast"). One compact card on top of Home: money booked vs ₪100,000, today vs yesterday, what moved, what is stuck
     (each with its one fix and who does it; Dave's items open in J8NIX), and his one next action. Every number is counted from the rows
     J8NIX already holds (money, approvals, tasks, runs, deals); a line whose data is not loaded is left out. Tap a line to see more. ---------- */
  Object.assign(T.en, { in_t: 'Today', in_of: 'of {g} booked', in_sent: 'Sent', in_rep: 'Replies', in_call: 'Calls', in_tk: 'Tasks done', in_y: 'yesterday {n}',
    in_mv: 'Moving', in_st: 'Stuck', in_nx: 'Next for you', in_none: 'Nothing for you', in_fix: 'Fix', in_who: 'Who', in_you: 'You', in_team: 'J8 team',
    in_dl: '{w}: next step due', in_dlL: '{w}: next step late', in_dr: '{n} drafts wait for your OK', in_dr1: '1 draft waits for your OK', in_drF: 'Approve or skip them in Outbox',
    in_cap: '{n} approved emails wait for tomorrow', in_capF: 'Today\'s limit of {c} is used. Raise it in Settings', in_snd: '{n} approved emails are not going out', in_sndF: 'J8 fixes the sender',
    in_tkL: 'Your task is late: {t}', in_tkD: 'Your task is due today: {t}', in_tkF: 'Do it, or hand it on', in_open: 'Open', in_ok: 'Approve', in_set: 'Settings',
    in_adv: '{w}: {s}', in_got: '{w} {v}', in_at: 'at {h}' });
  Object.assign(T.he, { in_t: 'היום', in_of: 'נסגרו מתוך {g}', in_sent: 'נשלחו', in_rep: 'תשובות', in_call: 'שיחות', in_tk: 'משימות שבוצעו', in_y: 'אתמול {n}',
    in_mv: 'מתקדם', in_st: 'תקוע', in_nx: 'הבא בשבילך', in_none: 'אין משהו בשבילך', in_fix: 'הפתרון', in_who: 'מי', in_you: 'אתה', in_team: 'צוות J8',
    in_dl: '{w}: הצעד הבא בקרוב', in_dlL: '{w}: הצעד הבא באיחור', in_dr: '{n} טיוטות מחכות לאישור שלך', in_dr1: 'טיוטה אחת מחכה לאישור שלך', in_drF: 'לאשר או לדלג בתיבת היוצא',
    in_cap: '{n} מיילים מאושרים מחכים למחר', in_capF: 'המכסה היומית של {c} נוצלה. אפשר להעלות אותה בהגדרות', in_snd: '{n} מיילים מאושרים לא יוצאים', in_sndF: 'J8 מתקן את השליחה',
    in_tkL: 'משימה שלך באיחור: {t}', in_tkD: 'משימה שלך להיום: {t}', in_tkF: 'לבצע, או להעביר הלאה', in_open: 'לפתוח', in_ok: 'לאשר', in_set: 'הגדרות',
    in_adv: '{w}: {s}', in_got: '{w} {v}', in_at: 'ב־{h}' });
  var IN_GOOD = { interest: 1, interested: 1, reply: 1, replied: 1, call: 1, won: 1 }, IN_NOISE = { auto: 1, bounced: 1 };
  function inTx(s) { return String(s || '').replace(/^[^\p{L}\p{N}₪$[(]+/u, '').split(' · ').join(', ').replace(/\s+/g, ' ').trim(); } /* runs start with a status emoji; no middle dots in this card */
  function inDays() { var n = Date.now(); return { td: dayKey(n), yd: dayKey(n - 864e5) }; }
  function inCount(L, f, D) { var o = { td: 0, yd: 0 }; L.forEach(function (r) { var v = pd(f(r)); if (isNaN(v)) return; var k = dayKey(v); if (k === D.td) o.td++; else if (k === D.yd) o.yd++; }); return o; }
  function inDealWho(d) { var br = d.brief || {}, ap = d.approval_id ? apById(d.approval_id) : null; return cut(br.org || br.who || (ap ? whoOf(ap) : '') || t('lead1'), 40); }
  function inStats() { /* today vs yesterday (Israel days); a line shows only when its rows are loaded */
    var D = inDays(), A = aps() || [], R = [], TK = safe(function () { return J().raw('tasks'); }, null) || {}, tk = Object.keys(TK).map(function (k) { return TK[k]; });
    if (A.length) {
      var S1 = A.filter(function (a) { return a.status === 'sent' && a.kind !== 'post' && a.kind !== 'template'; });
      R.push(['in_sent', inCount(S1, function (a) { return a.sent_at; }, D)]);
      var RP = A.filter(function (a) { return a.replied_at && !IN_NOISE[String(outcomeOf(a)).toLowerCase()]; });
      R.push(['in_rep', inCount(RP, function (a) { return a.replied_at; }, D)]);
      var CL = inCount(A.filter(function (a) { return String(outcomeOf(a)).toLowerCase() === 'call'; }), function (a) { return a.replied_at; }, D);
      if (CL.td || CL.yd) R.push(['in_call', CL]); /* calls are logged only as a reply outcome; no outcome = not tracked, so no line */
    }
    if (tk.length) R.push(['in_tk', inCount(tk.filter(function (k) { return k.status === 'done'; }), function (k) { return k.done_at; }, D)]);
    return R;
  }
  function inMoving() { /* best progress today: deals that reached a meeting or later, good replies, then worker runs that moved something */
    var D = inDays(), M = [], A = aps() || [];
    dealsAll().forEach(function (d) { var v = pd(d.updated_at), si = DSTG.indexOf(d.stage); if (si >= 1 && !isNaN(v) && dayKey(v) === D.td) M.push({ k: 'a' + d.id, s: 3, t: v, p: fill2(t('in_adv'), { w: inDealWho(d), s: t('d_' + d.stage) }), d: dStep(d) }); });
    A.forEach(function (a) { var v = pd(a.replied_at), o = String(outcomeOf(a) || '').toLowerCase(); if (!IN_GOOD[o] || isNaN(v) || dayKey(v) !== D.td) return; var m = TDO[o];
      M.push({ k: 'r' + a.id, s: 2, t: v, p: fill2(t('in_got'), { w: cut(tdWho(a) || whoOf(a), 40), v: m ? m[lang() === 'he' ? 1 : 0] : o }), d: cut(a.channel || a.subject || '', 200) }); });
    var seen = {}, RN = safe(function () { return J().runs.list(); }, []) || [];
    RN.forEach(function (r) { var v = pd(r.ended || r.started), sm = String(r.summary || ''), n = Number(r.items_sent) || 0; if (isNaN(v) || dayKey(v) !== D.td || r.status === 'failed' || r.status === 'nothing') return;
      var good = n > 0 || r.moved === true || /^\s*🟢/u.test(sm), tx = inTx(sm); if (!good || !tx) return;
      if (!(n > 0 || r.moved === true) && /^(answered|sent|queued|follow-ups) 0\b/i.test(tx)) return; /* a green run that did nothing is not progress */
      var arm = String(r.arm || ''); if (seen[arm]) return; seen[arm] = 1;
      M.push({ k: 'u' + (r.id || arm + v), s: n > 0 ? 1.5 : 1, t: v, p: (arm ? arm + ': ' : '') + inCut(tx, 54), d: cut(tx, 400) + ' (' + fill2(t('in_at'), { h: hm(v) }) + ')' }); });
    return M.sort(function (a, b) { return b.s - a.s || b.t - a.t; }).slice(0, 3);
  }
  function inStuck() { /* what blocks money now, closest to cash first; each with its fix, who does it, and Dave's one-tap action */
    var L = [], now = Date.now(), he = lang() === 'he';
    if (!restHide()) dealsOpen().forEach(function (d) { var v = pd(d.next_due_at); if (isNaN(v) || v > now + 864e5) return; var st = String(d.next_step || ''), me = /\bDave\b/.test(st);
      L.push({ k: 'd' + d.id, o: 0, p: fill2(t(v < now ? 'in_dlL' : 'in_dl'), { w: inDealWho(d) }), f: cut(dStep(d), 200) + ' (' + dWhen(v) + ')', n: inDealWho(d) + ': ' + inCut(dStep(d), 70), me: me, a: me ? { x: 'insd', id: String(d.id), l: t('in_open') } : null }); });
    var C = deck().filter(function (c) { return c.k !== 'tk'; }).length;
    if (C) L.push({ k: 'dr', o: 1, p: C === 1 ? t('in_dr1') : fill(t('in_dr'), C), f: t('in_drF'), me: true, a: { x: 'sp', id: 'queue', l: t('in_ok') } });
    var x = X(), G = x ? safe(function () { return x.goingOut(); }, []) || [] : [], W = G.filter(function (a) { var h = pd(a.hold_until); return a.kind === 'email' && (isNaN(h) || h <= now); }).length;
    if (W) {
      var cap = safe(function () { return Number(J().control.get().caps.email); }, NaN), D = inDays();
      var sentTd = (aps() || []).filter(function (a) { var v = pd(a.sent_at); return a.status === 'sent' && a.kind === 'email' && !isNaN(v) && dayKey(v) === D.td; }).length;
      if (isFinite(cap) && sentTd >= cap) L.push({ k: 'cap', o: 2, p: fill(t('in_cap'), W), f: fill2(t('in_capF'), { c: cap }), me: true, a: { x: 'sp', id: 'set', l: t('in_set') } });
      else if (safe(function () { return x.sender().ok === false; }, false)) L.push({ k: 'snd', o: 2, p: fill(t('in_snd'), W), f: t('in_sndF') + ': ' + cut(senderTx(), 140), me: false, a: null });
    }
    var td = dayKey(now), TK = tkAll().filter(function (k) { return tkMine(k) && tkOpen(k) && /^\d{4}-\d{2}-\d{2}/.test(String(k.due || '')) && String(k.due).slice(0, 10) <= td && !(Array.isArray(k.blocked_by) && k.blocked_by.length); })
      .sort(function (a, b) { return String(a.due).localeCompare(String(b.due)); });
    if (TK.length) { var k = TK[0], late = String(k.due).slice(0, 10) < td;
      L.push({ k: 't' + k.id, o: 3, p: fill2(t(late ? 'in_tkL' : 'in_tkD'), { t: cut(k.title || k.action || k.id, 60) }), f: t('in_tkF') + (TK.length > 1 ? (he ? ' (ועוד ' + (TK.length - 1) + ')' : ' (' + (TK.length - 1) + ' more)') : ''), me: true, a: { x: 'tkopen', id: String(k.id), l: t('in_open') } }); }
    return L.sort(function (a, b) { return a.o - b.o || (b.me - a.me); }).slice(0, 3);
  }
  function inCut(s, n) { return cut(s, n).replace(/[\s,;:.(-]+…$/, '…'); }
  function fill2(s, o) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  function inRow(it, cls) {
    var op = !!S.open['in:' + it.k], nid = 'ind-' + String(it.k).replace(/[^a-z0-9_-]/gi, '');
    var act = it.a ? '<button type="button" class="b sm ina" data-x="' + it.a.x + '" data-id="' + esc(it.a.id) + '">' + esc(it.a.l) + '</button>' : '';
    var bd = op ? '<div class="ind" id="' + nid + '">' + (it.f != null ? '<p><b>' + esc(t('in_fix')) + '</b> <bdi>' + esc(it.f) + '</bdi></p><p><b>' + esc(t('in_who')) + '</b> ' + esc(t(it.me ? 'in_you' : 'in_team')) + '</p>' : '<p><bdi>' + esc(it.d || '') + '</bdi></p>') + '</div>' : '';
    return '<li class="inl ' + cls + '"><div class="inh"><button type="button" class="inb" data-x="insx" data-id="' + esc(it.k) + '" aria-expanded="' + op + '"' + (op ? ' aria-controls="' + nid + '"' : '') + '><i aria-hidden="true"></i><span dir="auto">' + esc(it.p) + '</span></button>' + act + '</div>' + bd + '</li>';
  }
  function insights() {
    var m = safe(function () { return J().money.summary(); }, null), bk = m && m.booked_ils != null && !isNaN(Number(m.booked_ils)) ? Number(m.booked_ils) : null;
    var ST = inStats(), MV = inMoving(), SK = inStuck(), loaded = on() || (aps() || []).length > 0;
    if (bk == null && !ST.length && !MV.length && !SK.length) return '';
    var h = '<section class="ins" aria-labelledby="insh"><h2 class="hh" id="insh">' + esc(t('in_t')) + '</h2>';
    if (bk != null) { var pc = Math.max(0, Math.min(100, bk / GOAL_ILS * 100));
      h += '<div class="ing"><p><b>' + esc(ils(bk)) + '</b> <span>' + esc(fill2(t('in_of'), { g: ils(GOAL_ILS) })) + '</span></p><div class="inbar" role="progressbar" aria-label="' + esc(ils(bk) + ' ' + fill2(t('in_of'), { g: ils(GOAL_ILS) })) + '" aria-valuemin="0" aria-valuemax="' + GOAL_ILS + '" aria-valuenow="' + Math.round(bk) + '"><i style="width:' + Math.max(pc, bk > 0 ? 0.8 : 0).toFixed(2) + '%"></i></div></div>'; }
    if (ST.length) h += '<ul class="inn">' + ST.map(function (r) { var c = r[1];
      return '<li><span>' + esc(t(r[0])) + '</span> <b>' + c.td + '</b> <small>' + esc(fill(t('in_y'), c.yd)) + '</small></li>'; }).join('') + '</ul>';
    if (MV.length) h += '<h3 class="inh3">' + esc(t('in_mv')) + '</h3><ul class="inls mv">' + MV.map(function (it) { return inRow(it, 'mv'); }).join('') + '</ul>';
    if (SK.length) h += '<h3 class="inh3">' + esc(t('in_st')) + '</h3><ul class="inls sk">' + SK.map(function (it) { return inRow(it, 'sk'); }).join('') + '</ul>';
    if (loaded) { var nx = SK.filter(function (it) { return it.me && it.a; })[0];
      h += '<p class="inx"><b>' + esc(t('in_nx')) + '</b> ' + (nx ? '<button type="button" class="lnk" data-x="' + nx.a.x + '" data-id="' + esc(nx.a.id) + '" dir="auto">' + esc(nx.n || nx.p) + '</button>' : '<span>' + esc(t('in_none')) + '</span>') + '</p>'; }
    return h + '</section>';
  }
  function inDeal(id) { /* open one deal on Home: "Show everything" on, the deal expanded, scrolled into view */
    try { localStorage.setItem('j8:tdall', '1'); } catch (e) {} S.open['d:' + id] = true; if (S.sp !== 'home') go('home'); else render(true);
    var b = sr.querySelector('[data-x="dexp"][data-id="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]'); if (b) { try { b.scrollIntoView({ block: 'center' }); b.focus({ preventScroll: true }); } catch (e) {} }
  }
  function vHome() {
    pull();
    var L = deck(), first = L[0], none = !on() && !aps().length, n = none ? -1 : needCount(), x = X(), sc = x ? safe(function () { return x.score(); }, null) : null;
    var d = new Date(), dt = ''; try { dt = d.toLocaleDateString(lang() === 'he' ? 'he-IL' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Jerusalem' }); } catch (e) {}
    var h = heroBlock(n, dt) + restBand();
    var top = todayBlock(), main = aqCard() + vPort() + (restHide() ? '' : vDeals()); /* 17.2: the projects board leads Home; 17.3: one J8 question above it */
    top += '<section class="blk first"><h2 class="hh">' + esc(lang() === 'he' ? 'הצעד שלך' : 'Your one step') + (L.length ? ' <span class="cn">1 ' + esc(t('of')) + ' ' + L.length + '</span>' : '') + '</h2>';
    if (!first) {
      if (none) top += failed() ? '<button type="button" class="fail" data-x="retry">' + esc(t('fail')) + '</button>' : '<div class="skel" aria-label="' + esc(t('loading')) + '"></div>';
      else top += '<div class="clear"><img class="eight" src="brand/j8nix-mark-8-2026-11-17.svg" alt=""><p class="big">' + esc(t('clearT')) + '</p><p>' + esc(t('clearP')) + '</p>'
        + (Object.keys(S.held).length ? '<div class="sub" style="justify-content:center"><button type="button" class="lnk" data-x="unhold">' + esc(t('heldBack')) + ' (' + Object.keys(S.held).length + ')</button></div>' : '') + '</div>';
    } else top += '<div class="deck">' + cardHtml(first, false, L.length) + '</div>';
    top += '</section>';
    if (L.length > 1) main += '<section class="blk also"><h2 class="hh">' + esc(t('alsoW')) + ' <span class="cn">' + (L.length - 1) + '</span></h2><div class="lst">' + L.slice(1, 5).map(function (c) {
      return '<button type="button" class="li" data-x="sp" data-id="queue"><span class="lid o" aria-hidden="true"></span><span class="lit"><b dir="auto">' + esc(cardTitle(c)) + '</b><small>' + kindChip(c).replace(/<[^>]+>/g, '') + '</small></span>' + chev() + '</button>'; }).join('')
      + '</div><div class="sub"><button type="button" class="lnk" data-x="sp" data-id="queue">' + esc(t('seeAll')) + ' (' + (L.length - 1) + ')</button></div></section>';
    main += vFollow(5);
    main += vApr();
    var side = (none ? '' : '<section class="blk glance"><h2 class="hh">' + esc(t('glanceW')) + '</h2><p class="glx"><span><b>' + (sc ? sc.sent : 0) + '</b> ' + esc(t('sentW')) + '</span><span><b>' + (sc ? sc.rep : 0) + '</b> ' + esc((sc && sc.rep === 1) ? t('repW1') : t('repW')) + '</span><span>' + esc(t('d7')) + '</span></p>' + stallLine() + pulse() + '</section>') + askEntry();
    var all = tdAll(), he = lang() === 'he';
    return '<h1 class="sr">' + esc(t('home')) + '</h1>' + insights() + top + '<div class="tdt"><button type="button" class="lnk" data-x="tdall" aria-expanded="' + all + '">' + esc(all ? (he ? 'הסתר את השאר' : 'Hide the rest') : (he ? 'הצג הכול' : 'Show everything')) + '</button></div>'
      + (all ? h + '<div class="hm"><div class="hmain">' + main + '</div><aside class="hside" aria-label="' + esc(t('glanceW')) + '">' + side + '</aside></div>' : '');
  }
  function vMore() {
    var j = J(), RT = rtnList(), bad = RT.map(function (r) { return agState(r); }).filter(function (s) { return s.bad; }).length, M = safe(function () { return j.inbox.list(30); }, []) || [], c = S.ask ? askCounts() : null; askLoad();
    var lastM = M.length ? pd(M[0].created_at || M[0].at) : NaN; M.forEach(function (m) { var v = pd(m.created_at || m.at); if (!isNaN(v) && (isNaN(lastM) || v > lastM)) lastM = v; });
    var row = function (x, id, icn, ttl, sub, st, cls) { return '<button type="button" class="mi' + (cls ? ' ' + cls : '') + '" data-x="' + x + '" data-id="' + id + '"><span class="mic" aria-hidden="true">' + ico(icn) + '</span><span class="lit"><b>' + esc(ttl) + '</b><small>' + esc(sub) + '</small></span>' + (st ? '<span class="mst">' + st + '</span>' : '') + chev() + '</button>'; };
    return '<h1 class="sr">' + esc(t('more')) + '</h1><p class="lead">' + esc(t('moreSub')) + '</p><div class="mlist">'
      + row('sp', 'talk', IC.chat, t('m_talk'), t('m_talkP'), isNaN(lastM) ? '' : esc(fill(t('m_talkN'), ago(lastM))))
      + row('sp', 'agents', IC.work, t('m_agents'), t('m_agentsP'), RT.length ? (bad ? '<span class="bad">' + esc(bad === 1 ? t('m_agBad1') : fill(t('m_agBad'), bad)) + '</span>' : esc(t('m_agOk'))) : '')
      + row('sp', 'asks', IC.ask, t('m_asks'), t('m_asksP'), c ? esc(t('asksOpenN').replace('{n}', c.o)) : '')
      + row('sp', 'set', IC.cog, t('m_set'), t('m_setP'), '')
      + row('ui4', '', IC.nw, t('m_new'), t('m_newP'), '') + row('ui2', '', IC.old, t('m_old'), t('m_oldP'), '', 'quiet') + '</div>';
  }
  function busyTyping() { var a = sr && sr.activeElement; return !!(a && /^(TEXTAREA|INPUT)$/.test(a.tagName)); }
  var lastHtml = '', navKey = '', freshT = 0, ptrDown = false; /* 17.6.2 (Dave, 1 Dec 2026: tasks flicker, Send needs two clicks) */
  function render(force) {
    if (!W) return;
    if (!force && (busyTyping() || ptrDown)) { pend = true; return; }
    pend = false;
    var y = window.scrollY;
    W.setAttribute('data-sp', S.sp); W.setAttribute('dir', lang() === 'he' ? 'rtl' : 'ltr'); W.setAttribute('lang', lang());
    if (gReady() && (needStart() || GS.fin)) { /* the guided start replaces the card file until it is finished or skipped */
      W.setAttribute('data-sp', 'start'); if (!GS.start) { GS.start = true; GS.step = 0; idleArm(); }
      lastHtml = ''; C.innerHTML = '<header class="top"><div class="topin"><span class="lock"><img class="mk" src="brand/j8nix-mark-8-2026-11-17.svg" alt="" width="14" height="28"><b>J8NIX</b></span></div></header><main class="pg gsf" id="j2main" tabindex="-1"><div class="in">' + vStart() + '</div></main>'; window.scrollTo(0, y); return;
    }
    var body = S.sp === 'home' || S.sp === 'today' ? vHome() : S.sp === 'more' ? vMore() : S.sp === 'asks' ? vAsks() : S.sp === 'status' || S.sp === 'pboard' ? vPBoard() : S.sp === 'pall' ? vPAll() : S.sp === 'pj' ? vPj() : S.sp === 'depts' ? vDepts() : S.sp === 'dp' ? vDp() : S.sp === 'tasks' ? vTasks() : S.sp === 'tk' ? vTk() : S.sp === 'time' ? vTime() : S.sp === 'queue' ? vQueue() : S.sp === 'eng' ? vEng() : S.sp === 'score' ? vScore() : S.sp === 'talk' ? vTalk() : S.sp === 'agents' ? vAgents() : S.sp === 'set' ? vSet() : vHome();
    var fae = sr.activeElement, fk = fae && fae.getAttribute ? fae.getAttribute('data-fk') : null; /* 15.12: a re-render keeps focus on the same timeline mark */
    W.setAttribute('data-dest', destOf(S.sp));
    var nk = S.sp + '|' + (S.sp === 'tk' ? S.tk : S.sp === 'pj' ? S.pj : S.sp === 'dp' ? S.dp : '');
    if (nk !== navKey) { navKey = nk; W.setAttribute('data-fresh', ''); clearTimeout(freshT); freshT = setTimeout(function () { W.removeAttribute('data-fresh'); }, 700); }
    var html = topBar() + '<main class="pg" id="j2main" tabindex="-1"><div class="in">' + subSwitch() + (GS.tour > -1 ? tourSlip() : S.sp === 'status' || S.sp === 'asks' || S.sp === 'more' || S.sp === 'pall' || S.sp === 'pboard' || S.sp === 'pj' || S.sp === 'tasks' || S.sp === 'tk' || S.sp === 'depts' || S.sp === 'dp' ? '' : hintBar(S.sp === 'home' ? 'today' : S.sp)) + (S.sp === 'score' ? goalLine() : '') + body + '</div></main>' + tabs(); if (html !== lastHtml) { lastHtml = html; C.innerHTML = html; } /* the toast sits outside C, so a data refresh never wipes an Undo */
    window.scrollTo(0, y);
    tlTabStop(); if (fk) { var fe = sr.querySelector('[data-fk="' + fk.replace(/["\\]/g, '') + '"]'); if (fe) { fe.tabIndex = 0; [].forEach.call(sr.querySelectorAll('.tlls [data-x="tpick"]'), function (b) { if (b !== fe) b.tabIndex = -1; }); try { fe.focus({ preventScroll: true }); } catch (e) {} } }
    if (S.edit) { var ta = sr.getElementById('j2ed'); if (ta && force === 'edit') { ta.focus(); } }
    if ((S.sp === 'pall' || S.sp === 'pboard') && String(S.pq || '').trim()) pqApply(); /* 16.3: a redraw mid-search keeps the search applied */
    if (S.fa && (S.sp === 'home' || S.sp === 'today')) faCheck();
  }
  function soon() { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; render(false); }); }
  function go(sp) { if (sp === 'today') sp = 'home'; if (sp === 'status') sp = 'pboard'; if (sp === 'pall' || sp === 'pboard' || sp === 'time' || sp === 'tasks') { LAST.plan = sp; try { localStorage.setItem('j8:p3', sp); } catch (e) {} } if (sp === 'score' || sp === 'eng') { LAST.results = sp; try { localStorage.setItem('j8:r3', sp); } catch (e) {} } S.sp = sp; S.edit = null; render(true); window.scrollTo(0, 0); var m = sr.getElementById('j2main'); if (m) try { m.focus({ preventScroll: true }); } catch (e) {} }
  function say(msg, undo, why) {
    undoFn = undo || null; var el = sr.getElementById('j2t'); if (!el) return;
    el.setAttribute('dir', lang() === 'he' ? 'rtl' : 'ltr'); el.innerHTML = '<span dir="' + (lang() === 'he' ? 'rtl' : 'ltr') + '">' + esc(msg) + '</span>' + (undo ? '<button type="button" data-x="undo">' + esc(t('undo')) + '</button>' : '')
      + (why ? '<div class="why" role="group" aria-label="' + esc(t('why')) + '"><em>' + esc(t('why')) + '</em>' + KR.map(function (c) { return '<button type="button" data-x="kwhy" data-id="' + esc(why) + '" data-w="' + c + '">' + esc(t('kr_' + c)) + '</button>'; }).join('') + '</div>' : ''); /* 16.2: one tap says why it was stopped */
    el.classList.toggle('wy', !!why);
    el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { var e2 = sr.getElementById('j2t'); if (e2) e2.classList.remove('on'); undoFn = null; }, why ? 12000 : 6000);
  }
  function fail(e) { render(true); say(t('couldnt') + (e && (e.message || e.code) ? ' (' + cut(e.message || e.code, 60) + ')' : '')); }
  /* the top card leaves in the direction of the decision, then the deck re-renders */
  function leave(id, how, then) {
    var el = sr.querySelector('[data-card="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]');
    tone(how);
    if (el && (S.sp === 'home' || S.sp === 'today')) { el.classList.add('x-' + how); setTimeout(then, 190); } else then();
  }

  /* 15.8: deal writes go through J8.deals.set (version-checked, RLS member+); every change has Undo */
  function dealAct(x, id, el) {
    var j = J(), d = dealById(id); if (!j || !j.deals || !d) return;
    if (x === 'dstage') {
      var w = el.getAttribute('data-w') || '', was = d.stage; if (w === was || (DSTG.indexOf(w) < 0 && w !== 'lost')) return;
      if (w === 'lost') { var lk = 'dl-' + id; if (!armed(lk)) { arm(lk); return; } delete S.arm[lk]; }
      el.disabled = true; tone(w === 'lost' ? 'stop' : 'go');
      j.deals.set(id, { stage: w }).then(function () { if (w === 'lost') S.open['d:' + id] = false; render(true); say(t('stageSet').replace('{n}', t('d_' + w)), function () { j.deals.set(id, { stage: was }).then(function () { render(true); say(t('stageSet').replace('{n}', t('d_' + was))); }, fail); }); }, fail); return;
    }
    if (x === 'dproof') {
      var k = el.getAttribute('data-w') || '', P = dProof(d), prev = JSON.parse(JSON.stringify(Array.isArray(d.proof) ? d.proof : P)), on1 = false;
      if (PF.indexOf(k) < 0) return;
      var nx = P.map(function (p) { var c = { key: p.key, done: !!p.done, link: p.link || null }; if (p.key === k) { c.done = !c.done; on1 = c.done; } return c; });
      el.disabled = true; tone(on1 ? 'done' : 'hold');
      j.deals.set(id, { proof: nx }).then(function () { render(true); var b2 = sr.querySelector('[data-x="dproof"][data-id="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"][data-w="' + k + '"]'); if (b2) b2.focus();
        say(t(on1 ? 'proofOn' : 'proofOff').replace('{n}', t('pf_' + k)), function () { j.deals.set(id, { proof: prev }).then(function () { render(true); }, fail); }); }, fail); return;
    }
    if (x === 'dsave') {
      var E = S.dEd; if (!E || E.id !== id) return; var st = String(E.step || '').replace(/\s+/g, ' ').trim().slice(0, 200), due = E.due ? fromIL(E.due) : null;
      if (!st) { say(t('needStep')); var si = sr.querySelector('input[data-dl="step"]'); if (si) si.focus(); return; }
      var bad = PF.filter(function (q) { var v = String(E['lk_' + q] || '').trim(); return v && !link(v); });
      if (bad.length) { say(t('linkBad')); var li = sr.querySelector('input[data-dl="lk_' + bad[0] + '"]'); if (li) li.focus(); return; }
      var keep = st === dStep(d) ? d.next_step : st, pv = { next_step: d.next_step == null ? null : d.next_step, next_due_at: d.next_due_at == null ? null : d.next_due_at, proof: JSON.parse(JSON.stringify(Array.isArray(d.proof) ? d.proof : dProof(d))) };
      var npf = dProof(d).map(function (p) { return { key: p.key, done: !!p.done, link: link(String(E['lk_' + p.key] || '').trim()) || null }; });
      el.disabled = true; tone('go');
      j.deals.set(id, { next_step: keep, next_due_at: due, proof: npf }).then(function () { S.dEd = null; render(true); say(t('stepSaved'), function () { j.deals.set(id, pv).then(function () { render(true); }, fail); }); }, function (e) { el.disabled = false; fail(e); });
    }
  }

  /* 16.5: Keep paused / Resume / Pause this lane, each with Undo (back to the state it was in) */
  function laneAct(ln, w, el) {
    var j = J(); if (!j || !j.laneDecide || !on()) { say(t('notConn')); return; }
    var p = lpMap()[ln], was = p ? p.status : '';
    var back = was === 'paused' || was === 'kept' ? 'pause' : 'resume';
    var done = function () { S.lpAt = 0; S.laneAt = {}; pullLP(); render(true); };
    el.disabled = true; tone('go');
    j.laneDecide(ln, w).then(function () {
      done(); say(t(w === 'keep' ? 'lnKeptT' : w === 'resume' ? 'lnResT' : 'lnPauseT'), function () {
        j.laneDecide(ln, back).then(function (st) { if (was === 'kept' && st === 'paused') return j.laneDecide(ln, 'keep'); }).then(function () { done(); say(t('lnBack')); }, fail); });
    }, function (e) { el.disabled = false; fail(e); });
  }
  /* ---------- actions ---------- */
  function act(x, el) {
    var id = el.getAttribute('data-id') || '', j = J(), X8 = X();
    if (x !== 'sp' && x !== 'rmore' && x !== 'full') rage(el);
    if (gAct(x, el)) return;
    if (x === 'dest') { if (GS.tour > -1) { GS.tour = -1; var g3 = gLoad(); if (g3) { g3.tour = 'ended'; gSave(); } } go(spOf(id)); return; }
    if (x === 'skip') { var mm = sr.getElementById('j2main'); if (mm) try { mm.focus(); } catch (e) {} return; }
    if (/^(tk|fx)/.test(x) && tkAct(x, id, el)) return; /* 17.0 tasks */
    if (/^aq/.test(x) && aqAct(x, id, el)) return; /* 17.3 J8 asks */
    if (/^dk/.test(x) && dkAct(x, id, el)) return; /* 17.6 departments */
    if (x === 'insx') { S.open['in:' + id] = !S.open['in:' + id]; render(true); var ib = sr.querySelector('[data-x="insx"][data-id="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]'); if (ib) ib.focus(); return; } /* 17.6.6 */
    if (x === 'insd') { inDeal(id); return; } /* 17.6.6 */
    if (x === 'hbx') { S.hbOpen = S.hbOpen || {}; S.hbOpen[id] = !S.hbOpen[id]; render(true); return; } /* 17.2 */
    if (x === 'pjopen' || x === 'pj') { if (!id) return; S.pj = id; go('pj'); return; }
    if (x === 'pf') { S.pf = id === 'need' || PST.indexOf(id) > -1 ? id : 'all'; try { localStorage.setItem('j8:pf', S.pf); } catch (e) {} if (el.getAttribute('data-w') === 'go') { go(LAST.plan === 'pboard' ? 'pboard' : 'pall'); return; } render(true); var pc = sr.querySelector('[data-x="pf"][aria-pressed="true"]'); if (pc) pc.focus(); return; }
    if (x === 'pgt') { S.open['pg:' + id] = !pGroupOpen(id); render(true); var pg = sr.querySelector('[data-x="pgt"][data-id="' + id + '"]'); if (pg) pg.focus(); return; }
    if (x === 'rest') { var rm = REST_M.indexOf(id) > -1 ? id : 'shabbat'; try { localStorage.setItem('j8:rest', rm); } catch (e) {} S.restShow = false; var jj = J(); if (jj && jj.prefs && on()) jj.prefs.set({ rest: rm }).catch(function () {}); render(true); return; }
    if (x === 'restshow') { S.restShow = !S.restShow; render(true); return; }
    if (x === 'look') { try { localStorage.setItem('j8:look', id === 'dark' || id === 'auto' ? id : 'light'); } catch (e) {} paint(); render(true); return; }
    if (x === 'ui2') { location.href = './?ui=2'; return; }
    if (x === 'ui4') { try { localStorage.setItem('j8:ui', '4'); } catch (e) {} location.href = './?ui=4'; return; } /* 17.6.7: J8NIX 18 preview */
    if (x === 'sp') { if (GS.tour > -1) { GS.tour = -1; var gg = gLoad(); if (gg) { gg.tour = 'ended'; gSave(); } } go(id); return; }
    if (x === 'lane') { laneAct(id, el.getAttribute('data-w'), el); return; }
    if (x === 'kwhy') { var kw = el.getAttribute('data-w'), ku2 = undoFn; [].forEach.call(sr.querySelectorAll('#j2t .why button'), function (b) { b.disabled = true; });
      J().approvals.reason(id, kw).then(function () { say(t('noted').replace('{n}', t('kr_' + kw)), ku2); }, fail); return; }
    if (x === 'undo') { if (undoFn) { struggle(S.sp, 'undo'); var f = undoFn; undoFn = null; var te = sr.getElementById('j2t'); if (te) te.classList.remove('on'); f(); } return; }
    if (x === 'hold') { if (S.fa && String(id) === String(S.fa)) faClear(); leave(id, 'hold', function () { S.held[id] = 1; render(true); say(t('heldT2'), function () { delete S.held[id]; render(true); }); }); return; }
    if (x === 'unhold') { S.held = {}; render(true); return; }
    if (x === 'cmt') { S.cmt = S.cmt === id || !id ? null : id; render(true); var cm = sr.getElementById('j8cm'); if (cm) cm.focus(); return; }
    if (x === 'cmt-send') { var ct = sr.getElementById('j8cm'), cv = String(ct && ct.value || '').trim(); if (!cv) { if (ct) ct.focus(); return; }
      var ca = aps().filter(function (a) { return a.id === id; })[0] || {}; el.disabled = true;
      J().inbox.send(ca.project_id || 'p-general', 'About ' + (ca.kind || 'item') + ' ' + id + ' (' + whoOf(ca) + '): ' + cv, undefined, id).then(function () { S.cmt = null; render(true); say(lang() === 'he' ? 'נשלח ל-J8NIX' : 'Sent to J8NIX'); }, function () { el.disabled = false; say(t('fail')); });
      return; }
    if (x === 'tdall') { try { localStorage.setItem('j8:tdall', tdAll() ? '0' : '1'); } catch (e) {} render(true); return; }
    if (x === 'tz') { S.tz = id === '2m' ? '2m' : '2w'; S.tOff = 0; try { localStorage.setItem('j8:tz', S.tz); } catch (e) {} render(true); return; }
    if (x === 'tsh') { var hs = S.tz === '2m' ? 30 : 7; S.tOff = +id === 0 ? 0 : S.tOff + (+id > 0 ? hs : -hs); render(true); if (+id === 0) { var tb = sr.querySelector('[data-x="tsh"][data-id="1"]'); if (tb) tb.focus(); } return; }
    if (x === 'tpick') { var cx = el.classList.contains('tlcx'); S.tSel = S.tSel === id ? '' : id; render(true); if (cx) { var mk = sr.querySelector('[data-fk="t:' + id.replace(/["\\]/g, '') + '"]'); if (mk) { mk.tabIndex = 0; try { mk.focus({ preventScroll: true }); } catch (e) {} } } return; } /* × hands focus back to the mark it came from */
    if (x === 'win') { S.win = id === '7d' ? '7d' : '30d'; try { localStorage.setItem('j8:win', S.win); } catch (e) {} render(true); return; }
    if (x === 'gateretry') { S.gateAt = 0; S.gateFresh = true; S.gateErr = false; render(true); return; }
    if (x === 'gexp') { S.open['g:' + id] = !S.open['g:' + id]; render(true); var gx = sr.querySelector('[data-x="gexp"][data-id="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]'); if (gx) gx.focus(); return; }
    if (x === 'dexp') { S.open['d:' + id] = !S.open['d:' + id]; if (!S.open['d:' + id] && S.dEd && S.dEd.id === id) S.dEd = null; render(true); var dx = sr.querySelector('[data-x="dexp"][data-id="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]'); if (dx) dx.focus(); return; }
    if (x === 'dedit') { var de = dealById(id); if (!de) return; S.dEd = { id: id, step: dStep(de), due: toIL(pd(de.next_due_at)) }; dProof(de).forEach(function (p) { S.dEd['lk_' + p.key] = p.link || ''; }); render(true); var di = sr.querySelector('input[data-dl="step"]'); if (di) di.focus(); return; }
    if (x === 'dcancel') { S.dEd = null; render(true); return; }
    if (x === 'fexp') { S.open['f:' + id] = !S.open['f:' + id]; render(true); var fx = sr.querySelector('[data-x="fexp"][data-id="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]'); if (fx) fx.focus(); return; }
    if (x === 'fu') { fuAct(id, el.getAttribute('data-w'), el); return; }
    if (x === 'aexp') { S.open['apr:' + id] = !S.open['apr:' + id]; render(true); var ax = sr.querySelector('[data-x="aexp"][data-id="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]'); if (ax) ax.focus(); return; }
    if (x === 'apr') { aprAct(id, el.getAttribute('data-w'), el); return; }
    if (x === 'dsave' || x === 'dstage' || x === 'dproof') { dealAct(x, id, el); return; }
    if (x === 'funretry') { S.funAt = 0; S.funErr = false; render(true); return; }
    if (x === 'askretry') { S.askAt = 0; S.askErr = false; askLoad(true); render(true); return; }
    if (x === 'askf') { S.askF = id; render(true); var af = sr.querySelector('[data-x="askf"][aria-pressed="true"]'); if (af) af.focus(); return; }
    if (x === 'askset') { askAct(id, el.getAttribute('data-w')); return; }
    if (x === 'full') { S.full[id] = 1; render(true); return; }
    if (x === 'aexp') { S.open['a:' + id] = !S.open['a:' + id]; render(true); var bx = sr.querySelector('[data-x="aexp"][data-id="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]'); if (bx) bx.focus(); return; }
    if (x === 'prob') { S.prob = id === 'bad'; S.rcN = 30; render(true); return; }
    if (x === 'rcf') { S.rf = RFS.indexOf(id) > -1 ? id : 'all'; S.rcN = 30; render(true); var fb = sr.querySelector('[data-x="rcf"][data-id="' + S.rf + '"]'); if (fb) fb.focus(); return; }
    if (x === 'rmore') { S.rcN = (S.rcN || 30) + 30; render(true); return; }
    if (x === 'pick') { S.pick[id] = el.getAttribute('data-w') || ''; tone('hold'); render(true); var pb = sr.querySelector('[data-x="pick"][data-id="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"][aria-pressed="true"]'); if (pb) pb.focus(); return; }
    if (x === 'bprev') { S.bprev = id; render(true); return; }
    if (x === 'ed') { var ea = apById(id); S.edit = id; S.editTx = ea ? textOf(ea) : ''; render('edit'); return; }
    if (x === 'ed-x') { S.edit = null; render(true); return; }
    if (x === 'lang') { try { localStorage.setItem('j8-lang', JSON.stringify(id === 'he' ? 'he' : 'en')); } catch (e) {} document.documentElement.lang = id === 'he' ? 'he' : 'en'; document.documentElement.dir = id === 'he' ? 'rtl' : 'ltr'; var tl = sr.getElementById('j2t'); if (tl) tl.classList.remove('on'); undoFn = null; render(true); return; }
    if (x === 'snd') { try { localStorage.setItem('j8:sound', id === 'off' ? 'off' : 'on'); } catch (e) {} render(true); if (id === 'on') tone('go'); return; }
    if (x === 'retry') { if (!j) { location.reload(); return; } var st0 = safe(function () { return j.status(); }, {}) || {}; (st0.org ? j.reload() : j.connect()).then(function () { render(true); }, function () { render(true); }); return; }
    if (x === 'refresh') { if (j && j.reload) j.reload().then(function () { say(t('fresh')); render(true); }, function () { say(t('offline')); }); S.rankAt = 0; S.lintAt = 0; S.gateAt = 0; S.gateFresh = true; return; }
    if (x === 'signout') { if (j) j.auth.signOut().catch(function () {}); return; }
    if (x === 'copyopen') {
      var ra = apById(id); if (!ra) return; var rt = textOf(ra), rl = link(ra.link);
      if (rt) { try { navigator.clipboard.writeText(rt).catch(function () {}); } catch (e) {} }
      if (rl) { try { window.open(rl, '_blank', 'noopener,noreferrer'); } catch (e) {} }
      tone('go'); say(rt ? t('copied') : t('opened')); return;
    }
    if (!j || !on()) { say(t('notConn')); return; }
    if (x === 'say') {
      var v = String(S.talk || '').trim(); if (!v) return; el.disabled = true;
      j.inbox.send('p-general', v).then(function () { S.talk = ''; var a = sr.activeElement; if (a && a.blur) a.blur(); tone('go'); render(true); say(t('sentJ8')); }, function (e) { el.disabled = false; fail(e); }); return;
    }
    if (x === 'go') {
      var a1 = apById(id); if (!a1) return;
      if (lintOf(a1).hard) { var hk = 'hb-' + id; if (!armed(hk)) { arm(hk); return; } delete S.arm[hk]; }
      el.disabled = true;
      leave(id, 'go', function () {
        j.approvals.approve(id).then(function () { S.gone[id] = 1; render(true); say(t('approved') + ' ' + senderTx(), function () { j.approvals.undo(id).then(function () { delete S.gone[id]; render(true); say(t('back')); }, fail); }); }, fail);
      }); return;
    }
    if (x === 'dgo') {
      var d1 = apById(id); if (!d1 || !j.approvals.choose) return; var dk2 = dPick(d1), dn = (dOpts(d1).filter(function (o) { return o.key === dk2; })[0] || {}).name; if (!dk2) return;
      el.disabled = true;
      leave(id, 'go', function () {
        j.approvals.choose(id, dk2).then(function () { S.gone[id] = 1; delete S.pick[id]; render(true); say(fill(t('chose'), dn), function () { j.approvals.choose(id, null).then(function () { delete S.gone[id]; S.pick[id] = dk2; render(true); say(t('back')); }, fail); }); }, fail);
      }); return;
    }
    if (x === 'stop' || x === 'kill') {
      var sk = (x === 'stop' ? 'st-' : 'kl-') + id; if (!armed(sk)) { arm(sk); return; } delete S.arm[sk]; el.disabled = true;
      leave(id, 'stop', function () {
        var kd = (apById(id) || {}).kind === 'design';
        var ku = function () { j.approvals.undo(id).then(function () { delete S.gone[id]; render(true); say(t('back')); }, fail); };
        j.approvals.kill(id).then(function () { S.gone[id] = 1; render(true); say(t(kd ? 'noneT' : 'stopped'), ku, kd || !j.approvals.reason ? null : id); }, fail); /* 16.2: the toast asks why (r-1125-02) */
      }); return;
    }
    if (x === 'ed-save') {
      var tx = String(S.editTx || '').trim(); if (!tx) return;
      var ea2 = apById(id); if (ea2 && lintOf(ea2).hard) { var ek = 'hb-' + id; if (!armed(ek)) { S.arm[ek] = Date.now(); el.textContent = t('hardAgain'); el.classList.add('arm'); return; } delete S.arm[ek]; }
      el.disabled = true;
      j.approvals.edit(id, tx).then(function () { S.edit = null; S.gone[id] = 1; tone('go'); render(true); say(t('approved'), function () { j.approvals.undo(id).then(function () { delete S.gone[id]; render(true); say(t('back')); }, fail); }); }, function (e) { el.disabled = false; fail(e); }); return;
    }
    if (x === 'batch-go') {
      if (S.busy) return; var bb = safe(function () { return X8.batches().filter(function (b) { return b.k === id; })[0]; }, null); if (!bb) return;
      var ids = bb.L.map(function (a) { return a.id; }), okIds = [], bad = 0; S.busy = true; el.disabled = true;
      leave('b:' + id, 'go', function () {
        ids.reduce(function (p, aid) { return p.then(function () { return j.approvals.approve(aid).then(function () { okIds.push(aid); }, function () { bad++; }); }); }, Promise.resolve()).then(function () {
          S.busy = false; S.bprev = null; render(true);
          say(t('approvedN') + ' ' + okIds.length + (bad ? ' · ' + bad + ' ' + t('failedW') : ''), okIds.length ? function () { okIds.reduce(function (p, aid) { return p.then(function () { return j.approvals.undo(aid).catch(function () {}); }); }, Promise.resolve()).then(function () { render(true); say(t('back')); }); } : null);
        });
      }); return;
    }
    if (x === 'oc') {
      var w = el.getAttribute('data-w'), oa = apById(id); if (!oa || !OUTW.en[w]) return; var cur = outcomeOf(oa); el.disabled = true; tone('done');
      var op = cur === w ? j.approvals.reply(id, 'clear') : w === 'replied' && oa.outcome ? j.approvals.reply(id, 'clear').then(function () { return j.approvals.reply(id, 'replied'); }) : j.approvals.reply(id, w);
      op.then(function () { render(true); say(t('saved') + ': ' + ow(w)); }, function (e) { el.disabled = false; fail(e); }); return;
    }
    if (x === 'handsent') {
      var hs = 'hs-' + id; if (!armed(hs)) { arm(hs); return; } delete S.arm[hs]; el.disabled = true; /* 17.6.4: kept as two taps: marking sent by hand has no undo */
      leave('h:' + id, 'go', function () { j.approvals.handSent(id).then(function () { render(true); say(t('sentBy')); }, fail); }); return;
    }
    if (x === 'done') {
      el.disabled = true; /* 17.6.4 (Dave, 2 Dec 2026: J8NIX slows him down): one tap, Undo stays in the toast */
      leave(id, 'done', function () { j.tasks.done(id).then(function () { S.gone[id] = 1; render(true); say(t('doneT'), function () { j.tasks.undo(id).then(function () { delete S.gone[id]; render(true); say(t('back')); }, fail); }); }, fail); }); return;
    }
    if (x === 'capm') {
      var cur = safe(function () { return Number(J().raw('control').main.caps.email); }, NaN); if (!isFinite(cur)) cur = 10;
      var nx = Math.max(0, Math.min(50, cur + Number(el.getAttribute('data-id') || 0)));
      J().control.setCap('email', nx).then(function () { tone('go'); render(true); say(t('capMail') + ': ' + nx); }, fail); return;
    }
    if (x === 'pause' || x === 'resume') {
      if (!armed(x)) { arm(x); return; } delete S.arm[x]; el.disabled = true;
      j.control.setPaused(x === 'pause').then(function () { tone(x === 'pause' ? 'stop' : 'go'); render(true); say(x === 'pause' ? t('paused') : t('resumed')); }, fail); return;
    }
    if (x === 'rsw') {
      var rr = rtnList().filter(function (r) { return String(r.id) === id; })[0]; if (!rr || !rr.switchable || !j.routines) return;
      if (S.swBusy) return; var nv = rr.enabled === false; el.disabled = true; S.swBusy = true; tone(nv ? 'go' : 'stop');
      j.routines.set(id, nv).then(function () { S.swBusy = false; render(true); var b2 = sr.querySelector('[data-x="rsw"][data-id="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]'); if (b2) b2.focus();
        say(t(nv ? 'isOn' : 'isOff').replace('{n}', rr.name || id), function () { j.routines.set(id, !nv).then(function () { render(true); say(t(!nv ? 'isOn' : 'isOff').replace('{n}', rr.name || id)); }, fail); }); }, function (e) { S.swBusy = false; fail(e); }); return;
    }
    if (x === 'apl') {
      var aw = el.getAttribute('data-w'), at = apById(id); if (!at || !APW[aw]) return;
      if (aw === 'hold') { var ak = 'apl-' + id; if (!armed(ak)) { arm(ak); return; } delete S.arm[ak]; }
      if (!j.approvals.setAutopilot) return; el.disabled = true;
      j.approvals.setAutopilot(id, aw).then(function () { pullApr(true); render(true); say(t('saved')); }, fail); return;
    }
  }

  /* ---------- 15.4 Guide (backlog d-1125-05): a 3-step guided start, a 4-stop tour you launch yourself, a help slip on every space.
     Research + sources: j8/design/V20-NOTES.md (15.4). Progress per user: j8_members.prefs.guide through J8.prefs.set (own row only) with a
     local copy; skips and struggles go to j8_memory (kind fact, tags onboarding) once each, and the next hints adapt to them.
     Caps: at most one hint opens by itself per session, at most 3 times per space, never again after "Hide"; a hint folds to "?" once
     you have used that space. Settings → Guide replays any of it. ---------- */
  var GT = {
    en: { welcome: 'Welcome to J8NIX', wsub: '3 quick questions so J8 works your way. About a minute.', stepOf: 'Step {n} of 3', skipAll: 'Skip setup', skipStep: 'Skip this', next: 'Next', back: 'Back', finish: 'Finish',
      s1: 'Who you are', s2: 'Your goal', s3: 'Your channels', name: 'Your name', role: 'What you do', why1: 'So J8 writes like you and puts your work first.',
      r_founder: 'Founder', r_sales: 'Sales', r_ops: 'Operations', r_mkt: 'Marketing', r_other: 'Other',
      g_replies: 'More replies', g_calls: 'Book calls', g_paid: 'Get paid', g_time: 'Save my time', own: 'In your words (optional)', why2: 'J8 puts what moves this goal first, and Results tracks it.',
      c_email: 'Email', c_li: 'LinkedIn', c_wa: 'WhatsApp', c_ig: 'Instagram', c_phone: 'Phone', why3: 'Pick the ones you use. J8 only says connected when it really is.', setupNeeded: 'Picked · not set up yet', emailOk: 'Connected · sending works', emailBad: 'Connected · sending stopped, see Workers', emailNone: 'No send recorded yet',
      setT: 'You are set.', setP: 'J8 has your answers. Want a quick look around?', tourGo: 'Show me around · 1 minute', startW: 'Start working', askTeam: 'Ask the team to set up {c}',
      askMsg: 'Please set up {c} for J8NIX sending.', yourGoal: 'Your goal', yourCh: 'Channels', skipped: 'Skipped',
      stop: '{n} of 4', endTour: 'End tour', tourDone: 'Tour done. Tap ? on any space for help.',
      t1h: 'Today', t1: 'The next thing that needs you, one card at a time. Go sends it, Hold moves it back, Stop drops it.',
      t2h: 'To send', t2: 'Everything waiting, what is going out now, and who answered.',
      t3h: 'Income and Results', t3: 'Income: one number per line of work. Results: from draft to paid, with real counts only.',
      t4h: 'Chat, Workers and Settings', t4: 'Chat with J8 and the team, see every worker run, pause anything. This guide lives in Settings.',
      how: 'How it works', hide: 'Hide', help: 'Help', hWhat: 'What', hHow: 'How', hWhen: 'When', tip: 'Tip',
      guide: 'Guide', redo: 'Set up again', redoP: 'Who you are, your goal, your channels.', tourOnly: 'Show me around', tourP: 'Four short steps, about a minute.', hintsAgain: 'Show help lines again', hintsP: 'Brings back every help line you hid.',
      tipsOn: 'Help lines on screens', resetT: 'Help lines are back.', notSet: 'Not set yet', goalLine: 'Your goal: {g}', inW: 'in {w}' },
    he: { welcome: 'ברוך הבא ל-\u2060J8NIX', wsub: '3 שאלות קצרות כדי ש-J8 יעבוד בדרך שלך. בערך דקה.', stepOf: 'שלב {n} מתוך 3', skipAll: 'דלג על ההגדרה', skipStep: 'דלג על זה', next: 'הבא', back: 'חזרה', finish: 'סיום',
      s1: 'מי אתה', s2: 'המטרה שלך', s3: 'הערוצים שלך', name: 'השם שלך', role: 'מה אתה עושה', why1: 'כדי ש-J8 יכתוב כמוך וישים את העבודה שלך קודם.',
      r_founder: 'מייסד', r_sales: 'מכירות', r_ops: 'תפעול', r_mkt: 'שיווק', r_other: 'אחר',
      g_replies: 'יותר תשובות', g_calls: 'לקבוע שיחות', g_paid: 'לקבל תשלום', g_time: 'לחסוך לי זמן', own: 'במילים שלך (לא חובה)', why2: 'J8 ישים קודם את מה שמקדם את המטרה, והתוצאות יעקבו אחריה.',
      c_email: 'אימייל', c_li: 'לינקדאין', c_wa: 'וואטסאפ', c_ig: 'אינסטגרם', c_phone: 'טלפון', why3: 'בחר את מה שאתה משתמש בו. J8 יגיד "מחובר" רק כשזה באמת מחובר.', setupNeeded: 'נבחר · עוד לא הוגדר', emailOk: 'מחובר · השליחה עובדת', emailBad: 'מחובר · השליחה נעצרה, ראה עובדים', emailNone: 'עוד לא נרשמה שליחה',
      setT: 'הכול מוכן.', setP: 'J8 קיבל את התשובות שלך. רוצה סיור קצר?', tourGo: 'תראה לי · דקה', startW: 'להתחיל לעבוד', askTeam: 'לבקש מהצוות להגדיר: {c}',
      askMsg: 'בבקשה להגדיר את {c} לשליחה מ-J8NIX.', yourGoal: 'המטרה שלך', yourCh: 'ערוצים', skipped: 'דילגת',
      stop: '{n} מתוך 4', endTour: 'סיום הסיור', tourDone: 'הסיור הסתיים. הקש ? בכל מסך לעזרה.',
      t1h: 'היום', t1: 'הדבר הבא שמחכה לך, כרטיס אחד בכל פעם. "שלח" שולח, "אחר כך" מעביר לסוף, "עצור" מוריד.',
      t2h: 'לשליחה', t2: 'כל מה שמחכה, מה יוצא עכשיו ומי ענה.',
      t3h: 'הכנסה ותוצאות', t3: 'הכנסה: מספר אחד לכל תחום עבודה. תוצאות: מטיוטה ועד תשלום, רק מספרים אמיתיים.',
      t4h: 'הודעות, עובדים והגדרות', t4: 'לדבר עם J8 והצוות, לראות כל ריצה של סוכן, להשהות כל דבר. המדריך הזה נמצא בהגדרות.',
      how: 'איך זה עובד', hide: 'הסתר', help: 'עזרה', hWhat: 'מה', hHow: 'איך', hWhen: 'מתי', tip: 'טיפ',
      guide: 'מדריך', redo: 'להגדיר מחדש', redoP: 'מי אתה, המטרה, הערוצים.', tourOnly: 'תראה לי', tourP: 'ארבעה צעדים קצרים, בערך דקה.', hintsAgain: 'להחזיר את שורות העזרה', hintsP: 'מחזיר כל שורת עזרה שהסתרת.',
      tipsOn: 'שורות עזרה במסכים', resetT: 'שורות העזרה חזרו.', notSet: 'עוד לא הוגדר', goalLine: 'המטרה שלך: {g}', inW: 'ב-{w}' }
  };
  function gt(k) { var L = GT[lang()]; return L[k] != null ? L[k] : GT.en[k] != null ? GT.en[k] : k; }
  /* help slip per space: one phrase, then What / How (≤3 steps) / When, and a tip shown only where you struggled */
  var HELP = {
    en: {
      today: { one: 'The next decision, one card at a time.', what: 'Everything that needs you, money first.', how: ['Read the card.', 'Go sends it, Hold puts it at the back, Stop drops it.', 'Undo shows for 6 seconds at the top.'], when: 'Each morning, and when the Today tab shows a number.', tip: 'Not sure? Tap Hold. Nothing is sent and the card waits in Outbox.' },
      queue: { one: 'Everything waiting, going out and answered.', what: 'The full list behind Today.', how: ['Tap a row to open it.', 'Going out: Stop catches a send in time.', 'Did they answer? Mark Replied, Call, Won or Lost.'], when: 'When you want the whole picture or to log a reply.', tip: 'Mark answers here: it teaches J8 what works.' },
      eng: { one: 'One number per engine: replies.', what: 'Each line of work and how it moves.', how: ['The word says the state: waits for you, Moving or Quiet.', 'Tap a row for now, next and its steps.', 'Resting engines are folded at the bottom.'], when: 'Weekly, to see which engine to push.', tip: 'Quiet just means nothing went out in 7 days, not that it broke.' },
      score: { one: 'From draft to paid, real counts only.', what: 'Drafts made in the window and where they are now.', how: ['Pick 7 or 30 days.', 'Each step shows how many of the step before.', 'Money booked is at the bottom.'], when: 'Weekly, to check the goal.', tip: 'Small numbers show as "X of N" on purpose: a percent would look surer than it is.' },
      talk: { one: 'Message J8 and the team.', what: 'One thread with J8 and the team.', how: ['Write what you need in plain words.', 'Send.', 'The answer lands here at the next inbox run.'], when: 'Any time you want something done.', tip: 'One ask per message gets the fastest answer.' },
      agents: { one: 'Every agent, its last run, a switch.', what: 'The agents that work for you and what they did.', how: ['The top line says if anything failed.', 'The switch turns an agent off, with Undo.', 'What ran lists every run of the last 7 days.'], when: 'When something looks stuck.', tip: 'Problems only shows just the failed runs.' },
      set: { one: 'Pause, language, sound, this guide.', what: 'How J8NIX works for you.', how: ['Pause sending stops everything going out.', 'Autopilot decides per saved message.', 'Guide replays the setup, the tour and the help lines.'], when: 'When you need to stop sending or change a setting.', tip: 'Pause sending is the one big brake. It is always safe.' }
    },
    he: {
      today: { one: 'ההחלטה הבאה, כרטיס אחד בכל פעם.', what: 'כל מה שמחכה לך, כסף קודם.', how: ['קרא את הכרטיס.', '"שלח" שולח, "אחר כך" מעביר לסוף, "עצור" מוריד.', '"בטל" מופיע למעלה ל-6 שניות.'], when: 'כל בוקר, וכשעל לשונית "היום" יש מספר.', tip: 'לא בטוח? הקש "אחר כך". שום דבר לא נשלח והכרטיס מחכה ב"לשליחה".' },
      queue: { one: 'כל מה שמחכה, יוצא וענה.', what: 'הרשימה המלאה שמאחורי "היום".', how: ['הקש על שורה כדי לפתוח.', 'יוצא עכשיו: "עצור" תופס שליחה בזמן.', 'הם ענו? סמן ענו, שיחה, נסגר או לא רלוונטי.'], when: 'כשרוצים את התמונה המלאה או לרשום תשובה.', tip: 'סמן כאן תשובות: זה מלמד את J8 מה עובד.' },
      eng: { one: 'מספר אחד לכל מנוע: תשובות.', what: 'כל תחום עבודה ואיך הוא מתקדם.', how: ['המילה אומרת את המצב: מחכה לך, בתנועה או שקט.', 'הקש על שורה לראות עכשיו, הבא והשלבים.', 'מנועים במנוחה מקופלים למטה.'], when: 'פעם בשבוע, לבחור איזה מנוע לדחוף.', tip: '"שקט" רק אומר ששום דבר לא יצא 7 ימים, לא שמשהו נשבר.' },
      score: { one: 'מטיוטה ועד תשלום, רק מספרים אמיתיים.', what: 'טיוטות מהטווח ואיפה הן עכשיו.', how: ['בחר 7 או 30 ימים.', 'כל שלב מראה כמה מתוך השלב הקודם.', 'הכסף שנסגר מופיע למטה.'], when: 'פעם בשבוע, לבדוק את המטרה.', tip: 'מספרים קטנים מוצגים "X מתוך N" בכוונה: אחוז היה נראה בטוח יותר ממה שהוא.' },
      talk: { one: 'הודעה ל-J8 ולצוות.', what: 'שרשור אחד עם J8 והצוות.', how: ['כתוב מה צריך במילים פשוטות.', 'שלח.', 'התשובה מגיעה לכאן בריצת התיבה הבאה.'], when: 'בכל פעם שרוצים שמשהו ייעשה.', tip: 'בקשה אחת בכל הודעה מקבלת תשובה הכי מהר.' },
      agents: { one: 'כל סוכן, הריצה האחרונה, מתג.', what: 'הסוכנים שעובדים בשבילך ומה הם עשו.', how: ['השורה העליונה אומרת אם משהו נכשל.', 'המתג מכבה סוכן, ו"בטל" מחזיר אותו.', '"מה רץ" מציג כל ריצה ב-7 הימים האחרונים.'], when: 'כשמשהו נראה תקוע.', tip: '"רק בעיות" מציג רק ריצות שנכשלו.' },
      set: { one: 'השהיה, שפה, צליל, המדריך הזה.', what: 'איך J8NIX עובד בשבילך.', how: ['"השהה שליחה" עוצר כל מה שיוצא.', 'טייס אוטומטי לכל הודעה שמורה.', '"מדריך" מריץ שוב הגדרה, סיור ועזרה.'], when: 'כשצריך לעצור שליחה או לשנות הגדרה.', tip: '"השהה שליחה" הוא הבלם הגדול. זה תמיד בטוח.' }
    }
  };
  HELP.en.time = { one: 'Every project on real dates, today in the middle.', what: 'What went out, who answered and what is coming, per project.', how: ['A bar is messages sent that day; a dot on top is a reply.', 'A diamond is a dated step, a red triangle is late, the flag is the next one.', 'Tap a mark to read it. 2 weeks or 2 months; Earlier and Later move the dates.'], when: 'When you want to see how each project is moving.', tip: 'A lane with no marks has nothing dated yet: that is real, not a gap in the data.' };
  HELP.he.time = { one: 'כל פרויקט על תאריכים אמיתיים, היום באמצע.', what: 'מה יצא, מי ענה ומה מגיע, לכל פרויקט.', how: ['עמודה היא הודעות שנשלחו באותו יום; נקודה מעליה היא תשובה.', 'יהלום הוא צעד עם תאריך, משולש אדום הוא איחור, הדגל הוא הצעד הבא.', 'הקש על סימן כדי לקרוא אותו. שבועיים או חודשיים; "מוקדם יותר" ו"מאוחר יותר" מזיזים את התאריכים.'], when: 'כשרוצים לראות איך כל פרויקט מתקדם.', tip: 'נתיב בלי סימנים עוד אין בו תאריכים: זה אמיתי, לא חור בנתונים.' };
  function help(sp) { return (HELP[lang()] || HELP.en)[sp] || HELP.en[sp] || HELP.en.today; }
  var ROLES = ['founder', 'sales', 'ops', 'mkt', 'other'], GOALS = ['replies', 'calls', 'paid', 'time'], CHS = ['email', 'li', 'wa', 'ig', 'phone'];
  var TOUR = [{ sp: 'home', lift: ['home'], h: 't1h', p: 't1' }, { sp: 'queue', lift: ['queue'], h: 't2h', p: 't2' }, { sp: 'score', lift: ['results'], h: 't3h', p: 't3' }, { sp: 'more', lift: ['more'], h: 't4h', p: 't4' }];
  Object.assign(GT.en, { t1h: 'Home', t1: 'What needs you now, money first. The top card is the one decision: Go sends it, Hold moves it back, Stop drops it.', t2h: 'Outbox', t3h: 'Results', t3: 'Overall: from draft to paid, real counts only. By income line: one number per line of work.', t4h: 'More', t4: 'Chat with J8 and the team, see every worker run, your requests, and Settings. This guide lives in Settings.' });
  Object.assign(GT.he, { t1h: 'בית', t1: 'מה מחכה לך עכשיו, כסף קודם. הכרטיס העליון הוא ההחלטה האחת: "שלח" שולח, "אחר כך" מעביר לסוף, "עצור" מוריד.', t2h: 'תיבת יוצא', t3h: 'תוצאות', t3: 'סיכום: מטיוטה ועד תשלום, רק מספרים אמיתיים. לפי ערוץ הכנסה: מספר אחד לכל תחום עבודה.', t4h: 'עוד', t4: 'לדבר עם J8 והצוות, לראות כל ריצה של עובד, הבקשות שלך וההגדרות. המדריך הזה נמצא בהגדרות.' });
  var SPN = { home: 'today', time: 'time', today: 'today', queue: 'queue', eng: 'eng', score: 'score', talk: 'talk', agents: 'agents', set: 'set' };
  var GS = { g: null, uid: '', saveT: 0, autoShown: false, hintN: {}, step: 0, idleT: 0, idleK: '', tour: -1, start: false, fin: false, taps: [] };
  function uidOf() { var u = safe(function () { return J().auth.user(); }, null); return u && u.id ? String(u.id) : ''; }
  function gKey() { return 'j8:guide:' + GS.uid; }
  function gReady() { return on() && !!safe(function () { return J().orgs.current(); }, null) && !!uidOf(); }
  function gLoad() { /* the server copy wins; the local copy covers offline and a refused save */
    var uid = uidOf(); if (!uid) return null;
    if (GS.g && GS.uid === uid) return GS.g;
    GS.uid = uid; GS.start = false; GS.fin = false; GS.step = 0; GS.tour = -1; var srv = safe(function () { return J().prefs.get().guide; }, null), loc = null;
    try { loc = JSON.parse(localStorage.getItem(gKey()) || 'null'); } catch (e) {}
    var a = srv && typeof srv === 'object' ? srv : null, b = loc && typeof loc === 'object' ? loc : null;
    GS.g = Object.assign({ v: 1, seen: {}, used: {}, off: {}, auto: {}, str: {}, strAt: {}, logged: {}, tips: true }, (a && b ? (String(a.at || '') >= String(b.at || '') ? a : b) : a || b) || {});
    ['seen', 'used', 'off', 'auto', 'str', 'strAt', 'logged'].forEach(function (k) { if (!GS.g[k] || typeof GS.g[k] !== 'object') GS.g[k] = {}; });
    return GS.g;
  }
  function gSave(now) {
    var g = GS.g; if (!g) return; g.at = new Date().toISOString();
    try { localStorage.setItem(gKey(), JSON.stringify(g)); } catch (e) {}
    clearTimeout(GS.saveT);
    var push = function () { var j = J(); if (j && j.prefs && on()) j.prefs.set({ guide: g }).catch(function () {}); };
    if (now) push(); else GS.saveT = setTimeout(push, 1500);
  }
  /* j8_memory, kind fact, tag onboarding: one row per thing learned (logged keys stop repeats) */
  function gLearn(key, text, kind, tags) {
    var g = GS.g, j = J(); if (!g || g.logged[key] || !j || !j.memory || !on()) return;
    g.logged[key] = new Date().toISOString(); gSave();
    j.memory.add({ kind: kind || 'fact', text: 'Onboarding: ' + text, tags: ['onboarding'].concat(tags || []) }).catch(function () { delete g.logged[key]; });
  }
  var SPEN = { home: 'Home', more: 'More', time: 'Timeline', today: 'Today', queue: 'Outbox', eng: 'Income', score: 'Results', talk: 'Chat', agents: 'Workers', set: 'Settings' };
  function struggle(sp, why) {
    var g = gLoad(); if (!g || !SPN[sp]) return;
    g.str[sp] = (g.str[sp] || 0) + 1; g.strAt = g.strAt || {}; g.strAt[sp] = Date.now(); delete g.used[sp]; gSave(); /* the help line comes back for this space, with its tip */
    gLearn('str:' + sp + ':' + why, 'needed help on ' + SPEN[sp] + ' (' + ({ hint: 'opened its help twice', undo: 'pressed Undo right after a decision', back: 'went back in the tour', rage: 'tapped the same button 3 times fast', idle: 'paused over 20 s on a setup step' }[why] || why) + ')', 'fact', [sp]);
  }
  function needStart() { var g = gReady() ? gLoad() : null; return !!(g && !g.start); }
  function nameOf() { var g = GS.g, o = safe(function () { return J().orgs.current(); }, null); return (g && g.who && g.who.name) || (o && o.me) || ''; }
  function chipRow(list, pre, cur, multi, x) {
    return '<div class="chips" role="group">' + list.map(function (k) { var p = multi ? (cur || []).indexOf(k) > -1 : cur === k;
      return '<button type="button" class="b sm chip" data-x="' + x + '" data-id="' + k + '" aria-pressed="' + p + '">' + (p ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>' : '') + esc(gt(pre + k)) + '</button>'; }).join('') + '</div>';
  }
  function chState(c) { /* honest states only: email reads the real sender runs; the rest are picked, not connected */
    if (c !== 'email') return gt('setupNeeded');
    var x = X(), sd = x ? safe(function () { return x.sender ? x.sender() : null; }, null) : null;
    return !sd ? gt('emailNone') : sd.ok ? gt('emailOk') : gt('emailBad');
  }
  function vStart() {
    var g = gLoad() || {}, n = GS.step, names = ['s1', 's2', 's3'];
    var h = '<div class="gs"><div class="gsh"><div><h1 id="gsT" tabindex="-1">' + esc(GS.fin ? gt('setT') : gt('welcome')) + '</h1><p class="lead">' + esc(GS.fin ? gt('setP') : gt('wsub')) + '</p></div>'
      + (GS.fin ? '' : '<button type="button" class="lnk" data-x="g-skipall">' + esc(gt('skipAll')) + '</button>') + '</div>';
    if (!GS.fin) h += '<ol class="gsteps" aria-label="' + esc(gt('stepOf').replace('{n}', n + 1)) + '">' + names.map(function (k, i) {
      return '<li' + (i === n ? ' aria-current="step"' : '') + ' class="' + (i < n ? 'pst' : i === n ? 'cur' : '') + '"><i>' + (i + 1) + '</i><span>' + esc(gt(k)) + '</span></li>'; }).join('') + '</ol>';
    h += '<section class="card gcard" aria-labelledby="gsH">';
    if (GS.fin) {
      var who = g.who || {}, goal = g.goal || {}, ch = g.ch || [], need = ch.filter(function (c) { return c !== 'email'; });
      h += '<h2 class="sr" id="gsH">' + esc(gt('setT')) + '</h2><dl class="gsum">'
        + '<div><dt>' + esc(gt('s1')) + '</dt><dd dir="auto">' + esc(who.role ? [nameOf(), gt('r_' + who.role)].filter(Boolean).join(' · ') : (g.skip && g.skip.s1 ? gt('skipped') : nameOf() || gt('notSet'))) + '</dd></div>'
        + '<div><dt>' + esc(gt('yourGoal')) + '</dt><dd dir="auto">' + esc(goal.pick ? gt('g_' + goal.pick) + (goal.own ? ' · ' + goal.own : '') : goal.own || (g.skip && g.skip.s2 ? gt('skipped') : gt('notSet'))) + '</dd></div>'
        + '<div><dt>' + esc(gt('yourCh')) + '</dt><dd>' + (ch.length ? ch.map(function (c) { return '<span class="chl"><b>' + esc(gt('c_' + c)) + '</b> <small>· ' + esc(chState(c)) + '</small></span>'; }).join('') : esc(g.skip && g.skip.s3 ? gt('skipped') : gt('notSet'))) + '</dd></div></dl>'
        + '<div class="tear"></div><div class="acts two"><button type="button" class="b go" data-x="g-tour">' + esc(gt('tourGo')) + '</button><button type="button" class="b" data-x="g-done">' + esc(gt('startW')) + '</button></div>'
        + (need.length ? '<div class="sub"><button type="button" class="lnk" data-x="g-ask">' + esc(gt('askTeam').replace('{c}', need.map(function (c) { return gt('c_' + c); }).join(', '))) + '</button></div>' : '');
    } else {
      h += '<div class="ch"><span class="no">' + esc(gt('stepOf').replace('{n}', n + 1)) + '</span><h2 id="gsH">' + esc(gt(names[n])) + '</h2></div>';
      if (n === 0) h += '<label class="gl2" for="gName">' + esc(gt('name')) + '</label><input id="gName" class="gin" data-g="name" dir="auto" autocomplete="name" maxlength="60" value="' + esc(nameOf()) + '">'
        + '<p class="gl2" id="gRole">' + esc(gt('role')) + '</p>' + chipRow(ROLES, 'r_', (g.who || {}).role, false, 'g-role').replace('role="group"', 'role="group" aria-labelledby="gRole"') + '<p class="meta">' + esc(gt('why1')) + '</p>';
      if (n === 1) h += chipRow(GOALS, 'g_', (g.goal || {}).pick, false, 'g-goal').replace('role="group"', 'role="group" aria-labelledby="gsH"') + '<label class="gl2" for="gOwn">' + esc(gt('own')) + '</label><input id="gOwn" class="gin" data-g="own" dir="auto" maxlength="140" value="' + esc((g.goal || {}).own || '') + '"><p class="meta">' + esc(gt('why2')) + '</p>';
      if (n === 2) { var cs = g.ch || []; h += chipRow(CHS, 'c_', cs, true, 'g-ch').replace('role="group"', 'role="group" aria-labelledby="gsH"') + (cs.length ? '<ul class="chs">' + cs.map(function (c) { return '<li><b>' + esc(gt('c_' + c)) + '</b><span>' + esc(chState(c)) + '</span></li>'; }).join('') + '</ul>' : '') + '<p class="meta">' + esc(gt('why3')) + '</p>'; }
      h += '<div class="tear"></div><div class="acts gact">' + (n ? '<button type="button" class="b" data-x="g-back">' + esc(gt('back')) + '</button>' : '<span></span>')
        + '<button type="button" class="lnk" data-x="g-skip">' + esc(gt('skipStep')) + '</button><button type="button" class="b go" data-x="g-next">' + esc(gt(n === 2 ? 'finish' : 'next')) + '</button></div>';
    }
    return h + '</section></div>';
  }
  function idleArm() { /* a long pause on a setup step is a quiet "not sure" signal: recorded once per step */
    clearTimeout(GS.idleT); var k = 's' + (GS.step + 1);
    if (!GS.start || GS.fin) return;
    GS.idleT = setTimeout(function () { if (GS.start && !GS.fin && !document.hidden && 's' + (GS.step + 1) === k) gLearn('idle:' + k, 'paused over 20 s on the setup step "' + GT.en[k] + '"', 'fact', ['idle']); }, 20000);
  }
  function gField(name, v) { var g = gLoad(); if (!g) return; if (name === 'name') { g.who = g.who || {}; g.who.name = String(v || '').slice(0, 60); } if (name === 'own') { g.goal = g.goal || {}; g.goal.own = String(v || '').slice(0, 140); } idleArm(); }
  function gFinish() {
    var g = gLoad(); if (!g) return; g.start = 'done'; g.startAt = new Date().toISOString(); GS.fin = true; gSave(true);
    var who = g.who || {}, goal = g.goal || {}, ch = g.ch || [];
    if (who.role) gLearn('who:' + who.role + ':' + (who.name || ''), (who.name ? who.name + ' is ' : 'role: ') + SPENR(who.role), 'fact', ['who']);
    if (goal.pick || goal.own) gLearn('goal:' + (goal.pick || '') + ':' + (goal.own || ''), 'goal is ' + [goal.pick ? GT.en['g_' + goal.pick] : '', goal.own || ''].filter(Boolean).join(' — '), 'goal', ['goal']);
    if (ch.length) gLearn('ch:' + ch.join(','), 'uses ' + ch.map(function (c) { return GT.en['c_' + c]; }).join(', ') + (ch.filter(function (c) { return c !== 'email'; }).length ? ' (set up needed: ' + ch.filter(function (c) { return c !== 'email'; }).map(function (c) { return GT.en['c_' + c]; }).join(', ') + ')' : ''), 'fact', ['channels']);
    Object.keys(g.skip || {}).forEach(function (k) { if (g.skip[k]) gLearn('skip:' + k, 'skipped the step "' + GT.en[k] + '"', 'fact', ['skip']); });
  }
  function SPENR(r) { return (GT.en['r_' + r] || r).toLowerCase(); }
  function gStartOver() { var g = gLoad(); if (!g) return; delete g.start; g.skip = {}; GS.step = 0; GS.fin = false; GS.start = true; gSave(); render(true); focusG(); idleArm(); }
  function focusG() { setTimeout(function () { var e = sr.getElementById('gsT') || sr.getElementById('gtH'); if (e) try { e.focus({ preventScroll: true }); } catch (x) {} }, 30); }
  function tourAt(i) {
    GS.tour = i; GS.start = false; GS.fin = false;
    if (i < 0 || i >= TOUR.length) { GS.tour = -1; var g = gLoad(); if (g) { g.tour = i >= TOUR.length ? 'done' : 'ended'; gSave(); } go('home'); say(gt('tourDone')); return; }
    S.sp = TOUR[i].sp; S.edit = null; render(true); window.scrollTo(0, 0); focusG();
    var lv = sr.getElementById('j2live'); if (lv) lv.textContent = gt('stop').replace('{n}', i + 1) + ': ' + gt(TOUR[i].h);
  }
  function tourSlip() {
    var s = TOUR[GS.tour]; if (!s) return '';
    return '<section class="slip" role="dialog" aria-modal="false" aria-labelledby="gtH" aria-describedby="gtP"><div class="ch"><span class="no">' + esc(gt('stop').replace('{n}', GS.tour + 1)) + '</span><h2 id="gtH" tabindex="-1">' + esc(gt(s.h)) + '</h2></div>'
      + '<p id="gtP">' + esc(gt(s.p)) + '</p><div class="dots" aria-hidden="true">' + TOUR.map(function (x, i) { return '<i class="' + (i <= GS.tour ? 'on' : '') + '"></i>'; }).join('') + '</div>'
      + '<div class="acts gact">' + (GS.tour ? '<button type="button" class="b sm" data-x="t-back">' + esc(gt('back')) + '</button>' : '<span></span>') + '<button type="button" class="lnk" data-x="t-end">' + esc(gt('endTour')) + '</button>'
      + '<button type="button" class="b sm go" data-x="t-next">' + esc(gt(GS.tour === TOUR.length - 1 ? 'finish' : 'next')) + '</button></div></section>';
  }
  /* the help line at the top of every space: one phrase + "How it works"; folds to a small "?" once you have used the space */
  function hintBar(sp) {
    var g = gReady() ? gLoad() : null; if (!g || GS.tour > -1) return '';
    var H = help(sp), open = !!S.open['hint:' + sp], tipsOn = g.tips !== false, folded = !tipsOn || g.off[sp] || (g.used[sp] && !g.str[sp]);
    if (!g.seen[sp]) { g.seen[sp] = new Date().toISOString(); gSave(); }
    /* adaptive: where you struggled, the slip opens by itself once a session (max 1 a session, max 3 times a space, never after Hide) */
    if (!open && tipsOn && g.str[sp] && !g.off[sp] && !GS.autoShown && (g.auto[sp] || 0) < 3) { GS.autoShown = true; g.auto[sp] = (g.auto[sp] || 0) + 1; gSave(); open = S.open['hint:' + sp] = true; }
    var tip = g.str[sp] && H.tip ? '<p class="htip"><b>' + esc(gt('tip')) + '</b> ' + esc(H.tip) + '</p>' : '';
    var body = open ? '<div class="hslip" id="hs-' + sp + '"><dl><div><dt>' + esc(gt('hWhat')) + '</dt><dd>' + esc(H.what) + '</dd></div><div><dt>' + esc(gt('hHow')) + '</dt><dd><ol>' + H.how.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></dd></div><div><dt>' + esc(gt('hWhen')) + '</dt><dd>' + esc(H.when) + '</dd></div></dl>' + tip + '</div>' : '';
    if (folded && !open) return '<div class="hint fold1"><button type="button" class="qb" data-x="h-tog" data-id="' + sp + '" aria-expanded="false" aria-controls="hs-' + sp + '"><span aria-hidden="true">?</span><span class="sr">' + esc(gt('help')) + ': ' + esc(H.one) + '</span></button></div>';
    return '<div class="hint' + (open ? ' open' : '') + '"><div class="hrow"><span class="qm" aria-hidden="true">?</span><p>' + esc(H.one) + '</p><button type="button" class="lnk" data-x="h-tog" data-id="' + sp + '" aria-expanded="' + open + '" aria-controls="hs-' + sp + '">' + esc(gt('how')) + '</button>'
      + (folded ? '' : '<button type="button" class="lnk hx" data-x="h-off" data-id="' + sp + '">' + esc(gt('hide')) + '</button>') + '</div>' + body + '</div>';
  }
  function goalLine() { /* Score shows the goal you picked, against the real count for it */
    var g = gReady() ? gLoad() : null; if (!g || !g.goal || !g.goal.pick || g.goal.pick === 'time' || !S.fun) return '';
    var f = fsum(), k = { replies: 'replied', calls: 'calls', paid: 'paid' }[g.goal.pick], n = f[k] || 0;
    return '<p class="goal"><b>' + esc(gt('goalLine').replace('{g}', gt('g_' + g.goal.pick))) + '</b> · ' + esc(t('s_' + k)) + ': ' + n + ' ' + esc(gt('inW').replace('{w}', t(win() === '7d' ? 'w7d' : 'w30d'))) + '</p>';
  }
  function guideSet() { /* Settings → Guide */
    var g = gReady() ? gLoad() : null; if (!g) return '';
    var who = g.who || {}, goal = g.goal || {}, sum = [who.role ? gt('r_' + who.role) : '', goal.pick ? gt('g_' + goal.pick) : goal.own || '', (g.ch || []).map(function (c) { return gt('c_' + c); }).join(', ')].filter(Boolean).join(' · ');
    var row = function (b, s, r) { return '<div class="row"><div class="rh"><span class="ph"><b>' + esc(b) + '</b>' + (s ? '<small dir="auto">' + esc(s) + '</small>' : '') + '</span>' + r + '</div></div>'; };
    return '<section class="grp"><h2>' + esc(gt('guide')) + '</h2><div class="rows">'
      + row(gt('redo'), sum || gt('redoP'), '<button type="button" class="b sm" data-x="g-again">' + esc(gt('redo')) + '</button>')
      + row(gt('tourOnly'), gt('tourP'), '<button type="button" class="b sm" data-x="g-tour">' + esc(gt('tourOnly')) + '</button>')
      + row(gt('tipsOn'), '', '<span class="seg"><button type="button" class="b sm" data-x="g-tips" data-id="on" aria-pressed="' + (g.tips !== false) + '">' + esc(t('on')) + '</button><button type="button" class="b sm" data-x="g-tips" data-id="off" aria-pressed="' + (g.tips === false) + '">' + esc(t('off')) + '</button></span>')
      + row(gt('hintsAgain'), gt('hintsP'), '<button type="button" class="b sm" data-x="g-hints">' + esc(gt('hintsAgain')) + '</button>') + '</div></section>';
  }
  /* guide actions; returns true when it handled x */
  function gAct(x, el) {
    var id = el.getAttribute('data-id') || '', g = gLoad();
    if (!/^(g-|t-|h-)/.test(x)) { if (g && SPN[S.sp] && x !== 'sp' && x !== 'undo' && x !== 'ed-x') { var ch0 = false; if (!g.used[S.sp]) { g.used[S.sp] = new Date().toISOString(); ch0 = true; } if (g.str[S.sp] && !(g.strAt && Date.now() - (g.strAt[S.sp] || 0) < 864e5)) { g.str[S.sp] = 0; ch0 = true; } if (ch0) gSave(); } return false; }
    if (!g) return true;
    idleArm();
    if (x === 'g-role') { g.who = g.who || {}; g.who.role = g.who.role === id ? '' : id; gSave(); render(true); return true; }
    if (x === 'g-goal') { g.goal = g.goal || {}; g.goal.pick = g.goal.pick === id ? '' : id; gSave(); render(true); return true; }
    if (x === 'g-ch') { var c = (g.ch || []).slice(), i = c.indexOf(id); if (i > -1) c.splice(i, 1); else c.push(id); g.ch = CHS.filter(function (k) { return c.indexOf(k) > -1; }); gSave(); render(true); return true; }
    if (x === 'g-next' || x === 'g-skip') {
      var k = 's' + (GS.step + 1); g.skip = g.skip || {};
      var empty = k === 's1' ? !(g.who && g.who.role) : k === 's2' ? !(g.goal && (g.goal.pick || g.goal.own)) : !(g.ch && g.ch.length);
      g.skip[k] = x === 'g-skip' || empty; if (x === 'g-skip') { if (k === 's1') g.who = { name: (g.who || {}).name }; if (k === 's2') g.goal = {}; if (k === 's3') g.ch = []; }
      if (GS.step < 2) { GS.step++; gSave(); render(true); focusG(); } else { gFinish(); render(true); focusG(); }
      return true;
    }
    if (x === 'g-back') { if (GS.step) GS.step--; render(true); focusG(); return true; }
    if (x === 'g-skipall') { g.skip = { s1: !(g.who && g.who.role), s2: !(g.goal && (g.goal.pick || g.goal.own)), s3: !(g.ch && g.ch.length) }; if (!g.skip.s1 && !g.skip.s2 && !g.skip.s3) g.skip = { s1: true, s2: true, s3: true }; g.skipAll = true; gFinish(); gLearn('skipall', 'skipped the guided start', 'fact', ['skip']); GS.fin = false; GS.start = false; render(true); return true; }
    if (x === 'g-done') { GS.fin = false; GS.start = false; clearTimeout(GS.idleT); go('home'); return true; }
    if (x === 'g-tour') { clearTimeout(GS.idleT); if (!g.start) { g.start = 'skipped'; gSave(); } tourAt(0); return true; }
    if (x === 'g-ask') { var need = (g.ch || []).filter(function (c) { return c !== 'email'; }); GS.fin = false; GS.start = false; S.talk = gt('askMsg').replace('{c}', need.map(function (c) { return gt('c_' + c); }).join(', ')); go('talk'); setTimeout(function () { var ta = sr.querySelector('textarea[data-say]'); if (ta) { ta.value = S.talk; ta.focus(); } }, 40); return true; }
    if (x === 'g-again') { gStartOver(); return true; }
    if (x === 'g-tips') { g.tips = id !== 'off'; gSave(); render(true); return true; }
    if (x === 'g-hints') { g.off = {}; g.used = {}; g.auto = {}; g.tips = true; gSave(); render(true); say(gt('resetT')); return true; }
    if (x === 't-next') { tourAt(GS.tour + 1); return true; }
    if (x === 't-back') { if (GS.tour > 0) { struggle(TOUR[GS.tour - 1].sp, 'back'); tourAt(GS.tour - 1); } return true; }
    if (x === 't-end') { tourAt(-1); return true; }
    if (x === 'h-tog') {
      var k2 = 'hint:' + id, was = !!S.open[k2]; S.open[k2] = !was;
      if (!was) { GS.hintN[id] = (GS.hintN[id] || 0) + 1; if (GS.hintN[id] === 2) struggle(id, 'hint'); }
      render(true); var b = sr.querySelector('[data-x="h-tog"][data-id="' + id + '"]'); if (b) b.focus(); return true;
    }
    if (x === 'h-off') { g.off[id] = new Date().toISOString(); S.open['hint:' + id] = false; gSave(); render(true); var q = sr.querySelector('[data-x="h-tog"][data-id="' + id + '"]'); if (q) q.focus(); return true; }
    return true;
  }
  function rage(el) { /* 3 taps on the same button within 1.5 s */
    var now = Date.now(); GS.taps = GS.taps.filter(function (x) { return now - x.t < 1500; }); GS.taps.push({ t: now, el: el });
    if (GS.taps.filter(function (x) { return x.el === el; }).length >= 3) { GS.taps = []; struggle(S.sp, 'rage'); }
  }

  /* ---------- keyboard (registered before j13's handler so 2.0 owns the keys while it is in front) ---------- */
  window.addEventListener('keydown', function (e) {
    if (!document.body.classList.contains('j2')) return;
    e.stopImmediatePropagation();
    var tgt = e.composedPath ? e.composedPath()[0] : e.target, typing = tgt && /^(TEXTAREA|INPUT|SELECT)$/.test(tgt.tagName);
    if (typing) { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { var b = sr.querySelector(tgt.dataset.say ? '[data-x="say"]' : '[data-x="ed-save"]'); if (b) b.click(); } if (e.key === 'Escape' && S.edit) { S.edit = null; render(true); } return; }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (GS.tour > -1 && e.key === 'Escape') { e.preventDefault(); tourAt(-1); return; }
    if (GS.start || GS.fin) return; /* the guided start owns the screen: no space keys */
    if (/^[1-9]$/.test(e.key)) { if (GS.tour > -1) { GS.tour = -1; var gk = gLoad(); if (gk) { gk.tour = 'ended'; gSave(); } } if (+e.key <= DEST.length) { go(spOf(DEST[+e.key - 1].id)); e.preventDefault(); } return; }
    if (S.sp === 'pj' && e.key === 'Escape') { e.preventDefault(); go(LAST.plan); return; }
    if (S.sp === 'dp' && e.key === 'Escape') { e.preventDefault(); go('depts'); return; }
    if (S.sp === 'tk' && e.key === 'Escape') { e.preventDefault(); if (S.tkSheet) { S.tkSheet = null; render(true); } else go(S.tkBack && S.tkBack !== 'tk' ? S.tkBack : 'tasks'); return; }
    if (S.sp === 'time') { if (tgt && tgt.getAttribute && tgt.getAttribute('data-x') === 'tpick' && tlRove(tgt, e.key)) e.preventDefault(); if (e.key === 'Escape' && S.tSel) { var was = S.tSel; S.tSel = ''; render(true); var mk = sr.querySelector('[data-fk="t:' + was.replace(/["\\]/g, '') + '"]'); if (mk) { [].forEach.call(sr.querySelectorAll('.tlls [data-x="tpick"]'), function (b) { b.tabIndex = -1; }); mk.tabIndex = 0; try { mk.focus({ preventScroll: true }); } catch (x) {} } } /* Escape from anywhere (even the ×) returns focus to the mark */ return; }
    if (S.sp !== 'home' && S.sp !== 'today') return;
    var c = sr.querySelector('.deck .card'); if (!c) return;
    var sel = { g: '[data-x="go"],[data-x="dgo"]:not([disabled]),[data-x="batch-go"],[data-x="done"],[data-x="copyopen"]', h: '[data-x="hold"]', x: '[data-x="stop"]', e: '[data-x="ed"]' }[e.key.toLowerCase()];
    if (!sel) return; var btn = c.querySelector(sel); if (btn) { e.preventDefault(); btn.click(); }
  }, true);

  /* ---------- swipe: a left swipe on the top card = Hold (the only gesture; buttons stay visible) ---------- */
  function swipe() {
    var sx = 0, sy = 0, card = null;
    sr.addEventListener('pointerdown', function (e) { card = e.target.closest && e.target.closest('.deck .card'); if (!card || e.target.closest('button,a,textarea,.txt')) { card = null; return; } sx = e.clientX; sy = e.clientY; });
    sr.addEventListener('pointerup', function (e) {
      if (!card) return; var dx = e.clientX - sx, dy = Math.abs(e.clientY - sy), rtl = lang() === 'he';
      if (Math.abs(dx) > 80 && dy < 50 && (rtl ? dx > 0 : dx < 0)) { var b = card.querySelector('[data-x="hold"]'); if (b) b.click(); }
      card = null;
    });
  }

  /* ---------- who is in front ---------- */
  function appShown() { var a = document.getElementById('app'); return !!(a && !a.hidden); }
  function sync() {
    var want = appShown(), was = document.body.classList.contains('j2');
    document.body.classList.toggle('j2', want); document.documentElement.classList.toggle('j2', want);
    if (want) { document.body.classList.remove('jx'); document.documentElement.classList.remove('jx'); }
    if (want && !was) render(true);
  }
  /* ---------- 15.5: the sign-in card (light DOM #auth; shell.js keeps the flow, this only dresses it) ---------- */
  function authDress() {
    var g = function (id) { return document.getElementById(id); }, au = g('auth'); if (!au || !g('a2Tab')) return;
    var he = lang() === 'he', fP = g('fPaste'), am = g('amsg');
    g('a2Tab').textContent = t('aTab'); g('a2Of').textContent = t('aOf'); g('a2Why').textContent = t('aWhy'); g('a2Tag').textContent = t('aTag');
    var iv = g('a2Inv'); if (iv) { iv.textContent = t('aInv'); iv.hidden = false; }
    var pv = g('a2Priv'); if (pv) pv.textContent = he ? 'איך J8NIX מטפל במידע שלך' : 'How J8NIX handles your data';
    var lb = g('a2Lang'); lb.textContent = t('aLang'); lb.setAttribute('lang', he ? 'en' : 'he');
    lb.addEventListener('click', function () { try { localStorage.setItem('j8-lang', JSON.stringify(he ? 'en' : 'he')); } catch (e) {} location.reload(); });
    function step(moved) {
      var two = fP && !fP.hidden; g('a2No').textContent = two ? '2' : '1';
      var s = g('a2Sent');
      if (s) { var em = ''; try { em = localStorage.getItem('j8v4:email') || ''; } catch (e) {} s.innerHTML = (em ? esc(t('aSent')) + ' <bdi dir="ltr">' + esc(em) + '</bdi>. ' : '') + esc(t('aSpam')); }
      if (moved && !au.hidden) { var f = two ? g('code') : g('email'); if (f) try { f.focus(); } catch (e) {} }
    }
    function heMsg() { /* server errors arrive as raw English: rate limits get a plain line in both languages, anything else in Hebrew gets the Hebrew line */
      if (!am || !am.classList.contains('err')) return; var x = am.textContent;
      if (/rate limit|too many/i.test(x)) { if (x !== t('aRate')) am.textContent = t('aRate'); } else if (lang() === 'he' && /[A-Za-z]{3,}/.test(x)) am.textContent = t('aFail'); }
    step(false);
    if (window.MutationObserver) {
      if (fP) new MutationObserver(function () { step(true); }).observe(fP, { attributes: true, attributeFilter: ['hidden'] });
      if (am) new MutationObserver(heMsg).observe(am, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    }
  }
  function inApp(u) { try { var x = new URL(u, location.href); return /^(www\.)?(3shamrocks\.com|3shamrocksstudio\.github\.io)$/i.test(x.hostname) && /^\/j8\/?(index\.html)?$/i.test(x.pathname); } catch (e) { return false; } }
  function inGo(u) {
    var x = new URL(u, location.href), ap = x.searchParams.get('approve'), h = String(x.hash || '').replace(/^#/, '').toLowerCase();
    if (ap && /^[A-Za-z0-9._-]{1,120}$/.test(ap)) { S.fa = ap; try { sessionStorage.setItem('j8:fa', ap); } catch (e) {} go('home'); return; }
    var M = { approve: 'queue', inbox: 'queue', queue: 'queue', outbox: 'queue', tasks: 'tasks', plan: 'pall', projects: 'pall', depts: 'depts', departments: 'depts', results: 'score', score: 'score', more: 'more', chat: 'talk', talk: 'talk', asks: 'asks' };
    go(M[h] || 'home');
  }
  function boot() {
    try { authDress(); } catch (e) {}
    try { /* 16.10: ?approve=<id> from the phone push; kept for this tab until it is decided or found decided */
      var fq = /[?&]approve=([A-Za-z0-9._-]{1,120})(?:&|#|$)/.exec(location.search + location.hash), fv = fq ? fq[1] : (sessionStorage.getItem('j8:fa') || '');
      if (fv && /^[A-Za-z0-9._-]{1,120}$/.test(fv)) { S.fa = fv; S.sp = 'home'; sessionStorage.setItem('j8:fa', fv); }
      if (fq) history.replaceState(null, '', location.pathname + location.search.replace(/[?&]approve=[^&#]*/, '').replace(/^&/, '?') + location.hash);
    } catch (e) {}
    host = document.createElement('div'); host.id = 'j2';
    sr = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    sr.innerHTML = '<link rel="stylesheet" href="j30w.css?v=' + VER + '"><div class="w" id="j2w"><div id="j2c"></div><div class="toast" id="j2t" role="status" aria-live="polite"></div><div class="sr" id="j2live" aria-live="polite"></div></div>';
    W = sr.getElementById('j2w'); C = sr.getElementById('j2c'); paint();
    try { if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { paint(); }); } catch (e) {}
    document.body.appendChild(host);
    sr.addEventListener('pointerdown', function () { ptrDown = true; }, true);
    var ptrUp = function () { setTimeout(function () { ptrDown = false; if (pend && !busyTyping()) render(false); }, 0); };
    window.addEventListener('pointerup', ptrUp, true); window.addEventListener('pointercancel', ptrUp, true);
    sr.addEventListener('click', function (e) { var a0 = e.target.closest && e.target.closest('a[href]'); /* 17.6.2: a J8NIX link opens inside J8NIX, never a new tab */
      if (a0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && inApp(a0.href)) { e.preventDefault(); e.stopPropagation(); inGo(a0.href); return; } }, true);
    sr.addEventListener('click', function (e) { var el = e.target.closest && e.target.closest('[data-x]'); if (!el) { var sm = e.target.closest && e.target.closest('summary'); if (sm) { var d = sm.parentNode, k = d.getAttribute('data-k'); if (k) { e.preventDefault(); S.open[k] = !S.open[k]; render(true); } } return; } e.preventDefault(); act(el.getAttribute('data-x'), el); });
    sr.addEventListener('input', function (e) { var tg = e.target; if (tg.dataset.say) { S.talk = tg.value; tg.style.height = 'auto'; tg.style.height = Math.min(160, tg.scrollHeight) + 'px'; } else if (tg.dataset.ed) S.editTx = tg.value; else if (tg.dataset.g) gField(tg.dataset.g, tg.value); else if (tg.dataset.dl && S.dEd) S.dEd[tg.dataset.dl] = tg.value; else if (tg.dataset.pq) { S.pq = tg.value; pqApply(); } else if (tg.dataset.tkm) S.tkDraft = tg.value; });
    var rzT = 0, rzW = window.innerWidth; window.addEventListener('resize', function () { if (S.sp !== 'time' || window.innerWidth === rzW) return; clearTimeout(rzT); rzT = setTimeout(function () { rzW = window.innerWidth; render(false); }, 150); }); /* 15.12: timeline marks regroup for the new width */
    sr.addEventListener('focusout', function () { setTimeout(function () { if (pend && !busyTyping()) render(false); }, 0); }); /* render(false) waits while a pointer is down, so the button under it survives to get its click */
    swipe();
    var j = J();
    if (j && j.on) ['projects', 'tasks', 'approvals', 'runs', 'money', 'control', 'comments', 'routines', 'status'].forEach(function (c) { try { j.on(c, soon); } catch (e) {} });
    var a = document.getElementById('app');
    if (window.MutationObserver) {
      if (a) new MutationObserver(sync).observe(a, { attributes: true, attributeFilter: ['hidden'] });
      new MutationObserver(function () { if (document.body.classList.contains('j2') && document.body.classList.contains('jx')) { document.body.classList.remove('jx'); document.documentElement.classList.remove('jx'); } }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }
    sync(); render(true);
    setInterval(function () { if (!document.hidden && document.body.classList.contains('j2') && !busyTyping() && !sr.querySelector('.toast.on')) render(false); }, 60000);
  }
  window.j3 = window.j2 = { version: VER, ui: 3, state: S, guide: GS, deck: deck, go: go, render: function () { render(true); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
