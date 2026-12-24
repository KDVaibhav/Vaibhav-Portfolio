#!/usr/bin/env node
// Prints reply counts from evals/opener-outcomes.csv. Says "no data" when there are no rows.
import { readFileSync } from 'node:fs';
const rows = readFileSync('evals/opener-outcomes.csv', 'utf8').trim().split('\n').slice(1).filter(Boolean).map(l => l.split(','));
if (!rows.length) { console.log('No opener outcomes recorded yet. No reply rate.'); process.exit(0); }
const sent = rows.filter(r => r[3] === 'yes');
const replied = sent.filter(r => r[4] === 'yes');
console.log(`Sent: ${sent.length}. Replied: ${replied.length}. Pending/no reply: ${sent.length - replied.length}.`);
const lanes = {};
for (const r of sent) { (lanes[r[2] || 'unlabelled'] ||= { s: 0, r: 0 }).s++; if (r[4] === 'yes') lanes[r[2] || 'unlabelled'].r++; }
for (const [k, x] of Object.entries(lanes)) console.log(`  ${k}: ${x.r}/${x.s} replied${x.s < 10 ? ' (under 10 sent, too few to compare)' : ''}`);
