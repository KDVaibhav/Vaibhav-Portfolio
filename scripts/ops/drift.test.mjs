import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { drift, ruleHeader, staleArtifacts } from './drift.mjs';

function repo(values, { min = 0.9, max } = {}) {
    const r = mkdtempSync(join(tmpdir(), 'dr-'));
    const d = join(r, 'ops/scores/L'); mkdirSync(d, { recursive: true });
    values.forEach((v, i) => writeFileSync(join(d, `2026-12-${String(i + 1).padStart(2, '0')}.json`), JSON.stringify({ lane: 'L', date: `2026-12-${i + 1}`, metrics: { m: { value: v, min: max == null ? min : null, max: max ?? null, pass: max == null ? v >= min : v <= max } } })));
    return r;
}
test('a floor breach is flagged at once, even with one run', () => {
    assert.equal(drift('L', { root: repo([0.5]) })[0].kind, 'FLOOR BREACH');
});
test('a trend is not flagged before 8 runs', () => {
    assert.deepEqual(drift('L', { root: repo([1, 0.99, 0.98, 0.97, 0.96, 0.95, 0.94]) }), []);
});
test('after 8 runs a fall beyond 10 percent is flagged', () => {
    const f = drift('L', { root: repo([1, 1, 1, 1, 0.95, 0.95, 0.95, 0.9], { min: 0.5 }) });
    assert.equal(f.length, 0); // 0.9375 vs 1.0 is 6 percent worse, only 3 falling runs? 0.95,0.95,0.9 are not strictly falling
    const g = drift('L', { root: repo([1, 1, 1, 1, 0.8, 0.8, 0.8, 0.8], { min: 0.5 }) });
    assert.equal(g[0].kind, 'DRIFT');
});
test('three worsening runs in a row are flagged for a max metric', () => {
    const f = drift('L', { root: repo([1, 1, 1, 1, 1, 1.1, 1.2, 1.3], { max: 5 }) });
    assert.equal(f[0].kind, 'DRIFT');
});

// ---- rule versions -------------------------------------------------------------------------------------------
function rulesRepo(files, artifacts = []) {
    const r = mkdtempSync(join(tmpdir(), 'rv-'));
    mkdirSync(join(r, 'agents/rules'), { recursive: true });
    for (const [name, text] of Object.entries(files)) writeFileSync(join(r, 'agents/rules', name), text);
    for (const a of artifacts) {
        mkdirSync(join(r, a.split('/').slice(0, -1).join('/')), { recursive: true });
        writeFileSync(join(r, a), 'x');
    }
    return r;
}
const header = (version, from, extra = '') => `# A rule\n\nVersion: ${version}\nApplies from: ${from}\n${extra}`;
const governs = (...paths) => `Governs: ${paths.join(', ')}\n`;

test('a rule header is read only when both lines are there', () => {
    assert.deepEqual(ruleHeader(header(2, '2026-12-20')), { version: '2', appliesFrom: '2026-12-20', governs: null });
    assert.deepEqual(ruleHeader(header(2, '2026-12-20', governs('ops/runs/', 'SCHEDULES.md'))).governs, ['ops/runs/', 'SCHEDULES.md']);
    assert.equal(ruleHeader('# A rule\n\nApplies from: 2026-12-20\n'), null);
    assert.equal(ruleHeader('# A rule\n\nVersion: 2\n'), null);
});
test('an artifact older than the rule that governs it is stale', () => {
    const root = rulesRepo({ 'a.md': header(2, '2026-12-20', governs('ops/sheet.md')) }, ['ops/sheet.md']);
    const stale = staleArtifacts({ root, lastCommit: () => '2026-12-19' });
    assert.deepEqual(stale.stale.map((s) => s.path), ['ops/sheet.md']);
    assert.equal(stale.stale[0].rule, 'agents/rules/a.md');
    const fresh = staleArtifacts({ root, lastCommit: () => '2026-12-20' });
    assert.deepEqual(fresh.stale, []);
});
test('a path a rule mentions in prose is not an artifact', () => {
    const root = rulesRepo({
        'a.md': header(2, '2026-12-20', governs('ops/sheet.md') + '\nThe list of names is in `docs/me/denylist.json`.\n'),
    }, ['ops/sheet.md', 'docs/me/denylist.json']);
    const r = staleArtifacts({ root, lastCommit: () => '2026-12-01' });
    assert.deepEqual(r.covered, ['ops/sheet.md']);
    assert.deepEqual(r.stale.map((s) => s.path), ['ops/sheet.md']);
});
test('a data file a rule reads is not flagged, however old it is', () => {
    const root = rulesRepo({
        'a.md': header(2, '2026-12-20', governs('none') + '\nOpinions come only from approved takes in `docs/me/takes.md`.\n'),
    }, ['docs/me/takes.md']);
    const r = staleArtifacts({ root, lastCommit: () => '2026-10-14' });
    assert.deepEqual(r.covered, []);
    assert.deepEqual(r.stale, []);
    assert.deepEqual(r.ungoverned, ['agents/rules/a.md']);
});
test('a Governs path that is not in this repo is reported, not covered', () => {
    const root = rulesRepo({ 'a.md': header(2, '2026-12-20', governs('ops/gone.json')) });
    const r = staleArtifacts({ root, lastCommit: () => '2026-12-01' });
    assert.deepEqual(r.covered, []);
    assert.deepEqual(r.missing, [{ rule: 'agents/rules/a.md', path: 'ops/gone.json' }]);
});
test('when two rules govern one artifact, the later applies from wins', () => {
    const root = rulesRepo({
        'old.md': header(1, '2026-12-01', governs('ops/sheet.md')),
        'new.md': header(1, '2026-12-20', governs('ops/sheet.md')),
    }, ['ops/sheet.md']);
    const r = staleArtifacts({ root, lastCommit: () => '2026-12-10' });
    assert.equal(r.stale.length, 1);
    assert.equal(r.stale[0].rule, 'agents/rules/new.md');
    assert.equal(r.stale[0].appliesFrom, '2026-12-20');
});
test('an artifact with no commit date is reported, not called stale', () => {
    const root = rulesRepo({ 'a.md': header(1, '2026-12-20', governs('ops/sheet.md')) }, ['ops/sheet.md']);
    const r = staleArtifacts({ root, lastCommit: () => null });
    assert.deepEqual(r.stale, []);
    assert.deepEqual(r.unversioned.map((u) => u.path), ['ops/sheet.md']);
});
test('a rule with no header is reported instead of being skipped', () => {
    const root = rulesRepo({ 'a.md': '# A rule\n\nWrite `ops/sheet.md`.\n' }, ['ops/sheet.md']);
    const r = staleArtifacts({ root, lastCommit: () => '2026-12-01' });
    assert.deepEqual(r.missingHeader, ['agents/rules/a.md']);
    assert.deepEqual(r.covered, []);   // it names nothing until it says when it applies from
});
test('a top-level area is not an artifact', () => {
    const root = rulesRepo({ 'a.md': header(1, '2026-12-20', governs('docs/', 'scripts')) });
    mkdirSync(join(root, 'docs'), { recursive: true });
    mkdirSync(join(root, 'scripts'), { recursive: true });
    const r = staleArtifacts({ root, lastCommit: () => '2026-12-01' });
    assert.deepEqual(r.covered, []);
    assert.deepEqual(r.ungoverned, ['agents/rules/a.md']);
});
