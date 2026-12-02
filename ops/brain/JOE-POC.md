# JOE-POC: handyman-world techniques (joeofalltrades concept, 2 Dec 2026)

## Logo (2 Dec 2026, after the client meeting)
- Joe kept his name: the wordmark is "joeofalltrades" in Barlow Condensed, "joe" ExtraBold + "ofalltrades" Medium, drawn as outlines (no font load). The hat-and-glasses icon is unchanged; its cap is now blank (no text in the cap, ever).
- Files: logo-joat(-neg).svg horizontal lockup (reads at 24px tall), logo-joat-stack(-neg).svg stacked, logo-cap(-neg).svg icon only for spots under ~60px. Negative version sets "joe" in work yellow.
- Generator: wordmark height ~0.9 of the icon height, so the name stays the large part.

## Palette v2 (2 Dec 2026)
Tokens live at the end of c/joat-k7m2q/joe.css. Ratios are computed (WCAG 2.x relative luminance), not eyeballed.

Core
- Work yellow `--joat-y` #F3BD1C: buttons, marks. Ink on it 10.59:1.
- Yellow shadow `--joat-y-d` #A87C0A: button shadow, rules. On paper 3.42:1 (graphics only).
- Warm black `--ink` #17140F: text. On paper 16.59, on paper-2 15.04, on plaster 13.47.
- `--ink-2` #2C2721: secondary text. On paper 13.36.
- `--muted` #5F584E: small print. On paper 6.34, on plaster 5.15.
- Primer white `--paper` #F7F3EA, `--paper-2` #EEE8DB. Plaster `--khaki` #E5DCC8, `--khaki-2` #D2C5A8.
- Hero base `--char` #1B1814.

Support
- Painter's-tape blue `--tape` #2A6CAB: on paper 4.95, white on it 5.48. Tint #DCE7F3.
- Carpenter's-pencil red `--pencil` #B5371F: on paper 5.37, white on it 5.95. Tint #F5DCD4.

Trades (white icon/text on each)
- Water #2D6A8F 5.88, damp #2B7369 5.59, repairs #AE4E2B 5.35, wood #8A5F2D 5.59, outdoor #52703A 5.62.

Seasons and chagim: deep / mid (hero gradient), trio a / b / c (stripe over the season bar), bar + bar text.
Paper text on the hero mid tone, and bar text on the bar:
- Rain season: #1B2A36 / #2E4556, slate blue #4A6A82, wet concrete #7D8285, raincoat yellow #F3BD1C, bar #3E5C72 white. Paper 9.02, yellow 5.76, bar 7.05.
- Early summer: #212B22 / #3D4E3C, sage #8DA287, fresh paint #F4F1E8, blossom #E3A3AE, bar #8DA287 ink. Paper 8.06, yellow 5.14, bar 6.69.
- Summer: #3A2014 / #6A3620, sun amber #EFA53A, sky #8EC3DE, terracotta #B5532F, bar #A3472A white. Paper 8.77, yellow 5.60, bar 6.01.
- Autumn: #2C2214 / #4F3D1F, rust #A3461E, ochre #C99231, olive #6E6B30, bar #9A4220 white. Paper 9.39, yellow 5.99, bar 6.62.
- Hanukkah: #121722 / #1E2B40, menorah blue #3D6AA8, silver #C9CED6, candle gold #F3BD1C, bar #2F5A92 white. Paper 12.86, bar 7.00.
- Rosh Hashana: #2E1418 / #55242A, pomegranate #9E2F3C, honey #E2A33A, apple #8DA44A, bar #9E2F3C white. Paper 11.34, bar 7.18.
- Sukkot: #1F2A17 / #3B4D26, palm #56733A, schach straw #D6B56E, etrog #E8C93A, bar #4E6B33 white. Paper 8.33, bar 6.04.
- Tu BiShvat: #1F2A1E / #3A4C36, almond blossom #F0C6CF, leaf #6E8F4E, bark #6B4E37, bar #4F6E38 white. Paper 8.37, bar 5.80.
- Purim: #261A2C / #45304F, plum #7B3F78, confetti yellow #F3BD1C, teal #2B7369, bar #7B3F78 white. Paper 10.60, bar 7.44.
- Pesach: #262414 / #4A4526, matzah #E3C98E, spring green #5E7D33, wine #7E2639, bar #5A772F white. Paper 8.74, bar 5.10.
- Yom Ha'atzmaut: #12233A / #1F3D63, flag blue #1F4E8C, white #F7F3EA, sky #8EC3DE, bar #1F4E8C white. Paper 9.95, bar 8.31.
- Lag BaOmer: #1A1512 / #3A2318, bonfire #D2662A, ember #F3BD1C, smoke #6F6A66, bar #A9471F white. Paper 13.23, bar 5.82.
- Shavuot: #242816 / #46502A, wheat #E0BE6A, green #5E7D33, milk #F7F3EA, bar #5A772F white. Paper 7.77, yellow 4.96, bar 5.10.

Hero copy over the photos, worst sampled pixel (390 and 1440, all 4 seasons and 9 chagim): h1 9.82 or better, lede 10.12 or better, promise 7.95 or better. That comes from the `.hero2::after` scrim in the season's deep colour.

## Season change motion
- A season or chag change crossfades in 500ms: `document.startViewTransition` covers the colours, photo and copy together. Where that is missing, the `--sea-*` tokens are registered with `@property` and glide. The trio stripe wipes across the bar once. Reduced motion: an instant switch.
- Book Joe tap: the button seats 3px and a chalk line snaps under the label (450ms).

Internal note. These are the techniques used on c/joat-k7m2q/ so 3Shamrocks can reuse the ones that work on its own site.
© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.

## Texture
- Brush-stroke band edges: a `::before` strip, 20-24px tall, above the colored section. It gets the band color and a CSS `mask` from an inline SVG data-URI path (wobbly top edge, `preserveAspectRatio="none"`). Used on .managers, .dough2 and .reels-band. It costs nothing: no images and no filters on live content.
- Roller marks: on the yellow reels band, a 300px tile of `feTurbulence` (fractalNoise, baseFrequency `.012 .9`, so streaky in one direction) passed through `feColorMatrix` down to about 13% alpha, inside a data-URI SVG background. On the slate and amber bands, a cheaper repeating-linear-gradient of faint vertical stripes. The SVG filter only runs once, as a background image, never on DOM content.
- Paint-chip headers in #trades: the band under each h3 has a small masked SVG drip edge.

## Drip (the one drip moment)
- `.coat.drip` (the six-color stripe under the hero): each segment has a `::after` drip, 10px wide with rounded bottom corners, each with its own `--d` length and left offset. On load, `@keyframes jdrip` animates `scaleY` 0 → 1.06 → 1 (transform-origin top), with staggered delays. It only runs under `prefers-reduced-motion: no-preference`. Otherwise the drips just sit there, static.

## Motion family: "measured and marked"
- Every motion is a tool mark that runs once, with one easing: `--ease-tool: cubic-bezier(.2,.8,.2,1)`.
- How it triggers: any element with `[data-in]` gets class `.in` once, from a single IntersectionObserver at threshold .35 (joe.js). `html.js` is only set when IO exists and reduced motion is off, so with reduced motion everything shows in its final state.
- Tape-measure underline: on `h2.tape`, a `::after` bar in JOAT yellow with tick marks from two repeating-linear-gradients (every 8px and every 40px). It goes from `scaleX(0)` to 1. Used on 3 headings only.
- Pencil circle: an SVG path around "0 NIS" on the rate card. `stroke-dasharray` and `stroke-dashoffset` draw it in.
- Level bubble: a spirit-level bar on the rate card. The bubble starts at 8% and settles to center with an overshoot ease.
- No fade-ups anywhere.

## Icon rule
- 24px grid, stroke 2.6, round caps and joins, no fills, currentColor. CSS enforces it on `.ico svg`, `.trust svg`, `.ll-link svg` and `.mgr-ic`.
- Bullets are screws, never numbers: a `--screw` token made of a radial-gradient metal head plus two crossed linear-gradient slots. Used in the landlord flow and the season-bar job list.

## Joe's Dough interaction
- A sub-brand inside joeofalltrades: a `.jd-mark` ticket (JOAT yellow, ink, notched ends from two radial-gradient masks, and the cap logo). The same mark appears in the hero holiday banner and on the gift.
- The gift arrives wrapped in a yellow ribbon: `.rib-v` and `.rib-h` bars, plus an SVG bow. Tapping "Pull the ribbon" (a real button), picking a pack, or hovering on desktop opens it. Opening scales the ribbons away, drops the bow, gives the note a small lift, and nudges "Give this gift" once. Reduced motion: it starts unwrapped.
- Packs are hanging gift tags (masked punch hole, hard ink shadow). The selected tag swings with a damped rotate keyframe.

## Day picker (booking)
- The next 14 days as 64-80px tiles: weekday, date, month. Shabbat is shown, but dashed, hatched and disabled, labeled "Shabbat".
- Selected state is ink with a yellow date. The one next step is a full-width button that reads "See open times on Fri 4 Dec".
- That button opens Joe's Calendly at the chosen date (`&month=YYYY-MM&date=YYYY-MM-DD`). Calendly no longer loads until the visitor asks, so the page stays lighter.
- The phone thumb bar hides while #request is on screen (`html.req-on`).

## Also reusable
- Printed rate card: a price tag with a punch hole, a dashed tear line, an 8px hard ink offset shadow, and dashed row rules.
- Job ticket: an ink header with a yellow rule, ruled carbon-copy lines (repeating-linear-gradient), CSS checkboxes with ticks, and one rubber stamp.
- Holiday banner: driven by the holiday data in joe.js (greeting plus gift line per holiday, with a default), placed under the Book buttons so the first screen at 390 still shows Book Joe.
