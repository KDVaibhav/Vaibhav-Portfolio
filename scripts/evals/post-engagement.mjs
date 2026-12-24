#!/usr/bin/env node
// Validates evals/post-engagement.csv and prints per-platform totals. No data = says so, shows no rate.
// He (or a platform screen, or Postiz) supplies every number. Nothing is estimated here.
//   node scripts/evals/post-engagement.mjs
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { checkEngagement, summarizeEngagement } from './more-rules.mjs';
const csv = readFileSync('evals/post-engagement.csv', 'utf8');
const platforms = readdirSync('content').filter(f => statSync(join('content', f)).isDirectory());
const r = checkEngagement(csv, platforms, f => existsSync(f));
console.log(summarizeEngagement(csv));
if (!r.pass) { console.log('\nProblems:'); r.fails.forEach(f => console.log('  ' + f)); process.exit(1); }
