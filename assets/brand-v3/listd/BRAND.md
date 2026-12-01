# Listd brand book v3 (3SDS)
© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
Date: 1 Dec 2026. Replaces v2 (velvet rope, brass posts, UV stamp, clipboard, Karantina + Amatic). Dave's note on v2: weak identity, strange palette, old-fashioned.

## 0. Goal
Listd | Israeli small-business owners (30-60, on the phone, Hebrew) | run the free check in the first screen | ₪490 fix pack or ₪149/month watch on Gumroad.

## 2. Research (short)
- Audience: owners of local services (dentists, electricians, cosmeticians, lawyers). They already ask ChatGPT things. Their fear: a customer asks the AI and gets three other names.
- Sea test, 1 Dec 2026 (screenshots of Profound, Otterly, Peec AI, AthenaHQ, Scrunch): black tech hero (Profound), hot magenta on white (Otterly), grey minimal + dashboard screenshot (Peec), indigo/lavender gradient (Athena), cream + serif + blue button (Scrunch). All centred heroes, dashboards, "Enter your website" pill. None uses yellow, none uses a dot-matrix face, none speaks Hebrew.
- Proof: Dave's own run, 1 Dec 2026. 3Shamrocks Studio, מעצבי מותגים, מודיעין: verdict "לא ברשימה", 31 out of 100. Gemini named two other businesses (names not shown).

## 3. Strategy
- Enemy: being left off the AI's short list without knowing it.
- Promise: "In half a minute I see if the AI recommends me, and what to fix."
- Personality: direct, quick, a bit cheeky. Not corporate, not techy, not salesy.
- Levers: loss aversion (the struck-out line), curiosity gap (the blank 4th line), progress (the monthly re-check).
- World: the doorman's desk. The AI's answer is a printed list. The highlighter marks who is on it. The stamp gives the verdict. The black marker crosses out.

## 4. Voice
- First person singular, Dave: "I ask Gemini...", "I didn't check these names". Never "we".
- Users addressed in plural (אתם), short lines, one idea per line. Hyphen with spaces, never the long dash.
- Words we own: רשימה, ברשימה, לא ברשימה, בדקו אותי, התיקון.
- Microcopy: CTA "בדקו אותי" | loading "שואל את Gemini ומדפיס את הרשימה" | error "משהו נשבר אצלי. נסו שוב בעוד דקה." | success stamp "ברשימה" / "על הגבול" / "לא ברשימה" | after payment stamp "שולם".
- Taglines considered: "בדקו אם ה-AI ממליץ עליכם" (chosen, plain and searchable), "הרשימה כבר נכתבה", "ה-AI כבר בחר. אתם עליה?" (rejected, question + fragment).

## 5. Visual
- Signature device: the highlighter swipe. A flat yellow parallelogram (skewX -12deg, rotate about -1.5deg) behind a line on the list. It is the logo block, the "you" row in a result, the true fact next to a struck-out AI claim. Never behind a headline word.
- Second device: the stamp. Handjet text in a double frame (3px border + 1.5px inner line), rotated -7deg, multiply blend. Blue for in, ink for edge, red only for out.
- Colour: see palette.json. Yellow 45 / paper 33 / ink 15 / grey 5 / blue 2. Red is functional only.
- Type: Handjet (ELSH 2, ELGR 1, 700-850) is the machine's voice: logo, headlines, the printed list, stamps, prices. Chosen because the AI's answer is machine print, it covers Hebrew and Latin in one face, and nobody in the category uses it. IBM Plex Sans Hebrew is the human voice for reading: crisp Hebrew, not the Heebo/Assistant default of Israeli sites.
- Layout: the first screen is the list itself. The customer's question is a sentence with two blanks (category, city), lines 1-3 are grey bars, line 4 is your business. Hard corners (2px max), no shadows, no pills, no cards on grey.
- Logo: "Listd" in Handjet set to separated round dots (ELSH 11, ELGR 1, wght 380), like a lit door sign, on the skewed block. The gaps between dots are part of the look. Reads at 32 px. Ink on yellow on white or dark backgrounds (logo.png, logo-on-dark.png); yellow on ink when the background is yellow (logo-on-yellow.png). PNG only in use, never cropped, no line under it.
- App icon: yellow tile, ink block, yellow round-dot "L" (app-icon-512.png, app-icon-180.png, favicon-32.png).

## 6. Motion
- One principle: print, then stamp. Loading is a dot-matrix line printing; the result stamp lands once (0.4s overshoot). Reduced motion turns both off.

## 9. Quality gate (1 Dec 2026)
1. Swap test PASS: yellow + dot-matrix + blue stamp reads as Listd without the logo.
2. Sea test PASS: no black, magenta, indigo gradient or cream serif; only yellow brand in the set.
3. Default test PASS: no eyebrows, triads, fragment headlines, accented headline words, numbered step rows, stat blocks, pills or card grids. Number circles removed from the pack page.
4. Source object PASS: the AI's printed list with a highlighter and a stamp.
5. Audience test PASS: headline says what it does; the form is in the first screen on a 390x844 phone.
6. Money test PASS: result ends in two pay rows (₪490, ₪149/month) to the live Gumroad products.
7. Truth test PASS: sample result labelled "דוגמה" (its accuracy row is an invented dental example); the story is Dave's real 1 Dec 2026 run; no invented numbers.
8. Craft test PASS: 390 and 1440, no horizontal scroll, axe WCAG A/AA clean.

## Files
logo.png, logo-on-dark.png, logo-on-yellow.png, app-icon-512.png, app-icon-180.png, favicon-32.png, share-1200x630.png, palette.json.
