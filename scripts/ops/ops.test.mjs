import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseSchedules, dueToday, weekday } from './schedules.mjs';
import { check, logRun } from './ledger.mjs';
import * as F from './findings.mjs';

const SCHED = `# S
| Schedule | Cadence (IST) | Dedicated file |
|---|---|---|
| Market research | 00:00 daily | [x](a.md) |
| Competitor social snapshot | ~01:30 daily | x |
| SEO / GEO | 03:00 daily; full audit Sunday 10:00 | x |
| Production error watch | Hourly, 24/7 | x |
| Weekly pulse | Sunday 18:00 | x |
| India close | Mon-Fri 16:00 (threshold 0 min) | x |
| Data pipeline health | Paused 14 Oct | x |
| ~~Old thing~~ | 05:00 | x |

| Schedule | Was | Why retired |
|---|---|---|
| Morning brief | 08:00 | gone |
`;
const mk = () => { const r = mkdtempSync(join(tmpdir(), 'ops-')); writeFileSync(join(r, 'SCHEDULES.md'), SCHED); return r; };

test('parser reads lanes, days, hourly, paused, skips retired tables and struck rows', () => {
    const l = Object.fromEntries(parseSchedules(SCHED).map((x) => [x.lane, x]));
    assert.equal(Object.keys(l).length, 7);
    assert.equal(l['market-research'].time, '00:00');
    assert.equal(l['competitor-social-snapshot'].time, '01:30');
    assert.equal(l['seo-geo'].days, null);
    assert.equal(l['production-error-watch'].rollup, true);
    assert.equal(l['weekly-pulse'].days[0], 0);
    assert.deepEqual(l['india-close'].days, [1, 2, 3, 4, 5]);
    assert.equal(l['data-pipeline-health'].state, 'paused');
    assert.ok(!l['morning-brief']);
});
test('weekday is calendar based', () => { assert.equal(weekday('2026-12-04'), 5); assert.equal(weekday('2026-12-06'), 0); });
test('dueToday respects days and paused', () => {
    const l = Object.fromEntries(parseSchedules(SCHED).map((x) => [x.lane, x]));
    assert.ok(dueToday(l['india-close'], '2026-12-04'));
    assert.ok(!dueToday(l['india-close'], '2026-12-05'));
    assert.ok(!dueToday(l['data-pipeline-health'], '2026-12-04'));
});
test('check: nothing logged and past due is MISSED; not yet due is quiet', () => {
    const r = mk();
    const early = check({ root: r, date: '2026-12-04', now: '00:10' });
    assert.equal(early.problems.length, 0);
    const later = check({ root: r, date: '2026-12-04', now: '02:10' });
    assert.deepEqual(later.problems.map((p) => p.lane).sort(), ['competitor-social-snapshot', 'market-research']);
});
test('check: a logged and reported run clears it; unreported and failed are flagged', () => {
    const r = mk();
    logRun({ lane: 'market-research', outcome: 'findings', findings: 3, date: '2026-12-04' }, r);
    logRun({ lane: 'competitor-social-snapshot', outcome: 'ok', reported: 'no', date: '2026-12-04' }, r);
    const x = check({ root: r, date: '2026-12-04', now: '02:10' });
    assert.deepEqual(x.problems.map((p) => `${p.kind}:${p.lane}`), ['UNREPORTED:competitor-social-snapshot']);
    logRun({ lane: 'seo-geo', outcome: 'failed', ref: 'login wall', date: '2026-12-04' }, r);
    const y = check({ root: r, date: '2026-12-04', now: '04:00' });
    assert.ok(y.problems.some((p) => p.kind === 'FAILED' && p.lane === 'seo-geo'));
});
test('check: yesterday is judged in full with --days 2', () => {
    const r = mk();
    const x = check({ root: r, date: '2026-12-04', now: '08:00', days: 2 });
    assert.ok(x.problems.some((p) => p.date === '2026-12-03' && p.lane === 'production-error-watch'));
});
test('logRun rejects unknown lanes and bad outcomes', () => {
    const r = mk();
    assert.throws(() => logRun({ lane: 'nope', outcome: 'ok' }, r), /unknown lane/);
    assert.throws(() => logRun({ lane: 'market-research', outcome: 'meh' }, r), /outcome/);
});
test('extra lanes come from ops/extra-lanes.json', () => {
    const r = mk(); mkdirSync(join(r, 'ops'));
    writeFileSync(join(r, 'ops/extra-lanes.json'), JSON.stringify({ lanes: [{ lane: 'evals-daily', name: 'Daily evals', cadence: 'daily 10:45', time: '10:45' }] }));
    const x = check({ root: r, date: '2026-12-04', now: '12:00' });
    assert.ok(x.problems.some((p) => p.lane === 'evals-daily'));
});
test('findings: add, owner rule, seen, check', () => {
    const r = mk();
    const a = F.add({ title: 'DB pool timeouts', source: 'errors.md', first_seen: '2026-11-21', last_seen: '2026-11-21' }, r);
    assert.equal(a.id, 'F-001');
    assert.throws(() => F.set({ id: 'F-001', state: 'acked' }, r), /owner/);
    assert.equal(F.check({ root: r, today: '2026-12-04' })[0].kind, 'NO OWNER');
    F.set({ id: 'F-001', owner: 'Vaibhav', state: 'acked' }, r);
    assert.equal(F.check({ root: r, today: '2026-12-04' }).length, 0);
    assert.equal(F.check({ root: r, today: '2027-01-20' })[0].kind, 'STALE');
    assert.equal(F.seen({ id: 'F-001' }, r).repeats, 1);
    assert.equal(F.add({ title: 'b', source: 's' }, r).id, 'F-002');
});
