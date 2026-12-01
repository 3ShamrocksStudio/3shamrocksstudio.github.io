# Curb · Brand v3

© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
Version 3, 1 Dec 2026. Live brand book: https://3shamrocks.com/curb/brand/

**Goal line:** Curb · seed and Series A founders · paste a URL and scan · $29 full report or $12/month weekly watch on Gumroad.

**Idea:** the curb cut. A small ramp in the kerb, made for wheelchairs, that ended up helping everyone. That is the case for web accessibility in one object.

**Source objects:** the kerb with tactile paving (hero edges, logo), and the inspection report sheet (the report layout: asphalt top rule, ruled cells, mono field labels).

## Logo
- The letters stand on a kerb; the "u" drops into the curb cut; four tactile dots sit at the bottom of the ramp.
- The kerb and the "u" share one colour: **petrol on light**, **yellow on dark**. Dots are always yellow.
- Files: `logo-light.png` (asphalt + petrol, transparent), `logo-dark.png` (paper + yellow, transparent), `icon-512.png` (paper "u" in a yellow cut on petrol).
- Always use the PNGs. Never crop the kerb or the dots.

## Palette
| Name | Hex | Job | Share |
|---|---|---|---|
| Signal petrol | `#0E5A66` | Brand: hero bands, kerb and "u" on light, links, focus | 22% |
| Tactile yellow | `#FFC930` | Every action, tactile dots, kerb and "u" on dark. Never text on light | 8% |
| Asphalt | `#1B2124` | Text, dark bands, report top rule, pricing | 20% |
| Paper | `#F6F5F1` | Page ground (pale concrete, not cream) | 40% |
| Concrete | `#E6E4DE` | Kerb strip, dial tracks, quiet fills | 10% |

Support: petrol deep `#0A4650`, petrol tint `#DDECEC`, yellow deep `#D9A400`, ink 2 `#3C4549`, muted `#5A6569`, fog `#B9C2C4` (on asphalt), mist `#D5E8EA` (on petrol), line `#D6D3CB`.

**Why v3 changed:** v2 paired electric access-blue `#2B59FF` with coral `#FF5A4E`. Both were loud and near-opposite on the colour wheel, so they fought each other and the yellow (Dave, 1 Dec: "blue and orange not harmonious"). Petrol is a deep, low-chroma blue-green, so tactile yellow carries all the energy and the pair reads calm. Coral, bubblegum, lilac and mint are gone.

## Data colours (report only)
- Severity: critical `#B8322A`, serious `#C75A16`, moderate `#9A7000`, minor `#6F7A7E` (a red to grey ramp that reads in order in greyscale).
- Status: passed `#1C7648` (go), failed `#B8322A` (stop), advice only `#FFC930`, not on this page `#CFCCC4`.
- WCAG principles pie: perceivable `#0E5A66`, operable `#FFC930`, understandable `#1B2124`, robust `#8E989B` (four distinct lightness steps).
- Every chart is drawn to scale from the scan's own numbers, and every bar or slice has its number printed beside it. The sample report is labelled as a real sample with the name withheld.

## Contrast (WCAG AA, all pass)
Asphalt on paper 14.9 · ink 2 on paper 9.0 · muted on paper 5.5 · petrol on paper 7.2 · white on petrol 7.9 · yellow on petrol 5.1 · mist on petrol 6.2 · asphalt on yellow 10.6 · paper on asphalt 14.9 · yellow on asphalt 10.6 · fog on asphalt 9.0 · stop red on white 6.0 · go green on white 5.6 · petrol on tint 6.5.
Yellow is never used as text on light grounds.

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
