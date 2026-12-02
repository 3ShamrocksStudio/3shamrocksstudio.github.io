# JOE-POC: handyman-world techniques (THE JOAT concept, 2 Dec 2026)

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
- A sub-brand inside THE JOAT: a `.jd-mark` ticket (JOAT yellow, ink, notched ends from two radial-gradient masks, and the cap logo). The same mark appears in the hero holiday banner and on the gift.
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
