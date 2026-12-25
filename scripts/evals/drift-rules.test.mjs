// Run: node --test scripts/evals/drift-rules.test.mjs   Known good and known bad cases for the rules check in
// scripts/ops/drift.mjs, which keeps AGENTS.md and docs/me/rules.json in step. The fixtures build a small repo on
// disk so both directions of the check are exercised: a rule with no line, and a line with no rule.
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseRulesFile, rulesDrift } from '../ops/drift.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const kinds = (r) => r.problems.map((p) => p.kind);

function fixture({ rules, agents, withheld = 0 }) {
    const root = mkdtempSync(join(tmpdir(), 'rr-'));
    mkdirSync(join(root, 'docs/me'), { recursive: true });
    writeFileSync(join(root, 'docs/me/rules.json'), JSON.stringify({ counts: {}, withheld: { count: withheld }, rules }));
    if (agents !== null) writeFileSync(join(root, 'AGENTS.md'), agents);
    return root;
}
const rule = (slug, extra = {}) => ({ rule: `the ${slug} rule`, source: 'instinct/x.md', date: '1 Dec 2026', kind: 'quoted', inAgents: true, slug, ...extra });
const notCarried = (extra = {}) => ({ rule: 'a lane rule', source: 'instinct/y.md', date: '1 Dec 2026', kind: 'quoted', inAgents: false, why: 'not a rule for this repo', ...extra });

test('rules: a flagged rule carried by a line passes', () => {
    const r = rulesDrift({ root: fixture({ rules: [rule('a')], agents: '1. A rule. <!-- rule: a -->\n' }) });
    assert.deepEqual(r.problems, []);
    assert.equal(r.carried, 1);
    assert.equal(r.checks, 3); // one rule to find, one slug to resolve, one numbered rule to account for
});

test('rules: a flagged rule with no line fails, and names the rule', () => {
    const r = rulesDrift({ root: fixture({ rules: [rule('a')], agents: '1. Something else. <!-- rule: b -->\n' }) });
    assert.deepEqual(kinds(r).sort(), ['NO SOURCE', 'NOT IN FILE']);
    assert.ok(r.problems.find((p) => p.kind === 'NOT IN FILE').detail.includes('the a rule'));
});

test('rules: a line with no rule behind it fails, which is the direction that catches a file asserting more', () => {
    const r = rulesDrift({ root: fixture({ rules: [notCarried()], agents: '1. A rule. <!-- rule: gone -->\n' }) });
    assert.deepEqual(kinds(r), ['NO SOURCE']);
    assert.equal(r.problems[0].slug, 'gone');
});

test('rules: a rule that is not carried needs no line', () => {
    assert.deepEqual(rulesDrift({ root: fixture({ rules: [notCarried()], agents: '1. A default. **[default]**\n' }) }).problems, []);
});

test('rules: a numbered rule with no slug and no [default] fails', () => {
    const r = rulesDrift({ root: fixture({ rules: [], agents: '1. Nobody said this.\n2. Neither did anyone say this.\n' }) });
    assert.deepEqual(kinds(r), ['UNTAGGED', 'UNTAGGED']);
    assert.ok(r.problems[0].detail.includes('rule 1'));
});

test('rules: one line may carry two slugs', () => {
    const r = rulesDrift({ root: fixture({ rules: [rule('a'), rule('b')], agents: '1. Two rules in one line. <!-- rule: a, b -->\n' }) });
    assert.deepEqual(r.problems, []);
    assert.equal(r.marked, 2);
});

test('rules: a slug carried twice fails', () => {
    const r = rulesDrift({ root: fixture({ rules: [rule('a')], agents: '1. One. <!-- rule: a -->\n2. Again. <!-- rule: a -->\n' }) });
    assert.deepEqual(kinds(r), ['DUPLICATE']);
});

test('rules: a missing export fails with the command that writes it', () => {
    const r = rulesDrift({ root: mkdtempSync(join(tmpdir(), 'rr-')) });
    assert.deepEqual(kinds(r), ['NO EXPORT']);
    assert.ok(r.problems[0].detail.includes('rules-export.mjs'));
});

test('rules: the withheld count is reported, so a rule held back is visible and not silently missing', () => {
    const r = rulesDrift({ root: fixture({ rules: [rule('a')], agents: '1. A rule. <!-- rule: a -->\n', withheld: 6 }) });
    assert.equal(r.withheld, 6);
    assert.equal(r.published, 1);
});

test('rules: markers are read from any line, not only numbered ones', () => {
    const { markers, numbered } = parseRulesFile('# t\n\n- A bullet rule. <!-- rule: a -->\n1. Numbered. <!-- rule: b -->\n');
    assert.deepEqual(markers.map((m) => m.slug), ['a', 'b']);
    assert.deepEqual(numbered.map((n) => n.n), [1]);
});

test('rules: this repository passes its own check', () => {
    const r = rulesDrift({ root: ROOT });
    assert.deepEqual(r.problems, []);
    assert.ok(r.carried > 0 && r.published > 0);
});
