// Run: node --test scripts/evals/openers.test.mjs
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { checkOpener, parseOpenersDoc } from './opener-rules.mjs';
const load = p => JSON.parse(readFileSync(new URL(`../../evals/fixtures/openers/${p}`, import.meta.url)));
for (const c of load('good.json')) test(`known good passes: ${c.name}`, () => {
  const r = checkOpener(c); assert.equal(r.pass, true, r.fails.join('; '));
});
for (const c of load('bad.json')) test(`known bad fails (${c.why})`, () => {
  const r = checkOpener(c); assert.equal(r.pass, false);
  assert.ok(r.fails.join(' ').toLowerCase().includes(c.expect.toLowerCase()), `wanted "${c.expect}" in: ${r.fails}`);
});
test('single-photo basis warns without failing', () => {
  const r = checkOpener({ name: 'Zed', opener: 'Hey Zed, red coat, snow. Cold or committed?', basis: 'photo count unknown, one photo seen' });
  assert.equal(r.pass, true); assert.equal(r.warnings.length, 1);
});
test('doc parser reads real file', () => {
  const items = parseOpenersDoc(readFileSync(new URL('../../docs/me/dating-openers.md', import.meta.url), 'utf8'));
  assert.ok(items.length >= 13);
});
