// Tests for the gate. Run: node --test scripts/verify.test.mjs
import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const ROOT = new URL('..', import.meta.url).pathname;

function run(contentFiles) {
  const dir = mkdtempSync(join(tmpdir(), 'gate-'));
  mkdirSync(join(dir, 'content'), { recursive: true });
  for (const [name, body] of Object.entries(contentFiles)) {
    writeFileSync(join(dir, 'content', name), body);
  }
  let out = '';
  let code = 0;
  try {
    out = execFileSync('node', [join(ROOT, 'scripts/verify.mjs'), join(dir, 'content')], { cwd: ROOT, encoding: 'utf8' });
  } catch (e) { out = e.stdout; code = e.status; }
  rmSync(dir, { recursive: true, force: true });
  return { out, code };
}

const CLEAN = `---\nstatus: pending\nplatform: x\ntopic: tech-ai-startups\n---\nMost AI tools reset every session. That is the actual problem worth fixing.\n`;

test('clean draft is READY', () => {
  const { out, code } = run({ 'a.md': CLEAN });
  assert.equal(code, 0, out);
  assert.match(out, /READY/);
});

test('company name blocks the draft', () => {
  const { out, code } = run({ 'b.md': CLEAN + 'I spend my days on brrainy stuff.\n' });
  assert.equal(code, 1);
  assert.match(out, /BLOCKED/);
  assert.match(out, /company-name/);
});

test('company domain and handle block the draft', () => {
  const { out, code } = run({ 'c.md': CLEAN + 'via brrainy.com\n' });
  assert.equal(code, 1);
  assert.match(out, /company-domain/);
});

test('AI slop blocks the draft', () => {
  const { out, code } = run({ 'd.md': CLEAN + "Let's dive in and delve into this game-changer.\n" });
  assert.equal(code, 1);
  assert.match(out, /BLOCKED/);
});

test('engagement bait blocks the draft', () => {
  const { out, code } = run({ 'e.md': CLEAN + 'Follow for more. Agree?\n' });
  assert.equal(code, 1);
});

test('gate-ok escape hatch skips one rule on one line', () => {
  const { out, code } = run({ 'f.md': CLEAN + 'He said "brrainy" in the interview. gate-ok:company-name\n' });
  assert.equal(code, 0, out);
});

test('missing status blocks the draft', () => {
  const { out, code } = run({ 'g.md': 'No frontmatter here.\n' });
  assert.equal(code, 1);
  assert.match(out, /Gate 6/);
});

test('stealth hint warns without blocking', () => {
  const { out, code } = run({ 'h.md': CLEAN + 'At my startup we ship weekly.\n' });
  assert.equal(code, 0, out);
  assert.match(out, /stealth-hint/);
});

test('equibrik name blocks the draft', () => {
  const { out, code } = run({ 'i.md': CLEAN + 'My time at equibrik taught me a lot.\n' });
  assert.equal(code, 1);
  assert.match(out, /startup-equibrik/);
});

test('no coverage warning once all denylist slots are filled', () => {
  const { out } = run({ 'j.md': CLEAN });
  assert.doesNotMatch(out, /COVERAGE WARNING/);
});

// Added Dec 1: more known good and known bad drafts
test('known good: plain factual draft passes with no warnings', () => {
  const { out, code } = run({ 'g1.md': `---\nstatus: pending\n---\nRupee closed at 92.40 on Monday. Reuters has 92.30, so sources differ.\n` });
  assert.equal(code, 0, out); assert.ok(!/warn:/.test(out), out);
});
test('known good: approved status is accepted', () => {
  const { code } = run({ 'g2.md': `---\nstatus: approved\n---\nDistribution is the hard part for a startup.\n` });
  assert.equal(code, 0);
});
test('known bad: unknown status blocks', () => {
  const { out, code } = run({ 'b1.md': `---\nstatus: draft\n---\nHello.\n` });
  assert.equal(code, 1, out);
});
test('known bad: word "revolutionary" blocks', () => {
  const { out, code } = run({ 'b2.md': `---\nstatus: pending\n---\nA revolutionary way to ship.\n` });
  assert.equal(code, 1, out);
});
test('known bad: uppercase company name still blocks', () => {
  const { code } = run({ 'b3.md': `---\nstatus: pending\n---\n${'BRR' + 'AINY'} is great.\n` });
  assert.equal(code, 1);
});
