import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { score, history } from './score.mjs';
import { add, live, load, render } from './lessons.mjs';

function repo() {
    const r = mkdtempSync(join(tmpdir(), 'sc-'));
    mkdirSync(join(r, 'ops'), { recursive: true }); mkdirSync(join(r, 'evals')); mkdirSync(join(r, 'daily'));
    writeFileSync(join(r, 'ops/targets.json'), JSON.stringify({ lanes: {
        ev: { target: 't', metrics: { share: { kind: 'evals-log', min: 0.9 } } },
        ideas: { target: 't', metrics: { n: { kind: 'daily-count', file: 'daily/{date}.md', heading: '^## IDEA', min: 2, max: 3 } } },
    } }));
    writeFileSync(join(r, 'evals/results.jsonl'), JSON.stringify({ scores: { a: { total: 10, passed: 10 }, b: { total: 10, passed: 8 } } }) + '\n');
    return r;
}
test('evals-log share is computed from the log, floor breach fails', () => {
    const r = repo(); const s = score('ev', { root: r, date: '2026-12-04' });
    assert.equal(s.metrics.share.value, 0.9); assert.equal(s.pass, true);
    writeFileSync(join(r, 'evals/results.jsonl'), JSON.stringify({ scores: { a: { total: 10, passed: 5 } } }) + '\n');
    assert.equal(score('ev', { root: r, date: '2026-12-05' }).pass, false);
    assert.equal(history('ev', r).length, 2);
});
test('daily-count enforces min and max; missing file is 0 and fails', () => {
    const r = repo();
    assert.equal(score('ideas', { root: r, date: '2026-12-04', write: false }).pass, false);
    writeFileSync(join(r, 'daily/2026-12-04.md'), '## IDEA 1\n## IDEA 2\n');
    assert.equal(score('ideas', { root: r, date: '2026-12-04', write: false }).pass, true);
    writeFileSync(join(r, 'daily/2026-12-04.md'), '## IDEA 1\n## IDEA 2\n## IDEA 3\n## IDEA 4\n');
    assert.equal(score('ideas', { root: r, date: '2026-12-04', write: false }).pass, false);
});
test('lessons: four parts required, agent entries expire after 14 days, owner entries stay', () => {
    const r = repo();
    assert.throws(() => add('ev', { failure: 'x' }, { root: r, today: '2026-11-01' }));
    const full = { failure: 'f', cause: 'c', next: 'n', evidence: 'e' };
    add('ev', full, { root: r, today: '2026-11-01' });
    add('ev', { ...full, by: 'owner' }, { root: r, today: '2026-11-01' });
    const e = load('ev', r);
    assert.equal(live(e, '2026-11-14').length, 2);
    assert.equal(live(e, '2026-11-20').length, 1);
    assert.match(render(live(e, '2026-11-20')), /NEXT: n/);
});
