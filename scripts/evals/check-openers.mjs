#!/usr/bin/env node
// Usage: node scripts/evals/check-openers.mjs [--json] [file]   (default docs/me/dating-openers.md)
// Exit 1 when any opener fails a hard rule. Single-photo basis is reported as a warning, not a fail.
import { readFileSync } from 'node:fs';
import { checkOpener, parseOpenersDoc } from './opener-rules.mjs';
const args = process.argv.slice(2);
const json = args.includes('--json');
const file = args.find(a => !a.startsWith('--')) || 'docs/me/dating-openers.md';
// Openers already sent by him were written before the Dec 1 lanes rules; they are listed as LEGACY and not counted.
const all = parseOpenersDoc(readFileSync(file, 'utf8')).map(i => ({ ...i, ...checkOpener(i), legacy: /^sent/i.test(i.status) }));
const legacy = all.filter(i => i.legacy);
const items = all.filter(i => !i.legacy);
const pass = items.filter(i => i.pass).length;
if (json) console.log(JSON.stringify({ legacy_skipped: legacy.length, total: items.length, pass, fail: items.length - pass, warn: items.filter(i => i.warnings.length).length, failed: items.filter(i => !i.pass).map(i => i.name) }));
else {
  for (const i of items) {
    console.log(`${i.pass ? 'PASS' : 'FAIL'} ${i.name}${i.fails.length ? ': ' + i.fails.join('; ') : ''}${i.warnings.length ? ' [warn: ' + i.warnings[0] + ']' : ''}`);
  }
  console.log(`\n${items.length} current openers: ${pass} pass, ${items.length - pass} fail. ${legacy.length} already-sent openers skipped (written under older rules).`);
}
process.exit(pass === items.length ? 0 : 1);
