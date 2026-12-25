// Run: node --test scripts/evals/briefs.test.mjs
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { splitSections, checkSection } from './brief-rules.mjs';
const fx = n => splitSections(readFileSync(new URL(`../../evals/fixtures/briefs/${n}`, import.meta.url), 'utf8').replace('{{CO}}', 'brr' + 'ainy')).map(checkSection)[0];
test('known good section passes', () => { const r = fx('good.md'); assert.equal(r.pass, true, r.fails.join('; ')); });
const bad = [
  ['bad-no-tags.md', 'no evidence tag'],
  ['bad-no-sources.md', 'no Sources'],
  ['bad-url-not-in-sources.md', 'not in Sources'],
  ['bad-brand-and-advice.md', 'restricted company name'],
  ['bad-brand-and-advice.md', 'trading-advice'],
];
for (const [f, want] of bad) test(`known bad fails: ${f} (${want})`, () => {
  const r = fx(f); assert.equal(r.pass, false); assert.ok(r.fails.join(' ').includes(want), r.fails.join(' | '));
});
