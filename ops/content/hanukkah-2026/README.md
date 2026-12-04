# Hanukkah 2026 · 3Shamrocks marketing · campaign sheet (29 Nov 2026)
Hanukkah: Fri 4 Dec (sundown) to Sat 12 Dec (nightfall) · https://www.hebcal.com/holidays/hanukkah-2026 · Hebrew, Israeli audience.

## CMO brief (one line per brand)
| Brand | In/out | Angle · one message | Format | Publish (IL) | State |
|---|---|---|---|---|---|
| 3Shamrocks Studio | IN | "השמן הספיק לשמונה ימים. לספרינט מותג אני צריך שבעה." Nine slides, the shamash and then one candle per deliverable. | 9-slide carousel (IG) + the same 9 pages as a PDF (Dave's LinkedIn) | LinkedIn Sun 6 Dec 08:30 · IG Sun 6 Dec 20:30 | LinkedIn SCHEDULED Sun 6 Dec 08:30, v3 window-scene PDF (4 Dec 17:40) · IG blocked (Meta signed out) |
| SH✡MER (residents) | IN | "מאחורי כל נר בחלון יש שכן. השנה, תדליקו גם שומר." Car won't start on the way to the candles, a quiet ask, the neighbour says he's on the way. | reel 9:16, 18–20 s, Grok Imagine footage + real app screen | Fri 4 Dec 11:00 (IG + SHOMER.app LinkedIn) | BLOCKED: Grok video quota resets Tue 1 Dec · plan in shomer/TREATMENT.md |
| SH✡MER Command (council security) | IN | "שמונה ערבים של הדלקות. תמונה אחת ברורה לרבש"צ." Real dashboard in demo mode. Replaces the Volunteer Day Command brief (same message, same week). | single image 1200x1500 + post | Sun 6 Dec 09:30, SHOMER.app LinkedIn page | NOT scheduled: name fix live (4bbfead), screen retaken 29 Nov 18:25, image rebuilt; waiting on independent verifier PASS |
| Accessibility checker | OUT | Its Thu 3 Dec Disability Day post is the true date for it. A Hanukkah hook would be forced and would make 3 studio-account posts in 4 days. | n/a | n/a | n/a |
| LickPick, Media Network, Trashure Hunters, SH✡MER Nature | OUT | Parked or frozen, English audiences, or no 3S link allowed. | n/a | n/a | n/a |

## Files
- 3shamrocks-studio/ig/slide-01…09.png · linkedin/hanukkah-brand-sprint-he.pdf · COPY.md (captions, alt text, fact map) · src/build.py · _audit/ (machine PASS)
- shomer-command/linkedin/command-hanukkah-1200x1500.png · COPY.md · src/build.py · _audit/ (machine: 3 IG-only rules, N/A for a LinkedIn single image; see below)
- shomer/TREATMENT.md (shots, prompts, text, sound, caption, QA)

## Independent verifier brief (AUDIT-GATE.md, blind, fresh context)
For each post: open every full-size file, the account's bible (ops/content/ig-identity/<handle>/BIBLE.md), the brand file (3SDS-LIVE.md or shomer-app/BRAND.md), COPY.md and the live source pages listed in its fact map. Answer the 10 marketing-team QA lines (brand tokens, PNG logo, current screens, no AI tells, Hebrew typos and RTL, every fact sourced live, audience fit, unlike any other account, alt text, posting time) and AUDIT-GATE lines 1–10, PASS/FAIL with the slide. Write REVIEW.md next to the post. Never edit the post.
Machine note for Command: ig_audit.py flags the IG 4:5 safe zone (text at y1365) and "1 slide". The file is a LinkedIn single image with no IG overlays, so those IG lines are N/A; the verifier still checks legibility and the margins against the frame.

## Result · fix run 29 Nov 2026 (run-mkt-hanukkah-fix-1129)
- v3 (4 Dec 2026 17:01, Dave: "more festive and less mechanical"): carousel rebuilt as one candle-lit window scene rendered in code (src/scene.js), a different camera per slide, label rows with middle dots and page counters removed; LinkedIn post re-scheduled with the v3 PDF, same text, title and time (3shamrocks-studio/_proof/linkedin-scheduled-2026-12-06-0830-v3-window.jpg).
- Studio carousel (Post A): orphans fixed (`text-wrap: pretty` + no-break spaces on slides 1, 2, 7, 8, 9), PNGs and PDF rebuilt, "סבב גיוס", alt 5 matches slide 5. Independent verifier pass 2: PASS (3shamrocks-studio/REVIEW.md).
  SCHEDULED on Dave's LinkedIn as a PDF document post ("חנוכה · ספרינט מותג", 9 pages) for Sun 6 Dec 2026 08:30 Israel. Proof: LinkedIn's Scheduled list shows "Posting Sun, Dec 6, 2026 at 8:30 AM" (3shamrocks-studio/_proof/linkedin-scheduled-2026-12-06-0830.jpg).
  v2 (4 Dec 2026, Dave): purple candle light replaced with shamrock green #8be36a / #18895b (3SDS-LIVE); retired violet accents moved to green; © line on every slide; slide 5 stat quoted word for word. The scheduled post was deleted and re-scheduled with the same text, title and time and the new PDF, because LinkedIn can't swap a scheduled post's document (3shamrocks-studio/_proof/linkedin-scheduled-2026-12-06-0830-v2-green.jpg).
- SH✡MER Command (Post B): fresh screen from the live demo (Yavne, 29 Nov 18:06), label moved above the frame, steps in one paragraph, honest caption. Verifier FAIL twice (cap reached): the live demo still shows "אדם נעדר · דנה ל." while the post promises "בלי שמות", and the card hides it with a capture-time rewrite. NOT scheduled.
  Unblock: CTO ships J8NIX task t-cmd-demo-noname (due 3 Dec), then recapture with src/capture_demo.py minus the rewrite, rebuild, re-verify, schedule for Sun 6 Dec 09:30 on the SHOMER.app page.

## Result · Command run 29 Nov 2026 (run-mkt-hanukkah-cmd-1129)
- Live check 18:25 IL: https://www.shomer-app.co.il/shomer-command/?demo=1&terr=yavne no longer has "דנה ל."; the row reads "אדם נעדר · אישה" (shomer-app 4bbfead).
- src/capture_demo.py now captures with no rewrite. Screen retaken (src/dash-live-yavne.png, 18:25 IL), linkedin/command-hanukkah-1200x1500.png rebuilt (1200x1500), COPY.md updated.
- NOT scheduled yet: this run had no way to start an independent verifier agent, and the post only goes on LinkedIn after a verifier PASS. Next: verifier pass, then schedule Sun 6 Dec 09:30 on the SHOMER.app page.
