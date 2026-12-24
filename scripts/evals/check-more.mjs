#!/usr/bin/env node
// Second set of repo gates. Usage: node scripts/evals/check-more.mjs [--json]
// Covers: dating profile log, batch log, staged-opener cross-reference, strategy docs, weekly review,
// wake schedule table, brief claim sourcing, engagement log, dashboard inputs. JEE spacing is covered by check-all.mjs (other agent), not repeated here.
// Exit 1 when any gate fails. Rules live in more-rules.mjs, tests in more-rules.test.mjs.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import * as M from './more-rules.mjs';
import { splitSections } from './brief-rules.mjs';

const rd = p => readFileSync(p, 'utf8');
const ls = d => (existsSync(d) ? readdirSync(d) : []);
const gates = {};
const add = (id, label, r, units, failedUnits) => {
  const total = units ?? 1;
  gates[id] = { label, total, pass: r.pass ? total : total - (failedUnits ?? 1), fails: r.fails, warnings: r.warnings || [] };
};
const byFile = fails => new Set(fails.map(x => x.split(':')[0])).size;

const profiles = rd('docs/me/dating-profiles.md');
const batches = rd('docs/me/dating-quackquack.md');
{
  const r = M.checkProfiles(profiles);
  const rowFails = r.fails.filter(x => !x.startsWith('header says')), hdr = r.fails.filter(x => x.startsWith('header says'));
  add('dlog-rows', `Dating profile log: state, batch, age 21-25, not Married, no duplicates (${r.rows} rows)`, { pass: !rowFails.length, fails: rowFails }, r.rows, rowFails.length);
  add('dlog-header', 'Dating profile log: the counts in its header line match the list', { pass: !hdr.length, fails: hdr });
}
{ const r = M.checkBatches(batches); add('dlog-batches', `Dating batch log: sequence, dates, counts (${r.rows} batches)`, r, r.rows, byFile(r.fails.map(x => x.split(':')[0]))); }
{ const r = M.checkBatchCrossRef(profiles, batches); add('dlog-batchref', 'Profile log batch numbers exist in the batch log', r); }
{ const r = M.checkStagedOpeners(profiles, rd('docs/me/dating-openers.md')); add('dlog-staged', `Profiles marked "opener staged" have an opener section (${r.staged})`, r, r.staged || 1, r.fails.length); }

add('strategy', 'STRATEGY.md keeps its sections and rules; status flow matches content/README.md', M.checkStrategy(rd('docs/strategy/STRATEGY.md'), rd('content/README.md')));
{ const r = M.checkWorklog(rd('docs/strategy/WORKLOG.md')); add('worklog', `WORKLOG.md: dated, newest first, none in the future (${r.entries} entries)`, r, r.entries || 1, r.fails.length); }

const bdir = 'docs/research/briefs';
const briefFiles = ls(bdir).filter(f => /^\d{4}-\d\d-\d\d\.md$/.test(f)).sort();
{
  // Weekly review is a rule since 2026-10-14 (SCHEDULES.md note); count only Sundays from the first full week after it.
  const sundays = briefFiles.map(f => f.slice(0, 10)).filter(d => d >= '2026-11-15').map(d => ({ date: d, sections: splitSections(rd(`${bdir}/${d}.md`)) }));
  const r = M.checkWeeklyReview(sundays);
  add('weekly', `Sunday briefs: each morning section has "Week in review" (${sundays.filter(s => M.isSunday(s.date)).length} Sundays, ${r.units} sections)`, r, r.units || 1, byFile(r.fails.map(x => x.split(':')[0] + x.split(':')[1])));
}
{
  const r = M.checkSchedules(rd('SCHEDULES.md'), f => existsSync(f));
  add('schedules', `SCHEDULES.md table: parseable time + threshold, no same-minute clash, files exist (${r.units} schedules). Live wakes not checked.`, r, r.units, byFile(r.fails));
}
{
  // Brief claim sourcing over the briefs in the current layout (from Nov 27: named sources inside the tags became consistent then; Nov 20-26 briefs had 5-49 bare tags each and are history, not counted).
  const files = briefFiles.filter(f => f >= '2026-11-27');
  const fails = [], warnings = []; let tags = 0;
  for (const f of files) { const r = M.checkBriefSourcing(rd(`${bdir}/${f}`), f.slice(0, 10)); tags += r.tags; r.fails.forEach(x => fails.push(`${f}: ${x}`)); r.warnings.forEach(x => warnings.push(`${f}: ${x}`)); }
  add('sourcing', `Brief sourcing: named source on every tag, exact URLs, no shorteners, no repeats (${files.length} briefs, ${tags} tags)`, { pass: !fails.length, fails, warnings }, files.length || 1, byFile(fails));
}
{
  const platforms = ls('content').filter(f => statSync(join('content', f)).isDirectory());
  const csv = existsSync('evals/post-engagement.csv') ? rd('evals/post-engagement.csv') : '';
  const r = csv ? M.checkEngagement(csv, platforms, f => existsSync(f)) : { pass: false, fails: ['evals/post-engagement.csv is missing'], rows: 0 };
  add('engagement', `Engagement log: header, whole numbers, real post files, source and as-of date (${r.rows} rows; empty is fine)`, r, r.rows || 1, r.rows ? byFile(r.fails.map(x => x.split(':')[0])) : 1);
}
{
  // The drafts view reads files at request time, so every path it reads has to be traced
  // into the function by next.config.mjs. Without this check a new folder ships a page
  // that renders an error in production and works locally, which is the failure mode the
  // view is built to shout about rather than hide.
  const fails = [];
  const route = 'app/(private)/gtm/drafts/page.tsx';
  const source = rd('lib/gtm/drafts.ts');
  const constant = (name) => {
    const m = source.match(new RegExp(`export const ${name} = "([^"]+)"`));
    return m ? m[1] : null;
  };
  const draftRoot = constant('DRAFT_ROOT');
  const denylist = constant('DENYLIST_FILE');
  if (!draftRoot) fails.push('lib/gtm/drafts.ts: DRAFT_ROOT is not a plain string constant, so the trace check cannot read it');
  if (!denylist) fails.push('lib/gtm/drafts.ts: DENYLIST_FILE is not a plain string constant, so the trace check cannot read it');

  if (!existsSync(route)) fails.push(`${route} is missing, so the traced route has nothing to serve`);
  const config = rd('next.config.mjs');
  const traced = (config.match(/outputFileTracingIncludes\s*:\s*\{([\s\S]*?)\}\s*,?\s*\}/) || [])[1] || '';
  const listed = [...traced.matchAll(/"([^"]+)"|'([^']+)'/g)].map((m) => m[1] || m[2]);
  for (const need of [`./${draftRoot}/**/*.md`, `./${denylist}`]) {
    if (!listed.includes(need)) fails.push(`next.config.mjs: outputFileTracingIncludes for /gtm/drafts does not list ${need}, so the page would render an error in production`);
  }
  if (!/\/gtm\/drafts/.test(traced)) fails.push('next.config.mjs: no outputFileTracingIncludes entry keyed to /gtm/drafts');
  add('traced', 'The drafts view reads only traced paths (next.config.mjs matches lib/gtm/drafts.ts)', { pass: !fails.length, fails });
}
const failed = Object.entries(gates).filter(([, g]) => !g.metric && g.pass < g.total);
if (process.argv.includes('--json')) {
  console.log(JSON.stringify(Object.fromEntries(Object.entries(gates).map(([k, g]) => [k, { pass: g.pass, total: g.total }]))));
} else {
  for (const [k, g] of Object.entries(gates)) {
    const bad = !g.metric && g.pass < g.total;
    console.log(`${g.metric ? 'INFO' : bad ? 'FAIL' : 'PASS'} ${k}: ${g.label} [${g.pass}/${g.total}]`);
    g.fails.slice(0, 6).forEach(f => console.log(`     ${f}`));
    if (g.fails.length > 6) console.log(`     ... ${g.fails.length - 6} more`);
    if (process.argv.includes('--warn')) g.warnings.slice(0, 6).forEach(f => console.log(`     warn: ${f}`));
  }
}
process.exit(failed.length ? 1 : 0);
