#!/usr/bin/env node
// Runs every check once and appends one line to evals/results.jsonl.
//   node scripts/evals/run-evals.mjs          run and append
//   node scripts/evals/run-evals.mjs --dry    run, print, do not append
//   node scripts/evals/run-evals.mjs --trend  print the last 10 logged runs
//   node scripts/evals/run-evals.mjs --ci     run, do not append, exit 1 when anything fails beyond evals/baseline.json
//   node scripts/evals/run-evals.mjs --write-baseline   record today's failures as the known baseline (owner only)
// The rules check runs too: node scripts/ops/drift.mjs rules, which compares AGENTS.md with docs/me/rules.json, the
// export of his private rules register. A pull request that leaves the rules file behind the register fails here.
// Numbers come only from running the checks. Nothing is estimated.
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
const LOG = 'evals/results.jsonl';
const arg = process.argv[2];
if (arg === '--trend') {
  const rows = existsSync(LOG) ? readFileSync(LOG, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
  if (!rows.length) { console.log('No runs logged yet.'); process.exit(0); }
  for (const r of rows.slice(-10)) console.log(`${r.at}  ${r.commit}  drafts ${r.drafts.ready}/${r.drafts.total} ready | openers ${r.openers.pass}/${r.openers.total} pass | brief ${r.brief.pass}/${r.brief.total} sections pass (${r.brief.file}) | unit tests ${r.tests.pass}/${r.tests.total} | rules ${r.rules ? `${r.rules.pass}/${r.rules.total}` : '-'}${r.more ? ' | more ' + Object.entries(r.more).map(([k, g]) => `${k} ${g.pass}/${g.total}`).join(', ') : ''}${r.gates ? ' | gates ' + Object.entries(r.gates).filter(([k]) => k !== 'trends').map(([k, g]) => `${k} ${g.pass}/${g.total}`).join(', ') : ''}`);
  process.exit(0);
}
const sh = (cmd, args) => spawnSync(cmd, args, { encoding: 'utf8' });
const v = sh('node', ['scripts/verify.mjs']).stdout;
const m = v.match(/(\d+) draft\(s\): (\d+) ready, (\d+) blocked/);
const drafts = { total: +m[1], ready: +m[2], blocked: +m[3] };
const o = JSON.parse(sh('node', ['scripts/evals/check-openers.mjs', '--json']).stdout);
const d = 'docs/research/briefs';
const latest = readdirSync(d).filter(f => /^\d{4}-\d\d-\d\d\.md$/.test(f)).sort().pop();
const b = JSON.parse(sh('node', ['scripts/evals/check-briefs.mjs', '--json', `${d}/${latest}`]).stdout);
const t = sh('node', ['--test', 'scripts/verify.test.mjs', ...readdirSync('scripts/evals').filter(f => f.endsWith('.test.mjs')).map(f => `scripts/evals/${f}`)]).stdout;
const tests = { total: +t.match(/# tests (\d+)/)[1], pass: +t.match(/# pass (\d+)/)[1] };
let commit = 'unknown';
try { commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim(); } catch {}
const gates = JSON.parse(sh('node', ['scripts/evals/check-all.mjs', '--json']).stdout);
const more = JSON.parse(sh('node', ['scripts/evals/check-more.mjs', '--json']).stdout);
const rules = JSON.parse(sh('node', ['scripts/ops/drift.mjs', 'rules', '--json']).stdout);
const row = { gates, more, at: new Date().toISOString(), commit, drafts, openers: { total: o.total, pass: o.pass, legacy_skipped: o.legacy_skipped }, brief: { file: latest, total: b.total, pass: b.pass }, tests, rules: { total: rules.total, pass: rules.pass } };
console.log(JSON.stringify(row));
if (rules.problems.length) for (const p of rules.problems) console.log(`  RULES ${p.kind}: ${p.slug ? p.slug + ': ' : ''}${p.detail}`);
// Failing counts per check. A check may fail no more than the baseline allows.
const failing = { 'drafts-blocked': drafts.blocked, openers: o.total - o.pass, brief: b.total - b.pass, tests: tests.total - tests.pass, rules: rules.total - rules.pass };
for (const [k, g] of Object.entries(gates)) if (g && typeof g.total === 'number') failing[`gate:${k}`] = g.total - g.pass;
for (const [k, g] of Object.entries(more)) if (g && typeof g.total === 'number') failing[`more:${k}`] = g.total - g.pass;
const BASE = 'evals/baseline.json';
if (arg === '--write-baseline') {
  writeFileSync(BASE, JSON.stringify({ written: new Date().toISOString(), note: 'Known failures on the day this was written. Fix them and lower the numbers. --ci fails when anything fails beyond this.', allowedFailing: failing }, null, 2) + '\n');
  console.log('Baseline written to evals/baseline.json');
  process.exit(0);
}
if (arg === '--ci') {
  if (!existsSync(BASE)) { console.log('FAILED: no evals/baseline.json. Run --write-baseline once (owner decision).'); process.exit(1); }
  const allowed = JSON.parse(readFileSync(BASE, 'utf8')).allowedFailing || {};
  const bad = Object.entries(failing).filter(([k, n]) => n > (allowed[k] ?? 0)).map(([k, n]) => `${k}: ${n} failing, baseline allows ${allowed[k] ?? 0}`);
  const better = Object.entries(failing).filter(([k, n]) => n < (allowed[k] ?? 0)).map(([k, n]) => `${k}: ${n}, baseline allows ${allowed[k]} (lower it)`);
  if (better.length) console.log('Better than baseline, lower evals/baseline.json:\n  - ' + better.join('\n  - '));
  if (bad.length) { console.log('FAILED:\n  - ' + bad.join('\n  - ')); process.exit(1); }
  console.log('OK: nothing failing beyond evals/baseline.json.');
  process.exit(0);
}
const today = row.at.slice(0, 10);
const loggedToday = existsSync(LOG) && readFileSync(LOG, 'utf8').split('\n').some((l) => l.includes(`"at":"${today}`));
if (arg === '--dry') {}
else if (loggedToday && arg !== '--force-log') console.log('Not logged: results.jsonl already has a run for today (UTC). Use --force-log to append anyway.');
else appendFileSync(LOG, JSON.stringify(row) + '\n');
