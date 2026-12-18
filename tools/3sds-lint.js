#!/usr/bin/env node
/*
 * 3sds-lint.js : the 3SDS design linter (v2.0, 17 Dec 2026)
 * Scans HTML and CSS for the "AI default" look and for 3SDS rule breaks.
 * Rule ids and severities match 3sds/bible/3SDS-BIBLE.md, section 10.
 *
 *   node tools/3sds-lint.js <file.html|file.css|dir> [more...] [--json] [--min=P2]
 *
 * Exit code 1 when any P0 is found. No dependencies.
 * Silence one finding on purpose (reason required, it shows in the report):
 *   HTML  <!-- 3sds-allow layout/numbered-steps: Dave asked for the arcade 1-2-3-4 (Nov 2026) -->
 *   CSS   / * 3sds-allow fx/glass: nav needs blur over video * /   (applies to the next element or rule)
 *   File  3sds-allow-file <rule>: <reason>   (anywhere in a comment)
 *
 * © 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
 */
'use strict';
const fs = require('fs');
const path = require('path');

/* ------------------------------------------------------------------ options */
const argv = process.argv.slice(2);
const opts = { json: false, min: 'P3' };
const targets = [];
for (const a of argv) {
  if (a === '--json') opts.json = true;
  else if (a.startsWith('--min=')) opts.min = a.slice(6).toUpperCase();
  else if (a === '-h' || a === '--help') { usage(); process.exit(0); }
  else targets.push(a);
}
function usage() {
  console.log('3sds-lint: node tools/3sds-lint.js <file.html|file.css|dir> [...] [--json] [--min=P0|P1|P2|P3]\nExit 1 when any P0 is found.');
}
if (!targets.length && require.main === module) { usage(); process.exit(2); }
const SEV = ['P0', 'P1', 'P2', 'P3'];
const minIdx = Math.max(0, SEV.indexOf(opts.min) < 0 ? 3 : SEV.indexOf(opts.min));

/* ------------------------------------------------------------------ helpers */
function lineIndex(src) { const a = [0]; for (let i = 0; i < src.length; i++) if (src.charCodeAt(i) === 10) a.push(i + 1); return a; }
function lineOf(idx, off) { let lo = 0, hi = idx.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (idx[m] <= off) lo = m; else hi = m - 1; } return lo + 1; }
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '\u2014', ndash: '\u2013', middot: '\u00b7', bull: '\u2022', copy: '\u00a9', rsquo: '\u2019', lsquo: '\u2018', rdquo: '\u201d', ldquo: '\u201c', hellip: '\u2026', times: '\u00d7', shy: '', zwj: '', zwnj: '', lrm: '', rlm: '', reg: '\u00ae', trade: '\u2122', deg: '\u00b0', rarr: '\u2192', larr: '\u2190', horbar: '\u2015' };
function decode(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') { const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); try { return String.fromCodePoint(n); } catch (_) { return m; } }
    const v = ENT[e.toLowerCase()]; return v === undefined ? m : v;
  });
}
function clip(s, n = 70) { s = String(s).replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '\u2026' : s; }
function words(s) { return s.trim().split(/\s+/).filter(Boolean); }

/* ------------------------------------------------------------------ HTML parser */
const VOID = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
const RAWTEXT = new Set(['script', 'style', 'textarea', 'title', 'noscript', 'xmp']);
const CLOSES_P = new Set('address article aside blockquote details div dl fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hgroup hr main menu nav ol p pre section table ul'.split(' '));
function parseAttrs(s) {
  const out = {}; const re = /([^\s"'>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g; let m;
  while ((m = re.exec(s))) out[m[1].toLowerCase()] = decode(m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4] !== undefined ? m[4] : '');
  return out;
}
function parseHTML(src) {
  const root = { type: 'el', tag: '#root', attrs: {}, children: [], parent: null, start: 0, end: src.length };
  const stack = [root];
  const cur = () => stack[stack.length - 1];
  const closeTo = (tag, at) => { for (let k = stack.length - 1; k > 0; k--) if (stack[k].tag === tag) { while (stack.length > k) { stack.pop().end = at; } return true; } return false; };
  let i = 0; const n = src.length;
  const pushText = (a, b) => { if (b > a) cur().children.push({ type: 'text', text: decode(src.slice(a, b)), start: a, parent: cur() }); };
  while (i < n) {
    const lt = src.indexOf('<', i);
    if (lt < 0) { pushText(i, n); break; }
    pushText(i, lt);
    if (src.startsWith('<!--', lt)) {
      const e = src.indexOf('-->', lt + 4); const end = e < 0 ? n : e + 3;
      cur().children.push({ type: 'comment', text: src.slice(lt + 4, e < 0 ? n : e), start: lt, end, parent: cur() });
      i = end; continue;
    }
    if (src[lt + 1] === '!' || src[lt + 1] === '?') { const e = src.indexOf('>', lt); i = e < 0 ? n : e + 1; continue; }
    const m = /^<(\/?)([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/.exec(src.slice(lt, lt + 4000));
    if (!m) { pushText(lt, lt + 1); i = lt + 1; continue; }
    const closing = m[1] === '/'; const tag = m[2].toLowerCase(); const end = lt + m[0].length;
    if (closing) { closeTo(tag, end); i = end; continue; }
    const p = cur();
    if (p.tag === 'p' && CLOSES_P.has(tag)) closeTo('p', lt);
    if ((tag === 'li' && cur().tag === 'li') || ((tag === 'dt' || tag === 'dd') && (cur().tag === 'dt' || cur().tag === 'dd')) || ((tag === 'td' || tag === 'th') && (cur().tag === 'td' || cur().tag === 'th')) || (tag === 'tr' && cur().tag === 'tr') || (tag === 'option' && cur().tag === 'option')) { const t = stack.pop(); t.end = lt; }
    const el = { type: 'el', tag, attrs: parseAttrs(m[3]), children: [], parent: cur(), start: lt, end };
    cur().children.push(el);
    const selfClose = /\/\s*$/.test(m[3]);
    if (VOID.has(tag) || (selfClose && (tag === 'svg' || tag.includes(':') || cur().tag === 'svg' || isInSvg(el)))) { i = end; continue; }
    if (RAWTEXT.has(tag)) {
      const re = new RegExp('</' + tag + '\\s*>', 'i'); const rest = src.slice(end); const mm = re.exec(rest);
      const cEnd = mm ? end + mm.index : n;
      el.raw = src.slice(end, cEnd); el.rawStart = end;
      if (tag === 'title' || tag === 'textarea' || tag === 'noscript') el.children.push({ type: 'text', text: decode(el.raw), start: end, parent: el, raw: true });
      el.end = mm ? cEnd + mm[0].length : n; i = el.end; continue;
    }
    stack.push(el); i = end;
  }
  while (stack.length > 1) stack.pop().end = n;
  return root;
}
function isInSvg(el) { for (let p = el.parent; p; p = p.parent) if (p.tag === 'svg') return true; return false; }
function walk(node, fn) { fn(node); if (node.children) for (const c of node.children) walk(c, fn); }
function elements(root) { const a = []; walk(root, n => { if (n.type === 'el' && n.tag !== '#root') a.push(n); }); return a; }
function elKids(el) { return el.children.filter(c => c.type === 'el'); }
function classes(el) { return (el.attrs.class || '').split(/\s+/).filter(Boolean); }
function textContent(el) {
  if (el.type === 'text') return el.text;
  if (el.type !== 'el') return '';
  if (el.tag === 'script' || el.tag === 'style' || el.tag === 'template') return '';
  if (el.tag === 'br') return ' ';
  let s = ''; for (const c of el.children) s += textContent(c);
  if (/^(p|div|li|h[1-6]|section|article|td|th|dt|dd|figcaption|blockquote|header|footer)$/.test(el.tag)) s = ' ' + s + ' ';
  return s;
}
function ownText(el) { return el.children.filter(c => c.type === 'text').map(c => c.text).join(''); }
function prevElSibling(el) {
  const sib = el.parent.children; let k = sib.indexOf(el) - 1;
  for (; k >= 0; k--) { const s = sib[k]; if (s.type === 'el') return s; if (s.type === 'text' && s.text.trim()) return null; }
  return null;
}
function hasDesc(el, pred) { let f = false; walk(el, n => { if (!f && n !== el && n.type === 'el' && pred(n)) f = true; }); return f; }

/* ------------------------------------------------------------------ CSS parser */
function matchBrace(s, i) { let d = 0; for (let k = i; k < s.length; k++) { const c = s[k]; if (c === '"' || c === "'") { const e = s.indexOf(c, k + 1); if (e < 0) return s.length; k = e; continue; } if (c === '{') d++; else if (c === '}') { d--; if (!d) return k; } } return s.length; }
function splitTop(s, sep) { const out = []; let d = 0, q = null, a = 0; for (let k = 0; k < s.length; k++) { const c = s[k]; if (q) { if (c === q) q = null; continue; } if (c === '"' || c === "'") { q = c; continue; } if (c === '(' || c === '[') d++; else if (c === ')' || c === ']') d--; else if (d === 0 && c === sep) { out.push(s.slice(a, k)); a = k + 1; } } out.push(s.slice(a)); return out; }
function parseDecls(body) {
  const out = [];
  for (const part of splitTop(body, ';')) {
    const c = part.indexOf(':'); if (c < 0) continue;
    const prop = part.slice(0, c).trim().toLowerCase(); let val = part.slice(c + 1).trim(); if (!prop || /[{}]/.test(prop)) continue;
    let imp = false; if (/!\s*important\s*$/i.test(val)) { imp = true; val = val.replace(/!\s*important\s*$/i, '').trim(); }
    out.push([prop, val, imp]);
  }
  return out;
}
let RULE_ORDER = 0;
function parseCSS(cssRaw, baseOff, file, lidx) {
  const comments = []; cssRaw.replace(/\/\*([\s\S]*?)\*\//g, (m, t, o) => { comments.push({ text: t, start: baseOff + o, end: baseOff + o + m.length }); return m; });
  const css = cssRaw.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '));
  const res = { rules: [], keyframes: {}, fontFaces: [], comments, file, lidx, atRules: [] };
  const stack = []; let i = 0, seg = 0;
  while (i < css.length) {
    const c = css[i];
    if (c === '"' || c === "'") { const e = css.indexOf(c, i + 1); i = e < 0 ? css.length : e + 1; continue; }
    if (c === ';' ) { const pre = css.slice(seg, i).trim(); if (pre.startsWith('@')) res.atRules.push({ text: pre, off: baseOff + seg }); seg = i + 1; i++; continue; }
    if (c === '{') {
      const preRaw = css.slice(seg, i); const pre = preRaw.trim(); const preOff = baseOff + seg + (preRaw.length - preRaw.trimStart().length);
      if (pre.startsWith('@')) {
        const name = (pre.match(/^@([\w-]+)/) || [, ''])[1].toLowerCase();
        res.atRules.push({ text: pre, off: preOff });
        if (/^(media|supports|layer|container|document|scope|starting-style)$/.test(name)) { stack.push({ cond: pre, skip: /prefers-color-scheme\s*:\s*dark|\bprint\b|forced-colors|prefers-contrast/i.test(pre) }); i++; seg = i; continue; }
        const end = matchBrace(css, i); const body = css.slice(i + 1, end);
        if (/keyframes$/.test(name)) res.keyframes[(pre.split(/\s+/)[1] || '').trim()] = { body, off: preOff };
        else if (name === 'font-face') res.fontFaces.push({ decls: parseDecls(body), off: preOff });
        i = end + 1; seg = i; continue;
      }
      const end = matchBrace(css, i); const body = css.slice(i + 1, end);
      if (/[^{}]*\{/.test(body) && /&/.test(body)) { /* nested CSS: keep outer decls only */ }
      res.rules.push({ selector: pre, sels: compileSelectorList(pre), decls: parseDecls(body.replace(/[^;{}]*\{[^}]*\}/g, '')), off: preOff, endOff: baseOff + end, skip: stack.some(s => s.skip), media: stack.map(s => s.cond).join(' '), order: RULE_ORDER++, file, lidx });
      i = end + 1; seg = i; continue;
    }
    if (c === '}') { stack.pop(); i++; seg = i; continue; }
    i++;
  }
  return res;
}

/* ------------------------------------------------------------------ selectors */
const STATE_PSEUDO = /^(hover|focus|focus-visible|focus-within|active|visited|checked|disabled|enabled|target|placeholder-shown|invalid|valid|indeterminate|default|required|optional|read-only|read-write|autofill|user-invalid|open|modal|fullscreen|popover-open|playing|paused|defined|current|past|future|has)$/;
function compileSelectorList(list) { return splitTop(list, ',').map(s => compileComplex(s.trim())).filter(Boolean); }
function compileComplex(sel) {
  if (!sel) return null;
  if (/::?(before|after|marker|placeholder|selection|backdrop|first-line|first-letter|file-selector-button|-webkit-|-moz-|part|slotted|cue|view-transition)/i.test(sel)) return { pseudoEl: true, parts: [] };
  const parts = []; let buf = ''; let d = 0; let comb = null;
  const flush = () => { if (buf.trim()) { parts.push({ comb, comp: compileCompound(buf.trim()) }); comb = null; } buf = ''; };
  for (let k = 0; k < sel.length; k++) {
    const c = sel[k];
    if (c === '(' || c === '[') d++; else if (c === ')' || c === ']') d--;
    if (d === 0 && (c === '>' || c === '+' || c === '~')) { flush(); comb = c; continue; }
    if (d === 0 && /\s/.test(c)) { if (buf.trim()) { flush(); if (!comb) comb = ' '; } continue; }
    buf += c;
  }
  flush();
  if (!parts.length) return null;
  let spec = 0; for (const p of parts) spec += p.comp.spec;
  return { parts, spec };
}
function compileCompound(s) {
  const c = { tag: null, ids: [], cls: [], attrs: [], pseudo: [], spec: 0 };
  const re = /(\*)|(#[\w-]+)|(\.[\w\\:%-]+)|(\[[^\]]*\])|(::?[\w-]+(?:\((?:[^()]|\([^()]*\))*\))?)|([a-zA-Z][\w-]*)/g; let m;
  while ((m = re.exec(s))) {
    if (m[2]) { c.ids.push(m[2].slice(1)); c.spec += 10000; }
    else if (m[3]) { c.cls.push(m[3].slice(1).replace(/\\/g, '')); c.spec += 100; }
    else if (m[4]) { const a = /^\[\s*([\w:-]+)\s*(?:([~|^$*]?=)\s*(?:"([^"]*)"|'([^']*)'|([^\s\]]+))\s*(i)?)?\s*\]$/.exec(m[4]); if (a) c.attrs.push({ name: a[1].toLowerCase(), op: a[2], val: a[3] !== undefined ? a[3] : a[4] !== undefined ? a[4] : a[5], ci: !!a[6] }); c.spec += 100; }
    else if (m[5]) { const pm = /^::?([\w-]+)(?:\((.*)\))?$/.exec(m[5]); c.pseudo.push({ name: pm[1].toLowerCase(), arg: pm[2] }); if (!/^(where)$/.test(pm[1])) c.spec += 100; }
    else if (m[6]) { c.tag = m[6].toLowerCase(); c.spec += 1; }
  }
  return c;
}
function matchAttr(el, a) {
  const v = el.attrs[a.name]; if (v === undefined) return false; if (!a.op) return true;
  let x = v, y = a.val || ''; if (a.ci) { x = x.toLowerCase(); y = y.toLowerCase(); }
  switch (a.op) { case '=': return x === y; case '~=': return x.split(/\s+/).includes(y); case '^=': return x.startsWith(y); case '$=': return x.endsWith(y); case '*=': return x.includes(y); case '|=': return x === y || x.startsWith(y + '-'); }
  return false;
}
function matchCompound(el, c) {
  if (!el || el.type !== 'el' || el.tag === '#root') return false;
  if (c.tag && c.tag !== el.tag) return false;
  if (c.ids.length && !c.ids.every(id => el.attrs.id === id)) return false;
  if (c.cls.length) { const cl = classes(el); if (!c.cls.every(x => cl.includes(x))) return false; }
  for (const a of c.attrs) if (!matchAttr(el, a)) return false;
  for (const p of c.pseudo) {
    if (STATE_PSEUDO.test(p.name)) return false;
    if (p.name === 'root') { if (el.tag !== 'html') return false; continue; }
    if (p.name === 'not') { const inner = compileSelectorList(p.arg || ''); if (inner.some(s => s && !s.pseudoEl && matchComplex(el, s))) return false; continue; }
    if (p.name === 'is' || p.name === 'where' || p.name === 'matches') { const inner = compileSelectorList(p.arg || ''); if (!inner.some(s => s && !s.pseudoEl && matchComplex(el, s))) return false; continue; }
    if (p.name === 'lang') { let l = ''; for (let q = el; q && q.attrs; q = q.parent) if (q.attrs.lang) { l = q.attrs.lang; break; } if (!l.toLowerCase().startsWith((p.arg || '').toLowerCase().replace(/["']/g, ''))) return false; continue; }
    if (p.name === 'first-child') { if (elKids(el.parent)[0] !== el) return false; continue; }
    if (p.name === 'last-child') { const k = elKids(el.parent); if (k[k.length - 1] !== el) return false; continue; }
    if (p.name === 'only-child') { if (elKids(el.parent).length !== 1) return false; continue; }
    if (p.name === 'link' || p.name === 'any-link') { if (!(el.tag === 'a' && el.attrs.href !== undefined)) return false; continue; }
    if (p.name === 'empty') { if (el.children.some(ch => ch.type === 'el' || (ch.type === 'text' && ch.text.trim()))) return false; continue; }
    /* nth-*, first-of-type etc: treated as matching (heuristic) */
  }
  return true;
}
function matchComplex(el, sel) {
  const parts = sel.parts;
  const rec = (node, idx) => {
    if (!matchCompound(node, parts[idx].comp)) return false;
    if (idx === 0) return true;
    const comb = parts[idx].comb || ' ';
    if (comb === '>') return rec(node.parent, idx - 1);
    if (comb === ' ') { for (let p = node.parent; p && p.tag !== '#root'; p = p.parent) if (rec(p, idx - 1)) return true; return false; }
    const sib = elKids(node.parent); const k = sib.indexOf(node);
    if (comb === '+') return k > 0 && rec(sib[k - 1], idx - 1);
    if (comb === '~') { for (let j = k - 1; j >= 0; j--) if (rec(sib[j], idx - 1)) return true; return false; }
    return false;
  };
  return rec(el, parts.length - 1);
}

/* ------------------------------------------------------------------ cascade */
const INHERITED = new Set(['color', 'font-family', 'font-weight', 'font-size', 'font-style', 'text-transform', 'letter-spacing', 'text-align', 'direction', 'visibility', 'line-height', 'font-variation-settings', 'color-scheme', '-webkit-text-fill-color']);
function expandDecl(prop, val, out) {
  if (prop === 'font') {
    const toks = splitTop(val, ' ').map(t => t.trim()).filter(Boolean);
    let k = 0; let weight = null, style = null;
    for (; k < toks.length; k++) {
      const t = toks[k];
      if (/^(italic|oblique)$/i.test(t)) { style = t; continue; }
      if (/^(normal|small-caps)$/i.test(t)) continue;
      if (/^(bold|bolder|lighter|[1-9]00|[1-9]\d\d)$/i.test(t)) { weight = t; continue; }
      break;
    }
    const sizeTok = toks[k]; if (sizeTok === undefined) return;
    if (/^var\(/.test(sizeTok) && k === toks.length - 1) return;
    out.push(['font-size', sizeTok.split('/')[0]]);
    if (weight) out.push(['font-weight', weight]); else out.push(['font-weight', '400']);
    if (style) out.push(['font-style', style]);
    const fam = toks.slice(k + 1).join(' '); if (fam) out.push(['font-family', fam]);
    return;
  }
  if (prop === 'background') {
    if (/gradient\(|url\(/i.test(val)) { out.push(['background-image', val]); const col = val.replace(/[a-z-]*gradient\((?:[^()]|\([^()]*\))*\)|url\([^)]*\)/gi, ' ').trim().split(/\s+/).find(t => parseColor(t)); out.push(['background-color', col || 'transparent']); }
    else { out.push(['background-image', 'none']); out.push(['background-color', val.split(/\s+(?![^(]*\))/).find(t => parseColor(t) || /^var\(/.test(t)) || val]); }
    return;
  }
  if (prop === 'animation') { out.push(['animation-name', val]); return; }
  out.push([prop, val]);
}
function computeStyles(doc) {
  const rules = doc.sheets.flatMap(s => s.rules).filter(r => !r.skip);
  /* pseudo-elements that paint a background (bars, highlights) make the text ground unknowable */
  const pseudoBg = rules.filter(r => /::?(before|after)/i.test(r.selector) && r.decls.some(([p, v]) => /^background/.test(p) && !/^(none|transparent)$/.test(v.trim())))
    .map(r => compileSelectorList(splitTop(r.selector, ',').filter(x => /::?(before|after)/i.test(x)).map(x => x.replace(/::?(before|after)/gi, '')).join(','))).flat().filter(x => x && !x.pseudoEl);
  for (const el of doc.els) {
    const matched = [];
    for (const r of rules) {
      let best = -1;
      for (const s of r.sels) { if (!s || s.pseudoEl) continue; if (matchComplex(el, s)) best = Math.max(best, s.spec); }
      if (best >= 0) matched.push({ r, spec: best });
    }
    matched.sort((a, b) => a.spec - b.spec || a.r.order - b.r.order);
    const map = new Map(); const imp = new Map(); const src = new Map();
    for (const { r } of matched) for (const [p, v, important] of r.decls) { const ex = []; expandDecl(p, v, ex); for (const [pp, vv] of ex) { if (important) { imp.set(pp, vv); src.set(pp, r); } else if (!imp.has(pp)) { map.set(pp, vv); src.set(pp, r); } } }
    if (el.attrs.style) for (const [p, v, important] of parseDecls(el.attrs.style)) { const ex = []; expandDecl(p, v, ex); for (const [pp, vv] of ex) if (important || !imp.has(pp)) { (important ? imp : map).set(pp, vv); src.set(pp, 'inline'); } }
    for (const [k, v] of imp) map.set(k, v);
    el.css = map; el.cssSrc = src; el.matched = matched.map(m => m.r);
    el.pseudoBg = pseudoBg.some(sel => matchComplex(el, sel));
  }
}
function getRaw(el, prop) {
  for (let e = el; e && e.tag !== '#root'; e = e.parent) {
    if (e.css && e.css.has(prop)) { const v = e.css.get(prop); if (v !== 'inherit' && v !== 'unset') return { v, el: e }; }
    if (!(prop.startsWith('--') || INHERITED.has(prop))) return null;
  }
  return null;
}
function resolveVars(val, el, depth = 0) {
  if (!val || depth > 12 || val.indexOf('var(') < 0) return val;
  let out = ''; let k = 0;
  while (k < val.length) {
    const j = val.indexOf('var(', k); if (j < 0) { out += val.slice(k); break; }
    out += val.slice(k, j); let d = 0, e = j + 3;
    for (; e < val.length; e++) { if (val[e] === '(') d++; else if (val[e] === ')') { d--; if (!d) break; } }
    const inner = val.slice(j + 4, e); const comma = splitTop(inner, ',');
    const name = comma[0].trim(); const fb = comma.length > 1 ? comma.slice(1).join(',').trim() : '';
    const got = getRaw(el, name); out += got ? resolveVars(got.v, got.el, depth + 1) : resolveVars(fb, el, depth + 1);
    k = e + 1;
  }
  return out;
}
function get(el, prop) { const r = getRaw(el, prop); return r ? resolveVars(r.v, r.el) : null; }
function own(el, prop) { return el.css && el.css.has(prop) ? resolveVars(el.css.get(prop), el) : null; }

/* ------------------------------------------------------------------ colour */
const NAMED = { white: '#ffffff', black: '#000000', red: '#ff0000', green: '#008000', blue: '#0000ff', yellow: '#ffff00', orange: '#ffa500', purple: '#800080', gray: '#808080', grey: '#808080', silver: '#c0c0c0', navy: '#000080', teal: '#008080', gold: '#ffd700', pink: '#ffc0cb', cyan: '#00ffff', magenta: '#ff00ff', lime: '#00ff00', indigo: '#4b0082', violet: '#ee82ee', beige: '#f5f5dc', ivory: '#fffff0', tan: '#d2b48c', crimson: '#dc143c', coral: '#ff7f50', salmon: '#fa8072', whitesmoke: '#f5f5f5', gainsboro: '#dcdcdc', linen: '#faf0e6', wheat: '#f5deb3' };
function parseColor(s) {
  if (!s) return null; s = String(s).trim().toLowerCase();
  if (s === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  if (NAMED[s]) s = NAMED[s];
  let m = /^#([0-9a-f]{3,8})$/.exec(s);
  if (m) { let h = m[1]; if (h.length === 3 || h.length === 4) h = h.split('').map(x => x + x).join(''); if (h.length !== 6 && h.length !== 8) return null; return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1 }; }
  m = /^rgba?\(\s*([\d.]+%?)[\s,]+([\d.]+%?)[\s,]+([\d.]+%?)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(s);
  if (m) { const ch = x => x.endsWith('%') ? parseFloat(x) * 2.55 : parseFloat(x); const al = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]); return { r: ch(m[1]), g: ch(m[2]), b: ch(m[3]), a: al }; }
  m = /^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(s);
  if (m) { const [r, g, b] = hsl2rgb(+m[1], +m[2] / 100, +m[3] / 100); const al = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]); return { r, g, b, a: al }; }
  return null;
}
function hsl2rgb(h, s, l) { const k = n => (n + h / 30) % 12; const a = s * Math.min(l, 1 - l); const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return [f(0) * 255, f(8) * 255, f(4) * 255]; }
function rgb2hsl({ r, g, b }) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return { h, s, l }; }
function lum({ r, g, b }) { const f = c => { c /= 255; return c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); }
function ratio(a, b) { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
function blend(fg, bg) { const a = fg.a; return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a), a: 1 }; }
function hex(c) { return '#' + [c.r, c.g, c.b].map(x => Math.round(x).toString(16).padStart(2, '0')).join(''); }
const COLOR_TOKEN = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/g;

/* ------------------------------------------------------------------ fonts */
const BANNED_DISPLAY = ['inter', 'inter tight', 'roboto', 'poppins', 'montserrat', 'open sans', 'lato', 'arial', 'helvetica', 'helvetica neue', 'system-ui', '-apple-system', 'blinkmacsystemfont', 'segoe ui', 'sans-serif', 'serif', 'ui-sans-serif', 'space grotesk', 'bricolage grotesque', 'playfair display', 'fraunces', 'instrument serif', 'cormorant', 'cormorant garamond', 'dm serif display', 'eb garamond', 'libre baskerville'];
const BANNED_ANY = ['inter', 'inter tight', 'roboto', 'poppins', 'montserrat', 'open sans'];
const HOUSE_SERIF = ['playfair display', 'fraunces', 'instrument serif', 'cormorant', 'cormorant garamond', 'dm serif display', 'eb garamond', 'libre baskerville', 'lora', 'newsreader'];
const HEAVY_SINGLE = ['anton', 'bebas neue', 'archivo black', 'alfa slab one', 'black ops one', 'bungee', 'dela gothic one', 'passion one', 'ultra', 'rubik mono one', 'staatliches', 'league gothic', '3s meruba black', '3s clovercut stencil', '3s rogue condensed'];
function heavyFace(el) { const f = firstFamily(get(el, 'font-family')); return !!f && HEAVY_SINGLE.includes(f); }
function firstFamily(v) { if (!v) return null; const f = splitTop(v, ',')[0]; return f ? f.trim().replace(/^["']|["']$/g, '').toLowerCase() : null; }
function pxOf(v, base = 16) {
  if (!v) return null; v = v.trim();
  let m = /^([\d.]+)px$/.exec(v); if (m) return +m[1];
  m = /^([\d.]+)rem$/.exec(v); if (m) return +m[1] * 16;
  m = /^([\d.]+)em$/.exec(v); if (m) return +m[1] * base;
  m = /^([\d.]+)%$/.exec(v); if (m) return +m[1] * base / 100;
  m = /^clamp\((.*)\)$/.exec(v); if (m) { const a = splitTop(m[1], ','); return pxOf(a[0].trim(), base); }
  m = /^(?:min|max)\((.*)\)$/.exec(v); if (m) { const vals = splitTop(m[1], ',').map(x => pxOf(x.trim(), base)).filter(x => x != null); if (vals.length) return v.startsWith('min') ? Math.min(...vals) : Math.max(...vals); }
  const kw = { 'xx-small': 9, 'x-small': 10, small: 13, medium: 16, large: 18, 'x-large': 24, 'xx-large': 32, 'xxx-large': 48, smaller: base * .83, larger: base * 1.2 };
  return kw[v] || null;
}
const HDEF = { h1: 32, h2: 24, h3: 18.72, h4: 16, h5: 13.28, h6: 10.72, small: 13 };
function fontSize(el) {
  const chain = []; for (let e = el; e && e.tag !== '#root'; e = e.parent) chain.unshift(e);
  let px = 16;
  for (const e of chain) { const v = own(e, 'font-size'); if (v) { const p = pxOf(v, px); if (p) px = p; } else if (HDEF[e.tag]) px = HDEF[e.tag]; }
  return px;
}
function weightOf(el) {
  for (let e = el; e && e.tag !== '#root'; e = e.parent) {
    const v = own(e, 'font-weight');
    if (v) { if (/bold/.test(v) && !/bolder/.test(v)) return 700; if (v === 'normal') return 400; if (v === 'bolder') return 700; if (v === 'lighter') return 300; const n = parseInt(v, 10); if (n) return n; }
    if (/^(h[1-6]|b|strong|th)$/.test(e.tag)) return 700;
  }
  return 400;
}
function weightSource(el) { for (let e = el; e && e.tag !== '#root'; e = e.parent) { if (own(e, 'font-weight')) return e; if (/^(h[1-6]|b|strong|th)$/.test(e.tag)) return e; } return null; }

/* ------------------------------------------------------------------ visibility */
function hidden(el) {
  for (let e = el; e && e.tag !== '#root'; e = e.parent) {
    if (e.attrs.hidden !== undefined || e.attrs['aria-hidden'] === 'true') return true;
    if (/^(template|noscript|script|style|svg|head|option|select)$/.test(e.tag)) return true;
    const d = own(e, 'display'); if (d === 'none') return true;
    const vis = own(e, 'visibility'); if (vis === 'hidden') return true;
    const cl = own(e, 'clip'); const cp = own(e, 'clip-path'); const w = own(e, 'width');
    if ((cl && /rect\(\s*0/.test(cl)) || (cp && /inset\(\s*50%/.test(cp)) || (w === '1px' && own(e, 'position') === 'absolute')) return true;
    if (/\b(sr-only|visually-hidden|vh|screen-reader-text)\b/.test(e.attrs.class || '')) return true;
  }
  return false;
}

/* ------------------------------------------------------------------ document load */
function findRoot(file) { let d = path.dirname(path.resolve(file)); for (let k = 0; k < 8; k++) { if (fs.existsSync(path.join(d, 'CNAME')) || fs.existsSync(path.join(d, '.git'))) return d; const p = path.dirname(d); if (p === d) break; d = p; } return process.cwd(); }
function loadHTML(file) {
  const src = fs.readFileSync(file, 'utf8'); const lidx = lineIndex(src); const root = parseHTML(src);
  const doc = { file, src, lidx, root, sheets: [], linked: [] };
  doc.els = elements(root);
  RULE_ORDER = 0;
  const siteRoot = findRoot(file);
  for (const el of doc.els) {
    if (el.tag === 'link' && /stylesheet/i.test(el.attrs.rel || '') && el.attrs.href && !/^(https?:)?\/\//i.test(el.attrs.href)) {
      const href = el.attrs.href.split(/[?#]/)[0];
      const p = href.startsWith('/') ? path.join(siteRoot, href) : path.join(path.dirname(file), href);
      if (fs.existsSync(p)) { const css = fs.readFileSync(p, 'utf8'); const sh = parseCSS(css, 0, p, lineIndex(css)); doc.sheets.push(sh); doc.linked.push(p); }
    }
    if (el.tag === 'style' && el.raw !== undefined) doc.sheets.push(parseCSS(el.raw, el.rawStart, file, lidx));
  }
  computeStyles(doc);
  return doc;
}

/* ------------------------------------------------------------------ findings */
function mk(doc) {
  const out = [];
  const add = (sev, rule, file, line, msg, snippet) => out.push({ severity: sev, rule, file: path.relative(process.cwd(), file) || file, line, message: msg, snippet: snippet ? clip(snippet, 90) : undefined });
  return { out, add };
}
function lineFor(doc, off, sheet) { if (sheet && sheet.file !== doc.file) return lineOf(sheet.lidx, off); return lineOf(doc.lidx, off); }
function ruleLine(r) { return lineOf(r.lidx, r.off); }

/* ------------------------------------------------------------------ HTML checks */
function checkHTML(doc) {
  const { out, add } = mk(doc); const F = doc.file; const L = el => lineOf(doc.lidx, el.start);
  const html = doc.els.find(e => e.tag === 'html');
  const body = doc.els.find(e => e.tag === 'body');
  const visibleText = [];
  walk(doc.root, n => { if (n.type === 'text' && n.text.trim() && n.parent && n.parent.tag !== 'title' && !hidden(n.parent)) visibleText.push(n); });
  const allText = visibleText.map(t => t.text).join(' ');

  /* legal/copyright-meta (P0) */
  const meta = doc.els.find(e => e.tag === 'meta' && (e.attrs.name || '').toLowerCase() === 'copyright');
  if (!meta || !/3Shamrocks Studio/i.test(meta.attrs.content || '')) add('P0', 'legal/copyright-meta', F, meta ? L(meta) : 1, 'Missing <meta name="copyright" content="\u00a9 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.">');
  else if (!/2026/.test(meta.attrs.content)) add('P3', 'legal/copyright-year', F, L(meta), 'Copyright meta does not carry the current year (2026).', meta.attrs.content);
  /* legal/copyright-visible */
  const footer = doc.els.find(e => e.tag === 'footer');
  const hasC = /\u00a9\s*\d{4}\s*3Shamrocks Studio/i.test(allText);
  if (!hasC) add(footer ? 'P1' : 'P3', 'legal/copyright-visible', F, footer ? L(footer) : (body ? L(body) : 1), footer ? 'Footer has no visible "\u00a9 2026 3Shamrocks Studio (Dave Markovich). All rights reserved." line.' : 'No visible copyright line (fine without a footer; add one if the page has any closing area).');
  else if (!/\u00a9 2026 3Shamrocks Studio \(Dave Markovich\)\. All rights reserved\./.test(allText.replace(/\s+/g, ' ')) && !/\u00a9 2026 3Shamrocks Studio/.test(allText)) add('P3', 'legal/copyright-visible', F, footer ? L(footer) : 1, 'Visible copyright wording differs from the standard line.');

  /* a11y/img-alt (P0) */
  for (const el of doc.els) {
    if ((el.tag === 'img' || el.tag === 'area' || (el.tag === 'input' && (el.attrs.type || '').toLowerCase() === 'image')) && el.attrs.alt === undefined) {
      const decorative = el.attrs['aria-hidden'] === 'true' || /presentation|none/.test(el.attrs.role || '');
      add(decorative ? 'P1' : 'P0', 'a11y/img-alt', F, L(el), decorative ? 'Decorative image has no alt="" (add an empty alt).' : 'Image has no alt text.', '<' + el.tag + ' src="' + (el.attrs.src || '') + '">');
    }
    if (el.tag === 'svg' && el.attrs.role === 'img' && !el.attrs['aria-label'] && !el.attrs['aria-labelledby'] && !elKids(el).some(k => k.tag === 'title')) add('P2', 'a11y/img-alt', F, L(el), 'SVG with role="img" has no accessible name (aria-label or <title>).');
  }

  /* a11y/lang + rtl */
  if (!html || !html.attrs.lang) add('P2', 'a11y/lang-missing', F, html ? L(html) : 1, '<html> has no lang attribute.');
  const heb = (allText.match(/[\u0590-\u05FF]/g) || []).length, lat = (allText.match(/[A-Za-z]/g) || []).length;
  const dir = (html && html.attrs.dir) || (body && body.attrs.dir) || '';
  if (heb > lat && heb > 40 && dir.toLowerCase() !== 'rtl') add('P1', 'rtl/missing-dir', F, html ? L(html) : 1, 'Page is mostly Hebrew but <html> has no dir="rtl". Hebrew is RTL-first.');

  /* copy/long-dash (P1) */
  const DASH = /[\u2014\u2013\u2015\u2E3A\u2E3B]/;
  const dashSeen = new Set();
  for (const t of visibleText) if (DASH.test(t.text)) { const ln = lineOf(doc.lidx, t.start); if (!dashSeen.has(ln)) { dashSeen.add(ln); add('P1', 'copy/long-dash', F, ln, 'Long dash in visible text. Use a comma, a full stop or "to".', t.text); } }
  for (const el of doc.els) {
    for (const a of ['alt', 'title', 'aria-label', 'placeholder']) if (el.attrs[a] && DASH.test(el.attrs[a])) add('P1', 'copy/long-dash', F, L(el), 'Long dash in ' + a + ' text.', el.attrs[a]);
    if (el.tag === 'meta' && /^(description|og:title|og:description|twitter:title|twitter:description)$/i.test(el.attrs.name || el.attrs.property || '') && DASH.test(el.attrs.content || '')) add('P1', 'copy/long-dash', F, L(el), 'Long dash in meta ' + (el.attrs.name || el.attrs.property) + '.', el.attrs.content);
    if (el.tag === 'title' && DASH.test(textContent(el))) add('P1', 'copy/long-dash', F, L(el), 'Long dash in <title>.', textContent(el));
  }

  /* copy/middle-dot (P1: explicit CLAUDE.md ban) */
  const dotSeen = new Set();
  for (const t of visibleText) if (/\S\s*[\u00b7\u2022\u2219\u22c5]\s*\S/.test(t.text) || /^\s*[\u00b7\u2022]\s*$/.test(t.text)) { const ln = lineOf(doc.lidx, t.start); if (!dotSeen.has(ln)) { dotSeen.add(ln); add('P1', 'copy/middle-dot', F, ln, 'Middle-dot meta string ("A \u00b7 B \u00b7 C"). Write a sentence or use real structure.', t.text); } }
  const title = doc.els.find(e => e.tag === 'title');
  if (title && /[\u00b7\u2022]/.test(textContent(title))) add('P3', 'copy/middle-dot', F, L(title), 'Middle dot in <title>.', textContent(title));

  /* headings */
  const heads = doc.els.filter(e => /^h[1-3]$/.test(e.tag) && !hidden(e));
  const BLOCKY = /^(p|span|div|small|strong|b|em|i|label|h4|h5|h6)$/;
  const EYE_CLASS = /(^|[-_\s])(eyebrow|kicker|overline|pretitle|pre-title|supertitle|section-label|sec-label|sectionlabel|label-top|toplabel|tagline|sec-tag|section-tag)([-_\s]|$)/i;
  for (const h of heads) {
    const prev = prevElSibling(h);
    if (prev && BLOCKY.test(prev.tag) && !hidden(prev)) {
      const t = textContent(prev).replace(/\s+/g, ' ').trim();
      const interactive = hasDesc(prev, n => /^(a|button|img|input|select|picture|video|canvas)$/.test(n.tag)) || /^(a|button)$/.test(prev.tag);
      if (t && t.length <= 60 && words(t).length <= 8 && !interactive && !/^\d+$/.test(t)) {
        const tt = get(prev, 'text-transform') || ''; const ls = get(prev, 'letter-spacing') || '';
        const lsv = /em$/.test(ls) ? parseFloat(ls) : /px$/.test(ls) ? parseFloat(ls) / fontSize(prev) : 0;
        const caps = /uppercase/.test(tt) || (/[A-Z]/.test(t) && t === t.toUpperCase() && /[A-Z]{3,}/.test(t));
        const small = fontSize(prev) <= 14.5 && fontSize(prev) < fontSize(h) * 0.6;
        const named = EYE_CLASS.test((prev.attrs.class || '') + ' ' + (prev.attrs.id || ''));
        if ((caps && (lsv >= 0.04 || small)) || named || (small && lsv >= 0.08)) add('P1', 'layout/eyebrow', F, L(prev), 'Eyebrow/kicker label right above <' + h.tag + '>. Drop it or fold its meaning into the heading.', t);
      }
    }
    /* accent word */
    if (h.tag !== 'h3') {
      const hText = textContent(h).replace(/\s+/g, ' ').trim(); const hColor = get(h, 'color'); const hFam = firstFamily(get(h, 'font-family'));
      walk(h, n => {
        if (n === h || n.type !== 'el' || !/^(span|em|i|strong|b|mark|u|a|s|ins)$/.test(n.tag)) return;
        const t = textContent(n).replace(/\s+/g, ' ').trim(); if (!t || words(t).length > 2 || t.length > 26 || !/\p{L}{2,}/u.test(t)) return;
        if (words(hText).length < words(t).length + 2) return;
        const diffs = [];
        const c = get(n, 'color'); if (c && hColor && c.replace(/\s/g, '') !== hColor.replace(/\s/g, '') && own(n, 'color')) diffs.push('colour');
        if (/italic|oblique/.test(get(n, 'font-style') || '') && !/italic/.test(get(h, 'font-style') || '')) diffs.push('italic');
        if ((n.tag === 'em' || n.tag === 'i') && !own(n, 'font-style')) diffs.push('italic');
        if (n.tag === 'mark' || /gradient|url/.test(own(n, 'background-image') || '') || (own(n, 'background-color') && parseColor(own(n, 'background-color')) && parseColor(own(n, 'background-color')).a > 0)) diffs.push('highlight');
        if (/underline/.test(own(n, 'text-decoration') || own(n, 'text-decoration-line') || '') || n.tag === 'u') diffs.push('underline');
        if (own(n, '-webkit-text-fill-color') || own(n, 'background-clip') === 'text' || own(n, '-webkit-background-clip') === 'text') diffs.push('gradient fill');
        if (diffs.length) add('P1', 'type/accent-word', F, L(n), 'One word in a headline styled apart (' + diffs.join(', ') + '). Let the whole line carry the weight.', t + '  in  "' + clip(hText, 50) + '"');
      });
    }
    /* thin headline + display font */
    if (h.tag !== 'h3') {
      const w = weightOf(h); const src = weightSource(h);
      if (w < 700 && !heavyFace(h)) add('P1', 'type/thin-headline', F, L(h), '<' + h.tag + '> weight ' + w + '. 3SDS headlines are one heavy face at 800 to 900.', textContent(h));
      else if (w === 700 && src === h && !own(h, 'font-weight')) { /* UA default bold: fine only if face is heavy */ }
      else if (w < 800) add('P3', 'type/headline-weight', F, L(h), '<' + h.tag + '> at ' + w + '. The bible asks for 800 to 900.', textContent(h));
      walk(h, n => { if (n !== h && n.type === 'el' && own(n, 'font-weight') && weightOf(n) < 700 && ownText(n).trim()) add('P1', 'type/thin-headline', F, L(n), 'Part of a <' + h.tag + '> is set at weight ' + weightOf(n) + '. Every glyph in a headline matches in weight.', textContent(n)); });
    }
    const fam = firstFamily(get(h, 'font-family'));
    if (fam && BANNED_DISPLAY.includes(fam)) add('P1', 'type/banned-display-font', F, L(h), '<' + h.tag + '> is set in "' + fam + '". Use the brand display face (3S Meruba Black or the product face).', textContent(h));
    else if (!fam && h.tag === 'h1') add('P2', 'type/banned-display-font', F, L(h), '<h1> has no font-family: it falls back to the browser default.', textContent(h));
    /* full stop / fragments / triads */
    const ht = textContent(h).replace(/\s+/g, ' ').trim();
    const sents = ht.split(/(?<=[.!?])\s+/).filter(s => s.trim());
    if (sents.length >= 3 && sents.every(s => words(s).length <= 4)) add('P1', 'copy/slogan-triad', F, L(h), 'Fragment stack in a heading ("Simple. Fast. Done.").', ht);
    else if (sents.length >= 2 && sents.every(s => /[.]$/.test(s)) && sents.every(s => words(s).length <= 7)) add('P1', 'copy/fragment-headline', F, L(h), 'Two-fragment headline with full stops ("X. Then Y."). Write one sentence a person would say.', ht);
    else if (/[^.]\.$/.test(ht) && sents.length === 1) add('P3', 'copy/heading-full-stop', F, L(h), 'Heading ends with a full stop.', ht);
  }

  /* display-sized non-heading text with thin weight */
  for (const el of doc.els) {
    if (/^h[1-6]$/.test(el.tag) || hidden(el) || !ownText(el).trim() || words(ownText(el)).length < 2) continue;
    const fs_ = fontSize(el); if (fs_ < 40) continue;
    const ofs = own(el, 'font-size'); if (!ofs) continue;
    const w = weightOf(el); if (w < 700 && !heavyFace(el)) add('P1', 'type/thin-headline', F, L(el), 'Display-size text (' + Math.round(fs_) + 'px) at weight ' + w + '.', ownText(el));
  }

  /* slogan triads in short text blocks */
  const triSeen = new Set();
  for (const el of doc.els) {
    if (!/^(p|span|li|div|strong|b|a|button|figcaption|blockquote|small)$/.test(el.tag) || hidden(el)) continue;
    if (elKids(el).some(k => /^(p|div|li|ul|ol|section|h[1-6])$/.test(k.tag))) continue;
    const t = textContent(el).replace(/\s+/g, ' ').trim(); if (!t || t.length > 90 || triSeen.has(t) || /\u00a9|all rights reserved/i.test(t)) continue;
    const s = t.split(/(?<=[.!?])\s+/).filter(Boolean);
    const neg = (t.match(/(^|[.!?]\s+)(no|not|zero|without|never|nothing|\u05d1\u05dc\u05d9|\u05d0\u05d9\u05df|\u05dc\u05dc\u05d0)\s/gi) || []).length;
    if ((s.length >= 3 && s.every(x => words(x).length <= 4)) || neg >= 3) { triSeen.add(t); add('P1', 'copy/slogan-triad', F, L(el), 'Slogan triad / fragment stack ("No X. No Y. No Z.").', t); }
  }

  /* numbered step rows (P1) */
  const NUM = /^(?:step\s*|\u05e9\u05dc\u05d1\s*)?0?([1-9])[.)]?$/i;
  const numEls = doc.els.filter(e => { if (hidden(e) || /^(option|td|th|button|a|tspan|text)$/.test(e.tag)) return false; const t = textContent(e).replace(/\s+/g, ' ').trim(); return NUM.test(t) && !elKids(e).some(k => NUM.test(textContent(k).trim())); });
  const groups = new Map();
  for (const e of numEls) { const n = +NUM.exec(textContent(e).trim())[1]; for (let up = 1, a = e.parent; up <= 3 && a; up++, a = a.parent) { if (!groups.has(a)) groups.set(a, new Map()); groups.get(a).set(n, groups.get(a).get(n) || e); } }
  const stepFlagged = new Set();
  for (const [anc, m] of groups) {
    if (m.has(1) && m.has(2) && m.has(3)) {
      const first = m.get(1); if ([...stepFlagged].some(f => f === first)) continue;
      stepFlagged.add(first);
      const zero = /^0\d/.test(textContent(first).trim()) || /^step/i.test(textContent(first).trim());
      add('P1', 'layout/numbered-steps', F, L(first), 'Numbered step row (' + (zero ? '01 / 02 / 03' : '1 / 2 / 3') + '). Use a path/map built from the brand object instead.', [1, 2, 3].map(k => textContent(m.get(k)).trim()).join(' / '));
    }
  }

  /* identical card grids (P2) + pills (P2) + stat blocks (P2) */
  for (const el of doc.els) {
    const kids = elKids(el).filter(k => !hidden(k)); if (kids.length < 3) continue;
    const byClass = new Map(); for (const k of kids) { const c = classes(k)[0]; if (!c) continue; byClass.set(c, (byClass.get(c) || []).concat(k)); }
    for (const [c, ks] of byClass) {
      if (ks.length < 3) continue; const k0 = ks[0];
      const rad = Math.max(...splitTop((own(k0, 'border-radius') || '0').replace(/\//g, ' '), ' ').map(x => pxOf(x.trim()) || 0));
      const sh = own(k0, 'box-shadow');
      const shadow = sh && !/^(none|0|0 0 0 \S+)$/.test(sh.trim()) && !/^inset/.test(sh.trim());
      if (rad >= 6 && shadow) add('P1', 'layout/card-grid', F, L(el), ks.length + ' identical ".' + c + '" cards with radius ' + rad + 'px and a shadow. Vary them or build from the brand object.');
      else if (rad >= 12 && rad < 99 && (own(k0, 'border') || own(k0, 'background-color') || own(k0, 'background'))) add('P3', 'layout/card-grid', F, L(el), ks.length + ' identical rounded ".' + c + '" boxes (radius ' + rad + 'px).');
    }
  }
  const pills = doc.els.filter(e => { if (hidden(e)) return false; const r = own(e, 'border-radius'); if (!r) return false; const t = textContent(e).replace(/\s+/g, ' ').trim(); if (!t || t.length > 32) return false; const v = pxOf(r.split(/\s+/)[0]); return (v && v >= 99) || /^(999|9999|100vh|50vh)/.test(r); });
  if (pills.length >= 6) add('P2', 'layout/pills', F, L(pills[0]), pills.length + ' pill-shaped labels/buttons. Pills everywhere read as a SaaS kit.', pills.slice(0, 4).map(p => textContent(p).trim()).join(' | '));
  else if (pills.length >= 3) add('P3', 'layout/pills', F, L(pills[0]), pills.length + ' pill shapes.', pills.slice(0, 4).map(p => textContent(p).trim()).join(' | '));
  const statRe = /^[~+<>]?\s?[\d][\d.,]*\s?(%|\+|k|K|M|x|\u00d7|\u20aa|\$|\u20ac|NIS|s|h|min|ms|\/\d+)?\+?$/;
  const statC = doc.els.filter(e => { if (hidden(e)) return false; const t = textContent(e).replace(/\s+/g, ' ').trim(); if (!statRe.test(t) || t.length > 9) return false; if (elKids(e).some(k => statRe.test(textContent(k).trim()) && textContent(k).trim() === t)) return false; return fontSize(e) >= 30; });
  const statGroups = new Map(); for (const e of statC) { const g = e.parent && e.parent.parent; statGroups.set(g, (statGroups.get(g) || []).concat(e)); }
  for (const [, es] of statGroups) if (es.length >= 2) add('P2', 'layout/stat-blocks', F, L(es[0]), es.length + ' big-number stat blocks. Put numbers inside a real instrument (scale, source, context) or in a sentence.', es.map(e => textContent(e).trim()).join(' | '));

  /* fade-up on every section (P2) */
  const fadeNames = new Set(); const revealRules = [];
  for (const sh of doc.sheets) {
    for (const [name, kf] of Object.entries(sh.keyframes)) if (/opacity\s*:\s*0\b/.test(kf.body) && /translate(?:Y|3d|)\(\s*(?:0\s*,\s*)?\d/.test(kf.body)) fadeNames.add(name);
    for (const r of sh.rules) { if (r.skip) continue; const d = Object.fromEntries(r.decls.map(x => [x[0], x[1]])); if (/^0(\.0+)?$/.test(d.opacity || '') && /translate(?:Y|3d|)\(\s*(?:0[^,]*,\s*)?[1-9]/.test(d.transform || d.translate || '')) revealRules.push(r); }
  }
  const sections = doc.els.filter(e => e.tag === 'section' && !hidden(e));
  const animated = el => { const an = own(el, 'animation-name') || ''; if ([...fadeNames].some(n => an.includes(n))) return true; if (el.matched && el.matched.some(r => revealRules.includes(r))) return true; if (/\b(reveal|fade-?up|fade-in-up|aos|animate-on-scroll|js-reveal|rv)\b/.test(el.attrs.class || '') || el.attrs['data-aos'] !== undefined || el.attrs['data-reveal'] !== undefined) return true; return false; };
  const fadeSec = sections.filter(s => { let f = false; walk(s, n => { if (!f && n.type === 'el') { let depth = 0; for (let p = n; p && p !== s; p = p.parent) depth++; if (depth <= 3 && animated(n)) f = true; } }); return f; });
  if (sections.length >= 3 && fadeSec.length >= 3 && fadeSec.length / sections.length >= 0.6) add('P2', 'motion/fade-up-everywhere', F, L(fadeSec[0]), fadeSec.length + ' of ' + sections.length + ' sections fade/slide up on entry. One signature entrance per page, not one per section.');

  /* centered hero + two buttons (P3) */
  const h1 = heads.find(h => h.tag === 'h1');
  if (h1 && /center/.test(get(h1, 'text-align') || '')) { const box = h1.parent; let btns = 0; walk(box, n => { if (n.type === 'el' && (n.tag === 'button' || (n.tag === 'a' && /btn|button|cta/.test(n.attrs.class || '')))) btns++; }); if (btns === 2) add('P3', 'layout/centered-hero', F, L(h1), 'Centered hero + subhead + two buttons as the first section.'); }

  /* copy words */
  const BAD = /\b(unlock(s|ing)?|elevate[sd]?|seamless(ly)?|empower(s|ing)?|revolutioni[sz]e[sd]?|all-in-one|say goodbye to|supercharge[sd]?|game[- ]changer|effortless(ly)?|next-level|cutting-edge|delve|here's the thing)\b/i;
  const NOTBUT = /\bnot (just |only |merely )?[^,.;]{1,30}, but\b|\bit'?s not [^,.;]{1,30}[,.] it'?s\b|\u05d6\u05d4 \u05dc\u05d0 [^,.]{1,30}[,.]\s*\u05d6\u05d4\b/i;
  const seenCopy = new Set();
  for (const t of visibleText) {
    const ln = lineOf(doc.lidx, t.start); const inHead = (() => { for (let p = t.parent; p; p = p.parent) if (/^h[1-3]$/.test(p.tag)) return true; return false; })();
    const functional = /^(button|a|label|option)$/.test(t.parent.tag) && words(t.text).length <= 2;
    const m = BAD.exec(t.text); if (m && !functional && !seenCopy.has('b' + ln)) { seenCopy.add('b' + ln); add(inHead ? 'P2' : 'P3', 'copy/banned-words', F, ln, '"' + m[0] + '" is on the banned word list.', t.text); }
    if (NOTBUT.test(t.text) && !seenCopy.has('n' + ln)) { seenCopy.add('n' + ln); add('P3', 'copy/not-x-but-y', F, ln, '"Not X, but Y" construction.', t.text); }
    if (/[\u2728\u{1F680}\u{1F9E0}\u{1F4A1}\u{1F525}]/u.test(t.text) && !seenCopy.has('e' + ln)) { seenCopy.add('e' + ln); add('P3', 'copy/emoji-cliche', F, ln, 'Cliche emoji (sparkles, rocket, brain, bulb, fire).', t.text); }
  }

  /* contrast (P0 < 3:1, P1 < 4.5:1 for normal text) */
  const seenC = new Map();
  for (const el of doc.els) {
    const tx = ownText(el).replace(/\s+/g, ' ').trim(); if (!tx || !/[\p{L}\p{N}]/u.test(tx)) continue;
    if (/^(script|style|title|option|textarea|svg|text|tspan|head|noscript)$/.test(el.tag) || hidden(el)) continue;
    const fgRaw = get(el, 'color'); const fg0 = parseColor(fgRaw);
    if (!fgRaw && /dark/.test(get(el, 'color-scheme') || '')) continue;
    if (!fg0 && fgRaw) continue;
    if (own(el, '-webkit-text-fill-color') || /text/.test(own(el, 'background-clip') || '') || /text/.test(own(el, '-webkit-background-clip') || '')) continue;
    const bg = backgroundOf(el); if (!bg) continue;
    if (!fg0 && lum(bg) < 0.4) continue; /* no colour declared anywhere: only trust the black default on light grounds */
    const fg = fg0 || { r: 0, g: 0, b: 0, a: 1 };
    /* opacity 0 is an entrance start state (it animates to 1), so it is ignored; partial opacity fades the text into its ground */
    let op = 1; for (let e = el; e && e.tag !== '#root'; e = e.parent) { const o = parseFloat(own(e, 'opacity')); if (!isNaN(o) && o > 0) op *= o; }
    const fga = { ...fg, a: fg.a * op };
    const fgc = fga.a < 1 ? blend(fga, bg) : fga; const r = ratio(fgc, bg);
    const size = fontSize(el); const w = weightOf(el); const large = size >= 24 || (size >= 18.66 && w >= 700);
    const need = large ? 3 : 4.5; if (r >= need) continue;
    const sev = r < 3 && !large ? 'P0' : r < 2.2 ? 'P0' : 'P1';
    const key = hex(fgc) + '|' + hex(bg) + '|' + sev;
    if (seenC.has(key)) { seenC.get(key).count++; continue; }
    const f = { severity: sev, rule: sev === 'P0' ? 'a11y/contrast-fail' : 'a11y/contrast-low', file: path.relative(process.cwd(), F) || F, line: L(el), message: 'Text ' + hex(fgc) + ' on ' + hex(bg) + ' = ' + r.toFixed(2) + ':1 (needs ' + need + ':1' + (large ? ', large text' : '') + ').', snippet: clip(tx, 60), count: 1 };
    seenC.set(key, f); out.push(f);
  }
  for (const f of seenC.values()) if (f.count > 1) f.message += ' Same pair on ' + f.count + ' elements.';
  return out;
}
function backgroundOf(el) {
  const layers = [];
  for (let e = el; e && e.tag !== '#root'; e = e.parent) {
    const img = own(e, 'background-image'); if (img && img !== 'none' && img !== 'initial') return null;
    if (e.pseudoBg) return null;
    const bc = own(e, 'background-color'); const c = bc ? parseColor(bc) : null;
    if (bc && !c && !/^(transparent|initial|inherit|unset|none)$/.test(bc)) return null;
    if (c && c.a > 0) { layers.push(c); if (c.a >= 0.999) break; }
    const pos = own(e, 'position'); if ((pos === 'absolute' || pos === 'fixed') && !(c && c.a >= .999)) return null;
    if (e.tag === 'img' || e.tag === 'video' || e.tag === 'canvas') return null;
    if (e.tag === 'html' && !(c && c.a >= .999)) { if (/dark/.test(get(e, 'color-scheme') || '')) return null; layers.push({ r: 255, g: 255, b: 255, a: 1 }); }
  }
  if (!layers.length) return { r: 255, g: 255, b: 255, a: 1 };
  let acc = layers[layers.length - 1].a >= .999 ? layers[layers.length - 1] : blend(layers[layers.length - 1], { r: 255, g: 255, b: 255, a: 1 });
  for (let k = layers.length - 2; k >= 0; k--) acc = blend(layers[k], acc);
  return acc;
}

/* ------------------------------------------------------------------ CSS checks (per sheet) */
function checkCSS(sheet, doc, ctx) {
  const { out, add } = mk(doc || { file: sheet.file }); const F = sheet.file; const L = off => lineOf(sheet.lidx, off);
  const standalone = !doc;
  if (standalone && !sheet.comments.some(c => /3Shamrocks Studio/i.test(c.text))) add('P2', 'legal/copyright-css', F, 1, 'Stylesheet has no "\u00a9 2026 3Shamrocks Studio (Dave Markovich). All rights reserved." comment.');
  for (const r of sheet.rules) {
    if (r.skip) continue;
    const d = r.decls; const get_ = p => (d.find(x => x[0] === p) || [])[1];
    for (const [p, v] of d) {
      /* display font vars + banned fonts anywhere */
      if (p.startsWith('--') && /font/.test(p) && /(display|head|title|hero|font-d$|-d$|-h$)/.test(p)) { const f = firstFamily(v); if (f && BANNED_DISPLAY.includes(f)) add('P1', 'type/banned-display-font', F, L(r.off), p + ' starts with "' + f + '". The display stack must start with a brand face.', p + ':' + v); }
      if ((p === 'font-family' || p === 'font' || (p.startsWith('--') && /font|family|sans|text|body/.test(p))) && !/var\(/.test(firstFamily(p === 'font' ? fontFamOfShorthand(v) : v) || '')) {
        const f = firstFamily(p === 'font' ? fontFamOfShorthand(v) : v);
        if (f && BANNED_ANY.includes(f)) add('P2', 'type/banned-font', F, L(r.off), '"' + f + '" is a banned default face.', r.selector + ' { ' + p + ':' + v + ' }');
        if (f && HOUSE_SERIF.includes(f)) ctx.serif = true;
      }
      if ((p === 'background-clip' || (p === '-webkit-background-clip' && !get_('background-clip'))) && /text/.test(v) && /gradient/.test(get_('background') || get_('background-image') || '')) add('P2', 'color/gradient-text', F, L(r.off), 'Gradient text. Solid brand colour only.', r.selector);
      if ((p === 'backdrop-filter' || p === '-webkit-backdrop-filter') && /blur/.test(v) && p === 'backdrop-filter') { const navish = /nav|header|bar|menu|toolbar|top/i.test(r.selector); add(navish ? 'P3' : 'P2', 'fx/glass', F, L(r.off), 'Glass blur (' + v + ')' + (navish ? ' on a bar.' : '. Glassmorphism is on the banned list.'), r.selector); }
      if ((p === 'background' || p === 'background-image') && /gradient\(/.test(v)) {
        const cols = (v.match(COLOR_TOKEN) || []).map(parseColor).filter(c => c && c.a > .3).map(rgb2hsl).filter(h => h.s > .25 && h.l > .08 && h.l < .9);
        const blueViolet = cols.filter(h => h.h >= 205 && h.h <= 300);
        if (cols.length >= 2 && blueViolet.length === cols.length && Math.max(...cols.map(c => c.h)) - Math.min(...cols.map(c => c.h)) >= 18) add('P2', 'color/ai-gradient', F, L(r.off), 'Blue/indigo/purple gradient. The only 3S gradient is ocean to leaf, inside the Leaf or the River line.', r.selector + ' { ' + clip(v, 60) + ' }');
      }
      if ((p === 'box-shadow' || p === 'text-shadow' || p === 'filter') && /(\d{2,})px/.test(v)) {
        const cs = (v.match(COLOR_TOKEN) || []).map(parseColor).filter(c => c && c.a >= .2).map(rgb2hsl).filter(h => h.s > .4 && h.l >= .35 && h.h >= 200 && h.h <= 300); /* bright violet/blue light, not a dark shadow */
        const blur = Math.max(...(v.match(/(\d+)px/g) || ['0']).map(x => parseInt(x)));
        if (cs.length && blur >= 20) add('P3', 'color/glow', F, L(r.off), 'Coloured glow (' + blur + 'px). No glows in 3SDS.', r.selector);
      }
      if ((/^background(-color)?$/.test(p) || /^--(bg|ground|page|canvas)$/.test(p)) && /^(#000(000)?|black|rgb\(\s*0\s*,\s*0\s*,\s*0\s*\))(\s*!important)?$/i.test(v.trim()) && /(^|[\s,])(html|body|:root|main)\b|^\.(page|site|wrap)/.test(r.selector)) add('P1', 'color/flat-black', F, L(r.off), 'Solid black page ground. 3SDS ground is night navy #0E1328 (Dave, 17 Dec 2026).', r.selector + ' ' + v);
      if (p === 'content' && /[\u2014\u2013]/.test(v)) add('P1', 'copy/long-dash', F, L(r.off), 'Long dash in CSS content.', r.selector + ' ' + v);
      if (p === 'counter-increment' || (p === 'content' && /counter\([^)]*decimal-leading-zero/.test(v))) ctx.counters.push({ r, F, line: L(r.off) });
      /* palette collection */
      const cols = v.match(COLOR_TOKEN) || [];
      const isBg = /^background|^--(bg|ground|paper|page|canvas|surface|cream|sand)/.test(p);
      const grad = /gradient\(/.test(v); for (const c of cols) { const pc = parseColor(c); if (pc) ctx.colors.push({ c: pc, bg: isBg, grad, line: L(r.off), file: F, prop: p }); }
      if (/^#/.test(v) === false) { const nm = v.trim().toLowerCase(); if (NAMED[nm] && (p === 'color' || p.startsWith('background'))) ctx.colors.push({ c: parseColor(nm), bg: isBg, line: L(r.off), file: F, prop: p }); }
    }
  }
  for (const [name, kf] of Object.entries(sheet.keyframes)) ctx.keyframes.push(name);
  if (sheet.atRules.some(a => /prefers-reduced-motion/.test(a.text))) ctx.reducedMotion = true;
  for (const r of sheet.rules) if (/prefers-reduced-motion/.test(r.media)) ctx.reducedMotion = true;
  if (Object.keys(sheet.keyframes).length || sheet.rules.some(r => r.decls.some(([p, v]) => /^(transition|animation)/.test(p) && !/none|0s/.test(v)))) ctx.motion = true;
  return out;
}
function fontFamOfShorthand(v) { const ex = []; expandDecl('font', v, ex); const f = ex.find(x => x[0] === 'font-family'); return f ? f[1] : null; }
function paletteChecks(ctx, file, add, doc) {
  const chrom = ctx.colors.filter(x => x.c.a >= .3).map(x => ({ ...x, h: rgb2hsl(x.c) })).filter(x => x.h.s >= .25 && x.h.l >= .12 && x.h.l <= .92);
  const fam = h => h < 15 || h >= 345 ? 'red' : h < 45 ? 'orange' : h < 70 ? 'yellow' : h < 170 ? 'green' : h < 200 ? 'cyan' : h < 255 ? 'blue' : h < 300 ? 'violet' : 'magenta';
  const fams = new Map(); for (const x of chrom) { const f = fam(x.h.h); fams.set(f, (fams.get(f) || 0) + 1); }
  const total = chrom.length; const line = (chrom[0] || ctx.colors[0] || { line: 1 }).line;
  if (total && [...fams.keys()].every(f => f === 'green')) add('P1', 'color/green-black-white', file, line, 'Palette is green + black/white only. The 3S palette is violet, cyan, ocean to leaf, gold, mint, navy and deep violet (or the product\'s own).');
  else if (total >= 6 && (fams.get('green') || 0) / total >= 0.65 && fams.size <= 2) add('P2', 'color/green-black-white', file, line, 'Green carries ' + Math.round((fams.get('green') || 0) / total * 100) + '% of all colour. 3S is more than green on black.');
  const grounds = ctx.colors.filter(x => x.bg).map(x => ({ ...x, h: rgb2hsl(x.c) }));
  const cream = grounds.find(x => x.h.h >= 25 && x.h.h <= 55 && x.h.s >= .2 && x.h.l >= .86 && x.h.l <= .97);
  const terracotta = chrom.find(x => x.h.h >= 8 && x.h.h <= 28 && x.h.s >= .35 && x.h.s <= .8 && x.h.l >= .35 && x.h.l <= .6);
  const sage = ctx.colors.map(x => rgb2hsl(x.c)).find(h => h.h >= 75 && h.h <= 150 && h.s >= .08 && h.s <= .3 && h.l >= .35 && h.l <= .7);
  const flatFams = new Set(chrom.filter(x => !x.grad).map(x => fam(x.h.h)));
  if (cream && flatFams.size <= 3 && (terracotta || sage || ctx.serif)) add('P1', 'color/house-palette', file, cream.line, 'Warm cream ground + ' + (terracotta ? 'terracotta' : sage ? 'sage' : 'house serif') + ': the "AI beige" house look.');
  const darkGround = grounds.find(x => lum(x.c) < 0.012 && x.c.a > .9);
  if (darkGround && total >= 3 && fams.size === 1) add('P2', 'color/near-black-one-accent', file, darkGround.line, 'Near-black ground with one accent family (' + [...fams.keys()][0] + ').');
  if (ctx.motion && !ctx.reducedMotion) add('P2', 'motion/no-reduced-motion', file, 1, 'Animations/transitions with no prefers-reduced-motion rule.');
  if (doc) for (const c of ctx.counters) { const els = doc.els.filter(e => e.matched && e.matched.includes(c.r)); if (els.length >= 3 && c.r.decls.some(d => d[0] === 'counter-increment')) add('P2', 'layout/numbered-steps', c.F, c.line, 'CSS counter numbering on ' + els.length + ' items (likely a numbered step row).', c.r.selector); }
}

/* ------------------------------------------------------------------ allow comments */
function collectAllows(doc, sheets) {
  const allows = []; const fileAllows = [];
  const parseAllow = (text, start, end, file) => {
    const re = /3sds-allow(-file)?\s+([\w\/,-]+)\s*(?::\s*([^\n]*))?/g; let m;
    while ((m = re.exec(text))) { const reason = (m[3] || '').replace(/-->|\*\/$/g, '').trim(); const rules = m[2].split(',').map(s => s.trim()); const e = { rules, reason, file, start, end }; if (m[1]) fileAllows.push(e); else allows.push(e); }
  };
  if (doc) walk(doc.root, n => {
    if (n.type !== 'comment' || !/3sds-allow/.test(n.text)) return;
    const sib = n.parent.children; let k = sib.indexOf(n) + 1; while (k < sib.length && sib[k].type !== 'el') k++;
    const tgt = sib[k]; const sL = lineOf(doc.lidx, n.start); const eL = tgt ? lineOf(doc.lidx, tgt.end || tgt.start) : sL + 1;
    parseAllow(n.text, sL, eL, doc.file);
  });
  for (const sh of sheets) for (const c of sh.comments) if (/3sds-allow/.test(c.text)) {
    const nextRule = sh.rules.find(r => r.off > c.start); const sL = lineOf(sh.lidx, c.start); const eL = nextRule ? lineOf(sh.lidx, nextRule.endOff) : sL + 1;
    parseAllow(c.text, sL, eL, sh.file);
  }
  return { allows, fileAllows };
}
function applyAllows(findings, A) {
  const kept = [], allowed = [], extra = [];
  for (const a of [...A.allows, ...A.fileAllows]) if (!a.reason || words(a.reason).length < 2) extra.push({ severity: 'P2', rule: 'lint/allow-without-reason', file: path.relative(process.cwd(), a.file), line: a.start, message: '3sds-allow for ' + a.rules.join(',') + ' has no reason. It is ignored until it says why.' });
  const valid = a => a.reason && words(a.reason).length >= 2;
  for (const f of findings) {
    const abs = path.resolve(f.file);
    const hit = A.fileAllows.find(a => valid(a) && path.resolve(a.file) === abs && a.rules.some(r => r === f.rule || r === '*' || f.rule.startsWith(r + '/'))) ||
      A.allows.find(a => valid(a) && path.resolve(a.file) === abs && f.line >= a.start && f.line <= a.end && a.rules.some(r => r === f.rule || f.rule.startsWith(r + '/')));
    if (hit && f.severity !== 'P0') { f.allowedBy = hit.reason; allowed.push(f); } else kept.push(f);
  }
  return { kept: kept.concat(extra), allowed };
}

/* ------------------------------------------------------------------ run */
function lintFile(file) {
  const ext = path.extname(file).toLowerCase();
  const ctx = { colors: [], keyframes: [], counters: [], serif: false, reducedMotion: false, motion: false };
  let findings = []; let sheets = []; let doc = null;
  if (ext === '.css') {
    const css = fs.readFileSync(file, 'utf8'); RULE_ORDER = 0; const sh = parseCSS(css, 0, file, lineIndex(css)); sheets = [sh];
    findings = checkCSS(sh, null, ctx);
    const { add, out } = mk({ file }); paletteChecks(ctx, file, add, null); findings = findings.concat(out);
  } else {
    doc = loadHTML(file); sheets = doc.sheets;
    findings = checkHTML(doc);
    for (const sh of doc.sheets) findings = findings.concat(checkCSS(sh, doc, ctx));
    for (const el of doc.els) if (el.attrs.style) { const cols = el.attrs.style.match(COLOR_TOKEN) || []; for (const c of cols) { const pc = parseColor(c); if (pc) ctx.colors.push({ c: pc, bg: /background/.test(el.attrs.style), line: lineOf(doc.lidx, el.start), file }); } }
    for (const el of doc.els) for (const a of ['fill', 'stroke', 'stop-color']) if (el.attrs[a]) { const pc = parseColor(el.attrs[a]); if (pc) ctx.colors.push({ c: pc, bg: false, line: lineOf(doc.lidx, el.start), file }); }
    const { add, out } = mk(doc); paletteChecks(ctx, file, add, doc);
    for (const el of doc.els) if (el.tag === 'link' && /fonts\.googleapis\.com/.test(el.attrs.href || '')) { const m = /family=(Inter|Roboto|Poppins|Montserrat|Open\+Sans)\b/i.exec(el.attrs.href); if (m) add('P2', 'type/banned-font', file, lineOf(doc.lidx, el.start), 'Loads "' + m[1].replace('+', ' ') + '", a banned default face.'); }
    /* brand/off-live-studio (Dave Markovich, 18 Dec 2026: "branded 3shamrocks, but doesn't look like 3shamrocks brand identity at all").
       A 3Shamrocks Studio page (title says 3Shamrocks Studio, not inside 3sds/ or a product folder) must match the live home page:
       neutronic-rounded-black headlines and forma-djr text. 3S Meruba as the studio face is a pending proposal (bible section 12, item 2). */
    { const raw = fs.readFileSync(file, 'utf8'); const rel = path.relative(process.cwd(), file).replace(/\\/g, '/');
      const title = (/<title>([\s\S]*?)<\/title>/i.exec(raw) || [, ''])[1];
      const studio = /3Shamrocks Studio/i.test(title) && !/^3sds\//.test(rel) && (/^drafts\//.test(rel) || !rel.includes('/'));
      if (studio) {
        if (!/neutronic-rounded/.test(raw)) add('P1', 'brand/off-live-studio', file, 1, 'Studio page without the live headline face (neutronic-rounded-black). Match the live 3shamrocks.com home: its fonts, particle field, buttons, nav and footer (Dave, 18 Dec 2026).');
        if (/3S Meruba|--sds-font-display/.test(raw) && /h1|h2/.test(raw)) add('P1', 'brand/off-live-studio', file, 1, 'Studio page uses 3S Meruba, a pending proposal Dave has not approved (bible section 12, item 2). Use neutronic-rounded-black as on the live home.');
        /* brand/palette-thin (Dave Markovich, 18 Dec 2026: "Not branded enough... always use brand colors pallet extensively").
           A studio page must paint at least 4 hue families of the logo palette as backgrounds (blocks, bands, stickers),
           not only as text. Families: navy, violet, ocean/teal, leaf/mint, gold. */
        { const vars = {}; raw.replace(/--([\w-]+)\s*:\s*(#[0-9a-fA-F]{3,8})/g, (m, n, v) => { vars[n] = v; return m; });
          const fam = new Set(); const hexes = [];
          raw.replace(/background(?:-color|-image)?\s*:([^;}]*)/g, (m, v) => { (v.match(/#[0-9a-fA-F]{6}\b/g) || []).forEach(h => hexes.push(h)); (v.match(/var\(--([\w-]+)/g) || []).forEach(r => { const n = r.slice(6); if (vars[n]) hexes.push(vars[n]); }); return m; });
          for (const h of hexes) { const r = parseInt(h.slice(1, 3), 16) / 255, g = parseInt(h.slice(3, 5), 16) / 255, b = parseInt(h.slice(5, 7), 16) / 255;
            const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (d < 0.12) continue;
            let hue = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hue = (hue * 60 + 360) % 360;
            fam.add(hue >= 245 && hue < 320 ? 'violet' : hue >= 212 && hue < 245 ? 'navy' : hue >= 170 && hue < 212 ? 'teal' : hue >= 70 && hue < 170 ? 'leaf' : hue >= 30 && hue < 70 ? 'gold' : 'other'); }
          fam.delete('other');
          if (fam.size < 4) add('P1', 'brand/palette-thin', file, 1, 'Studio page paints only ' + fam.size + ' palette hue families as backgrounds (' + [...fam].join(', ') + '). Use at least 4 of navy, violet, ocean/teal, leaf/mint, gold as blocks or bands (Dave, 18 Dec 2026: "use brand colors pallet extensively").'); }
      } }
    findings = findings.concat(out);
  }
  const A = collectAllows(doc, sheets);
  const { kept, allowed } = applyAllows(findings, A);
  kept.sort((a, b) => SEV.indexOf(a.severity) - SEV.indexOf(b.severity) || a.line - b.line);
  return { file: path.relative(process.cwd(), file) || file, findings: kept, allowed, linkedCss: doc ? doc.linked.map(p => path.relative(process.cwd(), p)) : [] };
}
function expand(t) {
  const st = fs.statSync(t); if (!st.isDirectory()) return [t];
  const out = []; const rec = d => { for (const n of fs.readdirSync(d)) { if (/^(node_modules|\.git|vendor|dist)$/.test(n)) continue; const p = path.join(d, n); const s = fs.statSync(p); if (s.isDirectory()) rec(p); else if (/\.(html?|css)$/i.test(n)) out.push(p); } }; rec(t); return out;
}
if (require.main !== module) { module.exports = { loadHTML, get, own, fontSize, weightOf, textContent, parseColor, backgroundOf, ratio, lintFile, firstFamily }; return; }
const files = targets.flatMap(t => { if (!fs.existsSync(t)) { console.error('3sds-lint: not found: ' + t); process.exitCode = 2; return []; } return expand(t); });
const results = files.map(f => { try { return lintFile(f); } catch (e) { return { file: f, error: String(e && e.stack || e), findings: [], allowed: [] }; } });
const totals = { P0: 0, P1: 0, P2: 0, P3: 0, allowed: 0 };
for (const r of results) { for (const f of r.findings) totals[f.severity]++; totals.allowed += r.allowed.length; r.counts = SEV.reduce((o, s) => (o[s] = r.findings.filter(f => f.severity === s).length, o), {}); }
const gate = totals.P0 === 0 && totals.P1 === 0 ? 'PASS' : 'FAIL';
if (opts.json) {
  console.log(JSON.stringify({ tool: '3sds-lint', version: '2.0', gate, totals, results: results.map(r => ({ ...r, findings: r.findings.filter(f => SEV.indexOf(f.severity) <= minIdx) })) }, null, 2));
} else {
  const C = process.stdout.isTTY ? { P0: '\x1b[41;97m', P1: '\x1b[31m', P2: '\x1b[33m', P3: '\x1b[36m', r: '\x1b[0m', d: '\x1b[2m' } : { P0: '', P1: '', P2: '', P3: '', r: '', d: '' };
  for (const r of results) {
    console.log('\n3sds-lint  ' + r.file + (r.linkedCss && r.linkedCss.length ? '  (+ ' + r.linkedCss.join(', ') + ')' : ''));
    if (r.error) { console.log('  ERROR ' + r.error.split('\n')[0]); continue; }
    for (const f of r.findings) { if (SEV.indexOf(f.severity) > minIdx) continue; console.log('  ' + C[f.severity] + f.severity + C.r + '  ' + f.file + ':' + f.line + '  ' + f.rule + '  ' + f.message + (f.snippet ? C.d + '  [' + f.snippet + ']' + C.r : '')); }
    for (const f of r.allowed) console.log('  ' + C.d + 'allowed ' + f.severity + '  ' + f.file + ':' + f.line + '  ' + f.rule + '  (' + f.allowedBy + ')' + C.r);
    console.log('  ' + 'P0 ' + r.counts.P0 + '  P1 ' + r.counts.P1 + '  P2 ' + r.counts.P2 + '  P3 ' + r.counts.P3 + (r.allowed.length ? '  allowed ' + r.allowed.length : ''));
  }
  console.log('\nTotal  P0 ' + totals.P0 + '  P1 ' + totals.P1 + '  P2 ' + totals.P2 + '  P3 ' + totals.P3 + '  allowed ' + totals.allowed + '   gate (no P0/P1): ' + gate);
}
if (totals.P0 + totals.P1 > 0) process.exitCode = 1;
