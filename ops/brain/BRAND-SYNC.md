# BRAND-SYNC · where every 3S brand appears (v1, 14 Nov 2026)

Dave's standing rule (14 Nov 21:02): "Every change must be reflected in portfolio, always. If we change brand and design, every relevant channel and link must ALWAYS UPDATE ACCORDINGLY AND ACCURATELY and continuously reflect the brand's design language, identity etc."

This file is the list a sync pass walks. One block per brand: where the truth lives, the files, the look, and every surface with its URL or path. Internal file: excluded from the public site in `_config.yml` (only `brain.json` and `index.html` in this folder are served). Paths are repo-relative (`3shamrocksstudio.github.io`, served at https://3shamrocks.com/) unless they start with `/mnt/user-data/outputs/` (studio outputs folder) or `~/Desktop/3S Projects/` (Dave's Mac).

Status marks: ✅ matches (checked, date) · ⚠️ mismatch (see the note) · 🔍 needs a check in Chrome (no login; read the public page only) · 🔒 needs Dave (his login or his decision) · — not applicable.

---

## Brand-change protocol (mandatory)

1. **Every brand or design change ships with a sync pass** through that brand's block below. The change is not done until every listed surface matches.
2. **Order of the pass:** source of truth first (BRAND.md / tokens / palette.json), then logo files (PNG exports), then each surface top to bottom: portfolio case page and home card → product site/app → OG image and favicon → J8NIX badge + PCOL colour → store listings → social profiles → decks/docs.
3. **Live-verify every web surface** after push: fetch it with a cache-buster (`?cb=<random>`), confirm the new asset/text is served, and run axe (WCAG 2.1 A/AA, 390 px and 1280 px) on every page you changed. No new violations allowed.
4. **Logos:** PNG on pages and posts (Dave's rule); SVG only inside app code that needs it. Never a logo in a box or chip unless the brand file says so. Never redraw Dave's logo files.
5. **Words:** use the brand's current name and terms (Chore Royale, FaiRent, "licks", SH✡MER). Never "launched"/"live" for a beta or concept, never "we" in client copy (Dave is the sole builder: "I built"), never the word הוגן.
6. **Surfaces only Dave can change** (store dashboards, IG/LinkedIn bios and avatars, Play Console, anything behind his login): prepare the exact asset/text first, then add ONE `j8_tasks` row per surface group with action, direct link and minutes (SQL in `ops/brain/J8NIX-DATA.md`, project `otkvebgrdiayjnqrytrn`, owner `'dave'`, the team's prep task in `blocked_by`). Team checks get owner `'team'`.
7. **Update this file** in the same commit as the change: mark the surfaces you synced, set "last synced" to the date, and add new surfaces the moment they exist (a new page, listing, profile or deck).
8. **Brands in flux** (marked below): don't sync outward until the brand is decided; only keep them from contradicting a 3S rule.

---

## 1 · 3Shamrocks Studio (3SDS)
- **Owner seat:** CDO / CMO (Studio and brand pod) · **Last synced:** 1 Dec 2026 (launch set, approved by Dave 1 Dec 15:46)
- **Source of truth:** `ops/brain/brandos/3SDS-LIVE.md` (v5-live, read from the live pages) and `ops/brain/brandos/` (Brand OS genome). Font options: `ops/brain/brandos/3S-FONT-OPTIONS-2026-12-01.md`. Older `/mnt/user-data/outputs/ds/studio.md` (v4.0) is history.
- **Logo PNGs (never redrawn):** `assets/studio/3shamrocks.png` (on dark), `assets/studio/3shamrocks_black.png` (on light), `assets/studio/3S_logo.png`, `favicon.png`, `assets/studio/heart-on-dark.png` / `heart-on-light.png` (the mark), J8NIX badge `j8/brand/studio.png`.
- **Colour / type:** flat black `#000`, one action colour shamrock green `#8be36a` (black text on it), press bar = registration crosshair + green `#8be36a` / teal `#2fb7c9` / grape `#9b59f7` / white. Violet `#8239ea` and all purple glows retired. Adobe Fonts kit `clg6guu`: Neutronic Rounded Black (display, upper case), Omnes Hebrew (Hebrew display), Forma DJR Hebrew Text (text, EN + HE). Radius 3px. Masculine and bold; no heart motifs beyond the logo.
- **Kit:** `assets/studio/kit-2026-12/` (LinkedIn banner, Gumroad header, proposal cover template).

| Surface | Where | Status |
|---|---|---|
| Home page | `index.html` → https://3shamrocks.com/ | ✅ 1 Dec (launch set) |
| Case-page footers (logo + links) | `work/*.html` (`.sf3` footer, 8 pages) | ✅ 1 Dec (black sign-off, press bar, full © line) |
| Case pages (body) | `work/*.html` | — each sits on its own product brand |
| Work with me | `work-with-me.html` | ✅ 1 Dec |
| Brand Sprint / Founder audit | `sprint/index.html`, `audit/index.html` | ✅ 1 Dec |
| Shop | `shop/index.html` | ✅ 1 Dec header and type; product cards keep their own colours |
| Link page (bio link) | `links/index.html` | ✅ 1 Dec (flat black, no light theme) |
| OG image / favicon | `assets/og/og-home.jpg` · `favicon.png` | ⚠️ og-home (8 Nov) still the old look; refresh with the launch-set look (needs Dave's OK on the home carousel screen) |
| Gumroad store | https://markodave.gumroad.com (store header/avatar) | 🔒 new header ready: `assets/studio/kit-2026-12/gumroad-header.png`; Dave uploads (his login) |
| Instagram | @3shamrocks.studio · https://www.instagram.com/3shamrocks.studio/ | 🔍 bio, avatar, link |
| LinkedIn (personal) | https://www.linkedin.com/in/davemarkovich/ | 🔒 new banner ready: `assets/studio/kit-2026-12/linkedin-banner.png` (1584×396); Dave uploads |
| LinkedIn (company) | /company/3shamrocks (found in files, not verified) | 🔍 exists? logo, banner |
| Google Maps listing | "3Shamrocks Studio for Brand & Design" · https://maps.google.com/?cid=18334575276684160102 | 🔍 logo, cover |
| Proposals / quotes | `assets/studio/kit-2026-12/proposal-cover.html` (A4, client logo + product photo + client colour slots) | ✅ 1 Dec template |
| Decks / docs | `/mnt/user-data/outputs/Services-Kit-2026-10-31/`, `/mnt/user-data/outputs/cv/`, Brand OS offer copy | ⚠️ still the violet look; move to 3SDS-LIVE v5 on next use |
| J8NIX badge / PCOL | `j8/brand/studio.png` · `j8/app.js` PCOL `p-site` `['#8239EA','#3DCC6E']` | ⚠️ PCOL still violet; change to `['#8BE36A','#2FB7C9']` in the next J8NIX deploy (J8NIX team) |

## 2 · J8NIX
- **Owner seat:** CPO (Products lab) / CTO for the app · **Last synced:** 1 Dec 2026 (palette v6 cleanup + Royal tile app icons, round-1 sheet OK'd by Dave 1 Dec) · **Brand identity v6** (from Dave's `J8NIX.ai`)
- **Source of truth:** `assets/brand-v3/j8nix/BRAND.md` + `palette.json` (v5). Board: `assets/brand-v3/j8nix/brand-card.png` (= `/mnt/user-data/outputs/j8nix-v8/brand-v5/brand-board.png`). Mac original: `~/Desktop/3S Projects/J8NIX/Brand/J8NIX.ai`. Live app look = `j8/app.css` 8.1.0 tokens.
- **Logo PNGs (from the .ai, drawing unchanged):** `assets/brand-v3/j8nix/logo-royal-1024.png` (Royal tile, light surfaces; also `logo-on-light.png`), `logo-midnight-1024.png` (midnight lockup, dark surfaces; also `logo.png`), `wordmark.png` / `wordmark-midnight.svg` (dark grounds only), `mark-1024.png` (white 8 on Royal; also `logo-mark.png`), `mark-white-1024.png`, `mark-midnight-1024.png`. App `j8/icons/icon.svg`, `icon-192.png`, `icon-512.png`, `maskable-512.png`, `apple-touch-icon.png`, `badge-96.png`, `wm-midnight.svg`; studio copy `assets/studio/logos/j8nix.png`.
- **Colour / type:** Midnight `#060833`, Royal `#2A44C6`, Sky `#2AB9FF`. Roles: You Orange `#FF9700`, J8 Indigo `#202663` + white 8, Alarm Red `#DD0E3F`, Done/Paying Green `#32CC00`. Stages: Idea Violet `#9500FF`, Build Royal, Beta Teal `#00C2A8`, Validate Fuchsia `#E23FD0`, Launch Sky, Paying Green. Heebo (HE + EN), display 500–600, sentence case. Peach/slate is legacy.

| Surface | Where | Status |
|---|---|---|
| Portfolio case page | none. `work/j8nix.html`, `j8nix-case.html`, `products/j8nix.html` redirect home; no home card (Dave took J8NIX off the site in Nov, then said it is to be added to the portfolio later) | ⚠️ no page. Leftover `.bp-j8` CSS in `index.html` / `home-staging.html` now carries v5 (Midnight, Sky name, Heebo), unused. Build the case page from v5 and real screens |
| The app (PWA) | https://3shamrocks.com/j8/ (`j8/index.html`, 8.1.0) | ✅ v5, 15 Nov (revert: `index-8.0.1.html`) |
| App manifest / icons | `j8/manifest.webmanifest`, `j8/icons/j8-{192,512,maskable-512,touch-180}-2026-12-01.png`, favicon `j8-icon-2026-12-01.svg` | ✅ 1 Dec: the mark (white 8 on Royal) replaces the white-ground gradient 8; SW cache `j8nix-v17.2.0-3` |
| Android APK | `j8/app/J8NIX-1.0.0.apk`, `j8-android/` | ⚠️ 1 Dec: source fixed (`j8-android/app/src/main/res/` launcher, adaptive foreground, splash = Royal mark; `iconBackground` `#2A44C6`). The published APK still shows the peach 8 until it is rebuilt: needs the Android SDK and the release keystore (kept outside the repo, `-PJ8_KEYSTORE`); neither is in the cloud workspace |
| Brand file | `assets/brand-v3/j8nix/BRAND.md`, `palette.json` | ✅ v6, 1 Dec (contrast pairs for retired Teal, Fuchsia, Ice and Violet-stage removed). Rail wordmark colourway still waits on Dave |
| OG image | `assets/og/og-j8nix.jpg` (midnight lockup, v5; used by no page yet) | ✅ v5, 15 Nov |
| Timeline dashboard | https://3shamrocks.com/ops/ | 🔍 J8NIX naming/badge (uses ops tokens, not the J8NIX palette) |
| Product badges + colours inside J8NIX (PCOL / PBADGE) | `j8/brand/j8nix.png` (white 8 on Royal, v5), `j8/app.js` PCOL `p-j8nix` `['#2A44C6','#2AB9FF']` | ✅ J8NIX v5, 15 Nov. ✅ 17 Nov (5a6c7c8, cache 11.1.2): `p-fairent` `['#1A1633','#FFE53D']` (FaiRent v5), `p-chore` `['#5B23C8','#F5B92E']` (Chore Royale v4). ⚠️ no FaiRent badge |

## 3 · SH✡MER (+ SH✡MER Nature)
- **Owner seat:** CPO / CTO (SH✡MER pod); site and pages CDO · **Last synced:** 14 Nov 2026
- **Source of truth:** `/mnt/user-data/outputs/ds/shomer.md`, repo `shomer-app/` (`BRAND.md`), Mac `3S Projects/Shomer/Core/BRAND.md`. Nature: `/mnt/user-data/outputs/ds/shomer-nature.md` (based on SH✡MER only, nature adjustments).
- **Logo PNGs:** `shomer-app/SHOMER_logo_big.png` (transparent badge), `assets/studio/logos/shomer.png`, `assets/work/shomer/badge.webp`, wordmark `assets/work/shomer/logo.png` (new 14 Nov, 2x PNG of `logo.svg`), J8NIX badge `j8/brand/shomer.png`. Nature: `assets/studio/logos/shomer-nature.png`, `j8/brand/nature.png`. App icons `logo-512/192.png` are launcher-only (never on a page).
- **Colour / type (1 Dec 2026):** one gold `#E0A828` everywhere incl. the ✡ (Command pages and dashboard moved off orange `#FC9918`), navy base, red `#E8182C` = SOS only. Heebo for all interface text, Frank Ruhl Libre 700/900 for headlines. Flat light-ground logo: `shomer-app/Brand/PNG/SHOMER_flat-light_on-white.png` (+ SVG in `Brand/SVG/`). `brand.css` retired; `BRAND.md` is the only source. Nature: sand `#FAF6EC`, leaf `#2F8540`, Heebo. Never a logo in a square/frame. Never "launched/live" (closed beta).

| Surface | Where | Status |
|---|---|---|
| Portfolio case page | `work/shomer.html` | ✅ 14 Nov (wordmark now PNG) |
| Home card + identity row | `index.html` (`#work` first device, `#identity`) | ✅ 14 Nov |
| Product site | https://www.shomer-app.co.il/ (repo `shomer-app`, `index.html`) | 🔍 next SH✡MER brand change |
| App (PWA / Android / iOS) | `shomer-app/shomer.html`, `shomer-app/native/` | — (app team) |
| Command dashboard funnel | `shomer-command/`, `shomer-dashboard-lock-preview/` | ✅ uses SH✡MER template |
| Pilot page | `shomer-pilot.html` (noindex) | ✅ |
| Beta join page | `shomer-beta/` | ✅ |
| Previews (staging) | `shomer-site-preview/`, `shomer-shake-preview/`, `shomer-nature-preview/`, `shomer-nature-layer-preview/` | — staging only. Their terms page says "שימוש הוגן" (legal "fair use", not FaiRent): leave |
| OG image | `assets/og/og-shomer.jpg` | ✅ |
| Google Play (closed beta) | `il.co.shomerapp` · https://play.google.com/store/apps/details?id=il.co.shomerapp | 🔒 listing icon/screens/text in Play Console |
| Instagram | @shomer.app · https://www.instagram.com/shomer.app/ | 🔍 bio, avatar, link |
| LinkedIn company | https://www.linkedin.com/company/sh%E2%9C%A1mer/ | 🔍 logo, banner |
| Decks / grant docs | `/mnt/user-data/outputs/tnufa/`, `SHOMER-Pilot-*.md`, `shomer-sales/`, `תנופה-SHOMER-*.docx` | 🔍 logo version on next change |
| J8NIX badge / PCOL | `j8/brand/shomer.png`, `nature.png`; PCOL `p-shomer` `['#E0A828','#0C1B3A']`, `p-nature` `['#2F8540','#4FA85C']` | ✅ |
| **Nature on the studio site** | must not appear (Dave). `work/shomer-nature.html`, `shomernature-case.html` redirect home | ✅ 14 Nov: no Nature on home, footer or sitemap |

## 4 · LickPick
- **Owner seat:** CPO (Products lab) · **Last synced:** 1 Dec 2026 (brand file + amp bar)
- **Source of truth:** `assets/brand-v3/lickpick/BRAND.md` + `palette.json` (v1.1, 1 Dec, read from live `lickpick/app/index.html` `:root`). Older `/mnt/user-data/outputs/ds/lickpick.md` (v1.0) is history. Terms: "licks", never "takes".
- **Logo PNGs:** `assets/studio/logos/lickpick.png` (pick mark), `assets/studio/logos/lickpick-lockup.png`, app icons `lickpick/app/icon-192-v5.png`, `icon-512-v5.png`, `icon-maskable-512-v5.png`; J8NIX badge `j8/brand/lickpick.png`.
- **Colour / type:** stage `#0B0912`, volt `#FFE600`, hot `#FF2E88`, cyan `#2BE7FF`, blaze `#B47CFF`, text `#FFF7F0`. Dela Gothic One (display), Archivo (body). Amp bar = four hard bands hot / blaze / volt / cyan, one 5 px bar per page under the top bar. Portfolio tile on its pink/yellow logo background.

| Surface | Where | Status |
|---|---|---|
| Portfolio case page | `work/lickpick.html` | ✅ 14 Nov |
| Home card | `index.html` (`#work`, second device) | ✅ |
| Landing | https://3shamrocks.com/lickpick/ (`lickpick/index.html`), `lickpick/beta.html` | ✅ 14 Nov: share image now the current "licks" card (`assets/og/og-lickpick-v2.jpg`), absolute URL; the old `lickpick/assets/og.jpg` said "take". ✅ 1 Dec: amp bar back on both (it had been dropped from the landing on 24 Oct; the testers page never had it). ✅ 1 Dec: hero + how-it-works lick screen now `lickpick/assets/m_pick-v2.jpg`, captured from the live app (390 px, 2x, sample jam from the page's Unsplash photo + studio-made audio); the old `m_pick.jpg` read "YOUR BEST TAKE" |
| What's new (changelog) | `lickpick/new.html` | ✅ 14 Nov: same share image; "take" → "lick" in 6 entries; "Another take" → "Another version" (the app's own name for it) |
| App (PWA) | https://3shamrocks.com/lickpick/app/ | — (app team) |
| Domain | lickpick.app | 🔍 where it points |
| Link page (IG bio) | `n/lickpick/index.html` | ✅ 14 Nov ("Your best lick, found.") |
| Instagram | @lickpick.app · https://www.instagram.com/lickpick.app/ | 🔍 bio, avatar, link |
| OG image | `assets/og/og-lickpick-v2.jpg` | ✅ |
| J8NIX badge / PCOL | `j8/brand/lickpick.png`; `p-lickpick` `['#FFE600','#FF2E88']` | ✅ |

## 5 · Trashure-Hunters
- **Owner seat:** CPO (Products lab) · **Last synced:** 14 Nov 2026
- **Source of truth:** `/mnt/user-data/outputs/ds/trashure-hunters.md`, Mac `3S Projects/Trashure-Hunters/02_Brand-Assets/brand-system.md`. Slogan: "Clean the World. Win the Game."
- **Logo files:** stacked `assets/work/trashure-hunters/brand/logo-th26.webp` (portfolio uses stacked, Dave), horizontal `logo-horizontal.webp` / `th-site/assets/img/logo.webp`, icon `assets/studio/marks/th-icon.webp`, studio PNG `assets/studio/logos/trashure-hunters.png`, J8NIX badge `j8/brand/th.png`. No stacked PNG export in the repo yet.
- **Colour / type:** navy `#0A0A2E`, orange `#FF6C00` (text on it = navy), gold `#FCD34D`, realm colours. Fredoka (display), Inter (body).

| Surface | Where | Status |
|---|---|---|
| Portfolio case page | `work/trashure-hunters.html` | ✅ |
| Home card + identity row | `index.html` | ✅ (identity row uses the horizontal lockup; card uses stacked) |
| Game site | https://3shamrocks.com/th-site/ | ✅ 14 Nov: partner copy first person (I/me). Safety promises and family sign-up still say "we" (brand voice to families, not client copy) |
| Test builds | `th-mvp/`, `th-mvp-android/`; privacy `th-privacy/` | — (app team; app is being redone) |
| Case study (old) | `thcasestudy/` | 🔍 still reachable? brand v2026? |
| Instagram | @trashure_hunters · link page `n/trashure_hunters/` | 🔍 bio, avatar, link |
| OG image | `assets/og/og-trashure-hunters-v2.jpg`; site `th-site/assets/img/og.jpg` | ✅ |
| J8NIX badge / PCOL | `j8/brand/th.png`; `p-th` `['#FF6C00','#0A0A2E']` | ✅ |

## 6 · Chore Royale
- **Owner seat:** CPO (Products lab) · **Last synced:** 1 Dec 2026
- **Source of truth:** `assets/brand-v3/chore-royale/BRAND.md` + `palette.json` (brand v4, icons v6, 12 Nov). `/mnt/user-data/outputs/ds/chore-royale.md` (v1.1, 2 Nov) is **outdated** (violet `#6a21c4`/Fredoka and an open name question that Dave settled: always Chore Royale).
- **Logo PNGs:** `assets/brand-v3/chore-royale/logo-stacked.png` (final), `logo.png`, `wordmark.png`, `logo-mark.png`, `app-icon.png`; web `logo-stacked-600.webp`, `logo-mark-512.webp`; J8NIX badge `j8/brand/chore.png` (Dave's final raster).
- **Colour / type:** Night Court `#1A0B3B`, Royal Purple `#5B23C8`, Purple Deep `#3A1590`, Amethyst `#8B4DFF`, Crown Gold `#F5B92E`, Spell Teal `#22E0C0`, Royal Ink `#14072E`. Bevan (display), Nunito (body), Bungee (marquee).

| Surface | Where | Status |
|---|---|---|
| Portfolio case page | `work/chore-royale.html` | ✅ |
| Home card | `index.html` (`#work`, row 2) | ✅ 1 Dec: splash Royal Purple (`#8B4DFF` → `#5B23C8` → `#3A1590`), glow Crown Gold `#F5B92E` (was teal `#14C2B0`) |
| OG image | `assets/og/og-chore-royale-v2.jpg` | ✅ 14 Nov (new: v4 logo, "Spin it. Steal it. Rule the house.", current screens). Old `og-chore-royale.jpg` had the old tagline |
| Playable demo (linked from the case page) | https://3shamrocks.com/lab/chore-wars/ (`lab/chore-wars/`; URL kept so links don't break) | ✅ 14 Nov: manifest name "Chore Royale", real PNG icons from `app-icon.png` (192/512/maskable/apple-touch), PNG page icon, in-app logos and share title from Chore Wars to Royale v4, `brand.html` redirects to the case page. ✅ 1 Dec: the 7 unused Chore Wars SVGs removed from `lab/chore-wars/brand/` (app-icon, app-icon-maskable, icons, lockup, lockup-stacked, mark, wordmark; nothing loaded them) |
| App (staging) | Mac `3S Projects/Chore-Wars/` (`data-brand="choreroyale"`) | — |
| Logo proposals page | `work/chore-royale-logo-proposals.html` (internal) | — |
| J8NIX badge / PCOL | `j8/brand/chore.png`; `p-chore` `['#5B23C8','#F5B92E']` | ✅ 17 Nov (5a6c7c8) |
| Design-system file | `/mnt/user-data/outputs/ds/chore-royale.md` | ⚠️ update to brand v4 |

## 7 · FaiRent
- **Owner seat:** CPO (Products lab) · **Last synced:** 14 Nov 2026
- **Name:** FaiRent. Never הוגן (Dave, 3 and 14 Nov). On 14 Nov Dave also called FaiRent "an old brand": ⚠️ open question whether it stays in the portfolio.
- **Source of truth:** `assets/brand-v3/fairent/BRAND.md` + `palette.json` + `tokens.css` (brand v5 "The renter's red pen", 12 Nov). `/mnt/user-data/outputs/ds/fairent.md` (v1.1, title "Fairent · הוגן", indigo/green) is **outdated**.
- **Logo PNGs:** `assets/brand-v3/fairent/logo.png`, `logo-on-dark.png`, `logo-stacked.png`, `logo-stacked-on-dark.png`, `logo-mark.png`, `app-icon.png`, `app-icon-light.png`, `app-icon-dark.png`, `favicon-32.png`, `favicon-180.png`; web `logo-on-green.webp`. ⚠️ `assets/studio/logos/fairent.png` and `assets/brand/fairent-wordmark-white.png` are the old v4 wordmark (unused on pages; don't reuse).
- **Colour / type:** Ledger Ink `#1A1633`, Receipt Paper `#F7F3EA`, Red Pen `#FF4A2B`, Highlighter `#FFE53D`, Red Ink `#C8331A`. Rubik.

| Surface | Where | Status |
|---|---|---|
| Portfolio case page | `work/fairent.html` | ✅ 14 Nov (הוגן removed from the type specimen and the demo copy) |
| Home card + footer link | `index.html` | ✅ v5 logo · ⚠️ keep or remove: Dave's call |
| Brand board | `assets/brand-v3/fairent/board.html` | ✅ 14 Nov (הוגן removed) |
| Favicon + brand-tile icons on case page | `work/fairent.html` | ✅ 14 Nov: PNG (`favicon-32.png`, `favicon-180.png`, `app-icon.png`, `app-icon-dark.png`) instead of SVG |
| OG image | `assets/og/og-fairent-v5.jpg` | ✅ |
| App | separate `fairent` repo (`/fairent/`) | ⚠️ said הוגן in og:title and text on 3 Nov; not reachable from this repo. Check before FaiRent is shown again |
| J8NIX PCOL | `p-fairent` `['#1A1633','#FFE53D']` | ✅ v5, 17 Nov (5a6c7c8) |
| Design-system file | `/mnt/user-data/outputs/ds/fairent.md` | ⚠️ outdated, contains הוגן |
| Social / reels | none. Never in reels or media accounts (Dave 14 Nov) | ✅ |

## 8 · Accessibility checker (a11y)
- **Owner seat:** CRO (Revenue) for sales; CTO for the engine · **Last synced:** 14 Nov 2026
- **Source of truth:** the page itself `a11y/index.html` (studio 3SDS look: near-black, purple button, studio PNG logo), product notes `/mnt/user-data/outputs/a11y-product/STATUS.md`, `GUMROAD-LISTING.md`, `MONITOR-LISTING.md`. Engine `a11y/engine/engine.ts`, edge `a11y/edge/`.
- **Logo:** studio PNG `assets/studio/3shamrocks.png` (no own logo). Favicon `favicon.png`. OG `assets/og/og-home.jpg`.
- **Names in use:** "Free accessibility check" / "בדיקת נגישות לאתר", paid "Accessibility Report Pro" (US$29, one site, one-time), "Accessibility Monitor" (US$12/month).

| Surface | Where | Status |
|---|---|---|
| Checker page | https://3shamrocks.com/a11y/ (`a11y/index.html`) | ✅ |
| Statement | `a11y/accessibility-statement.html` | ✅ (no og:image: fine for a statement) |
| SEO guides (HE + EN) | `a11y/accessibility-statement-guide(-en).html`, `accessibility-widget(-en).html`, `free-accessibility-check(-en).html`, `website-accessibility-law-israel(-en).html` | ✅ same header, logo, favicon, OG; the two statement guides link Report Pro on Gumroad |
| Home footer | `index.html` footer: "Free accessibility check" + "Accessibility statement / הצהרת נגישות" | ✅ |
| Case-page footers | `work/*.html` `.sf3` | ✅ 14 Nov (statement link added to all 8) |
| Sitemap | `sitemap.xml` | ✅ |
| Gumroad · Report Pro | https://markodave.gumroad.com/l/accessibility-report-pro | ⚠️ cover is navy + yellow chip, no studio logo, no price; checker page is studio black + purple |
| Gumroad · Monitor | https://markodave.gumroad.com/l/accessibility-monitor | ⚠️ same cover style (navy/yellow, no studio logo); shows $12/month |
| Story / LinkedIn launch assets | `/mnt/user-data/outputs/store-launch-1114/` | 🔍 check against the page look before use |
| J8NIX badge / PCOL | `p-a11y` → studio badge, `['#8239EA','#B07CFF']` | ✅ |

## 9 · Digital store products (Gumroad, studio brand)
- **Owner seat:** CRO / CMO · **Last synced:** 14 Nov 2026
- **Source of truth:** `/mnt/user-data/outputs/digital-store/<product>/LISTING.md` + `cover-1600x1200.png` + `thumb-800.png`; studio 3SDS look.
- **Store:** https://markodave.gumroad.com (7 public products on 14 Nov)

| Product | Listing | Site links | Status |
|---|---|---|---|
| 3SDS Starter | https://markodave.gumroad.com/l/3sds-starter | — | 🔍 cover vs 3SDS v4 |
| The 5-Second Brand Check | https://markodave.gumroad.com/l/5-second-brand-check | — | 🔍 (`store-launch-1114` has a placeholder note) |
| AI Brand Rulebook Kit | https://markodave.gumroad.com/l/ai-brand-rulebook-kit | — | 🔍 |
| Founder Brand Audit | https://markodave.gumroad.com/l/founder-brand-audit | `audit/index.html` | 🔍 |
| AI Brand Kit | https://markodave.gumroad.com/l/ruaqk | `n/meetinq/index.html` | ⚠️ a studio product linked from a media account page (see 10) |
| Accessibility Report Pro / Monitor | see 8 | `a11y/` | ⚠️ covers |
| Home + Sprint "Shop" links | `index.html` (nav + footer), `sprint/index.html` | → store root | ✅ |

## 10 · Media IG accounts (brands in flux)
- **Owner seat:** CMO + CDO (Growth) · **Last synced:** 14 Nov 2026 (audit only) · **In flux:** Dave 14 Nov: each account gets its own original brand, product and content, with **no 3Shamrocks link**. Frozen in cash mode.
- **Source of truth (old, 2 Nov):** `/mnt/user-data/outputs/ds/meetinq.md`, `getfetch.md`, `dealxscout.md`, `echoxreels.md`; Mac `3S Projects/Media-Network/0x-*/Brand/brand-kit.md`.
- **Logo PNGs:** `n/meetinq/logo.png`, `n/dealxscout/logo.png`, `n/echoxreels/logo.png`, `n/getfetch/logo-word.png`, avatars `n/*/avatar.png`; J8NIX badge `j8/brand/media.png`; `assets/studio/logos/media-network.png` (unused).

| Account | Profile | Link page | Status |
|---|---|---|---|
| meetinq.ai (Inq) | https://www.instagram.com/meetinq.ai/ | `n/meetinq/` | ⚠️ page is on 3shamrocks.com, credits "3Shamrocks Studio" in the disclosure and links the studio's AI Brand Kit · 🔍 bio |
| getfetch.ai (Fetch) | https://www.instagram.com/getfetch.ai/ | `n/getfetch/` | ⚠️ on 3shamrocks.com + "3Shamrocks Studio" disclosure · 🔍 bio |
| dealxscout.ai (Scout) | https://www.instagram.com/dealxscout.ai/ | `n/dealxscout/` | ⚠️ same · 🔍 bio |
| echoxreels (Echo) | https://www.instagram.com/echoxreels/ | `n/echoxreels/` | ⚠️ same · 🔍 bio |
| Portfolio | must not appear (Dave) | `products/media-network.html` redirects home | ✅ |

## 11 · Milo (Hebrew platform game, level 1 playable)
- **Owner seat:** CPO (Products lab) · **Last synced:** 29 Dec 2026
- **What it is:** an interactive platform game that teaches Hebrew, for English speakers and for Hebrew speakers, beginners to fluent (Dave, 29 Dec). Never emotional support, breathing, crisis help or therapy.
- **Source of truth:** `assets/brand-v3/milo/BRAND.md`, the game in `assets/work/milo-game/`, the page `work/milo.html`.
- **Characters:** the white polar bear with the violet scarf and popsicle, from the studio video of 29 Dec that Dave chose, and Mini-me from the real studio asset, never drawn. No sunglasses.
- **Logo:** Milo in pink popsicle ice with snow on top and an ice cube for the i dot: `assets/brand-v3/milo/library/milo-086.png` (aurora), `milo-087.png` (castle).
- **Colour / type:** night `#0F0A3C`, panel `#1B1148`, hill `#3C2C8A`, aurora violet `#9A5CFF`, aurora pink `#FF5FC4`, button pink `#D81F7C`, ice `#5CD6FF`, frost `#EAF6FF`. Headlines Milo Blocks, text Rubik, Hebrew letters in the ice Secular One (OFL, dalet, zayin, tet, gimel and pe redrawn for clarity).

| Surface | Where | Status |
|---|---|---|
| Portfolio page with the game | `work/milo.html` | 29 Dec, waits for Dave |
| Home card, EN and HE | `index.html`, `he/index.html` (`milo-v6-panel-*.webp`) | 29 Dec, waits for Dave |
| Find your fit card | `work-with-me.html` | 29 Dec, waits for Dave |
| Concept Lab card | `work/concepts.html`, `assets/studio/concepts/milo.webp` | 29 Dec, waits for Dave |
| Portrait picture library | `assets/studio/mosaic/lib/083*` to `088*`, sources in `assets/brand-v3/milo/library/` | 29 Dec, waits for Dave |
| OG image | `assets/og/og-milo-v6.jpg` | 29 Dec, waits for Dave |
| Old prototypes | `milo-reset-preview/` leads to the Milo page; repo `milo-app` follows on the go-live day | 29 Dec, waits for Dave |
| J8NIX badge | `j8/brand/milo.png` | 14 Nov (v2 face), update after go-live |
| Brand file | `assets/brand-v3/milo/BRAND.md` | 29 Dec |

## 12 · R&K (Rookie & King, concept)
- **Owner seat:** CPO (Products lab) · **Last synced:** 14 Nov 2026
- **Source of truth:** `assets/brand-v3/rk/BRAND.md` (v7.1 + 12 Nov logo update from Dave's `R&Klogo.svg`), `board.html`, `palette.json`, `tokens.css`.
- **Logo PNGs:** `assets/brand-v3/rk/logo.png`, `logo-on-light.png`, `logo-stacked.png`, `logo-stacked-on-light.png`, `logo-mark.png`, `mark-on-light.png`, `app-icon.png`, `favicon-16/32/180.png`, wordmarks `wordmark*.png`.
- **Colour / type:** Navy `#06133F`, Electric Blue `#1F5BFF`, white; Night `#020617`; Win Amber only for the win.

| Surface | Where | Status |
|---|---|---|
| Portfolio case page | `work/rk.html` | ✅ 14 Nov (favicon now `favicon-32.png`) |
| Home card ("Concept" ribbon) | `index.html` | ✅ |
| OG image | `assets/og/og-rk.jpg?v=rk72` | ✅ |
| J8NIX | no badge, no PCOL | — |

## 13 · WH33LZ
- **Owner seat:** CPO (Products lab) · **Last synced:** 14 Nov 2026 (audit only)
- **Source of truth:** `/mnt/user-data/outputs/wh33lz-brand-2026-11-11/` (`palette.json`, `tokens.css`, `wh33lz-brand-book.html`). Status: Dave reignited it (Nov); board earlier said retire.
- **Logo PNGs:** `/mnt/user-data/outputs/wh33lz-brand-2026-11-11/logo-png/` (`wh33lz-logo-1024.png`, `-reverse-1024.png`, `wh33lz-mark-1024.png`, app icons, favicon).
- **Colour / type:** Apex Red `#E5112D`, ink `#111317`, paper `#FFFFFF`, tarmac `#F2F3F5`, asphalt `#4A4F5A`; ride states blue `#1257D6` / amber `#A85800` / red `#B3122B`.

| Surface | Where | Status |
|---|---|---|
| Portfolio | none | — (add only when Dave puts it in) |
| App | React Native repo (not in this repo) | — |
| J8NIX | no badge, no PCOL | — |

---

## Audit log
- **14 Nov 2026, first audit.** Fixed on the site: הוגן removed (FaiRent case page + board); SH✡MER case-page wordmark SVG → PNG; "we" → "I" in Work with me; accessibility statement linked from all 8 case-page footers; new share images for Milo (no popsicle) and Chore Royale (brand v4, current tagline); LickPick landing share image → current "licks" card with an absolute URL; J8NIX Milo badge → v2 bear. Open items are the ⚠️ / 🔍 / 🔒 rows above; Dave's are in J8NIX (j8_tasks).
- **14 Nov 2026, fix round 1 (verifier).** LickPick changelog + IG link page to "lick"; FaiRent and R&K icons to PNG; Chore Royale demo renamed with real icons and Royale logos; Trashure-Hunters partner copy first person; Work with me Hebrew first person; `ops/brain/*.md` and `brandos/` no longer published; brain.json no longer contains the old FaiRent Hebrew name or Mac paths.
- Pre-existing axe issues on case pages (not caused by this pass): shomer, trashure-hunters, healthtech list/ARIA structure; fairent/shomer definition lists; chore-royale and milo colour contrast; chore-royale aria-hidden-focus.
