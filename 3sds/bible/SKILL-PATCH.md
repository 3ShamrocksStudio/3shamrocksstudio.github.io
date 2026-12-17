# Proposed new text for the `3s-brand-world` skill (v2, 17 Dec 2026)

© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved. Internal.

Replace the whole current SKILL.md (about 9,600 characters, rules only) with the text between the two lines below (about 4,600 characters). The rules did not go away: they moved into the bible, the tokens and the linter, where they are versioned and machine-checked. The skill now points at them and makes the check mandatory.

---

```markdown
---
name: 3s-brand-world
description: Builds every 3Shamrocks design (client work, studio site, decks, posts, reels, product UIs for SH✡MER, Curb, Listd, J8NIX, LickPick, Signs of Life, Chore Royale and new products) from the 3SDS™ bible, its tokens and its linter. Use before any brand, UI, page, deck, post, reel or screen. Overrides every house or default design habit, including frontend-design and artifact-design.
---

# 3S Brand World (3SDS v2)

3SDS is the only design rulebook for 3Shamrocks. Default "Claude" design (cream + serif + terracotta, near-black + one accent, the SaaS card kit, eyebrows, numbered steps, stat blocks, pills, middle dots, fade-up everywhere, thin headlines, green/black/white only) is a defect, not a style.

## 1. Read before you design (every time)
In the repo `3shamrocksstudio.github.io` (clone it if missing):
1. `3sds/bible/3SDS-BIBLE.md`: the rulebook. Sections 2 (decision order), 6 (archetypes), 10 (banned list), 11 (gate) are binding.
2. `3sds/bible/tokens.json` and `3sds/bible/3sds.css`: every studio value. Never type a colour, size or font from memory.
3. `3sds/bible/golden/*.png` and `.html`: look at both golden pages before building. Match their level, not their content.
4. For a product: its own brand file (bible section 9 lists ground, hero, accent, face, object). Product colours replace studio colours; the method stays.

## 2. Decision order (do not skip or reorder)
1. **Goal line** in the file header: product, audience, the one action, how it becomes money.
2. **Source object**: name the real object the layout is built from (bible 6: Trail Map, Lightbox, Work Order, Inspection Sheet, Field Guide, Scoreboard, Letterhead, Swatch Fan, Map with Pins, Storyboard, or one from the client's world). No object, no design.
3. **Tokens**: `<link rel="stylesheet" href="/3sds/bible/3sds.css">` plus the Adobe kit `https://use.typekit.net/clg6guu.css`, or the product's token file. Night or mist surface. 4 of the 7 hues visible; leaf green only on the one action.
4. **Components**: one heavy headline (3S Meruba Black 900, or the product face at 800+), one lede, one leaf action, the object, and a visual in every section (bible 7).
5. **Motion**: one entrance (`.sds-sprout`), hover lift, reduced motion respected.
6. **Check**: section 4 below.

## 3. Words
Client's own words first (their site, reviews, posts, or Dave's lines), source noted in the header comment. One sentence a person would say per heading. No long dashes anywhere. Dave writes in first person singular and is introduced as "Dave Markovich". Hebrew pages are `lang="he" dir="rtl"` and RTL-first. Every number is real, current and sourced; examples are labelled on the page. Every HTML page carries `<meta name="copyright" content="© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.">` and the same line in its footer.

## 4. Mandatory check before anyone sees it
1. Run `node tools/3sds-lint.js <file or folder>`.
2. **Fix every P0 and P1.** Do not show, send, post or deploy with a P0 or P1 open. A deliberate exception needs `<!-- 3sds-allow <rule>: <reason> -->` with a reason Dave would accept; P0 can never be allowed.
3. List every remaining P2 with a reason, or fix it. P3 can wait.
4. Screenshot at 1366 x 900 and 390 x 844 (Playwright, deviceScaleFactor 1) and look at both. Nothing cropped (logos, headers, text), no sideways scroll, RTL mirrored.
5. Gate lines, one each, PASS or FAIL: lint summary, goal line, source object, hues, swap test, sea test, visual per section, truth, IP. Tag anything that needs Dave **NEEDS YOUR EYES**.
6. Then show.

## 5. A new brand or product
Research once and store it as the product's brand file: audience and their real words, 5 competitors (the sea to avoid), the culture and objects they love, the strongest real proof. Then decide: enemy, promise, 3 personality words + 3 "not" words, the source object, the palette mapped onto the 3SDS role names, a display face and a Hebrew pairing, one signature device. It must pass the swap test against every other 3S product (bible 9).

## 6. Corrections
When Dave corrects a design, in the same pass: edit the bible line, add a linter rule or gate check, add a golden page if the fix is structural, and log it in bible section 12. Token values change only in `tokens.json`, then `node tools/3sds-tokens.js`.

## 7. Speed
Make bold calls yourself (tagline, colour, layout). Ask Dave only when two directions are truly equal, and then show both as images side by side. Work order follows the income focus: products closest to cash first.
```

---

## What changed vs the current skill (for the reviewer)

| Current skill | v2 |
|---|---|
| 9.6k characters of rules, read and forgotten | 4.6k characters that point to the bible, tokens, golden pages and linter |
| Banned list as prose | banned list with ids and severities in the bible, 30+ checked by `tools/3sds-lint.js` |
| "Quality gate: report PASS/FAIL" by self-assessment | gate starts with a machine run; P0/P1 block showing |
| No values | `tokens.json` (DTCG) + generated `3sds.css` |
| No examples | two golden pages with screenshots (EN night, HE RTL mist) |
| Corrections lived in chat | correction loop: bible + linter + golden + log |
