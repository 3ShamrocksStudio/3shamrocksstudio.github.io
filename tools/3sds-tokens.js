#!/usr/bin/env node
/*
 * 3sds-tokens.js : builds 3sds/bible/3sds.css from 3sds/bible/tokens.json (DTCG 2025.10).
 *   node tools/3sds-tokens.js           write 3sds.css
 *   node tools/3sds-tokens.js --check   exit 1 if 3sds.css is out of date or a token is broken
 * tokens.json is the only place a 3SDS value is typed by hand. No dependencies.
 * © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, '3sds/bible/tokens.json');
const OUT = path.join(ROOT, '3sds/bible/3sds.css');
const tokens = JSON.parse(fs.readFileSync(SRC, 'utf8'));
const errors = [];

function at(p) { return p.split('.').reduce((o, k) => (o ? o[k] : undefined), tokens); }
function isToken(o) { return o && typeof o === 'object' && '$value' in o; }
function cssName(p) {
  return '--sds-' + p
    .replace(/^color\.ref\./, '')
    .replace(/^color\.sys\.(night|mist)\./, '')
    .replace(/^color\.river-line\.one$/, 'river-1').replace(/^color\.river-line\.two$/, 'river-2').replace(/^color\.river-line\.three$/, 'river-3')
    .replace(/^color\.gradient-stops\./, 'grad-')
    .replace(/^font\.family\./, 'font-').replace(/^font\.weight\./, 'weight-').replace(/^font\.size\./, 'size-').replace(/^font\.line-height\./, 'lh-')
    .replace(/^motion\.duration\./, 'dur-').replace(/^motion\.easing\./, 'ease-')
    .replace(/\./g, '-');
}
function colorCss(v) {
  if (typeof v === 'string') return v;
  const h = v.hex; const c = v.components;
  const fromHex = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  if (c && c.some((x, i) => Math.abs(x - fromHex[i]) > 0.004)) errors.push('components do not match hex ' + h + ' (' + c.join(',') + ')');
  if (v.alpha !== undefined && v.alpha < 1) return 'rgba(' + fromHex.map(x => Math.round(x * 255)).join(',') + ',' + v.alpha + ')';
  return h.toUpperCase();
}
function valueCss(p, tok, type) {
  const v = tok.$value;
  if (typeof v === 'string' && /^\{.+\}$/.test(v)) { const ref = v.slice(1, -1); if (!isToken(at(ref))) errors.push(p + ' points to missing ' + ref); return 'var(' + cssName(ref) + ')'; }
  const ext = tok.$extensions && tok.$extensions['com.3shamrocks.css'];
  if (ext) return ext;
  switch (type) {
    case 'color': return colorCss(v);
    case 'gradient': return 'linear-gradient(90deg,' + v.map(s => (typeof s.color === 'string' && /^\{/.test(s.color) ? 'var(' + cssName(s.color.slice(1, -1)) + ')' : colorCss(s.color)) + ' ' + Math.round(s.position * 100) + '%').join(',') + ')';
    case 'fontFamily': return (Array.isArray(v) ? v : [v]).map(f => /\s|^\d/.test(f) && !/^(sans-serif|serif|monospace)$/.test(f) ? '"' + f + '"' : f).join(',');
    case 'dimension': return v.value + v.unit;
    case 'duration': return v.value + v.unit;
    case 'cubicBezier': return 'cubic-bezier(' + v.join(',') + ')';
    default: return String(v);
  }
}
function collect(node, p, inherited, out) {
  if (!node || typeof node !== 'object') return;
  const type = node.$type || inherited;
  if (isToken(node)) { out.push({ path: p, tok: node, type }); return; }
  for (const k of Object.keys(node)) if (!k.startsWith('$')) collect(node[k], p ? p + '.' + k : k, type, out);
}
const all = []; collect(tokens, '', undefined, all);
const rootLines = [], mistLines = [], nightLines = [];
for (const t of all) {
  const line = '  ' + cssName(t.path) + ': ' + valueCss(t.path, t.tok, t.type) + ';' + (t.tok.$description && t.path.startsWith('color.ref') ? ' /* ' + t.tok.$description.replace(/\*\//g, '') + ' */' : '');
  if (t.path.startsWith('color.sys.mist.')) mistLines.push(line);
  else if (t.path.startsWith('color.sys.night.')) { rootLines.push(line); nightLines.push(line.replace(/ \/\*.*\*\/$/, '')); }
  else rootLines.push(line);
}

const BASE = String.raw`
/* ---------------------------------------------------------------- studio faces */
@font-face{font-family:"3S Meruba";src:url("../signs-of-life/3S-Meruba-Black.woff2") format("woff2");font-weight:900;font-style:normal;font-display:swap}
@font-face{font-family:"3S Clovercut";src:url("../type/3S-Clovercut-Stencil.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}
@font-face{font-family:"3S Rogue";src:url("../type/3S-Rogue-Condensed.woff2") format("woff2");font-weight:400;font-style:normal;font-display:swap}

/* ---------------------------------------------------------------- base (opt in with class="sds" on <body>) */
.sds{background:var(--sds-ground);color:var(--sds-text);font:var(--sds-weight-text) var(--sds-size-body)/var(--sds-lh-body) var(--sds-font-text);-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
.sds *,.sds *::before,.sds *::after{box-sizing:border-box}
.sds :where(h1,h2,h3,p,ul,ol,figure,blockquote,dl,dd){margin:0}
.sds :where(img,svg,video){display:block;max-width:100%}
.sds :where(h1,h2,h3){font-family:var(--sds-font-display);font-weight:var(--sds-weight-display);letter-spacing:0;text-wrap:balance}
.sds :where(h1,h2):lang(en){text-transform:uppercase}
.sds h1{font-size:var(--sds-size-display);line-height:var(--sds-lh-display)}
.sds h2{font-size:var(--sds-size-h2);line-height:var(--sds-lh-h2)}
.sds h3{font-size:var(--sds-size-h3);line-height:var(--sds-lh-h3)}
.sds a{color:var(--sds-link);text-underline-offset:.2em;text-decoration-thickness:2px}
.sds :focus-visible{outline:var(--sds-stroke-focus) solid var(--sds-focus);outline-offset:3px}

/* surfaces: night is the default; a mist block or page remaps the same names */
.sds-night{background:var(--sds-ground);color:var(--sds-text)}
.sds-mist{background:var(--sds-ground);color:var(--sds-text)}
.sds-band{background:var(--sds-violet-deep);color:var(--sds-text)}

/* layout */
.sds-wrap{max-width:var(--sds-space-wrap);margin-inline:auto;padding-inline:var(--sds-space-gutter)}
@media (min-width:600px){.sds-wrap{padding-inline:var(--sds-space-5)}}
.sds-hero{font-size:var(--sds-size-display-xl)!important;line-height:var(--sds-lh-display)}
.sds-lede{font-size:var(--sds-size-lede);line-height:var(--sds-lh-lede);color:var(--sds-text-2);max-width:36em}

/* actions: one leaf button per view */
.sds-btn{display:inline-flex;align-items:center;justify-content:center;gap:var(--sds-space-3);min-height:52px;padding:14px 26px;border:0;border-radius:var(--sds-radius-cut);background:var(--sds-action);color:var(--sds-on-action);font:var(--sds-weight-strong) var(--sds-size-body)/1 var(--sds-font-text);text-decoration:none;cursor:pointer;transition:transform var(--sds-dur-quick) var(--sds-ease-out),background-color var(--sds-dur-quick) var(--sds-ease-out)}
.sds .sds-btn{color:var(--sds-on-action)}
.sds-btn:hover{transform:translateY(-2px)}
.sds-btn--line{background:transparent;color:var(--sds-text);box-shadow:inset 0 0 0 2px currentColor}
.sds .sds-btn--line{color:var(--sds-text)}

/* signature 1: the leaf corner (two opposite corners only, mirrors in RTL) */
.sds-leaf{border-start-start-radius:var(--sds-radius-leaf);border-end-end-radius:var(--sds-radius-leaf);border-start-end-radius:0;border-end-start-radius:0}
.sds-leaf--sm{border-start-start-radius:var(--sds-radius-leaf-sm);border-end-end-radius:var(--sds-radius-leaf-sm)}

/* signature 2: the River of Three (three strokes: violet, cyan, leaf) */
.sds-river{display:block;height:calc(var(--sds-stroke-river) * 5);background:linear-gradient(var(--sds-river-1) 0 20%,transparent 0 40%,var(--sds-river-2) 0 60%,transparent 0 80%,var(--sds-river-3) 0);border:0;margin:0}
.sds-river--v{width:calc(var(--sds-stroke-river) * 5);height:auto;background:linear-gradient(90deg,var(--sds-river-1) 0 20%,transparent 0 40%,var(--sds-river-2) 0 60%,transparent 0 80%,var(--sds-river-3) 0)}
[dir="rtl"] .sds-river--v{transform:scaleX(-1)}

/* signature 3: the level bar (HUD) */
.sds-hud{font-family:var(--sds-font-hud);font-weight:400;letter-spacing:.02em;font-variant-numeric:tabular-nums}
.sds-level{position:relative;height:12px;background:var(--sds-line);border-radius:0}
.sds-level>i{position:absolute;inset-block:0;inset-inline-start:0;width:var(--fill,50%);background:var(--sds-grad-river)}
[dir="rtl"] .sds-level>i{background:linear-gradient(270deg,var(--sds-ocean),var(--sds-cyan) 45%,var(--sds-leaf))}

/* signature 4: fireflies (a quiet field of gold, mint and violet sparks; decoration only) */
.sds-fireflies{background-image:radial-gradient(circle at 9% 18%,var(--sds-gold) 0 2.2px,transparent 3.4px),radial-gradient(circle at 71% 9%,var(--sds-mint) 0 1.4px,transparent 2.4px),radial-gradient(circle at 44% 63%,var(--sds-violet-light) 0 1.8px,transparent 3px),radial-gradient(circle at 88% 77%,var(--sds-gold) 0 1.2px,transparent 2.2px),radial-gradient(circle at 23% 81%,var(--sds-cyan) 0 1.6px,transparent 2.6px),radial-gradient(circle at 57% 31%,var(--sds-gold) 0 1px,transparent 2px),radial-gradient(circle at 36% 12%,var(--sds-violet-light) 0 1.2px,transparent 2.2px),radial-gradient(circle at 81% 44%,var(--sds-mint) 0 2px,transparent 3.2px);background-size:610px 430px,610px 430px,610px 430px,610px 430px,890px 590px,890px 590px,890px 590px,890px 590px}

/* object marks */
.sds-stamp{font-family:var(--sds-font-stencil);font-weight:400;letter-spacing:.04em}

/* the one entrance per page */
@keyframes sds-sprout{from{transform:scale(.62) translateY(14px);opacity:0}to{transform:none;opacity:1}}
.sds-sprout{transform-origin:50% 100%;animation:sds-sprout var(--sds-dur-sprout) var(--sds-ease-sprout) both}
@media (prefers-reduced-motion:reduce){.sds-sprout{animation:none}.sds-btn,.sds-btn:hover{transition:none;transform:none}}

/* access */
.sds-sr{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}

/* footer: the IP line on everything */
.sds-foot{font:var(--sds-weight-text) var(--sds-size-micro)/1.5 var(--sds-font-text);color:var(--sds-text-3);padding-block:var(--sds-space-6)}
`;

const css = `/* 3SDS v2 tokens and base. GENERATED by tools/3sds-tokens.js from 3sds/bible/tokens.json. Do not edit by hand.
   Rulebook: 3sds/bible/3SDS-BIBLE.md   Linter: tools/3sds-lint.js
   © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved. */

:root{
${rootLines.join('\n')}
  color-scheme:dark;
}
[data-surface="mist"],.sds-mist{
${mistLines.join('\n')}
  color-scheme:light;
}
[data-surface="night"],.sds-night,.sds-band{
${nightLines.join('\n')}
  color-scheme:dark;
}
${BASE}`;

if (errors.length) { console.error('3sds-tokens: ' + errors.length + ' token error(s)\n  ' + errors.join('\n  ')); process.exit(1); }
if (process.argv.includes('--check')) {
  const cur = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
  if (cur !== css) { console.error('3sds-tokens: 3sds.css is out of date. Run: node tools/3sds-tokens.js'); process.exit(1); }
  console.log('3sds-tokens: 3sds.css matches tokens.json (' + all.length + ' tokens).');
} else {
  fs.writeFileSync(OUT, css);
  console.log('3sds-tokens: wrote ' + path.relative(process.cwd(), OUT) + ' (' + all.length + ' tokens).');
}
