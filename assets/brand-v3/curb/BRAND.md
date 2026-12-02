# Curb · Brand v4

© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
Version 4, 2 Dec 2026 (palette). Version 3, 1 Dec 2026. Live brand book: https://3shamrocks.com/curb/brand/

**Goal line:** Curb · seed and Series A founders · paste a URL and scan · $29 full report or $12/month weekly watch on Gumroad.

**Idea:** the curb cut. A small ramp in the kerb, made for wheelchairs, that ended up helping everyone. That is the case for web accessibility in one object.

**Source objects:** the kerb with tactile paving (hero edges, logo), and the inspection report sheet (the report layout: asphalt top rule, ruled cells, mono field labels).

## Logo
- The letters stand on a kerb; the "u" drops into the curb cut; four tactile dots sit at the bottom of the ramp.
- The kerb and the "u" share one colour: **signal teal on light**, **traffic yellow on dark**. Dots are always yellow.
- Files: `logo-light.png` (asphalt + teal, transparent), `logo-dark.png` (paper + yellow, transparent), `icon-512.png` (paper "u" in a yellow cut on teal). Recoloured to v4 on 2 Dec 2026, same artwork.
- Always use the PNGs. Never crop the kerb or the dots.

## Palette (v4, 2 Dec 2026)
| Name | Hex | Job | Share |
|---|---|---|---|
| Signal teal | `#007A82` | Brand: hero bands, kerb and "u" on light, links, focus. White text on it | 22% |
| Traffic yellow | `#FFD60A` | Every action, tactile dots, kerb and "u" on dark. Asphalt text on it. Never text on light | 8% |
| Tomato red | `#FF4A3D` | Stop: critical, failed, low score. Asphalt text on it | report |
| Juicy orange | `#FF8C1A` | Serious issues in charts. Fill only, asphalt text on it | report |
| Vest teal | `#2DD4BF` | Cool partner on dark: weekly-watch stripe, info signal. Asphalt text on it | accent |
| Asphalt | `#1B2124` | Text, dark bands, report top rule, pricing | 20% |
| Paper | `#F6F5F1` | Page ground (pale concrete, not cream) | 40% |
| Concrete | `#E6E4DE` | Kerb strip, dial tracks, quiet fills | 10% |

Support: teal deep `#005E66` (hover), teal tint `#DDF3F0` (icon discs, locked box), yellow deep `#E0AE00` (button edge), go green `#1FBF6A` (fill), red ink `#D0281C` and green ink `#137A45` (red/green as text on light), ink 2 `#3C4549`, muted `#5A6569`, fog `#B9C2C4` (on asphalt), mist `#EAF8F6` (on teal), line `#D6D3CB`.

**Why v4 changed:** Dave, 2 Dec: v3's red, orange and yellow were "very dark, dull and desaturated". v4 takes them from fresh traffic paint: tomato, juicy orange, lemon-bright yellow, a brighter teal, and vest teal as the cool partner on dark. Still no electric blue against orange (the v2 clash).

**Rules:** bright colours (yellow, tomato, orange, vest teal, go green) always carry asphalt text. White text sits only on signal teal or teal deep. Red or green as text on light uses the ink versions. Colour never carries meaning alone: every severity row, bar and slice prints its word and number; signal discs carry ✓, ! or i.

## Data colours (report only)
- Severity: critical `#FF4A3D`, serious `#FF8C1A`, moderate `#FFD60A`, minor `#9AA5A9`.
- Status: passed `#1FBF6A` (go), failed `#FF4A3D` (stop), advice only `#FFD60A`, not on this page `#D9D6CE`.
- WCAG principles pie: perceivable `#007A82`, operable `#FFD60A`, understandable `#1B2124`, robust `#9AA5A9`.
- Every chart is drawn to scale from the scan's own numbers, and every bar or slice has its word and number printed beside it. The sample report is labelled as a real sample with the name withheld.

## Contrast (WCAG AA, all computed, all pass)
Body text 4.5:1, large text and UI 3:1.
Asphalt on paper 14.9; ink 2 on paper 9.0; muted on paper 5.5; teal on paper 4.7; teal on white 5.1; white on teal 5.1; mist on teal 4.7; white on teal deep 7.5; asphalt on yellow 11.5; asphalt on tomato 4.9; asphalt on orange 7.0; asphalt on vest teal 8.8; asphalt on go green 6.8; yellow on asphalt 11.5; vest teal on asphalt 8.8; fog on asphalt 9.0; red ink on white 5.3; red ink on paper 4.8; green ink on white 5.4; green ink on paper 4.9.
UI: yellow focus ring on teal 3.6; teal focus ring on paper 4.7; tomato on white 3.3 (dial, bars).
Yellow, orange, go green and the greys are fills only, never text on light.

## Type
- **Overpass** 800–900 display, 400–700 body: open-source Highway Gothic, the lettering of road signs.
- **Overpass Mono** 500–600: data, WCAG codes, report fields.
- **IBM Plex Sans Hebrew** 400/700 for Hebrew (Overpass has no Hebrew glyphs). Same open, engineered shapes.

## Voice
A helpful traffic engineer talking to a founder: calm, plain, specific. Points to the fix. Never scares, never shames. First person singular when Dave talks ("I can fix it in your code"). No "100% compliant", no lawsuit scare copy.

## Files
- `logo-light.png`, `logo-dark.png`, `icon-512.png`
- `share-1200x630.png`: Open Graph / LinkedIn share image
- `gumroad-cover-report-1280x720.png`: cover for the $29 full report (Gumroad product accessibility-report-pro)
- `gumroad-cover-monitor-1280x720.png`: cover for the $12/month weekly watch (Gumroad product accessibility-monitor)
- `palette.json`: tokens, roles and checked contrast pairs
