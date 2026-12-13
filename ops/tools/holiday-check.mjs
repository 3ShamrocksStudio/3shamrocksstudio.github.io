#!/usr/bin/env node
/* Daily holiday check (c) 2026 3Shamrocks Studio (Dave Markovich). All rights reserved.
   Flags any holiday look on a public page that is past its end date, or that has no end date at all.
   Rule (Dave, 13 Dec 2026): a holiday look must switch off by itself the day after the holiday.
   Usage: node ops/tools/holiday-check.mjs [repoRoot]   -> exit 1 and a list when something is wrong. */
import {readdirSync,readFileSync,statSync} from 'node:fs';
import {join,relative} from 'node:path';
const root=process.argv[2]||'.';
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jerusalem'}).format(new Date());
// not public, or dated by its own code: previews, drafts, the ops desk, client pages with their own holiday calendar, vendored bundles
const SKIP=/^(ops|drafts|review|node_modules|\.git|\.github|c\/joat-k7m2q|th-mvp|th-mvp-android|lickpick|media\/relay\.html)(\/|$)|(^|\/)(preview|staging)[^/]*$|-preview(\/|$)/;
const WORDS=/\b(hanukkah|chanukah|hanukkiah|menorah|sufganiy|dreidel|purim|pesach|passover|sukkot|rosh ?hashana|yom ha'?atzmaut|shavuot|lag ba'?omer|tu ?bishvat|christmas|xmas|santa|thanksgiving|halloween|valentine|new year'?s|easter)\b|חנוכה|פורים|ראש השנה|ל"ג בעומר|ט"ו בשבט|assets\/[^"' )]*\/(hanukkah|purim|pesach|passover|sukkot|christmas|xmas|holiday|hol)\//i;
const out=[];
function walk(dir){for(const n of readdirSync(dir)){const p=join(dir,n),r=relative(root,p).replace(/\\/g,'/');if(SKIP.test(r))continue;
  const s=statSync(p);if(s.isDirectory())walk(p);else if(/\.(html|css|js)$/.test(n))scan(p,r)}}
function scan(p,r){const lines=readFileSync(p,'utf8').split('\n');
  lines.forEach((l,i)=>{
    for(const m of l.matchAll(/data-hol-until="(\d{4}-\d{2}-\d{2})"/g))if(m[1]<today)out.push({file:r,line:i+1,why:`holiday look ended ${m[1]} and is still in the page`});
    if(WORDS.test(l)&&!/data-hol-until=/.test(l)&&!/holiday-check:\s*ok/.test(l))out.push({file:r,line:i+1,why:'holiday look with no end date (add data-hol-until, or mark the line "holiday-check: ok" if it is not a holiday look)',text:l.trim().slice(0,140)});
  })}
walk(root);
console.log(JSON.stringify({checked_at:new Date().toISOString(),israel_day:today,ok:out.length===0,findings:out},null,1));
process.exit(out.length?1:0);
