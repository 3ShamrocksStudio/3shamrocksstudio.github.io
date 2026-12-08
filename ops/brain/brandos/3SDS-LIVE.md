# 3SDS live token sheet (v5-live, 1 Dec 2026, launch set)

**What this is.** The studio look as it ships today on 3shamrocks.com, read from the page code. Every page, report, doc, deck or J8NIX surface built for Dave or a client in the studio brand uses these values ("the live site wins until the spec is updated").

**Source (1 Dec 2026):** `index.html` `:root` (homepage) and `sprint/index.html` `:root`. Same values on `work-with-me.html`, `shop/index.html`, `audit/index.html`, `links/index.html`. Approved by Dave 1 Dec 2026 15:46 ("proceed hands-free for all things", note: "use Adobe fonts"). Mockups: the "Press check" board, sheet `r2-3s`.

**Supersedes:** v4.1-live (16 Nov 2026: violet `#8239ea` accent, hero glow, Bricolage Grotesque / Instrument Sans / Heebo, three-dot eyebrows). Those are retired. Product brands keep their own brand files: this sheet is the **studio** brand only.

**Source object:** a print proof sheet. Registration crosshair, colour bar, flat black stock.

## 1. Colour

| Token | Value | Role | Contrast |
|---|---|---|---|
| `--bg` | `#000` | flat black ground. No glows, no gradients, no aurora | — |
| `--surface` | `#0d0d0d` | forms, panels | — |
| `--surface-2` | `#161616` | raised surface | — |
| `--ink` | `#f6f4ff` | headings, body | 19.30:1 on `#000` |
| `--ink-2` | `rgba(236,232,255,.76)` | lede, secondary text | 9.94:1 |
| `--ink-3` | `rgba(236,232,255,.56)` | muted labels | 5.57:1 |
| `--green` / `--act` / `--act-2` | `#8be36a` | **the one action colour**: main button fill, links, focus ring | 13.29:1 on `#000`; `#000` text on it 13.29:1 |
| `--act-3` | `#c6f0b3` | light green for small tags on dark | — |
| `--teal` | `#2fb7c9` | press bar segment 2 | 8.74:1 |
| `--grape` | `#9b59f7` | press bar segment 3 (never a glow or a fill behind text) | 5.17:1 |
| `--line` | `rgba(255,255,255,.12)` | hairlines and borders | — |

Retired: `#8239ea`, `#b07cff`, `#d9c4ff`, `#6a2be0`, violet hero glow `rgba(130,57,234,.30)`, every purple/blue gradient and glow.

## 2. Signature: the press bar (RETIRED 8 Dec 2026)

**Dave, 8 Dec 2026: "we don't do print". The registration crosshair and colour bar are no longer part of the 3S identity. Do not use them anywhere. `--press` is set to `none` on live pages.**


A registration crosshair (white ring + cross, 1.6px) and a short colour bar: green `#8be36a`, teal `#2fb7c9`, grape `#9b59f7`, white. 152 × 24px (114 × 18 in small footers, 228 × 36 on banners).
- CSS token `--press` (an inline SVG data URI) on every studio page; use `background:var(--press) no-repeat`.
- On light paper the crosshair and the last segment turn black (`--press-k` in `assets/studio/kit-2026-12/proposal-cover.html`).
- It replaces the old three-dot eyebrows and kickers. **No text labels above headings.** Where a hero needs a name (Sprint, Find your fit, Founder audit), the name sits to the right of the bar in plain text, like a print job slug.
- Under section headings on the homepage and Work with me, the bar sits below the h2.
- RTL: the bar may mirror (crosshair on the right).

## 3. Type (Adobe Fonts)

Kit `clg6guu` ("3Shamrocks Studio site 2026-12"), domains 3shamrocks.com, www.3shamrocks.com, 3shamrocksstudio.github.io, localhost.
Embed: `<link rel="preconnect" href="https://use.typekit.net" crossorigin>` + `<link rel="stylesheet" href="https://use.typekit.net/clg6guu.css">`.

| Use | Font (CSS name) | Weights in kit | Rules |
|---|---|---|---|
| Display `--font-d` | **Neutronic Rounded Black** (`neutronic-rounded-black`, 900) + `neutronic-rounded` (800) | 800, 900 | h1 and h2 UPPER CASE; letter-spacing −.01em; line-height 1–1.04; no full stop at the end of a heading |
| Hebrew display | **Omnes Hebrew** (`omnes-hebrew`) | 700, 900 | `html[lang="he"]` puts it first in `--font-d`; it is also the automatic fallback for Hebrew letters inside `--font-d` |
| Text `--font-b` (EN + HE) | **Forma DJR Hebrew Text** (`forma-djr-hebrew-text`) | 400, 500, 700 | 16px / 1.6; lede 18px / 1.65 |

Stacks: `--font-d:"neutronic-rounded-black","neutronic-rounded","omnes-hebrew",system-ui,sans-serif` · `--font-b:"forma-djr-hebrew-text",system-ui,sans-serif`.
Two alternatives Dave can swap to with one word: `3S-FONT-OPTIONS-2026-12-01.md`.
Product fonts that appear inside product cards (Bungee for Chore Royale, Quicksand/Rubik for client logos, Press Start 2P on the Find-your-fit game) stay; they are not studio type.

## 4. Shape, space, motion

- Radius `--rad: 3px` everywhere (buttons, inputs, cards, link rows). No 10–16px rounded cards, no pills.
- Layout: `.wrap` max 1120–1240px, side padding 24px (16px at ≤600px).
- Easing `--ease: cubic-bezier(.2,.8,.2,1)`; hover lift `translateY(-2px)`; motion off under `prefers-reduced-motion`.

## 5. Components

- **Primary button:** fill `#8be36a`, text `#000`, 700 16px, min-height 52px, radius 3px, **no glow**; hover `#a6ee8a`. One per view.
- **Secondary button:** 2px solid `#fff` outline, ink text; hover lift.
- **Nav "Let's talk":** white fill, black text; hover green.
- **Focus:** 2px solid `#8be36a`, offset 3px.
- **Case-page footer (`.sf3` on work/*.html):** black, white PNG logo + small press bar, "© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved."
- Tap targets ≥44px.

## 6. Kit files (`assets/studio/kit-2026-12/`)

- `linkedin-banner.png` (1584 × 396) and `linkedin-banner@2x.png`; source `linkedin-banner.html`. Type starts at 520px so the profile photo never covers it.
- `gumroad-header.png` (3000 × 1000, 2×); source `gumroad-header.html`.
- `proposal-cover.html`: A4 cover template. Fill from the on-screen boxes or `?client=&title=&date=&logo=&photo=&accent=`; prints to PDF. Client logo, product photo and client colour slots (Dave's 28 Nov rule). Preview `proposal-cover-preview.png`.

## 7. How builders use this

1. Copy the `:root` block from `index.html` or `sprint/index.html` verbatim; never retype colours from memory.
2. Load fonts with the kit link above. No Google Fonts for studio type.
3. Cite this file in the build note ("tokens: ops/brain/brandos/3SDS-LIVE.md").
4. If the live site changes, update this sheet in the same commit (BRAND-SYNC.md).

Brand OS scorer note: the 3S genome the scorer reads (`ops/brain/brandos/scorer/`) should take its colour, font and radius rules from this sheet; a mismatch is a scorer bug to fix, not a reason to change the site.
