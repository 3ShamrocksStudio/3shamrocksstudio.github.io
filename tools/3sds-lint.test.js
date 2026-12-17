#!/usr/bin/env node
/* Regression test for tools/3sds-lint.js: node tools/3sds-lint.test.js
   The AI-default fixture must trip every core rule; the golden pages must stay clean.
   © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved. */
'use strict';
const path = require('path');
const { lintFile } = require('./3sds-lint.js');
const root = path.resolve(__dirname, '..');
let fail = 0;
const must = ['legal/copyright-meta', 'a11y/img-alt', 'a11y/contrast-fail', 'layout/eyebrow', 'type/accent-word', 'type/thin-headline', 'type/banned-display-font',
  'layout/numbered-steps', 'copy/slogan-triad', 'copy/fragment-headline', 'copy/long-dash', 'color/house-palette', 'layout/card-grid', 'layout/stat-blocks',
  'copy/middle-dot', 'motion/fade-up-everywhere', 'color/ai-gradient', 'color/gradient-text', 'fx/glass', 'type/banned-font', 'a11y/lang-missing', 'motion/no-reduced-motion'];
const bad = lintFile(path.join(root, 'tools/3sds-lint-fixtures/ai-default.html'));
const got = new Set(bad.findings.map(f => f.rule));
for (const r of must) if (!got.has(r)) { console.log('FAIL fixture did not trip ' + r); fail++; }
for (const g of ['3sds/bible/golden/studio-sprint-en.html', '3sds/bible/golden/clinic-before-after-he.html']) {
  const res = lintFile(path.join(root, g));
  const hard = res.findings.filter(f => f.severity === 'P0' || f.severity === 'P1');
  if (hard.length) { console.log('FAIL ' + g + ' has ' + hard.length + ' P0/P1: ' + hard.map(f => f.rule).join(', ')); fail++; }
}
console.log(fail ? fail + ' failure(s)' : 'PASS: fixture trips ' + must.length + ' rules, golden pages clean');
process.exit(fail ? 1 : 0);
