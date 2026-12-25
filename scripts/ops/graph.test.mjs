import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build, check } from './graph.mjs';

test('edges come from named lanes, loops are listed, stale file fails the check', () => {
    const r = mkdtempSync(join(tmpdir(), 'gr-')); mkdirSync(join(r, 'schedules')); mkdirSync(join(r, 'ops'));
    writeFileSync(join(r, 'schedules/a.md'), '# a\nfeeds b and uses c-extra');
    writeFileSync(join(r, 'schedules/b.md'), '# b\nreads a');
    writeFileSync(join(r, 'ops/extra-lanes.json'), JSON.stringify({ lanes: [{ lane: 'c-extra' }] }));
    const g = build(r);
    assert.deepEqual(g.edges, [['a', 'b'], ['a', 'c-extra'], ['b', 'a']]);
    assert.deepEqual(g.cycles, ['a <-> b']);
    assert.ok(check(r).some((p) => /missing/.test(p)));
});
