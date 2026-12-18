# 3SDS™ Bible, v2.0 (17 Dec 2026)

© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved. Internal. Status: **draft for Dave's approval**, NEEDS YOUR EYES on section 12.

Files that make this bible real:

| File | What it is |
|---|---|
| `3sds/bible/3SDS-BIBLE.md` | this rulebook |
| `3sds/bible/tokens.json` | every 3S value, W3C DTCG 2025.10 format, the only place a value is typed |
| `3sds/bible/3sds.css` | generated from tokens.json by `node tools/3sds-tokens.js` (never edit by hand) |
| `tools/3sds-lint.js` | the detector: `node tools/3sds-lint.js <file|dir>`, P0 to P3, exit 1 on any P0 or P1 |
| `3sds/bible/golden/` | two pages that pass the gate, with screenshots: copy their moves, not their content |
| `tools/3sds-lint-fixtures/ai-default.html` | the "AI default" page the linter must always fail (regression test) |

---

## 1. Purpose

3SDS is the one design rulebook for everything 3Shamrocks makes: client work, the studio site, decks, proposals, social posts, reels, and product UIs (SH✡MER, Curb, Listd, J8NIX, LickPick, Signs of Life and the rest).

It exists because rule lists alone did not work. Every AI design pass started in the same generic look and Dave had to redirect it by hand. v2 changes the mechanics:

1. **The right output is the default.** Tokens, a CSS base, archetypes and golden pages give the builder positive anchors to start from, so it never starts from a blank "house" page.
2. **The wrong output is detectable.** Every banned pattern has an id, a severity and, where a machine can see it, a linter rule. Nothing is shown to Dave with a P0 or P1 open.
3. **Every correction becomes a rule.** When Dave corrects a design, the fix lands in three places in the same pass: this bible, the linter (or the gate), and a golden page if it is structural.

A design is 3SDS when it passes section 11 (the gate). Nothing else counts.

---

## 2. Decision order (do it in this order, every time)

| Step | Output | Rule |
|---|---|---|
| **1. Goal line** | one line: product, audience, the one action, how it becomes money | Write it in the file header comment. No goal line, no design. |
| **2. Source object** | the real object the layout is built from (section 6) | Name it in the header comment. A web template is not an object. |
| **3. Tokens** | surface (night or mist, or the product's file) and colour roles | Use `var(--sds-*)` or the product's tokens. No raw hex outside a token file. |
| **4. Components** | headline, lede, one action, the object, its visuals | One leaf button per view. Each section gets a visual (section 7). |
| **5. Motion** | one signature entrance, hover feedback, nothing else | Reduced motion respected. |
| **6. Check** | `node tools/3sds-lint.js <file>`, screenshots at 1366 and 390, gate | Fix every P0 and P1 before anyone sees it. |

The order matters: when a builder starts at step 4 (components), it gets the SaaS card kit. Start at step 2 and the object decides the layout.

---

## 3. Tokens (studio core)

Source of every value: `tokens.json`. CSS names are `--sds-<name>`. Product sub-brands keep their own palettes (section 9) but reuse the same role names (`ground`, `surface`, `band`, `text`, `text-2`, `text-3`, `line`, `action`, `on-action`, `link`, `accent-1`, `accent-2`, `spark`, `focus`).

### 3.1 The seven hues (from the logo tile and the River of Three)

| Token | Hex | Role | Text use |
|---|---|---|---|
| `night` | `#0E1328` | the night ground (logo tile bottom) | ground |
| `navy` | `#18204A` | raised panels on night | ground |
| `violet-deep` | `#2E2373` | big flat bands and object panels (logo tile top) | ground, ink on it 12.0:1 |
| `violet` | `#9B59F7` | River stroke, fills, icons | 24px+ only on night (4.52:1) |
| `violet-light` / `violet-ink` | `#B58CFF` / `#5A2FC2` | violet text on night (7.14:1) / on mist (7.05:1) | text |
| `ocean` / `ocean-ink` | `#1C7FA6` / `#0F6487` | gradient start / text on mist (5.78:1) | text on mist |
| `cyan` | `#2FB7C9` | River stroke, data, secondary links (7.65:1 on night) | text on night |
| `leaf` / `leaf-ink` | `#8BE36A` / `#2C7A1E` | **the one action colour** / leaf text on mist (4.72:1) | action |
| `mint` | `#BDF5CF` | light leaf: HUD text on violet, tints | text on night and violet |
| `gold` / `gold-ink` | `#F5C84B` / `#8A6200` | firefly gold: sparks, proof marks, focus on night / text on mist (4.82:1) | small areas |
| `mist` | `#F1EFFA` | the light ground (decks, docs, proposals, light UI) | ground |
| `ink` | `#F6F4FF` | text on night (16.9:1) | text |

**Gradients (only two exist):** `river` = ocean `#1C7FA6` to cyan to leaf `#8BE36A` (the leaf of the River of Three), and `sprout` = leaf to gold (the logo leaf). They live only inside the logo, the River line and the level bar fill. Never as a page or section background, never on text.

### 3.2 Surfaces and area budget

| Surface | When | Budget (share of the visible piece) |
|---|---|---|
| **Night** (default) | studio site, social, reels, dark product shells | night+navy 55, violet-deep 18, ink text 12, leaf 5, cyan 4, violet 3, gold 2, mint 1 |
| **Mist** (`data-surface="mist"`) | decks, proposals, documents, J8NIX-style light UI, client before/after | mist+white 58, night text 14, violet-deep band 12, violet-ink 5, leaf 4, ocean 3, gold 3, cyan 1 |

Hard rules:
- **At least 4 of the 7 hues are visible** in every studio piece (night/navy, violet-deep, violet, cyan/ocean, leaf, mint, gold). Green + black + white alone is a P1.
- **Leaf is the action colour only**: main button, links on night, the River's third stroke. Never more than 8% of the piece. Never the background of a section.
- **Flat colour, no glows.** Light comes from objects (a lit lightbox, fireflies), not from blurred coloured shadows.
- Secondary text: `text-2` (78% ink) and `text-3` (64% ink, the floor). Nothing lighter.

### 3.3 Type scale

| Token | Size | Line height | Use |
|---|---|---|---|
| `size-display-xl` | clamp(48px, 7.2vw, 112px) | .94 | the hero line, once per page |
| `size-display` | clamp(40px, 5.6vw, 84px) | .94 | h1 on inner pages |
| `size-h2` | clamp(32px, 4.4vw, 60px) | 1.0 | section heads |
| `size-h3` | clamp(22px, 2.2vw, 30px) | 1.12 | object labels, stop names |
| `size-lede` | clamp(19px, 1.5vw, 21px) | 1.55 | one paragraph under a headline |
| `size-body` | 17px | 1.6 | reading |
| `size-small` | 15px | 1.45 | notes, captions |
| `size-micro` | 13px | 1.5 | the floor (footers, legal) |

Weights: display **900** (never below 800), strong 700, UI 500, text 400.

### 3.4 Space, radius, stroke, motion

- **Space**: 4px ramp `space-1..10` = 4, 8, 12, 16, 24, 32, 48, 64, 96, 128. Phone gutter 16px, 24px from 600px. Wrap 1200px.
- **Radius**: `cut` 3px (buttons, inputs, rows), `leaf` 28px and `leaf-sm` 14px **on two opposite corners only** (the leaf corner, section 5). No 8 to 16px rounded-everything, no pills.
- **Stroke**: rules 3px, River strokes 4px with 4px gaps, focus ring 3px.
- **Motion**: `instant` 120ms (press), `quick` 200ms (hover), `settle` 360ms (panels, level fill), `sprout` 900ms (the one entrance). Easing `out` cubic-bezier(.2,.8,.2,1); `sprout` cubic-bezier(.34,1.56,.64,1) for the entrance and game pops only; `flow` cubic-bezier(.45,0,.55,1) for the River.

---

## 4. Typography

| Job | Face | Fallbacks (named, web-safe) | Rules |
|---|---|---|---|
| **Headlines, EN and HE** | **3S Meruba Black** (studio custom, squarish, Latin caps + full Hebrew, `3sds/signs-of-life/3S-Meruba-Black.woff2`) | `neutronic-rounded-black`, `omnes-hebrew` (Adobe kit clg6guu), then `Arial Black`, `Arial Hebrew`, `Arial` | weight 900, every glyph the same weight; EN set upper case; letter-spacing 0; no full stop at the end. Meruba has **no `&`**: write "and" / "ו". |
| **Stamps and object marks** | **3S Clovercut Stencil** (`3sds/type/`) | `3S Meruba`, `Arial Black` | Latin only; 20px and up; for marks printed on an object (a tag, a crate, a ticket stub). Never h1 or h2, never running text. |
| **HUD, numbers, data labels** | **3S Rogue Condensed** (`3sds/type/`) | `Arial Narrow`, `Arial` | Latin and digits only; 16px and up; levels, scores, days, timers, axis labels. Never placed directly above a heading (that is an eyebrow). |
| **Reading text, EN and HE** | **Forma DJR Hebrew Text** (Adobe kit clg6guu: 400, 500, 700) | `Segoe UI`, `Arial Hebrew`, `Arial` | 17px / 1.6; one family for both languages so a line never switches face. |

**Live studio look wins until Dave approves (18 Dec 2026).** Studio pages on 3shamrocks.com (home, offers, case studies, drafts) match the live home page: `neutronic-rounded-black` uppercase headlines, `forma-djr-hebrew-text` reading text, the leaf, teal and grape particle field, the career level bar, the tilted phone with Mini-me, green primary and white ghost buttons, 3px corners, the home nav and footer. 3S Meruba as the studio face is a proposal (section 12, item 2) and is not used on studio pages until Dave says yes. Products keep their own faces (section 9). Linter: `brand/off-live-studio` (P1).

Hebrew pairing: Meruba Black for Hebrew headlines (same squarish heavy build as its Latin), Forma DJR Hebrew Text for reading. `omnes-hebrew` Black is the fallback where Meruba cannot load (Typekit pages).

**Never as a display face:** Inter, Roboto, Poppins, Montserrat, Open Sans, Lato, Arial, Helvetica, system-ui and other OS defaults, Space Grotesk, Bricolage Grotesque (retired 1 Dec), Playfair, Fraunces, Instrument Serif, Cormorant, DM Serif, EB Garamond. Heebo and Assistant are body faces only.

Embed: `<link rel="stylesheet" href="https://use.typekit.net/clg6guu.css">` + `<link rel="stylesheet" href="/3sds/bible/3sds.css">` (the CSS carries the three studio `@font-face` rules).

---

## 5. Signature devices of the 3S brand

The swap test: cover the logo, and a 3S piece is still a 3S piece because of these. Use at least two per piece; never all six.

| Device | What it is | Where it goes | Never |
|---|---|---|---|
| **The River of Three** | three parallel 4px strokes, violet, cyan, leaf, 4px apart; straight as a divider (`.sds-river`), or flowing as a path through an object | section dividers, footers, the line a trail map follows, the edge of a device bezel | a gradient smear; more than one River per screen region |
| **The leaf corner** | 28px radius on two opposite corners only (start-start and end-end), from the shamrock leaf; mirrors in RTL (`.sds-leaf`) | object panels, pins, tickets, photo frames | all four corners; on every box |
| **The level bar** | a flat track with an ocean-to-leaf fill, HUD labels at both ends (`.sds-level`, `.sds-hud`) | progress, timelines, career ("Level 20+"), sprint days | a decorative progress bar with no real value |
| **Fireflies** | a sparse field of gold, mint, violet and cyan sparks (`.sds-fireflies`) on a decorative layer | night grounds, hero backdrops | over text; dense; animated on every section |
| **Mini-me** | Dave's 3D avatar (cap, beard, River of Three shirt), or its 32-bit pixel form for the hands-free suite | one appearance per page, as the human at the end of a path or beside the action | cropped; headwear on top of the cap; recycled across seasonal reels |
| **Meruba headlines** | the squarish 900 face in white or night, never coloured word by word | every studio headline | a coloured or italic accent word |

Retired: the print press bar and registration crosshair (Dave, 8 Dec 2026: "we don't do print"), violet hero glows, three-dot eyebrows.

---

## 6. Layout archetypes (built from real objects)

Each section of a page is one of these objects, or another real object named in the header comment. They replace the generic "hero / features / steps / stats / pricing / FAQ" template. For a client, swap the object for one from the client's world (Joe: work order and tape measure; Curb: inspection sheet and kerb; SH✡MER: watch post, radio, map).

### 6.1 Trail Map
**When:** a process, timeline, onboarding, "how it works", a sprint. Replaces numbered step rows.
Stops are places on a river path with icons and names. No numbers; order comes from the path.
```
 HUD: DAY 1 [==========] DAY 7
  \\\                       
   [pin]......  STOP NAME       one line
      ///
   [pin]......  STOP NAME       one line
   \\\                      (Mini-me at the end)
```
Golden: `golden/studio-sprint-en.html`.

### 6.2 Lightbox
**When:** before/after, redesign proof, old vs new, two options side by side.
Two films clipped to a lit board in a dark bezel; "before" reads as an X-ray (bare bones), "after" in the client's colour. RTL: before on the right.
```
 +=================================+
 | +-[after]-+      +-[before]-+   |
 | |  colour |      |  x-ray   |   |
 | |  screen |      |  bones   |   |
 | +---------+      +----------+   |
 +=====River line==================+
```
Golden: `golden/clinic-before-after-he.html`.

### 6.3 Work Order (job ticket)
**When:** an offer, a package, a quote, what the client gets for the price. Replaces the 3-tier pricing card grid.
A ticket with a punched header, line items with what is delivered, a total, and a tear-off stub that is the action.
```
 +-( o )--------------------------+
 | JOB: AI-Ready Brand Sprint     |
 | - audit ...................... |
 | - tokens ..................... |
 | TOTAL / per month    what you get
 +- - - - - - - - - - - - - - - - +
 |  [ Book the slot ]   stub      |
 +--------------------------------+
```

### 6.4 Inspection Sheet
**When:** audits, scores, checks, health reports (Curb, Listd, site checks).
A report sheet with header fields (scanned, page, checks), a gauge with its scale, and findings ranked by severity with the fix.
```
 +-------------------------------+
 | Report for <site>   date|page |
 | ( 54 /100 )   | bar by level  |
 |---------------+---------------|
 | ! finding   fix         count |
 | ! finding   fix         count |
 +-------------------------------+
```

### 6.5 Field Guide Spread
**When:** case studies, product tours, portfolio pages.
One big real image (screen, product, photo) with leader lines to margin notes, like a naturalist's field guide.
```
 +---------------------+  note --.
 |                     |<--------'
 |   REAL SCREEN /     |  note ---.
 |   PRODUCT PHOTO     |<---------'
 +---------------------+  source, date
```

### 6.6 Scoreboard (HUD)
**When:** status, dashboards, levels, results, J8NIX views, "years of experience". Replaces big-number stat blocks.
Numbers sit inside an instrument (a track, a dial, a board) with a scale, a unit and a source; never as a loose big number with a small label.
```
 LEVEL 20+  [###########-----]  NOW
 2007 Studio | 2023 TIME | 7 products
 source: ACG 2024, TIME 2023
```

### 6.7 Letterhead
**When:** founder note, about, contact, proposal covers, emails rendered as pages.
A sheet with Dave's name, the River line at the head, a real portrait or Mini-me, his own words in first person, a signature.
```
 ===River===  Dave Markovich
 +--------------------------+
 | Dear ...,                |
 | (his words, short lines) |
 |            signature     |
 +--------------------------+
```

### 6.8 Swatch Fan
**When:** brand identity reveals, design-system pages, "what you get" for brand work.
Colour chips fanned from one pivot with names and roles, a type specimen line, the logo on its real ground.
```
      /|/|/|/|
     / | | | |   VIOLET  CYAN  LEAF  GOLD
    o--+-+-+-+   role    role  role  role
 AaBb MERUBA 900   |  Forma 400 text
```

### 6.9 Map with Pins
**When:** anything local or geographic (SH✡MER, local businesses, service areas).
A real map crop (never a fake), pins with leaf corners in the product's colours, a legend that matches the app's icons exactly.
```
 +-------------------------------+
 |   . street .   [pin]          |
 |        [pin]        legend    |
 |   . park .     [pin]  icons   |
 +-------------------------------+
```

### 6.10 Storyboard Strip
**When:** reels, launch sequences, feature walkthroughs, tutorials.
Frames in a row with sprocket edges, a caption under each in the brand voice, real stills only.
```
 o o o o o o o o o o o o o o o o
 |frame| |frame| |frame| |frame|
 o o o o o o o o o o o o o o o o
  hook    use     proof    ask
```

---

## 7. Visual-support rule

Every section carries a visual. A section of text alone fails the gate. Pick by content:

| Content | Visual | Not this |
|---|---|---|
| a process or timeline | Trail Map with icon pins | numbered circles |
| proof of a result | real screenshot or photo in a Lightbox or Field Guide, with source | stock photo, invented number |
| an offer or price | Work Order with what is delivered, line by line | three identical tier cards |
| a score or status | instrument with a scale (gauge, track, board) | a big number + small label |
| a person or founder voice | real portrait or Mini-me, signature | generic avatar circle |
| a feature | a real UI crop with callouts, or a short loop of it in use | an emoji or a line icon in a rounded square |
| a list of 3 to 6 items | custom icons on one rule (24px grid, 2.4px square-capped stroke, one solid shape per icon) in different hues | identical cards in a grid |
| a mood or season | Mini-me in a new scene, fireflies, River in seasonal hues | token decorations (a hat on a logo) |

Icons: drawn for 3S on a 24px grid, 2.4px stroke, square caps, one solid shape inside each, coloured by role. Never emoji as icons, never a generic icon kit unchanged.
Images: real product screens, real photos, Mini-me. Generated images only when they cannot read as AI-made (Adobe Firefly + retouch), and never as proof.
Motion: one entrance per page (`.sds-sprout` on the hero line), hover lift on actions, the level bar filling once. Not one fade-up per section.

---

## 8. Copy rules

1. **Client's own words first.** Headings come from the client's site, reviews, posts, or Dave's own lines. Note the source in the header comment ("Words: sprint/index.html").
2. **One sentence a person would say.** No fragment stacks ("Simple. Fast. Done."), no slogan triads ("No X. No Y. No Z."), no two-fragment headlines with full stops ("X. Then Y."), no full stop at the end of a heading.
3. **No long dashes, anywhere.** Use a comma, a full stop, a colon, or "to" for ranges ("12 to 18 months").
4. **No middle-dot meta strings** ("Free · 20 seconds · No signup"). Write the sentence or use real structure (fields on a sheet, a HUD).
5. **No eyebrows.** If a heading needs a label above it, the heading is not doing its job.
6. **Banned words:** unlock, elevate, seamless, empower, revolutionize, all-in-one, say goodbye to, supercharge, game-changer, effortless, next-level, cutting-edge, delve, "Here's the thing". Banned shapes: "not X, but Y", "it's not X, it's Y", colon-then-reveal, rhetorical question + answer.
7. **First person singular** for Dave ("I build", never "we"), full name "Dave Markovich" / "דייב מרקוביץ׳" whenever he is introduced, warm and direct, light humour, never salesy, no fake scarcity.
8. **Every number is real and sourced** (who, year) and current. Examples are marked as examples on the page.
9. **Hebrew is RTL-first**: `lang="he" dir="rtl"`, logical CSS properties, mirrored devices, no Hebrew sentences inside an all-English page.
10. **CTA = verb + object** in the user's words ("Book a January Sprint slot", "לבדיקה של האתר שלכם"). One primary action per view.
11. **IP line on everything:** `<meta name="copyright" content="© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.">` on every HTML page, and the same line visible in every footer. Client logos and content stay the client's and are credited.

---

## 9. Sub-brands: how products differ while staying 3S

Each product is its own world (own object, palette, face, signature) so no two 3S products look alike. What every product inherits from 3S is the method, not the look.

| Product | Source object | Ground | Hero colour | Accent / clash | Display face | Text face | Own signature |
|---|---|---|---|---|---|---|---|
| **3Shamrocks Studio** | River of Three at night; game HUD | night `#0E1328` / mist `#F1EFFA` | violet-deep `#2E2373` | leaf `#8BE36A` (action), cyan, gold, mint | 3S Meruba Black | Forma DJR Hebrew Text | River line, leaf corner, level bar, Mini-me |
| **SH✡MER** | watch post, radio, map | authority navy `#091227` | signal gold `#E0A82E` | steel `#8392AB`, safe green `#16A06A`, danger `#DC2626` | app: Marion / Frank Ruhl Libre 900 (site) | Alef / Heebo | ✡ only on the user's own map marker; gold CTA. **App colours are locked (Dave, 12 Dec)** |
| **Curb** | inspection report, kerb, road paint | paper `#F6F5F1` / asphalt `#1B2124` | petrol `#007A82` | traffic yellow `#FFD60A`, crit `#FF4A3D`, pass `#1FBF6A` | Overpass 900 | Overpass / IBM Plex Sans Hebrew | the curb-cut ramp, severity paint stripes |
| **Listd** | the doorman's printed guest list | white `#FFFFFF` | highlighter `#FFE500` | stamp blue `#1F2BE0`, marker red `#C8102E` | Handjet (dot matrix) | IBM Plex Sans Hebrew | highlighter swipe over a name, "לא ברשימה" stamp |
| **J8NIX** | command center / mission board | light page `#F2F5FC`, midnight `#060833` | royal `#2A44C6` | sky `#2AB9FF`, stage colours (violet `#9500FF`, teal `#00C2A8`, orange `#FF9700`, green `#32CC00`); no pink | Heebo today at **600 (P1, must go to 800+)** | Heebo | the 8 as a "working" mark, large logo, one J8NIX element per screen |
| **Signs of Life** (hands-free suite) | the triage tag | buff `#EFE5C8` | carbon `#151413` | triage green `#27B062`, yellow `#FFC72C`, red `#B8231A`, blue `#1F4FC8` | 3S Meruba Black | Forma DJR Hebrew Text | clipped tag corners, punched hole, tear-off strip, pixel Mini-me |
| **LickPick** | 90s music TV, VHS, gig flyer | its pink/yellow logo ground | per `lickpick/` brand file | per brand file | per brand file | per brand file | per brand file |
| **Chore Royale** | battle-royale arena in the living room | per brand file | per brand file | per brand file | Bungee (game logo) | per brand file | per brand file |

**Always inherited by every product:** the decision order (2), the banned list (10), the severity ladder and gate (11), the linter, WCAG 2.1 AA / IS 5568, the copyright meta and line, the quiet 3S credit in the footer, the 4px space ramp, the motion durations, headline weight 800 to 900 in one face, no long dashes, RTL-first Hebrew, real data only, the client's own words.

**Never shared between products:** source object, palette, display face, signature device. If two products could swap logos and still work, one of them fails the swap test.

---

## 10. Banned list (each one detectable)

`lint` = `tools/3sds-lint.js` catches it. `gate` = checked by eye at the gate (section 11).

| Id | Pattern (what it looks like in code) | Caught by | Sev |
|---|---|---|---|
| `legal/copyright-meta` | no `<meta name="copyright">` naming 3Shamrocks Studio | lint | P0 |
| `a11y/img-alt` | `<img>`, `<area>` or `<input type=image>` with no `alt` | lint | P0 |
| `a11y/contrast-fail` | text below 3:1 against a solid ground the linter can compute | lint | P0 |
| truth | invented numbers, fake reviews, demo data shown as real, a staged product called "live" | gate | P0 |
| `layout/eyebrow` | a short (8 words max) small, upper-case or letter-spaced label, or a class like `eyebrow/kicker/overline/tagline`, as the element directly before an h1 to h3 | lint | P1 |
| `copy/slogan-triad` | 3+ sentences of 4 words or fewer in one element, or 3 "No/Not/Zero/Without/בלי/אין" fragments | lint | P1 |
| `copy/fragment-headline` | a heading made of 2+ short sentences that end in full stops | lint | P1 |
| `type/accent-word` | a 1 to 2 word `span/em/i/strong/mark/u` inside an h1 or h2 with its own colour, italic, highlight, underline or gradient | lint | P1 |
| `layout/numbered-steps` | 3+ elements whose whole text is 1/2/3, 01/02/03 or "Step 1", under one ancestor | lint | P1 |
| `copy/long-dash` | U+2014, U+2013, U+2015 in visible text, alt, title, meta or CSS `content` | lint | P1 |
| `type/thin-headline` | h1/h2 (or any 40px+ text) below weight 700; any part of a headline set lighter | lint | P1 |
| `type/banned-display-font` | h1 to h3, or a `--*display/head/title*` font token, starting with a banned face (section 4) | lint | P1 |
| `color/green-black-white` | every chromatic colour on the page is green | lint | P1 |
| `color/house-palette` | warm cream ground + terracotta, sage or a house serif, with 3 hue families or fewer | lint | P1 |
| `a11y/contrast-low` | normal text between 3:1 and 4.5:1 | lint | P1 |
| `legal/copyright-visible` | a `<footer>` without the visible "© 2026 3Shamrocks Studio" line | lint | P1 |
| `rtl/missing-dir` | mostly Hebrew text without `dir="rtl"` | lint | P1 |
| source object | no nameable real object behind the layout | gate | P1 |
| `layout/card-grid` | 3+ siblings with the same class, radius 6px+ and a box-shadow | lint | P2 |
| `layout/stat-blocks` | 2+ big (30px+) bare numbers with small labels in one group | lint | P2 |
| `layout/pills` | 6+ pill-shaped (radius 99px+) labels or buttons | lint | P2 |
| `copy/middle-dot` | `A · B · C` or bullets as separators in visible text | lint | P2 |
| `motion/fade-up-everywhere` | 3+ sections (60%+) that start at opacity 0 and slide up | lint | P2 |
| `motion/no-reduced-motion` | animation or transitions with no `prefers-reduced-motion` rule | lint | P2 |
| `color/ai-gradient` | a background gradient made only of blue, indigo and purple | lint | P2 |
| `color/gradient-text` | `background-clip:text` over a gradient | lint | P2 |
| `color/near-black-one-accent` | near-black ground with one accent family | lint | P2 |
| `fx/glass` | `backdrop-filter: blur()` off a nav bar | lint | P2 |
| `type/banned-font` | Inter, Roboto, Poppins, Montserrat or Open Sans loaded or used anywhere | lint | P2 |
| `a11y/lang-missing` | `<html>` without `lang` | lint | P2 |
| `legal/copyright-css` | a stylesheet with no 3S copyright comment | lint | P2 |
| house layouts | tilted photo card + sticker quote, ticker or marquee strips, FAQ +/- as the default answer | gate | P2 |
| AI imagery | stock hero, sparkles, rockets, brains, images that read as AI-made | gate | P2 |
| `copy/banned-words`, `copy/not-x-but-y`, `copy/emoji-cliche` | banned words and shapes (section 8.6) | lint | P3 (P2 in a heading) |
| `copy/heading-full-stop` | a single-sentence heading that ends in "." | lint | P3 |
| `type/headline-weight` | h1/h2 set at exactly 700 | lint | P3 |
| `color/glow` | bright violet or blue shadow, 20px blur or more | lint | P3 |
| `fx/glass` (nav), `layout/centered-hero` | blur on a nav bar; centered h1 + sub + two buttons as the first section | lint | P3 |

A deliberate exception is allowed only with a reason the reviewer can read:
`<!-- 3sds-allow layout/numbered-steps: Dave asked for the arcade 1-2-3-4 fight steps (Nov 2026) -->` (next element), `/* 3sds-allow fx/glass: nav over video */` (next rule), or `3sds-allow-file <rule>: <reason>`. An allow with no reason is ignored and reported. P0 can never be allowed.

---

## 11. Severity ladder and the pre-delivery gate

| Level | Meaning | Who may see it |
|---|---|---|
| **P0 Blocker** | legal, access or truth: missing IP line, missing alt, unreadable text, invented data | nobody. Linter exits 1 (it also exits 1 on any P1). |
| **P1 Dave rule** | a pattern Dave has already corrected (section 10) | nobody. Fix before Dave sees it. |
| **P2 Generic smell** | the SaaS / AI default look | Dave, only as a marked draft with each P2 listed; fixed before anything goes public |
| **P3 Polish** | small craft issues | fix when the file is next touched; batch them |

### The gate (every design, every time, before it is shown or shipped)

1. **Lint:** `node tools/3sds-lint.js <file or folder>` shows **0 P0 and 0 P1**. Paste the summary line in the report.
2. **Look:** screenshot at 1366 x 900 and 390 x 844 (deviceScaleFactor 1) and look at both yourself. No horizontal scroll, nothing cropped (logos, headers, text), RTL mirrored.
3. **Goal line and source object** are in the header comment and the layout visibly comes from that object.
4. **Hues:** 4 of the 7 visible (studio) or the product's full palette (product). Leaf only on the action.
5. **Swap test:** logo covered, still unmistakably this brand. **Sea test:** next to 5 competitors, it stands out.
6. **Visual support:** every section has its visual (section 7). One entrance animation.
7. **Truth:** every number, screen and claim real, current and sourced; examples labelled.
8. **IP:** copyright meta + visible line; client assets credited.
9. **Live match (studio pages):** screenshot the page next to the live 3shamrocks.com home at the same size. Same fonts, ground, buttons, nav, footer and signature devices, or it does not go to Dave. A proposal that is still under NEEDS YOUR EYES is never used as if approved.
10. **Report:** one line per check, PASS or FAIL, plus the lint summary. Tag anything that needs Dave **NEEDS YOUR EYES**.

---

## 12. Governance

- **Owner:** the design-system lead (Claude, for Dave). Dave approves direction changes; everything else is maintained hands-free.
- **Correction loop:** when Dave corrects a design, the same pass (1) adds or edits the bible line, (2) adds a linter rule or a gate check, (3) adds a golden page if the correction is structural, (4) logs it below. A correction that only lives in a chat is lost.
- **New pattern or component:** accepted only if it is useful in more than one product, unique (does not duplicate an existing archetype), built from a real object, and passes the gate in EN and HE (adapted from GOV.UK's contribution criteria).
- **Values change only in `tokens.json`**, then `node tools/3sds-tokens.js`; `node tools/3sds-tokens.js --check` fails when 3sds.css is stale.
- **Supersedes:** where they conflict, this bible wins over `ops/brain/brandos/3SDS-LIVE.md` (v5-live), `DS-COMPLIANCE-SNAPSHOT.md` (v3: Heebo/Assistant as Hebrew faces, copyright line without Dave's name) and the brandos scorer genome (violet `#8239EA`, retired). Those files get a pointer here once Dave approves v2.

### Brand depth bar (Dave Markovich, 18 Dec 2026)
Every studio page, post and product screen meets all five before anyone sees it:
1. **Palette, extensively:** at least 4 of the 5 logo hue families (navy, violet, ocean/teal, leaf/mint, gold) painted as section blocks, bands or stickers, not only as text. Checked by `brand/palette-thin`.
2. **Original assets:** icons drawn for the page (one stroke style, palette inks), the real Mini-me once, real photos or screenshots. Adobe (Illustrator, Photoshop, After Effects, Firefly) for anything raster or animated. No stock, no icon-font defaults.
3. **One interactive or animated piece that carries the message** (a drag slider, a counter, a sheet that ticks itself), not decoration. Reduced motion respected.
4. **Verbal depth:** the customer's words, Dave's first person, one idea per line, numbers that are real and sourced.
5. **Audit loop:** each live page and campaign is re-scored against real results (replies, clicks, paid) at least weekly by the evening scorecard, and the lowest-scoring part is rebuilt first.

### NEEDS YOUR EYES (Dave)
1. Studio ground moves from flat black `#000` to night navy `#0E1328` with deep-violet bands (from your logo tile). Yes or keep black?
2. 3S Meruba Black becomes the studio headline face (today the site uses Neutronic Rounded). Yes or keep Neutronic?
3. Leaf green stays the one action colour; gold, mint and violet-deep join the visible palette. OK?

### Correction log
| Date | Correction (Dave) | Where it lives now |
|---|---|---|
| 30 Nov 2026 | 3SDS only, banned structures list | section 10, linter |
| 1 Dec 2026 | studio fonts from Adobe, no trendy defaults | section 4, `type/banned-*` |
| 8 Dec 2026 | no print press bar | section 5 (retired) |
| 9 Dec 2026 | 3S is more than green on flat black | section 3.2, `color/green-black-white` |
| 17 Dec 2026 | no solid black ground anywhere; night navy and the full logo palette, enhanced | section 3.1-3.2, `color/flat-black` check |
| 17 Dec 2026 | Dave decides from pictures, never from words: every design question comes as side-by-side images | section 12 |
| 15 Dec 2026 | headlines never thin: one heavy face, matching glyph weight | section 4, `type/thin-headline` |
| 17 Dec 2026 | rules alone failed: make right the default, wrong detectable | this v2 |
| 18 Dec 2026 | medtech page "branded 3shamrocks, but doesn't look like 3shamrocks brand identity at all": it used the pending Meruba proposal and navy flat ground instead of the live home look | section 4 note, gate step 9, `brand/off-live-studio` |
| 18 Dec 2026 | "Not branded enough": demand deeper visual and verbal brand language, the palette used extensively, original assets from Adobe and our own tools, animation and interactive assets, never default design, and a regular audit on real results | section 12 "Brand depth bar", `brand/palette-thin` (4+ hue families as backgrounds), golden reference `drafts/fix/` |

---

## 13. Research notes (what v2 borrows, and from whom)

- **Tokens as the contract.** The W3C Design Tokens Community Group published the first stable Format Module (2025.10): `$value`, `$type`, groups, `{alias}` references, typed colour, dimension, duration and cubicBezier values. 3SDS tokens use it so Figma, code and AI tools read one file. [DTCG 2025.10](https://www.w3.org/community/reports/design-tokens/CG-FINAL-format-20251028/), [stable release note](https://w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/)
- **Three token tiers.** Material 3 separates reference tokens (raw palette), system tokens (roles) and component tokens; 3SDS mirrors it as `color.ref`, `color.sys.<surface>` and the CSS base. [Material Web theming](https://material-web.dev/theming/material-theming)
- **Enforce, don't just document.** Carbon ships a stylelint plugin that fails non-token colour, type, layout and motion values; Atlassian ships ESLint and stylelint rules such as `ensure-design-token-usage`; Polaris uses stylelint coverage rules with allowed and disallowed lists. 3SDS takes the same stance with a dependency-free linter. [Carbon stylelint plugin](https://cdn.jsdelivr.net/npm/stylelint-plugin-carbon-tokens@5.1.0/README.md), [Atlassian ensure-design-token-usage](https://atlassian.design/components/eslint-plugin-design-system/ensure-design-token-usage), [Polaris stylelint rules](https://polaris.shopify.com/tools/stylelint-polaris/rules)
- **Governed contribution.** GOV.UK accepts a pattern only if it is useful, unique, usable (tested with disabled users), consistent and versatile. Adapted in section 12. [GOV.UK contribution criteria](https://design-system.service.gov.uk/community/contribution-criteria)
- **AI-slop catalogues.** Impeccable lists overused fonts, purple-to-blue palettes, gradient text, identical card grids, hero metric layouts and glassmorphism as AI tells, checked by a manual "AI slop test". Several catalogues list the same. 3SDS turns them into machine checks. [Impeccable anti-patterns](https://www.mintlify.com/pbakaus/impeccable/concepts/anti-patterns), [Laith0003 ban list](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list)
- **Why blacklists alone fail.** Banning the top default moves the model to the next one (purple gradient to oatmeal + serif + terracotta). The fix is two steps: positive anchors at generation (a spec, references, a real domain), then a separate audit pass. That is exactly decision order + golden pages + linter. [yage.ai, Dec 2026](https://yage.ai/share/llm-ui-smells-two-step-audit-en-20261212.html)
- **AI-ready brand rules.** Agencies convert subjective guidelines into explicit, quantified rules, give AI approved example galleries plus negative examples, and log every creative-director correction back into the system. 3SDS: tokens and ratios, golden pages, the `ai-default.html` fixture, the correction log. [Monigle](https://www.monigle.com/blog/converting-brand-guidelines-into-ai-ready-systems/), [Superside](https://www.superside.com/blog/how-to-give-ai-your-brand-guidelines)
