# Builds Joe of All Trades branded emails (email-safe HTML: tables + inline styles).
# Concept by 3Shamrocks Studio. (c) 2026. Run: python3 build.py
import html
BASE = "https://3shamrocks.com/c/joat-k7m2q/emails/"
C = dict(char="#1A2225", slate="#2E3A3F", paper="#F7F4EC", khaki="#E6DECB", ink="#0B0D0E", muted="#5A5F5C",
         amber="#E0A02E", amber_l="#F6E8C8", water="#2F6A92", water_l="#E1EBF3", damp="#2E7D76",
         repair="#C1602B", wood="#9C6B32", out="#56733A")
HEAD = "'Barlow Condensed','Arial Narrow',Arial,sans-serif"
BODY = "Barlow,Arial,Helvetica,sans-serif"
HAND = "Kalam,'Bradley Hand','Comic Sans MS',cursive"

def coat(h):
    cols = [C[k] for k in ("water", "damp", "repair", "wood", "out", "amber")]
    tds = "".join(f'<td width="16.66%" height="{h}" style="background:{c};font-size:0;line-height:0">&nbsp;</td>' for c in cols)
    return f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>{tds}</tr></table>'

def btn(label, href, bg, fg, border=None):
    b = f"border:2px solid {border};" if border else ""
    return (f'<a href="{href}" style="display:inline-block;background:{bg};color:{fg};{b}font-family:{HEAD};font-weight:700;'
            f'font-size:17px;letter-spacing:.04em;text-transform:uppercase;text-decoration:none;padding:13px 22px;border-radius:6px">{label}</a>')

def ticket(tag, tag_col, tag_bg, job, day, date, time):
    return f'''
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fff;border:2px solid {C['char']};border-radius:10px;border-collapse:separate">
 <tr>
  <td width="118" valign="top" style="background:{C['amber']};border-radius:8px 0 0 8px;padding:18px 10px;text-align:center;font-family:{HEAD};color:{C['char']}">
   <div style="font-size:15px;font-weight:700;letter-spacing:.12em;text-transform:uppercase">{day}</div>
   <div style="font-size:40px;font-weight:800;line-height:1">{date}</div>
   <div style="margin-top:8px;display:inline-block;background:{C['char']};color:#fff;font-size:20px;font-weight:700;padding:4px 10px;border-radius:4px">{time}</div>
  </td>
  <td valign="top" style="padding:18px 20px;font-family:{BODY}">
   <span style="display:inline-block;background:{tag_bg};color:{tag_col};font-family:{HEAD};font-weight:700;font-size:13px;letter-spacing:.12em;text-transform:uppercase;padding:4px 9px;border-radius:4px">{tag}</span>
   <div style="font-family:{HEAD};font-weight:700;font-size:24px;line-height:1.15;color:{C['char']};margin-top:10px">{job}</div>
   <div style="font-size:14px;color:{C['muted']};margin-top:8px">At your home &middot; Joe Cox</div>
  </td>
 </tr>
</table>'''

def shell(title, pre, hello, headline, inner):
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="copyright" content="Email design © 2026 3Shamrocks Studio. Joe of All Trades name, logo and content © their owner."><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only"><title>{html.escape(title)}</title>
<style>@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800&family=Barlow:wght@400;600&family=Kalam:wght@700&display=swap');
@media (max-width:620px){{.w{{width:100%!important}}.px{{padding-left:20px!important;padding-right:20px!important}}.hl{{font-size:34px!important}}}}</style></head>
<body style="margin:0;padding:0;background:{C['khaki']}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">{html.escape(pre)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:{C['khaki']}"><tr><td align="center" style="padding:24px 10px">
<table role="presentation" class="w" width="600" cellpadding="0" cellspacing="0" style="width:600px;background:{C['paper']};border-radius:12px;overflow:hidden">
 <tr><td>{coat(8)}</td></tr>
 <tr><td class="px" style="background:{C['char']};padding:22px 36px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
   <td width="230"><img src="{BASE}logo-wordmark-neg.png" width="213" height="34" alt="joeofalltrades" style="display:block;border:0"></td>
   <td style="font-family:{HEAD};color:#fff;font-size:15px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;text-align:right">Finds the cause.<br><span style="color:{C['amber']}">Fixes it there.</span></td>
  </tr></table>
 </td></tr>
 <tr><td class="px" style="padding:34px 36px 8px;font-family:{BODY};color:{C['ink']}">
  <div style="font-size:17px">{hello}</div>
  <div class="hl" style="font-family:{HEAD};font-weight:800;font-size:42px;line-height:1;color:{C['char']};margin:10px 0 22px;text-transform:uppercase">{headline}</div>
  {inner}
 </td></tr>
 <tr><td class="px" style="padding:26px 36px 30px;font-family:{BODY}">
  <div style="font-family:{HAND};font-weight:700;font-size:30px;color:{C['char']};line-height:1">Joe</div>
  <div style="font-size:14px;color:{C['muted']};margin-top:6px">Joseph Cox &middot; Joe of All Trades<br>WhatsApp <a href="https://wa.me/972587478830" style="color:{C['water']};font-weight:600">058-747-8830</a> &middot; <a href="https://joeofalltrades.co.il" style="color:{C['water']};font-weight:600">joeofalltrades.co.il</a></div>
 </td></tr>
 <tr><td>{coat(6)}</td></tr>
 <tr><td class="px" style="padding:14px 36px 18px;font-family:{BODY};font-size:12px;color:{C['muted']}">Don&rsquo;t want these emails? <a href="#" style="color:{C['muted']}">Unsubscribe</a></td></tr>
</table></td></tr></table></body></html>'''

P = lambda t: f'<p style="font-size:17px;line-height:1.55;margin:0 0 16px">{t}</p>'
TK = ticket("Leaks", C["water"], C["water_l"], "Leak in the shower, in the wall behind the handle", "Tue", "1 Dec", "11:00")
BTNS = (f'<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 6px"><tr>'
        f'<td style="padding:0 10px 10px 0">{btn("Add to calendar", "#", C["amber"], C["char"])}</td>'
        f'<td style="padding:0 0 10px">{btn("Your client page", "https://joeofalltrades.co.il/portal", "transparent", C["char"], C["char"])}</td></tr></table>')

def steps():
    rows = [("1", "I come and look", "Checking out the problem costs nothing. You pay only if work gets done.", C["water"]),
            ("2", "I find the cause", "Not the stain, the source. I keep going until I&rsquo;ve found it.", C["damp"]),
            ("3", "You choose", "I explain the options and what each one costs. No pushing.", C["repair"]),
            ("4", "I fix it", "On time. If it needs another visit, I&rsquo;m there when I said.", C["out"])]
    r = "".join(f'''<tr><td width="40" valign="top" style="padding:0 0 14px"><div style="width:32px;height:32px;line-height:32px;border-radius:50%;background:{c};color:#fff;text-align:center;font-family:{HEAD};font-weight:800;font-size:18px">{n}</div></td>
<td valign="top" style="padding:2px 0 14px 8px;font-family:{BODY}"><div style="font-family:{HEAD};font-weight:700;font-size:19px;color:{C['char']};text-transform:uppercase">{t}</div><div style="font-size:15px;color:{C['muted']}">{d}</div></td></tr>''' for n, t, d, c in rows)
    return f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:22px">{r}</table>'

def tip(t):
    return (f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px"><tr>'
            f'<td style="background:{C["amber_l"]};border-left:5px solid {C["amber"]};border-radius:6px;padding:14px 16px;font-family:{BODY};font-size:15px;color:{C["char"]}">{t}</td></tr></table>')

EMAILS = {
 "confirmed": ("You're booked: Joe of All Trades, Tuesday 1 December at 11:00",
   "Tuesday 1 December, 11:00. Here's how the visit works.", "Hi David,", "You&rsquo;re booked.",
   TK + BTNS + steps() + P("Need to change it? Just reply to this email.")),
 "reminder": ("Reminder: your Joe of All Trades visit, Tuesday 1 December at 11:00",
   "Tomorrow, 11:00. Reply to this email to change it.", "Hi David,", "See you tomorrow.",
   TK + tip("<b>Got a photo of it?</b> Reply with it, so I bring the right tools.") + BTNS + P("<br>Need to change it? Just reply to this email.")),
 "done": ("Thanks from Joe of All Trades",
   "Your job is done. A short review helps the next person find me.", "Hi David,", "All done. Thank you.",
   P("Thanks for having me over. If anything doesn&rsquo;t look right in the next few days, reply here and I&rsquo;ll come back and check it.")
   + tip("<b>Most of my work comes from reviews.</b> Every one is a problem someone else couldn&rsquo;t solve. If I helped, a few words mean a lot.")
   + f'<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 6px"><tr><td>{btn("Leave a Google review", "#", C["amber"], C["char"])}</td></tr></table>'),
}
for k, (subj, pre, hello, hl, inner) in EMAILS.items():
    open(f"{k}.html", "w", encoding="utf-8").write(shell(subj, pre, hello, hl, inner))
    print("wrote", k)
