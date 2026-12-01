# LickPick · Brand v1.1

Updated 1 Dec 2026. Source: the live app `lickpick/app/index.html` `:root` (read, not invented). Tokens: `palette.json`. Earlier notes: `/mnt/user-data/outputs/ds/lickpick.md` (v1.0, 2 Nov; same tokens).
© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.

**One line:** LickPick · players who hit record a lot · drop in a jam and keep the best lick · Pro subscription.

**The world:** a stage at night and a gig poster. Loud colour on a dark stage, chunky type, hard "sticker" shadows, the guitar pick. The app finds your best lick; the brand feels like the amp is on.

## Words

- Always **licks**. Never "takes" (Dave's rule). A re-roll is "Another version".
- Player to player: short, punchy, a bit cheeky, never mean. Musician words: lick, jam, bar, flub.
- It is a beta. Never "launched" or "live".
- No invented user numbers, plays or reviews.

## Colour

Dark only (`color-scheme: dark`). No light mode.

| Role | Name | Hex | Use | Never |
|---|---|---|---|---|
| Ground | Stage | `#0B0912` | every page and screen | — |
| Action | Volt | `#FFE600` | one action per view, Keep, the logo pick | two Volt buttons side by side |
| Shadow / highlight | Hot | `#FF2E88` | the hard offset shadow, highlights | white small text on it (3.5:1) |
| Info | Cyan | `#2BE7FF` | waveforms, links, focus ring | — |
| Review | Blaze | `#B47CFF` | the Review stamp | — |
| Trash | Red | `#FF3D5A` | the Trash stamp, errors | decoration |
| Text | Text | `#FFF7F0` | body (18.7:1 on Stage) | — |
| Ink | Ink | `#07060B` | text on bright fills, 3px outlines | — |

Neutrals: Panel `#15111F` (cards), Raise `#1E1830`, Line `#332A4A`, Dim `#C9BEDB`, Mute `#8F83B3`.
Stamps always pair colour with the word (Keep / Review / Trash).

### The amp bar (signature device)

Four hard bands, equal width: **Hot, Blaze, Volt, Cyan**. `linear-gradient(90deg,#FF2E88 0 25%,#B47CFF 25% 50%,#FFE600 50% 75%,#2BE7FF 75%)`.
One 5 px bar per page, full width, right under the top bar (landing `lickpick/index.html`, testers `lickpick/beta.html`). In the app it fills the onboarding progress. Nowhere else: it is the amp switching on, not a pattern.

## Type

- **Dela Gothic One** (display, 400): headlines, the wordmark, numbers. Heavy gig-poster letters. Fallback Arial Black / Impact.
- **Archivo** (body, 400–800, buttons 800): clear at small sizes on a dark stage.

## Logo

- Mark: the pick, Volt with a 3–4 px Ink outline, a Hot copy offset behind it, Ink play triangle inside (inline SVG `#logo` in each page). Tilted −8° next to the wordmark.
- Wordmark: Lick**Pick**™ in Dela Gothic One, "Pick" in Volt.
- PNG files: `assets/studio/logos/lickpick.png` (mark), `assets/studio/logos/lickpick-lockup.png`. App icons: `lickpick/app/icon-192-v5.png`, `icon-512-v5.png`, `icon-maskable-512-v5.png`.
- Never recolour the Volt/Hot pair. Never in a frame or tile on a page (app icons are the only tiles).

## Shape

- Radius 16 px cards, 14 px buttons, 12 px icon buttons.
- Hard offset shadows, no blur: `4px 4px 0` Hot on primary buttons, `3px 3px 0` Ink on ghost. Press moves 3 px (a stomp-box press).
- Borders: 3 px Ink on primary and the pick, 2 px Line on ghost.

## Imagery

Real LickPick screens and real-feeling night-stage photos with hands on instruments (`lickpick/assets/`). No stock smiles, no celebrity guitars.
