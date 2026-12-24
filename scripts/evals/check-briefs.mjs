#!/usr/bin/env node
// Usage: node scripts/evals/check-briefs.mjs [--json] [file]   (default: newest file in docs/research/briefs)
import { readFileSync, readdirSync } from 'node:fs';
import { splitSections, checkSection } from './brief-rules.mjs';
const args = process.argv.slice(2);
const json = args.includes('--json');
let file = args.find(a => !a.startsWith('--'));
if (!file) { const d = 'docs/research/briefs'; file = `${d}/${readdirSync(d).filter(f => /^\d{4}-\d\d-\d\d\.md$/.test(f)).sort().pop()}`; }
const res = splitSections(readFileSync(file, 'utf8')).filter(s => /\(.*run|close/i.test(s.title)).map(checkSection);
const pass = res.filter(r => r.pass).length;
if (json) console.log(JSON.stringify({ file, total: res.length, pass, fail: res.length - pass, failed: res.filter(r => !r.pass).map(r => r.title) }));
else {
  console.log(file);
  for (const r of res) console.log(`${r.pass ? 'PASS' : 'FAIL'} ${r.title} (${r.items} items)${r.fails.length ? '\n   ' + r.fails.slice(0, 6).join('\n   ') : ''}${r.warnings.length ? ` [${r.warnings.length} warn]` : ''}`);
  console.log(`\n${res.length} sections: ${pass} pass, ${res.length - pass} fail.`);
}
process.exit(pass === res.length ? 0 : 1);
