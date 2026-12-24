#!/usr/bin/env node
// Runs every repo gate over the real files. Usage: node scripts/evals/check-all.mjs [--json]
// Prints PASS/FAIL per gate with its first failures. Exit 1 when any gate fails.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import * as R from './repo-rules.mjs';
import { splitSections } from './brief-rules.mjs';

const rd = p => readFileSync(p, 'utf8');
const ls = d => (existsSync(d) ? readdirSync(d) : []);
const gates = {};
const add = (id, label, r, extra = {}) => { gates[id] = { label, total: r.units ?? 1, pass: r.pass ? (r.units ?? 1) : (r.units ?? 1) - (r.failedUnits ?? 1), fails: r.fails, ...extra }; };

// events tracker
add('events', 'Networking events: date, tag, URL, not past', R.checkEvents(rd('docs/research/events-watchlist.md')));

// reel and video notes
{
  const files = [...ls('content/instagram').map(f => `content/instagram/${f}`).filter(f => /reel/i.test(rd(f))), ...ls('content/youtube').filter(f => /script/.test(f)).map(f => `content/youtube/${f}`), ...ls('docs/research').filter(f => /^reel-concepts/.test(f)).map(f => `docs/research/${f}`)].filter(f => f.endsWith('.md') && !f.endsWith('README.md'));
  const fails = files.flatMap(f => R.checkReel(rd(f)).fails.map(x => `${f}: ${x}`));
  add('reels', `Reel and video notes (${files.length} files)`, { pass: !fails.length, fails, units: files.length || 1, failedUnits: new Set(fails.map(x => x.split(':')[0])).size });
}

// latest brief: local section, close sections, excluded sources
{
  const d = 'docs/research/briefs';
  const latest = ls(d).filter(f => /^\d{4}-\d\d-\d\d\.md$/.test(f)).sort().pop();
  const secs = splitSections(rd(`${d}/${latest}`));
  const local = secs.find(s => /^UP/.test(s.title));
  add('local', `UP + local section has no crime/tragedy (${latest})`, local ? R.checkLocalSection(local.body) : { pass: false, fails: ['no UP section'] });
  const closes = secs.filter(s => /close/i.test(s.title));
  const cf = closes.flatMap(s => R.checkCloseSection(s.body).fails.map(x => `${s.title}: ${x}`));
  add('close', `Market close sections have why / confirm-or-break / watch (${closes.length} in ${latest})`, { pass: !cf.length, fails: cf, units: closes.length || 1, failedUnits: new Set(cf.map(x => x.split(':')[0])).size });
  add('sources', `No excluded source URLs in ${latest}`, R.checkExcludedSources(rd(`${d}/${latest}`)));
}

// achievements ledger
{ const r = R.checkAchievements(rd('docs/me/achievements.md')); add('achievements', `Achievements: grade, public flag, evidence (${r.approved} approved, ${r.unverified} unverified)`, r); }

// publish config
{
  let r; try { r = R.checkPublishConfig(JSON.parse(rd('scripts/publish/publish.config.json')), ls('content').filter(f => statSync(join('content', f)).isDirectory())); } catch (e) { r = { pass: false, fails: [`invalid JSON: ${e.message}`] }; }
  add('publish', 'Publish config: valid JSON, slots, content folders', r);
}

// draft metadata
{
  const fails = []; let n = 0;
  for (const folder of ls('content').filter(f => statSync(join('content', f)).isDirectory())) {
    for (const f of ls(join('content', folder)).filter(f => f.endsWith('.md') && f !== 'README.md')) {
      n++; const r = R.checkDraftMeta(folder, rd(join('content', folder, f)));
      r.fails.forEach(x => fails.push(`content/${folder}/${f}: ${x}`));
    }
  }
  add('draftmeta', `Draft metadata: platform, created, topic (${n} drafts)`, { pass: !fails.length, fails, units: n || 1, failedUnits: new Set(fails.map(x => x.split(':')[0])).size });
}

// brand leak across tracked files (allowed: the files that must name the terms in order to block them)
{
  // Scope: outputs that are shown or published. Private rule docs (README, PERSONAL-TRUTH, STRATEGY, ...) name the terms to forbid them and are not scanned.
  const walk = d => ls(d).flatMap(f => { const p = join(d, f); return f === 'node_modules' || f === '.next' ? [] : statSync(p).isDirectory() ? walk(p) : [p]; });
  const tracked = [...walk('content').filter(f => f.endsWith('.md') && !f.endsWith('README.md')), ...walk('docs/research/briefs'), ...ls('docs/me').filter(f => /^(dating|bio)/.test(f)).map(f => `docs/me/${f}`)].filter(existsSync);
  const r = R.checkBrandLeak(tracked.map(f => [f, rd(f)]));
  add('brand', `Company names absent from published outputs (${tracked.length} files: content, briefs, bio, dating docs)`, r);
}

// relative links
{
  const docs = ['README.md', 'SCHEDULES.md', 'agents/README.md', 'content/README.md', 'docs/SSOT-INDEX.md', ...ls('agents/rules').map(f => `agents/rules/${f}`), ...ls('schedules').map(f => `schedules/${f}`), ...ls('docs/research').filter(f => f.endsWith('.md')).map(f => `docs/research/${f}`)].filter(existsSync);
  const exists = (from, p) => existsSync(resolve(from, decodeURIComponent(p)));
  const fails = docs.flatMap(f => R.checkLinks(rd(f), dirname(f), exists).fails.map(x => `${f}: ${x}`));
  add('links', `Relative links resolve (${docs.length} docs)`, { pass: !fails.length, fails, units: docs.length, failedUnits: new Set(fails.map(x => x.split(':')[0])).size });
}

// script syntax
{
  const files = [...ls('scripts').filter(f => f.endsWith('.mjs')).map(f => `scripts/${f}`), ...ls('scripts/research').filter(f => f.endsWith('.mjs')).map(f => `scripts/research/${f}`), ...ls('scripts/publish').filter(f => f.endsWith('.mjs')).map(f => `scripts/publish/${f}`), ...ls('scripts/evals').filter(f => f.endsWith('.mjs')).map(f => `scripts/evals/${f}`)];
  const fails = [];
  for (const f of files) { try { execFileSync('node', ['--check', f], { stdio: 'pipe' }); } catch { fails.push(`syntax error: ${f}`); } }
  add('syntax', `Scripts parse (${files.length} files)`, { pass: !fails.length, fails, units: files.length, failedUnits: fails.length });
}

// dating logs
{
  const p = R.checkProfiles(rd('docs/me/dating-profiles.md'));
  add('profiles', `Dating profiles log: batch and state valid (${p.count} lines)`, { ...p, units: p.count || 1, failedUnits: p.fails.length });
  const m = rd('docs/me/dating-quackquack.md');
  add('batchlog', 'Dating batch log: liked never above seen, valid dates', R.checkBatchLog(m));
}

// JEE spacing (metric)
{
  const d = 'docs/research/briefs';
  const dates = ls(d).filter(f => /^\d{4}-\d\d-\d\d\.md$/.test(f) && /jee/i.test(rd(join(d, f)))).map(f => f.slice(0, 10));
  const days = R.daysSinceLast(dates, new Date());
  gates.jee = { label: `Days since last brief mentioning JEE (metric; his target is about 1 in 6-8 days): ${days}`, total: 1, pass: 1, fails: [], metric: true };
}

// trends evidence rate (metric)
{ const m = R.trendsEvidenceRate(rd('docs/research/TRENDS.md')); gates.trends = { label: `TRENDS bullets with a URL (metric, no pass/fail): ${m.withUrl}/${m.total}`, total: m.total, pass: m.withUrl, fails: [], metric: true }; }

const failed = Object.entries(gates).filter(([, g]) => !g.metric && g.pass < g.total);
if (process.argv.includes('--json')) {
  console.log(JSON.stringify(Object.fromEntries(Object.entries(gates).map(([k, g]) => [k, { pass: g.pass, total: g.total }]))));
} else {
  for (const [k, g] of Object.entries(gates)) {
    const bad = !g.metric && g.pass < g.total;
    console.log(`${g.metric ? 'INFO' : bad ? 'FAIL' : 'PASS'} ${k}: ${g.label} [${g.pass}/${g.total}]`);
    g.fails.slice(0, 5).forEach(f => console.log(`     ${f}`));
    if (g.fails.length > 5) console.log(`     ... ${g.fails.length - 5} more`);
  }
}
process.exit(failed.length ? 1 : 0);
